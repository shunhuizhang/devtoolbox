(function () {
  'use strict';
  var pref = 'system';
  try {
    var raw = localStorage.getItem('dtb:theme');
    if (raw) pref = JSON.parse(raw);
  } catch (e) { /* localStorage 不可用时按系统主题 */ }
  var dark = pref === 'dark' || (pref !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#000000' : '#FFFFFF');
})();
