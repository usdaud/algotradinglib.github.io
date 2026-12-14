require 'json'
require 'nokogiri'

module Jekyll
  class AlgoTradingPageGenerator < Generator
    safe true

    SECTIONS = ['pedia', 'soft', 'brokers', 'market-data', 'community']
    LANGUAGES = ['en', 'ru', 'zh']

    def generate(site)
      Jekyll.logger.info "PageGenerator:", "Total pages: #{site.pages.size}"

      @page_cache = {}
      @processed_pages = Set.new
      @source_pages = site.pages.to_h { |page| [page.path, page] }
      base_url = site.config['url'] || ''
      @markdown = site.find_converter_instance(Jekyll::Converters::Markdown)
      locales = LANGUAGES.to_h { |lang| [lang, load_locale(site, lang)] }

      locales.each do |lang, locale|
        process_root_page(site, lang, locale, base_url)
        process_subscribe_page(site, lang, locale, base_url)
        process_submission_page(site, lang, locale, base_url)
        
        SECTIONS.each do |section|
          section_path = File.join(site.source, lang, section)
          if Dir.exist?(section_path)
            process_section(site, lang, section, section_path, locale, base_url)
          else
            Jekyll.logger.warn "PageGenerator:", "Directory not found: #{section_path}"
          end
        end
      end

      process_editorial_pages(site, locales, base_url)

      language_versions = index_language_versions(site)
      connect_catalogs(site)

      landing = site.pages.find { |page| page.path == 'index.html' }
      if landing
        landing.data['locale'] = locales.fetch('en')
        landing.data['canonical_url'] = "#{base_url}/"
        landing.data['language_versions'] = language_versions.fetch('/', [])
      end
    end

    def load_locale(site, lang)
      locale_file = File.join(site.source, lang, 'locales.yml')
      if File.exist?(locale_file)
        YAML.load_file(locale_file)
      else
        Jekyll.logger.warn "PageGenerator:", "Locale file not found: #{locale_file}"
        {}
      end
    end

    def process_editorial_pages(site, locales, base_url)
      guides = site.pages.select { |page| %w[software_guide editorial_article].include?(page.data['layout']) }
      thumbnails = site.data.fetch('editorial_thumbnails', {})
      screenshots = site.data.fetch('software_screenshots', {})
      example_rows = site.data.fetch('editorial_worked_examples', {})
      example_sources = {}
      guides.each do |page|
        page.data['locale'] = locales.fetch(page.data['lang'])
        slug = File.basename(page.url)
        thumbnail = thumbnails[slug]
        page.data['editorial_thumbnail'] = "/assets/images/editorial-thumbnails/#{thumbnail}.webp" if thumbnail
        if page.data['software_screens']
          page.data['editorial_screenshots'] = page.data['software_screens'].map do |screen|
            screenshots.fetch(screen.fetch('key')).fetch(screen.fetch('index', 0)).merge('product' => screen.fetch('product'))
          end
        end
        next unless page.data['worked_example']

        rows = example_rows.fetch(slug)
        example_path = "assets/downloads/editorial/#{slug}.py"
        page.data['worked_example_rows'] = rows
        page.data['worked_example_path'] = "/#{example_path}"
        page.data['worked_example_code'] = example_sources[slug] ||= File.read(File.join(site.source, example_path), encoding: 'UTF-8').rstrip
      end
      connect_author_profiles(site, locales, base_url)

      guides.group_by { |page| page.data['lang'] }.each do |lang, pages|
        locale = locales.fetch(lang)
        featured = pages.find { |page| page.data['featured_on_guides'] }
        featured_summary = if featured
                             cover_index = featured.data.fetch('featured_cover_index', 0)
                             publication_summaries([featured]).first.merge(
                               'cover' => featured.data.dig('editorial_screenshots', cover_index),
                               'topic' => featured.data.fetch('topic', 'platforms')
                             )
                           end
        add_editorial_listing(site, lang, locale, base_url, '/articles/',
          'title' => locale['articles'],
          'description' => locale['editorial']['description'],
          'featured_article' => featured_summary,
          'article_groups' => publication_groups(pages, locale))
      end
    end

    def connect_author_profiles(site, locales, base_url)
      authors = site.data.fetch('authors', {})
      authored_pages = site.pages.select do |page|
        authors.key?(page.data['author']) && locales.key?(page.data['lang'])
      end

      authored_pages.group_by { |page| [page.data['lang'], page.data['author']] }.each do |(lang, key), pages|
        locale = locales.fetch(lang)
        author = authors.fetch(key)
        path = "/authors/#{key}/"
        profile = { 'name' => author.fetch('name'), 'path' => "/#{lang}#{path}" }
        pages.each { |page| page.data['author_profile'] = profile }
        add_editorial_listing(site, lang, locale, base_url, path,
          'title' => profile['name'],
          'description' => locale['editorial']['author_description'].sub('%name%', profile['name']),
          'author_page' => true,
          'article_groups' => publication_groups(pages, locale))
      end
    end

    def add_editorial_listing(site, lang, locale, base_url, path, data)
      page = PageWithoutAFile.new(site, site.source, "#{lang}#{path}".delete_suffix('/'), 'index.html')
      page.data.merge!(data)
      page.data['layout'] = 'editorial_index'
      localize_page(page, lang, locale, base_url, path)
      site.pages << page
    end

    def publication_groups(pages, locale)
      groups = pages.group_by { |page| page.data.fetch('topic', 'platforms') }
      locale['editorial']['topics'].filter_map do |topic, label|
        next unless groups.key?(topic)

        { 'id' => topic, 'label' => label, 'articles' => publication_summaries(groups.fetch(topic)) }
      end
    end

    def publication_summaries(pages)
      pages.sort_by { |page| [page.data.fetch('editorial_order', 1000), page.url] }.map do |page|
        {
          'title' => page.data['title'],
          'url' => page.url,
          'thumbnail' => page.data['editorial_thumbnail'],
          'preview' => page.data.dig('editorial_screenshots', 0, 'preview'),
          'author' => page.data.dig('author_profile', 'name'),
          'description' => page.data['description'],
          'reviewed' => page.data['reviewed']
        }
      end
    end

    def index_language_versions(site)
      localized_pages = site.pages.select { |page| LANGUAGES.include?(page.data['lang']) && page.url != '/' }
      groups = localized_pages.group_by { |page| page.url.delete_prefix("/#{page.data['lang']}") }
      groups.transform_values do |pages|
        versions = pages.sort_by { |page| LANGUAGES.index(page.data['lang']) }.map do |page|
          { 'lang' => page.data['lang'], 'path' => page.url }
        end
        pages.each { |page| page.data['language_versions'] = versions }
        versions
      end
    end

    def connect_catalogs(site)
      articles = site.pages.select { |page| page.url.include?('/pedia/') && page.data['layout'] == 'base' }
                     .to_h { |page| [page.url, page] }
      site.pages.each do |page|
        next unless page.data['layout'] == 'catalog_index'

        lang = page.data['lang']
        page.data['catalog'].each do |item|
          path = item['pedia_link']
          next unless path

          article = articles[path] || articles[path.sub(%r{\A/#{lang}/}, '/en/')]
          next unless article

          item['article_url'] = article.url
          item['article_language'] = article.data['lang']
          if page.data['section'] == 'soft' && lang == item['article_language']
            article.data['software'] = item
          end
        end
      end
    end

    def process_root_page(site, lang, locale, base_url)
      page = site.pages.find { |entry| entry.path == File.join(lang, 'index.md') }
      localize_page(page, lang, locale, base_url, '/') if page
    end

    def process_subscribe_page(site, lang, locale, base_url)
      page = site.pages.find { |entry| entry.path == File.join(lang, 'subscribe.md') }
      unless page
        page = PageWithoutAFile.new(site, site.source, lang, 'subscribe.md')
        page.data['layout'] = 'subscribe'
        page.data['title'] = locale['subscribe']
        site.pages << page
      end
      page.data['description'] ||= locale['subscribe_intro']
      localize_page(page, lang, locale, base_url, '/subscribe/')
    end

    def process_submission_page(site, lang, locale, base_url)
      submission = locale['submission']
      return unless submission

      page = PageWithoutAFile.new(site, site.source, File.join(lang, 'submit-tool'), 'index.html')
      page.data['layout'] = 'submit_tool'
      page.data['title'] = submission['title']
      page.data['description'] = submission['intro']
      localize_page(page, lang, locale, base_url, '/submit-tool/')
      site.pages << page
    end

    def localize_page(page, lang, locale, base_url, path)
      page.data['lang'] = lang
      page.data['locale'] = locale
      page.data['permalink'] = "/#{lang}#{path}"
      page.data['canonical_url'] = "#{base_url}#{page.data['permalink']}"
    end

    def process_section(site, lang, section, section_path, locale, base_url)
      if ['soft', 'market-data', 'brokers', 'community'].include?(section)
        process_catalog_section(site, lang, section, section_path, locale, base_url)
      else
        process_pedia_section(site, lang, section, section_path, locale, base_url)
      end
    end

    def process_catalog_section(site, lang, section, section_path, locale, base_url)
      catalog_data = load_catalog_data(site, section_path)
      
      if ['market-data', 'brokers'].include?(section)
        soft_data = load_catalog_data(site, File.join(site.source, lang, 'soft'))
        catalog_data.each do |item|
          item['supported_software'] = soft_data.select do |soft|
            if section == 'market-data'
              soft['supported_data_providers']&.include?(item['name'])
            else
              soft['supported_brokers']&.include?(item['name'])
            end
          end.map { |soft| soft['name'] }
        end
      elsif section == 'soft'
        # A supported integration can exist without a card in this language's catalog.
        providers = load_catalog_data(site, File.join(site.source, lang, 'market-data')).map { |entry| entry['name'] }
        brokers = load_catalog_data(site, File.join(site.source, lang, 'brokers')).map { |entry| entry['name'] }
        catalog_data.each do |item|
          item['supported_data_providers'] = item['supported_data_providers'] || []
          item['supported_brokers'] = item['supported_brokers'] || []
          item['has_provider_cards'] = (item['supported_data_providers'] & providers).any?
          item['has_broker_cards'] = (item['supported_brokers'] & brokers).any?
        end
      end

      page = CatalogIndexPage.new(site, site.source, lang, section, catalog_data, locale, base_url)
      presentation = CatalogPresentation.new(site.data, lang, section)
      page.data.merge!(presentation.build(catalog_data, page.data.fetch('special_filters')))
      site.pages << page
    end

    def load_catalog_data(site, section_path)
      yaml_file = File.join(section_path, 'list.yml')
      if File.exist?(yaml_file)
        YAML.load_file(yaml_file)
      else
        Jekyll.logger.warn "PageGenerator:", "Catalog YAML file not found: #{yaml_file}"
        []
      end
    end

    def process_pedia_section(site, lang, section, section_path, locale, base_url)
      letters = {}
      all_articles = []
      Dir.glob(File.join(section_path, '*')).each do |letter_path|
        if File.directory?(letter_path)
          letter = File.basename(letter_path).downcase
          count = count_posts(site, lang, section, letter, letter_path)
          letters[letter] = count if count > 0
        end
      end

      letters = letters.sort.to_h

      Jekyll.logger.info "PageGenerator:", "Letters and counts: #{letters}"

      letters.each do |letter, count|
        Jekyll.logger.info "PageGenerator:", "Creating page for #{lang}/#{section}/#{letter} with #{count} posts"
        site.pages << LetterPage.new(site, site.source, lang, section, letter, locale, base_url)

        Dir.glob(File.join(section_path, letter, '*.md')).each do |file|
          next if File.basename(file) == 'index.md'
          content = File.read(file, encoding: 'utf-8')
          title = extract_title_from_content(content)
          if title
            url = "/#{lang}/#{section}/#{letter}/#{File.basename(file, '.md')}.html"
            all_articles << { 'title' => title, 'url' => url }
          end
          process_markdown_file(site, file, title, lang, locale, base_url)
        end
      end

      site.pages << SearchJsonPage.new(site, site.source, lang, section, all_articles)
      site.pages << PediaIndexPage.new(site, site.source, lang, section, letters, locale, base_url)
    end

    def process_markdown_file(site, file, title, lang, locale, base_url)
      return if @processed_pages.include?(file)

      source_path = file.delete_prefix("#{site.source}/")
      existing_page = @source_pages[source_path]
      page = existing_page || Jekyll::Page.new(site, site.source, File.dirname(file), File.basename(file))
      slug = File.basename(file, '.md')
      page.data['layout'] = 'base'
      page.data['title'] ||= title || slug.tr('_-', ' ')
      page.data['lang'] = lang
      page.data['locale'] = locale
      page.data['permalink'] = "/#{file.sub(site.source + '/', '').sub('.md', '.html')}"
      page.data['canonical_url'] = "#{base_url}#{page.data['permalink']}"

      metadata = site.data.dig('article_metadata', slug, lang) || {}
      page.data['seo_title'] = metadata['title'] if metadata['title']
      page.data['description'] ||= metadata['description'] || extract_description(page.content)
      page.data['description'] ||= locale.dig('seo', 'article').sub('%title%') { page.data['title'] }

      site.pages << page unless existing_page
      @processed_pages.add(file)
    rescue => e
      Jekyll.logger.error "PageGenerator:", "Error processing file #{file}: #{e.message}"
    end

    def extract_title_from_content(content)
      clean = content.sub(/\A\uFEFF/, '')
      match = clean.match(/^#\s*(.+)$/)
      match ? match[1].strip : nil
    end

    def extract_description(content)
      intro = content[0, 8_000].to_s.gsub(/<!--.*?-->|\{%.*?%\}|^\s*[~\x60]{3,}[^\n]*\n.*?^\s*[~\x60]{3,}[^\n]*$/m, '')
      intro.split(/\r?\n[ \t]*\r?\n/).each do |block|
        block = block.sub(/\A\uFEFF/, '').strip
        next unless block.match?(/\A[\p{L}\p{N}\[*_"“«]/)

        paragraph = Nokogiri::HTML.fragment(@markdown.convert(block)).at_css('p')
        next unless paragraph

        text = paragraph.text.gsub(/[[:space:]]+/, ' ').strip
        next unless text.scan(/\p{L}/).size >= 25
        return text if text.length <= 160

        prefix = text[0, 157]
        return "#{prefix.sub(/\s+\S*\z/, '').rstrip}…"
      end
      nil
    end

    def count_posts(site, lang, section, letter, letter_path)
      cache_key = "#{lang}/#{section}/#{letter}"
      return @page_cache[cache_key] if @page_cache.has_key?(cache_key)

      count = Dir.glob(File.join(letter_path, '*.md')).count { |file| File.basename(file) != 'index.md' }

      @page_cache[cache_key] = count
      Jekyll.logger.info "PageGenerator:", "Counting posts for #{cache_key}: #{count}"
      count
    end
  end

  class LetterPage < Page
    def initialize(site, base, lang, section, letter, locale, base_url)
      @site = site
      @base = base
      @dir  = File.join(lang, section, letter)
      @name = "index.md"

      self.process(@name)
      layout_file = File.join(base, '_layouts', 'letter_index.html')

      if File.exist?(layout_file)
        self.read_yaml(File.dirname(layout_file), File.basename(layout_file))
      else
          Jekyll.logger.warn "PageGenerator:", "Layout file 'letter_index.html' not found"
          self.data = {}
      end

      self.data['layout'] = 'letter_index'
      self.data['title'] = letter.upcase
      self.data['description'] = locale.dig('seo', 'letter').sub('%letter%', letter.upcase)
      self.data['letter'] = letter
      self.data['lang'] = lang
      self.data['locale'] = locale
      self.data['section'] = section
      self.data['permalink'] = "/#{lang}/#{section}/#{letter}/"
      self.data['canonical_url'] = "#{base_url}#{self.data['permalink']}"
    end
  end

  class PediaIndexPage < Page
    def initialize(site, base, lang, section, letters, locale, base_url)
      @site = site
      @base = base
      @dir  = File.join(lang, section)
      @name = "index.md"

      self.process(@name)
      layout_file = File.join(base, '_layouts', 'section_index.html')
      if File.exist?(layout_file)
        self.read_yaml(File.dirname(layout_file), File.basename(layout_file))
      else
        Jekyll.logger.warn "PageGenerator:", "Layout file 'section_index.html' not found"
        self.data = {}
      end
      self.data['layout'] = 'section_index'
      self.data['title'] = case lang
                           when 'en' then "Algopedia"
                           when 'ru' then "Алгопедия"
                           when 'zh' then "算法百科"
                           end
      self.data['letters'] = letters
      self.data['description'] = locale.dig('seo', 'pedia')
      self.data['lang'] = lang
      self.data['locale'] = locale
      self.data['section'] = section
      self.data['permalink'] = "/#{lang}/#{section}/"
      self.data['canonical_url'] = "#{base_url}#{self.data['permalink']}"
    end
  end

  class SearchJsonPage < Page
    def initialize(site, base, lang, section, all_articles)
      @site = site
      @base = base
      @dir  = File.join(lang, section)
      @name = "search.json"

      self.process(@name)
      self.data = {}
      self.data['layout'] = nil
      self.data['permalink'] = "/#{lang}/#{section}/search.json"

      sorted = all_articles.sort_by { |a| a['title'].downcase }
      self.content = JSON.generate(sorted)
      self.output = self.content
    end
  end

  class CatalogIndexPage < Page
    def initialize(site, base, lang, section, catalog_data, locale, base_url)
      @site = site
      @base = base
      @dir  = File.join(lang, section)
      @name = "index.md"

      self.process(@name)
      layout_file = File.join(base, '_layouts', 'catalog_index.html')
      if File.exist?(layout_file)
        self.read_yaml(File.dirname(layout_file), File.basename(layout_file))
      else
        Jekyll.logger.warn "PageGenerator:", "Layout file 'catalog_index.html' not found"
        self.data = {}
      end
      self.data['layout'] = 'catalog_index'
      category = site.data['catalog_sections'].find { |entry| entry['slug'] == section }
      self.data['title'] = locale.dig('catalog_title', section) || locale[category['label']]
      self.data['description'] = locale.dig('catalog_intro', section)
      self.data['catalog'] = catalog_data
      self.data['lang'] = lang
      self.data['locale'] = locale
      self.data['section'] = section
      self.data['permalink'] = "/#{lang}/#{section}/"
      self.data['canonical_url'] = "#{base_url}#{self.data['permalink']}"

      special_filters_file = File.join(base, lang, section, 'special_filters.yml')
      if File.exist?(special_filters_file)
        self.data['special_filters'] = YAML.load_file(special_filters_file)
      else
        self.data['special_filters'] = []
      end
    end
  end
end
