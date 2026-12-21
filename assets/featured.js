/* LinkedIn posts (linkedin.html) and presentations (presentations.html).
   Reads data/linkedin.json and data/presentations.json. Those files may contain
   // comments and trailing commas. Entries with "placeholder": true are skipped. */
(function () {
  'use strict';
  var base = document.documentElement.getAttribute('data-root') || '';

  function stripJsonc(s) {
    var out = '', i = 0, inStr = false;
    s = s.replace(/^\uFEFF/, '');
    while (i < s.length) {
      var c = s[i], n = s[i + 1];
      if (inStr) {
        out += c;
        if (c === '\\') { out += n || ''; i += 2; continue; }
        if (c === '"') inStr = false;
        i++; continue;
      }
      if (c === '"') { inStr = true; out += c; i++; continue; }
      if (c === '/' && n === '/') { while (i < s.length && s[i] !== '\n') i++; continue; }
      if (c === '/' && n === '*') { i += 2; while (i < s.length && !(s[i] === '*' && s[i + 1] === '/')) i++; i += 2; continue; }
      out += c; i++;
    }
    // trailing commas
    var res = '', str = false;
    for (var j = 0; j < out.length; j++) {
      var ch = out[j];
      if (str) { res += ch; if (ch === '\\') { res += out[++j] || ''; } else if (ch === '"') str = false; continue; }
      if (ch === '"') { str = true; res += ch; continue; }
      if (ch === ',') {
        var k = j + 1; while (k < out.length && /\s/.test(out[k])) k++;
        if (out[k] === ']' || out[k] === '}') continue;
      }
      res += ch;
    }
    return res;
  }

  function load(url) {
    return fetch(base + url, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { var v = JSON.parse(stripJsonc(t)); return Array.isArray(v) ? v : (v && Array.isArray(v.items) ? v.items : []); });
  }
  function live(list) {
    return list.filter(function (e) { return e && typeof e === 'object' && e.placeholder !== true; });
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function link(href, text, external) {
    var a = el('a', 'arrow-link', text);
    a.href = href;
    if (external) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }

  /* ---------- LinkedIn ---------- */
  var liBox = document.getElementById('linkedin-posts');
  if (liBox) {
    var liEmpty = document.getElementById('linkedin-empty'), liFollow = document.getElementById('linkedin-follow');
    var embedRe = /^https:\/\/(www\.)?linkedin\.com\/embed\/feed\/update\/urn:li:(share|activity|ugcPost):\d+\/?(\?.*)?$/;
    load(liBox.getAttribute('data-src')).then(function (list) {
      var posts = live(list).map(function (p) {
        var u = String(p.embed || p.url || '').trim();
        var m = u.match(/src=["']([^"']+)["']/); if (m) u = m[1];           // a pasted <iframe> code
        var a = u.match(/urn:li:(share|activity|ugcPost):(\d+)/);          // a post URL containing the urn
        if (a && !/\/embed\//.test(u)) u = 'https://www.linkedin.com/embed/feed/update/urn:li:' + a[1] + ':' + a[2];
        return { url: u, caption: p.caption };
      }).filter(function (p) { return embedRe.test(p.url); });
      posts.forEach(function (p) {
        var card = el('article', 'feat-card li-post');
        var f = document.createElement('iframe');
        f.src = p.url; f.loading = 'lazy'; f.title = p.caption ? String(p.caption) : 'LinkedIn post';
        f.setAttribute('allowfullscreen', ''); f.setAttribute('frameborder', '0');
        card.appendChild(f);
        if (p.caption) card.appendChild(el('p', 'feat-card__cap', String(p.caption)));
        liBox.appendChild(card);
      });
      if (posts.length) { if (liFollow) liFollow.hidden = false; }
      else if (liEmpty) liEmpty.hidden = false;
    }).catch(function () { if (liEmpty) liEmpty.hidden = false; });
  }

  /* ---------- Presentations (Google Drive) ---------- */
  var prBox = document.getElementById('presentations');
  if (prBox) {
    var prEmpty = document.getElementById('presentations-empty');
    function driveInfo(entry) {
      var raw = String(entry.drive || entry.drive_link || entry.url || '').trim();
      if (!raw) return null;
      var id = null, slides = false;
      if (/^[\w-]{15,}$/.test(raw)) { id = raw; slides = String(entry.type || '').toLowerCase() === 'slides'; }
      else {
        var m = raw.match(/docs\.google\.com\/presentation\/(?:u\/\d+\/)?d\/(?:e\/)?([\w-]+)/);
        if (m) { id = m[1]; slides = !/\/d\/e\//.test(raw); if (/\/d\/e\//.test(raw)) return { embed: 'https://docs.google.com/presentation/d/e/' + id + '/embed', open: raw, kind: 'slides' }; }
        else {
          m = raw.match(/drive\.google\.com\/(?:file\/(?:u\/\d+\/)?d\/|open\?(?:[^#]*&)?id=|uc\?(?:[^#]*&)?id=)([\w-]+)/) || raw.match(/[?&]id=([\w-]+)/);
          if (m) { id = m[1]; slides = String(entry.type || '').toLowerCase() === 'slides'; }
        }
      }
      if (!id || /PLACEHOLDER/i.test(id)) return null;
      return slides
        ? { embed: 'https://docs.google.com/presentation/d/' + id + '/embed?start=false&loop=false', open: 'https://docs.google.com/presentation/d/' + id + '/edit', kind: 'slides' }
        : { embed: 'https://drive.google.com/file/d/' + id + '/preview', open: 'https://drive.google.com/file/d/' + id + '/view', kind: 'file' };
    }
    load(prBox.getAttribute('data-src')).then(function (list) {
      var items = live(list);
      var shown = 0;
      items.forEach(function (p) {
        var info = driveInfo(p);
        var pdf = !info && p.pdf ? base + String(p.pdf).replace(/^\//, '') : null;   // optional fallback: a PDF in the repo
        if (!info && !pdf) return;
        var card = el('article', 'feat-card pres-card');
        var view = el('div', 'pres-card__view');
        var f = document.createElement('iframe');
        f.src = info ? info.embed : pdf; f.loading = 'lazy';
        f.title = (p.title ? String(p.title) : 'Presentation');
        f.setAttribute('allowfullscreen', '');
        view.appendChild(f); card.appendChild(view);
        var body = el('div', 'pres-card__body');
        var meta = [p.event, p.date].filter(Boolean).join('  ·  ');
        if (meta) body.appendChild(el('p', 'pres-card__meta', meta));
        if (p.title) body.appendChild(el('h3', '', String(p.title)));
        if (p.description) body.appendChild(el('p', '', String(p.description)));
        var links = el('div', 'pres-card__links');
        if (info) links.appendChild(link(info.open, 'Open in Drive', true));
        else links.appendChild(link(pdf, 'Open PDF', true));
        body.appendChild(links); card.appendChild(body);
        prBox.appendChild(card); shown++;
      });
      if (!shown && prEmpty) prEmpty.hidden = false;
    }).catch(function () { if (prEmpty) prEmpty.hidden = false; });
  }
})();
