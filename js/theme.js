const themeButton = document.querySelector('.theme-toggle');
const root = document.documentElement;
const themeKey = 'portfolio-theme';
const systemTheme = matchMedia('(prefers-color-scheme: dark)');

function savedTheme() {
  try {
    const value = localStorage.getItem(themeKey);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

let preference = savedTheme();

function applyTheme() {
  const theme = preference ?? (systemTheme.matches ? 'dark' : 'light');
  const next = theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#0b0a0f' : '#f8f6fc';
  themeButton.setAttribute('aria-label', `Switch to ${next} mode`);
  themeButton.querySelector('.theme-icon').textContent = next === 'light' ? '☀︎' : '☾';
  themeButton.querySelector('.theme-label').textContent = next === 'light' ? 'Light' : 'Dark';
  themeButton.hidden = false;
}

themeButton.addEventListener('click', () => {
  preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem(themeKey, preference);
  } catch {
    // The current page can still use the chosen theme.
  }
  applyTheme();
});

systemTheme.addEventListener('change', () => {
  if (!preference) applyTheme();
});

window.addEventListener('storage', event => {
  if (event.key === themeKey || event.key === null) {
    preference = savedTheme();
    applyTheme();
  }
});

applyTheme();
