require 'strscan'

module FormulaExpression
  class Unsupported < StandardError; end

  MAXIMUM_SERIES_LENGTH = 64
  EQUATION_BLOCK = /\A\\begin\{(?<name>equation\*?)\}(?<body>.*?)\\end\{\k<name>\}\z/m
  ALIGNED_BLOCK = /\A\\begin\{(?<name>align\*?|aligned)\}(?<body>.*?)\\end\{\k<name>\}\z/m
  ALIGNED_RELATION = /\A(?:=|≈|\\(?:approx|simeq)\b)/
  PLUS_MINUS = /\\pm\b|±/
  MINUS_PLUS = /\\mp\b|∓/
  NUMERIC_SUPERSCRIPT_FIRST = /\^\s*(?<power>[0-9]|\{[+-]?[0-9]+(?:\.[0-9]+)?\})\s*_\s*(?<index>[[:alnum:]]|\{[^{}]+\})/
  INDEXED_SUM = /
    (?<opening>\A|[{=(])\s*
    (?<base>[A-Za-z]|\\[A-Za-z]+)_(?:1|\{1\})
    (?:\s*\+\s*\k<base>_(?:2|\{2\})(?:\s*\+\s*\k<base>_(?:3|\{3\}))?)?
    \s*\+?\s*(?:\\(?:cdots|ldots|dots)\b|\.{3}|…)\s*\+\s*
    \k<base>_(?:\{(?<braced>[nN])\}|(?<count>[nN]))
    (?=\s*[\})]|\s*\z)
  /x
  CURRENCY_UNIT = /(?-i:USD|EUR|GBP|JPY|AUD|CAD|CHF|SGD|CNY|INR|RUB|BRL)/
  TIME_UNIT = /years?|quarters?|months?|weeks?|(?:calendar[ ]|trading[ ])?days?|(?:labou?r[ ])?hours?|minutes?|seconds?/
  COUNT_UNIT = /payments?|trades?|shares?|units?|contracts?|periods?|(?:basis[ ]|percentage[ ])?points?|barrels?/
  QUANTITY_UNIT = /
    (?:dollars?|#{CURRENCY_UNIT})[ ]+per[ ]+(?:#{TIME_UNIT}|#{COUNT_UNIT})|
    (?:#{CURRENCY_UNIT}|#{TIME_UNIT})(?:\/(?:#{CURRENCY_UNIT}|#{TIME_UNIT}))?|
    per[ ]+(?:year[ ]+of[ ]+interest|dollars?|#{TIME_UNIT}|#{COUNT_UNIT})|
    dollars?|#{COUNT_UNIT}|
    лет|года?|дней|дня|месяц(?:а|ев)?|недел(?:я|и|ь)|штук[аи]?|акци[яий]|единиц[аы]?|
    платеж(?:ей|а|и)|пункт(?:ов|а|ы)?|доллар(?:ов|а|ы)?|сдел(?:ок|к[аи])
  /ix
  RESULT_UNIT = /(?<=[0-9])\s*\\(?:text|textrm|mathrm)\{\s*(?<unit>#{QUANTITY_UNIT})\s*\}\s*\z/

  class Parser
    TEXT = /\\(?:text|textrm|mathrm)\s*\{((?:[^{}\\]|\\[%$&]){1,110})\}/
    STATISTIC = /(?<plain>E|Var|Cov|Corr)|\\mathbb\s*\{\s*(?<expected>E)\s*\}|\\(?:operatorname|mathrm|text)\s*\{\s*(?<named>E|Var(?:iance)?|Cov(?:ariance)?|Corr(?:elation)?)\s*\}/
    STATISTIC_CALL = /(?:#{STATISTIC})(?=\s*(?:\\left\s*)?[\[(])/
    EVENT_TERM = /[[:alpha:]](?:_(?:\{[[:alnum:]]{1,16}\}|[[:alnum:]]))?/
    EVENT_RELATION = /(?:<=|>=|[=<>≤≥]|\\(?:leq?|geq?)\b)/
    EVENT_SEPARATOR = /(?:[,|∩∪]|\\(?:mid|cap|cup)\b)/
    EVENT_CLAUSE = /#{EVENT_TERM}(?:\s*#{EVENT_RELATION}\s*(?:#{EVENT_TERM}|-?[0-9]+(?:\.[0-9]+)?))?/
    PROBABILITY_CALL = /(?<probability_name>\\Pr\b|\\mathbb\s*\{\s*P\s*\}|P)\s*(?:\\left\s*)?\(\s*(?<event>#{EVENT_CLAUSE}(?:\s*#{EVENT_SEPARATOR}\s*#{EVENT_CLAUSE}){0,3})\s*(?:\\right\s*)?\)/
    EVENT_SYMBOLS = { '\mid' => '|', '\cap' => '∩', '\cup' => '∪', '\le' => '≤', '\leq' => '≤',
      '\ge' => '≥', '\geq' => '≥', '<=' => '≤', '>=' => '≥' }.freeze
    STATISTIC_NAMES = { 'Variance' => 'Var', 'Covariance' => 'Cov', 'Correlation' => 'Corr' }.freeze
    STATISTIC_LABEL = /\A(?:E|Var|Cov|Corr)\((?<arguments>[^()]+)\)\z/
    INDEXED_EXPECTATION = /\AE\((?<base>[[:alpha:]][[:alnum:]]*)_(?<index>[[:alnum:]]{1,20})\)\z/
    ACCENT = /
      \\(?<accent>hat|widehat|bar|overline|tilde)
      (?:
        \s*\{\s*(?<braced>[A-Za-z]|\\[a-zA-Z]+)
        (?:\s*_(?:\{\s*(?<wide_index>[[:alnum:]]{1,20}(?:[+-][0-9]{1,5})?)\s*\}|(?<accent_index>[[:alnum:]])))?
        \s*\}
        |
        \s+(?<single>[A-Za-z])
      )
    /x
    PLAIN_INDEX = /(?<base>[A-Za-z])(?<index>[0-9]{1,4})(?![[:alnum:]_])/
    ACCENT_MARKS = { 'hat' => "\u0302", 'widehat' => "\u0302", 'bar' => "\u0304",
      'overline' => "\u0304", 'tilde' => "\u0303" }.freeze
    SPACING = /[[:space:]~]+|\\(?:left|right|[bB]igg?[lrm]?|quad|qquad|displaystyle)\b|\\[,;!: ]/
    EQUIVALENT = /(?:,(?:[[:space:]~]|\\[,;!: ])*)?(?:\\(?:text|textrm|mathrm)\s*\{\s*(?:or|или|或)\s*\}|(?:or|или|或)(?![[:alnum:]_]))/
    GREEK = %w[alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda
      mu nu xi omicron pi varpi rho varrho sigma varsigma tau upsilon phi varphi chi psi omega
      Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega].zip(
        %w[α β γ δ ϵ ε ζ η θ ϑ ι κ λ μ ν ξ ο π ϖ ρ ϱ σ ς τ υ ϕ φ χ ψ ω Γ Δ Θ Λ Ξ Π Σ Υ Φ Ψ Ω]
      ).to_h.freeze
    FUNCTIONS = %w[sqrt exp ln abs sin cos tan sinh cosh tanh].to_h { |name| ["\\#{name}", name] }.freeze
    FORMATTED_FUNCTION = /\\(?:operatorname|mathrm)\s*\{\s*(?<function>#{FUNCTIONS.values.join('|')})\s*\}(?=\s*(?:\\left\s*)?[\[\{(])/
    EXTREMES = %w[\min \max].freeze
    EXTREME_NAME = /\\operatorname\{(?<extreme>min|max)\}|\\mathrm\s*\{\s*(?<formatted_extreme>min|max)\s*\}(?=\s*(?:\\left\s*)?[\[\{(])/
    GROUP_END = { '(' => ')', '[' => ']', '{' => '}', '|' => '|', :set_start => :set_end }.freeze
    FRACTIONS = %w[\frac \dfrac \tfrac].freeze
    REDUCTIONS = %w[\sum \prod].freeze
    OPERATORS = { '\\times' => '*', '\\cdot' => '*', '\\div' => '/', '\\%' => '%', '\\approx' => '≈', '\\simeq' => '≈',
      '\\lvert' => '|', '\\rvert' => '|', '\\lt' => '<', '\\gt' => '>', '\\le' => '≤', '\\leq' => '≤', '\\ge' => '≥', '\\geq' => '≥',
      '\\ne' => '≠', '\\neq' => '≠', '\\leqslant' => '≤', '\\geqslant' => '≥', '\\in' => :membership,
      '\\{' => :set_start, '\\}' => :set_end,
      '<=' => '≤', '>=' => '≥', '!=' => '≠', '×' => '*', '·' => '*', '÷' => '/', '−' => '-' }.freeze
    SUBSCRIPT = /\A[[:alnum:]]{1,20}(?:,[[:alnum:]]{1,20}){0,2}(?:[+-][0-9]{1,5})?\z/
    DECIMAL = /(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)/
    GROUPED = /[0-9]{1,3}(?:\\,[0-9]{3})+(?:\.[0-9]+)?(?![0-9])/
    ENGLISH_GROUPED = /[0-9]{1,3}(?:,|\{,\})[0-9]{3}(?:(?:,|\{,\})[0-9]{3})*(?:\.[0-9]+)?(?![0-9])/
    MANY_GROUPS = /[0-9]{1,3}(?:(?:,|\{,\})[0-9]{3}){2,}(?:\.[0-9]+)?(?![0-9])/
    DECIMAL_COMMA = /(?:0(?:,|\{,\})[0-9]+|[1-9][0-9]*(?:,|\{,\})(?:[0-9]{1,2}|[0-9]{4,}))(?![0-9,]|\{,\})/
    LOCALIZED_GROUPED = /[0-9]{1,3}(?:\\,[0-9]{3})+\{,\}[0-9]+(?![0-9])/
    SPACE_GROUPED = /[1-9][0-9]{0,2}(?:[ \u00a0\u202f][0-9]{3})+(?:\.[0-9]+)?(?![0-9])/
    LOCALIZED_SPACE_GROUPED = /[1-9][0-9]{0,2}(?:[ \u00a0\u202f][0-9]{3})+(?:,|\{,\})[0-9]+(?![0-9])/
    FORMATTED_LABEL = /\A(?:% )?[[:alnum:]][[:alnum:] %$&+.,'’():\/‐–-]*\z/
    FORMATTED_OPERAND = /\A[[:alpha:]][[:alnum:] %$&.,'’\/‐–-]*\z/
    AMOUNT_MAGNITUDES = {
      'thousand' => 3, 'thousands' => 3, 'тысяча' => 3, 'тысячи' => 3, 'тысяч' => 3, 'тыс.' => 3, 'тыс' => 3,
      'million' => 6, 'millions' => 6, 'миллион' => 6, 'миллиона' => 6, 'миллионов' => 6, 'млн' => 6,
      'billion' => 9, 'billions' => 9, 'миллиард' => 9, 'миллиарда' => 9, 'миллиардов' => 9, 'млрд' => 9,
      'trillion' => 12, 'trillions' => 12, 'триллион' => 12, 'триллиона' => 12, 'триллионов' => 12, 'трлн' => 12
    }.freeze
    AMOUNT_WORDS = AMOUNT_MAGNITUDES.keys.sort_by { |word| -word.length }.map { |word| Regexp.escape(word) }.join('|').freeze
    AMOUNT_SCALE = /(?<magnitude>#{AMOUNT_WORDS})(?:[[:space:]]+(?:USD|BOE|dollars?|shares?|доллар(?:а|ов)?|акци[йия]|руб(?:лей|\.)?))?(?![[:alnum:]])/i
    CURRENCY_SCALE = { 'K' => 3, 'M' => 6, 'B' => 9, 'T' => 12 }.freeze
    RELATIONS = ['=', '≈'].freeze
    COMPARISONS = %w[< ≤ = ≠ ≥ >].freeze
    INEQUALITIES = (COMPARISONS - ['=']).freeze
    CONDITION_WORDS = %w[if for если при для 若 当].freeze
    OTHERWISE_WORDS = %w[otherwise иначе 其他].freeze
    OUTPUT_EXPONENTS = { '2' => '²', '3' => '³', '*' => '∗' }.freeze
    FINANCIAL_SCALARS = %w[CF FCF EPS EBIT EBITDA PV FV NPV TV ROA ROE ROI WACC IRR MIRR NIRR NAV COGS
      AUM RSI SMA EMA WMA VWAP ATR MACD MPC FCFE FCFF EBT APY APR DPS YTM].freeze
    WORD_SEPARATOR = /(?:[ \t]|\\[, ])+/
    WORD_OPERAND = /(?:out-of-the-money|[[:alpha:]][[:alnum:]]{1,24}(?:-free|-adjusted|-tax|-term|-weighted|['’]s|(?<=s)['’](?=#{WORD_SEPARATOR}[[:alpha:]]))?)/i
    WORD_OPERANDS = /#{WORD_OPERAND}(?:#{WORD_SEPARATOR}#{WORD_OPERAND}){0,8}(?=[ \t]*(?:\z|[=<>≤≥+*\-\/}\])]|\\(?:times|cdot|div|approx)\b))/
    WORD_FUNCTIONS = %w[sin cos tan exp log ln min max sum sqrt mod].freeze

    def initialize(source, variable_names, worked: false, english_numbers: false, decimal_comma: false, word_operands: false)
      @worked = worked
      @english_numbers = english_numbers
      @decimal_comma = decimal_comma
      @word_operands = [] if word_operands
      @variable_names = variable_names.dup
      @probability_labels = []
      @tokens = tokenize(source)
      @position = 0
      @variables = []
      @bounds = {}
      @series = []
      @reduction = nil
    end

    def textual_formula(source)
      return if @word_operands.nil? || @word_operands.empty?

      position = 0
      normalized = String.new(encoding: source.encoding)
      @word_operands.each do |start, finish, label|
        normalized << source.byteslice(position...start) << "\\text{#{label}}"
        position = finish
      end
      normalized << source.byteslice(position..-1)
    end

    def read(standalone:)
      if equation?
        label, arguments = output_label
        relation = current
        raise Unsupported unless relation == '=' || relation == '≈'

        take
      elsif !standalone
        raise Unsupported
      end
      body = sum
      body = ['condition', *comparisons(body)] if standalone && INEQUALITIES.include?(current)
      body = ['condition', *interval_conditions(body)] if standalone && current == :membership
      raise Unsupported if current || (@variables.empty? && @series.empty?) || @variables.length > 10 || @variables.include?(label)
      raise Unsupported if label.nil? && body.first == 'input'
      raise Unsupported if @bounds.length > 1
      @series.each do |sequence|
        @variables.each do |variable|
          base, subscript = indexed_parts(variable)
          next unless variable == sequence[:label] || base == sequence[:label]
          next if subscript&.match?(/\A[0-9]+\z/) && subscript.to_i < sequence[:first]

          raise Unsupported
        end
      end

      spec = { result: label, inputs: @variables, body: body, approximate: relation == '≈',
        bounds: @bounds, series: @series }
      probabilities = @variables.each_index.select { |index| @probability_labels.include?(@variables[index]) }
      spec[:probability_inputs] = probabilities unless probabilities.empty?
      spec[:probability_result] = true if @probability_labels.include?(label) && !%w[condition cases].include?(body.first)
      axis = arguments&.filter_map { |argument| @variables.index(argument) }&.first
      spec[:horizontal] = axis if axis
      spec
    end

    def worked_steps(standalone:)
      label, first_relation = worked_label
      steps = [sum]
      relations = []
      while RELATIONS.include?(current)
        relations << current
        take
        steps << sum
      end
      raise Unsupported if current || (relations.empty? && label.nil? && !standalone) || !@bounds.empty? || !@series.empty?

      { result: label, first_relation: first_relation, inputs: @variables, steps: steps, relations: relations }
    end

    private

    def worked_label
      label, = output_label
      raise Unsupported unless RELATIONS.include?(current)

      relation = current
      take
      [label, relation]
    rescue Unsupported
      @position = 0
      [nil, nil]
    end

    def equation_index(tokens)
      depth = 0
      tokens.find_index do |kind, _|
        depth += 1 if ['(', '{', '[', :cases_start, :set_start].include?(kind)
        depth -= 1 if [')', '}', ']', :cases_end, :set_end].include?(kind)
        depth.zero? && ['=', '≈'].include?(kind)
      end
    end

    def equation?
      !equation_index(@tokens).nil?
    end

    def output_label
      return [statistic_label, nil] if current == :statistic

      name = variable(output: true)
      name += output_suffix
      if current == '(' && @tokens[@position + 1]&.first == '%' && @tokens[@position + 2]&.first == ')'
        @position += 3
        return ["#{name} (%)", nil]
      end
      return [name, nil] unless current == '('

      take
      arguments = [output_argument]
      while current == ','
        take
        arguments << output_argument
      end
      expect(')')
      ["#{name}(#{arguments.join(', ')})", arguments]
    end

    def output_suffix
      if current == '^'
        take
        wrapped = current == '{'
        take if wrapped
        exponent = OUTPUT_EXPONENTS[take]
        raise Unsupported unless exponent

        expect('}') if wrapped
        exponent
      elsif current == :prime
        take
        return '′' unless current == :prime

        take
        '″'
      else
        ''
      end
    end

    def output_argument
      current == :number ? take : variable
    end

    def tokenize(source)
      scanner = StringScanner.new(source)
      tokens = []
      probability_context = source.include?('P') && source.scan(PROBABILITY_CALL).any? { |name, event|
        name != 'P' || event.match?(/#{EVENT_RELATION}|#{EVENT_SEPARATOR}/)
      }
      until scanner.eos?
        next if scanner.skip(SPACING)

        if scanner.scan(STATISTIC_CALL)
          name = scanner[:plain] || scanner[:expected] || scanner[:named]
          tokens << [:statistic, STATISTIC_NAMES.fetch(name, name)]
        elsif probability_context && scanner.scan(PROBABILITY_CALL)
          event = scanner[:event].gsub(/[[:space:]]+/, '')
            .gsub(/\\[a-z]+|<=|>=/) { |symbol| EVENT_SYMBOLS.fetch(symbol, symbol) }
            .gsub(/([|∩∪])/, ' \1 ').gsub(',', ', ')
          label = "P(#{event})"
          @probability_labels << label
          tokens << [:probability, label]
        elsif scanner.scan(FORMATTED_FUNCTION)
          tokens << [:function, scanner[:function]]
        elsif scanner.scan(EXTREME_NAME)
          tokens << [:extreme, scanner[:extreme] || scanner[:formatted_extreme]]
        elsif @worked && [:number, :unit, :magnitude, '%', ')', '}', '|'].include?(tokens.last&.first) && scanner.scan(EQUIVALENT)
          tokens << ['=', '=']
        elsif scanner.scan(TEXT)
          label = scanner[1].gsub(/\\([%$&])/, '\1').gsub(/[[:space:]]+/, ' ').strip
          if @worked && tokens.last&.first == :number && (scale = AMOUNT_SCALE.match(label)) && scale[0] == label
            tokens << [:magnitude, [AMOUNT_MAGNITUDES.fetch(scale[:magnitude].downcase), label]]
          elsif [:number, :magnitude].include?(tokens.last&.first) && label.match?(/\A#{QUANTITY_UNIT}\z/)
            tokens << [:unit, label]
          elsif tokens.last&.first == '%' && [nil, '{', '(', '='].include?(tokens[-2]&.first) && label.match?(/\A(?:change in|изменение) /i)
            tokens[-1] = [:label, "% #{label}"]
          elsif label.match?(FORMATTED_LABEL) || formatted_arithmetic(label)
            tokens << (@worked && %w[or или 或].include?(label) ? ['=', '='] : [:label, label])
          else
            raise Unsupported
          end
        elsif scanner.scan(ACCENT)
          accent = ACCENT_MARKS.fetch(scanner[:accent])
          base = scanner[:braced] || scanner[:single]
          base = GREEK[base[1..-1]] if base.start_with?('\\')
          raise Unsupported unless base

          tokens << [:label, (base + accent).unicode_normalize(:nfc)]
          index = scanner[:wide_index] || scanner[:accent_index]
          tokens.concat(index_tokens(index)) if index
        elsif (environment = scanner.scan(/\\(?:begin|end)\{cases\}/))
          tokens << [environment.start_with?('\begin') ? :cases_start : :cases_end, environment]
        elsif scanner.skip(/\\\\/)
          tokens << [:case_row, '\\']
        elsif scanner.scan(/\\prime\b|['′]/)
          tokens << [:prime, '′']
        elsif (number = read_number(scanner))
          tokens << [:number, number]
        elsif @worked && tokens.last&.first == :number && tokens[-2]&.first == :currency && (scale = scanner.scan(/[KMBT](?![[:alnum:]_])/))
          tokens << [:magnitude, [CURRENCY_SCALE.fetch(scale), scale]]
        elsif @worked && tokens.last&.first == :number && (scale = scanner.scan(AMOUNT_SCALE))
          tokens << [:magnitude, [AMOUNT_MAGNITUDES.fetch(scanner[:magnitude].downcase), scale]]
        elsif @worked && scanner.skip(/\\\$/)
          tokens << [:currency, '$']
        elsif ![:number, :unit, :magnitude].include?(tokens.last&.first) && (label = scanner.scan(/\\%[KDR](?![[:alnum:]_])/))
          tokens << [:label, label[1..-1]]
        elsif (command = scanner.scan(/\\(?:[a-zA-Z]+|[%{}])/))
          if FUNCTIONS.key?(command)
            tokens << [:function, FUNCTIONS.fetch(command)]
          elsif command == '\log'
            tokens << [:logarithm, command]
          elsif EXTREMES.include?(command)
            tokens << [:extreme, command[1..-1]]
          elsif FRACTIONS.include?(command)
            tokens << [:fraction, command]
          elsif REDUCTIONS.include?(command)
            tokens << [:reduction, command[1..-1]]
          elsif OPERATORS.key?(command)
            tokens << [OPERATORS.fetch(command), command]
          elsif (letter = GREEK[command[1..-1]])
            tokens << [:symbol, letter]
          else
            raise Unsupported
          end
        elsif @word_operands && (label = read_word_operand(scanner, tokens.last&.first))
          tokens << [:label, label]
        elsif scanner.scan(PLAIN_INDEX)
          tokens << [:symbol, scanner[:base]]
          tokens.concat(index_tokens(scanner[:index]))
        elsif (symbol = scanner.scan(/[\p{L}\p{M}]+/))
          symbol = symbol.unicode_normalize(:nfc)
          parts = symbol.chars
          if parts.length == 2 && !FINANCIAL_SCALARS.include?(symbol) && !@variable_names.include?(symbol) &&
              parts.all? { |part| @variable_names.include?(part) }
            tokens.concat([[:symbol, parts[0]], ['*', '*'], [:symbol, parts[1]]])
          else
            tokens << [:symbol, symbol]
          end
        elsif (operator = scanner.scan(/<=|>=|!=|[+\-*\/^_(),{}\[\]|&=<>≤≥≠≈×·÷−]/))
          tokens << [OPERATORS.fetch(operator, operator), operator]
        else
          raise Unsupported
        end
        raise Unsupported if tokens.length > 180
      end
      relation = equation_index(tokens)
      tokens.each_with_index.flat_map do |(kind, label), index|
        arithmetic = kind == :label && (!relation || index > relation) ? formatted_arithmetic(label) : nil
        arithmetic || [[kind, label]]
      end
    end

    def formatted_arithmetic(label)
      return unless label.match?(/ [+−-] /)

      parts = label.split(/([()]| [+−-] )/).map(&:strip).reject(&:empty?)
      tokens = []
      depth = 0
      expect_value = true
      parts.each do |part|
        case part
        when '('
          return unless expect_value
          depth += 1
          tokens << [part, part]
        when ')'
          return if depth.zero? || expect_value
          depth -= 1
          tokens << [part, part]
        when '+', '-', '−'
          return if expect_value
          operation = OPERATORS.fetch(part, part)
          tokens << [operation, operation]
          expect_value = true
        else
          return unless expect_value && part.match?(FORMATTED_OPERAND)
          tokens << [:label, part]
          expect_value = false
        end
      end
      return if expect_value || !depth.zero?

      [['(', '('], *tokens, [')', ')']]
    end

    def index_tokens(index)
      [['_', '_'], ['{', '{'], [:symbol, index], ['}', '}']]
    end

    def read_word_operand(scanner, previous)
      return if previous && !['=', '≈', '+', '-', '*', '/', '(', '{', '[', '<', '≤', '>', '≥', '≠'].include?(previous)

      start = scanner.pos
      raw = scanner.scan(WORD_OPERANDS)
      return unless raw

      parts = raw.split(WORD_SEPARATOR)
      if !parts.any? { |part| part.match?(/\A(?:[[:upper:]][[:lower:]]{2,}|[[:lower:]]{3,})(?:[-'’]|\z)/) } ||
          (parts.length == 1 && WORD_FUNCTIONS.include?(raw.downcase))
        scanner.pos = start
        return
      end

      label = parts.join(' ')
      @word_operands << [start, scanner.pos, label]
      label
    end

    def read_number(scanner)
      if @worked
        grouped = @english_numbers ? ENGLISH_GROUPED : MANY_GROUPS
        number = scanner.scan(LOCALIZED_GROUPED) || scanner.scan(LOCALIZED_SPACE_GROUPED) if @decimal_comma
        number ||= scanner.scan(GROUPED) || scanner.scan(grouped) || scanner.scan(SPACE_GROUPED)
        return number if number

        number = scanner.scan(DECIMAL_COMMA) if @decimal_comma
        return number if number
      end
      scanner.scan(DECIMAL)
    end

    def current
      @tokens[@position]&.first
    end

    def take
      raise Unsupported unless current

      @position += 1
      @tokens[@position - 1].last
    end

    def expect(kind)
      raise Unsupported unless current == kind

      take
    end

    def sum
      value = product
      while ['+', '-'].include?(current)
        operation = current
        take
        value = [operation, value, product]
      end
      value
    end

    def product
      value = signed_power
      preceding_operation = nil
      loop do
        operation = current
        if ['*', '/'].include?(operation)
          take
        elsif operation == :reduction || implicit_product?(value)
          raise Unsupported if preceding_operation == '/'

          operation = '*'
        else
          break
        end
        value = [operation, value, signed_power]
        preceding_operation = operation
      end
      value
    end

    def implicit_product?(left = nil)
      previous = @tokens[@position - 1]&.first
      return true if [:number, ')', '}', ']'].include?(previous) && [:symbol, '(', '['].include?(current)
      return true if current == :probability && [:number, :probability, ')', '}', ']'].include?(previous)
      return true if [:fraction, :function, :logarithm].include?(current)
      if current == :symbol && left.is_a?(Array) && left.first == 'input'
        pair = [@variables[left[1]], @tokens[@position].last]
        return true if pair.all? { |symbol| symbol.length == 1 && @variable_names.include?(symbol) }
      end
      return false unless @reduction && left.is_a?(Array) && left.first == 'series'
      return true if current == :statistic
      return false unless [:symbol, :label].include?(current) && @tokens[@position + 1]&.first == '_'

      following = @tokens[@position + 2, 3]
      index = [:symbol, @reduction[:index]]
      following[0] == index || following == [['{', '{'], index, ['}', '}']]
    end

    def signed_power
      if ['+', '-'].include?(current)
        sign = current
        take
        value = signed_power
        return sign == '-' ? ['neg', value] : value
      end

      if natural_exponential?
        take
        expect('^')
        value = ['exp', script_argument]
      else
        value = primary
        if current == '^'
          take
          exponent = script_argument
          if value.is_a?(Array) && value.first == 'input' && exponent.is_a?(Array) &&
              exponent.first == 'input' && @variables[exponent[1]] == 'T'
            raise Unsupported
          end
          value = ['^', value, exponent]
        end
      end
      if current == '%'
        take
        value = ['/', value, 100]
      end
      value
    end

    def natural_exponential?
      [:symbol, :label].include?(current) && @tokens[@position].last == 'e' &&
        @tokens[@position + 1]&.first == '^'
    end

    def primary
      case current
      when :number
        amount_literal
      when :currency
        take
        amount_literal('$')
      when :symbol, :label, :probability
        name = variable
        raise Unsupported if current == '('

        reference(name)
      when :statistic
        # The arguments identify a statistic supplied as an input.
        meaning = statistic_label
        raise Unsupported if @reduction && !INDEXED_EXPECTATION.match?(meaning)

        reference(meaning)
      when '(', '{', '|'
        open = current
        value = group(open, GROUP_END.fetch(open))
        open == '|' ? ['abs', value] : value
      when '['
        value = group('[', ']')
        raise Unsupported unless value.is_a?(Array) && !%w[input literal].include?(value.first)

        value
      when :function
        name = take
        if name == 'sqrt' && current == '{'
          ['sqrt', group('{', '}')]
        elsif name != 'sqrt' && current == '('
          [name, group('(', ')')]
        elsif %w[ln sin cos tan sinh cosh tanh].include?(name) && [:symbol, :number, :fraction].include?(current)
          argument = signed_power
          raise Unsupported if current && !['+', '-', '*', '/', ')', ']', '}', '=', '≈'].include?(current) && !COMPARISONS.include?(current)

          [name, argument]
        else
          raise Unsupported
        end
      when :logarithm
        take
        expect('_')
        base = script_argument
        ['/', ['ln', group('(', ')')], ['ln', base]]
      when :extreme
        name = take
        open = current
        raise Unsupported unless ['(', '[', '{', :set_start].include?(open)

        take
        arguments = [sum]
        while current == ','
          take
          arguments << sum
        end
        expect(GROUP_END.fetch(open))
        raise Unsupported if arguments.length < 2

        [name, *arguments]
      when :fraction
        take
        literal = @tokens[@position]&.last
        if current == :number && literal.match?(/\A[0-9]{2}\z/)
          take
          ['/', numeric_literal(literal[0]), numeric_literal(literal[1])]
        else
          ['/', script_argument, script_argument]
        end
      when :reduction
        reduction
      when :cases_start
        cases
      else
        raise Unsupported
      end
    end

    def cases
      expect(:cases_start)
      branches = []
      loop do
        value = sum
        take if current == ','
        expect('&')
        label = current == :label ? @tokens[@position].last : nil
        if OTHERWISE_WORDS.include?(label)
          take
          branches << [[], value]
          take if current == :case_row
          break
        end
        take if CONDITION_WORDS.include?(label)
        branches << [comparisons, value]
        break if current == :cases_end

        expect(:case_row)
        break if current == :cases_end
        raise Unsupported if branches.length >= 8
      end
      expect(:cases_end)
      raise Unsupported unless branches.length >= 2

      ['cases', *branches]
    end

    def comparisons(left = sum)
      comparisons = []
      while COMPARISONS.include?(current)
        operator = current
        take
        right = sum
        comparisons << [operator, left, right]
        left = right
        raise Unsupported if comparisons.length > 2
      end
      raise Unsupported if comparisons.empty?

      comparisons
    end

    def interval_conditions(value)
      expect(:membership)
      left = take
      raise Unsupported unless ['(', '['].include?(left)

      lower = sum
      expect(',')
      upper = sum
      right = take
      raise Unsupported unless [')', ']'].include?(right)

      [[left == '[' ? '≤' : '<', lower, value], [right == ']' ? '≤' : '<', value, upper]]
    end

    def amount_literal(currency = nil)
      number = expect(:number)
      exponent, unit = take if current == :magnitude
      unit = [unit, take].compact.join(' ') if current == :unit
      numeric_literal(number, currency, exponent: exponent, unit: unit)
    end

    def numeric_literal(text, currency = nil, exponent: nil, unit: nil)
      number = if @decimal_comma && text.match?(/\A(?:#{DECIMAL_COMMA}|#{LOCALIZED_GROUPED}|#{LOCALIZED_SPACE_GROUPED})\z/)
        text.gsub('\\,', '').gsub(/\{,\}|,/, '.')
      else
        text.gsub(/\\,|\{,\}|,/, '')
      end
      number = number.delete(" \u00a0\u202f")
      number += "e#{exponent}" if exponent
      value = Float(number)
      raise Unsupported unless value.finite?

      if @worked
        raise Unsupported if number.length > 80

        label = "#{currency}#{text.gsub(/\\,|\{,\}/, ',')}"
        ['literal', number, unit ? "#{label} #{unit}" : label]
      else
        value
      end
    end

    def script_argument
      return group('{', '}') if current == '{'
      if [:number, :symbol].include?(current) && @tokens[@position].last.length == 1
        return current == :number ? primary : reference(take)
      end

      raise Unsupported
    end

    def reduction
      outer = @reduction
      raise Unsupported if outer && (outer[:outer] || outer[:implicit])

      operator = take
      index, first, limit = reduction_range
      implicit = limit.nil?
      if implicit
        raise Unsupported if outer || current == '^' ||
          @tokens.any? { |kind, text| [:symbol, :label].include?(kind) && %w[n N].include?(text) }

        limit = input('N')
      end
      offset = 0
      if first == 0 && limit.is_a?(Array) && limit.first == '-' && limit[2] == 1
        limit = limit[1]
        offset = -1
      end
      bound = reduction_limit(limit, first, offset, index)
      raise Unsupported if outer && (outer[:index] == index || outer[:bound] != bound)
      @reduction = { index: index, first: first, bound: bound, implicit: implicit, outer: outer }
      value = operator == 'sum' ? product : signed_power
      raise Unsupported if operator == 'prod' && (['*', '/'].include?(current) || implicit_product?)
      if implicit && (!@reduction[:uses_series] || @variables.include?(@reduction[:index]))
        raise Unsupported
      end

      @reduction = outer
      result = [operator, first, bound, value]
      result << offset unless offset.zero?
      result
    end

    def reduction_limit(limit, first, offset, index)
      limit = Rational(limit[1]) if @worked && limit.is_a?(Array) && limit.first == 'literal'
      if limit.is_a?(Numeric)
        raise Unsupported unless limit == limit.to_i && (limit.to_i - first).between?(0, MAXIMUM_SERIES_LENGTH - 1)

        return ['fixed', limit.to_i]
      end
      raise Unsupported unless limit.is_a?(Array) && limit.first == 'input'

      bound = limit[1]
      minimum_bound = first - offset
      raise Unsupported if @variables[bound] == index || (@bounds.key?(bound) && @bounds.fetch(bound) != minimum_bound)

      @bounds[bound] = minimum_bound
      bound
    end

    def reduction_range
      return [nil, 1, nil] unless current == '_'

      take
      wrapped = current == '{'
      take if wrapped
      index = expect(:symbol)
      raise Unsupported unless index.length == 1
      if current == '=' && wrapped
        take
        first = expect(:number)
        raise Unsupported unless %w[0 1].include?(first)

        expect('}')
        expect('^')
        [index, first.to_i, script_argument]
      else
        expect('}') if wrapped
        [index, 1, nil]
      end
    end

    def reference(label)
      return input(label) unless @reduction

      base, subscript = indexed_parts(label)
      outer_index = @reduction.dig(:outer, :index)
      earlier_indices = label.split('_', 2).last.to_s.split(',')[0...-1]
      if outer_index && (label == outer_index || subscript == outer_index || earlier_indices.include?(outer_index) ||
          subscript&.start_with?(outer_index + '+', outer_index + '-'))
        raise Unsupported
      end
      if @reduction[:implicit] && subscript&.match?(/\A[[:alpha:]]\z/)
        @reduction[:index] ||= subscript
        raise Unsupported unless @reduction[:index] == subscript
      end
      index = @reduction[:index]
      return input(label) unless index
      raise Unsupported if earlier_indices.include?(index)
      if label == index
        raise Unsupported if @reduction[:implicit]

        return ['index']
      end
      raise Unsupported if subscript&.start_with?(index + '+', index + '-')
      raise Unsupported if subscript&.match?(/\A[[:alpha:]]{2}\z/) && subscript.include?(index)
      return input(label) unless subscript == index

      @reduction[:uses_series] = true
      sequence = { label: base, first: @reduction[:first] }
      bound = @reduction[:bound]
      sequence[:length] = bound[1] - sequence[:first] + 1 if bound.is_a?(Array)
      position = @series.index { |series| series[:label] == base }
      if position
        existing = @series[position]
        raise Unsupported unless existing[:first] == sequence[:first]

        existing[:length] = [existing.fetch(:length, 0), sequence[:length]].max if sequence[:length]
        return ['series', position]
      end
      raise Unsupported if @series.length >= 4

      @series << sequence
      ['series', @series.length - 1]
    end

    def indexed_parts(label)
      expectation = INDEXED_EXPECTATION.match(label)
      return ["E(#{expectation[:base]})", expectation[:index]] if expectation

      base, subscript = label.split('_', 2)
      return [base, subscript] unless subscript&.include?(',')

      leading, _, index = subscript.rpartition(',')
      ["#{base}_#{leading}", index]
    end

    def input(label)
      index = @variables.index(label)
      unless index
        index = @variables.length
        @variables << label
      end
      ['input', index]
    end

    def group(open, close)
      expect(open)
      value = sum
      expect(close)
      value
    end

    def statistic_label
      name = expect(:statistic)
      open = current
      raise Unsupported unless ['(', '['].include?(open)

      take
      arguments = [variable]
      if %w[Cov Corr].include?(name)
        expect(',')
        arguments << variable
      end
      expect(open == '(' ? ')' : ']')
      "#{name}(#{arguments.join(', ')})"
    end

    def variable(output: false)
      raise Unsupported unless [:symbol, :label, :probability].include?(current)

      kind = current
      label = take
      if kind == :symbol && label == 'Δ' && current == :symbol &&
          @variable_names.include?(label + @tokens[@position].last)
        label += take
      end
      named = FINANCIAL_SCALARS.include?(label) || @variable_names.include?(label) || (output && (label.match?(/\A[A-Z][A-Z\d]{1,7}\z/) ||
        (current == '(' && label.match?(/\A[A-Za-z]{2,12}\z/))))
      if kind == :symbol && label.length > 1 && !named
        raise Unsupported
      end
      @variable_names << label if output && label.length > 1 && !@variable_names.include?(label)
      return label unless current == '_'

      take
      wrapped = current == '{'
      take if wrapped
      descriptive = current == :label
      subscript = expect_part
      while wrapped && !descriptive && current == ','
        subscript += take + expect_part
      end
      subscript += expect_part + expect_part if wrapped && !descriptive && ['+', '-'].include?(current)
      expect('}') if wrapped
      if descriptive
        raise Unsupported unless subscript.length <= 40 && subscript.match?(/\A[[:alnum:]][[:alnum:] -]*\z/)
      else
        raise Unsupported if !wrapped && subscript.length > 1
        raise Unsupported unless subscript.match?(SUBSCRIPT)
      end
      "#{label}_#{subscript}"
    end

    def expect_part
      raise Unsupported unless [:symbol, :number, :label, '+', '-'].include?(current)

      take
    end
  end

  def self.textual_variant(source)
    source = source.strip.sub(/[.,;]\z/, '')
    return unless source.length <= 2_000 && source.match?(/=|≈|\\(?:approx|simeq)\b/) && source.match?(/[[:alpha:]]{3}/)

    source = source.encode(Encoding::UTF_8)
    Parser.new(source, [], word_operands: true).textual_formula(source)
  rescue Unsupported
    nil
  end

  def self.equation_body(source)
    text = source.strip.sub(/[.,;]\z/, '')
    (EQUATION_BLOCK.match(text)&.[](:body) || text).strip.sub(/[.,;]\z/, '')
  end

  def self.parse(source, variable_names: [], standalone: false)
    source = equation_body(source)
    equation = source.match?(/=|≈|\\(?:approx|simeq)\b/)
    return unless source.length <= 2_000 && (equation || standalone)
    return if source.match?(/[0-9],[0-9]{3}(?![0-9])/)

    source = normalize_numeric_scripts(source.encode(Encoding::UTF_8))
    source = source.gsub(INDEXED_SUM) do
      match = Regexp.last_match
      "#{match[:opening]}\\sum_{i=1}^{#{match[:braced] || match[:count]}} #{match[:base]}_i"
    end
    if source.match?(PLUS_MINUS)
      return if source.scan(PLUS_MINUS).length != 1 || source.scan(MINUS_PLUS).length > 1 ||
        source.include?('\begin{cases}')

      choices = [['+', '-'], ['-', '+']].map do |first, second|
        branch = source.sub(PLUS_MINUS, first).sub(MINUS_PLUS, second)
        Parser.new(branch, variable_names).read(standalone: standalone)
      end
      plus, minus = choices
      return unless plus.reject { |key| key == :body } == minus.reject { |key| key == :body }

      return plus.merge(alternative_body: minus[:body])
    end

    Parser.new(source, variable_names).read(standalone: standalone)
  rescue Unsupported, ArgumentError, EncodingError
    nil
  end

  def self.worked_steps(source, variable_names: [], english_numbers: false, decimal_comma: false, standalone: false)
    return unless source.length <= 2_000 && source.match?(/[0-9]/) && (standalone || source.match?(/=|≈|\\(?:approx|simeq)\b/))

    source = flatten_aligned_chain(equation_body(source))
    suffix = RESULT_UNIT.match(source)
    source = source[0...suffix.begin(0)] if suffix
    result = Parser.new(normalize_numeric_scripts(source.encode(Encoding::UTF_8)), variable_names, worked: true,
      english_numbers: english_numbers, decimal_comma: decimal_comma).worked_steps(standalone: standalone)
    result[:result_unit] = suffix[:unit] if suffix
    result
  rescue Unsupported, ArgumentError, EncodingError
    nil
  end

  def self.normalize_numeric_scripts(source)
    source.gsub(NUMERIC_SUPERSCRIPT_FIRST) { "_#{Regexp.last_match[:index]}^#{Regexp.last_match[:power]}" }
  end

  def self.flatten_aligned_chain(source)
    aligned = ALIGNED_BLOCK.match(source)
    return source unless aligned

    rows = aligned[:body].split(/\\\\/).map(&:strip).reject(&:empty?)
    return source unless rows.length.between?(2, 12)

    pieces = rows.each_with_index.map do |row, index|
      head, relation, *other = row.split(/(?<!\\)&/, -1).map(&:strip)
      return source unless other.empty? && relation&.match?(ALIGNED_RELATION) && head.empty? == index.positive?

      [head, relation].join(' ').strip
    end
    pieces.join("\n")
  end
end
