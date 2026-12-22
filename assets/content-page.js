
/* Move the disclaimer text out of its <template> so Pages CMS edits (data-edit) can reach it. */
(function () {
  var t = document.getElementById('content-disclaimer-tpl'), d = document.getElementById('content-disclaimer');
  if (t && d) d.appendChild(t.content.cloneNode(true));
})();
/* Content page (content.html): separate coverflow-style 3D carousels, one per section:
   Images, Videos, Presentations (decks and documents), Podcasts, LinkedIn posts.
   Reads data/content-items.json and data/linkedin.json. Entries with "placeholder": true are skipped.
   Item fields: type (image | meme | cartoon | video | presentation | document | podcast),
   title, event, date, description, drive (Google Drive link or ID), link (podcast / video URL),
   type framework goes in the Frameworks carousel (right after Presentations) and behaves like an image.
   type lecture goes in the Lectures carousel (right after Frameworks): link = lecture page URL,
   type tamil goes in the AI Ethics in Tamil carousel (right after Cartoons): a Drive PDF or file shown like a document.
   video (optional) = YouTube link of the lecture video, image (optional) = card picture URL.
   image (uploaded cover or image, optional), tag (optional label such as Meme or Cartoon),
   slides (true for a native Google Slides deck given as a bare ID), pdf (fallback PDF in the repo).
   LinkedIn entries: embed, caption, image (optional thumbnail). */
