require 'minitest/autorun'
require_relative '../_plugins/formula_source'

class FormulaSourceTest < Minitest::Test
  def test_markdown_links_do_not_start_or_end_a_tex_block
    source = <<~'MARKDOWN'
      \[
      \[alpha](../a/alpha.md) = \frac{2}{N + 1}
      \]

      \[
      \begin{align*}
      x &= y + 1\\
      y &= 0
      \end{align*}
      \]
    MARKDOWN

    expressions = FormulaSource.scan(source).expressions
    assert_equal 2, expressions.length
    assert expressions.all?(&:closed)
    assert_equal '\alpha = \frac{2}{N + 1}', FormulaSource.normalize(expressions[0].text)
    assert_includes expressions[1].text, '\end{align*}'
  end

  def test_only_a_chart_present_in_the_article_resolves_a_reference
    source = <<~'MARKDOWN'
      <!-- formula-chart: sma -->

      \[ \mathrm{SMA} = \frac{1}{N} \sum_{i=1}^{N} C_i \]

      <!-- formula-chart: absent -->

      \[ z = x + 1 \]

      {% include indicator_chart.html id="sma" %}
    MARKDOWN

    article = FormulaSource.scan(source)
    assert_equal 'sma', FormulaSource.reference(article.expressions[0], article)
    assert_nil FormulaSource.reference(article.expressions[1], article)
    markup = FormulaSource.wrap(source, chart_label: 'Voir le graphique')
    assert_includes markup, 'data-formula-chart-target="sma"'
    assert_includes markup, 'data-formula-chart-label="Voir le graphique"'
    assert_includes markup, 'data-formula-expression='
    refute_includes markup, 'data-formula-chart-target="absent"'
  end

  def test_repeated_worked_result_links_to_its_existing_calculator
    source = <<~'MARKDOWN'
      \[ \text{Total} = \$40 + \$10 \]

      \[ \text{Total} = \$50 \]

      \[ \text{Total} = \$51 \]
    MARKDOWN
    original, result, different = FormulaSource.entries(FormulaSource.scan(source), language: 'en')
    assert_equal [40.0, 10.0], original.calculator[:initial_values]
    assert_equal original.calculator_id, result.reference
    assert_nil result.calculator
    assert_nil different.reference
    markup = FormulaSource.wrap(source, chart_label: 'Go to the chart', language: 'en')
    assert_includes markup, 'id="formula-example-' + original.calculator_id + '"'
    assert_includes markup, 'data-formula-chart-target="' + original.calculator_id + '"'
  end

  def test_code_and_currency_preserve_their_markdown
    source = <<~'MARKDOWN'
      Paid $25 and $40. The number of periods is \(n\).

      ~~~text
      \[ y = x + 1 \]
      ~~~
    MARKDOWN

    expressions = FormulaSource.scan(source).expressions
    assert_equal [[:inline, 'n']], expressions.map { |expression| [expression.kind, expression.text] }
    assert_includes FormulaSource.wrap(source), 'Paid $25 and $40.'
    assert_includes FormulaSource.wrap(source), '\[ y = x + 1 \]'
  end

  def test_a_defined_acronym_is_one_scalar
    source = <<~'MARKDOWN'
      \[ G = \frac{EV}{BV} - 1 \]

      - \(EV\) = ending value
      - \(BV\) = beginning value
    MARKDOWN

    article = FormulaSource.scan(source)
    display = article.expressions.first
    calculator = FormulaSource.chart(display, display.text, article)
    assert_equal %w[EV BV], calculator[:inputs]
  end

  def test_unformatted_word_labels_are_calculable_in_display_math
    source = <<~'MARKDOWN'
      \[ Accretion Rate = \frac{New EPS - Old EPS}{Old EPS} \]

      \[ Accretion Rate = \frac{120-100}{100} = 0.2 \]

      \[ Доля прибыли = \frac{Чистая\, прибыль}{Выручка}. \]
    MARKDOWN

    formula, worked, localized = FormulaSource.entries(FormulaSource.scan(source), language: 'en')
    assert_equal '\\text{Accretion Rate} = \\frac{\\text{New EPS} - \\text{Old EPS}}{\\text{Old EPS}}', formula.tex
    assert_equal ['New EPS', 'Old EPS'], formula.calculator[:inputs]
    assert_equal formula.calculator[:body], worked.calculator[:body]
    assert_equal [120.0, 100.0], worked.calculator[:initial_values]
    assert_equal ['Чистая прибыль', 'Выручка'], localized.calculator[:inputs]
    assert_equal 'Доля прибыли', localized.calculator[:result]
  end

  def test_word_labels_do_not_resolve_ambiguous_symbol_products_or_functions
    source = <<~'MARKDOWN'
      \[ Yield = AB + x \]
      \[ Yield = a b + x \]
      \[ Yield = f(x) + 1 \]
      \[ Population = P_0 \cdot e^{rt} \]
      \[ Signal Line = EMA_{9}(MACD) \]
      \[ Yield = price (excluding interest) \]

      In a sentence, \(Yield = price + 1\).
    MARKDOWN

    entries = FormulaSource.entries(FormulaSource.scan(source))
    assert_equal 7, entries.length
    assert entries.none?(&:calculator)
  end

  def test_hyphenated_operand_labels_keep_their_meaning
    source = '\\[ Volume Oscillator = \\frac{Short-term volume - Long-term volume}{Long-term volume} \\]'
    entry = FormulaSource.entries(FormulaSource.scan(source)).first
    assert_equal ['Short-term volume', 'Long-term volume'], entry.calculator[:inputs]
    assert_equal ['/', ['-', ['input', 0], ['input', 1]], ['input', 1]], entry.calculator[:body]
  end

  def test_accents_inside_and_outside_index_braces_share_one_series
    first = FormulaExpression.parse('\text{Score}=\sum_{i=1}^{n}(y_i-\hat{y_i})^2')
    second = FormulaExpression.parse('\text{Score}=\sum_{i=1}^{n}(y_i-\hat{y}_{i})^2')
    assert_equal second, first
    assert_equal ['y', "y\u0302".unicode_normalize(:nfc)], first[:series].map { |sequence| sequence[:label] }

    lagged = FormulaExpression.parse('\text{Difference}=\hat{x_{t-1}}-x_t')
    assert_equal ["x\u0302_t-1", 'x_t'], lagged[:inputs]
    assert_nil FormulaExpression.parse('\text{Estimate}=\hat{x^2}+x')
  end

  def test_unformatted_numeric_indexes_match_tex_subscripts
    indexed = FormulaExpression.parse('\text{IQR}=Q_3-Q_1')
    assert_equal indexed, FormulaExpression.parse('\text{IQR}=Q3-Q1')
    assert_equal %w[Q_3 Q_1], indexed[:inputs]
    assert_nil FormulaExpression.parse('y=ABC3+x')
  end

  def test_juxtaposition_uses_individually_defined_symbols
    source = <<~'MARKDOWN'
      \[ C = a + bY \]
      \[ D = a + b Y \]

      - \(b\) is the marginal propensity to consume.
      - \(Y\) is income.
    MARKDOWN
    entries = FormulaSource.entries(FormulaSource.scan(source))
    expected = ['+', ['input', 0], ['*', ['input', 1], ['input', 2]]]
    assert entries.take(2).all? { |entry| entry.calculator[:body] == expected }
    assert_nil FormulaExpression.parse('C = a + bY')
    assert_equal ['PV'], FormulaExpression.parse('C = PV + 1', variable_names: %w[P V])[:inputs]
  end

  def test_tex_fraction_shorthand_and_ascii_comparisons
    explicit = FormulaExpression.parse('x = \frac{1}{n} + \frac{1}{2}')
    assert_equal explicit, FormulaExpression.parse('x = \frac1n + \frac12')
    assert_nil FormulaExpression.parse('x = \frac{1}20 + v')

    ordinary = FormulaExpression.parse('a\le b \ne c', standalone: true)
    assert_equal ordinary, FormulaExpression.parse('a <= b != c', standalone: true)
    assert_equal 'condition', ordinary[:body][0]
  end

  def test_a_displayed_numeric_calculation_can_use_its_printed_values
    source = <<~'MARKDOWN'
      \[ \frac{\$1,000}{(1.06)^3} \]

      \[ 42 \]

      Inline \(\frac{1000}{(1.06)^3}\).
    MARKDOWN
    calculation, number, inline = FormulaSource.entries(FormulaSource.scan(source), language: 'en')
    assert_equal [1000.0, 1.06, 3.0], calculation.calculator[:initial_values]
    assert_equal ['/', ['input', 0], ['^', ['input', 1], ['input', 2]]], calculation.calculator[:body]
    assert_nil number.calculator
    assert_nil inline.calculator
  end

  def test_braces_and_named_extremes_are_equivalent
    source = '\operatorname{max}\left\{0,S-K\right\}'
    spec = FormulaExpression.parse(source, standalone: true)
    assert_equal FormulaExpression.parse('\max(0,S-K)', standalone: true), spec
    assert_equal ['max', 0.0, ['-', ['input', 0], ['input', 1]]], spec[:body]
    assert_nil FormulaExpression.parse('\max(1)', standalone: true)
    assert_nil FormulaExpression.parse('X=\{y\}', standalone: true)
  end

  def test_interval_conditions_respect_open_and_closed_endpoints
    half_open = FormulaExpression.parse('x\in[a,b)', standalone: true)
    assert_equal ['condition', ["\u2264", ['input', 1], ['input', 0]], ['<', ['input', 0], ['input', 2]]], half_open[:body]
    assert_equal %w[x a b], half_open[:inputs]
    assert_nil FormulaExpression.parse('x\in\{a,b\}', standalone: true)
  end

  def test_multiple_expressions_on_one_source_line
    source = '\[x = 1\] \[y = 2\] and \(z\).'
    expressions = FormulaSource.scan(source).expressions
    assert_equal ['x = 1', 'y = 2', 'z'], expressions.map(&:text)
    assert_equal [1, 1, 1], expressions.map(&:line)
    assert_equal 3, FormulaSource.wrap(source).scan('data-formula-tex=').length
  end

  def test_dollar_formulas_allow_escaped_currency_and_stop_before_inline_tex
    source = <<~'MARKDOWN'
      The cash flow was $4,000. Its present value was \(\frac{4000}{1.1}\).
      The margin was $\frac{\$10}{\$25} = 40\%$.
    MARKDOWN

    expressions = FormulaSource.scan(source).expressions
    assert_equal ['\frac{4000}{1.1}', '\frac{\$10}{\$25} = 40\%'], expressions.map(&:text)
  end

  def test_display_delimiters_in_a_paragraph
    source = 'Calculate \[y = x + 2\] and $$z = y/2$$ in order.'
    expressions = FormulaSource.scan(source).expressions
    assert_equal [:display, :display], expressions.map(&:kind)
    assert expressions.all?(&:in_text)
    assert_equal 2, FormulaSource.wrap(source).scan('<span class="formula-math formula-math--display"').length
  end

  def test_chart_reference_applies_to_the_first_display_formula_in_a_list_item
    source = <<~'MARKDOWN'
      <!-- formula-chart: example -->

      1. Use \(x\) to evaluate \[y=x+2\] and \[z=y/2\].

      {% include formula_chart.html id="example" %}
    MARKDOWN
    entries = FormulaSource.entries(FormulaSource.scan(source))
    assert_equal [nil, 'example', nil], entries.map(&:reference)
    markup = FormulaSource.wrap(source, chart_label: 'View chart')
    assert_equal 1, markup.scan('data-formula-chart-target="example"').length
  end

  def test_inline_arithmetic_has_controls_and_symbol_aliases_remain_notation
    source = 'Use \(y = x + 2\). The nearby \(k = y\) names the result.'
    expressions = FormulaSource.scan(source).expressions
    assert_equal [:inline, :inline], expressions.map(&:kind)
    assert_equal 1, FormulaSource.wrap(source).scan('data-formula-expression=').length
  end

  def test_worked_example_reuses_the_formula_and_its_variable_names
    source = <<~'MARKDOWN'
      \[ \text{Margin} = \frac{R-C}{R} \]

      \[ \text{Margin} = \frac{\$1,000-\$800}{\$1,000} = 0.2 \text{ or }20\% \]
    MARKDOWN
    entries = FormulaSource.entries(FormulaSource.scan(source), language: 'en')
    original, example = entries.map(&:calculator)
    assert_equal original[:body], example[:body]
    assert_equal ['R', 'C'], example[:inputs]
    assert_equal [1000.0, 800.0], example[:initial_values]
    assert_equal 'percent', example[:result_format]
  end

  def test_mismatch_is_recorded_and_the_claimed_result_gets_no_calculator
    source = '\[ \text{Gain} = \frac{240-200}{200} = 0.25 \]'
    entry = FormulaSource.entries(FormulaSource.scan(source), language: 'en').first
    assert_nil entry.calculator
    assert_equal({ actual: 0.2, stated: 0.25, relation: '=', step: 1, rounded: false }, entry.mismatch)
    refute_includes FormulaSource.wrap(source, language: 'en'), 'data-formula-expression='
  end

  def test_display_formula_links_to_an_indicator_with_a_preset
    source = <<~'MARKDOWN'
      {% include indicator_chart.html id="sma" length="52" interval="week" %}

      <!-- formula-chart: sma -->
      \[ \text{SMA} = \frac{P_1 + \cdots + P_{52}}{52} \]
    MARKDOWN
    article = FormulaSource.scan(source)
    assert_equal ['sma'], article.examples.map(&:id)
    assert_equal 'sma', FormulaSource.entries(article).first.reference
  end

  def test_percent_example_reuses_a_template_written_in_percentage_points
    source = <<~'MARKDOWN'
      \[ \text{Ratio} = (P/V) \times 100 \]

      \[ \text{Ratio} = (7/35) \times 100\% = 20\% \]
    MARKDOWN
    spec = FormulaSource.entries(FormulaSource.scan(source), language: 'en').last.calculator
    assert_equal ['P', 'V'], spec[:inputs]
    assert_equal [7.0, 35.0], spec[:initial_values]
    assert_equal ['/', ['input', 0], ['input', 1]], spec[:body]
    assert_equal 'percent', spec[:result_format]
  end

  def test_declared_changes_are_independent_inputs
    source = <<~'MARKDOWN'
      \[ k = \frac{\[Delta](../d/delta.md) Y}{\Delta G} \]

      - \( \[Delta](../d/delta.md) Y \) is the change in output.
      - \( \Delta G \) denotes the change in spending.
    MARKDOWN
    article = FormulaSource.scan(source)
    spec = FormulaSource.entries(article).first.calculator
    assert_equal ['ΔY', 'ΔG'], spec[:inputs]
    assert_equal ['/', ['input', 0], ['input', 1]], spec[:body]
  end

  def test_the_title_and_indexed_definitions_supply_named_inputs
    source = <<~'MARKDOWN'
      # Net Present Value (NPV)

      \[ V = NPV+A \]
      \[ S = \sum_{t=1}^{n} CF_t \]

      Where \( [CF](../c/cash_flow.md)_t \) denotes the cash flow in period \(t\).
    MARKDOWN
    entries = FormulaSource.entries(FormulaSource.scan(source))
    assert_equal %w[NPV A], entries[0].calculator[:inputs]
    assert_equal [{ label: 'CF', first: 1 }], entries[1].calculator[:series]
  end

  def test_declared_matrices_and_vectors_do_not_become_scalar_inputs
    source = <<~'MARKDOWN'
      `z_k = H * x_k + v_k`

      - `H` is the measurement matrix.
      - `x_k` is the state vector.
      - `n` is the dimension of the state vector.

      Given a data matrix `X`, the standardized data are `Z = (X - m) / s`.

      \[ p = 1 / n \]
    MARKDOWN
    article = FormulaSource.scan(source)
    assert_equal %w[H x X], article.non_scalars
    assert_equal [nil, nil, ['n']], FormulaSource.entries(article).map { |entry| entry.calculator&.dig(:inputs) }
    assert_includes FormulaSource.wrap(source), '`Z = (X - m) / s`'
  end

  def test_standalone_assignments_and_inline_worked_values_keep_their_surroundings
    source = <<~'MARKDOWN'
      r = (P2-P1)/P1

      The change is `G = $120-$100 = $20` in this example. The number of samples is `n = 10`.

      ```python
      r = (P2-P1)/P1
      ```
    MARKDOWN
    entries = FormulaSource.entries(FormulaSource.scan(source), language: 'en')
    assert_equal %w[P_2 P_1], entries[0].calculator[:inputs]
    assert_equal [120.0, 100.0], entries[1].calculator[:initial_values]
    assert_nil entries[2].calculator
    rendered = FormulaSource.wrap(source, language: 'en')
    assert_includes rendered, "</div>\n\nThe change is <span"
    assert_includes rendered, '`n = 10`'
    assert_includes rendered, "```python\nr = (P2-P1)/P1\n```"
  end

  def test_display_formula_can_start_with_its_published_observations
    source = <<~'MARKDOWN'
      <!-- formula-inputs: {"inputs":{"r":0.05,"n":2},"series":{"C":[1000,1200]}} -->
      \[ PV = \sum_{t=1}^{n} \frac{C_t}{(1+r)^t} \]

      \[ S = \sum_{t=1}^{n} C_t \]
    MARKDOWN
    first, second = FormulaSource.entries(FormulaSource.scan(source))
    assert_equal ['n', 'r'], first.calculator[:inputs]
    assert_equal [2, 0.05], first.calculator[:initial_values]
    assert_equal [[1000, 1200]], first.calculator[:initial_series]
    refute first.invalid_inputs
    assert_nil second.calculator[:initial_values]

    invalid = FormulaSource.entries(FormulaSource.scan(source.sub('"n":2', '"n":3'))).first
    assert invalid.invalid_inputs
    assert_nil invalid.calculator[:initial_values]
  end
