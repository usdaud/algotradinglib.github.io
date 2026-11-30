const catalog = document.getElementById('catalog-list');
const catalogItems = Array.from(catalog.querySelectorAll('.catalog-item'));
const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
const knownFilters = new Set(filterButtons.map(button => button.dataset.filter.toLowerCase()));
const catalogSearch = document.getElementById('catalog-search');
const resultCount = document.getElementById('catalog-count');
const emptyState = document.getElementById('catalog-empty');
const resetFilters = document.getElementById('catalog-reset');

const relationFields = {
  'data-provider': 'supportedDataProviders',
  broker: 'supportedBrokers',
  software: 'supportedSoftware'
};
const relationKeys = catalog.dataset.section === 'soft' ? ['data-provider', 'broker'] : ['software'];

function readFilters(params) {
  return (params.get('filter') || '').split(',').map(filter => filter.toLowerCase())
    .filter(filter => knownFilters.has(filter));
}

function updateCatalog() {
  const params = new URLSearchParams(window.location.search);
  const filters = new Set(readFilters(params));
  const search = params.get('search') || '';
  const searchTerm = search.trim().toLowerCase();
  const relation = relationKeys.find(key => params.get(key));
  const relatedProduct = relation ? params.get(relation).toLowerCase() : '';

  if (catalogSearch.value !== search) catalogSearch.value = search;

  let matches = 0;
  for (const item of catalogItems) {
    const name = item.querySelector('h2').textContent.trim().toLowerCase();
    const itemFilters = item.dataset.filters.toLowerCase().split(',');
    const supportsProduct = !relation || name === relatedProduct
      || item.dataset[relationFields[relation]].toLowerCase().split(',').includes(relatedProduct);
    const matchesFilters = Array.from(filters).every(filter => itemFilters.includes(filter));

    item.hidden = !(supportsProduct && matchesFilters && name.includes(searchTerm));
    if (!item.hidden) matches += 1;
  }

  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(filters.has(button.dataset.filter.toLowerCase())));
  }
  resultCount.textContent = matches;
  emptyState.hidden = matches !== 0;
  resetFilters.hidden = !filters.size && !search && !relation;
}

function updateCatalogUrl(update, replace = false) {
  const url = new URL(window.location.href);
  update(url.searchParams);
  if (replace) history.replaceState(null, '', url);
  else history.pushState(null, '', url);
  updateCatalog();
}

for (const button of filterButtons) {
  button.addEventListener('click', () => updateCatalogUrl(params => {
    const filters = new Set(readFilters(params));
    const filter = button.dataset.filter.toLowerCase();
    if (filters.has(filter)) filters.delete(filter);
    else filters.add(filter);

    if (filters.size) params.set('filter', Array.from(filters).join(','));
    else params.delete('filter');
  }));
}
catalogSearch.addEventListener('input', () => updateCatalogUrl(params => {
  if (catalogSearch.value) params.set('search', catalogSearch.value);
  else params.delete('search');
}, true));
resetFilters.addEventListener('click', () => {
  updateCatalogUrl(params => {
    for (const key of ['filter', 'search', ...relationKeys]) params.delete(key);
  });
  catalogSearch.focus();
});
window.addEventListener('popstate', updateCatalog);
updateCatalog();
