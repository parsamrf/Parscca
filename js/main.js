/* ============================================================
   PARS CONSTRUCTION LLC — interactions
   - Hash router: top-bar tabs swap "pages" (no reload, clean home)
   - Living background: parallax grid + cursor spotlight
   - Project slideshow: autoplay, thumbnails, swipe, keyboard, lightbox
   - Service-area map: switch between Bay Area cities
   - Services panel, FAQ, counters, contact form
   ============================================================ */
(function () {
  'use strict';

  /* Where contact-form submissions go. Leave "" for demo mode
     (validates and confirms locally). Point at Formspree / your API to send. */
  var ENDPOINT = "";

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     LIVING BACKGROUND
     ============================================================ */
  var bgGrid = $('#bgGrid'), bgSpot = $('#bgSpot');
  if (bgGrid && !reduced && window.matchMedia('(hover:hover)').matches) {
    var tick = false;
    window.addEventListener('mousemove', function (e) {
      if (tick) return;
      tick = true;
      requestAnimationFrame(function () {
        var dx = (e.clientX / window.innerWidth - 0.5);
        var dy = (e.clientY / window.innerHeight - 0.5);
        bgGrid.style.setProperty('--par-x', (dx * -26).toFixed(1) + 'px');
        bgGrid.style.setProperty('--par-y', (dy * -26).toFixed(1) + 'px');
        if (bgSpot) {
          bgSpot.classList.add('on');
          bgSpot.style.setProperty('--spot-x', e.clientX + 'px');
          bgSpot.style.setProperty('--spot-y', e.clientY + 'px');
        }
        tick = false;
      });
    }, { passive: true });
  }

  /* ============================================================
     ROUTER
     ============================================================ */
  var pages = $$('.page');
  var navLinks = $$('[data-nav]');
  var validPages = pages.map(function (p) { return p.getAttribute('data-page'); });

  var SHEETS = { home:'A-001', services:'S-100', projects:'A-200', about:'A-300', contact:'A-400' };
  var TITLES = {
    home:'Pars Construction LLC | Remodeling & New Construction, Bay Area',
    services:'Services | Pars Construction LLC',
    projects:'Projects | Pars Construction LLC',
    about:'About | Pars Construction LLC',
    contact:'Contact | Pars Construction LLC'
  };

  function showPage(id, push) {
    if (validPages.indexOf(id) === -1) id = 'home';

    pages.forEach(function (p) {
      p.classList.toggle('is-active', p.getAttribute('data-page') === id);
    });
    navLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === id);
    });

    var rail = $('#railSheet');
    if (rail) rail.textContent = 'SHEET ' + (SHEETS[id] || 'A-000');

    initReveals();
    if (id === 'about') runCounters();
    if (id === 'home') triggerHeroDraw();
    if (id === 'projects') { show.start(); } else { show.stop(); }

    window.scrollTo({ top: 0, behavior: push ? 'smooth' : 'auto' });
    closeNav();

    if (push && ('#/' + id) !== window.location.hash) {
      history.pushState(null, '', '#/' + id);
    }
    document.title = (TITLES[id] || 'Pars Construction LLC');
  }

  function routeFromHash() {
    var h = window.location.hash.replace(/^#\/?/, '') || 'home';
    showPage(h, false);
  }

  navLinks.forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      showPage(a.getAttribute('data-nav'), true);
    });
  });
  window.addEventListener('popstate', routeFromHash);

  /* ============================================================
     MASTHEAD + mobile nav
     ============================================================ */
  var mast = $('#masthead');
  window.addEventListener('scroll', function () {
    mast.classList.toggle('scrolled', window.scrollY > 12);
  }, { passive: true });

  var burger = $('#burger'), nav = $('#nav');
  function closeNav() {
    if (nav) {
      nav.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    }
  }
  if (burger) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ============================================================
     HERO house line-draw
     ============================================================ */
  var heroSvg = $('#heroDraw');
  function triggerHeroDraw() {
    if (!heroSvg) return;
    heroSvg.classList.remove('go');
    void heroSvg.getBoundingClientRect();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { heroSvg.classList.add('go'); });
    });
  }

  /* ============================================================
     PROJECT SLIDESHOW
     ============================================================ */
  var show = (function () {
    var stage   = $('#showStage');
    if (!stage) return { start: function(){}, stop: function(){} };

    var slides  = $$('.show__slide', stage);
    var capEl   = $('#showCap');
    var countEl = $('#showCount');
    var barEl   = $('#showBar');
    var thumbEl = $('#showThumbs');
    var dotsEl  = $('#showDots');
    var i = 0, timer = null, rafId = null, startedAt = 0, running = false;
    var DUR = 5600;

    var pad = function (n) { return (n < 10 ? '0' : '') + n; };

    /* build thumbnails + dots from the slides themselves */
    slides.forEach(function (s, n) {
      var full = $('.show__img', s).getAttribute('src');
      var thumbSrc = full.replace(/\/work\//, '/work/thumb-');

      var t = document.createElement('button');
      t.className = 'show__thumb' + (n === 0 ? ' on' : '');
      t.setAttribute('aria-label', 'Photo ' + (n + 1) + ': ' + s.dataset.title);
      t.innerHTML = '<img src="' + thumbSrc + '" alt="" loading="lazy">';
      t.addEventListener('click', function () { go(n, true); });
      thumbEl.appendChild(t);

      var d = document.createElement('button');
      d.className = 'show__dot' + (n === 0 ? ' on' : '');
      d.setAttribute('aria-label', 'Go to photo ' + (n + 1));
      d.addEventListener('click', function () { go(n, true); });
      dotsEl.appendChild(d);
    });

    var thumbs = $$('.show__thumb', thumbEl);
    var dots   = $$('.show__dot', dotsEl);

    function paint() {
      var s = slides[i];
      slides.forEach(function (el, n) { el.classList.toggle('on', n === i); });
      thumbs.forEach(function (el, n) { el.classList.toggle('on', n === i); });
      dots.forEach(function (el, n) { el.classList.toggle('on', n === i); });
      capEl.innerHTML =
        '<span class="show__stagebadge">' + s.dataset.stage + '</span>' +
        '<h3>' + s.dataset.title + '</h3>' +
        '<p>' + s.dataset.desc + '</p>';
      countEl.textContent = pad(i + 1) + ' / ' + pad(slides.length);
      // keep the active thumbnail in view
      if (thumbs[i]) {
        var t = thumbs[i], strip = thumbEl;
        var left = t.offsetLeft - strip.clientWidth / 2 + t.clientWidth / 2;
        strip.scrollTo({ left: left, behavior: 'smooth' });
      }
      if (lb.classList.contains('on')) paintLightbox();
    }

    function go(n, manual) {
      i = (n + slides.length) % slides.length;
      paint();
      if (manual) restart();
    }
    function next(manual) { go(i + 1, manual); }
    function prev(manual) { go(i - 1, manual); }

    /* autoplay + progress bar */
    function loop(ts) {
      if (!running) return;
      if (!startedAt) startedAt = ts;
      var p = Math.min((ts - startedAt) / DUR, 1);
      barEl.style.width = (p * 100) + '%';
      if (p >= 1) { startedAt = 0; go(i + 1); }
      rafId = requestAnimationFrame(loop);
    }
    function start() {
      if (reduced || running || slides.length < 2) return;
      running = true; startedAt = 0;
      rafId = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    }
    function restart() { stop(); barEl.style.width = '0%'; start(); }

    $('#showNext').addEventListener('click', function (e) { e.stopPropagation(); next(true); });
    $('#showPrev').addEventListener('click', function (e) { e.stopPropagation(); prev(true); });

    stage.addEventListener('mouseenter', stop);
    stage.addEventListener('mouseleave', function () { if ($('.page.is-active').dataset.page === 'projects') start(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else if ($('.page.is-active') && $('.page.is-active').dataset.page === 'projects') start();
    });

    /* keyboard */
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); next(true); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); prev(true); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(); }
    });

    /* swipe */
    var x0 = null;
    stage.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; stop(); }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) { dx < 0 ? next(true) : prev(true); }
      x0 = null;
    }, { passive: true });

    /* ---- lightbox ---- */
    var lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
    function paintLightbox() {
      var s = slides[i], img = $('.show__img', s);
      lbImg.src = img.getAttribute('src');
      lbImg.alt = img.getAttribute('alt') || '';
      lbCap.textContent = s.dataset.stage + '  //  ' + s.dataset.title + '  //  ' + pad(i + 1) + ' of ' + pad(slides.length);
    }
    function openLightbox() { paintLightbox(); lb.classList.add('on'); document.body.style.overflow = 'hidden'; stop(); }
    function closeLightbox() { lb.classList.remove('on'); document.body.style.overflow = ''; }

    stage.addEventListener('click', openLightbox);
    $('#showExpand').addEventListener('click', function (e) { e.stopPropagation(); openLightbox(); });
    $('#lbClose').addEventListener('click', closeLightbox);
    $('#lbNext').addEventListener('click', function (e) { e.stopPropagation(); next(); });
    $('#lbPrev').addEventListener('click', function (e) { e.stopPropagation(); prev(); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === lbImg) closeLightbox(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    });

    paint();
    return { start: start, stop: stop };
  })();

  /* ============================================================
     PROJECT CATEGORY FILTER
     (only the live categories are enabled; the rest are disabled
      until their photos are added)
     ============================================================ */
  $$('.filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.hasAttribute('disabled')) return;
      var f = btn.getAttribute('data-filter');
      $$('.filter').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      $$('.proj').forEach(function (p) {
        p.style.display = (p.getAttribute('data-cat') === f) ? '' : 'none';
      });
    });
  });

  /* ============================================================
     SERVICE-AREA MAP — switch between Bay Area cities
     ============================================================ */
  var mapFrame = $('#mapFrame'), mapOpen = $('#mapOpen');
  $$('.mapchip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      $$('.mapchip').forEach(function (c) { c.classList.remove('on'); });
      chip.classList.add('on');
      var q = encodeURIComponent(chip.getAttribute('data-q'));
      var z = chip.getAttribute('data-z') || '11';
      mapFrame.src = 'https://www.google.com/maps?q=' + q + '&z=' + z + '&output=embed';
      if (mapOpen) mapOpen.href = 'https://www.google.com/maps/place/' + q;
    });
  });

  /* ============================================================
     SERVICES — detail panel
     ============================================================ */
  var svcData = {
    kitchen: {
      code: 'S-101', tag: 'Remodeling', img: './.static/work/04-kitchen.jpg',
      title: 'Kitchen Remodeling',
      body: 'Full kitchen transformations, from layout and cabinetry to countertops, lighting, and plumbing. We handle design, demolition, and finish so the space works as good as it looks.',
      points: ['Custom cabinetry and islands', 'Countertops, tile, and backsplash', 'Lighting, electrical, and plumbing', 'Flooring and finish carpentry']
    },
    bath: {
      code: 'S-102', tag: 'Remodeling', img: './.static/work/07-bathroom.jpg',
      title: 'Bathroom Remodeling',
      body: 'Bathrooms rebuilt from the studs out, with waterproofing done right, fixtures that last, and finishes that feel like a retreat. Small powder rooms to full primary suites.',
      points: ['Walk-in showers and tubs', 'Tile, vanities, and fixtures', 'Waterproofing and tile-ready systems', 'Ventilation, lighting, and heated floors']
    },
    full: {
      code: 'S-103', tag: 'Whole Home', img: './.static/work/05-living-kitchen.jpg',
      title: 'Full-Home Remodeling',
      body: 'Whole-house renovations under one roof, with one team from design through the final walkthrough, so nothing gets lost in the handoff between a designer and a builder who never met.',
      points: ['Open-concept reconfiguration', 'Structural and load-bearing changes', 'Additions and second stories', 'Full interior and exterior finishes']
    },
    residential: {
      code: 'S-104', tag: 'New Build', img: './.static/work/02-framing-exterior.jpg',
      title: 'New Residential Construction',
      body: 'Ground-up homes and ADUs built to your plans, from foundation to roofline. Clear schedules, quality framing, and a clean site from the first stake to the final inspection.',
      points: ['Custom single-family homes', 'ADUs and guest houses', 'Foundations, framing, and roofing', 'Permitting and inspections handled']
    },
    commercial: {
      code: 'S-105', tag: 'Commercial', img: '',
      title: 'Commercial Projects',
      body: 'Tenant improvements and commercial build-outs that respect your timeline and your customers. Retail, office, and hospitality spaces delivered on schedule.',
      points: ['Tenant improvements and build-outs', 'Retail, office, and restaurant spaces', 'ADA and code compliance', 'After-hours scheduling available']
    }
  };

  var panel = $('#svcPanel');
  function renderSvc(key) {
    var d = svcData[key];
    if (!d || !panel) return;
    var media = d.img
      ? '<div class="svc__panelimg"><img src="' + d.img + '" alt="' + d.title + ' example" loading="lazy"></div>'
      : '<div class="svc__panelimg">PHOTO / RENDER &middot; ' + d.tag.toUpperCase() + '</div>';
    panel.innerHTML =
      media +
      '<span class="p-tag">' + d.code + ' &middot; ' + d.tag + '</span>' +
      '<h3>' + d.title + '</h3>' +
      '<p>' + d.body + '</p>' +
      '<ul>' + d.points.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>';
  }
  $$('.svc__item').forEach(function (item) {
    function activate() {
      $$('.svc__item').forEach(function (i) { i.classList.remove('active'); });
      item.classList.add('active');
      renderSvc(item.getAttribute('data-svc'));
    }
    item.addEventListener('mouseenter', activate);
    item.addEventListener('click', activate);
    item.addEventListener('focus', activate);
  });

  /* ============================================================
     FAQ accordion
     ============================================================ */
  $$('.faq__q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.closest('.faq__item');
      var ans = $('.faq__a', item);
      var open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
      ans.style.maxHeight = open ? ans.scrollHeight + 'px' : 0;
    });
  });

  /* ============================================================
     Animated counters (About page)
     ============================================================ */
  var counted = false;
  function runCounters() {
    if (counted) return;
    counted = true;
    $$('[data-count]').forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var start = null, dur = 1400;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target;
      }
      requestAnimationFrame(step);
    });
  }

  /* ============================================================
     Reveal on scroll (re-scanned per page switch)
     ============================================================ */
  var revealObserver;
  function initReveals() {
    if (!('IntersectionObserver' in window)) {
      $$('[data-reveal]').forEach(function (el) { el.classList.add('in'); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); revealObserver.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    }
    $$('.page.is-active [data-reveal]:not(.in)').forEach(function (el) { revealObserver.observe(el); });
  }

  /* ============================================================
     Contact form
     ============================================================ */
  var form = $('#quoteForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = $('#formStatus');
      var name = $('#f-name').value.trim();
      var email = $('#f-email').value.trim();
      status.className = 'form__status';

      if (!name || !email) {
        status.textContent = 'Please add your name and email so we can reply.';
        status.classList.add('err'); return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.textContent = 'That email does not look right, mind checking it?';
        status.classList.add('err'); return;
      }

      if (!ENDPOINT) {
        status.textContent = 'Thanks, ' + name.split(' ')[0] + '! This demo is not wired to send yet. Add your form endpoint to go live.';
        status.classList.add('ok'); form.reset(); return;
      }

      status.textContent = 'Sending...';
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries()))
      }).then(function (r) {
        if (r.ok) { status.textContent = 'Thanks, ' + name.split(' ')[0] + '! We will be in touch shortly.'; status.classList.add('ok'); form.reset(); }
        else throw new Error();
      }).catch(function () {
        status.textContent = 'Something went wrong. Please call us or try again.'; status.classList.add('err');
      });
    });
  }

  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* ============================================================
     Boot
     ============================================================ */
  renderSvc('kitchen');
  routeFromHash();
  window.addEventListener('load', triggerHeroDraw);
})();
