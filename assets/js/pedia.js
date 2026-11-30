const articleSearch = document.getElementById('pedia-filter');
const articleList = document.getElementById('pedia-list');
const noArticles = document.getElementById('pedia-empty');
const indexResults = document.getElementById('pedia-results');
const letterGrid = document.getElementById('pedia-letter-grid');
const maxResults = 50;
let indexRequest;

function loadArticleIndex() {
  if (!indexRequest) {
    indexRequest = fetch(indexResults.dataset.index)
      .then(response => {
        if (!response.ok) throw new Error('Could not load the article index');
        return response.json();
      })
      .catch(error => {
        indexRequest = null;
        throw error;
      });
  }
  return indexRequest;
}

function currentQuery() {
  return articleSearch.value.trim().toLowerCase();
}

async function searchArticleIndex() {
  const query = currentQuery();
  letterGrid.hidden = Boolean(query);
  indexResults.hidden = !query;
  if (!query) return;

  noArticles.hidden = true;
  articleList.replaceChildren();

  try {
    const articles = await loadArticleIndex();
    if (currentQuery() !== query) return;

    const matches = articles.filter(article => article.title.toLowerCase().includes(query)).slice(0, maxResults);
    const results = matches.map(article => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = indexResults.dataset.baseurl + article.url;
      link.textContent = article.title;
      item.append(link);
      return item;
    });
    articleList.replaceChildren(...results);
    noArticles.textContent = noArticles.dataset.empty;
    noArticles.hidden = matches.length > 0;
  } catch {
    if (currentQuery() !== query) return;
    noArticles.textContent = indexResults.dataset.searchError;
    noArticles.hidden = false;
    letterGrid.hidden = false;
  }
}

function filterLetterArticles() {
  const query = currentQuery();
  const entries = Array.from(articleList.children);
  for (const entry of entries) {
    entry.hidden = !entry.textContent.toLowerCase().includes(query);
  }
  noArticles.hidden = entries.some(entry => !entry.hidden);
}

if (indexResults) {
  articleSearch.value = new URLSearchParams(window.location.search).get('q') || '';
  articleSearch.addEventListener('input', searchArticleIndex);
  searchArticleIndex();
} else {
  articleSearch.addEventListener('input', filterLetterArticles);
}
