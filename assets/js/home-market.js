(() => {
  const market = document.querySelector('[data-home-market]');
  const quote = market.querySelector('[data-market-quote]');
  const source = market.querySelector('[data-market-source]');
  const root = document.documentElement;
  const preference = window.matchMedia('(prefers-color-scheme: dark)');

  function updateTheme() {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : preference.matches;
    quote.setAttribute('dark-mode', String(dark));
  }

  updateTheme();
  const script = document.createElement('script');
  script.src = 'https://widgets.coingecko.com/gecko-coin-price-static-headline-widget.js';
  script.addEventListener('load', () => {
    if (!customElements.get(quote.localName)) return;
    updateTheme();
    quote.hidden = false;
    source.hidden = true;
    new MutationObserver(updateTheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    preference.addEventListener('change', updateTheme);
  });
  document.head.append(script);
})();
