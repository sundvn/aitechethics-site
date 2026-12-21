/* Content page (content.html): presentations, documents, memes, cartoons, videos.
   Reads data/content-items.json. Entries with "placeholder": true are skipped.
   Item fields: type, title, event, date, description, drive (Google Drive link or ID),
   image (uploaded image path), video (YouTube link, optional), slides (true for a native
   Google Slides deck given as a bare ID), pdf (fallback: a PDF in the repo). */
(function () {
  'use strict';
  var box = document.getElementById('content-items');
  if (!box) return;
  var base = document.documentElement.getAttribute('data-root') || '';
  var empty = document.getElementById('content-empty');
  var none = document.getElementById('content-none');
  var chips = document.getElementById('content-filters');
  var lightbox = document.getElementById('lightbox');

  var KNOWN = ['presentation', 'meme', 'cartoon', 'document', 'video'];
  var LABELS = { presentation: 'Presentations', meme: 'Memes', cartoon: 'Cartoons', document: 'Documents', video: 'Videos' };
  var SINGULAR = { presentation: 'Presentation', meme: 'Meme', cartoon: 'Cartoon', document: 'Document', video: 'Video' };

  function stripJsonc(s) {
    var out = '', i = 0, inStr = false;
    s = s.replace(/^\uFEFF/, '');
    while (i < s.length) {
      var c = s[i], n = s[i + 1];
      if (inStr) { out += c; if (c === '\\') { out += n || ''; i += 2; continue; } if (c === '"') inStr = false; i++; continue; }
      if (c === '"') { inStr = true; out += c; i++; continue; }
      if (c === '/' && n === '/') { while (i < s.length && s[i] !== '\n') i++; continue; }
      if (c === '/' && n === '*') { i += 2; while (i < s.length && !(s[i] === '*' && s[i + 1] === '/')) i++; i += 2; continue; }
      out += c; i++;
    }
    var res = '', str = false;
    for (var j = 0; j < out.length; j++) {
      var ch = out[j];
      if (str) { res += ch; if (ch === '\\') { res += out[++j] || ''; } else if (ch === '"') str = false; continue; }
      if (ch === '"') { str = true; res += ch; continue; }
      if (ch === ',') { var k = j + 1; while (k < out.length && /\s/.test(out[k])) k++; if (out[k] === ']' || out[k] === '}') continue; }
      res += ch;
    }
    return res;
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function extLink(href, text) { var a = el('a', 'arrow-link', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function localPath(p) { p = String(p || '').trim(); if (!p) return ''; return /^(https?:)?\/\//.test(p) ? p : base + p.replace(/^\//, ''); }

  /* Google Drive / Docs links */
  function parseDrive(raw, slidesHint) {
    raw = String(raw || '').trim();
    if (!raw || /PLACEHOLDER/i.test(raw)) return null;
    var id = null, slides = false;
    if (/^[\w-]{15,}$/.test(raw)) { id = raw; slides = !!slidesHint; }
    else {
      var m = raw.match(/docs\.google\.com\/presentation\/(?:u\/\d+\/)?d\/(e\/)?([\w-]+)/);
      if (m) {
        if (m[1]) return { id: m[2], slides: true, published: true, embed: 'https://docs.google.com/presentation/d/e/' + m[2] + '/embed', open: raw };
        id = m[2]; slides = true;
      } else {
        m = raw.match(/drive\.google\.com\/(?:file\/(?:u\/\d+\/)?d\/|open\?(?:[^#]*&)?id=|uc\?(?:[^#]*&)?id=|thumbnail\?(?:[^#]*&)?id=)([\w-]+)/) ||
            raw.match(/docs\.google\.com\/(?:document|spreadsheets)\/(?:u\/\d+\/)?d\/([\w-]+)/) ||
            raw.match(/[?&]id=([\w-]+)/);
        if (m) { id = m[1]; slides = !!slidesHint; }
      }
    }
    if (!id) return null;
    return slides
      ? { id: id, slides: true, embed: 'https://docs.google.com/presentation/d/' + id + '/embed?start=false&loop=false', open: 'https://docs.google.com/presentation/d/' + id + '/edit' }
      : { id: id, slides: false, embed: 'https://drive.google.com/file/d/' + id + '/preview', open: 'https://drive.google.com/file/d/' + id + '/view' };
  }
  function youTubeId(u) {
    var m = String(u || '').match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/);
    return m ? m[1] : null;
  }

  var MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  function dateValue(d) {
    d = String(d || '').trim();
    if (!d) return null;
    var m;
    if ((m = d.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/))) return Date.UTC(+m[1], +m[2] - 1, +(m[3] || 1));
    if ((m = d.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/))) return Date.UTC(+m[3], +m[2] - 1, +m[1]);
    var y = d.match(/\b(19|20)\d{2}\b/);
    if (!y) return null;
    var mon = d.toLowerCase().match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/);
    var day = mon ? d.replace(y[0], '').match(/\b(\d{1,2})\b/) : null;
    var dd = day && +day[1] >= 1 && +day[1] <= 31 ? +day[1] : 1;
    return Date.UTC(+y[0], mon ? MONTHS[mon[1]] : 0, dd);
  }

  function normType(t) {
    t = String(t || '').trim().toLowerCase();
    if (!t) return 'presentation';
    if (KNOWN.indexOf(t) >= 0) return t;
    var sing = t.replace(/s$/, '');
    return KNOWN.indexOf(sing) >= 0 ? sing : t;
  }
  function plural(t) { return LABELS[t] || (t.charAt(0).toUpperCase() + t.slice(1) + (/(s|x|ch|sh)$/.test(t) ? 'es' : 's')); }
  function singular(t) { return SINGULAR[t] || (t.charAt(0).toUpperCase() + t.slice(1)); }

  /* ---------- cards ---------- */
  function meta(item, type) {
    var parts = [singular(type)];
    if (item.event) parts.push(String(item.event));
    if (item.date) parts.push(String(item.date));
    return parts.join('  ·  ');
  }
  function body(item, type, links) {
    var b = el('div', 'pres-card__body');
    b.appendChild(el('p', 'pres-card__meta', meta(item, type)));
    if (item.title) b.appendChild(el('h3', '', String(item.title)));
    if (item.description) b.appendChild(el('p', '', String(item.description)));
    if (links.length) { var l = el('div', 'pres-card__links'); links.forEach(function (a) { l.appendChild(a); }); b.appendChild(l); }
    return b;
  }
  function frame(src, title) {
    var view = el('div', 'pres-card__view');
    var f = document.createElement('iframe');
    f.src = src; f.loading = 'lazy'; f.title = title || 'Embedded file'; f.setAttribute('allowfullscreen', '');
    f.setAttribute('allow', 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen');
    view.appendChild(f);
    return view;
  }

  function imageCard(item, type) {
    var drive = parseDrive(item.drive, false);
    var uploaded = localPath(item.image);
    var sources = [];
    if (uploaded) sources.push(uploaded);
    if (drive && !drive.slides) {
      sources.push('https://drive.google.com/thumbnail?id=' + drive.id + '&sz=w1600');
      sources.push('https://lh3.googleusercontent.com/d/' + drive.id + '=w1600');
    } else if (drive && drive.slides) {
      sources.push('https://drive.google.com/thumbnail?id=' + drive.id + '&sz=w1600');
    }
    if (!sources.length) return null;
    var card = el('article', 'feat-card content-card content-card--image');
    var btn = el('button', 'content-card__img');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'View larger: ' + (item.title || singular(type)));
    var img = document.createElement('img');
    img.loading = 'lazy'; img.decoding = 'async';
    img.alt = item.title ? String(item.title) : singular(type);
    var idx = 0;
    img.src = sources[0];
    img.addEventListener('error', function () {
      idx++;
      if (idx < sources.length) { img.src = sources[idx]; return; }
      // Nothing loaded: show the Drive preview instead, with the link below.
      if (drive) {
        var v = frame(drive.embed, img.alt);
        btn.replaceWith(v);
      } else {
        btn.classList.add('is-broken');
        btn.disabled = true;
      }
    });
    btn.appendChild(img);
    btn.addEventListener('click', function () { openLightbox(img.currentSrc || img.src, item, drive); });
    card.appendChild(btn);
    var links = [];
    if (drive) links.push(extLink(drive.open, 'Open in Drive'));
    else if (uploaded) links.push(extLink(uploaded, 'Open image'));
    card.appendChild(body(item, type, links));
    return card;
  }

  function embedCard(item, type) {
    var drive = parseDrive(item.drive, String(item.slides) === 'true' || String(item.type_detail || '').toLowerCase() === 'slides');
    var pdf = !drive && item.pdf ? localPath(item.pdf) : null;
    if (!drive && !pdf) return null;
    var card = el('article', 'feat-card content-card content-card--embed');
    card.appendChild(frame(drive ? drive.embed : pdf, item.title));
    card.appendChild(body(item, type, [drive ? extLink(drive.open, 'Open in Drive') : extLink(pdf, 'Open PDF')]));
    return card;
  }

  function videoCard(item, type) {
    var yt = youTubeId(item.video) || youTubeId(item.drive) || youTubeId(item.url);
    var card = el('article', 'feat-card content-card content-card--embed content-card--video');
    var links = [];
    if (yt) {
      card.appendChild(frame('https://www.youtube-nocookie.com/embed/' + yt, item.title));
      links.push(extLink('https://www.youtube.com/watch?v=' + yt, 'Watch on YouTube'));
    } else {
      var drive = parseDrive(item.drive || item.video, false);
      if (!drive) return null;
      card.appendChild(frame(drive.embed, item.title));
      links.push(extLink(drive.open, 'Open in Drive'));
    }
    card.appendChild(body(item, type, links));
    return card;
  }

  /* ---------- lightbox ---------- */
  var lastFocus = null;
  function openLightbox(src, item, drive) {
    if (!lightbox || typeof lightbox.showModal !== 'function') { window.open(drive ? drive.open : src, '_blank', 'noopener'); return; }
    var img = lightbox.querySelector('img'), cap = lightbox.querySelector('figcaption');
    img.src = src; img.alt = item.title ? String(item.title) : '';
    cap.textContent = [item.title, item.date].filter(Boolean).join('  ·  ');
    lastFocus = document.activeElement;
    lightbox.showModal();
  }
  if (lightbox) {
    lightbox.querySelector('.lightbox__close').addEventListener('click', function () { lightbox.close(); });
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) lightbox.close(); });
    lightbox.addEventListener('close', function () { if (lastFocus && lastFocus.focus) lastFocus.focus(); });
  }

  /* ---------- filters ---------- */
  function buildChips(types, apply) {
    if (!chips || types.length < 2) { if (chips) chips.hidden = true; return; }
    chips.textContent = '';
    ['all'].concat(types).forEach(function (t) {
      var b = el('button', 'chip', t === 'all' ? 'All' : plural(t));
      b.type = 'button'; b.dataset.type = t;
      b.setAttribute('aria-pressed', t === 'all' ? 'true' : 'false');
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(chips.children, function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
        apply(t);
      });
      chips.appendChild(b);
    });
    chips.hidden = false;
  }

  fetch(base + box.getAttribute('data-src'), { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (t) { var v = JSON.parse(stripJsonc(t)); return Array.isArray(v) ? v : (v && Array.isArray(v.items) ? v.items : []); })
    .then(function (list) {
      var items = list.filter(function (e) { return e && typeof e === 'object' && e.placeholder !== true; })
        .map(function (e, i) { return { e: e, i: i, t: normType(e.type), d: dateValue(e.date) }; });
      // Newest first; items without a readable date keep their file order after the dated ones.
      items.sort(function (a, b) {
        if (a.d != null && b.d != null && a.d !== b.d) return b.d - a.d;
        if (a.d != null && b.d == null) return -1;
        if (a.d == null && b.d != null) return 1;
        return a.i - b.i;
      });
      var cards = [];
      items.forEach(function (x) {
        var isImageType = x.t === 'meme' || x.t === 'cartoon';
        var card = x.t === 'video' ? videoCard(x.e, x.t) : isImageType ? imageCard(x.e, x.t) : embedCard(x.e, x.t);
        // Unknown types: image if an image is given, otherwise an embed.
        if (!card && KNOWN.indexOf(x.t) < 0) card = x.e.image ? imageCard(x.e, x.t) : (embedCard(x.e, x.t) || imageCard(x.e, x.t));
        if (!card) return;
        card.dataset.type = x.t;
        box.appendChild(card);
        cards.push(card);
      });
      if (!cards.length) { if (empty) empty.hidden = false; return; }
      var present = [];
      KNOWN.forEach(function (k) { if (cards.some(function (c) { return c.dataset.type === k; })) present.push(k); });
      cards.forEach(function (c) { if (present.indexOf(c.dataset.type) < 0) present.push(c.dataset.type); });
      buildChips(present, function (t) {
        var shown = 0;
        cards.forEach(function (c) { var on = t === 'all' || c.dataset.type === t; c.hidden = !on; if (on) shown++; });
        if (none) none.hidden = shown > 0;
      });
    })
    .catch(function () { if (empty) empty.hidden = false; });
})();
