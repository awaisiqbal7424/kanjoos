/* Runs before anything is drawn, so the first colour on the screen is already the right one. */
(function () {
  var t = ''; try { t = (JSON.parse(localStorage.getItem('kanjoos')) || {}).theme || ''; } catch (e) { }
  var dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.toggle('dark', dark); var m = document.querySelector('meta[name=theme-color]'); if (m && dark) m.content = '#121317';
})();
