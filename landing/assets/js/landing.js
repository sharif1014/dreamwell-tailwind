/* Dreamwell – template landing page (landing/index.html). Vanilla JS, no dependencies. */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('lp_js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /*---------- Inner pages: data ----------*/
  // [file, title, category]  – screenshot: assets/img/<file>.jpg
  var PAGES = [
    ['property-grid', 'Grid – Left Sidebar', 'listing'],
    ['property-grid-right', 'Grid – Right Sidebar', 'listing'],
    ['property-grid-full', 'Grid – Full Width', 'listing'],
    ['property-list', 'List View', 'listing'],
    ['property-map', 'Map View', 'listing'],
    ['property-half-map', 'Half Map – Grid', 'listing'],
    ['property-half-map-list', 'Half Map – List', 'listing'],
    ['property-details', 'Property Details V1', 'property'],
    ['property-details-v2', 'Property Details V2', 'property'],
    ['property-details-v3', 'Property Details V3', 'property'],
    ['property-details-v4', 'Property Details V4', 'property'],
    ['compare', 'Compare Properties', 'property'],
    ['about', 'About Us', 'company'],
    ['agents', 'Our Agents', 'company'],
    ['agent-details', 'Agent Details', 'company'],
    ['pricing', 'Pricing Plans', 'company'],
    ['faq', 'FAQ', 'company'],
    ['testimonials', 'Testimonials', 'company'],
    ['contact', 'Contact', 'company'],
    ['blog', 'Blog', 'company'],
    ['blog-details', 'Blog Details', 'company'],
    ['login', 'Login', 'account'],
    ['sign-up', 'Sign Up', 'account'],
    ['forgot-password', 'Forgot Password', 'account'],
    ['invoice', 'Invoice', 'account'],
    ['404', '404 Error', 'utility'],
    ['coming-soon', 'Coming Soon', 'utility'],
    ['terms', 'Terms & Conditions', 'utility'],
    ['privacy', 'Privacy Policy', 'utility']
  ];

  var grid = document.getElementById('lpPages');
  if (grid) {
    var frag = document.createDocumentFragment();
    PAGES.forEach(function (p) {
      var a = document.createElement('a');
      a.className = 'lp_page lp_scroll';
      a.href = 'https://html.laralink.com/dreamwell/bootstrap/' + p[0] + '.html';
      a.target = '_blank';
      a.rel = 'noopener';
      a.dataset.cat = p[2];
      a.innerHTML =
        '<div class="lp_frame"><div class="lp_frame_bar"><span></span><span></span><span></span><em></em></div>' +
        '<div class="lp_screen"><img loading="lazy" width="600" height="1125" alt=""></div></div>' +
        '<h3><span></span><i class="fa-solid fa-arrow-right"></i></h3>';
      a.querySelector('em').textContent = p[0] + '.html';
      var img = a.querySelector('img');
      img.src = 'assets/img/' + p[0] + '.jpg';
      img.alt = p[1] + ' page preview';
      a.querySelector('h3 span').textContent = p[1];
      frag.appendChild(a);
    });
    grid.appendChild(frag);

    // counts on filter buttons
    document.querySelectorAll('[data-count-for]').forEach(function (el) {
      var cat = el.dataset.countFor;
      el.textContent = cat === 'all' ? PAGES.length : PAGES.filter(function (p) { return p[2] === cat; }).length;
    });

    /*---------- Inner pages: filter ----------*/
    var buttons = document.querySelectorAll('.lp_filter button');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.dataset.filter;
        buttons.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        grid.querySelectorAll('.lp_page').forEach(function (card, i) {
          var show = cat === 'all' || card.dataset.cat === cat;
          card.classList.toggle('lp_hidden', !show);
          if (show && !reduceMotion) {
            card.classList.add('lp_enter');
            setTimeout(function () { card.classList.remove('lp_enter'); }, 30 + i * 15);
          }
        });
      });
    });
  }

  /*---------- Dashboard switcher ----------*/
  var dashList = document.getElementById('lpDashList');
  var dashImg = document.getElementById('lpDashImg');
  if (dashList && dashImg) {
    var dashUrl = document.getElementById('lpDashUrl');
    var dashOpen = document.getElementById('lpDashOpen');
    var dashBtns = dashList.querySelectorAll('button');
    // warm the cache so switching feels instant
    var preloaded = false;
    var preload = function () {
      if (preloaded) return;
      preloaded = true;
      dashBtns.forEach(function (b) { new Image().src = 'assets/img/' + b.dataset.shot + '.jpg'; });
    };
    dashList.addEventListener('pointerenter', preload);
    dashList.addEventListener('focusin', preload);

    // Clip-path reveal: the new screen grows as a circle from the edge
    // next to the clicked tab, on top of the current one. When it has
    // covered the frame it becomes the base image and the layer is removed.
    var dashScreen = dashImg.parentElement;
    var layer = null;
    var settle = function () {
      if (!layer) return;
      var old = layer;
      layer = null;
      dashImg.src = old.getAttribute('src');
      dashImg.alt = old.alt;
      // keep the top layer until the base image has decoded, so there is no blank frame
      var drop = function () { old.remove(); };
      setTimeout(drop, 400); // safety net if decode() never settles
      if (dashImg.decode) dashImg.decode().then(drop, drop);
    };
    var show = function (btn) {
      if (btn.classList.contains('active')) return;
      dashBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
      dashUrl.textContent = 'dreamwell / ' + btn.dataset.url;
      dashOpen.href = 'https://html.laralink.com/dreamwell/bootstrap/' + btn.dataset.url;

      var src = 'assets/img/' + btn.dataset.shot + '.jpg';
      var alt = btn.textContent.trim() + ' dashboard page preview';
      settle(); // finish a reveal that is still running
      if (reduceMotion) { dashImg.src = src; dashImg.alt = alt; return; }

      // start the circle at the screen edge level with the clicked tab
      var box = dashScreen.getBoundingClientRect();
      var tab = btn.getBoundingClientRect();
      var rtl = document.documentElement.dir === 'rtl';
      var y = Math.min(100, Math.max(0, ((tab.top + tab.height / 2 - box.top) / box.height) * 100));

      var next = new Image();
      next.className = 'lp_dash_next';
      next.alt = alt;
      next.style.setProperty('--cx', rtl ? '100%' : '0%');
      next.style.setProperty('--cy', y + '%');
      layer = next;
      next.onload = function () {
        if (layer !== next) return;
        dashScreen.appendChild(next);
        next.getBoundingClientRect(); // commit the start state
        next.classList.add('lp_reveal');
      };
      var done = function () {
        if (layer !== next) return;
        settle();
      };
      next.addEventListener('transitionend', function (e) {
        if (e.propertyName === 'clip-path') done();
      });
      // fallback: transitionend can be skipped (background tab, interrupted transition)
      next.addEventListener('load', function () { setTimeout(done, 1000); });
      next.src = src;
    };
    dashBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { show(btn); });
    });
  }

  /*---------- Light / dark compare ----------*/
  var compare = document.getElementById('lpCompare');
  if (compare) {
    var range = compare.querySelector('input');
    var setPos = function () { compare.style.setProperty('--pos', range.value + '%'); };
    range.addEventListener('input', setPos);
    setPos();
  }

  /*---------- Hero stack tilt ----------*/
  var stack = document.querySelector('[data-tilt]');
  if (stack && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    var inner = stack.querySelector('.lp_stack_in');
    stack.addEventListener('pointermove', function (e) {
      var r = stack.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      inner.style.setProperty('--rx', (52 - y * 10) + 'deg');
      inner.style.setProperty('--rz', (-38 + x * 12) + 'deg');
    });
    stack.addEventListener('pointerleave', function () {
      inner.style.removeProperty('--rx');
      inner.style.removeProperty('--rz');
    });
  }

  /*---------- Counters ----------*/
  var runCounter = function (el) {
    var to = parseInt(el.dataset.count, 10);
    var suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = to + suffix; return; }
    var start = null;
    var step = function (t) {
      if (!start) start = t;
      var k = Math.min((t - start) / 1400, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /*---------- Reveal on scroll ----------*/
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('lp_in');
        entry.target.querySelectorAll('[data-count]').forEach(runCounter);
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('lp_in'); });
  }

  /*---------- Header, active nav, back to top ----------*/
  var header = document.querySelector('.lp_header');
  var topBtn = document.getElementById('lpTop');
  var navLinks = document.querySelectorAll('.lp_nav a');
  var sections = Array.prototype.map.call(navLinks, function (a) {
    return document.querySelector(a.getAttribute('href'));
  });
  var onScroll = function () {
    var y = window.scrollY;
    header.classList.toggle('lp_scrolled', y > 20);
    topBtn.classList.toggle('lp_show', y > 600);
    var current = -1;
    sections.forEach(function (s, i) {
      if (s && s.getBoundingClientRect().top < window.innerHeight * 0.4) current = i;
    });
    navLinks.forEach(function (a, i) { a.classList.toggle('active', i === current); });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  topBtn.addEventListener('click', function () { window.scrollTo({ top: 0 }); });

  var year = document.getElementById('lpYear');
  if (year) year.textContent = new Date().getFullYear();
})();
