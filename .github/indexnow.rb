# frozen_string_literal: true

require 'digest'
require 'fileutils'
require 'json'
require 'net/http'
require 'uri'

# The snapshot stays outside the published site. Only the job following a successful
# Pages deployment is allowed to send it, and only accepted batches advance state.
module IndexNow
  HOST = 'algotradinglib.com'
  ORIGIN = "https://#{HOST}"
  ENDPOINT = URI('https://api.indexnow.org/indexnow')
  KEY = /\A[0-9a-f]{32}\z/
  BATCH_SIZE = 10_000

  module_function

  def report(message)
    puts message
    summary = ENV['GITHUB_STEP_SUMMARY']
    File.open(summary, 'a') { |file| file.puts "- #{message}" } if summary && !summary.empty?
  end

  def page_path(url)
    return unless url.start_with?("#{ORIGIN}/") && url.end_with?('/', '.html')
    return if url.match?(/[?#\s]/) || !url.ascii_only?

    path = URI::DEFAULT_PARSER.unescape(url.delete_prefix(ORIGIN))
    return if path.match?(/[\\?#\x00-\x1f]/) || path.include?('//')
    return if path.split('/').any? { |part| part == '.' || part == '..' }
    return if path == '/404.html'

    path
  end

  def fingerprint(path, url)
    doc = Nokogiri::HTML(File.binread(path), nil, 'UTF-8')
    canonical = doc.at_css('link[rel="canonical"]')&.[]('href')
    return unless canonical && URI::DEFAULT_PARSER.unescape(canonical) == URI::DEFAULT_PARSER.unescape(url)
    return if doc.css('meta[name="robots"]').any? { |tag| tag['content'].to_s.match?(/\b(noindex|none)\b/i) }

    main = doc.at_css('main') or raise "No main content at #{url}"
    # Catalog assets carry build timestamps. Footer years and navigation
    # changes must not turn a single article edit into a site-wide submission.
    main.css('script[src]').remove
    head = doc.css('head title, head meta[name="description"], head link[hreflang], head script[type="application/ld+json"]')
    Digest::SHA256.hexdigest((head.to_html + main.to_html).gsub(/\r\n?/, "\n"))
  end

  def snapshot(site)
    require 'nokogiri'

    keys = Dir.children(site).select { |name| name.end_with?('.txt') && KEY.match?(File.basename(name, '.txt')) }
    raise 'Expected one IndexNow key file in the site root' unless keys.size == 1

    key = File.basename(keys.first, '.txt')
    raise 'Invalid public key file' unless File.binread(File.join(site, keys.first)).strip == key

    sitemap = Nokogiri::XML(File.binread(File.join(site, 'sitemap.xml'))) { |config| config.strict.nonet }
    pages = {}
    sitemap.remove_namespaces!.xpath('/urlset/url/loc').each do |loc|
      url = loc.text.strip
      path = page_path(url)
      next unless path

      path += 'index.html' if path.end_with?('/')
      digest = fingerprint(File.join(site, path.delete_prefix('/')), url)
      pages[url] = digest if digest
    end
    raise 'No canonical pages found in the sitemap' if pages.empty?

    report "IndexNow inspected #{pages.size} canonical pages"
    { 'key' => key, 'pages' => pages }
  end

  def request(uri, payload = nil)
    req = payload ? Net::HTTP::Post.new(uri) : Net::HTTP::Get.new(uri)
    if payload
      req['Content-Type'] = 'application/json; charset=utf-8'
      req.body = JSON.generate(payload)
    end
    Net::HTTP.start(uri.host, uri.port, use_ssl: true, open_timeout: 5, read_timeout: 20) do |http|
      http.request(req)
    end
  end

  def verify_key(key)
    location = URI("#{ORIGIN}/#{key}.txt")
    [0, 5, 15, 30].each do |delay|
      sleep(delay) if delay.positive?
      response = request(location)
      return location.to_s if response.code == '200' && response.body.to_s.strip == key

      break unless response.code == '404' || response.code.start_with?('5')
    end
    raise 'The published IndexNow key could not be verified'
  end

  def save(path, pages)
    FileUtils.mkdir_p(File.dirname(path))
    File.write("#{path}.tmp", JSON.generate(pages))
    File.rename("#{path}.tmp", path)
  end

  def publish(manifest, state)
    key = manifest.fetch('key')
    raise 'Invalid IndexNow key' unless KEY.match?(key)

    current = manifest.fetch('pages')
    previous = File.file?(state) ? JSON.parse(File.read(state)) : nil
    [current, previous].compact.each do |pages|
      unless pages.is_a?(Hash) && !pages.empty? && pages.all? { |url, hash| page_path(url) && /\A[0-9a-f]{64}\z/.match?(hash) }
        raise 'Invalid IndexNow snapshot'
      end
    end

    location = verify_key(key)
    unless previous
      # A first run or an evicted cache is not evidence that every page changed.
      save(state, current)
      report "IndexNow verified the key and recorded #{current.size} pages as the initial baseline"
      return
    end

    changed = current.keys.select { |url| current[url] != previous[url] }
    removed = previous.keys - current.keys
    report "IndexNow found #{changed.size} new or changed pages and #{removed.size} removed pages"
    (changed.sort + removed.sort).each_slice(BATCH_SIZE) do |batch|
      response = request(ENDPOINT, 'host' => HOST, 'key' => key, 'keyLocation' => location, 'urlList' => batch)
      unless %w[200 202].include?(response.code)
        raise "IndexNow returned HTTP #{response.code}. Unsent changes will be retried on the next deployment."
      end

      batch.each do |url|
        current.key?(url) ? previous[url] = current[url] : previous.delete(url)
      end
      save(state, previous)
      report "IndexNow accepted #{batch.size} URLs (HTTP #{response.code})"
    end
  end
end

if $PROGRAM_NAME == __FILE__
  command, input, output = ARGV
  abort 'Usage: indexnow.rb snapshot SITE MANIFEST | publish MANIFEST STATE' unless ARGV.length == 3
  case command
  when 'snapshot'
    IndexNow.save(output, IndexNow.snapshot(input))
  when 'publish'
    abort 'IndexNow publication is restricted to the production Pages workflow' unless
      ENV['GITHUB_ACTIONS'] == 'true' && ENV['GITHUB_REPOSITORY'] == 'usdaud/algotradinglib.github.io' &&
        ENV['GITHUB_REF'] == 'refs/heads/main'
    IndexNow.publish(JSON.parse(File.read(input)), output)
  else
    abort 'Expected snapshot or publish'
  end
end
