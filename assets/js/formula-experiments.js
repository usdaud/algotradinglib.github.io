(() => {
  const template = document.querySelector('#formula-expression-template');
  const assets = document.querySelector('#formula-chart-assets');
  const insertions = new Map();
  let library;

  async function loadCharts() {
    if (!assets) return;
    for (const resource of assets.content.querySelectorAll('[data-src]')) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = resource.dataset.src;
        if (resource.integrity) {
          script.integrity = resource.integrity;
          script.crossOrigin = resource.crossOrigin;
        }
        script.addEventListener('load', resolve, { once: true });
        script.addEventListener('error', reject, { once: true });
        document.head.append(script);
      });
    }
  }

  document.querySelectorAll('[data-formula-expression]').forEach(element => {
    if (element.dataset.formulaMath === 'source') return;
    const spec = JSON.parse(element.dataset.formulaExpression);
    const model = window.AlgopediaFormulaExpression.modelFor(spec);
    const labels = Object.fromEntries(model.fields.map(({ id, label }) => [id, label]));
    if (spec.alternative_body) {
      labels.result = spec.result ? spec.result + ' (+)' : '+';
      labels.alternateResult = spec.result ? spec.result + ' (−)' : '−';
    } else if (spec.result) {
      labels.result = spec.result;
    }
    const details = template.content.firstElementChild.cloneNode(true);
    const chart = details.querySelector('.formula-chart');
    const paragraph = element.closest('p');
    const anchor = insertions.get(paragraph) ?? paragraph ?? element;
    anchor.after(details);
    if (paragraph) insertions.set(paragraph, details);

    let initialized = false;
    details.addEventListener('toggle', async () => {
      if (!details.open || initialized) return;
      initialized = true;
      try {
        library ??= loadCharts();
        await library;
        window.AlgopediaFormulaChart.mount(chart, model, labels);
      } catch (error) {
        const status = chart.querySelector('[data-formula-status]');
        status.textContent = status.dataset.error;
        console.error(error);
      }
    });
    if (element.id) {
      const hash = '#' + element.id;
      for (const link of document.querySelectorAll('a[href="' + hash + '"]')) {
        link.addEventListener('click', () => { details.open = true; });
      }
      if (location.hash === hash) details.open = true;
    }
  });
})();
