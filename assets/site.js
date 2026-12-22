/* aitechethics.com: navigation, search, hero graph, explorer, filters, reveals.
   Plain script, no dependencies. Everything degrades to readable HTML without it. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var base = root.getAttribute('data-root') || '';
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* Year */
  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });

  /* Header state, progress bar, back to top */
  var hdr = $('#hdr'), prog = $('#progress'), top = $('.totop');
  function onScroll() {
    var y = window.scrollY || 0;
    if (hdr) hdr.classList.toggle('is-solid', y > 30);
    if (prog) {
      var h = d.documentElement.scrollHeight - window.innerHeight;
      prog.style.width = (h > 0 ? Math.min(100, y / h * 100) : 0) + '%';
    }
    if (top) top.classList.toggle('is-on', y > 700);
    drawTimeline();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* Mobile menu */
  var burger = $('.burger'), mnav = $('#mnav');
  function setMenu(open) {
    if (!burger || !mnav) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mnav.classList.toggle('is-open', open);
    if (hdr) hdr.classList.toggle('is-solid', open || window.scrollY > 30);
    d.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    mnav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 960) setMenu(false); });
  }

  /* Reveal on scroll */
  var rv = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) rv.forEach(function (n) { n.classList.add('is-in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    rv.forEach(function (n) { io.observe(n); });
  }

  /* Counters */
  var nums = $$('[data-count]');
  if (!reduce && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var n = e.target, end = +n.getAttribute('data-count'), suf = n.getAttribute('data-suffix') || '', t0 = null;
        function step(t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / 1400), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
          n.textContent = v + suf;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });
    nums.forEach(function (n) { co.observe(n); });
  }

  /* Timeline fill */
  var tls = $$('.tl');
  function drawTimeline() {
    tls.forEach(function (tl) {
      var fill = $('.tl__fill', tl); if (!fill) return;
      var r = tl.getBoundingClientRect(), mid = window.innerHeight * 0.6;
      var h = Math.max(0, Math.min(r.height - 16, mid - r.top));
      fill.style.height = h + 'px';
      $$('.tl__item', tl).forEach(function (it) { it.classList.toggle('is-lit', it.getBoundingClientRect().top + 8 < mid); });
    });
  }

  /* Offer tabs */
  var tabs = $$('.offer-tab');
  function selectTab(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      var p = d.getElementById(x.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, j = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') j = (i + 1) % tabs.length;
      if (k === 'ArrowUp' || k === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (k === 'Home') j = 0;
      if (k === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); selectTab(tabs[j], true); }
    });
  });

  /* Clause-to-control explorer */
  var G = window.SITE_GRAPH || {};
  var xchips = $$('[data-x]'), chain = $('#chain'), xTimer = null, xAuto = true;
  function showX(k) {
    var s = (G.explorer || []).filter(function (x) { return x.k === k; })[0];
    if (!s || !chain) return;
    xchips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-x') === k ? 'true' : 'false'); });
    $$('.link', chain).forEach(function (l, i) {
      var v = $('.link__v', l), slot = l.getAttribute('data-slot');
      l.classList.remove('is-swap');
      setTimeout(function () { v.textContent = s[slot]; l.classList.add('is-swap'); }, reduce ? 0 : i * 90);
    });
  }
  xchips.forEach(function (c) {
    c.addEventListener('click', function () { xAuto = false; clearInterval(xTimer); showX(c.getAttribute('data-x')); });
  });
  if (chain && !reduce && 'IntersectionObserver' in window) {
    var xi = 0;
    var xo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        clearInterval(xTimer);
        if (e.isIntersecting && xAuto) xTimer = setInterval(function () {
          xi = (xi + 1) % xchips.length; showX(xchips[xi].getAttribute('data-x'));
        }, 5200);
      });
    }, { threshold: 0.5 });
    xo.observe(chain);
  }

  /* Generic chip filters */
  function filter(attr, items, key, countEl, total) {
    var chips = $$('[' + attr + ']');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var v = c.getAttribute(attr), n = 0;
        chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        items.forEach(function (it) {
          var show = v === 'all' || it.getAttribute(key) === v;
          it.hidden = !show; if (show) n++;
        });
        if (countEl) countEl.textContent = 'Showing ' + n + ' of ' + total;
      });
    });
  }
  filter('data-if', $$('.inst'), 'data-type', $('#inst-count'), $$('.inst').length);
  filter('data-vf', $$('.pub'), 'data-venue', $('#pub-count'), $$('.pub').length);
  filter('data-pf', $$('#pat-table tbody tr'), 'data-o', null, 0);
  filter('data-kf', $$('#papers .pub'), 'data-kind', $('#kind-count'), $$('#papers .pub').length);
  $$('[data-kf]').forEach(function (c) {
    c.addEventListener('click', function () {
      $$('#papers .topic').forEach(function (t) { t.hidden = !$$('.pub', t).some(function (p) { return !p.hidden; }); });
    });
  });

  /* Sub-navigation highlight */
  var sublinks = $$('.subnav a');
  if (sublinks.length && 'IntersectionObserver' in window) {
    var map = {};
    sublinks.forEach(function (a) { var t = d.getElementById(a.getAttribute('href').slice(1)); if (t) map[t.id] = a; });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        sublinks.forEach(function (a) { a.classList.remove('is-on'); });
        var a = map[e.target.id]; if (a) {
          a.classList.add('is-on');
          /* Keep the active link visible by scrolling only the horizontal sub-nav strip.
             scrollIntoView() would also scroll the page itself, which fought the reader. */
          var strip = a.parentElement;
          if (strip && strip.scrollWidth > strip.clientWidth) {
            var ar = a.getBoundingClientRect(), sr = strip.getBoundingClientRect();
            strip.scrollLeft += (ar.left + ar.width / 2) - (sr.left + sr.width / 2);
          }
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(map).forEach(function (id) { so.observe(d.getElementById(id)); });
  }

  /* Open a thread when linked to directly */
  function openHash() {
    var h = location.hash.slice(1); if (!h) return;
    var t = d.getElementById(h);
    if (t && t.tagName === 'DETAILS') t.open = true;
    var w = t && t.querySelector && t.querySelector('.pc__work'); if (w) w.open = true;
  }
  window.addEventListener('hashchange', openHash); openHash();

  /* Toast and copy */
  var toast = $('#toast'), tt;
  function say(m) { if (!toast) return; toast.textContent = m; toast.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('is-on'); }, 2200); }
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-copy');
      function fallback() {
        var ta = d.createElement('textarea'); ta.value = v; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        d.body.appendChild(ta); ta.select();
        try { d.execCommand('copy'); say('Address copied'); } catch (e) { say(v); }
        d.body.removeChild(ta);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(function () { say('Address copied'); }, fallback);
      else fallback();
    });
  });

  /* Command palette */
  var pal = $('#pal'), q = $('#pal-q'), list = $('#pal-list'), idx = window.SITE_INDEX || [], sel = 0, shown = [], lastFocus = null;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hl(s, terms) {
    var out = esc(s);
    terms.forEach(function (t) { if (t.length > 1) out = out.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); });
    return out;
  }
  function render() {
    var v = (q.value || '').trim().toLowerCase(), terms = v.split(/\s+/).filter(Boolean);
    shown = !terms.length ? idx.filter(function (x) { return x.k === 'Page'; }) : idx.map(function (x) {
      var hay = (x.t + ' ' + x.d + ' ' + x.k).toLowerCase(), sc = 0;
      for (var i = 0; i < terms.length; i++) { var p = hay.indexOf(terms[i]); if (p < 0) return null; sc += (x.t.toLowerCase().indexOf(terms[i]) >= 0 ? 3 : 1); }
      return { x: x, s: sc };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 24).map(function (o) { return o.x; });
    sel = 0;
    list.innerHTML = shown.length ? shown.map(function (x, i) {
      return '<a class="pal__item" role="option" id="pal-' + i + '" aria-selected="' + (i === 0) + '" href="' + esc(base + x.u) + '"><span class="pal__k">' + esc(x.k) + '</span><span><span class="pal__t">' + hl(x.t, terms) + '</span><span class="pal__d">' + hl(x.d, terms) + '</span></span></a>';
    }).join('') : '<p class="pal__empty">Nothing matches that. Try a committee, a thread, an instrument or a paper title.</p>';
  }
  function move(n) {
    var items = $$('.pal__item', list); if (!items.length) return;
    sel = (sel + n + items.length) % items.length;
    items.forEach(function (it, i) { it.setAttribute('aria-selected', i === sel ? 'true' : 'false'); });
    items[sel].scrollIntoView({ block: 'nearest' });
  }
  function openPal() { if (!pal) return; lastFocus = d.activeElement; pal.classList.add('is-open'); q.value = ''; render(); setTimeout(function () { q.focus(); }, 10); d.body.style.overflow = 'hidden'; }
  function closePal() { if (!pal) return; pal.classList.remove('is-open'); d.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  $$('[data-palette]').forEach(function (b) { b.addEventListener('click', openPal); });
  if (pal) {
    q.addEventListener('input', render);
    pal.addEventListener('click', function (e) { if (e.target === pal) closePal(); if (e.target.closest('.pal__item')) closePal(); });
    q.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { var a = $$('.pal__item', list)[sel]; if (a) { e.preventDefault(); closePal(); location.href = a.getAttribute('href'); } }
    });
  }
  d.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal && pal.classList.contains('is-open') ? closePal() : openPal(); }
    else if (e.key === '/' && !/input|textarea|select/i.test((d.activeElement || {}).tagName || '')) { e.preventDefault(); openPal(); }
    else if (e.key === 'Escape') { if (pal && pal.classList.contains('is-open')) closePal(); else if (burger && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); } }
  });
  if (/Mac|iPhone|iPad/.test(navigator.platform || '')) $$('.kbtn kbd').forEach(function (k) { k.textContent = '\u2318 K'; });

  /* Hero graph: the practice, standards bodies, Lab threads and instruments as one network */
  var gWrap = $('#graph');
  if (gWrap && G.offers) {
    var cv = $('canvas', gWrap), tip = $('#graph-tip'), ctx = cv.getContext('2d'), nodes = [], edges = [], W = 0, H = 0, dpr = 1, hover = null, t0 = performance.now(), mx = 0, my = 0, raf = null, visible = true;
    var C = { me: '#ffffff', offer: '#ffffff', body: '#7b9bff', thread: '#3ddc97', inst: '#5b7590' };
    function ring(arr, kind, rad, size, off) {
      return arr.map(function (x, i) {
        var a = off + i / arr.length * Math.PI * 2;
        var n = { kind: kind, t: x.t, d: x.d, u: x.u, a: a, rad: rad, s: size, x: 0, y: 0, ph: Math.random() * 6.28, inst: x.inst };
        nodes.push(n); return n;
      });
    }
    var me = { kind: 'me', t: 'Sundaraparipurnan Narayanan', d: 'Researcher, advisor, innovator, standards contributor', u: 'capabilities.html', a: 0, rad: 0, s: 9, x: 0, y: 0, ph: 0 };
    nodes.push(me);
    var offers = ring(G.offers, 'offer', 0.2, 5.5, -Math.PI / 2);
    var bodies = ring(G.bodies, 'body', 0.33, 4.5, -Math.PI / 2 + 0.3);
    var threads = ring(G.threads, 'thread', 0.41, 4.5, -Math.PI / 2 + 0.15);
    var inst = ring(G.inst, 'inst', 0.485, 3, -Math.PI / 2 + 0.05);
    offers.forEach(function (o) { edges.push([me, o]); });
    function find(arr, word) { return arr.filter(function (n) { return n.t.toLowerCase().indexOf(word) >= 0; })[0]; }
    var std = find(offers, 'standards'), ass = find(offers, 'assurance'), adv = find(offers, 'advisory'), prod = find(offers, 'product'), teach = find(offers, 'teaching');
    bodies.forEach(function (b) { edges.push([std, b]); });
    threads.forEach(function (t, i) {
      edges.push([i % 2 ? ass : prod, t]);
      (t.inst || []).forEach(function (nm) {
        var m = inst.filter(function (x) { return nm.toLowerCase().indexOf(x.t.toLowerCase().split(' ')[0]) >= 0 || x.t.toLowerCase().indexOf(nm.toLowerCase().split(' ')[0]) >= 0; })[0];
        if (m) edges.push([t, m]);
      });
    });
    inst.forEach(function (x) { if (!edges.some(function (e) { return e[1] === x; })) edges.push([prod, x]); });
    edges.push([adv, bodies[0]], [adv, threads[1]], [teach, bodies[4]], [ass, threads[0]], [ass, threads[3]]);

    function size() {
      var r = gWrap.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function place(t) {
      var R = Math.min(W, H), cx = W / 2 + mx * 10, cy = H / 2 + my * 10, rot = reduce ? 0 : t * 0.00003;
      nodes.forEach(function (n) {
        var dir = n.kind === 'body' || n.kind === 'inst' ? -1 : 1;
        var a = n.a + rot * dir, wob = reduce ? 0 : Math.sin(t * 0.0012 + n.ph) * 3;
        n.x = cx + Math.cos(a) * (n.rad * R + wob); n.y = cy + Math.sin(a) * (n.rad * R + wob);
      });
    }
    function linked(n) { return edges.filter(function (e) { return e[0] === n || e[1] === n; }); }
    function draw(t) {
      place(t); ctx.clearRect(0, 0, W, H);
      var R = Math.min(W, H);
      [0.2, 0.33, 0.41, 0.485].forEach(function (rr) { ctx.beginPath(); ctx.arc(W / 2 + mx * 10, H / 2 + my * 10, rr * R, 0, 6.283); ctx.strokeStyle = 'rgba(238,243,246,0.05)'; ctx.lineWidth = 1; ctx.stroke(); });
      var hl = hover ? linked(hover) : [];
      edges.forEach(function (e, i) {
        var on = hl.indexOf(e) >= 0;
        ctx.beginPath(); ctx.moveTo(e[0].x, e[0].y); ctx.lineTo(e[1].x, e[1].y);
        ctx.strokeStyle = on ? 'rgba(123,155,255,0.85)' : (hover ? 'rgba(238,243,246,0.04)' : 'rgba(238,243,246,0.10)');
        ctx.lineWidth = on ? 1.4 : 1; ctx.stroke();
        if (!reduce && (on || i % 3 === 0)) {
          var p = ((t * 0.00025 + i * 0.137) % 1);
          ctx.beginPath(); ctx.arc(e[0].x + (e[1].x - e[0].x) * p, e[0].y + (e[1].y - e[0].y) * p, on ? 2.2 : 1.4, 0, 6.283);
          ctx.fillStyle = on ? '#a9bcff' : 'rgba(123,155,255,0.55)'; ctx.fill();
        }
      });
      nodes.forEach(function (n) {
        var dim = hover && n !== hover && !hl.some(function (e) { return e[0] === n || e[1] === n; });
        var s = n.s + (n === hover ? 3 : 0);
        if (n.kind === 'me') {
          var g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 60); g.addColorStop(0, 'rgba(31,79,255,0.55)'); g.addColorStop(1, 'rgba(31,79,255,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.x, n.y, 60, 0, 6.283); ctx.fill();
        }
        ctx.globalAlpha = dim ? 0.25 : 1;
        ctx.beginPath(); ctx.arc(n.x, n.y, s + 4, 0, 6.283); ctx.fillStyle = '#061420'; ctx.fill();
        ctx.beginPath(); ctx.arc(n.x, n.y, s, 0, 6.283); ctx.fillStyle = C[n.kind]; ctx.fill();
        if (n.kind === 'offer' || n.kind === 'me') {
          ctx.font = (n.kind === 'me' ? '600 13px ' : '500 12px ') + '"Instrument Sans", system-ui, sans-serif';
          ctx.fillStyle = 'rgba(238,243,246,' + (dim ? 0.3 : 0.86) + ')'; ctx.textAlign = 'center';
          var label = n.kind === 'me' ? 'Sundar' : n.t.split(' ')[0];
          ctx.fillText(label, n.x, n.y + s + 16);
        }
        ctx.globalAlpha = 1;
      });
    }
    function loop(t) { draw(t); raf = visible && !reduce ? requestAnimationFrame(loop) : null; }
    function pick(ev) {
      var r = cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, best = null, bd = 22;
      nodes.forEach(function (n) { var dd = Math.hypot(n.x - x, n.y - y); if (dd < bd) { bd = dd; best = n; } });
      return { n: best, x: x, y: y };
    }
    var KIND = { me: 'Profile', offer: 'Practice', body: 'Standards body', thread: 'Lab thread', inst: 'Instrument' };
    cv.addEventListener('pointermove', function (ev) {
      var r = cv.getBoundingClientRect(); mx = (ev.clientX - r.left) / r.width - 0.5; my = (ev.clientY - r.top) / r.height - 0.5;
      var p = pick(ev); hover = p.n; cv.style.cursor = hover ? 'pointer' : 'default';
      if (hover) {
        tip.innerHTML = '<i>' + esc(KIND[hover.kind]) + '</i><b>' + esc(hover.t) + '</b>' + esc(hover.d || '');
        var tx = Math.min(p.x + 16, W - 270), ty = Math.max(0, p.y - 20);
        tip.style.left = Math.max(0, tx) + 'px'; tip.style.top = ty + 'px'; tip.classList.add('is-on');
      } else tip.classList.remove('is-on');
      if (reduce) draw(performance.now());
    });
    cv.addEventListener('pointerleave', function () { hover = null; mx = my = 0; tip.classList.remove('is-on'); if (reduce) draw(performance.now()); });
    cv.addEventListener('click', function (ev) { var p = pick(ev); if (p.n && p.n.u) location.href = base + p.n.u; });
    new ResizeObserver(function () { size(); draw(performance.now()); }).observe(gWrap);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && !raf && !reduce) raf = requestAnimationFrame(loop); }).observe(gWrap);
    }
    size(); if (reduce) draw(t0); else raf = requestAnimationFrame(loop);
  }

  onScroll();
})();
