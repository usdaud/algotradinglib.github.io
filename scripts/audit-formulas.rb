require 'digest'
require 'json'
require 'open3'
require_relative '../_plugins/formula_source'

root = File.expand_path('..', __dir__)
paths = %w[en/pedia ru/pedia zh/pedia]

def git_records(root, *arguments)
  output, status = Open3.capture2('git', *arguments, chdir: root, binmode: true)
  abort "git #{arguments.first} failed" unless status.success?

  output.force_encoding(Encoding::UTF_8).split("\0")
end

def each_article(root, paths)
  tracked = git_records(root, 'ls-tree', '-rz', 'HEAD', '--', *paths).filter_map do |record|
    properties, path = record.split("\t", 2)
    _, type, object = properties.split
    [path, object] if type == 'blob' && path.end_with?('.md')
  end.to_h
  changed = git_records(root, 'status', '--porcelain=v1', '-z', '--no-renames', '--untracked-files=all', '--', *paths)
    .map { |record| record[3..-1] }.select { |path| path.end_with?('.md') }
  changed.each { |path| tracked.delete(path) }

  # Read committed articles directly from Git, with local edits and new files read below.
  Open3.popen2('git', 'cat-file', '--batch', '--buffer', chdir: root) do |input, output, process|
    input.binmode
    output.binmode
    writer = Thread.new do
      begin
        input.write(tracked.values.join("\n") + "\n") unless tracked.empty?
      ensure
        input.close
      end
    end
    tracked.each do |path, object|
      hash, type, size = output.gets&.split
      abort "Could not read #{path} from Git" unless hash == object && type == 'blob' && size

      content = output.read(Integer(size)).force_encoding(Encoding::UTF_8)
      abort "Incomplete Git object for #{path}" unless output.read(1) == "\n"

      yield path, content
    end
    writer.value
    abort 'git cat-file failed' unless process.value.success?
  end

  changed.each do |path|
    filename = File.join(root, path)
    yield path, File.read(filename, encoding: 'utf-8') if File.file?(filename)
  end
end

summary = {
  checked_articles: 0,
  articles_with_math: 0,
  articles_with_display_math: 0,
  articles_with_examples: 0,
  math_articles_without_examples: 0,
  display_math_articles_without_examples: 0,
  expressions: { display: 0, inline: 0, assignment: 0 },
  scalar_formulas: 0,
  worked_calculators: 0,
  calculators_with_published_inputs: 0,
  invalid_published_inputs: 0,
  worked_example_mismatches: 0,
  formulas_with_series_inputs: 0,
  inline_formulas_with_a_calculator: 0,
  assignments_with_a_calculator: 0,
  formulas_linked_to_examples: 0,
  display_formulas_without_a_calculator: 0,
  unresolved_example_references: 0,
  articles_with_scalar_formulas: 0,
  display_math_articles_without_interactivity: 0,
  unclosed_math_blocks: 0
}
details = [] if ARGV.include?('--json')

each_article(root, paths) do |path, content|
  article = FormulaSource.scan(content)
  summary[:checked_articles] += 1
  summary[:articles_with_examples] += 1 unless article.examples.empty?
  unless article.expressions.empty?
    summary[:articles_with_math] += 1
    summary[:math_articles_without_examples] += 1 if article.examples.empty?
  end
  has_display = article.expressions.any? { |expression| expression.kind == :display }
  if has_display
    summary[:articles_with_display_math] += 1
    summary[:display_math_articles_without_examples] += 1 if article.examples.empty?
  end
  scalar_count = 0
  entries = FormulaSource.entries(article, language: path.split('/').first).map do |entry|
    expression = entry.expression
    summary[:expressions][expression.kind] += 1
    summary[:unclosed_math_blocks] += 1 unless expression.closed
    normalized = entry.tex
    reference = entry.reference
    scalar = entry.calculator
    scalar_count += 1 if scalar
    summary[:worked_calculators] += 1 if scalar && scalar[:initial_values] && !expression.inputs
    summary[:calculators_with_published_inputs] += 1 if expression.inputs && !entry.invalid_inputs
    summary[:invalid_published_inputs] += 1 if entry.invalid_inputs
    summary[:worked_example_mismatches] += 1 if entry.mismatch
    summary[:formulas_with_series_inputs] += 1 if scalar && !scalar[:series].empty?
    summary[:inline_formulas_with_a_calculator] += 1 if scalar && expression.kind == :inline
    summary[:assignments_with_a_calculator] += 1 if scalar && expression.kind == :assignment
    summary[:formulas_linked_to_examples] += 1 if reference
    summary[:unresolved_example_references] += 1 if expression.example && !reference
    if expression.kind == :display && !scalar && !reference
      summary[:display_formulas_without_a_calculator] += 1
    end
    if details
      canonical = normalized.gsub(/\s+/, ' ').strip
      { kind: expression.kind, line: expression.line, closed: expression.closed,
        key: Digest::SHA256.hexdigest(canonical), text: expression.text, example: reference,
        calculator: scalar, mismatch: entry.mismatch, invalid_inputs: entry.invalid_inputs,
        tex: (normalized if expression.closed && (expression.kind != :assignment || scalar)) }
    end
  end
  summary[:scalar_formulas] += scalar_count
  summary[:articles_with_scalar_formulas] += 1 if scalar_count.positive?
  if has_display && scalar_count.zero? && article.examples.empty?
    summary[:display_math_articles_without_interactivity] += 1
  end

  next unless details && (!article.expressions.empty? || !article.examples.empty?)

  details << {
    path: path,
    examples: article.examples.map(&:to_h),
    expressions: entries
  }
end

report = { summary: summary }
report[:articles] = details.sort_by { |article| article[:path] } if details
puts JSON.pretty_generate(report)
