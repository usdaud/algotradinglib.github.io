require 'minitest/autorun'

# Minimal interfaces used by the generator in these standalone tests.
module Jekyll
  class Generator
    def self.safe(_value); end
    def self.priority(_value); end
  end

  class PageWithoutAFile
    attr_reader :data

    def initialize(*)
      @data = {}
    end
  end
end

require_relative '../_plugins/link_converter'

class LinkConverterTest < Minitest::Test
  Page = Struct.new(:ext, :data, :content)
  Site = Struct.new(:pages, :source)

  def page(url, text = '', lang = 'en')
    Page.new('.md', { 'lang' => lang, 'permalink' => url }, text)
  end

  def render(text, others = [], url = '/en/pedia/r/ratio.html')
    source = page(url, text)
    Jekyll::LinkConverter.new.generate(Site.new([source, *others]))
    source.content
  end

  def test_missing_term_keeps_its_label_and_existing_link_still_works
    source = '[Insurance](../i/insurance.md) and [risk](../r/risk.md).'
    assert_equal 'Insurance and [risk](../r/risk.html).', render(source, [page('/en/pedia/r/risk.html')])
  end

  def test_links_reappear_when_the_english_term_is_restored
    text = '[Insurance](../i/insurance.md)'
    russian = page('/ru/pedia/i/insurance.html', '', 'ru')
    assert_equal 'Insurance', render(text.dup, [russian])
    assert_equal '[Insurance](../i/insurance.html)', render(text.dup, [russian, page('/en/pedia/i/insurance.html')])
  end

  def test_punctuation_and_multiple_missing_terms
    input = "[tenant](../r/renter's_insurance.md), [E-Trade](../e/e-trade.md), [author](../k/kenneth_i._chenault.md)."
    assert_equal 'tenant, E-Trade, author.', render(input)
  end

  def test_other_urls_and_images_keep_their_normal_conversion
    text = '[example](https://example.com/) [other](../elsewhere/file.md) [ROE](../r/return_%28roe%29.md) ![alt](../i/image.png)'
    result = render(text, [page('/en/pedia/r/return_(roe).html')])
    assert_includes result, '[example](https://example.com/){:target="_blank" rel="noopener noreferrer"}'
    assert_includes result, '[other](../elsewhere/file.html)'
    assert_includes result, '[ROE](../r/return_%28roe%29.html)'
    assert_includes result, '![alt](../i/image.png)'
    assert_equal '[other](../i/example.html)', render('[other](../i/example.md)', [], '/en/articles/example/')
  end

  def test_parentheses_and_renamed_terms_resolve_to_existing_html
    source = '[EU](../e/european_union_(eu).md) [ACH](../a/ach_(automated_clearing_house).md) [AlgoTrader](../a/algotrader.md)'
    pages = %w[e/european_union_(eu) a/automated_clearing_house_(ach) w/wyden].map { |key| page("/en/pedia/#{key}.html") }
    expected = '[EU](../e/european_union_%28eu%29.html) [ACH](../a/automated_clearing_house_%28ach%29.html) [AlgoTrader](../w/wyden.html)'
    assert_equal expected, render(source, pages)
  end

  def test_replacement_is_used_only_when_the_original_is_missing
    source = '[E-Trade](../e/e-trade.md)'
    assert_equal 'E-Trade', render(source.dup)
    pages = [page('/en/pedia/e/e_trade.html')]
    assert_equal '[E-Trade](../e/e_trade.html)', render(source.dup, pages)
    assert_equal '[E-Trade](../e/e-trade.html)', render(source.dup, pages + [page('/en/pedia/e/e-trade.html')])
  end

  def test_insider_trading_keeps_its_label_at_the_current_address
    result = render('[insider trading](../i/insider.md)', [page('/en/pedia/i/insider_trading.html')])
    assert_equal '[insider trading](../i/insider_trading.html)', result
  end

  def test_only_moved_html_terms_with_live_targets_receive_redirects
    target = '/en/pedia/w/wyden.html'
    site = Site.new([page(target), page('/en/pedia/a/automated_clearing_house_(ach).html')])
    Jekyll::LinkConverter.new.generate(site)
    assert_equal 3, site.pages.size
    redirect = site.pages.last.data
    assert_equal '/en/pedia/a/algotrader.html', redirect['permalink']
    assert_equal target, redirect['redirect_target']
    assert_equal 'term_redirect', redirect['layout']
    assert_equal false, redirect['sitemap']
  end

  def test_an_existing_article_always_takes_precedence_over_a_redirect
    site = Site.new([page('/en/pedia/a/algotrader.html'), page('/en/pedia/w/wyden.html')])
    Jekyll::LinkConverter.new.generate(site)
    assert_equal 2, site.pages.size
  end

  def test_missing_terms_do_not_modify_the_calculator
    formula = <<~'MARKDOWN'
      <!-- formula-inputs: {"inputs":{"P":120,"C_0":800,"C_1":900},"result_format":"percent"} -->

      \[ \mathrm{ROACE} = \frac{P}{(C_0+C_1)/2} \]
    MARKDOWN
    result = render("[industry](../m/manufacturing.md)\n\n#{formula}")
    assert_equal "industry\n\n#{render(formula)}", result
    assert_includes result, 'data-formula-expression='
  end

  def test_keeps_inline_text_and_array_brackets_around_a_deleted_term
    source = 'Compare [2, 3] with [label](../h/handle.md).'
    assert_equal 'Compare [2, 3] with label.', render(source)
  end

  def test_removed_term_embedded_in_python_no_longer_breaks_the_import
    source = "~~~python\n[import](../i/import.md) pandas as pd\n~~~\n"
    assert_equal "~~~python\nimport pandas as pd\n~~~\n", render(source)
  end
end
