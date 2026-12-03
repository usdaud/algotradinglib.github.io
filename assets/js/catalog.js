(() => {
  const catalog = document.querySelector('[data-catalog-section]');
  if (!catalog) return;

  const labels = JSON.parse(catalog.dataset.catalogLabels);
  const comparisonFields = JSON.parse(catalog.dataset.comparisonFields);
  const relationFields = {
    'data-provider': 'supportedDataProviders', broker: 'supportedBrokers', software: 'supportedSoftware'
  };
  const relationKeys = {
    soft: ['data-provider', 'broker'], brokers: ['software'], 'market-data': ['software'], community: []
  }[catalog.dataset.catalogSection];
  const limit = 3;
  const search = catalog.querySelector('#catalog-search');
  const count = catalog.querySelector('#catalog-count');
  const empty = catalog.querySelector('#catalog-empty');
  const reset = catalog.querySelector('#catalog-reset');
  const controls = catalog.querySelector('[data-catalog-controls]');
  const activeFilters = catalog.querySelector('[data-active-filters]');
  const filterDialog = catalog.querySelector('#catalog-filter-dialog');
  const openFilters = catalog.querySelector('[data-open-filters]');
  const filterCount = catalog.querySelector('[data-filter-count]');
  const filterResultCount = catalog.querySelector('[data-dialog-result-count]');
  const compareDialog = catalog.querySelector('#catalog-compare-dialog');
  const comparisonTarget = catalog.querySelector('[data-comparison-table]');
  const comparisonNote = catalog.querySelector('[data-comparison-note]');
  const selection = catalog.querySelector('[data-selection]');
  const selectionCount = catalog.querySelector('[data-selection-count]');
  const selectionItems = catalog.querySelector('[data-selected-items]');
  const compare = catalog.querySelector('[data-open-comparison]');
  const filterButtons = [...catalog.querySelectorAll('[data-filter]')];
  const quickFilters = new Set([...catalog.querySelectorAll('[data-quick-filter]')].map(button => button.dataset.filter));

  const normalize = value => value.normalize('NFKC').toLowerCase().replaceAll('ё', 'е').trim().replace(/\s+/g, ' ');
  const tagLabels = new Map();
  const tagAliases = new Map();
  for (const button of catalog.querySelectorAll('[data-filter-aliases]')) {
    const id = button.dataset.filter;
    tagLabels.set(id, button.textContent.trim());
    for (const alias of JSON.parse(button.dataset.filterAliases)) tagAliases.set(normalize(alias), id);
    tagAliases.set(normalize(id), id);
  }

  const items = [...catalog.querySelectorAll('[data-catalog-id]')].map(element => {
    const { catalogId, catalogName, catalogSearch, catalogFacts, catalogTags, catalogSource } = element.dataset;
    return {
      element,
      id: catalogId,
      name: catalogName,
      searchText: normalize(catalogSearch),
      tags: new Set(JSON.parse(catalogTags)),
      facts: JSON.parse(catalogFacts),
      source: catalogSource,
      productLink: element.querySelector('[data-catalog-product-link]'),
      button: element.querySelector('[data-compare-entry]'),
      relations: Object.fromEntries(relationKeys.map(key => [key,
        (JSON.parse(element.dataset[relationFields[key]]) ?? []).map(normalize)
      ]))
    };
  });
  const byId = new Map(items.map(item => [item.id, item]));
  const groups = [...catalog.querySelectorAll('[data-catalog-group]')];

  function readState(params) {
    const filters = new Set((params.get('filter') || '').split(',')
      .map(value => tagAliases.get(normalize(value))).filter(Boolean));
    const selected = [...new Set((params.get('compare') || '').split(','))]
      .map(id => byId.get(id)).filter(Boolean).slice(0, limit);
    const relation = relationKeys.find(key => params.get(key));
    return { filters, selected, relation, related: relation ? params.get(relation) : '', query: params.get('search') || '' };
  }

  function changeUrl(change, replace = false) {
    const url = new URL(window.location.href);
    change(url.searchParams);
    if (url.search !== window.location.search) history[replace ? 'replaceState' : 'pushState'](null, '', url);
    render();
  }

  function setList(params, key, values) {
    const list = [...values];
    if (list.length) params.set(key, list.join(','));
    else params.delete(key);
  }

  function deleteFilters(params) {
    for (const key of ['filter', 'search', ...relationKeys]) params.delete(key);
  }

  function toggleFilter(id) {
    changeUrl(params => {
      const { filters } = readState(params);
      if (!filters.delete(id)) filters.add(id);
      setList(params, 'filter', filters);
    });
  }

  function toggleComparison(id) {
    changeUrl(params => {
      const selected = new Set(readState(params).selected.map(item => item.id));
      if (!selected.delete(id) && selected.size < limit) selected.add(id);
      setList(params, 'compare', selected);
    });
  }

  function makeChip(text, label, remove) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'filter-chip';
    button.setAttribute('aria-label', `${label} · ${text}`);
    const icon = document.createElement('span');
    icon.textContent = '×';
    icon.setAttribute('aria-hidden', 'true');
    button.append(text, icon);
    button.addEventListener('click', remove);
    return button;
  }

  function renderFilters({ filters, relation, related, query }) {
    if (search.value !== query) search.value = query;
    const terms = normalize(query).split(' ').filter(Boolean);
    const relatedName = normalize(related);
    let matches = 0;
    for (const item of items) {
      const supports = !relation || normalize(item.name) === relatedName || item.relations[relation].includes(relatedName);
      const meetsFilters = [...filters].every(filter => item.tags.has(filter));
      item.element.hidden = !(supports && meetsFilters && terms.every(term => item.searchText.includes(term)));
      if (!item.element.hidden) matches += 1;
    }
    for (const group of groups) group.hidden = !group.querySelector('[data-catalog-id]:not([hidden])');
    for (const button of filterButtons) button.setAttribute('aria-pressed', filters.has(button.dataset.filter));
    count.textContent = matches;
    empty.hidden = matches > 0;
    reset.hidden = !(query || relation || filters.size);
    if (filterCount) {
      filterCount.textContent = filters.size;
      filterCount.hidden = filters.size === 0;
      filterResultCount.textContent = `(${matches})`;
    }

    const chips = [...filters].filter(id => !quickFilters.has(id)).map(id => makeChip(tagLabels.get(id), labels.remove_filter, () => {
      toggleFilter(id);
      search.focus();
    }));
    if (relation) chips.push(makeChip(related, labels.remove_filter, () => {
      changeUrl(params => params.delete(relation));
      search.focus();
    }));
    activeFilters.replaceChildren(...chips);
    activeFilters.hidden = chips.length === 0;
  }

  function renderSelection(selected) {
    const ids = new Set(selected.map(item => item.id));
    const full = selected.length === limit;
    for (const item of items) {
      const chosen = ids.has(item.id);
      item.element.dataset.selected = chosen;
      item.button.setAttribute('aria-pressed', chosen);
      item.button.setAttribute('aria-disabled', full && !chosen);
      if (full && !chosen) item.button.title = labels.compare_limit;
      else item.button.removeAttribute('title');
    }
    selection.hidden = selected.length === 0;
    compare.disabled = selected.length < 2;
    selectionCount.textContent = labels.selected.replace('%count%', selected.length).replace('%limit%', limit);
    if (selected.length === 1) selectionCount.append(` · ${labels.select_one_more}`);
    selectionItems.replaceChildren(...selected.map(item => makeChip(item.name, labels.remove_entry, () => {
      toggleComparison(item.id);
      if (selection.hidden) search.focus();
      else selectionItems.firstElementChild.focus();
    })));
    if (compareDialog.open) {
      if (compare.disabled) compareDialog.close();
      else renderComparison(selected);
    }
  }

  function textCell(tag, text, scope) {
    const cell = document.createElement(tag);
    cell.textContent = text;
    if (scope) cell.scope = scope;
    cell.setAttribute('role', scope === 'col' ? 'columnheader' : scope === 'row' ? 'rowheader' : 'cell');
    return cell;
  }

  function missingCell() {
    const cell = textCell('td', '');
    cell.className = 'catalog-missing';
    const mark = document.createElement('span');
    mark.textContent = '—';
    mark.setAttribute('aria-hidden', 'true');
    const description = document.createElement('span');
    description.textContent = labels.missing;
    description.className = 'sr-only';
    cell.append(mark, description);
    return cell;
  }

  function renderComparison(selected) {
    const table = document.createElement('table');
    table.className = 'catalog-comparison-table';
    table.style.setProperty('--catalog-columns', selected.length);
    table.setAttribute('role', 'table');
    table.setAttribute('aria-labelledby', 'catalog-compare-title');
    const headerGroup = table.createTHead();
    headerGroup.setAttribute('role', 'rowgroup');
    const head = headerGroup.insertRow();
    head.setAttribute('role', 'row');
    head.append(textCell('th', labels.fields, 'col'));
    for (const item of selected) {
      const cell = textCell('th', item.name, 'col');
      if (item.productLink) cell.replaceChildren(item.productLink.cloneNode(true));
      head.append(cell);
    }

    const body = table.createTBody();
    body.setAttribute('role', 'rowgroup');
    for (const field of comparisonFields) {
      if (!selected.some(item => item.facts[field])) continue;
      const row = body.insertRow();
      row.setAttribute('role', 'row');
      row.append(textCell('th', labels.facts[field], 'row'));
      for (const item of selected) {
        row.append(item.facts[field] ? textCell('td', item.facts[field]) : missingCell());
      }
    }
    if (selected.some(item => item.source)) {
      const row = body.insertRow();
      row.setAttribute('role', 'row');
      row.append(textCell('th', labels.documentation, 'row'));
      for (const item of selected) {
        const cell = item.source ? textCell('td', '') : missingCell();
        if (item.source) {
          const link = document.createElement('a');
          link.href = item.source;
          link.textContent = labels.documentation;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          cell.append(link);
        }
        row.append(cell);
      }
    }
    comparisonTarget.replaceChildren(table);
    comparisonTarget.scrollLeft = 0;
    comparisonNote.hidden = !table.querySelector('.catalog-missing');
  }

  function render() {
    const state = readState(new URLSearchParams(window.location.search));
    renderFilters(state);
    renderSelection(state.selected);
  }

  for (const button of filterButtons) button.addEventListener('click', () => toggleFilter(button.dataset.filter));
  for (const item of items) {
    item.button.addEventListener('click', () => {
      if (item.button.getAttribute('aria-disabled') !== 'true') toggleComparison(item.id);
    });
    item.button.hidden = false;
  }
  openFilters?.addEventListener('click', () => filterDialog.showModal());
  filterDialog?.addEventListener('close', () => openFilters.focus({ preventScroll: true }));
  catalog.querySelector('[data-reset-filters]')?.addEventListener('click', () => changeUrl(deleteFilters));
  reset.addEventListener('click', () => {
    changeUrl(deleteFilters);
    search.focus();
  });
  search.addEventListener('input', () => changeUrl(params => {
    if (search.value) params.set('search', search.value);
    else params.delete('search');
  }, true));
  catalog.querySelector('[data-clear-comparison]').addEventListener('click', () => {
    changeUrl(params => params.delete('compare'));
    search.focus();
  });
  compare.addEventListener('click', () => {
    renderComparison(readState(new URLSearchParams(window.location.search)).selected);
    compareDialog.showModal();
  });
  compareDialog.addEventListener('close', () => {
    (compare.disabled ? search : compare).focus({ preventScroll: true });
  });
  for (const dialog of catalog.querySelectorAll('dialog')) {
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
  }
  window.addEventListener('popstate', render);
  controls.hidden = false;
  render();
})();
