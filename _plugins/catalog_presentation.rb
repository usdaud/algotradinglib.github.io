module Jekyll
  class CatalogPresentation
    LANGUAGES = %w[en ru zh].freeze
    COMPARISON_FIELDS = {
      'soft' => %w[kind purpose programming markets access connectivity feeds brokers providers],
      'brokers' => %w[markets regions connectivity test_environment software],
      'market-data' => %w[markets feeds history connectivity access software],
      'community' => %w[platforms languages topic]
    }.freeze

    def initialize(site_data, language, section)
      @section = section
      @language_index = LANGUAGES.index(language)
      filters = site_data.fetch('catalog_filters')
      @config = filters.fetch('sections').fetch(section)
      @details = site_data.fetch('catalog_details').fetch(section, {})
      @tags = {}
      @aliases = {}

      filters.fetch('groups').each do |group, tags|
        tags.each do |id, tag|
          labels = tag.fetch('labels')
          aliases = [id, *labels, *tag.fetch('aliases', [])].map { |value| normalize(value) }.uniq
          @tags[id] = { 'id' => id, 'group' => group, 'label' => labels.fetch(@language_index), 'aliases' => aliases }
          aliases.each { |value| @aliases[value] = id }
        end
      end
    end

    def build(entries, special_filters)
      entries.each { |entry| decorate(entry) }
      available = entries.flat_map { |entry| entry.fetch('catalog_tags') }.uniq
      priority = (@config.fetch('quick') + special_filters.map { |filter| tag_id(filter) }).uniq
      ordered = (priority + @tags.keys).uniq.select { |id| available.include?(id) }
      groups = (@config.fetch('groups') + ['other']).filter_map do |group|
        tags = ordered.map { |id| @tags.fetch(id) }.select { |tag| tag.fetch('group') == group }
        { 'id' => group, 'tags' => tags } unless tags.empty?
      end

      sorted = entries.sort_by { |entry| normalize(entry['name']) }
      products = if @section == 'soft'
                   %w[application library].map do |kind|
                     { 'id' => kind, 'items' => sorted.select { |entry| entry['catalog_kind'] == kind } }
                   end.reject { |group| group['items'].empty? }
                 else
                   [{ 'id' => @section, 'items' => sorted }]
                 end

      {
        'catalog_groups' => products,
        'catalog_quick_filters' => priority.select { |id| available.include?(id) }.first(3).map { |id| @tags.fetch(id) },
        'catalog_filter_groups' => groups,
        'catalog_comparison_fields' => COMPARISON_FIELDS.fetch(@section)
      }
    end

    private

    def normalize(value)
      value.to_s.unicode_normalize(:nfkc).downcase.tr('ё', 'е').strip.gsub(/\s+/, ' ')
    end

    def tag_id(value)
      alias_key = normalize(value)
      return @aliases.fetch(alias_key) if @aliases.key?(alias_key)

      id = "tag-#{alias_key.gsub(/\s+/, '-')}"
      @tags[id] ||= { 'id' => id, 'group' => 'other', 'label' => value, 'aliases' => [alias_key] }
      id
    end

    def localized(value)
      value.is_a?(Array) ? value.fetch(@language_index) : value
    end

    def decorate(entry)
      id = File.basename(entry.fetch('pedia_link', entry.fetch('name')), '.html')
      details = @details.fetch(id, {})
      ids = Array(entry['filters']).map { |value| tag_id(value) }
      ids.concat(details.fetch('tags', []))
      if @section == 'soft'
        kind = details['kind'] || entry['kind']
        entry['catalog_kind'] = kind == 'library' ? 'library' : 'application'
        ids.unshift(entry['catalog_kind'])
      end
      tags = ids.uniq.map { |tag| @tags.fetch(tag) }
      by_group = tags.group_by { |tag| tag.fetch('group') }.transform_values do |items|
        items.map { |tag| tag.fetch('label') }.join(', ')
      end
      facts = facts_for(entry, details, by_group)
      summary = localized(details['summary']) || entry['description']
      entry.merge!(
        'catalog_id' => id,
        'catalog_summary' => summary,
        'catalog_tags' => tags.map { |tag| tag.fetch('id') },
        'catalog_badges' => badges_for(tags),
        'catalog_facts' => facts,
        'catalog_card_facts' => card_facts(facts),
        'catalog_example' => details['example'] || entry['code_example'],
        'catalog_source' => details['source'],
        'catalog_search' => [entry['name'], entry['description'], summary, *facts.values,
                             *tags.flat_map { |tag| tag.fetch('aliases') }, *details.fetch('keywords', [])].compact.join(' ')
      )
    end

    def facts_for(entry, details, groups)
      fields = groups.merge(
        'connectivity' => localized(details['connection']) || groups['connectivity'],
        'test_environment' => localized(details['test_environment']),
        'history' => localized(details['history']),
        'platforms' => localized(details['platform']) || groups['platforms'],
        'languages' => localized(details['language']) || groups['languages'],
        'topic' => localized(details['topic']) || entry['description'],
        'software' => Array(entry['supported_software']).join(', '),
        'brokers' => Array(entry['supported_brokers']).join(', '),
        'providers' => Array(entry['supported_data_providers']).join(', ')
      )
      fields.slice(*COMPARISON_FIELDS.fetch(@section)).reject { |_, value| value.to_s.empty? }
    end

    def card_facts(facts)
      case @section
      when 'brokers'
        facts.slice('markets', 'connectivity', 'test_environment')
      when 'market-data'
        facts.slice('markets', facts.key?('history') ? 'history' : 'feeds', 'connectivity')
      when 'community'
        facts.slice('platforms', 'languages', 'topic')
      else
        {}
      end
    end

    def badges_for(tags)
      return [] unless @section == 'soft'

      programming = tags.find { |tag| tag['group'] == 'programming' }
      remaining = tags.reject { |tag| tag['group'] == 'kind' || tag == programming }
      ([programming] + remaining).compact.first(3)
    end
  end
end
