require_relative 'formula_expression'

module FormulaWorkedExample
  FUNCTIONS = {
    'sqrt' => :sqrt, 'exp' => :exp, 'ln' => :log, 'sin' => :sin, 'cos' => :cos, 'tan' => :tan,
    'sinh' => :sinh, 'cosh' => :cosh, 'tanh' => :tanh
  }.freeze

  def self.build(tex, template_by_result, variable_names:, english_numbers:, decimal_comma: false, standalone: false)
    chain = FormulaExpression.worked_steps(tex, variable_names: variable_names,
      english_numbers: english_numbers, decimal_comma: decimal_comma, standalone: standalone)
    return unless chain

    symbolic = !chain[:inputs].empty?
    start = symbolic ? 1 : 0
    steps = chain[:steps].drop(start)
    values = steps.map { |step| evaluate(step) }
    return if values.empty? || values.any?(&:nil?)

    steps.drop(1).each_with_index do |right, index|
      relation = chain[:relations][start + index]
      expected = values[index + 1]
      next if agrees?(values[index], expected, relation, right)

      return { mismatch: { actual: values[index].to_f, stated: expected.to_f,
        relation: relation, step: start + index + 1,
        rounded: agrees?(values[index], expected, '≈', right) } }
    end

    result = chain[:result]
    format = 'percent' if written_as_percent?(steps.last)
    metadata = { result_format: format, result_unit: chain[:result_unit] }.compact
    templates = if symbolic
      [calculation(result, chain[:inputs], constants(chain[:steps].first), chain[:first_relation] == '≈')]
    elsif result
      [template_by_result[result]].compact
    else
      template_by_result.values.reject { |template| template[:body][0] == 'input' }
    end
    matched = templates.filter_map do |template|
      defaults = Array.new(template[:inputs].length)
      template_body, example_body = percentage_bodies(template[:body], steps.first, format) unless symbolic
      if match?(template_body || template[:body], example_body || steps.first, defaults) && defaults.all?
        template.merge(body: template_body || template[:body], initial_values: defaults.map(&:to_f), **metadata)
      end
    end
    return { calculator: matched.first } if matched.length == 1
    return if symbolic

    average = sample_average(result, steps.first, chain[:first_relation] == '≈', metadata)
    return { calculator: average } if average

    # Without variable names, each editable number must be identifiable in the printed calculation.
    return if !steps.first.is_a?(Array) || precision(steps.first)

    labels = []
    defaults = []
    example_body = format && percent_conversion?(steps.first) ? steps.first[1] : steps.first
    body = editable_numbers(example_body, labels, defaults)
    return if defaults.empty? || defaults.length > 10 || defaults.uniq != defaults

    spec = calculation(result, labels, body, chain[:first_relation] == '≈')
    { calculator: spec.merge(initial_values: defaults, **metadata) }
  end

  def self.calculation(result, inputs, body, approximate)
    { result: result, inputs: inputs, body: body, approximate: approximate, bounds: {}, series: [] }
  end

  def self.initial_result(spec)
    return unless spec[:initial_values] && spec[:series].empty? && spec[:bounds].empty? &&
      !spec[:alternative_body] && !%w[condition cases].include?(Array(spec[:body]).first)

    evaluate(substitute_inputs(spec[:body], spec[:initial_values]))
  end

  def self.substitute_inputs(node, values)
    return node unless node.is_a?(Array)
    return values.fetch(node[1]) if node.first == 'input'

    [node.first, *node.drop(1).map { |part| substitute_inputs(part, values) }]
  end

  def self.repeated_result(tex, previous, **number_format)
    chain = FormulaExpression.worked_steps(tex, **number_format)
    return unless chain && chain[:inputs].empty? && (earlier = previous[chain[:result]])
    unit = earlier[0].calculator[:result_unit]
    return if unit && chain[:result_unit] && unit != chain[:result_unit]

    stated = evaluate(chain[:steps].first)
    return unless stated && agrees?(earlier[1], stated, chain[:first_relation], chain[:steps].first)

    earlier[0]
  end

  def self.sample_average(result, expression, approximate, metadata)
    return unless expression.is_a?(Array) && expression.first == '/'

    values = addends(expression[1])
    count = values&.length
    return unless count&.between?(3, FormulaExpression::MAXIMUM_SERIES_LENGTH) && count == evaluate(expression[2])

    body = ['/', ['sum', 1, 0, ['series', 0]], ['input', 0]]
    calculation(result, ['n'], body, approximate).merge(
      bounds: { 0 => 1 }, series: [{ label: 'x', first: 1 }],
      initial_values: [count], initial_series: [values.map(&:to_f)], **metadata
    )
  end

  def self.addends(node)
    return [evaluate(node)] if precision(node)
    return unless node.is_a?(Array) && ['+', '-'].include?(node.first)

    left = addends(node[1])
    right = addends(node[2])
    return unless left && right

    left + (node.first == '-' ? right.map { |value| -value } : right)
  end

  def self.evaluate(node, index = nil)
    return node if node.is_a?(Numeric)
    return unless node.is_a?(Array)

    operation, first, second = node
    return Rational(first) if operation == 'literal'
    return index if operation == 'index'
    return if %w[input series cases].include?(operation)

    case operation
    when 'sum', 'prod'
      return unless second.is_a?(Array) && second.first == 'fixed'

      result = operation == 'sum' ? 0 : 1
      first.upto(second[1]) do |position|
        term = evaluate(node[3], position)
        return unless term

        result = operation == 'sum' ? result + term : result * term
      end
      return result if result.to_f.finite?
      return
    when 'min', 'max'
      arguments = node.drop(1).map { |argument| evaluate(argument, index) }
      return arguments.none?(&:nil?) ? arguments.public_send(operation) : nil
    end

    left = evaluate(first, index)
    return unless left

    value = if operation == 'neg'
      -left
    elsif operation == 'abs'
      left.abs
    elsif FUNCTIONS.key?(operation)
      Math.public_send(FUNCTIONS.fetch(operation), left.to_f)
    else
      right = evaluate(second, index)
      return unless right

      case operation
      when '+' then left + right
      when '-' then left - right
      when '*' then left * right
      when '/' then left / right
      when '^'
        exponent = right.to_f
        if left.is_a?(Rational) && right.denominator == 1 && exponent.abs <= 100
          left ** right.to_i
        else
          left.to_f ** exponent
        end
      end
    end
    value if value&.real? && value.to_f.finite?
  rescue ZeroDivisionError, Math::DomainError, RangeError
    nil
  end

  def self.agrees?(calculated, stated, relation, printed)
    return true if same_number?(calculated, stated)
    return false unless relation == '≈' && (last_place = precision(printed))

    (calculated - stated).abs <= last_place / 2 * (1 + 1e-12)
  end

  def self.same_number?(left, right)
    return left == right if left.is_a?(Rational) && right.is_a?(Rational)

    scale = [left.abs.to_f, right.abs.to_f].max
    (left - right).abs <= scale * 1e-12
  end

  def self.precision(node)
    return unless node.is_a?(Array)

    operation, argument, divisor = node
    if operation == 'literal'
      mantissa, exponent = argument.split('e', 2)
      decimal_places = mantissa.split('.')[1]&.length || 0
      Rational(10)**(exponent.to_i - decimal_places)
    elsif operation == 'neg'
      precision(argument)
    elsif operation == '/' && divisor == 100 && (last_place = precision(argument))
      last_place / 100
    end
  end

  def self.written_as_percent?(node)
    return false unless node.is_a?(Array)
    return written_as_percent?(node[1]) if node.first == 'neg'

    node.first == '/' && node[2] == 100 && node[1].is_a?(Array) && node[1].first == 'literal'
  end

  def self.percent_conversion?(body)
    body.is_a?(Array) && body.first == '*' && written_as_percent?(body[2]) && evaluate(body[2]) == 1
  end

  def self.percentage_bodies(template, example, format)
    return [template, example] unless format && percent_conversion?(example)
    if template.first == '*' && (template[2] == 100 || template[2] == ['/', 100, 100])
      template = template[1]
    end
    [template, example[1]]
  end

  def self.constants(node)
    return node if node.is_a?(Numeric)
    return node[1].to_f if node.first == 'literal'
    return node if node.first == 'input'

    [node.first, *node.drop(1).map { |child| constants(child) }]
  end

  def self.match?(template, example, defaults)
    if template.is_a?(Numeric)
      example_value = evaluate(example)
      return example_value && same_number?(template, example_value)
    end
    if template.first == 'input'
      index = template[1]
      value = evaluate(example)
      return false unless value
      return same_number?(defaults[index], value) if defaults[index]

      defaults[index] = value
      return true
    end

    example.is_a?(Array) && template.first == example.first && template.length == example.length &&
      template.drop(1).zip(example.drop(1)).all? { |left, right| match?(left, right, defaults) }
  end

  def self.editable_numbers(node, labels, defaults)
    return node if node.is_a?(Numeric)

    operation, first, second = node
    if operation == 'literal'
      labels << second
      defaults << first.to_f
      ['input', labels.length - 1]
    elsif operation == 'neg' && first.is_a?(Array) && first.first == 'literal'
      editable_numbers(['literal', "-#{first[1]}", "−#{first[2]}"], labels, defaults)
    elsif operation == '/' && second == 100 && first.is_a?(Array) && first.first == 'literal'
      ['/', editable_numbers(['literal', first[1], "#{first[2]}%"], labels, defaults), 100]
    else
      [operation, *node.drop(1).map { |argument| editable_numbers(argument, labels, defaults) }]
    end
  end
end