(function () {
  'use strict';
  var host = document.getElementById('content-sections');
  if (!host) return;
  var base = document.documentElement.getAttribute('data-root') || '';
  var empty = document.getElementById('content-empty');
  var jump = document.getElementById('content-jump');
  var lightbox = document.getElementById('lightbox');
  var viewer = document.getElementById('viewer');
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var carousels = [];

  var SECTIONS = [
    { id: 'memes', title: 'Memes', labelId: 'content-memes' },
    { id: 'cartoons', title: 'Cartoons (hand-drawn)', labelId: 'content-cartoons' },
    { id: 'tamil', title: 'AI Ethics in Tamil', labelId: 'content-tamil' },
    { id: 'videos', title: 'Videos', labelId: 'content-videos' },
    { id: 'presentations', title: 'Presentations', labelId: 'content-presentations' },
    { id: 'frameworks', title: 'Frameworks', labelId: 'content-frameworks' },
    { id: 'lectures', title: 'Lectures', labelId: 'content-lectures' },
    { id: 'podcasts', title: 'Podcasts', labelId: 'content-podcasts' },
    { id: 'linkedin', title: 'Social media round up', labelId: 'content-linkedin' },
    { id: 'images', title: 'Images', labelId: 'content-images' }
  ];
  var SINGULAR = { image: 'Image', meme: 'Meme', cartoon: 'Cartoon', video: 'Video', presentation: 'Presentation', document: 'Document', podcast: 'Podcast', framework: 'Framework', lecture: 'Lecture', tamil: 'AI Ethics in Tamil', linkedin: 'LinkedIn post' };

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
  function loadList(url) {
    return fetch(base + url, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { var v = JSON.parse(stripJsonc(t)); return Array.isArray(v) ? v : (v && Array.isArray(v.items) ? v.items : []); })
      .catch(function () { return []; });
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function localPath(p) { p = String(p || '').trim(); if (!p || /PLACEHOLDER/i.test(p)) return ''; return /^(https?:)?\/\//.test(p) ? p : base + p.replace(/^\//, ''); }

  /* Google Drive / Docs links */
  function parseDrive(raw, slidesHint) {
    raw = String(raw || '').trim();
    if (!raw || /PLACEHOLDER/i.test(raw) || !/drive\.google\.com|docs\.google\.com|^[\w-]{15,}$/.test(raw)) return null;
    var id = null, slides = false;
    if (/^[\w-]{15,}$/.test(raw)) { id = raw; slides = !!slidesHint; }
    else {
      var m = raw.match(/docs\.google\.com\/presentation\/(?:u\/\d+\/)?d\/(e\/)?([\w-]+)/);
      if (m) {
        if (m[1]) return { id: m[2], slides: true, embed: 'https://docs.google.com/presentation/d/e/' + m[2] + '/embed', open: raw };
        id = m[2];
        /* PowerPoint/other files opened in Slides share links carry rtpof=true: treat them as Drive files (preview embed). */
        slides = !/[?&]rtpof=true/i.test(raw);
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
  function driveThumbs(d) {
    var list = ['https://drive.google.com/thumbnail?id=' + d.id + '&sz=w1600'];
    if (!d.slides) list.push('https://lh3.googleusercontent.com/d/' + d.id + '=w1600');
    return list;
  }
  function youTubeId(u) {
    var m = String(u || '').match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/);
    return m ? m[1] : null;
  }
  function truthy(v) { return v === true || String(v).toLowerCase() === 'true'; }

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
    var map = { images: 'image', memes: 'meme', cartoons: 'cartoon', videos: 'video', presentations: 'presentation', frameworks: 'framework', lectures: 'lecture', lecture: 'lecture', tamil: 'tamil', documents: 'document', doc: 'document', podcasts: 'podcast', deck: 'presentation', slides: 'presentation' };
    return map[t] || t;
  }
  function sectionFor(t) {
    if (t === 'cartoon' || t === 'cartoons' || t === 'doodle' || t === 'hand-drawn') return 'cartoons';
    if (t === 'meme' || t === 'memes') return 'memes';
    if (t === 'image' || t === 'photo' || t === 'art') return 'images';
    if (t === 'video') return 'videos';
    if (t === 'podcast' || t === 'audio') return 'podcasts';
    if (t === 'framework' || t === 'frameworks') return 'frameworks';
    if (t === 'lecture' || t === 'lectures') return 'lectures';
    if (t === 'tamil') return 'tamil';
    return 'presentations';
  }
  function label(t) { return SINGULAR[t] || (t.charAt(0).toUpperCase() + t.slice(1)); }

  /* ---------- models ----------
     kind: image (lightbox) | embed (deck/document) | video | podcast | linkedin (viewer dialog) */
  function model(e, type) {
    var drive = parseDrive(e.drive, truthy(e.slides));
    /* "slides": false forces the Drive file preview, e.g. for a PPTX opened through a Slides link. */
    if (drive && drive.slides && (e.slides === false || String(e.slides).toLowerCase() === 'false') && !/\/e\//.test(drive.embed)) {
      drive = { id: drive.id, slides: false, embed: 'https://drive.google.com/file/d/' + drive.id + '/preview', open: 'https://drive.google.com/file/d/' + drive.id + '/view' };
    }
    var uploaded = localPath(e.image);
    var link = String(e.link || e.url || '').trim();
    var section = sectionFor(type);
    var m = { item: e, type: type, section: section, drive: drive, faces: [], kind: 'embed', openHref: null, openLabel: 'Open in Drive', embed: null, badge: e.tag ? String(e.tag) : label(type) };

    if (section === 'images' || section === 'memes' || section === 'cartoons' || section === 'frameworks') {
      m.kind = 'image';
      if (uploaded) m.faces.push(uploaded);
      if (drive) driveThumbs(drive).forEach(function (u) { m.faces.push(u); });
      if (!m.faces.length) return null;
      if (drive) m.openHref = drive.open; else { m.openHref = uploaded; m.openLabel = 'Open image'; }
      /* Multi-page PDF cartoon ("pages" > 1): open the Drive preview instead of the page-1 thumbnail. */
      var pages = parseInt(e.pages, 10);
      if (section === 'cartoons' && drive && !drive.slides && ((pages > 1) || truthy(e.multipage))) {
        m.kind = 'embed'; m.embed = drive.embed; m.player = 'book';
      }
      return m;
    }
    if (section === 'videos') {
      m.kind = 'video';
      var yt = youTubeId(link) || youTubeId(e.video) || youTubeId(e.drive);
      if (yt) {
        m.embed = 'https://www.youtube-nocookie.com/embed/' + yt;
        m.faces = ['https://i.ytimg.com/vi/' + yt + '/hqdefault.jpg'];
        m.openHref = 'https://www.youtube.com/watch?v=' + yt; m.openLabel = 'Watch on YouTube';
      } else if (drive) { m.embed = drive.embed; m.faces = driveThumbs(drive); m.openHref = drive.open; }
      else return null;
      if (uploaded) m.faces = [uploaded].concat(m.faces);
      return m;
    }
    if (section === 'lectures') {
      /* Lecture: plays its YouTube video in the viewer when "video" is set; otherwise opens the lecture page in a new tab. */
      var lectureUrl = link || String(e.drive || '').trim();
      if (!/^https?:\/\//i.test(lectureUrl)) lectureUrl = '';
      var ytl = youTubeId(e.video) || youTubeId(link);
      if (ytl) {
        m.kind = 'video';
        m.embed = 'https://www.youtube-nocookie.com/embed/' + ytl;
        m.faces = ['https://i.ytimg.com/vi/' + ytl + '/maxresdefault.jpg', 'https://i.ytimg.com/vi/' + ytl + '/hqdefault.jpg'];
      } else {
        m.kind = 'lecture';
      }
      if (uploaded) m.faces = [uploaded].concat(m.faces);
      if (lectureUrl && lectureUrl !== String(e.video || '').trim()) { m.openHref = lectureUrl; m.openLabel = 'Open lecture page'; }
      else if (ytl) { m.openHref = 'https://www.youtube.com/watch?v=' + ytl; m.openLabel = 'Watch on YouTube'; }
      if (!m.faces.length && !m.openHref && !m.embed) return null;
      m.textFace = true;
      return m;
    }
    if (section === 'podcasts') {
      m.kind = 'podcast';
      var src = link || String(e.drive || '').trim();
      var sp = src.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(?:embed\/)?(episode|show)\/([A-Za-z0-9]+)/);
      var ap = src.match(/^(?:https?:\/\/)?(?:embed\.)?podcasts\.apple\.com\/(.+)$/);
      var ytp = youTubeId(src);
      if (sp) {
        m.embed = 'https://open.spotify.com/embed/' + sp[1] + '/' + sp[2];
        m.openHref = 'https://open.spotify.com/' + sp[1] + '/' + sp[2]; m.openLabel = 'Open in Spotify';
        m.player = sp[1] === 'show' ? 'tall' : 'short';
      } else if (ap) {
        m.embed = 'https://embed.podcasts.apple.com/' + ap[1];
        m.openHref = 'https://podcasts.apple.com/' + ap[1]; m.openLabel = 'Open in Apple Podcasts';
        m.player = 'tall';
      } else if (ytp) {
        m.embed = 'https://www.youtube-nocookie.com/embed/' + ytp;
        m.faces = ['https://i.ytimg.com/vi/' + ytp + '/hqdefault.jpg'];
        m.openHref = 'https://www.youtube.com/watch?v=' + ytp; m.openLabel = 'Watch on YouTube';
      } else if (drive) {
        m.embed = drive.embed; m.openHref = drive.open; m.player = 'short';
      } else return null;
      if (uploaded) m.faces = [uploaded].concat(m.faces);
      else if (drive && !m.faces.length && !/^https:\/\/drive/.test(m.embed || '')) driveThumbs(drive).forEach(function (u) { m.faces.push(u); });
      else if (drive && uploaded === '' && m.embed === drive.embed) driveThumbs(drive).forEach(function (u) { m.faces.push(u); });
      m.textFace = true;
      return m;
    }
    // AI Ethics in Tamil: a Drive PDF (or other Drive file), shown like a document; the viewer uses the tall portrait frame.
    if (section === 'tamil') {
      if (drive) { m.embed = drive.embed; m.faces = driveThumbs(drive); m.openHref = drive.open; }
      else if (uploaded) { m.kind = 'image'; m.faces = [uploaded]; m.openHref = uploaded; m.openLabel = 'Open image'; return m; }
      else return null;
      if (uploaded && drive) m.faces = [uploaded].concat(m.faces);
      m.player = 'book';
      m.textFace = true;
      return m;
    }
    // presentations and documents
    var pdf = !drive && e.pdf ? localPath(e.pdf) : null;
    if (drive) { m.embed = drive.embed; m.faces = driveThumbs(drive); m.openHref = drive.open; }
    else if (pdf) { m.embed = pdf; m.openHref = pdf; m.openLabel = 'Open PDF'; }
    else if (uploaded) { m.kind = 'image'; m.faces = [uploaded]; m.openHref = uploaded; m.openLabel = 'Open image'; }
    else return null;
    if (uploaded && drive) m.faces = [uploaded].concat(m.faces);
    m.textFace = true;
    return m;
  }

  function linkedinModel(p) {
    var u = String(p.embed || p.url || '').trim();
    var fr = u.match(/src=["']([^"']+)["']/); if (fr) u = fr[1];
    var a = u.match(/urn:li:(share|activity|ugcPost):(\d+)/);
    if (!a || /PLACEHOLDER/i.test(u)) return null;
    var urn = 'urn:li:' + a[1] + ':' + a[2];
    var thumb = localPath(p.image || p.thumbnail);
    return {
      item: { title: p.title || '', description: p.caption || '', date: p.date || '', event: '' },
      type: 'linkedin', section: 'linkedin', kind: 'linkedin', badge: 'LinkedIn',
      faces: thumb ? [thumb] : [], textFace: true,
      embed: 'https://www.linkedin.com/embed/feed/update/' + urn,
      openHref: 'https://www.linkedin.com/feed/update/' + urn + '/', openLabel: 'View on LinkedIn',
      player: 'linkedin'
    };
  }

  /* ---------- one carousel ---------- */
  function Carousel(section, items) {
    var self = this;
    this.section = section; this.items = items; this.current = 0; this.slides = [];
    var sec = el('section', 'cf-section');
    sec.id = section.id;
    sec.setAttribute('aria-labelledby', section.id + '-h');
    var head = el('div', 'cf-section__head');
    var h = el('h2', 'h2 cf-section__title', section.title); h.id = section.id + '-h';
    head.appendChild(h);
    head.appendChild(el('span', 'cf-section__n mono', items.length + (items.length === 1 ? ' item' : ' items')));
    sec.appendChild(head);

    var stage = el('div', 'cf__stage');
    stage.setAttribute('role', 'group'); stage.setAttribute('aria-roledescription', 'carousel'); stage.setAttribute('aria-label', section.title); stage.tabIndex = 0;
    var track = el('div', 'cf__track');
    stage.appendChild(track); sec.appendChild(stage);

    var bar = el('div', 'cf__bar');
    var prev = button('Previous: ' + section.title, '<path d="M20 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8"/>');
    var next = button('Next: ' + section.title, '<path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8"/>');
    var ind = el('div', 'cf__ind');
    var dots = el('div', 'cf__dots'); dots.setAttribute('aria-hidden', 'true');
    var count = el('p', 'cf__count'); count.setAttribute('aria-live', 'polite'); count.setAttribute('aria-atomic', 'true');
    ind.appendChild(dots); ind.appendChild(count);
    bar.appendChild(prev); bar.appendChild(ind); bar.appendChild(next);
    sec.appendChild(bar);
    var caption = el('div', 'cf__caption'); caption.setAttribute('aria-live', 'polite');
    sec.appendChild(caption);

    this.el = sec; this.stage = stage; this.track = track; this.prev = prev; this.next = next; this.dots = dots; this.count = count; this.caption = caption;

    items.forEach(function (m, i) {
      var s = el('div', 'cf__slide cf__slide--' + m.kind + (m.section === 'frameworks' ? ' cf__slide--framework' : '') + (m.section === 'tamil' ? ' cf__slide--tamil' : ''));
      s.setAttribute('role', 'group'); s.setAttribute('aria-roledescription', 'slide');
      s.setAttribute('aria-label', (i + 1) + ' of ' + items.length + (m.item.title ? ': ' + m.item.title : ''));
      self.face(m, s);
      s.addEventListener('click', function () {
        if (self.dragMoved) return;
        if (i !== self.current) self.go(i); else self.open();
      });
      track.appendChild(s); self.slides.push(s);
    });
    if (items.length > 1 && items.length <= 14) {
      items.forEach(function (m, i) {
        var d = el('button', 'cf__dot'); d.type = 'button'; d.tabIndex = -1;
        d.setAttribute('aria-label', section.title + ': go to item ' + (i + 1));
        d.addEventListener('click', function () { self.go(i); });
        dots.appendChild(d);
      });
    }
    if (items.length < 2) bar.hidden = true;
    prev.addEventListener('click', function () { self.go(self.current - 1); });
    next.addEventListener('click', function () { self.go(self.current + 1); });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); self.go(self.current - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); self.go(self.current + 1); }
      else if (e.key === 'Home') { e.preventDefault(); self.go(0); }
      else if (e.key === 'End') { e.preventDefault(); self.go(self.items.length - 1); }
      else if ((e.key === 'Enter' || e.key === ' ') && e.target === stage) { e.preventDefault(); self.open(); }
    });
    this.wirePointer();
    this.wireWheel();
  }
  function button(lbl, path) {
    var b = el('button', 'cf__btn'); b.type = 'button'; b.setAttribute('aria-label', lbl);
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">' + path + '</svg>';
    return b;
  }

  Carousel.prototype.face = function (m, slide) {
    var self = this;
    var face = el('div', 'cf__face');
    if (m.faces.length) {
      var img = document.createElement('img');
      img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.draggable = false;
      var i = 0; img.src = m.faces[0];
      img.addEventListener('error', function () {
        i++;
        if (i < m.faces.length) img.src = m.faces[i];
        else { img.remove(); face.insertBefore(self.textFace(m), face.firstChild); face.classList.add('is-text'); }
      });
      face.appendChild(img);
    } else {
      face.appendChild(this.textFace(m)); face.classList.add('is-text');
    }
    face.appendChild(el('span', 'cf__badge', m.badge));
    if (m.kind !== 'image') {
      var icon = el('span', 'cf__open'); icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = (m.kind === 'video' || m.kind === 'podcast')
        ? '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>'
        : '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
      face.appendChild(icon);
    }
    slide.appendChild(face);
  };
  Carousel.prototype.textFace = function (m) {
    var f = el('div', 'cf__text cf__text--' + m.kind);
    if (m.kind === 'linkedin') {
      f.appendChild(el('span', 'cf__li-logo', 'LinkedIn'));
      var txt = m.item.description || m.item.title || 'LinkedIn post';
      f.appendChild(el('p', 'cf__li-text', txt.length > 220 ? txt.slice(0, 217) + '...' : txt));
    } else if (m.kind === 'podcast') {
      f.innerHTML = '<svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
      if (m.item.title) f.appendChild(el('span', 'cf__text-title', String(m.item.title)));
      if (m.item.event) f.appendChild(el('span', 'cf__text-sub', String(m.item.event)));
    } else {
      f.appendChild(el('span', 'cf__text-sub', m.badge));
      if (m.item.title) f.appendChild(el('span', 'cf__text-title', String(m.item.title)));
    }
    return f;
  };

  Carousel.prototype.layout = function () {
    var reduce = reduceMQ.matches;
    var cur = this.current;
    var w = this.slides[0] ? this.slides[0].offsetWidth : 400;
    var mobile = this.stage.clientWidth < 640;
    this.slides.forEach(function (s, i) {
      var o = i - cur, a = Math.abs(o), sign = o < 0 ? -1 : 1, t, opacity = 1;
      if (reduce) {
        t = 'translate(-50%, -50%) translateX(' + (o * w * (mobile ? 1.06 : 1.12)) + 'px)';
        if (a > 1) opacity = 0;
      } else {
        var x = a === 0 ? 0 : sign * (w * 0.62 + (a - 1) * w * (mobile ? 0.3 : 0.34));
        var rot = a === 0 ? 0 : -sign * (mobile ? 38 : 46);
        var z = a === 0 ? 0 : -w * (0.22 + (a - 1) * 0.12);
        var sc = a === 0 ? 1 : Math.max(0.62, 0.86 - (a - 1) * 0.08);
        t = 'translate(-50%, -50%) translateX(' + x + 'px) translateZ(' + z + 'px) rotateY(' + rot + 'deg) scale(' + sc + ')';
        if (a > 3) opacity = 0;
      }
      s.style.transform = t; s.style.opacity = opacity; s.style.zIndex = String(100 - a);
      s.style.pointerEvents = opacity === 0 ? 'none' : '';
      s.classList.toggle('is-current', o === 0);
      s.setAttribute('aria-hidden', o === 0 ? 'false' : 'true');
    });
    this.prev.disabled = cur <= 0;
    this.next.disabled = cur >= this.items.length - 1;
    this.count.textContent = (cur + 1) + ' / ' + this.items.length;
    var dots = this.dots;
    Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle('is-on', i === cur); });
    this.renderCaption();
  };
  Carousel.prototype.go = function (i) { this.current = Math.max(0, Math.min(this.items.length - 1, i)); this.layout(); };

  Carousel.prototype.renderCaption = function () {
    var m = this.items[this.current], c = this.caption, self = this;
    c.textContent = '';
    if (!m) return;
    var meta = [m.badge, m.item.event, m.item.date].filter(Boolean).join('  ·  ');
    c.appendChild(el('p', 'pres-card__meta', meta));
    var title = m.item.title || (m.kind === 'linkedin' ? '' : '');
    if (title) c.appendChild(el('h3', 'cf__title', String(title)));
    if (m.item.description && !(m.kind === 'linkedin' && !m.item.title && false)) c.appendChild(el('p', 'cf__desc', String(m.item.description)));
    var actions = el('div', 'cf__actions');
    var verb = m.kind === 'image' ? 'View image' : m.kind === 'video' ? 'Play video' : m.kind === 'lecture' ? 'Open lecture' : m.section === 'tamil' ? 'Open document' : m.kind === 'podcast' ? 'Play episode' : m.kind === 'linkedin' ? 'Read post' : 'Open ' + label(m.type).toLowerCase();
    var b = el('button', 'btn btn--pri cf__view', verb); b.type = 'button';
    b.addEventListener('click', function () { self.open(); });
    actions.appendChild(b);
    if (m.openHref) { var a = el('a', 'arrow-link', m.openLabel); a.href = m.openHref; a.target = '_blank'; a.rel = 'noopener'; actions.appendChild(a); }
    c.appendChild(actions);
  };

  var lastFocus = null;
  Carousel.prototype.open = function () {
    var m = this.items[this.current];
    if (!m) return;
    lastFocus = this.stage;
    if (m.kind === 'image') {
      if (!lightbox || typeof lightbox.showModal !== 'function') { window.open(m.openHref, '_blank', 'noopener'); return; }
      var img = lightbox.querySelector('img'), cap = lightbox.querySelector('figcaption');
      var face = this.slides[this.current].querySelector('img');
      img.src = face ? (face.currentSrc || face.src) : m.faces[0];
      img.alt = m.item.title ? String(m.item.title) : '';
      cap.textContent = [m.item.title, m.item.date].filter(Boolean).join('  ·  ');
      lightbox.showModal(); return;
    }
    if (m.kind === 'lecture' && m.openHref) { window.open(m.openHref, '_blank', 'noopener'); return; }
    if (!viewer || typeof viewer.showModal !== 'function' || !m.embed) { if (m.openHref) window.open(m.openHref, '_blank', 'noopener'); return; }
    document.getElementById('viewer-title').textContent = m.item.title || (m.kind === 'linkedin' ? 'LinkedIn post' : label(m.type));
    var link = document.getElementById('viewer-open');
    if (m.openHref) { link.href = m.openHref; link.textContent = m.openLabel; link.hidden = false; } else link.hidden = true;
    var holder = document.getElementById('viewer-frame');
    holder.textContent = '';
    holder.className = 'viewer__frame' + (m.player ? ' viewer__frame--' + m.player : '');
    var f = document.createElement('iframe');
    f.src = m.embed; f.title = m.item.title || label(m.type);
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen');
    holder.appendChild(f);
    viewer.showModal();
  };

  Carousel.prototype.wirePointer = function () {
    var self = this, start = null, dx = 0;
    self.dragMoved = false;
    this.stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId }; self.dragMoved = false; dx = 0;
    });
    this.stage.addEventListener('pointermove', function (e) {
      if (!start || e.pointerId !== start.id) return;
      var mx = e.clientX - start.x, my = e.clientY - start.y;
      if (!self.dragMoved && Math.abs(mx) > 8 && Math.abs(mx) > Math.abs(my)) {
        self.dragMoved = true; self.stage.classList.add('is-dragging');
        try { self.stage.setPointerCapture(e.pointerId); } catch (err) {}
      }
      if (self.dragMoved) dx = mx;
    });
    function end() {
      if (!start) return;
      if (self.dragMoved) {
        var th = Math.max(40, (self.slides[0] ? self.slides[0].offsetWidth : 300) * 0.15);
        if (dx <= -th) self.go(self.current + 1); else if (dx >= th) self.go(self.current - 1);
        setTimeout(function () { self.dragMoved = false; }, 0);
      }
      start = null; self.stage.classList.remove('is-dragging');
    }
    this.stage.addEventListener('pointerup', end);
    this.stage.addEventListener('pointercancel', end);
  };
  Carousel.prototype.wireWheel = function () {
    var self = this, acc = 0, lock = 0;
    this.stage.addEventListener('wheel', function (e) {
      var dx = e.deltaX, dy = e.deltaY;
      if (e.shiftKey && Math.abs(dy) > Math.abs(dx)) dx = dy;
      if (Math.abs(dx) <= Math.abs(dy) && !e.shiftKey) return;
      e.preventDefault();
      var now = Date.now();
      if (now < lock) return;
      acc += dx;
      if (Math.abs(acc) > 40) { self.go(self.current + (acc > 0 ? 1 : -1)); acc = 0; lock = now + 350; }
    }, { passive: false });
  };

  function wireDialog(d) {
    if (!d) return;
    var c = d.querySelector('.lightbox__close');
    if (c) c.addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('close', function () {
      var holder = d.querySelector('#viewer-frame'); if (holder) holder.textContent = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    });
  }
  wireDialog(lightbox); wireDialog(viewer);

  function relayout() { carousels.forEach(function (c) { c.layout(); }); }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(relayout, 100); });
  if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', relayout);

  /* Disclaimer under the Images and Cartoons carousels, copied from the editable note in content.html. */
  function addNote(sec) {
    var src = document.getElementById('content-disclaimer');
    if (!src || !src.textContent.trim()) return;
    var p = el('p', 'cf-note');
    p.innerHTML = src.innerHTML;
    sec.appendChild(p);
    if (window.MutationObserver) new MutationObserver(function () { p.innerHTML = src.innerHTML; p.hidden = !src.textContent.trim(); }).observe(src, { childList: true, subtree: true, characterData: true });
  }


  /* ---------- featured book ---------- */
  function renderBook(list) {
    var hostB = document.getElementById('content-book');
    if (!hostB) return null;
    var e = null;
    for (var i = 0; i < list.length; i++) { var x = list[i]; if (x && typeof x === 'object' && x.placeholder !== true && normType(x.type) === 'book') { e = x; break; } }
    if (!e) return null;
    var drive = parseDrive(e.drive, false);
    if (!drive) return null;
    var sec = el('section', 'book'); sec.id = 'book'; sec.setAttribute('aria-labelledby', 'book-h');
    var coverBtn = el('button', 'book__cover'); coverBtn.type = 'button'; coverBtn.setAttribute('aria-label', 'Read the book' + (e.title ? ': ' + e.title : ''));
    var img = document.createElement('img'); img.alt = e.title ? 'Cover of ' + e.title : 'Book cover'; img.decoding = 'async';
    var faces = driveThumbs(drive), fi = 0; img.src = faces[0];
    img.addEventListener('error', function () { fi++; if (fi < faces.length) img.src = faces[fi]; else { img.remove(); coverBtn.classList.add('is-text'); coverBtn.appendChild(el('span', 'book__cover-text', e.title || 'Book')); } });
    coverBtn.appendChild(img);
    var body = el('div', 'book__body');
    body.appendChild(el('p', 'book__kicker mono', 'Book'));
    var h = el('h2', 'h2 book__title', e.title || 'Book'); h.id = 'book-h'; body.appendChild(h);
    if (e.subtitle) body.appendChild(el('p', 'book__subtitle', String(e.subtitle)));
    if (e.author) body.appendChild(el('p', 'book__author', 'by ' + e.author));
    var meta = [e.publisher ? 'Published by ' + e.publisher : '', e.edition, e.year].filter(Boolean).join('  ·  ');
    if (meta) body.appendChild(el('p', 'book__meta', meta));
    if (e.description) {
      var paras = Array.isArray(e.description) ? e.description : String(e.description).split(/\n\s*\n/);
      paras.forEach(function (t) { t = String(t).trim(); if (t) body.appendChild(el('p', 'book__desc', t)); });
    }
    var actions = el('div', 'book__actions');
    var read = el('button', 'btn btn--pri', 'Read the book'); read.type = 'button';
    actions.appendChild(read);
    var open = el('a', 'arrow-link', 'Open in Drive'); open.href = drive.open; open.target = '_blank'; open.rel = 'noopener';
    actions.appendChild(open);
    body.appendChild(actions);
    sec.appendChild(coverBtn); sec.appendChild(body);
    function openBook(trigger) {
      lastFocus = trigger;
      if (!viewer || typeof viewer.showModal !== 'function') { window.open(drive.open, '_blank', 'noopener'); return; }
      document.getElementById('viewer-title').textContent = e.title || 'Book';
      var link = document.getElementById('viewer-open'); link.href = drive.open; link.textContent = 'Open in Drive'; link.hidden = false;
      var holder = document.getElementById('viewer-frame'); holder.textContent = ''; holder.className = 'viewer__frame viewer__frame--book';
      var f = document.createElement('iframe'); f.src = drive.embed; f.title = e.title || 'Book'; f.allowFullscreen = true;
      holder.appendChild(f); viewer.showModal();
    }
    read.addEventListener('click', function () { openBook(read); });
    coverBtn.addEventListener('click', function () { openBook(coverBtn); });
    hostB.textContent = ''; hostB.appendChild(sec); hostB.hidden = false;
    return sec;
  }

  Promise.all([loadList(host.getAttribute('data-src')), loadList(host.getAttribute('data-linkedin'))]).then(function (res) {
    var bookSec = renderBook(Array.isArray(res[0]) ? res[0] : []);
    if (bookSec && jump) { var ba = el('a', 'chip', 'Book'); ba.href = '#book'; jump.appendChild(ba); }
    var groups = { memes: [], images: [], cartoons: [], videos: [], presentations: [], tamil: [], frameworks: [], lectures: [], podcasts: [], linkedin: [] };
    var items = res[0].filter(function (e) { return e && typeof e === 'object' && e.placeholder !== true && normType(e.type) !== 'book'; })
      .map(function (e, i) { var t = normType(e.type); if (t === 'image' && /^meme$/i.test(String(e.tag || '').trim())) t = 'meme'; return { e: e, i: i, t: t, d: dateValue(e.date) }; });
    items.sort(function (a, b) {
      if (a.d != null && b.d != null && a.d !== b.d) return b.d - a.d;
      if (a.d != null && b.d == null) return -1;
      if (a.d == null && b.d != null) return 1;
      return a.i - b.i;
    });
    items.forEach(function (x) {
      var m = model(x.e, x.t);
      if (!m) return;
      if (!m.item.tag && (x.t === 'meme' || x.t === 'cartoon')) m.badge = label(x.t);
      groups[m.section].push(m);
    });
    // LinkedIn posts keep the order of data/linkedin.json (newest first, as listed).
    res[1].filter(function (p) { return p && typeof p === 'object' && p.placeholder !== true; })
      .forEach(function (p) { var m = linkedinModel(p); if (m) groups.linkedin.push(m); });

    var shown = 0;
    SECTIONS.forEach(function (s) {
      if (!groups[s.id].length) return;
      var c = new Carousel(s, groups[s.id]);
      host.appendChild(c.el); carousels.push(c); shown++;
      if (s.id === 'memes' || s.id === 'cartoons') addNote(c.el);
      if (jump) { var a = el('a', 'chip', s.title); a.href = '#' + s.id; jump.appendChild(a); }
    });
    if (!shown && !bookSec) { if (empty) empty.hidden = false; return; }
    if (jump && shown + (bookSec ? 1 : 0) > 1) jump.hidden = false;
    relayout();
    if (location.hash) {
      var hash = location.hash.slice(1);
      if (hash === 'images' && !document.getElementById('images') && document.getElementById('memes')) hash = 'memes';
      var target = document.getElementById(hash);
      if (target && (target.classList.contains('cf-section') || target.classList.contains('book'))) setTimeout(function () { target.scrollIntoView({ block: 'start' }); }, 50);
    }
  });
})();
