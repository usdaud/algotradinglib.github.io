const submission = document.getElementById('catalog-submission');
const category = submission.elements.category;
const preferredCategory = new URLSearchParams(window.location.search).get('category');

if (preferredCategory && Array.from(category.options).some(option => option.value === preferredCategory)) {
  category.value = preferredCategory;
}

const manualDraft = document.getElementById('manual-draft');
const draftText = document.getElementById('submission-draft');

// Keep encoded draft URLs below the lengths that commonly fail in browsers and proxies.
const maxDraftUrlLength = 6000;

submission.addEventListener('input', event => {
  event.target.setCustomValidity('');
  manualDraft.hidden = true;
});

submission.addEventListener('submit', event => {
  event.preventDefault();

  for (const field of submission.querySelectorAll('input[type="text"], input[type="url"], textarea')) {
    const value = field.value.trim();
    if (!value) {
      field.setCustomValidity(submission.dataset.textRequired);
    } else if (field.type === 'url') {
      const valid = /^https?:\/\//i.test(value) && URL.canParse(value);
      const url = valid ? new URL(value) : null;
      if (!url?.hostname || url.username || url.password) {
        field.setCustomValidity(submission.dataset.urlRequired);
      }
    }
  }
  if (!submission.reportValidity()) return;

  const values = new FormData(submission);
  const getValue = key => values.get(key).trim();
  const telegram = new URL(submission.action);
  const relationship = getValue('relationship') === 'team' ? 'Product team' : 'Community recommendation';
  const body = [
    'Catalog submission',
    '',
    'Product — ' + getValue('product'),
    'Website — ' + getValue('website'),
    'Catalog section — ' + getValue('category'),
    'Publisher or maintainer — ' + getValue('publisher'),
    'Publisher reference — ' + getValue('publisher-url'),
    'Documentation, demo or trial — ' + getValue('review-url'),
    'Submitted by — ' + relationship,
    'Listing condition — I will display an AlgoTradingLib banner on my website.',
    '',
    'What the product does',
    getValue('purpose')
  ].join('\n');

  telegram.search = '?text=' + encodeURIComponent(body);

  if (telegram.href.length <= maxDraftUrlLength) {
    window.location.assign(telegram.href);
    return;
  }

  draftText.value = body;
  manualDraft.hidden = false;
  draftText.focus();
  draftText.select();
});

submission.hidden = false;
document.querySelector('[data-submission-fallback]').hidden = true;
