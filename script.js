(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('themeToggle');
  const isDark = () => root.dataset.theme
    ? root.dataset.theme === 'dark'
    : window.matchMedia('(prefers-color-scheme: dark)').matches;
  const label = () => toggle.setAttribute('aria-label', isDark() ? 'Switch to light theme' : 'Switch to dark theme');
  label();
  toggle.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    label();
  });

  const copy = document.getElementById('copyEmail');
  const status = document.getElementById('copyStatus');
  copy.addEventListener('click', async () => {
    const email = copy.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      status.textContent = 'Copied. Paste it into your email app.';
    } catch (e) {
      status.textContent = 'Couldn’t copy automatically. The address is ' + email + '.';
    }
  });
})();
