(() => {
  const engine = window.SSChart;
  const chartUI = window.SSChartUI;
  const indicators = window.AlgopediaIndicatorCalculations;
  const { themeOptions, watchTheme, makeLabel, rangeControl, numberControl, seriesControl } = window.AlgopediaCharts;
  const controlTypes = { number: numberControl, series: seriesControl };
  const histories = new Map();

  function loadHistory(url) {
    if (!histories.has(url)) {
      histories.set(url, fetch(url).then(async response => {
        if (!response.ok) throw new Error('Candle history returned HTTP ' + response.status);
        const { bars } = await response.json();
        if (!Array.isArray(bars) || !bars.length) throw new Error('Candle history is empty');
        return bars;
      }));
    }
    return histories.get(url);
  }

  const periodStarts = {
    // UTC midnight on Monday of the candle's week.
    week: time => time - ((Math.floor(time / 86400) + 3) % 7) * 86400,
    month: time => {
      const date = new Date(time * 1000);
      return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1) / 1000;
    }
  };

  function historyForInterval(bars, interval) {
    const startOfPeriod = periodStarts[interval];
    if (!startOfPeriod) return bars;

    const candles = new Map();
    bars.forEach(bar => {
      const time = startOfPeriod(bar.time);
      const candle = candles.get(time);
      if (candle) {
        candle.high = Math.max(candle.high, bar.high);
        candle.low = Math.min(candle.low, bar.low);
        candle.close = bar.close;
        candle.volume += bar.volume;
      } else {
        candles.set(time, { ...bar, time });
      }
    });
    return [...candles.values()];
  }

  function makeValues(container, outputs, labels) {
    return outputs.map(output => {
      const element = document.createElement('span');
      element.className = 'indicator-chart__line-value';
      element.dataset.chartOutput = output.id;
      const value = document.createElement('strong');
      value.dataset.chartValue = '';
      element.append(labels[output.id] ?? output.name, ' ', value);
      container.append(element);
      return { id: output.id, element, value };
    });
  }

  function historyDateControl(container, field, text, history) {
    const { label } = makeLabel(container, text);
    const input = document.createElement('input');
    const dateKey = time => new Date(time * 1000).toISOString().slice(0, 10);
    input.type = 'date';
    input.name = field.id;
    input.min = dateKey(history[0].time);
    input.max = dateKey(history.at(-1).time);
    input.value = input.min;
    label.append(input);
    return { id: field.id, input, read: () => input.validity.valid ? input.valueAsNumber / 1000 : NaN };
  }

  function mount(block, chart, bars, benchmarkBars, definition, locale) {
    const candles = chart.addSeries(engine.CandlestickSeries, {
      upColor: '#168867', wickUpColor: '#168867',
      downColor: '#cf4d60', wickDownColor: '#cf4d60',
      borderVisible: false,
      priceLineVisible: false
    });
    const labels = window.AlgopediaCharts.chartLabels('chartLabels');
    const defaults = JSON.parse(block.dataset.chartParameters) ?? {};
    const presetLength = Number(block.dataset.chartLength);
    if (Number.isSafeInteger(presetLength) && presetLength > 0) defaults.length = presetLength;
    const initialInterval = block.dataset.historyInterval ?? 'day';
    let history = historyForInterval(bars, initialInterval);
    const benchmarkHistory = historyForInterval(benchmarkBars, initialInterval);
    const lengthLimit = presetLength > 0 ? history.length : 200;
    const fields = JSON.parse(block.dataset.chartFields);
    const controls = block.querySelector('[data-chart-controls]');
    const status = block.querySelector('[data-chart-status]');
    const numbers = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    const schema = definition.parameters.filter(parameter => !fields || fields.includes(parameter.id));
    const parameters = schema.map(parameter => {
      const label = labels[parameter.id] ?? parameter.name;
      if (parameter.type === 'history-date') return historyDateControl(controls, parameter, label, history);

      const control = controlTypes[parameter.type] ?? rangeControl;
      return control(controls, {
        ...parameter,
        max: /length/i.test(parameter.id) ? Math.min(lengthLimit, parameter.max) : parameter.max,
        value: defaults[parameter.id] ?? parameter.defaultValue
      }, label, locale);
    });
    const values = makeValues(block.querySelector('[data-chart-values]'), definition.outputs, labels);
    const dateLabel = block.querySelector('[data-chart-time]');
    const closeLabel = block.querySelector('[data-chart-close]');
    const intraday = initialInterval === '4h';
    const dates = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC', timeStyle: intraday ? 'short' : undefined });
    const pane = definition.naturalPane === 'separate'
      ? chart.addPane({ height: 125, minHeight: 90 })
      : chart.panes()[0];
    const renderer = new chartUI.IndicatorRenderer(chart);
    const settings = chartUI.IndicatorSettings.getIndicator(definition.id) ?? definition;
    const entry = { type: definition.id, outputNames: definition.outputs.map(output => output.id), seriesRefs: [] };
    let barsByTime;
    let selected;
    let latest;
    let seriesValues;
    let colors;

    function setCandles() {
      barsByTime = new Map(history.map(bar => [bar.time, bar]));
      latest = history.at(-1);
      selected = latest;
      candles.setData(history);
    }

    function updateReadout() {
      const date = new Date(selected.time * 1000);
      dateLabel.dateTime = intraday ? date.toISOString() : date.toISOString().slice(0, 10);
      dateLabel.textContent = dates.format(date);
      closeLabel.textContent = numbers.format(selected.close);
      values.forEach(({ id, value, element }, index) => {
        const output = seriesValues[id].get(selected.time);
        value.textContent = Number.isFinite(output) ? numbers.format(output) : '—';
        const color = colors[index];
        if (color) element.style.setProperty('--indicator-output-color', color);
      });
    }

    function updateIndicator() {
      entry.params = { ...defaults, ...Object.fromEntries(parameters.map(({ id, read }) => [id, read()])) };
      const validParameters = Object.values(entry.params).every(value => typeof value !== 'number' || Number.isFinite(value));
      const points = validParameters ? indicators.points(definition, history, entry.params, benchmarkHistory) : [];
      const data = Object.fromEntries(entry.outputNames.map(id => [id, []]));
      for (const { outputId, time, value, metadata } of points) {
        if (Number.isFinite(time) && Number.isFinite(value)) data[outputId].push({ ...metadata, time, value });
      }
      seriesValues = Object.fromEntries(Object.entries(data).map(([id, rows]) => [
        id, new Map(rows.map(point => [point.time, point.value]))
      ]));
      status.textContent = labels.empty_output;
      status.hidden = Object.values(data).some(rows => rows.length > 0);
      if (entry.seriesRefs.length) {
        renderer.update(entry, data, pane, settings);
      } else {
        entry.seriesRefs = renderer.render(entry, data, pane, settings);
        colors = renderer.getLastColors();
        entry.seriesRefs.forEach(series => series.applyOptions({ lastValueVisible: false, priceLineVisible: false }));
      }
      updateReadout();
    }

    setCandles();
    updateIndicator();

    if (!parameters.length || definition.showTimeframe) {
      const { label } = makeLabel(controls, labels.timeframe);
      const select = document.createElement('select');
      select.append(new Option(labels.day, 'day'), new Option(labels.week, 'week'));
      label.append(select);
      select.addEventListener('change', () => {
        const weekly = select.value === 'week';
        history = historyForInterval(bars, select.value);
        block.querySelector('[data-chart-interval]').textContent = weekly ? labels.weekly : labels.daily;
        setCandles();
        updateIndicator();
        chart.timeScale().fitContent();
      });
    }
    chart.timeScale().fitContent();
    chart.subscribeCrosshairMove(({ time }) => {
      selected = barsByTime.get(time) ?? latest;
      updateReadout();
    });
    parameters.forEach(({ input }) => input.addEventListener('input', updateIndicator));
    watchTheme(block, chart);
  }

  async function start(block) {
    const plot = block.querySelector('[data-chart-plot]');
    const controls = block.querySelector('[data-chart-controls]');
    const values = block.querySelector('[data-chart-values]');
    const status = block.querySelector('[data-chart-status]');
    let chart;

    try {
      const definition = indicators?.definition(block.dataset.indicatorChart);
      if (!engine || !chartUI || !definition) throw new Error('StockSharp chart or indicator library unavailable');
      const [bars, benchmarkBars] = await Promise.all([
        loadHistory(block.dataset.historyUrl),
        block.dataset.benchmarkUrl ? loadHistory(block.dataset.benchmarkUrl) : []
      ]);
      const locale = document.documentElement.lang || 'en';
      plot.classList.toggle('indicator-chart__plot--with-pane', definition.naturalPane === 'separate');
      plot.hidden = false;
      chart = engine.createChart(plot, {
        autoSize: true,
        ...themeOptions(block),
        timeScale: { locale, timeZone: 'UTC', timeVisible: block.dataset.historyInterval === '4h', secondsVisible: false },
        handleScroll: { mouseWheel: false },
        handleScale: { mouseWheel: false }
      });
      mount(block, chart, bars, benchmarkBars, definition, locale);
      controls.hidden = false;
      values.hidden = false;
    } catch (error) {
      chart?.remove();
      plot.hidden = true;
      status.textContent = status.dataset.error;
      status.hidden = false;
      console.error(error);
    }
  }

  document.querySelectorAll('[data-indicator-chart]').forEach(start);
})();
