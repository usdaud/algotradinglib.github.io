# frozen_string_literal: true

require 'minitest/autorun'
require 'tmpdir'
require_relative 'indexnow'

class IndexNowTest < Minitest::Test
  KEY = '1234567890abcdef' * 2
  BASE = IndexNow::ORIGIN
  RESPONSE = Struct.new(:code, :body)

  def setup
    @dir = Dir.mktmpdir
    @state = File.join(@dir, 'cached', 'accepted.json')
    @manifest = { 'key' => KEY, 'pages' => { "#{BASE}/" => 'a' * 64 } }
    @sent = []
    File.write(File.join(@dir, "#{KEY}.txt"), KEY)
  end

  def teardown
    FileUtils.remove_entry(@dir)
  end

  def page(path, body: 'Text', title: 'Title', canonical: path, extra: '', version: 1)
    output = File.join(@dir, path.end_with?('/') ? "#{path}index.html" : path)
    FileUtils.mkdir_p(File.dirname(output))
    File.write(output, <<~HTML)
      <!DOCTYPE html><html><head><title>#{title}</title>
      <link rel="canonical" href="#{BASE}#{canonical}">#{extra}
      <link rel="stylesheet" href="/assets/style.css?v=#{version}"></head>
      <body><main>#{body}<script src="/assets/catalog.js?v=#{version}"></script></main>
      <footer>#{version}</footer></body></html>
    HTML
  end

  def sitemap(*paths)
    entries = paths.map { |p| "<url><loc>#{BASE}#{p}</loc></url>" }
    File.write(File.join(@dir, 'sitemap.xml'), "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">#{entries.join}</urlset>")
  end

  def publish(*codes)
    fake = lambda do |uri, payload = nil|
      if payload
        assert_equal 'https://api.indexnow.org/indexnow', uri.to_s
        @sent << payload
        RESPONSE.new(codes.shift || '200', '')
      else
        assert_equal "#{BASE}/#{KEY}.txt", uri.to_s
        RESPONSE.new('200', "#{KEY}\n")
      end
    end
    IndexNow.stub(:request, fake) { IndexNow.publish(@manifest, @state) }
  end

  def test_selection_and_encoding
    sitemap('/', '/en/pedia/a/a&amp;b.html', '/zh/%E5%9B%BE.html', '/en/soft/?software=A',
            '/en/pedia/a/test.md', '/404.html', '/old.html', '/hidden.html')
    page('/')
    page('/en/pedia/a/a&b.html', canonical: '/en/pedia/a/a&amp;b.html')
    page('/zh/图.html')
    page('/old.html', canonical: '/')
    page('/hidden.html', extra: '<meta name="robots" content="NOINDEX,follow">')
    manifest = IndexNow.snapshot(@dir)
    assert_equal KEY, manifest['key']
    assert_equal ["#{BASE}/", "#{BASE}/en/pedia/a/a&b.html", "#{BASE}/zh/%E5%9B%BE.html"], manifest['pages'].keys
  end

  def test_content_and_metadata_count_but_clocks_and_assets_do_not
    sitemap('/')
    page('/')
    first = IndexNow.snapshot(@dir)
    page('/', version: 2)
    assert_equal first, IndexNow.snapshot(@dir)
    page('/', title: 'Updated')
    refute_equal first, IndexNow.snapshot(@dir)
    page('/', body: '<a href="/ru/">Text</a>')
    refute_equal first, IndexNow.snapshot(@dir)
  end

  def test_missing_files_or_empty_sitemaps_cannot_be_interpreted_as_deletions
    sitemap('/absent.html')
    assert_raises(Errno::ENOENT) { IndexNow.snapshot(@dir) }
    sitemap
    assert_raises(RuntimeError) { IndexNow.snapshot(@dir) }
    File.write(File.join(@dir, "#{KEY}.txt"), 'different')
    assert_raises(RuntimeError) { IndexNow.snapshot(@dir) }
  end

  def test_initial_and_unchanged_deployments_do_not_post
    publish
    assert_equal @manifest['pages'], JSON.parse(File.read(@state))
    publish
    assert_empty @sent
  end

  def test_updated_new_and_removed_urls_are_sent_once
    @manifest['pages']["#{BASE}/old.html"] = 'b' * 64
    @manifest['pages']["#{BASE}/unchanged/"] = 'c' * 64
    publish
    @manifest['pages'].delete("#{BASE}/old.html")
    @manifest['pages']["#{BASE}/"] = 'd' * 64
    @manifest['pages']["#{BASE}/new/"] = 'e' * 64
    publish('202')
    publish
    assert_equal [{ 'host' => 'algotradinglib.com', 'key' => KEY, 'keyLocation' => "#{BASE}/#{KEY}.txt",
                    'urlList' => ["#{BASE}/", "#{BASE}/new/", "#{BASE}/old.html"] }], @sent
    assert_equal @manifest['pages'], JSON.parse(File.read(@state))
  end

  def test_batch_limit_and_partial_failure
    publish
    10_001.times { |i| @manifest['pages']["#{BASE}/en/term-#{i}.html"] = 'f' * 64 }
    error = assert_raises(RuntimeError) { publish('200', '429') }
    assert_includes error.message, 'HTTP 429'
    assert_equal [10_000, 1], @sent.map { |item| item['urlList'].size }
    publish('200')
    assert_equal @sent[1], @sent[2]
    assert_equal @manifest['pages'], JSON.parse(File.read(@state))
  end

  def test_rejected_post_does_not_replace_baseline
    publish
    saved = File.binread(@state)
    @manifest['pages']["#{BASE}/"] = 'f' * 64
    %w[400 403 422 500].each do |code|
      assert_raises(RuntimeError) { publish(code) }
      assert_equal saved, File.binread(@state)
    end
  end

  def test_wrong_public_key_stops_before_post
    IndexNow.stub(:request, RESPONSE.new('200', 'wrong')) do
      assert_raises(RuntimeError) { IndexNow.publish(@manifest, @state) }
    end
    refute File.exist?(@state)
  end

  def test_http_transport_verifies_the_host_and_posts_utf8_json
    requests = []
    client = Object.new
    client.define_singleton_method(:request) do |req|
      requests << req
      RESPONSE.new('200', KEY)
    end
    connect = lambda do |host, port, options, &block|
      assert_includes [IndexNow::HOST, 'api.indexnow.org'], host
      assert_equal 443, port
      assert options[:use_ssl]
      block.call(client)
    end
    IndexNow.save(@state, { "#{BASE}/" => 'b' * 64 })
    Net::HTTP.stub(:start, connect) { IndexNow.publish(@manifest, @state) }
    assert_equal %w[GET POST], requests.map(&:method)
    assert_equal "#{BASE}/#{KEY}.txt", requests.first.uri.to_s
    assert_equal 'https://api.indexnow.org/indexnow', requests.last.uri.to_s
    assert_equal 'application/json; charset=utf-8', requests.last['Content-Type']
    assert_equal ["#{BASE}/"], JSON.parse(requests.last.body)['urlList']
  end

  def test_foreign_urls_and_unsafe_paths_are_rejected
    %w[https://algotradinglib.com.example.org/a/ http://algotradinglib.com/en/
       https://algotradinglib.com/../secret.html https://algotradinglib.com/%2E%2E/file.html
       https://algotradinglib.com/a.html#foo https://algotradinglib.com/foo?b=/].each do |url|
      assert_nil IndexNow.page_path(url)
    end
    @manifest['pages']['https://not-example.test/'] = 'b' * 64
    assert_raises(RuntimeError) { publish }
    refute File.exist?(@state)
  end
end
