/* Ahmed Okba — portfolio interactions
   Small, dependency-free: reveal on scroll, KPI count-up, nav state,
   media viewer, video slot detection, copy-email. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header state ---------- */
  var head = document.querySelector('.site-head');
  var onScroll = function () {
    if (!head) return;
    head.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  function closeMenu() {
    document.body.classList.remove('nav-open');
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'Open menu');
    }
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduce) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          ro.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- KPI count-up ---------- */
  function fmt(n, dec, useComma) {
    var s = dec ? n.toFixed(dec) : String(Math.round(n));
    if (useComma) {
      var parts = s.split('.');
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      s = parts.join('.');
    }
    return s;
  }
  function animate(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var comma = el.getAttribute('data-format') === 'comma';
    var suffix = el.getAttribute('data-suffix') || '';
    if (isNaN(target)) return;
    if (reduce) { el.textContent = fmt(target, dec, comma) + suffix; return; }
    el.textContent = fmt(0, dec, comma) + suffix;
    var dur = 1100, start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased, dec, comma) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = fmt(target, dec, comma) + suffix;
    }
    requestAnimationFrame(step);
  }
  var nums = [].slice.call(document.querySelectorAll('[data-count]'));
  if ('IntersectionObserver' in window) {
    var no = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { animate(en.target); no.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    nums.forEach(function (el) { no.observe(el); });
  } else {
    nums.forEach(animate);
  }

  /* ---------- image media: show the shot once it loads ---------- */
  [].slice.call(document.querySelectorAll('.media .shot')).forEach(function (img) {
    var box = img.closest('.media');
    function ok() { box.classList.add('has-shot'); }
    if (img.complete && img.naturalWidth > 0) ok();
    else {
      img.addEventListener('load', ok);
      img.addEventListener('error', function () {
        /* No file yet: the placeholder stays and the card reads as finished. */
        box.classList.remove('has-shot');
      });
    }
  });

  /* ---------- video slots ----------
     A button stays hidden until its video file exists, so a card with no
     video looks finished. Drop the .mp4 at the data-video path and the
     button appears on the next load. */
  [].slice.call(document.querySelectorAll('[data-video]')).forEach(function (btn) {
    var src = btn.getAttribute('data-video');
    if (!src) return;
    fetch(src, { method: 'HEAD', cache: 'no-store' })
      .then(function (res) {
        var type = res.headers.get('content-type') || '';
        if (res.ok && (type.indexOf('video') === 0 || type === 'application/octet-stream' || type === '')) {
          btn.hidden = false;
        }
      })
      .catch(function () { /* file:// or offline: leave it hidden */ });
  });

  /* ---------- media viewer (certificates + videos) ---------- */
  var viewer = document.getElementById('viewer');
  var viewerMedia = document.getElementById('viewerMedia');
  var viewerCaption = document.getElementById('viewerCaption');
  var viewerClose = document.getElementById('viewerClose');
  var lastFocus = null;

  function openViewer(node, caption) {
    if (!viewer) return;
    lastFocus = document.activeElement;
    viewerMedia.innerHTML = '';
    viewerMedia.appendChild(node);
    viewerCaption.innerHTML = caption || '';
    viewer.hidden = false;
    document.body.classList.add('viewer-open');
    if (viewerClose) viewerClose.focus();
  }
  function closeViewer() {
    if (!viewer || viewer.hidden) return;
    viewer.hidden = true;
    document.body.classList.remove('viewer-open');
    viewerMedia.innerHTML = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (viewerClose) viewerClose.addEventListener('click', closeViewer);
  if (viewer) {
    viewer.addEventListener('click', function (e) {
      if (e.target === viewer) closeViewer();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeViewer();
    });
  }

  [].slice.call(document.querySelectorAll('.media[data-full]')).forEach(function (fig) {
    fig.addEventListener('click', function () {
      if (!fig.classList.contains('has-shot')) return;
      var img = document.createElement('img');
      img.src = fig.getAttribute('data-full');
      img.alt = fig.querySelector('img') ? fig.querySelector('img').alt : '';
      openViewer(img, fig.getAttribute('data-caption'));
    });
  });

  [].slice.call(document.querySelectorAll('.cert-btn')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var img = document.createElement('img');
      img.src = btn.getAttribute('data-img');
      img.alt = btn.querySelector('img') ? btn.querySelector('img').alt : '';
      openViewer(img, btn.getAttribute('data-caption'));
    });
  });

  [].slice.call(document.querySelectorAll('.video-btn')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var video = document.createElement('video');
      video.src = btn.getAttribute('data-video');
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.setAttribute('preload', 'metadata');
      var poster = btn.getAttribute('data-poster');
      if (poster) video.poster = poster;
      openViewer(video, btn.getAttribute('data-caption'));
    });
  });

  /* ---------- copy email ---------- */
  [].slice.call(document.querySelectorAll('[data-copy]')).forEach(function (el) {
    function copy(e) {
      e.preventDefault();
      e.stopPropagation();
      var value = el.getAttribute('data-copy');
      var done = function () {
        var old = el.textContent;
        el.textContent = 'Copied';
        setTimeout(function () { el.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done, done);
      } else {
        var t = document.createElement('textarea');
        t.value = value;
        document.body.appendChild(t);
        t.select();
        try { document.execCommand('copy'); } catch (err) {}
        document.body.removeChild(t);
        done();
      }
    }
    el.addEventListener('click', copy);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') copy(e);
    });
  });

  /* ---------- nav scroll-spy ---------- */
  var sections = [].slice.call(document.querySelectorAll('main section[id]'));
  var navLinks = [].slice.call(document.querySelectorAll('.nav a'));
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    navLinks.forEach(function (a) {
      map[a.getAttribute('href').slice(1)] = a;
    });
    var clearAll = function () {
      navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
    };
    window.addEventListener('scroll', function () {
      if (window.scrollY < 240) clearAll();
    }, { passive: true });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var link = map[en.target.id];
        if (!link) return;
        if (en.isIntersecting) {
          navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
          link.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (map[s.id]) so.observe(s); });
  }

  /* ---------- year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
