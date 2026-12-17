const tools = document.querySelector('.catalog-tools');
const themeButton = document.querySelector('#theme-switch');
function applyTheme(dark) {
  document.body.classList.toggle('catalog-dark', dark);
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.textContent = dark ? 'Светлая тема' : 'Тёмная тема';
}

themeButton.addEventListener('click', () => {
  const dark = !document.body.classList.contains('catalog-dark');
  applyTheme(dark);
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* The catalog works without storage. */ }
});
try { applyTheme(localStorage.getItem('theme') === 'dark'); } catch { applyTheme(false); }
tools.hidden = false;
