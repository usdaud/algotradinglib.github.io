(() => {
  const engine = window.SSChart;
  const indicators = window.SSIndicators;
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

  function themeOptions(block) {
    const { backgroundColor, borderTopColor, color, colorScheme, fontFamily } = getComputedStyle(block);
    return {
      layout: { background: { type: 'solid', color: backgroundColor }, textColor: color, fontFamily },
      grid: { vertLines: { color: borderTopColor }, horzLines: { color: borderTopColor } },
      timeScale: { borderColor: borderTopColor },
      rightPriceScale: { borderColor: borderTopColor },
      crosshair: {
        vertLine: { color: colorScheme === 'dark' ? '#8293ac' : '#65748d' },
        horzLine: { color: colorScheme === 'dark' ? '#8293ac' : '#65748d' }
      }
    };
  }

  function mount(block, chart, bars, definition, locale) {
    const isBand = definition.id === 'BollingerBands';
    const isOscillator = definition.naturalPane === 'separate';
    const pane = isOscillator ? chart.addPane({ height: 110, minHeight: 90 }) : chart.panes()[0];
    const band = isBand ? pane.addSeries(engine.BandSeries, {
      fillColor: 'rgba(76, 143, 204, .14)',
      priceLineVisible: false,
      lastValueVisible: false
    }) : null;
    const candles = chart.addSeries(engine.CandlestickSeries, {
      upColor: '#168867', wickUpColor: '#168867',
      downColor: '#cf4d60', wickDownColor: '#cf4d60',
      borderVisible: false,
      priceLineVisible: false
    });
    candles.setData(bars);

    const output = isBand ? 'middle' : definition.outputs[0].id;
    const line = pane.addSeries(engine.LineSeries, { lineWidth: 2, priceLineVisible: false });
    const referenceLines = isOscillator ? definition.levels.map(price => {
      const reference = new engine.HorizontalLine({
        price, lineStyle: engine.LineStyle.Dashed, axisLabelVisible: true, autoscale: true
      });
      chart.attachPrimitive(reference, { pane, series: line });
      return reference;
    }) : [];

    const inputs = [...block.querySelectorAll('input[type="range"]')];
    const dateLabel = block.querySelector('[data-chart-time]');
    const closeLabel = block.querySelector('[data-chart-close]');
    const values = [...block.querySelectorAll('[data-chart-output]')].map(element => ({
      id: element.dataset.chartOutput,
      element,
      label: element.querySelector('[data-chart-value]')
    }));
    const lineLabel = values.find(value => value.id === output).element;
    const bandLabel = values.find(value => value.id === 'upper')?.element;
    const numbers = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    const dates = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
    const barsByTime = new Map(bars.map(bar => [bar.time, bar]));
    const latest = bars.at(-1);
    let selected = latest;
    let seriesValues;

    function updateReadout() {
      const date = new Date(selected.time * 1000);
      dateLabel.dateTime = date.toISOString().slice(0, 10);
      dateLabel.textContent = dates.format(date);
      closeLabel.textContent = numbers.format(selected.close);
      values.forEach(({ id, label }) => {
        const value = seriesValues[id].get(selected.time);
        label.textContent = value === undefined ? '—' : numbers.format(value);
      });
    }

    function updateIndicator() {
      const parameters = Object.fromEntries(inputs.map(input => {
        input.parentElement.querySelector('[data-chart-param-value]').textContent = numbers.format(input.valueAsNumber);
        return [input.name, input.valueAsNumber];
      }));
      const runtime = new indicators.IndicatorRuntime({ definition, parameters });
      bars.forEach(bar => runtime.update({ time: bar.time, value: bar }, true));
      seriesValues = Object.fromEntries(values.map(({ id }) => [
        id, new Map(runtime.points(id).map(({ time, value }) => [time, value]))
      ]));
      const linePoints = Array.from(seriesValues[output], ([time, value]) => ({ time, value }));
      line.setData(linePoints);
      if (band) {
        band.setData(linePoints.map(point => ({
          ...point,
          upper: seriesValues.upper.get(point.time),
          lower: seriesValues.lower.get(point.time)
        })));
      }
      updateReadout();
    }

    function updateTheme() {
      const options = themeOptions(block);
      chart.applyOptions(options);
      line.applyOptions({ color: getComputedStyle(lineLabel).color });
      if (band) {
        const color = getComputedStyle(bandLabel).color;
        band.applyOptions({ upperColor: color, lowerColor: color });
      }
      referenceLines.forEach(reference => reference.applyOptions({ color: options.crosshair.horzLine.color }));
    }

    updateIndicator();
    updateTheme();
    const lastIndex = bars.length - 1;
    const visible = Math.min(160, Math.max(40, Math.floor(block.clientWidth / 5)));
    chart.timeScale().setVisibleLogicalRange({ from: Math.max(0, lastIndex - visible), to: lastIndex + 3 });
    chart.subscribeCrosshairMove(({ time }) => {
      selected = barsByTime.get(time) ?? latest;
      updateReadout();
    });
    inputs.forEach(input => input.addEventListener('input', updateIndicator));
    new MutationObserver(updateTheme).observe(document.documentElement, {
      attributes: true, attributeFilter: ['data-theme']
    });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateTheme);
  }

  async function start(block) {
    const plot = block.querySelector('[data-chart-plot]');
    const controls = block.querySelector('[data-chart-controls]');
    const values = block.querySelector('[data-chart-values]');
    const status = block.querySelector('[data-chart-status]');
    let chart;

    try {
      const definition = indicators?.getIndicatorDefinition(block.dataset.indicatorChart);
      if (!engine || !definition) throw new Error('StockSharp chart or indicator library unavailable');
      const bars = await loadHistory(block.dataset.historyUrl);
      const locale = document.documentElement.lang || 'en';
      plot.hidden = false;
      chart = engine.createChart(plot, {
        autoSize: true,
        ...themeOptions(block),
        timeScale: { locale, timeZone: 'UTC', timeVisible: false },
        handleScroll: { mouseWheel: false },
        handleScale: { mouseWheel: false }
      });
      mount(block, chart, bars, definition, locale);
      controls.hidden = false;
      values.hidden = false;
      status.hidden = true;
    } catch (error) {
      chart?.remove();
      plot.hidden = true;
      status.textContent = status.dataset.error;
      console.error(error);
    }
  }

  document.querySelectorAll('[data-indicator-chart]').forEach(start);
})();
