const themeToggle = document.querySelector('.theme-toggle');
const root = document.documentElement;
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

function updateThemeButton() {
  const dark = (root.dataset.theme || (systemTheme.matches ? 'dark' : 'light')) === 'dark';
  themeToggle.setAttribute('aria-pressed', String(dark));
}

updateThemeButton();
themeToggle.hidden = false;
themeToggle.addEventListener('click', () => {
  const nextTheme = themeToggle.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
  root.dataset.theme = nextTheme;
  updateThemeButton();
  try {
    localStorage.setItem('theme', nextTheme);
  } catch {}
});
systemTheme.addEventListener('change', updateThemeButton);

const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const languageMenu = document.querySelector('.language-menu');

function setMenuOpen(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  header.classList.toggle('menu-open', open);
}

header.classList.add('menu-ready');
menuToggle.hidden = false;
menuToggle.addEventListener('click', () => setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true'));

document.addEventListener('click', event => {
  if (!languageMenu.contains(event.target)) languageMenu.open = false;
  if (!header.contains(event.target)) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (languageMenu.open) {
    languageMenu.open = false;
    languageMenu.querySelector('summary').focus();
  } else if (header.classList.contains('menu-open')) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});
