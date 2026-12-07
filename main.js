/* Ahmed Okba — portfolio interactions.
   Reveal on scroll, KPI count-up, menu, media viewer, certificate rail,
   and video slots that fill themselves once an MP4 exists. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header state */
  var head = document.querySelector('.site-head');
  function onScroll() {
    if (head) head.classList.toggle('is-scrolled', window.scrollY > 12);
    spy();
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* mobile menu */
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  function closeMenu() {
    if (!nav) return;
    nav.classList.remove('is-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* scroll spy */
  var navLinks = [].slice.call(document.querySelectorAll('.nav a'));
  var targets = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  function spy() {
    var best = -1, y = window.scrollY + 120;
    targets.forEach(function (t, i) {
      if (t && t.offsetTop <= y) best = i;
    });
    navLinks.forEach(function (a, i) { a.classList.toggle('is-active', i === best); });
  }

  /* reveal */
  var reveals = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduce) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* KPI count-up */
  function fmt(n, dec, comma) {
    var s = dec ? n.toFixed(dec) : String(Math.round(n));
    if (comma) {
      var p = s.split('.');
      p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      s = p.join('.');
    }
    return s;
  }
  function animate(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var comma = el.getAttribute('data-format') === 'comma';
    var suffix = el.getAttribute('data-suffix') || '';
    var prefix = el.getAttribute('data-prefix') || '';
    if (isNaN(target)) return;
    if (reduce) { el.textContent = prefix + fmt(target, dec, comma) + suffix; return; }
    var dur = 1000, start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = prefix + fmt(target * (1 - Math.pow(1 - p, 3)), dec, comma) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = prefix + fmt(target, dec, comma) + suffix;
    }
    requestAnimationFrame(step);
  }
  var nums = [].slice.call(document.querySelectorAll('[data-count]'));
  if ('IntersectionObserver' in window) {
    var no = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { animate(en.target); no.unobserve(en.target); } });
    }, { threshold: 0.4 });
    nums.forEach(function (el) { no.observe(el); });
  } else { nums.forEach(animate); }

  /* work images: show the shot once it actually loads, otherwise keep the placeholder */
  [].slice.call(document.querySelectorAll('.media')).forEach(function (box) {
    var img = box.querySelector('.shot');
    if (!img) return;
    function ok() { box.classList.add('has-shot'); }
    if (img.complete && img.naturalWidth > 0) ok();
    else {
      img.addEventListener('load', ok);
      img.addEventListener('error', function () { box.classList.remove('has-shot'); });
    }
  });

  /* ---------- video slots ----------
     Each project container holds its own slot. Drop <slug>.mp4 at the repo
     root and the slot turns into a working play button on the next load. */
  [].slice.call(document.querySelectorAll('.vslot')).forEach(function (slot) {
    var src = slot.getAttribute('data-video');
    var poster = slot.getAttribute('data-poster');
    function showPoster() {
      if (!poster || slot.classList.contains('has-poster')) return;
      var el = document.createElement('img');
      el.className = 'vslot-poster';
      el.alt = '';
      el.src = poster;
      slot.insertBefore(el, slot.firstChild);
      slot.classList.add('has-poster');
    }
    if (!src) return;
    fetch(src, { method: 'HEAD', cache: 'no-store' }).then(function (res) {
      var type = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok) return;
      if (type && type.indexOf('video') !== 0 && type.indexOf('octet-stream') === -1) return;
      slot.classList.remove('is-pending');
      slot.classList.add('is-ready');
      showPoster();
      var hit = slot.querySelector('.vslot-hit');
      var note = slot.querySelector('.vslot-note');
      if (hit) { hit.setAttribute('aria-disabled', 'false'); hit.disabled = false; }
      if (note) note.textContent = 'Play video';
    }).catch(function () { /* offline or file://: stay pending */ });
  });

  /* ---------- viewer ---------- */
  var viewer = document.getElementById('viewer');
  var vm = document.getElementById('viewerMedia');
  var vcap = document.getElementById('viewerCaption');
  var vclose = document.getElementById('viewerClose');
  var lastFocus = null;

  function openViewer(node, caption) {
    if (!viewer) return;
    lastFocus = document.activeElement;
    vm.innerHTML = '';
    vm.appendChild(node);
    if (vcap) vcap.textContent = caption || '';
    viewer.hidden = false;
    document.body.classList.add('viewer-open');
    if (vclose) vclose.focus();
  }
  function closeViewer() {
    if (!viewer || viewer.hidden) return;
    var v = vm.querySelector('video');
    if (v) v.pause();
    viewer.hidden = true;
    vm.innerHTML = '';
    document.body.classList.remove('viewer-open');
    if (lastFocus) lastFocus.focus();
  }
  if (viewer) {
    if (vclose) vclose.addEventListener('click', closeViewer);
    viewer.addEventListener('click', function (e) { if (e.target === viewer) closeViewer(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeViewer(); });
  }

  /* certificate images */
  [].slice.call(document.querySelectorAll('.cert-btn')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var img = new Image();
      img.src = btn.getAttribute('data-img');
      img.alt = btn.querySelector('img') ? btn.querySelector('img').alt : '';
      openViewer(img, btn.getAttribute('data-caption'));
    });
  });

  /* work figures (charts) open larger too */
  [].slice.call(document.querySelectorAll('.media[data-full]')).forEach(function (fig) {
    fig.style.cursor = 'zoom-in';
    fig.addEventListener('click', function () {
      var img = new Image();
      img.src = fig.getAttribute('data-full');
      img.alt = fig.querySelector('.shot') ? fig.querySelector('.shot').alt : '';
      openViewer(img, fig.getAttribute('data-caption'));
    });
  });

  /* video buttons */
  [].slice.call(document.querySelectorAll('.vslot-hit')).forEach(function (hit) {
    hit.addEventListener('click', function () {
      var slot = hit.closest('.vslot');
      if (!slot || !slot.classList.contains('is-ready')) return;
      var v = document.createElement('video');
      v.src = slot.getAttribute('data-video');
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      openViewer(v, slot.getAttribute('data-caption'));
    });
  });

  /* DAX copy buttons */
  [].slice.call(document.querySelectorAll('.dax-copy')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var box = btn.closest('.dax-m');
      var code = box ? box.querySelector('code') : null;
      if (!code) return;
      var text = code.textContent;
      function done() {
        btn.textContent = 'Copied';
        btn.classList.add('is-done');
        setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('is-done'); }, 1600);
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta); done();
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else { fallback(); }
    });
  });

  /* ---------- certificate rail ---------- */
  [].slice.call(document.querySelectorAll('.rail-btn')).forEach(function (btn) {
    var rail = document.getElementById(btn.getAttribute('data-rail'));
    if (!rail) return;
    btn.addEventListener('click', function () {
      var card = rail.querySelector('.cert');
      var step = card ? card.getBoundingClientRect().width + 14 : 320;
      rail.scrollBy({ left: step * parseInt(btn.getAttribute('data-dir'), 10), behavior: 'smooth' });
    });
  });

  /* copy email */
  [].slice.call(document.querySelectorAll('[data-copy]')).forEach(function (el) {
    function doCopy(e) {
      e.preventDefault();
      e.stopPropagation();
      var text = el.getAttribute('data-copy');
      var done = function () {
        var old = el.textContent;
        el.textContent = 'Copied';
        setTimeout(function () { el.textContent = old; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else { done(); }
    }
    el.addEventListener('click', doCopy);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') doCopy(e); });
  });

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  onScroll();
})();
