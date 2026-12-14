module Jekyll
  require 'set'
  require 'uri'
  require_relative 'formula_source'

  class LinkConverter < Jekyll::Generator
    safe true
    priority :low

    # Term files can have parentheses in their names. Resolve the whole .md suffix
    # before the general link converter sees the first closing parenthesis.
    TERM_LINK = %r{(?<![!\\])\[([^\[\]\r\n]+)\]\(\.\./([a-z0-9]/[^/\s\[\]?#]+?)\.md\)}
    # Only these paths were linked as HTML. A page at a .md URL would be
    # served as Markdown by GitHub Pages, so repair those links at source.
    MOVED_TERMS = {
      'a/algotrader' => 'w/wyden',
      'e/e-trade' => 'e/e_trade',
      'i/insider' => 'i/insider_trading',
      'n/negotiable_instruments' => 'n/negotiable_instrument'
    }.freeze
    RENAMED_TERMS = MOVED_TERMS.merge(
      'a/ach_(automated_clearing_house)' => 'a/automated_clearing_house_(ach)',
      'e/environmental,_social,_and_governance_(esg)_investing' => 'e/environmental_social_and_governance_(esg)_investing'
    ).freeze

    def generate(site)
      permalinks = site.pages.map { |page| page.data['permalink'] }.compact.to_set
      site.pages.each do |page|
        if page.ext == ".md"
          convert_links(page, permalinks)
        end
      end
      add_term_redirects(site, permalinks)
    end

    def convert_links(page, permalinks)
      chart_label = page.data.dig('locale', 'formula_chart', 'jump_to_chart')
      page.content = FormulaSource.wrap(page.content, chart_label: chart_label, language: page.data['lang'])
      resolve_term_links(page, permalinks)
      page.content.gsub!(/(\[.*?\])\((.*?)\)/) do |match|
        link_text = $1
        link_url = $2

        if internal_link?(link_url)
          if link_url.end_with?('.md')
            "#{link_text}(#{link_url.sub('.md', '.html')})"
          else
            "#{link_text}(#{link_url})"
          end
        else
          "#{link_text}(#{link_url}){:target=\"_blank\" rel=\"noopener noreferrer\"}"
        end
      end
    end

    private

    def add_term_redirects(site, permalinks)
      MOVED_TERMS.each do |old_slug, new_slug|
        path = "/en/pedia/#{old_slug}.html"
        target = "/en/pedia/#{new_slug}.html"
        next if permalinks.include?(path) || !permalinks.include?(target)

        page = PageWithoutAFile.new(site, site.source, File.dirname(path).delete_prefix('/'), File.basename(path))
        page.data.merge!('layout' => 'term_redirect', 'permalink' => path, 'redirect_target' => target, 'sitemap' => false)
        site.pages << page
      end
    end

    def resolve_term_links(page, permalinks)
      prefix = "/#{page.data['lang']}/pedia/"
      return unless page.data['permalink'].to_s.start_with?(prefix)

      page.content.gsub!(TERM_LINK) do |link|
        label, raw = Regexp.last_match.captures
        slug = URI::DEFAULT_PARSER.unescape(raw)
        if permalinks.include?("#{prefix}#{slug}.html")
          next link unless raw.include?('(') || raw.include?(')')
        else
          raw = RENAMED_TERMS[slug]
          next label unless raw && permalinks.include?("#{prefix}#{raw}.html")
        end
        path = raw.gsub('(', '%28').gsub(')', '%29')
        "[#{label}](../#{path}.html)"
      end
    end

    def internal_link?(link_url)
      !link_url.start_with?('http', 'https', 'www.', '/', 'mailto:')
    end
  end
end
