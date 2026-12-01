(() => {
  function samples(model, parameters, horizontal) {
    const [start, end, requested = model.steps ?? end - start] = model.domain(parameters, horizontal);
    if (!(Number.isFinite(start) && Number.isFinite(end) && end >= start)) return [];

    const steps = end === start ? 0 : Math.min(1024, Math.ceil(requested));
    const points = steps > 0
      ? Array.from({ length: steps + 1 }, (_, index) => start + (end - start) * (index / steps))
      : [start];
    for (const selectedX of [...(model.breakpoints?.(parameters) ?? []), parameters[horizontal]]) {
      if (!Number.isFinite(selectedX) || selectedX < start || selectedX > end) continue;

      const tolerance = Math.abs(end - start) * 1e-12;
      const closest = points.findIndex(point => Math.abs(point - selectedX) <= tolerance);
      if (closest === -1) {
        points.push(selectedX);
        points.sort((first, second) => first - second);
      } else {
        points[closest] = selectedX;
      }
    }
    return points;
  }

  function narrowPriceRange(lines, { from, to }) {
    let min = Infinity;
    let max = -Infinity;
    for (const line of lines) {
      const first = Math.max(0, Math.floor(from));
      const last = Math.min(line.length - 1, Math.ceil(to));
      for (let index = first; index <= last; index++) {
        const value = line[index].value;
        if (!Number.isFinite(value)) continue;

        min = Math.min(min, value);
        max = Math.max(max, value);
      }
    }
    // The chart's tick generator adds a fixed tolerance to the axis endpoint.
    const span = Math.max(1e-8, Math.abs(min) * 1e-10, Math.abs(max) * 1e-10);
    if (max > min && max - min < span) return { priceRange: { min: min - span, max: max + span } };
    return null;
  }

  function mount(block, model, extraLabels = {}) {
    const plot = block.querySelector('[data-formula-plot]');
    const status = block.querySelector('[data-formula-status]');
    let chart;
    try {
      const engine = window.SSChart;
      const { chartLabels, themeOptions, watchTheme, makeLabel, rangeControl, numberControl, seriesControl } = window.AlgopediaCharts;
      const labels = { ...chartLabels('formulaLabels'), ...extraLabels };
      const locale = document.documentElement.lang || 'en';
      const numbers = new Intl.NumberFormat(locale, model.numberOptions ?? { maximumFractionDigits: 2 });
      const outputNumbers = model.outputNumberOptions ? new Intl.NumberFormat(locale, model.outputNumberOptions) : numbers;
      const readout = model.condition
        ? value => value ? labels.condition_true : labels.condition_false
        : outputNumbers.format;
      const controlPanel = block.querySelector('[data-formula-controls]');
      const selectControl = (container, field, text) => {
        const { label } = makeLabel(container, text);
        const input = document.createElement('select');
        input.name = field.id;
        for (const choice of field.choices) input.add(new Option(labels[choice], choice));
        input.value = field.value;
        label.append(input);
        return { id: field.id, input, read: () => input.value };
      };
      const controlTypes = { number: numberControl, series: seriesControl, matrix: seriesControl, select: selectControl };
      const initialValues = block.dataset.exampleInputs ? JSON.parse(block.dataset.exampleInputs) : {};
      const inputs = model.fields.map(field => {
        const control = controlTypes[field.type] ?? rangeControl;
        const value = initialValues[field.id] ?? field.value;
        return control(controlPanel, { ...field, value }, extraLabels[field.id] ?? labels[field.label ?? field.id], locale);
      });
      const values = block.querySelector('[data-formula-values]');
      const axis = block.querySelector('[data-formula-axis]');
      let points = [];
      let plottedLines = new Map();
      let axisSelect;
      const axisFields = model.fields.filter(field => !['series', 'matrix', 'select'].includes(field.type));
      if (model.selectAxis && axisFields.length > 1) {
        const { label } = makeLabel(controlPanel, labels.horizontal_axis);
        axisSelect = document.createElement('select');
        for (const { id, label } of axisFields) {
          axisSelect.add(new Option(labels[label ?? id], id));
        }
        axisSelect.value = model.horizontal;
        label.append(axisSelect);
      }

      const secondaryIds = model.separateOutputs ?? [];
      plot.classList.toggle('indicator-chart__plot--with-pane', secondaryIds.length > 0);
      plot.hidden = false;
      chart = engine.createChart(plot, {
        ...themeOptions(block),
        autoSize: true,
        timeScale: { formatter: index => points[index - 1] === undefined ? '' : numbers.format(points[index - 1]) },
        handleScroll: { mouseWheel: false },
        handleScale: { mouseWheel: false }
      });
      const secondaryPane = secondaryIds.length ? chart.addPane({ height: 125, minHeight: 90 }) : null;
      const primaryPane = chart.panes()[0];
      const paneFor = id => secondaryIds.includes(id) ? secondaryPane : primaryPane;
      for (const pane of secondaryPane ? [primaryPane, secondaryPane] : [primaryPane]) {
        const ids = model.outputs.filter(id => paneFor(id) === pane);
        chart.attachPrimitive({
          attached() {},
          detached() {},
          updateAllViews() {},
          autoscaleInfo: range => narrowPriceRange(ids.map(id => plottedLines.get(id) ?? []), range)
        }, { pane });
      }

      function addReadout(id) {
        const label = document.createElement('span');
        label.dataset.formulaOutput = id;
        const value = document.createElement('strong');
        value.dataset.formulaValue = '';
        label.append(labels[id], ' ', value);
        values.append(label);
        return { id, label, value };
      }

      const outputs = model.outputs.map(id => {
        const readout = addReadout(id);
        const pane = paneFor(id);
        const options = { lastValueVisible: false, priceLineVisible: false };
        if (model.numberOptions || model.outputNumberOptions) {
          options.priceFormat = { type: 'custom', minMove: 1e-8, formatter: outputNumbers.format };
        }
        const line = pane.addSeries(engine.LineSeries, {
          ...options, lineWidth: 2,
          ...(model.discrete || model.pointOutputs?.includes(id)
            ? { lineVisible: false, pointMarkersVisible: true, pointMarkersRadius: 2 } : {})
        });
        const selected = pane.addSeries(engine.LineSeries, {
          ...options, lineVisible: false, pointMarkersVisible: true, pointMarkersRadius: 4
        });
        return { ...readout, line, selected };
      });
      const readoutFormats = Array.isArray(model.readouts)
        ? model.readouts.map(id => [id, ({ result }) => Number.isFinite(result[id]) ? readout(result[id]) : '—'])
        : Object.entries(model.readouts ?? {});
      const additionalReadouts = readoutFormats.map(([id, format]) => ({ ...addReadout(id), format }));

      function applyColors() {
        outputs.forEach(({ label, line, selected }) => {
          const color = getComputedStyle(label).color;
          line.applyOptions({ color });
          selected.applyOptions({ color });
        });
      }

      function update() {
        const supplied = Object.fromEntries(inputs.map(({ id, read }) => [id, read()]));
        const parameters = model.prepareParameters?.(supplied) ?? supplied;
        const horizontal = axisSelect?.value ?? model.horizontal;
        const result = model.calculate(parameters);
        axis.textContent = model.axisLabel ?? labels[axisFields.find(field => field.id === horizontal)?.label ?? horizontal];
        points = samples(model, parameters, horizontal);
        const data = new Map(outputs.map(({ id }) => [id, []]));
        let previousSegment;
        points.forEach((x, index) => {
          const sample = model.calculate({ ...parameters, [horizontal]: x });
          const time = index + 1;
          const sameSegment = previousSegment === undefined || previousSegment === sample.segment;
          previousSegment = sample.segment;
          for (const { id } of outputs) {
            const sampleValue = sample[id];
            data.get(id).push(sameSegment && Number.isFinite(sampleValue) ? { time, value: sampleValue } : { time });
          }
        });
        plottedLines = data;
        const position = points.indexOf(parameters[horizontal]) + 1;
        for (const { id, value, line, selected } of outputs) {
          const current = result[id];
          const available = Number.isFinite(current);
          const unit = model.resultUnit ? ' ' + model.resultUnit : '';
          value.textContent = available ? (model.approximate ? '≈ ' : '') + readout(current) + unit : '—';
          line.setData(data.get(id));
          selected.setData(available && position > 0 ? [{ time: position, value: current }] : []);
        }
        for (const { value, format } of additionalReadouts) {
          value.textContent = format({ parameters, result, labels, numbers: outputNumbers });
        }
        status.textContent = labels.undefined;
        status.hidden = outputs.every(({ id }) => Number.isFinite(result[id]));
        chart.timeScale().fitContent();
      }

      update();
      controlPanel.hidden = false;
      values.hidden = false;
      axis.hidden = false;
      const seriesNote = block.querySelector('[data-formula-series-note]');
      if (seriesNote && model.fields.some(field => field.type === 'series')) seriesNote.hidden = false;
      applyColors();
      inputs.forEach(({ input }) => input.addEventListener('input', update));
      axisSelect?.addEventListener('change', update);
      watchTheme(block, chart, applyColors);
    } catch (error) {
      chart?.remove();
      plot.hidden = true;
      status.textContent = status.dataset.error;
      status.hidden = false;
      console.error(error);
    }
  }

  window.AlgopediaFormulaChart = { mount };
  document.querySelectorAll('[data-formula-example]').forEach(block => {
    mount(block, window.AlgopediaFormulaModels.get(block.dataset.formulaExample));
  });
})();
