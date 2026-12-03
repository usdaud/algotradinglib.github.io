(() => {
  const { themeOptions, watchTheme } = window.AlgopediaCharts;
  const engine = window.SSChart;
  const colors = {
    light: ['#2549c8', '#187354', '#a13762'],
    dark: ['#abbcff', '#84dfbc', '#f5a8c5']
  };
  const numbers = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 6 });

  function mount(figure) {
    const plot = figure.querySelector('[data-worked-plot]');
    const legend = figure.querySelector('[data-worked-values]');
    let chart;
    try {
      const { workedRows, workedChart, workedColumns, workedKind } = figure.dataset;
      const rows = JSON.parse(workedRows);
      const columns = JSON.parse(workedColumns);
      const selectedColumns = JSON.parse(workedChart);
      const seriesType = workedKind === 'bar' ? engine.HistogramSeries : engine.LineSeries;
      const theme = themeOptions(figure);
      const labelFor = time => String(rows[time - 1]?.[0] ?? '');
      plot.hidden = false;
      chart = engine.createChart(plot, {
        ...theme,
        autoSize: true,
        timeScale: { ...theme.timeScale, mode: 'ordinal', formatter: labelFor },
        rightPriceScale: { ...theme.rightPriceScale, scaleMargins: { top: .12, bottom: .08 } },
        handleScroll: { mouseWheel: false },
        handleScale: { mouseWheel: false }
      });
      const pane = chart.panes()[0];
      const scale = Math.max(...rows.flatMap(row => selectedColumns.map(column => Math.abs(row[column] ?? 0))));
      const precision = scale >= 1 ? 2 : scale >= .001 ? 4 : 6;
      const axisNumbers = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: precision });
      const position = document.createElement('strong');
      legend.append(position);
      const series = selectedColumns.map(column => {
        const line = pane.addSeries(seriesType, {
          lineWidth: 2, pointMarkersVisible: rows.length <= 20, pointMarkersRadius: 3,
          priceLineVisible: false, lastValueVisible: false,
          priceFormat: { type: 'custom', minMove: 10 ** -precision, formatter: axisNumbers.format }
        });
        line.setData(rows.map((row, index) => Number.isFinite(row[column])
          ? { time: index + 1, value: row[column] }
          : { time: index + 1 }));
        const label = document.createElement('span');
        const value = document.createElement('strong');
        label.append(columns[column], ' ', value);
        legend.append(label);
        return { line, column, label, value };
      });
      function updateColors() {
        const palette = getComputedStyle(figure).colorScheme === 'dark' ? colors.dark : colors.light;
        series.forEach(({ line, label }, index) => {
          const color = palette[index % palette.length];
          line.applyOptions({ color });
          label.style.color = color;
        });
      }
      function showRow(row) {
        position.textContent = row[0];
        for (const { column, value } of series) {
          value.textContent = Number.isFinite(row[column]) ? numbers.format(row[column]) : '—';
        }
      }
      chart.subscribeCrosshairMove(({ time }) => showRow(rows[time - 1] ?? rows.at(-1)));
      chart.timeScale().setVisibleRange({ from: .5, to: rows.length + .5 });
      updateColors();
      showRow(rows.at(-1));
      legend.hidden = false;
      watchTheme(figure, chart, updateColors);
    } catch {
      chart?.remove();
      plot.hidden = true;
      figure.querySelector('[data-worked-status]').hidden = false;
    }
  }
  document.querySelectorAll('[data-worked-chart]').forEach(mount);
})();
