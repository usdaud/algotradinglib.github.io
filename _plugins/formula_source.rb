require 'cgi'
require 'json'
require_relative 'formula_expression'
require_relative 'formula_worked_example'

module FormulaSource
  Expression = Struct.new(:kind, :text, :line, :start, :finish, :closed, :example, :in_text, :inputs, keyword_init: true)
  Example = Struct.new(:kind, :id, :line, keyword_init: true)
  Article = Struct.new(:expressions, :examples, :variable_names, :non_scalars, keyword_init: true)
  Entry = Struct.new(:expression, :tex, :reference, :calculator, :calculator_id, :mismatch, :invalid_inputs, keyword_init: true)

  FENCE = /\A[ \t]{0,3}(\x60{3,}|~{3,})(.*)/
  RAW_HTML = /\A[ \t]{0,3}<(?<tag>pre|script|style|textarea)\b/i
  SQUARE_OPEN = /\\+\[(?![^\[\]\r\n]+\]\(\.\.\/[^\r\n]*?\.md\))/
  DISPLAY = /\A[ \t]*(?<open>#{SQUARE_OPEN}|\$\$|\\+begin\{(?<environment>(?:equation|align|gather|multline|eqnarray)\*?)\})/
  INLINE = /
    (?<code>\x60+)(?<literal>.+?)\k<code> |
    #{SQUARE_OPEN}(?<square>.*?)\\+\] |
    (?<![\\$])\$\$(?<double_dollar>.*?)\$\$(?!\$) |
    \\+\((?<tex>.*?)\\+\) |
    (?<![\\$])\$(?<dollar>(?![\s$])(?:\\\$|\\(?![($])|[^\\$\r\n])+?(?<![\s\\]))\$(?!\$) |
    <\/?[a-zA-Z][^>\r\n]*>
  /x
  MATH_SYMBOLS = /\\[a-zA-Z]|[=+_*^<>±×÷∑√≤≥≈]|\A[a-zA-Z]\z/
  ASSIGNMENT = /\A[ \t]*(?:[-*+]\s+)?(?:\*\*)?[\p{L}][\p{L}\p{N}_(). %\/-]{0,65}(?:\*\*)?\s*(?:=|≈)\s*\S/
  EXAMPLE = /\{%-?\s*include\s+(indicator_chart|formula_chart)\.html\s+id=(?:"([^"]+)"|'([^']+)')(?:\s+\w+=(?:"[^"]*"|'[^']*'))*\s*-?%\}/
  EXAMPLE_REFERENCE = /\A[ \t]*<!--\s*formula-chart:\s*([a-zA-Z][a-zA-Z0-9-]*)\s*-->[ \t]*\r?\n?\z/
  INPUT_VALUES = /\A[ \t]*<!--\s*formula-inputs:\s*(\{[^\r\n]*\})\s*-->[ \t]*\r?\n?\z/
  MAXIMUM_SERIES_LENGTH = FormulaExpression::MAXIMUM_SERIES_LENGTH
  DEFINITION_START = /\A[ \t]*(?:[-*+][ \t]+)?(?:(?:[Ww]here|[Гг]де|其中)[ \t]+)?/
  DEFINITION_END = /[ \t]*(?:[=:：–—]|(?:is|represents|denotes|это|обозначает|означает|представляет)(?=[ \t]))/
  ACRONYM = /(?<acronym>[A-Z]{2,10})(?:_(?:\{[[:alnum:]]{1,12}\}|[[:alnum:]]))?/
  VARIABLE_DEFINITION = /#{DEFINITION_START}(?:\*\*)?(?:\\+\(\s*#{ACRONYM}\s*\\+\)|\x60#{ACRONYM}\x60|\$#{ACRONYM}\$)(?:\*\*)?#{DEFINITION_END}/
  SINGLE_SYMBOL = /(?<symbol>[[:alpha:]]|\\[A-Za-z]+)/
  SINGLE_DEFINITION = /#{DEFINITION_START}(?:\*\*)?(?:\\+\(\s*#{SINGLE_SYMBOL}\s*\\+\)|\x60#{SINGLE_SYMBOL}\x60|\$#{SINGLE_SYMBOL}\$)(?:\*\*)?#{DEFINITION_END}/
  ACRONYM_DEFINITION = /#{DEFINITION_START}(?:\*\*)?#{ACRONYM}(?:\*\*)?#{DEFINITION_END}[ \t]*[[:alpha:]]/
  CHANGE_DEFINITION = /#{DEFINITION_START}\\+\(\s*\\+Delta\s*([A-Za-z])\s*\\+\)#{DEFINITION_END}/
  TITLE_ACRONYM = /\A#[ \t]+[^\r\n]+\(([A-Z]{2,10})\)[ \t]*\r?\n?\z/
  LABEL = /(?:[A-Za-z]{1,10}|\\[A-Za-z]+)(?:_(?:\{[[:alnum:]+-]{1,20}\}|[[:alnum:]]+))?/
  MARKED_LABEL = /(?:\x60(?<label>#{LABEL})\x60|\\+\(\s*(?<label>#{LABEL})\s*\\+\))/
  MATRIX_OR_VECTOR = /(?<![[:alpha:]])(?:matrix|vector|матриц[[:alpha:]]*|вектор[[:alpha:]]*)(?![[:alpha:]])/
  NON_SCALAR_DEFINITION = /#{DEFINITION_START}#{MARKED_LABEL}#{DEFINITION_END}\s*(?<role>[^.?!\r\n]{0,72}?#{MATRIX_OR_VECTOR})/i
  NON_SCALAR_NAME = /#{MATRIX_OR_VECTOR}[ \t]+#{MARKED_LABEL}/i
  ARTICLE_LINK = /\[([^\[\]\r\n]+)\]\(\.\.\/[^\r\n]*?\.md\)/
  ESCAPED_COMMAND = /(?<!\\)\\\\(?=(?:begin|end|frac|dfrac|tfrac|sqrt|text|mathrm|mathbf|left|right|times|cdot|cdots|ldots|sum|prod|int|log|ln|exp|alpha|beta|sigma|mu|theta|pi|rho|pm|max|min|overline|operatorname)\b)/

  def self.scan(markdown, assignments: true)
    article = Article.new(expressions: [], examples: [], variable_names: [], non_scalars: [])
    offset = 0
    fence = nil
    raw_html = nil
    block = nil
    example = nil
    inputs = nil
    front_matter = markdown.match?(/\A\uFEFF?---[ \t]*\r?\n/)

    markdown.each_line.with_index(1) do |line, number|
      start = offset
      offset += line.length

      if front_matter
        front_matter = false if number > 1 && line.match?(/\A(?:---|\.\.\.)[ \t]*\r?\n?\z/)
        next
      end

      marker = FENCE.match(line)
      if fence
        fence = nil if marker && marker[1][0] == fence[0] && marker[1].length >= fence.length && marker[2].strip.empty?
        next
      end
      if raw_html
        raw_html = nil if raw_html.match?(line)
        next
      end

      opening = DISPLAY.match(line)
      raw_opening = RAW_HTML.match(line)
      if block
        if (closing = block[:pattern].match(line))
          append_block(article, markdown, block, start + closing.begin(0), start + closing.end(0), true)
          start += closing.end(0)
          line = line[closing.end(0)..-1]
          marker = nil
          raw_opening = nil
        elsif marker || raw_opening || (opening && !opening[:environment]) || line.match?(/\A {0,3}\#{1,6}[ \t]/)
          append_block(article, markdown, block, start, start, false)
        else
          next
        end
        block = nil
      end

      if marker
        fence = marker[1]
        example = nil
        inputs = nil
        next
      end
      if raw_opening
        closing = /<\/#{Regexp.escape(raw_opening[:tag])}\s*>/i
        raw_html = closing unless closing.match?(line)
        example = nil
        inputs = nil
        next
      end

      if (reference = EXAMPLE_REFERENCE.match(line))
        example = reference[1]
        next
      end
      if (values = INPUT_VALUES.match(line))
        inputs = values[1]
        next
      end
      while (opening = DISPLAY.match(line))
        block = start_display(opening, start, number, example, inputs)
        example = nil
        inputs = nil
        closing = block[:pattern].match(line, opening.end(0))
        break unless closing

        append_block(article, markdown, block, start + closing.begin(0), start + closing.end(0), true)
        start += closing.end(0)
        line = line[closing.end(0)..-1]
        block = nil
      end
      next if block

      line.scan(EXAMPLE) { |kind, quoted, apostrophes| article.examples << Example.new(kind: kind, id: quoted || apostrophes, line: number) }
      if (title = TITLE_ACRONYM.match(line))
        article.variable_names << title[1]
      end
      declaration = line.match?(/\A[ \t]*(?:[-*+][ \t]+|[Ww]here[ \t]+|[Гг]де[ \t]+|其中[ \t]+)/) &&
        line.include?('](') ? normalize(line) : line
      if (definition = VARIABLE_DEFINITION.match(declaration) || ACRONYM_DEFINITION.match(declaration))
        article.variable_names << definition[:acronym]
      end
      if (single = SINGLE_DEFINITION.match(declaration))
        symbol = single[:symbol]
        symbol = FormulaExpression::Parser::GREEK[symbol[1..-1]] if symbol.start_with?('\\')
        article.variable_names << symbol if symbol
      end
      if declaration.include?('Delta') && (change = CHANGE_DEFINITION.match(declaration))
        article.variable_names << "Δ#{change[1]}"
      end
      if declaration.match?(MATRIX_OR_VECTOR)
        role = NON_SCALAR_DEFINITION.match(declaration)
        if role && role[:role].match?(/\b(?:of|for|from|entry|element|elemental|size|dimension|компонент|элемент|число)\b/i)
          role = nil
        end
        role ||= NON_SCALAR_NAME.match(declaration)
        if role
          name = role[:label].split('_', 2).first
          name = FormulaExpression::Parser::GREEK.fetch(name[1..-1], name) if name.start_with?('\\')
          article.non_scalars << name
        end
      end
      scan_line(article, line, number, start, assignments, example, inputs)
      unless line.strip.empty?
        example = nil
        inputs = nil
      end
    end
    append_block(article, markdown, block, offset, offset, false) if block
    article
  end

  def self.start_display(opening, offset, line, example, inputs)
    delimiter = opening[:open]
    environment = opening[:environment]
    pattern = if environment
      /\\+end\{#{Regexp.escape(environment)}\}/
    elsif delimiter == '$$'
      /\$\$/
    else
      /\\+\]/
    end
    start = offset + opening.begin(:open)
    { start: start, body: environment ? start : offset + opening.end(0), line: line,
      pattern: pattern, environment: environment, example: example, inputs: inputs }
  end

  def self.append_block(article, markdown, block, content_end, finish, closed)
    ending = block[:environment] && closed ? finish : content_end
    article.expressions << Expression.new(kind: :display, text: markdown[block[:body]...ending].strip,
      line: block[:line], start: block[:start], finish: finish, closed: closed, example: block[:example], inputs: block[:inputs])
  end

  def self.scan_line(article, line, number, offset, assignments, example, inputs)
    inline = false
    line.scan(INLINE) do
      token = Regexp.last_match
      dollar = token[:dollar]
      display = token[:square] || token[:double_dollar]
      if display
        text = display.strip
        kind = :display
      elsif token[:tex] || (dollar && dollar.match?(MATH_SYMBOLS) && !dollar.match?(/\A\d[\d.,]*\s+\p{Ll}{2,}\b/))
        text = (token[:tex] || dollar).strip
        kind = :inline
      elsif assignments && token[:literal]&.match?(ASSIGNMENT)
        text = token[:literal].strip
        kind = :assignment
      else
        next
      end
      next if text.empty?

      inline = true
      article.expressions << Expression.new(kind: kind, text: text, line: number,
        start: offset + token.begin(0), finish: offset + token.end(0), closed: true, in_text: !!display || kind == :assignment,
        example: display ? example : nil, inputs: display ? inputs : nil)
      if display
        example = nil
        inputs = nil
      end
    end
    return unless assignments && !inline && line.match?(ASSIGNMENT)

    text = line.strip
    article.expressions << Expression.new(kind: :assignment, text: text, line: number,
      start: offset + line.index(text), finish: offset + line.rstrip.length, closed: true)
  end

  def self.normalize(tex)
    tex.gsub(ARTICLE_LINK, '\\1').gsub(ESCAPED_COMMAND) { '\\' }
  end

  def self.normalize_assignment(text)
    text.gsub(/(?<![\\\w])([A-Za-z])([0-9]{1,4})(?!\w)/) { "#{$1}_{#{$2}}" }
      .gsub(/(?<!\\)%|(?<!\\)\$(?=[0-9])/) { |char| "\\#{char}" }
  end

  def self.chart(expression, tex, article)
    return unless expression.closed

    calculator = FormulaExpression.parse(tex, variable_names: article.variable_names, standalone: expression.kind == :display)
    return if expression.kind != :display && calculator&.dig(:body, 0) == 'input' && !calculator[:alternative_body]
    return if calculator && non_scalar?(calculator, article)

    calculator
  end

  def self.reference(expression, article)
    if expression.closed && expression.example && article.examples.any? { |example| example.id == expression.example }
      expression.example
    end
  end

  def self.entries(article, language: nil)
    templates = {}
    worked_results = {}
    article.expressions.map do |expression|
      tex = normalize(expression.text)
      tex = normalize_assignment(tex) if expression.kind == :assignment
      example = reference(expression, article)
      calculator = chart(expression, tex, article) unless example
      number_format = { english_numbers: language == 'en', decimal_comma: language == 'ru', standalone: expression.kind == :display }
      if !example && !calculator && expression.closed
        worked = FormulaWorkedExample.build(tex, templates, variable_names: article.variable_names, **number_format)
        if !worked && expression.kind == :display && (variant = FormulaExpression.textual_variant(tex))
          calculator = chart(expression, variant, article)
          worked = FormulaWorkedExample.build(variant, templates, variable_names: article.variable_names, **number_format) unless calculator
          tex = variant if calculator || worked
        end
      end
      if calculator && calculator[:result] && !calculator[:alternative_body] && calculator[:body][0] != 'condition' &&
          calculator[:series].empty? && calculator[:bounds].empty?
        templates[calculator[:result]] = calculator
      end
      calculator ||= worked&.dig(:calculator)
      calculator = nil if calculator && non_scalar?(calculator, article)
      defaults = expression.inputs && calculator && article_inputs(expression.inputs, calculator)
      entry = Entry.new(expression: expression, tex: tex, reference: example, calculator: defaults || calculator,
        mismatch: worked&.dig(:mismatch), invalid_inputs: !!expression.inputs && !defaults)
      if expression.kind == :display && expression.closed && !expression.example && !expression.inputs
        result = entry.calculator&.dig(:result)
        value = result && FormulaWorkedExample.initial_result(entry.calculator)
        if value
          worked_results[result] = [entry, value]
        elsif !worked_results.empty? && !entry.calculator && !entry.mismatch
          previous = FormulaWorkedExample.repeated_result(tex, worked_results, variable_names: article.variable_names, **number_format)
          if previous && expression.line - previous.expression.line <= 12
            previous.calculator_id ||= "computed-#{previous.expression.start}"
            entry.reference = previous.calculator_id
          end
        end
      end
      entry
    end
  end

  def self.non_scalar?(calculator, article)
    return false if article.non_scalars.empty?

    labels = [calculator[:result], *calculator[:inputs], *calculator[:series].map { |sequence| sequence[:label] }]
    labels.compact.any? do |label|
      statistic = FormulaExpression::Parser::STATISTIC_LABEL.match(label)
      variables = statistic ? statistic[:arguments].split(', ') : [label]
      variables.any? { |variable| article.non_scalars.include?(variable.split('_', 2).first) }
    end
  end

  def self.article_inputs(raw, calculator)
    return if raw.length > 8_000

    config = JSON.parse(raw)
    return unless config.is_a?(Hash) && (config.keys - %w[inputs series result_format]).empty?
    return if config.key?('result_format') && config['result_format'] != 'percent'

    scalars = ordered_inputs(config['inputs'], calculator[:inputs])
    series = ordered_inputs(config.fetch('series', {}), calculator[:series].map { |sequence| sequence[:label] })
    return unless scalars&.all? { |number| number.is_a?(Numeric) && number.to_f.finite? }
    return unless calculator.fetch(:probability_inputs, []).all? { |index| scalars[index].between?(0, 1) }
    return unless series&.all? do |values|
      values.is_a?(Array) && values.length.between?(1, MAXIMUM_SERIES_LENGTH) &&
        values.all? { |number| number.is_a?(Numeric) && number.to_f.finite? }
    end
    return unless calculator[:series].zip(series).all? { |definition, values| values.length >= definition.fetch(:length, 1) }

    maximum_length = [MAXIMUM_SERIES_LENGTH, *series.map(&:length)].min
    return unless calculator[:bounds].all? do |index, minimum|
      scalars[index].is_a?(Integer) && scalars[index].between?(minimum, minimum + maximum_length - 1)
    end

    calculator.merge(initial_values: scalars, initial_series: series,
      result_format: config.fetch('result_format', calculator[:result_format]))
  rescue JSON::ParserError
    nil
  end

  def self.ordered_inputs(values, labels)
    return unless values.is_a?(Hash) && values.keys.sort == labels.sort

    labels.map { |label| values.fetch(label) }
  end

  def self.html(text)
    CGI.escapeHTML(text).gsub(/[\[\]{}\r\n]/) { |char| "&##{char.ord};" }
  end

  def self.wrap(markdown, chart_label: nil, language: nil)
    return markdown unless markdown.match?(/[\\$=≈]/)

    article = scan(markdown)
    return markdown if article.expressions.empty?

    result = String.new(encoding: markdown.encoding)
    offset = 0
    entries(article, language: language).each do |entry|
      expression = entry.expression
      next unless expression.closed && !expression.text.empty?
      next if expression.kind == :assignment && !entry.calculator

      result << markdown[offset...expression.start]
      kind = expression.kind
      kind = expression.in_text ? :inline : :display if kind == :assignment
      tag = kind == :display && !expression.in_text ? 'div' : 'span'
      source = html(entry.tex)
      target = chart_label && entry.reference
      interactive = entry.calculator
      attributes = if target
        " data-formula-chart-target=\"#{html(target)}\" data-formula-chart-label=\"#{html(chart_label)}\""
      elsif interactive
        id = " id=\"formula-example-#{entry.calculator_id}\"" if entry.calculator_id
        "#{id} data-formula-expression=\"#{html(JSON.generate(interactive))}\""
      else
        ''
      end
      result << "<#{tag} class=\"formula-math formula-math--#{kind}\" data-formula-tex=\"#{source}\"#{attributes}><code>#{source}</code></#{tag}>"
      offset = expression.finish
    end
    result << markdown[offset..-1]
  end
end
