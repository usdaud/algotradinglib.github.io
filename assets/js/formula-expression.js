(() => {
  const maximumSeriesLength = 64;

  const unary = new Map([
    ['neg', value => -value],
    ['sqrt', Math.sqrt],
    ['exp', Math.exp],
    ['ln', Math.log],
    ['abs', Math.abs],
    ['sin', Math.sin],
    ['cos', Math.cos],
    ['tan', Math.tan],
    ['sinh', Math.sinh],
    ['cosh', Math.cosh],
    ['tanh', Math.tanh]
  ]);
  const binary = new Map([
    ['+', (left, right) => left + right],
    ['-', (left, right) => left - right],
    ['*', (left, right) => left * right],
    ['/', (left, right) => left / right],
    ['^', (left, right) => left ** right]
  ]);

  const comparisons = new Map([
    ['<', (left, right) => left < right],
    ['≤', (left, right) => left <= right],
    ['=', (left, right) => left === right],
    ['≠', (left, right) => left !== right],
    ['≥', (left, right) => left >= right],
    ['>', (left, right) => left > right]
  ]);

  function checkConditions(conditions, inputs, series, index) {
    let matches = true;
    for (const [relation, a, b] of conditions) {
      const left = evaluate(a, inputs, [], series, index);
      const right = evaluate(b, inputs, [], series, index);
      if (!Number.isFinite(left) || !Number.isFinite(right)) return;
      matches = comparisons.get(relation)(left, right) && matches;
    }
    return matches;
  }

  function evaluate(node, inputs, segments, series, index) {
    if (typeof node === 'number') return node;
    const [operator, first, second] = node;
    if (operator === 'input') return inputs[first];
    if (operator === 'index') return index;
    if (operator === 'series') return series[first].values[index - series[first].first];
    if (operator === 'sum' || operator === 'prod') {
      const last = Array.isArray(second) ? second[1] : inputs[second] + (node[4] ?? 0);
      if (!Number.isSafeInteger(last) || last < first || last - first >= maximumSeriesLength) return NaN;

      let result = operator === 'sum' ? 0 : 1;
      for (let step = first; step <= last; step++) {
        const value = evaluate(node[3], inputs, [], series, step);
        if (!Number.isFinite(value)) return NaN;
        result = operator === 'sum' ? result + value : result * value;
      }
      return result;
    }
    if (operator === 'min' || operator === 'max') {
      const values = node.slice(1).map(argument => evaluate(argument, inputs, segments, series, index));
      return values.every(Number.isFinite) ? Math[operator](...values) : NaN;
    }
    if (operator === 'condition') {
      const matches = checkConditions(node.slice(1), inputs, series, index);
      if (matches === undefined) return NaN;

      segments.push(matches ? 'true' : 'false');
      return Number(matches);
    }
    if (operator === 'cases') {
      const branches = node.slice(1);
      let fallback;
      let selected;
      for (const [branch, [conditions]] of branches.entries()) {
        if (!conditions.length) {
          fallback = branch;
          continue;
        }
        const matches = checkConditions(conditions, inputs, series, index);
        if (matches === undefined) return NaN;
        if (matches) {
          if (selected !== undefined) return NaN;
          selected = branch;
        }
      }
      const branch = selected ?? fallback;
      if (branch === undefined) return NaN;

      segments.push('case' + branch);
      return evaluate(branches[branch][1], inputs, segments, series, index);
    }

    const left = evaluate(first, inputs, segments, series, index);
    if (!Number.isFinite(left)) return NaN;
    if (operator === 'tan') segments.push(Math.floor((left + Math.PI / 2) / Math.PI));
    if (unary.has(operator)) return unary.get(operator)(left);
    const right = evaluate(second, inputs, segments, series, index);
    if (operator === '/') segments.push(Math.sign(right));
    if (operator === '^' && right < 0) segments.push(Math.sign(left));
    return Number.isFinite(right) ? binary.get(operator)(left, right) : NaN;
  }

  function modelFor({ inputs, body, alternative_body: alternativeBody, approximate, bounds = {}, series = [], initial_values: initialValues,
    initial_series: initialSeries, result_format: resultFormat, result_unit: resultUnit, horizontal = 0,
    probability_inputs: probabilityInputs = [], probability_result: probabilityResult }) {
    const boundIndexes = Object.keys(bounds);
    const sampleSeries = series.map(({ first, length }, index) => ({
      first,
      values: initialSeries?.[index] ?? Array.from({ length: length ?? 5 }, (_, observation) => (observation + 2) / 20)
    }));
    let startingValues = initialValues ?? inputs.map((_, index) => {
      if (probabilityInputs.includes(index)) return 1 / (probabilityInputs.length + 1);
      return bounds[index] === undefined ? index + 2 : bounds[index] + 4;
    });
    if (!initialValues && !boundIndexes.length && !probabilityInputs.length &&
        !Number.isFinite(evaluate(body, startingValues, [], sampleSeries))) {
      const reversed = startingValues.slice().reverse();
      if (Number.isFinite(evaluate(body, reversed, [], sampleSeries))) startingValues = reversed;
    }
    const numericFields = startingValues.map((value, index) => {
      const field = { id: 'input-' + index, label: inputs[index], type: 'number', value };
      if (bounds[index] !== undefined) {
        field.min = bounds[index];
        field.max = bounds[index] + maximumSeriesLength - 1;
        field.step = 1;
      }
      if (probabilityInputs.includes(index)) {
        field.min = 0;
        field.max = 1;
      }
      return field;
    });
    const seriesFields = series.map(({ label, first }, index) => ({
      id: 'series-' + index, label: label + ' (' + first + ', …)', type: 'series',
      value: sampleSeries[index].values.join('\n')
    }));
    const seriesOnly = numericFields.length === 0;
    const seriesAxis = 'series-observation';
    const variedIndex = seriesOnly ? series[0].length - 1 : -1;
    const observedValue = parameters => parameters[seriesFields[0].id][variedIndex];
    const limits = Object.fromEntries(boundIndexes.map(index => ['input-' + index, bounds[index]]));
    const probabilityFields = new Set(probabilityInputs.map(index => 'input-' + index));
    const condition = body[0] === 'condition';
    const conditions = condition ? body.slice(1)
      : body[0] === 'cases' ? body.slice(1).flatMap(([predicates]) => predicates) : [];
    return {
      fields: [...numericFields, ...seriesFields],
      outputs: alternativeBody ? ['result', 'alternateResult'] : ['result'],
      horizontal: seriesOnly ? seriesAxis : boundIndexes.length ? 'input-' + boundIndexes[0] : numericFields[horizontal].id,
      axisLabel: seriesOnly ? series[0].label + '_' + (series[0].first + variedIndex) : undefined,
      prepareParameters: seriesOnly ? parameters => ({ ...parameters, [seriesAxis]: observedValue(parameters) }) : undefined,
      selectAxis: true,
      condition,
      approximate,
      resultUnit,
      steps: 128,
      numberOptions: { maximumSignificantDigits: 8 },
      outputNumberOptions: resultFormat === 'percent'
        ? { style: 'percent', maximumSignificantDigits: 8 }
        : undefined,
      domain(parameters, horizontal) {
        if (probabilityFields.has(horizontal)) return [0, 1];

        const first = limits[horizontal];
        if (first !== undefined) {
          const length = Math.min(maximumSeriesLength, ...seriesFields.map(({ id }) => parameters[id].length));
          const steps = Math.max(0, length - 1);
          return [first, first + steps, steps];
        }
        const chosen = seriesOnly ? observedValue(parameters) : parameters[horizontal];
        const center = Number.isFinite(chosen) ? chosen : 0;
        let radius = Math.max(10, Math.abs(center) / 4);
        if (initialValues) {
          const original = seriesOnly ? sampleSeries[0].values[variedIndex] : numericFields.find(field => field.id === horizontal).value;
          radius = Math.abs(center || original) / 2 || 1;
        }
        if (conditions.length) {
          const index = numericFields.findIndex(field => field.id === horizontal);
          for (const [, left, right] of conditions) {
            const other = left[0] === 'input' && left[1] === index ? right
              : right[0] === 'input' && right[1] === index ? left : undefined;
            const threshold = typeof other === 'number' ? other
              : other?.[0] === 'input' ? parameters[numericFields[other[1]].id] : undefined;
            if (Number.isFinite(threshold)) radius = Math.max(radius, 1.25 * Math.abs(center - threshold));
          }
        }
        return [
          Number.isFinite(center - radius) ? center - radius : center,
          Number.isFinite(center + radius) ? center + radius : center
        ];
      },
      calculate(parameters) {
        const segments = [];
        const vectors = seriesFields.map(({ id }, index) => ({ first: series[index].first, values: parameters[id] }));
        if (seriesOnly && Object.hasOwn(parameters, seriesAxis) && vectors[0].values.length > variedIndex) {
          const values = vectors[0].values.slice(0, variedIndex + 1);
          values[variedIndex] = parameters[seriesAxis];
          vectors[0].values = values;
        }
        const scalars = numericFields.map(({ id }) => parameters[id]);
        const values = { result: evaluate(body, scalars, segments, vectors) };
        if (alternativeBody) values.alternateResult = evaluate(alternativeBody, scalars, segments, vectors);
        if (probabilityResult) {
          for (const [key, value] of Object.entries(values)) {
            if (value < -Number.EPSILON || value > 1 + Number.EPSILON) values[key] = NaN;
            else values[key] = Math.max(0, Math.min(1, value));
          }
        }
        return { ...values, segment: segments.join(',') };
      }
    };
  }

  window.AlgopediaFormulaExpression = { modelFor };
})();
