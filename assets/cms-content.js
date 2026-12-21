/* Editable text for Pages CMS.
   Each page's text blocks carry data-edit="<id>". The matching data/content/<page>.json
   holds the same blocks. The HTML stays the source for visitors without JavaScript;
   when a block in the JSON differs from the HTML, the JSON version is shown.
   Edit the JSON files in Pages CMS, not the ids. */
(function () {
  'use strict';
  var page = document.documentElement.getAttribute('data-content-page');
  if (!page || !window.fetch || !document.querySelector('[data-edit]')) return;
  var base = document.documentElement.getAttribute('data-root') || '';
  var tpl = document.createElement('template');
  function norm(html) { tpl.innerHTML = html; var s = tpl.innerHTML; tpl.innerHTML = ''; return s.trim(); }
  fetch(base + 'data/content/' + page + '.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (items) {
      if (!Array.isArray(items)) return;
      items.forEach(function (it) {
        if (!it || typeof it.id !== 'string' || typeof it.html !== 'string') return;
        var el = document.querySelector('[data-edit="' + it.id.replace(/"/g, '') + '"]');
        if (!el) return;
        if (norm(it.html) !== norm(el.innerHTML)) el.innerHTML = it.html;
      });
    })
    .catch(function () { /* keep the HTML as published */ });
})();
