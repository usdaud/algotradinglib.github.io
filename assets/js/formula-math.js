(() => {
  const katex = window.katex;

  document.querySelectorAll('[data-formula-tex]').forEach(element => {
    const { formulaChartTarget, formulaChartLabel } = element.dataset;
    if (formulaChartTarget && document.getElementById('formula-example-' + formulaChartTarget)) {
      const link = document.createElement('a');
      link.href = '#formula-example-' + formulaChartTarget;
      link.className = 'formula-math__link';
      link.textContent = formulaChartLabel;
      element.after(link);
    }
    if (!katex) return;

    try {
      katex.render(element.dataset.formulaTex, element, {
        displayMode: element.classList.contains('formula-math--display'),
        throwOnError: true,
        trust: false,
        strict: 'ignore',
        maxSize: 20
      });
      element.dataset.formulaMath = 'rendered';
    } catch {
      element.dataset.formulaMath = 'source';
    }
  });
})();