end

class FormulaWorkedExampleTest < Minitest::Test
  def worked(tex, english_numbers: false, decimal_comma: false)
    FormulaWorkedExample.build(tex, {}, variable_names: [], english_numbers: english_numbers, decimal_comma: decimal_comma)
  end

  def test_exact_arithmetic_keeps_currency_and_signed_operands_as_inputs
    example = worked('\text{Value} = (\$105-\$95) + (-3) = 7')
    assert_equal ['$105', '$95', '−3'], example[:calculator][:inputs]
    assert_equal [105.0, 95.0, -3.0], example[:calculator][:initial_values]
  end

  def test_numeric_approximation_must_match_the_displayed_precision
    supported = worked('k = 5/7 \approx 0.714')
    assert_equal [5.0, 7.0], supported[:calculator][:initial_values]
    rounded = worked('k = 5/7 = 0.714')[:mismatch]
    assert_equal '=', rounded[:relation]
    assert rounded[:rounded]
    assert_equal '≈', worked('k = 5/7 \approx 0.72')[:mismatch][:relation]
  end

  def test_an_ambiguous_comma_or_shared_operand_requires_source_context
    assert_nil worked('k = 1,200/4 = 300')
    assert_equal [1200.0, 4.0], worked('k = 1,200/4 = 300', english_numbers: true)[:calculator][:initial_values]
    assert_equal [1200.0, 4.0], worked('k = 1\,200/4 = 300')[:calculator][:initial_values]
    assert_nil worked('r = (120 - 100)/100 = .20')
  end

  def test_an_unlabeled_substitution_can_use_a_single_matching_definition
    article = FormulaSource.scan(<<~'MARKDOWN')
      \[ R = \frac{P-V}{V} \]

      \[ \frac{120-100}{100}\times100\% = 20\% \]
    MARKDOWN
    spec = FormulaSource.entries(article, language: 'en').last.calculator
    assert_equal 'R', spec[:result]
    assert_equal ['P', 'V'], spec[:inputs]
    assert_equal [120.0, 100.0], spec[:initial_values]
    assert_equal 'percent', spec[:result_format]

    ambiguous = FormulaSource.scan(<<~'MARKDOWN')
      \[ R=\frac{P-V}{V} \]

      \[ F=\frac{Q-W}{W} \]

      \[ \frac{120-100}{100}=20\% \]
    MARKDOWN
    assert_nil FormulaSource.entries(ambiguous).last.calculator
  end

  def test_template_and_numeric_substitution_can_share_one_block
    example = worked('\text{Ratio} = \frac{P}{V} = \frac{7}{35} = 0.2')
    assert_equal ['P', 'V'], example[:calculator][:inputs]
    assert_equal [7.0, 35.0], example[:calculator][:initial_values]
  end

  def test_a_value_by_itself_has_no_editable_calculation
    assert_nil worked('Y = 2.5')
    assert_nil worked('Y = 4\% = .04')
  end

  def test_a_single_substitution_can_be_calculated
    example = worked('Y = 12/7 + 2')
    assert_equal 'Y', example[:calculator][:result]
    assert_equal [12.0, 7.0, 2.0], example[:calculator][:initial_values]
    assert_nil example[:mismatch]
    assert_nil worked('12/7 + 2')
  end

  def test_a_published_average_uses_all_observations_including_duplicates
    example = worked('M = \frac{10\% + 12\% + 10\% - 4\%}{4} = 7\%')[:calculator]
    assert_equal [4], example[:initial_values]
    assert_equal [[0.1, 0.12, 0.1, -0.04]], example[:initial_series]
    assert_equal ['/', ['sum', 1, 0, ['series', 0]], ['input', 0]], example[:body]
    assert_equal 'percent', example[:result_format]
  end

  def test_a_hundred_percent_return_is_an_editable_input
    spec = worked('P = 50(1 + 100\%) = 100')[:calculator]
    assert_equal ['50', '1', '100%'], spec[:inputs]
    assert_equal [50.0, 1.0, 100.0], spec[:initial_values]
  end

  def test_worked_reductions_evaluate_each_index_at_the_printed_bounds
    sum = worked('P = 5 \cdot \sum_{i=1}^{3} 0.8^i = 9.76')
    assert_equal [5.0, 0.8], sum[:calculator][:initial_values]
    assert_equal ['*', ['input', 0], ['sum', 1, ['fixed', 3], ['^', ['input', 1], ['index']]]], sum[:calculator][:body]
    assert_nil sum[:mismatch]
    assert worked('P = 5 \cdot \sum_{i=1}^{3} 0.8^i = 9.77')[:mismatch]

    product = worked('G = \prod_{i=1}^{3}(1+0.2/i) = 1.408')
    assert_equal [1.0, 0.2], product[:calculator][:initial_values]
    assert_nil product[:mismatch]
    assert_nil worked('P = \sum_{i=1}^{65} 0.8^i')
    assert_nil worked('P = \sum_{i=0}^{3} 1/i')
  end

  def test_worked_extrema_accept_numeric_operands_and_rounded_results
    example = worked('Y = \mathrm{max}\left(0,\Biggl(\frac{5}{7}\Biggr)\right) \simeq 0.714')
    assert_equal [0.0, 5.0, 7.0], example[:calculator][:initial_values]
    assert_equal ['max', ['input', 0], ['/', ['input', 1], ['input', 2]]], example[:calculator][:body]
    assert_nil example[:mismatch]
  end

  def test_localized_worked_example_keeps_decimal_precision_and_input_labels
    spec = worked('R = 24,5\% + 1{,}02\% = 25,52\%', decimal_comma: true)[:calculator]
    assert_equal ['24,5%', '1,02%'], spec[:inputs]
    assert_equal [24.5, 1.02], spec[:initial_values]
    assert_equal 'percent', spec[:result_format]
    assert_equal [0.002, 10.0], worked('r = 0,002 \times 10 = 0,02', decimal_comma: true)[:calculator][:initial_values]
    assert_nil worked('r = 10,500/5 = 2100', decimal_comma: true)
  end

  def test_worked_amounts_keep_their_scale_and_printed_rounding
    ratio = worked('BCR = \frac{2 \text{ million}}{0.5 \text{ million}} = 4')[:calculator]
    assert_equal [2_000_000.0, 500_000.0], ratio[:initial_values]
    assert_equal ['2 million', '0.5 million'], ratio[:inputs]

    local = worked('V = 2,5 \text{млн} - 350 \text{тыс.} = 2,15 \text{млн}', decimal_comma: true)[:calculator]
    assert_equal [2_500_000.0, 350_000.0], local[:initial_values]

    approximate = worked('V = \frac{\$110 million}{0.0735} \approx \$1.497 \text{billion}')
    assert_equal [110_000_000.0, 0.0735], approximate[:calculator][:initial_values]
    assert worked('V = \frac{\$110 million}{0.0735} \approx \$1.496 \text{billion}')[:mismatch]
    assert worked('V = \frac{19}{7} \approx 3')[:calculator]
    assert_nil worked('V = 10 \text{million unknown} / 5 = 2')
  end

  def test_aligned_steps_preserve_the_unit_and_reuse_the_symbolic_inputs
    spec = worked(<<~'TEX')[:calculator]
      \begin{aligned}
      \text{Years} &= \frac{P}{A} \\
      &= \frac{2000}{400} \\
      &= 5 \text{ years}
      \end{aligned}
    TEX
    assert_equal ['P', 'A'], spec[:inputs]
    assert_equal [2000.0, 400.0], spec[:initial_values]
    assert_equal 'years', spec[:result_unit]
    assert_nil worked('\begin{align} x &= 1 + 2 \\ y &= 3 + 4 \end{align}')
  end
