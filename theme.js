const appearance = window.matchMedia('(prefers-color-scheme: dark)');
function savedTheme() {
  try { return localStorage.getItem('portfolio-theme'); } catch { return null; }
}
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const logo = document.querySelector('nav .logo');
  if (logo) logo.src = theme === 'light' ? 'assets/images/logo-light.webp' : 'assets/images/logo.png';
  const button = document.querySelector('.theme-toggle');
  if (button) {
    const light = theme === 'light';
    button.textContent = light ? '☾' : '☀';
    button.title = button.ariaLabel = light ? 'Switch to dark mode' : 'Switch to light mode';
  }
}
function syncTheme() {
  applyTheme(savedTheme() || (appearance.matches ? 'dark' : 'light'));
}
syncTheme();
appearance.addEventListener('change', syncTheme);
document.addEventListener('click', event => {
  if (!event.target.closest('.theme-toggle')) return;
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('portfolio-theme', theme); } catch {}
  applyTheme(theme);
});
