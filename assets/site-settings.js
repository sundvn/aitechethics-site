/* Site settings from data/site.json (editable in Pages CMS): site title, logos and LinkedIn profile link.
   The HTML already contains the published values, so nothing changes if the file is missing. */
(function () {
  'use strict';
  if (!window.fetch) return;
  var base = document.documentElement.getAttribute('data-root') || '';
  function url(p) { p = String(p || '').trim(); if (!p) return ''; return /^(https?:)?\/\//.test(p) ? p : base + p.replace(/^\//, ''); }
  fetch(base + 'data/site.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (s) {
      if (!s) return;
      var t = typeof s.site_title === 'string' ? s.site_title.trim() : '';
      if (t && t !== 'AI TECH ETHICS') {
        document.title = document.title.split('AI TECH ETHICS').join(t);
        document.querySelectorAll('.brand__name').forEach(function (n) { if (n.textContent.trim() === 'AI TECH ETHICS') n.textContent = t; });
        document.querySelectorAll('a.brand[aria-label="AI TECH ETHICS, home"]').forEach(function (a) { a.setAttribute('aria-label', t + ', home'); });
      }
      var light = url(s.logo_light), dark = url(s.logo_dark);
      if (light) document.querySelectorAll('.brand__logo-img--light').forEach(function (i) { i.src = light; });
      if (dark) document.querySelectorAll('.brand__logo-img--dark').forEach(function (i) { i.src = dark; });
      var li = typeof s.linkedin_profile === 'string' ? s.linkedin_profile.trim() : '';
      if (/^https:\/\/(www\.)?linkedin\.com\//.test(li)) {
        document.querySelectorAll('#linkedin-empty a[href*="linkedin.com"], #linkedin-follow a[href*="linkedin.com"]').forEach(function (a) { a.href = li; });
      }
    })
    .catch(function () {});
})();