end

class FormulaExpressionTest < Minitest::Test
  def test_explicit_variable_names_and_precedence
    spec = FormulaExpression.parse('R = -x^2 + \frac{\text{Net Income}}{\text{Total Assets}}')
    assert_equal ['x', 'Net Income', 'Total Assets'], spec[:inputs]
    assert_equal ['+', ['neg', ['^', ['input', 0], 2.0]], ['/', ['input', 1], ['input', 2]]], spec[:body]
  end

  def test_a_standalone_displayed_expression_can_be_evaluated
    expression = '\frac{x-y}{y}'
    assert_nil FormulaExpression.parse(expression)
    spec = FormulaExpression.parse(expression, standalone: true)
    assert_nil spec[:result]
    assert_equal ['/', ['-', ['input', 0], ['input', 1]], ['input', 1]], spec[:body]
    assert_nil FormulaExpression.parse('x', standalone: true)
    assert_equal ['sum', 1, 0, ['series', 0]],
      FormulaExpression.parse('\sum_{i=1}^n x_i', standalone: true)[:body]
  end

  def test_approximations_and_explicit_extremes
    spec = FormulaExpression.parse('h \approx \max(x, -y, 0)')
    assert spec[:approximate]
    assert_equal ['max', ['input', 0], ['neg', ['input', 1]], 0.0], spec[:body]
  end

  def test_only_unambiguous_juxtaposition_multiplies
    spec = FormulaExpression.parse('r = 2(x + y) + (x)(y)')
    assert_equal ['+', ['*', 2.0, ['+', ['input', 0], ['input', 1]]],
      ['*', ['input', 0], ['input', 1]]], spec[:body]
    assert_nil FormulaExpression.parse('r = f(x)')
    assert_nil FormulaExpression.parse('r = x/2y')
  end

  def test_scalar_functions_can_follow_a_factor
    spec = FormulaExpression.parse('x=\sigma \sqrt{t}+\ln y+\sinh(z)')
    assert_equal %w[σ t y z], spec[:inputs]
    assert_equal ['+', ['+', ['*', ['input', 0], ['sqrt', ['input', 1]]], ['ln', ['input', 2]]],
      ['sinh', ['input', 3]]], spec[:body]
    assert_nil FormulaExpression.parse('x=\ln y (z)')
    assert_nil FormulaExpression.parse('x=t/2\sqrt{z}')
  end

  def test_financial_acronyms_are_available_as_supplied_scalars
    spec = FormulaExpression.parse('PV=\sum_{t=1}^{n}\frac{FCF_t}{(1+WACC)^t}')
    assert_equal %w[n WACC], spec[:inputs]
    assert_equal [{ label: 'FCF', first: 1 }], spec[:series]
  end

  def test_bounded_reductions_use_the_observations_in_index_order
    average = FormulaExpression.parse('M = \frac{1}{n}\sum_{i=1}^n x_i')
    assert_equal ['n'], average[:inputs]
    assert_equal({ 0 => 1 }, average[:bounds])
    assert_equal [{ label: 'x', first: 1 }], average[:series]
    assert_equal ['*', ['/', 1.0, ['input', 0]], ['sum', 1, 0, ['series', 0]]], average[:body]

    product = FormulaExpression.parse('G = \left(\prod_{i=0}^{n} (1 + r_i)\right) - 1')
    assert_equal [{ label: 'r', first: 0 }], product[:series]
    assert_equal ['-', ['prod', 0, 0, ['+', 1.0, ['series', 0]]], 1.0], product[:body]
  end

  def test_fixed_reductions_accept_editable_observations_without_a_period_input
    spec = FormulaExpression.parse('M=\frac{1}{5}\sum_{i=1}^{5} x_i')
    assert_empty spec[:inputs]
    assert_equal [{ label: 'x', first: 1, length: 5 }], spec[:series]
    assert_equal ['*', ['/', 1.0, 5.0], ['sum', 1, ['fixed', 5], ['series', 0]]], spec[:body]
    assert_nil FormulaExpression.parse('M=\sum_{i=1}^{65} x_i')
    assert_nil FormulaExpression.parse('M=\sum_{i=1}^{0} x_i')
  end

  def test_implicit_sums_require_a_common_observation_index
    spec = FormulaExpression.parse('R = \frac{\sum_i(r_i \cdot w_i)}{\sum w_i}')
    assert_equal ['N'], spec[:inputs]
    assert_equal({ 0 => 1 }, spec[:bounds])
    assert_equal [{ label: 'r', first: 1 }, { label: 'w', first: 1 }], spec[:series]
    assert_equal ['/', ['sum', 1, 0, ['*', ['series', 0], ['series', 1]]],
      ['sum', 1, 0, ['series', 1]]], spec[:body]
    assert_nil FormulaExpression.parse('R = \sum_i(x_i \cdot y_j)')
    assert_nil FormulaExpression.parse('R = \sum(\frac{i}{2} \cdot x_i)')
  end

  def test_zero_based_reduction_can_take_an_observation_count
    spec = FormulaExpression.parse('R = \frac{\sum_{i=0}^{n-1} x_i}{n}')
    assert_equal({ 0 => 1 }, spec[:bounds])
    assert_equal [{ label: 'x', first: 0 }], spec[:series]
    assert_equal ['/', ['sum', 0, 0, ['series', 0], -1], ['input', 0]], spec[:body]
  end

  def test_centering_a_sample_can_reuse_its_own_independent_sum
    spec = FormulaExpression.parse('D = \frac{1}{n}\sum_{i=1}^n \left|x_i-\frac{\sum_{j=1}^n x_j}{n}\right|')
    assert_equal ['n'], spec[:inputs]
    assert_equal [{label: 'x', first: 1}], spec[:series]
    assert_equal ['sum', 1, 0, ['abs', ['-', ['series', 0], ['/', ['sum', 1, 0, ['series', 0]], ['input', 0]]]]],
      spec[:body][2]
    assert_nil FormulaExpression.parse('D = \sum_{i=1}^n \sum_{j=1}^n (x_i - x_j)')
  end

  def test_piecewise_formula_keeps_both_sides_of_a_bounded_condition
    spec = FormulaExpression.parse(<<~'TEX')
      F(x) = \begin{cases}
        0 & \text{for } x < a \\
        \frac{x-a}{b-a} & \text{for } a \leq x \leq b \\
        1 & \text{for } x > b
      \end{cases}
    TEX
    assert_equal %w[x a b], spec[:inputs]
    assert_equal 'cases', spec[:body].first
    assert_equal [
      ['≤', ['input', 1], ['input', 0]],
      ['≤', ['input', 0], ['input', 2]]
    ], spec[:body][2][0]
  end

  def test_displayed_thresholds_keep_strict_and_inclusive_comparisons
    condition = FormulaExpression.parse('a \lt x \leq b', standalone: true)
    assert_equal %w[a x b], condition[:inputs]
    assert_equal ['condition', ['<', ['input', 0], ['input', 1]], ['≤', ['input', 1], ['input', 2]]],
      condition[:body]
    assert_nil FormulaExpression.parse('a \lt x \leq b')
    assert_nil FormulaExpression.parse('a \lt x \leq b \gt c', standalone: true)
    assert_nil FormulaExpression.parse('V=x\cdot 2=3\cdot 2=6', standalone: true)
    assert_nil FormulaExpression.parse('\sum_{i=1}^{n}q_{ij}\cdot x_i\leq a_j', standalone: true)
  end

  def test_scalar_formulas_can_name_a_squared_quantity_or_derivative
    variance = FormulaExpression.parse('\sigma^2 = \frac{(b-a)^2}{12}')
    assert_equal 'σ²', variance[:result]
    assert_equal %w[b a], variance[:inputs]

    derivative = FormulaExpression.parse("f'(x) = 2x")
    assert_equal 'f′(x)', derivative[:result]
    assert_equal ['*', 2.0, ['input', 0]], derivative[:body]
    assert_nil FormulaExpression.parse('A^T = X')
  end

  def test_accented_observations_keep_their_names_through_a_sum
    spec = FormulaExpression.parse('L = \frac{1}{n}\sum_{i=1}^{n}(y_i-\hat{y}_i)^2')
    assert_equal ['y', 'ŷ'], spec[:series].map { |sequence| sequence[:label] }
    assert_equal ['sum', 1, 0, ['^', ['-', ['series', 0], ['series', 1]], 2.0]], spec[:body][2]
    assert_nil FormulaExpression.parse('\overline{x+y} = x + y')
  end

  def test_function_definition_uses_the_first_argument_it_can_plot
    spec = FormulaExpression.parse('F(t, r) = P + (1+r)^t')
    assert_equal 'F(t, r)', spec[:result]
    assert_equal %w[P r t], spec[:inputs]
    assert_equal 2, spec[:horizontal]
    assert_nil FormulaExpression.parse('F(x) = f(x)')
  end

  def test_scalar_statistics_use_named_inputs
    spec = FormulaExpression.parse('\mathbb{E}[R_i] = R_f + \beta_i \cdot (E(R_m) - R_f)')
    assert_equal 'E(R_i)', spec[:result]
    assert_equal ['R_f', 'β_i', 'E(R_m)'], spec[:inputs]
    assert_equal ['+', ['input', 0], ['*', ['input', 1], ['-', ['input', 2], ['input', 0]]]], spec[:body]

    beta = FormulaExpression.parse('\beta = \frac{\operatorname{Cov}(R_i,R_m)}{\text{Variance}(R_m)}')
    assert_equal ['Cov(R_i, R_m)', 'Var(R_m)'], beta[:inputs]
    assert_equal ['/', ['input', 0], ['input', 1]], beta[:body]

    assert_nil FormulaExpression.parse('g = E(Y + a)')
    assert_nil FormulaExpression.parse('g = \sum_{i=1}^{n} \operatorname{Cov}(R_i,R_j)')
    article = FormulaSource.scan(<<~'MARKDOWN')
      - \(X\) is a vector.
      \[ C = \operatorname{Cov}(X,Y) + c \]
    MARKDOWN
    assert_nil FormulaSource.entries(article).last.calculator
  end

  def test_indexed_expected_returns_use_a_series
    spec = FormulaExpression.parse('E(R_p) = \sum_{i=1}^{n} w_i E(R_i)')
    assert_equal 'E(R_p)', spec[:result]
    assert_equal ['n'], spec[:inputs]
    assert_equal ['w', 'E(R)'], spec[:series].map { |sequence| sequence[:label] }
    assert_equal ['sum', 1, 0, ['*', ['series', 0], ['series', 1]]], spec[:body]
    assert_nil FormulaExpression.parse('y = \sum_{i=1}^{n} w_i E(R_i) + E(R_i)')
    moments = FormulaExpression.parse('E(X) = \sum_{i=1}^n p_i x_{i}')
    assert_equal ['p', 'x'], moments[:series].map { |sequence| sequence[:label] }
    assert_equal spec[:body], moments[:body]
    assert_nil FormulaExpression.parse('E(X) = \sum_{i=1}^n p_i x_j')
  end

  def test_localized_examples_with_explicit_thousands_and_decimal_marks
    article = FormulaSource.scan(<<~'MARKDOWN')
      \[ A = P \cdot r = 100\,000 \cdot 0{,}12345 = \$12\,345{,}00 \]
    MARKDOWN
    entry = FormulaSource.entries(article, language: 'ru').first
    assert_nil entry.mismatch
    assert_equal [100_000.0, 0.12345], entry.calculator[:initial_values]
  end

  def test_worked_prices_with_space_grouping_and_a_currency_unit
    article = FormulaSource.scan(<<~'MARKDOWN')
      \[ x = 10 000{,}50 - 2 000 = 8 000{,}50 \text{ EUR} \]
    MARKDOWN
    entry = FormulaSource.entries(article, language: 'ru').first
    assert_nil entry.mismatch
    assert_equal [10_000.5, 2_000.0], entry.calculator[:initial_values]
    assert_equal 'EUR', entry.calculator[:result_unit]
  end

  def test_parenthesized_arithmetic_inside_formatted_words
    spec = FormulaExpression.parse('\text{Gain} = \frac{\text{(Ending Value - Starting Value) + Income}}{\text{Starting Value}}')
    assert_equal ['Ending Value', 'Starting Value', 'Income'], spec[:inputs]
    assert_equal ['/', ['+', ['-', ['input', 0], ['input', 1]], ['input', 2]], ['input', 1]], spec[:body]

    label = FormulaExpression.parse('\text{Gross profit - fees} = P - F')
    assert_equal 'Gross profit - fees', label[:result]
    contextual = FormulaExpression.parse('Q = \text{Adjusted price (USD) - fee}')
    assert_equal ['Adjusted price (USD) - fee'], contextual[:inputs]
  end

  def test_comma_subscript_uses_the_last_index_for_a_defined_series
    spec = FormulaExpression.parse('Q = \sum_{i=1}^n (R_{p,i}-R_{b,i})^2')
    assert_equal ['R_p', 'R_b'], spec[:series].map { |sequence| sequence[:label] }
    assert_equal ['sum', 1, 0, ['^', ['-', ['series', 0], ['series', 1]], 2.0]], spec[:body]
    assert_nil FormulaExpression.parse('Q = \sum_{i=1}^n R_{i,p}')
    assert_nil FormulaExpression.parse('Q = \sum_{i=1}^n R_{p,i} + R_p')
    assert_nil FormulaExpression.parse('Q = \sum_{i=1}^n \sum_{j=1}^n R_{i,j}')
  end

  def test_declared_plain_acronyms_can_be_used_in_equations
    article = FormulaSource.scan(<<~'MARKDOWN')
      - PV is present value.
      - AF обозначает аннуитетный множитель.
      \[ C = \frac{PV}{AF} \]
    MARKDOWN
    assert_equal %w[PV AF], FormulaSource.entries(article).first.calculator[:inputs]
    assert_nil FormulaExpression.parse('C = \frac{PV}{AF}')
  end

  def test_an_acronym_on_the_left_can_refer_to_an_earlier_observation
    spec = FormulaExpression.parse('EMA_t = a \cdot P_t + (1-a) \cdot EMA_{t-1}')
    assert_equal 'EMA_t', spec[:result]
    assert_equal %w[a P_t EMA_t-1], spec[:inputs]
  end

  def test_an_indexed_ellipsis_can_explore_the_complete_series
    spec = FormulaExpression.parse('M = \frac{x_1 + x_2 + \cdots + x_n}{n}.')
    assert_equal ['n'], spec[:inputs]
    assert_equal [{ label: 'x', first: 1 }], spec[:series]
    assert_equal ['/', ['sum', 1, 0, ['series', 0]], ['input', 0]], spec[:body]
    assert_nil FormulaExpression.parse('M = \frac{2 x_1 + x_2 + \cdots + x_n}{n}')
    assert_nil FormulaExpression.parse('M = \frac{x_1 + y_2 + \cdots + x_n}{n}')
  end

  def test_plus_minus_choices_use_the_same_inputs
    bounds = FormulaExpression.parse('CI = m \pm q \cdot s')
    assert_equal %w[m q s], bounds[:inputs]
    product = ['*', ['input', 1], ['input', 2]]
    assert_equal ['+', ['input', 0], product], bounds[:body]
    assert_equal ['-', ['input', 0], product], bounds[:alternative_body]

    paired = FormulaExpression.parse('x = a \pm b \mp c')
    assert_equal ['-', ['+', ['input', 0], ['input', 1]], ['input', 2]], paired[:body]
    assert_equal ['+', ['-', ['input', 0], ['input', 1]], ['input', 2]], paired[:alternative_body]
    assert_nil FormulaExpression.parse('x = a \pm b \pm c')
  end

  def test_square_grouping_and_descriptive_subscripts
    spec = FormulaExpression.parse('g = \left[\text{Sales}_\text{current quarter} / \text{Sales}_{\text{same quarter last year}} - 1\right]')
    assert_equal ['Sales_current quarter', 'Sales_same quarter last year'], spec[:inputs]
    assert_equal ['-', ['/', ['input', 0], ['input', 1]], 1.0], spec[:body]
    assert_nil FormulaExpression.parse('g = [x, y]')
    assert_nil FormulaExpression.parse('g = [x]')
  end

  def test_numeric_exponents_can_precede_the_subscript
    conventional = 'Q_{t+1}^2 = a \cdot \epsilon_t^2 + b \cdot Q_t^{-2}'
    reversed = 'Q^2_{t+1} = a \cdot \epsilon^{2}_t + b \cdot Q^{-2}_t'
    expected = FormulaExpression.parse(conventional)
    assert_equal 'Q_t+1²', expected[:result]
    assert_equal expected, FormulaExpression.parse(reversed)
    assert_equal FormulaExpression.worked_steps(conventional), FormulaExpression.worked_steps(reversed)
  end

  def test_quantities_keep_units_in_worked_formulas
    tex = '\text{Average cost} = \frac{\$200,000}{10,000\text{ units}} = \$20\text{ per unit}'
    worked = FormulaWorkedExample.build(tex, {}, variable_names: [], english_numbers: true, standalone: true)
    chart = worked[:calculator]
    assert_equal [200_000.0, 10_000.0], chart[:initial_values]
    assert_equal ['$200,000', '10,000 units'], chart[:inputs]
    assert_equal 'per unit', chart[:result_unit]

    daily = FormulaExpression.parse('R = \frac{A}{365\text{ days}}')
    assert_equal ['/', ['input', 0], 365.0], daily[:body]
  end

  def test_percentage_change_labels_are_single_inputs
    chart = FormulaExpression.parse('D = \frac{\text{\% Change in EBIT}}{\%\,\text{Change in Sales}}')
    assert_equal ['% Change in EBIT', '% Change in Sales'], chart[:inputs]
    assert_equal ['/', ['input', 0], ['input', 1]], chart[:body]
  end

  def test_compound_units_and_percentage_equivalents_in_worked_examples
    revenue = 'R = \frac{100,000}{1 \text{quarter}} \times 4 \text{quarters/year} = 400,000 \text{dollars per year}'
    chart = FormulaWorkedExample.build(revenue, {}, variable_names: [], english_numbers: true)[:calculator]
    assert_equal [100_000.0, 1.0, 4.0], chart[:initial_values]
    assert_equal ['100,000', '1 quarter', '4 quarters/year'], chart[:inputs]
    assert_equal 'dollars per year', chart[:result_unit]

    cost = '\frac{\$500,000}{\$5,000,000} = 0.10, \text{ or } 10\%'
    chart = FormulaWorkedExample.build(cost, {}, variable_names: [], english_numbers: true)[:calculator]
    assert_equal [500_000.0, 5_000_000.0], chart[:initial_values]
    assert_equal 'percent', chart[:result_format]
  end

  def test_currency_suffixes_and_possessive_operand_labels
    exposure = 'E = \$80M - \$30M = \$50M'
    chart = FormulaWorkedExample.build(exposure, {}, variable_names: [], english_numbers: true)[:calculator]
    assert_equal [80_000_000.0, 30_000_000.0], chart[:initial_values]
    assert_equal ['M'], FormulaExpression.worked_steps('E = 80M - 30M = 50M')[:inputs]

    source = "Value = Total \\, Shareholders' \\, Equity / Outstanding Shares"
    formatted = FormulaExpression.textual_variant(source)
    chart = FormulaExpression.parse(formatted)
    assert_equal ["Total Shareholders' Equity", 'Outstanding Shares'], chart[:inputs]
  end

  def test_indicator_percent_tokens_preserve_the_formula_units
    range = FormulaExpression.parse('\%R = -100 (H - C) / (H - L)')
    assert_equal '%R', range[:result]
    assert_equal ['H', 'C', 'L'], range[:inputs]
    interest = FormulaExpression.parse('\text{Short Interest} (\%) = 100 A / B')
    assert_equal 'Short Interest (%)', interest[:result]
    assert_nil interest[:result_format]
  end

  def test_explicit_base_logarithms_and_natural_exponentials
    spec = FormulaExpression.parse('g = \alpha \cdot x + \log_{10}(x)')
    assert_equal ['α', 'x'], spec[:inputs]
    assert_equal ['+', ['*', ['input', 0], ['input', 1]], ['/', ['ln', ['input', 1]], ['ln', 10.0]]], spec[:body]
    exponential = FormulaExpression.parse('g = e^{r \cdot t}')
    assert_equal ['r', 't'], exponential[:inputs]
    assert_equal ['exp', ['*', ['input', 0], ['input', 1]]], exponential[:body]
    assert_nil FormulaExpression.parse('g = d x')
    assert_nil FormulaExpression.parse('g = \frac{\Delta Y}{\Delta G}')
    assert_nil FormulaExpression.parse('g = \lambda \Sigma w')
  end

  def test_equation_environments_and_formatted_function_names
    source = '\begin{equation*}y = \operatorname{exp}(x) + \mathrm{abs}(a)\end{equation*}'
    spec = FormulaExpression.parse(source)
    assert_equal ['x', 'a'], spec[:inputs]
    assert_equal ['+', ['exp', ['input', 0]], ['abs', ['input', 1]]], spec[:body]

    worked = FormulaExpression.worked_steps('\begin{equation}x=2+3=5\end{equation}')
    assert_equal 5, FormulaWorkedExample.evaluate(worked[:steps][0])
    assert_nil FormulaExpression.parse('y = \operatorname{f}(x)')
  end

  def test_conditional_probabilities_have_bounded_event_inputs
    conditional = FormulaExpression.parse('P(A\mid B) = \frac{P(A\cap B)}{P(B)}')
    assert_equal 'P(A | B)', conditional[:result]
    assert_equal ['P(A ∩ B)', 'P(B)'], conditional[:inputs]
    assert_equal [0, 1], conditional[:probability_inputs]
    assert conditional[:probability_result]
    assert_equal ['/', ['input', 0], ['input', 1]], conditional[:body]

    chain = FormulaExpression.parse('\Pr(X=x,Y=y)=\Pr(X=x)\mathbb{P}(Y=y\mid X=x)')
    assert_equal 'P(X=x, Y=y)', chain[:result]
    assert_equal ['P(X=x)', 'P(Y=y | X=x)'], chain[:inputs]
    assert_equal ['*', ['input', 0], ['input', 1]], chain[:body]

    assert_nil FormulaExpression.parse('y = P(t)')
  end

  def test_unresolved_notation_is_left_for_a_domain_specific_model
    [
      'y = AB + x', 'y = x^12', 'y = x^a_t', 'y = x + y',
      'P = \sum_t C', 'y = \max(x, 10,000)', 'y = \log(x)',
      'P = \sum_{i=1}^n x_i + x_i', 'P = \sum_{i=1}^n x_i + \sum_{i=1}^m x_i',
      'y = x = z', 'y = \frac{1}{2}', 'G_k = P_k \cdot F_k^T \cdot P_{k+1}^{-1}'
    ].each { |source| assert_nil FormulaExpression.parse(source), source }
  end
end
