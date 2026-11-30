const submission = document.getElementById('catalog-submission');
const category = submission.elements.category;
const preferredCategory = new URLSearchParams(window.location.search).get('category');

if (preferredCategory && Array.from(category.options).some(option => option.value === preferredCategory)) {
  category.value = preferredCategory;
}

const manualDraft = document.getElementById('manual-draft');
const draftText = document.getElementById('issue-draft');

// Keep encoded draft URLs below the lengths that commonly fail in browsers and proxies.
const maxDraftUrlLength = 6000;

submission.addEventListener('input', event => {
  event.target.setCustomValidity('');
  manualDraft.hidden = true;
});

submission.addEventListener('submit', event => {
  event.preventDefault();

  for (const field of submission.querySelectorAll('input, textarea')) {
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
  const issue = new URL(submission.action);
  const title = 'Catalog submission: ' + getValue('product');
  const relationship = getValue('relationship') === 'team' ? 'Product team' : 'Community recommendation';
  const body = [
    '## Product',
    '- Name: ' + getValue('product'),
    '- Website: ' + getValue('website'),
    '- Catalog section: ' + getValue('category'),
    '- Publisher or maintainer: ' + getValue('publisher'),
    '- Publisher reference: ' + getValue('publisher-url'),
    '- Documentation, demo or trial: ' + getValue('review-url'),
    '- Submitted by: ' + relationship,
    '',
    '## What the product does',
    getValue('purpose')
  ].join('\n');

  issue.searchParams.set('title', title);
  issue.searchParams.set('body', body);

  if (issue.href.length <= maxDraftUrlLength) {
    window.location.assign(issue.href);
    return;
  }

  issue.searchParams.delete('body');
  manualDraft.querySelector('[data-open-issue]').href = issue.href;
  draftText.value = body;
  manualDraft.hidden = false;
  draftText.focus();
  draftText.select();
});

submission.hidden = false;
document.querySelector('[data-submission-fallback]').hidden = true;
