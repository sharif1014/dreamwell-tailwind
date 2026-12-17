(function () {
  "use strict";

  /*
  |--------------------------------------------------------------------------
  | Template Name:Dreamwell
  | Author: Laralink
  | Version: 1.0.0
  |--------------------------------------------------------------------------
  |--------------------------------------------------------------------------
  | TABLE OF CONTENTS:
  |--------------------------------------------------------------------------
  |
  | 00. Helpers
  | 01. Preloader
  | 02. Mobile Menu
  | 03. Sticky Header
  | 04. Dynamic Background
  | 05. Accordion
  | 06. Review
  | 07. Tabs
  | 08. Swiper Slider
  | 09. Counter Animation
  | 10. Ecommerce
  | 11. List And Grid View
  | 12. Light Gallery
  | 13. Modal Video
  | 14. Scroll Up
  | 15. Smooth Page Scroll
  | 16. Scroll Animation (AOS)
  | 17. Custom Select (Tom Select)
  | 18. Date Picker (flatpickr)
  | 19. Storage Helpers & Toast
  | 20. Wishlist (Heart Button)
  | 21. Compare Properties
  | 22. Mortgage Calculator
  | 23. Pricing Billing Switch
  | 24. Live Filter (Agents)
  | 25. Countdown (Coming Soon)
  | 26. Scroll Spy (FAQ / Legal)
  | 27. Auth Helpers
  | 28. Leaflet Property Map
  | 29. Simple Tabs, Chips & Segments
  | 30. Affordability Calculator
  | 31. Tour Date Slots & Budget Filter
  | 32. Share, Filter Chips & Map Toggle
  | 33. Dashboard Shell (sidebar, dropdowns)
  | 34. Line Chart (SVG, crosshair tooltip, table view)
  | 35. Dashboard Tables (filter tabs, select all, delete)
  | 36. Add Property Wizard, Uploads & Location Picker
  | 37. Messages
  | 38. Favourites, Profile & Reviews helpers
  | 39. Theme Toggle (light / dark)
  | 40. Filter Drawer (fixed off-canvas filters)
  | 41. Blog Post Editor (write / edit post)
  | 42. Direction Toggle (RTL demo)
  | 43. Header Variants
  */

  /*===============================================================
    00. Helpers
  =================================================================*/
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) =>
    Array.from(context.querySelectorAll(selector));
  const on = (elements, event, handler) =>
    elements.forEach((el) => el.addEventListener(event, handler));
  const siblings = (el) =>
    el.parentElement
      ? Array.from(el.parentElement.children).filter((child) => child !== el)
      : [];
  const isHidden = (el) => getComputedStyle(el).display === "none";

  // Drag a horizontal scroller with the mouse / pen.
  // Adds .cs_drag_ready while it overflows and .is-dragging during a drag.
  function dragScroll(el) {
    if (!el || el.dataset.dragScroll) return;
    el.dataset.dragScroll = "true";
    let startX = 0;
    let startScroll = 0;
    let pressed = false;
    let moved = false;
    const canScroll = () => el.scrollWidth > el.clientWidth + 1;
    const mark = () => el.classList.toggle("cs_drag_ready", canScroll());
    el.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch" || e.button !== 0 || !canScroll()) return;
      // leave form fields alone so typing / text selection still works
      if (e.target.closest("input, textarea, select, [contenteditable]")) return;
      pressed = true;
      moved = false;
      startX = e.clientX;
      startScroll = el.scrollLeft;
    });
    el.addEventListener("pointermove", (e) => {
      if (!pressed) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 4) {
        moved = true;
        el.setPointerCapture(e.pointerId);
        el.classList.add("is-dragging");
        const sel = window.getSelection && window.getSelection();
        if (sel) sel.removeAllRanges();
      }
      if (moved) el.scrollLeft = startScroll - dx;
    });
    const end = () => {
      if (!pressed) return;
      pressed = false;
      el.classList.remove("is-dragging");
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    // swallow the click that ends a drag (no accidental link / button hits)
    el.addEventListener(
      "click",
      (e) => {
        if (!moved) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        moved = false;
      },
      true
    );
    el.addEventListener("dragstart", (e) => e.preventDefault());
    mark();
    window.addEventListener("resize", mark);
    if ("ResizeObserver" in window) new ResizeObserver(mark).observe(el);
  }

  // Display value used when revealing an element hidden by the stylesheet
  function showDisplay(el) {
    const tag = el.tagName.toLowerCase();
    if (tag === "tr") return "table-row";
    if (tag === "li") return "list-item";
    return "block";
  }

  // Vanilla replacement for jQuery slideDown / slideUp / slideToggle
  function slide(el, open, duration = 400) {
    const running = el._csSlide;
    let from = null;
    if (running) {
      const cs = getComputedStyle(el);
      from = {
        height: cs.height,
        paddingTop: cs.paddingTop,
        paddingBottom: cs.paddingBottom,
        marginTop: cs.marginTop,
        marginBottom: cs.marginBottom,
      };
      running.cancel();
      el._csSlide = null;
    } else if (isHidden(el) === !open) {
      return; // already in the requested state
    }

    el.style.display = "";
    if (isHidden(el)) el.style.display = showDisplay(el);

    const cs = getComputedStyle(el);
    const full = {
      height: el.getBoundingClientRect().height + "px",
      paddingTop: cs.paddingTop,
      paddingBottom: cs.paddingBottom,
      marginTop: cs.marginTop,
      marginBottom: cs.marginBottom,
    };
    const collapsed = {
      height: "0px",
      paddingTop: "0px",
      paddingBottom: "0px",
      marginTop: "0px",
      marginBottom: "0px",
    };
    const prevOverflow = el.style.overflow;
    const prevBoxSizing = el.style.boxSizing;
    el.style.overflow = "hidden";
    el.style.boxSizing = "border-box";

    const animation = el.animate(
      open ? [from || collapsed, full] : [from || full, collapsed],
      { duration, easing: "ease" }
    );
    el._csSlide = animation;
    el._csSlideOpen = open;
    animation.onfinish = () => {
      el._csSlide = null;
      el.style.overflow = prevOverflow;
      el.style.boxSizing = prevBoxSizing;
      if (!open) el.style.display = "none";
    };
  }
  const slideDown = (el, duration) => slide(el, true, duration);
  const slideUp = (el, duration) => slide(el, false, duration);
  // while animating, a toggle reverses the current direction
  const slideToggle = (el, duration) =>
    slide(el, el._csSlide ? !el._csSlideOpen : isHidden(el), duration);

  function fadeIn(el, duration = 400) {
    el.style.display = "";
    if (isHidden(el)) el.style.display = showDisplay(el);
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: "ease" });
  }

  function fadeOut(el, duration = 400) {
    const animation = el.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration,
      easing: "ease",
    });
    animation.onfinish = () => {
      el.style.display = "none";
    };
  }

  /*===============================================================
    Scripts initialization
  =================================================================*/
  let lenis = null;

  window.addEventListener("load", function () {
    preloader();
    if (typeof AOS !== "undefined") AOS.refresh();
  });

  document.addEventListener("DOMContentLoaded", function () {
    mainNav();
    stickyHeader();
    dynamicBackground();
    accordian();
    review();
    tabs();
    swiperInit();
    counterInit();
    ecommerce();
    customSelect();
    datePicker();
    listAndGridView();
    lightGallery();
    modalVideo();
    scrollUp();
    smoothScroll();
    wishlist();
    compare();
    mortgageCalculator();
    pricingSwitch();
    liveFilter();
    countdown();
    scrollSpy();
    authHelpers();
    propertyMap();
    simpleTabs();
    affordability();
    tourAndBudget();
    listingTools();
    dashShell();
    lineCharts();
    dashTables();
    dashWizard();
    dashChat();
    dashMisc();
    themeToggle();
    dirToggle();
    megaMenu();
    sideHeader();
    topBar();
    wishlistBadge();
    filterDrawer();
    postEditor();
    aosInit();
  });

  window.addEventListener(
    "scroll",
    function () {
      showScrollUp();
      stickyHeader();
    },
    { passive: true }
  );

  /*===============================================================
    01. Preloader
  =================================================================*/
  function preloader() {
    $$(".cs_preloader").forEach((el) => fadeOut(el));
  }

  /*===============================================================
    02. Mobile Menu
  =================================================================*/
  function mainNav() {
    $$(".cs_nav").forEach((nav) =>
      nav.insertAdjacentHTML(
        "beforeend",
        '<span class="cs_menu_toggle"><span></span></span>'
      )
    );
    $$(".menu-item-has-children").forEach((item) =>
      item.insertAdjacentHTML(
        "beforeend",
        '<span class="cs_menu_dropdown_toggle"><span></span></span>'
      )
    );
    on($$(".cs_menu_toggle"), "click", function () {
      this.classList.toggle("cs_toggle_active");
      siblings(this)
        .filter((el) => el.matches(".cs_nav_list"))
        .forEach((el) => el.classList.toggle("cs_active"));
    });
    on($$(".cs_menu_dropdown_toggle"), "click", function () {
      this.classList.toggle("active");
      siblings(this)
        .filter((el) => el.matches("ul, .cs_mega_menu"))
        .forEach((el) => slideToggle(el));
      this.parentElement.classList.toggle("active");
    });
  }

  /*===============================================================
    03. Sticky Header
  =================================================================*/
  function stickyHeader() {
    const active = window.scrollY >= 10;
    $$(".cs_sticky_header").forEach((header) =>
      header.classList.toggle("cs_sticky_active", active)
    );
  }

  /*===============================================================
    04. Dynamic Background
  =================================================================*/
  function dynamicBackground() {
    $$("[data-src]").forEach((el) => {
      const src = "url(" + el.getAttribute("data-src") + ")";
      el.style.backgroundImage = src;
      // same image as a variable, so RTL can mirror it on a pseudo-element
      // (absolute URL: a url() in a variable resolves against style.css)
      const abs = new URL(el.getAttribute("data-src"), document.baseURI).href;
      el.style.setProperty("--cs-bg-src", 'url("' + abs + '")');
    });
  }

  /*===============================================================
    05. Accordion
  =================================================================*/
  function accordian() {
    const bodyOf = (accordian) =>
      Array.from(accordian.children).filter((el) =>
        el.matches(".cs_accordian_body")
      );

    $$(".cs_accordian").forEach((accordian) => {
      const active = accordian.classList.contains("active");
      bodyOf(accordian).forEach((body) => {
        body.style.display = active ? "" : "none";
      });
    });

    on($$(".cs_accordian_head"), "click", function () {
      const item = this.parentElement;
      // close the other accordians in this group
      siblings(item).forEach((sibling) => {
        bodyOf(sibling).forEach((body) => slideUp(body, 250));
        sibling.classList.remove("active");
      });
      // close accordians in sibling groups (e.g. the other column)
      if (item.parentElement) {
        siblings(item.parentElement).forEach((group) => {
          $$(".cs_accordian_body", group).forEach((body) => slideUp(body, 250));
          $$(".cs_accordian", group).forEach((el) => el.classList.remove("active"));
        });
      }
      // open the clicked one
      siblings(this).forEach((el) => slideDown(el, 250));
      item.classList.add("active");
    });
  }

  /*===============================================================
    06. Review
  =================================================================*/
  function review() {
    $$(".cs_rating").forEach((rating) => {
      const value = parseFloat(rating.dataset.rating) || 0;
      const percentage = $(".cs_rating_percentage", rating);
      if (percentage) percentage.style.width = value * 20 + "%";
    });
  }

  /*===============================================================
    07. Tabs
  =================================================================*/
  function tabs() {
    on($$(".cs_tabs .cs_tab_links a"), "click", function (e) {
      e.preventDefault();
      const target = this.getAttribute("href");
      if (!target || target === "#") return;
      $$(".cs_tabs " + target).forEach((pane) => {
        siblings(pane).forEach((sibling) => {
          sibling.classList.remove("active");
          sibling.style.display = "none";
        });
        pane.classList.add("active");
        fadeIn(pane, 400);
      });
      const li = this.closest("li");
      if (li) {
        li.classList.add("active");
        siblings(li).forEach((el) => el.classList.remove("active"));
      }
    });
  }

  /*===============================================================
    08. Swiper Slider
  =================================================================*/
  function swiperInit() {
    if (typeof Swiper === "undefined") return;

    $$(".cs_slider").forEach((slider) => {
      const container = $(".cs_slider_container", slider);
      const swiperEl = container && $(".swiper", container);
      if (!swiperEl || swiperEl.swiper) return;

      const data = container.dataset;
      const int = (value) => parseInt(value, 10);

      // Auto Play
      let autoplay = int(data.autoplay) || 0;
      let autoplayDelay = 3000;
      if (autoplay > 1) {
        autoplayDelay = autoplay;
        autoplay = 1;
      }
      const speed = int(data.speed) || 500;
      const loop = Boolean(int(data.loop));
      const center = Boolean(int(data.center));
      const variableWidth = Boolean(int(data.variableWidth));
      const fade = int(data.fadeSlide) === 1;

      // Slides per view
      let slidesPerView = int(data.slidesPerView) || 1;
      let breakpoints = null;
      if (data.slidesPerView === "responsive") {
        slidesPerView = int(data.xsSlides) || 1;
        breakpoints = {
          768: { slidesPerView: int(data.smSlides) || slidesPerView },
          992: { slidesPerView: int(data.mdSlides) || slidesPerView },
          1200: { slidesPerView: int(data.lgSlides) || slidesPerView },
          1600: { slidesPerView: int(data.addSlides) || slidesPerView },
        };
      }
      // How many slides count as "active" at the current width
      const activeCount = () => {
        let count = slidesPerView;
        if (breakpoints) {
          Object.keys(breakpoints).forEach((point) => {
            if (window.innerWidth >= +point) count = breakpoints[point].slidesPerView;
          });
        }
        return count;
      };

      // Variable width + loop: Swiper needs slides on both sides of the
      // viewport. With only a few slides the right side is empty on load,
      // so repeat the slide set until it is at least twice the screen width.
      if (loop && variableWidth) {
        const wrapper = $(".swiper-wrapper", swiperEl);
        const originals = $$(".swiper-slide", wrapper);
        const setWidth = originals.reduce((sum, slide) => sum + slide.offsetWidth, 0);
        const needed = Math.max(window.innerWidth, swiperEl.offsetWidth) * 2;
        let total = setWidth;
        while (setWidth > 0 && total < needed) {
          originals.forEach((slide) => {
            const copy = slide.cloneNode(true);
            copy.setAttribute("aria-hidden", "true");
            $$("a, button", copy).forEach((el) => el.setAttribute("tabindex", "-1"));
            wrapper.appendChild(copy);
          });
          total += setWidth;
        }
      }

      // Keep the original order parity, since loop mode reorders slides
      $$(".swiper-slide", swiperEl).forEach((slide, index) => {
        if (index % 2 === 0) slide.classList.add("cs_slide_odd");
      });

      const pagination = $(".cs_pagination", slider);
      const options = {
        speed: speed,
        loop: loop,
        centeredSlides: center,
        slidesPerView: variableWidth ? "auto" : slidesPerView,
        navigation: {
          prevEl: $(".cs_left_arrow", slider),
          nextEl: $(".cs_right_arrow", slider),
        },
        on: {
          init: markActiveSlides,
          slideChange: markActiveSlides,
          resize: markActiveSlides,
          loopFix: markActiveSlides,
        },
      };
      if (breakpoints && !variableWidth) options.breakpoints = breakpoints;
      if (autoplay) {
        options.autoplay = {
          delay: autoplayDelay,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        };
      }
      if (fade) {
        options.effect = "fade";
        options.fadeEffect = { crossFade: true };
      }
      if (pagination) {
        options.pagination = { el: pagination, clickable: true };
      }

      // Adds "cs_slide_active" to the slides currently in view
      function markActiveSlides(swiper) {
        const count = activeCount();
        let start = swiper.activeIndex;
        if (center) start -= Math.floor(count / 2);
        swiper.slides.forEach((slide, index) => {
          slide.classList.toggle(
            "cs_slide_active",
            index >= start && index < start + count
          );
        });
      }

      new Swiper(swiperEl, options);
    });
  }

  // Main image slider synced with a thumbnail navigation slider
  function thumbSlider(mainSelector, navSelector, thumbsPerView) {
    if (typeof Swiper === "undefined") return;
    const mainEl = $(mainSelector + " .swiper");
    const navEl = $(navSelector + " .swiper");
    if (!mainEl) return;

    const nav = navEl
      ? new Swiper(navEl, {
          slidesPerView: thumbsPerView,
          watchSlidesProgress: true,
          slideToClickedSlide: true,
        })
      : null;

    new Swiper(mainEl, {
      effect: "fade",
      fadeEffect: { crossFade: true },
      thumbs: nav ? { swiper: nav } : undefined,
    });
  }

  /*================================================================
    09. Counter Animation
   =================================================================*/
  const COUNTER_DELAYS = [120, 320]; 
  const COUNTER_EDGE = 0.25;
  const COUNTER_LINE = 1.1;

  function cubicBezier(x1, y1, x2, y2) {
    const curve = (a, b, t) =>
      3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
    return (progress) => {
      let low = 0;
      let high = 1;
      for (let i = 0; i < 20; i++) {
        const mid = (low + high) / 2;
        if (curve(x1, x2, mid) < progress) low = mid;
        else high = mid;
      }
      return curve(y1, y2, (low + high) / 2);
    };
  }
  const counterEase = cubicBezier(0.25, 0.1, 0.25, 1);
  const smoothstep = (value) => {
    const t = Math.min(Math.max(value, 0), 1);
    return t * t * (3 - 2 * t);
  };

  function countDecimals(value) {
    const match = /^-?\d+(?:\.(\d+))?(?:e([+-]\d+))?$/i.exec(String(value));
    if (!match) return 0;
    const [, fraction = "", exponent = 0] = match;
    return Math.min(20, Math.max(0, fraction.length - Number(exponent)));
  }

  function formatNumber(integer, fraction, negative) {
    return (
      (negative ? "-" : "") +
      integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",") +
      (fraction ? "." + fraction : "")
    );
  }

  // Width (in em) of every digit, read from the first wheel's strip
  function measureDigits(el, wheels) {
    const fontSize = parseFloat(getComputedStyle(el).fontSize) || 1;
    return Array.from(
      wheels[0].strip.children,
      (span) => span.getBoundingClientRect().width / fontSize
    );
  }

  function setWheel(wheel, value, width) {
    const digit = ((value % 10) + 10) % 10;
    const position = wheel.down ? 10 - digit : digit;
    wheel.strip.style.marginTop = -position * COUNTER_LINE + "em";
    if (width != null) wheel.el.style.width = width + "em";
  }

  // Digits widen to the widest glyph while spinning, then settle on the final one
  function wheelWidth(wheel, widths, progress) {
    const widest = Math.max(...widths);
    const start = widths[0];
    const end = widths[wheel.finalDigit];
    if (progress < COUNTER_EDGE) {
      return start + (widest - start) * smoothstep(progress / COUNTER_EDGE);
    }
    const out = (progress - (1 - COUNTER_EDGE)) / COUNTER_EDGE;
    return widest + (end - widest) * smoothstep(out);
  }

  function buildCounter(el, places, digits, negative, suffix, text) {
    if (!places.length || digits.some(Number.isNaN)) return null;

    const label = document.createElement("span");
    label.className = "cs_counter_label";
    label.textContent = text;

    const reel = document.createElement("span");
    reel.className = "cs_counter_reel";
    reel.setAttribute("aria-hidden", "true");
    if (negative) reel.append("-");

    const digitsWrap = document.createElement("span");
    digitsWrap.className = "cs_counter_digits";

    const wheels = places.map((place, index) => {
      const wheelEl = document.createElement("span");
      wheelEl.className = "cs_counter_wheel";
      const strip = document.createElement("span");
      strip.className = "cs_counter_strip";
      const down = index % 2 === 1; // alternate wheels spin the other way
      strip.append(
        ...(down ? "09876543210" : "01234567890").split("").map((char) => {
          const span = document.createElement("span");
          span.textContent = char;
          return span;
        })
      );
      wheelEl.append(strip);
      digitsWrap.append(wheelEl);
      if (places[index + 1] !== undefined) {
        if (place === 0) digitsWrap.append(".");
        else if (place % 3 === 0) digitsWrap.append(",");
      }
      const wheel = {
        finalDigit: digits[index],
        down: down,
        delay: COUNTER_DELAYS[index % 2],
        el: wheelEl,
        strip: strip,
      };
      setWheel(wheel, 0);
      return wheel;
    });

    reel.append(digitsWrap);
    if (suffix) reel.append(suffix);
    el.replaceChildren(label, reel);
    return wheels;
  }

  function animateCounter(el, target, duration, suffix) {
    const value = Number(target);
    if (!Number.isFinite(value)) return;
    duration = Number(duration) > 0 ? Number(duration) : 3500;
    suffix = suffix == null ? "" : String(suffix);

    const [integer, fraction = ""] = Math.abs(value)
      .toFixed(countDecimals(value))
      .split(".");
    const digits = (integer + fraction).split("").map(Number);
    const places = [];
    for (let place = integer.length - 1; place >= -fraction.length; place--) {
      places.push(place);
    }
    const text = formatNumber(integer, fraction, value < 0) + suffix;
    const wheels = buildCounter(el, places, digits, value < 0, suffix, text);
    if (!wheels) {
      el.textContent = text;
      return;
    }

    let widths = measureDigits(el, wheels);
    let finished = false;
    const finish = () => {
      finished = true;
      widths = measureDigits(el, wheels);
      wheels.forEach((wheel) =>
        setWheel(wheel, wheel.finalDigit, widths[wheel.finalDigit])
      );
    };

    // web fonts change glyph widths, so measure again once they are ready
    if (document.fonts) {
      document.fonts.ready.then(() => {
        if (!wheels[0].el.isConnected) return;
        if (finished) finish();
        else widths = measureDigits(el, wheels);
      });
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    const maxDelay = Math.max(...wheels.map((wheel) => wheel.delay));
    const startTime = performance.now();
    const frame = (now) => {
      const elapsed = now - startTime;
      if (elapsed >= duration + maxDelay) {
        finish();
        return;
      }
      wheels.forEach((wheel) => {
        const progress = Math.min(
          Math.max((elapsed - wheel.delay) / duration, 0),
          1
        );
        setWheel(
          wheel,
          (10 + wheel.finalDigit) * counterEase(progress),
          wheelWidth(wheel, widths, progress)
        );
      });
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  function counterInit() {
    const counters = $$(".cs_counter[data-count-to]");
    if (!counters.length) return;

    const targetOf = (el) => (el.dataset.countTo || "").replace(/,/g, "");
    const run = (el) =>
      animateCounter(el, targetOf(el), el.dataset.duration, el.dataset.suffix);

    if (!("IntersectionObserver" in window)) {
      counters.forEach(run);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          run(target);
          observer.unobserve(target);
        });
      },
      { threshold: 0.3 }
    );
    counters.forEach((el) => {
      animateCounter(el, 0, 1);
      observer.observe(el);
    });
  }

  /*===============================================================
    10. Ecommerce
  =================================================================*/
  function ecommerce() {
    // Category Widget Toggle
    on($$(".cs_filter_widget_title"), "click", function () {
      this.classList.toggle("active");
      siblings(this)
        .filter((el) => el.matches(".cs_filter_widget_content"))
        .forEach((content) => {
          slideToggle(content);
          const widget = content.parentElement;
          if (widget && widget.matches(".cs_filter_widget")) {
            widget.classList.toggle("active");
          }
        });
    });

    // Property Single Slider
    thumbSlider(".cs_single_property_slider_1", ".cs_single_property_nav_1", 5);
    thumbSlider(".cs_single_property_slider_2", ".cs_single_property_nav_2", 6);

    // Range Slider
    if (typeof noUiSlider !== "undefined") {
      $$(".cs_slider_range").forEach((range) => {
        const wrap = range.closest(".cs_range-slider-wrap") || range.parentElement;
        const amount = $(".cs_amount", wrap);
        noUiSlider.create(range, {
          start: [150000, 700800],
          connect: true,
          step: 1,
          range: { min: 0, max: 1000000 },
        });
        range.noUiSlider.on("update", (values) => {
          if (amount) {
            amount.value =
              "Price: $" +
              Math.round(values[0]) +
              " - $" +
              Math.round(values[1]);
          }
        });
      });
    }

    // Advanced Search
    on($$(".advanced_search"), "click", function () {
      const targets = new Set();
      let parent = this.parentElement;
      while (parent && parent !== document.documentElement) {
        siblings(parent)
          .filter((el) => el.matches(".cs_advanced_options_wrapper"))
          .forEach((el) => targets.add(el));
        parent = parent.parentElement;
      }
      targets.forEach((el) => slideToggle(el));
    });

    // Close an open advanced search panel on an outside click or Esc.
    // Clicks inside its form (button included) or inside a select
    // dropdown that is attached to <body> keep it open.
    const closeAdvanced = (isOutside) => {
      $$(".cs_advanced_options_wrapper").forEach((panel) => {
        const open = panel._csSlide ? panel._csSlideOpen : !isHidden(panel);
        if (open && isOutside(panel)) slideUp(panel, 300);
      });
    };
    document.addEventListener("click", (e) => {
      if (!document.contains(e.target)) return; // re-rendered select option
      if (e.target.closest(".ts-dropdown, .flatpickr-calendar")) return;
      closeAdvanced((panel) => !panel.parentElement.contains(e.target));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAdvanced(() => true);
    });

    // Read More Property Details
    on($$(".cs_read_more"), "click", function () {
      let isActive = false;
      siblings(this)
        .filter((el) => el.matches(".cs_property_description"))
        .forEach((el) => {
          el.classList.toggle("active");
          isActive = el.classList.contains("active");
        });
      this.textContent = isActive ? "Show Less" : "Show More";
    });
  }

  /*================================================================
    11. List And Grid View
   =================================================================*/
  function listAndGridView() {
    const activate = (button) => {
      button.classList.add("active");
      siblings(button).forEach((el) => el.classList.remove("active"));
    };
    on($$(".cs_list_view"), "click", function () {
      activate(this);
      $$(".cs_products_view").forEach((el) => el.classList.add("cs_grid_3", "active"));
    });
    on($$(".cs_grid_view"), "click", function () {
      activate(this);
      $$(".cs_products_view").forEach((el) => {
        el.classList.add("cs_grid_3");
        el.classList.remove("active");
      });
    });
  }

  /*==============================================================
    12. Light Gallery
  =================================================================*/
  function lightGallery() {
    if (typeof GLightbox === "undefined") return;
    const lists = $$(".cs_gallery_list");
    if (!lists.length) return;
    // each list is its own gallery group
    lists.forEach((list, index) => {
      $$(".cs_gallery_item", list).forEach((item) => {
        if (!item.dataset.gallery) item.dataset.gallery = "cs-gallery-" + index;
      });
    });
    GLightbox({
      selector: ".cs_gallery_list .cs_gallery_item",
      loop: true,
    });
  }

  /*===============================================================
    13. Modal Video
  =================================================================*/
  function modalVideo() {
    if (!$(".cs_video_open")) return;

    document.body.insertAdjacentHTML(
      "beforeend",
      `
      <div class="cs_video_popup">
        <div class="cs_video_popup-overlay"></div>
        <div class="cs_video_popup-content">
          <div class="cs_video_popup-layer"></div>
          <div class="cs_video_popup-container">
            <div class="cs_video_popup-align">
              <div class="embed-responsive embed-responsive-16by9">
                <iframe src="about:blank"></iframe>
              </div>
            </div>
            <div class="cs_video_popup-close"></div>
          </div>
        </div>
      </div>
    `
    );
    const popup = $(".cs_video_popup");
    const iframe = $(".cs_video_popup-container iframe");

    document.addEventListener("click", function (e) {
      const trigger = e.target.closest(".cs_video_open");
      if (!trigger) return;
      e.preventDefault();
      iframe.setAttribute("src", trigger.getAttribute("href"));
      popup.classList.add("active");
    });

    on($$(".cs_video_popup-close, .cs_video_popup-layer"), "click", function (e) {
      e.preventDefault();
      popup.classList.remove("active");
      document.documentElement.classList.remove("overflow-hidden");
      iframe.setAttribute("src", "about:blank");
    });
  }

  /*===============================================================
    14. Scroll Up
  =================================================================*/
  function scrollUp() {
    on($$(".cs_scrolltop_btn"), "click", function (e) {
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
    });
  }

  /* For Scroll Up */
  function showScrollUp() {
    const show = window.scrollY >= 350;
    $$(".cs_scrolltop_btn").forEach((btn) => btn.classList.toggle("show", show));
  }

  /*==========================================================
    15. Smooth Page Scroll
  =============================================================*/
  function smoothScroll() {
    if (typeof Lenis === "undefined") return;
    lenis = new Lenis({
      duration: 1.2,
      smooth: true,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  /*==========================================================
    16. Scroll Animation (AOS)
  =============================================================*/
  function aosInit() {
    if (typeof AOS === "undefined") return;
    AOS.init({
      duration: 1000,
      easing: "ease",
      once: true,
      offset: 50,
    });
  }

  /*==========================================================
    17. Custom Select (Tom Select)
  =============================================================*/
  function customSelect() {
    if (typeof TomSelect === "undefined") return;
    $$("select.cs_custom_select").forEach((select) => tomSelectInit(select));
  }

  // Shared Tom Select setup 
  function tomSelectInit(select, extraDropdownClass = "") {
    if (typeof TomSelect === "undefined" || select.tomselect) return;
    Array.from(select.options).forEach((option) => {
      if (!option.textContent.trim() && option.label) {
        option.textContent = option.label;
      }
    });
    const searchable = select.dataset.search === "true";
    new TomSelect(select, {
      controlInput: searchable ? undefined : null,
      allowEmptyOption: true,
      maxOptions: null,
      dropdownParent: "body",
      copyClassesToDropdown: false,
      dropdownClass: ("ts-dropdown cs_select_dropdown " + extraDropdownClass).trim(),
      onInitialize() {
        // let the list scroll with the mouse wheel while Lenis is active
        this.dropdown.setAttribute("data-lenis-prevent", "");
        // invisible copy of every option, so the control is as wide as
        // the longest option (like a native select) and never jumps
        const sizer = document.createElement("span");
        sizer.className = "cs_select_sizer";
        sizer.setAttribute("aria-hidden", "true");
        Array.from(select.options).forEach((option) => {
          const line = document.createElement("span");
          line.textContent = option.textContent;
          sizer.append(line);
        });
        this.control.append(sizer);
        // the wrapper's padding and arrow area sit outside the inner
        // control, so forward those clicks: the whole field opens the menu
        this.wrapper.addEventListener("mousedown", (e) => {
          if (e.target !== this.wrapper || this.isDisabled) return;
          e.preventDefault();
          if (this.isOpen) {
            this.close();
          } else {
            this.focus();
            this.open();
          }
        });
        // align the dropdown with the whole field (not the inner control)
        this.positionDropdown = () => {
          const rect = this.wrapper.getBoundingClientRect();
          const viewport = document.documentElement.clientWidth;
          // size first: at least as wide as the field, grows for long options
          Object.assign(this.dropdown.style, {
            minWidth: rect.width + "px",
            width: "auto",
            maxWidth: viewport - 30 + "px",
          });
          // then keep it inside the viewport
          const width = this.dropdown.offsetWidth;
          const left = Math.max(15, Math.min(rect.left, viewport - width - 15));
          Object.assign(this.dropdown.style, {
            top: rect.bottom + window.scrollY + "px",
            left: left + window.scrollX + "px",
          });
        };
      },
    });
  }

  /*==========================================================
    18. Date Picker (flatpickr)
  =============================================================*/
  function datePicker() {
    if (typeof flatpickr === "undefined") return;
    $$("input.cs_date_picker").forEach((input) => {
      if (input._flatpickr) return;
      const withTime = input.hasAttribute("data-enable-time");
      flatpickr(input, {
        enableTime: withTime,
        time_24hr: true,
        dateFormat: withTime ? "Y-m-d H:i" : "Y-m-d",
        altInput: true,
        // keep only the field's own classes
        altInputClass: input.className,
        altFormat: input.dataset.format || (withTime ? "j M Y, H:i" : "j M Y"),
        minDate: input.dataset.minDate || null,
        maxDate: input.dataset.maxDate || null,
        disableMobile: true,
        monthSelectorType: "static",
        prevArrow: '<i class="fa-solid fa-angle-left"></i>',
        nextArrow: '<i class="fa-solid fa-angle-right"></i>',
        onReady(selected, dateStr, fp) {
          fp.calendarContainer.classList.add("cs_datepicker");
          fp.calendarContainer.setAttribute("data-lenis-prevent", "");
        },
      });
    });
  }

  /*==========================================================
    19. Storage Helpers & Toast
  =============================================================*/
  const store = {
    get(key) {
      try {
        return JSON.parse(localStorage.getItem(key)) || [];
      } catch (e) {
        return [];
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        /* storage unavailable (private mode) – fail silently */
      }
    },
  };

  let toastTimer = null;
  function toast(message, icon = "fa-circle-check") {
    let el = $(".cs_toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "cs_toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.append(el);
    }
    el.innerHTML = `<i class="fa-solid ${icon}"></i><span></span>`;
    $("span", el).textContent = message;
    requestAnimationFrame(() => el.classList.add("active"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("active"), 2600);
  }

  // Reads the data of a property card so it can be saved / compared
  function cardData(card) {
    const text = (sel) => {
      const el = $(sel, card);
      return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
    };
    const title = text(".cs_card_title") || text("h3");
    const img = $(".cs_card_thumbnail img, img", card);
    const link = $(".cs_card_thumbnail, .cs_card_title a", card);
    const data = {
      id: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      title,
      img: img ? img.getAttribute("src") : "",
      url: link ? link.getAttribute("href") : "property-details.html",
      location: text(".cs_card_subtitle"),
      status: text(".cs_card_price_for"),
      price: text(".cs_card_price_value"),
    };
    $$(".cs_card_features_list li", card).forEach((li) => {
      const value = li.textContent.replace(/\s+/g, " ").trim();
      if (/bed/i.test(value)) data.beds = value;
      else if (/bath/i.test(value)) data.baths = value;
      else if (/garage/i.test(value)) data.garage = value;
      else if (/sq|m²|ft/i.test(value)) data.area = value;
    });
    return data;
  }

  /*==========================================================
    20. Wishlist (Heart Button)
  =============================================================*/
  function wishlist() {
    const KEY = "dreamwell_wishlist";
    const saved = () => store.get(KEY).map((item) => item.id);
    const paint = (button, active) => {
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
      const icon = $("i", button);
      if (icon) {
        icon.classList.toggle("fa-solid", active);
        icon.classList.toggle("fa-regular", !active);
      }
    };

    $$(".cs_heart_icon").forEach((button) => {
      const card = button.closest(".cs_card");
      if (card) paint(button, saved().includes(cardData(card).id));

      button.addEventListener("click", function () {
        const parent = this.closest(".cs_card");
        if (!parent) return paint(this, !this.classList.contains("active"));
        const item = cardData(parent);
        let list = store.get(KEY);
        const exists = list.some((entry) => entry.id === item.id);
        list = exists ? list.filter((entry) => entry.id !== item.id) : [...list, item];
        store.set(KEY, list);
        // keep every copy of the same card (sliders duplicate slides) in sync
        $$(".cs_heart_icon").forEach((other) => {
          const otherCard = other.closest(".cs_card");
          if (otherCard && cardData(otherCard).id === item.id) paint(other, !exists);
        });
        toast(exists ? "Removed from favourites" : "Saved to favourites", exists ? "fa-heart-crack" : "fa-heart");
      });
    });
  }

  /*==========================================================
    21. Compare Properties
  =============================================================*/
  const COMPARE_KEY = "dreamwell_compare";
  const COMPARE_MAX = 4;

  function compareDock() {
    const count = store.get(COMPARE_KEY).length;
    let dock = $(".cs_compare_dock");
    if (!dock) {
      if (!count || $(".cs_compare_wrap") || !$(".cs_site_header")) return;
      dock = document.createElement("div");
      dock.className = "cs_compare_dock";
      dock.innerHTML =
        '<span class="cs_compare_dock_count flex items-center justify-center">0</span>' +
        "<span>Properties to compare</span>" +
        '<a href="compare.html" aria-label="Open compare page">Compare</a>';
      document.body.append(dock);
    }
    $(".cs_compare_dock_count", dock).textContent = count;
    requestAnimationFrame(() => dock.classList.toggle("active", count > 0));
  }

  function compare() {
    const ids = () => store.get(COMPARE_KEY).map((item) => item.id);
    $$(".cs_compare_btn").forEach((button) => {
      const card = button.closest(".cs_card");
      if (!card) return;
      button.classList.toggle("active", ids().includes(cardData(card).id));
      button.addEventListener("click", function () {
        const item = cardData(card);
        let list = store.get(COMPARE_KEY);
        const exists = list.some((entry) => entry.id === item.id);
        if (!exists && list.length >= COMPARE_MAX) {
          toast(`You can compare up to ${COMPARE_MAX} properties`, "fa-circle-info");
          return;
        }
        list = exists ? list.filter((entry) => entry.id !== item.id) : [...list, item];
        store.set(COMPARE_KEY, list);
        $$(".cs_compare_btn").forEach((other) => {
          const otherCard = other.closest(".cs_card");
          if (otherCard && cardData(otherCard).id === item.id) other.classList.toggle("active", !exists);
        });
        toast(exists ? "Removed from compare" : "Added to compare", "fa-code-compare");
        compareDock();
      });
    });
    compareDock();
    comparePage();
  }

  // compare.html – renders saved properties, remove buttons, highlight toggle
  function comparePage() {
    const wrap = $(".cs_compare_wrap");
    if (!wrap) return;
    const table = $("table", wrap);
    const empty = $(".cs_empty_state", wrap);
    const saved = store.get(COMPARE_KEY);

    if (saved.length) {
      // replace the demo columns with the visitor's own selection
      $$("tr", table).forEach((row) => {
        $$("[data-col]", row).forEach((cell) => cell.remove());
        const key = row.dataset.row;
        saved.forEach((item) => {
          const cell = document.createElement("td");
          cell.dataset.col = item.id;
          if (key === "head") {
            cell.innerHTML =
              '<div class="cs_compare_head">' +
              '<button type="button" class="cs_compare_remove flex items-center justify-center" aria-label="Remove property"><i class="fa-solid fa-xmark"></i></button>' +
              '<a href="#"><img src="" alt=""></a>' +
              '<h3 class="text-20 max-lg:text-[18px] font-semibold font-body mb-6"><a href="#"></a></h3>' +
              '<p class="text-14 mb-0"></p></div>';
            $$("a", cell).forEach((a) => a.setAttribute("href", item.url));
            $("img", cell).setAttribute("src", item.img);
            $("img", cell).alt = item.title;
            $("h3 a", cell).textContent = item.title;
            $("p", cell).textContent = item.location;
          } else if (key === "price") {
            cell.innerHTML = '<span class="cs_compare_price"></span>';
            $("span", cell).textContent = item.price || "—";
          } else {
            cell.textContent = item[key] || "—";
          }
          row.append(cell);
        });
      });
    }

    const columns = () => {
      const head = $('tr[data-row="head"]', table);
      return head ? $$("[data-col]", head).map((cell) => cell.dataset.col) : [];
    };

    const markSame = () => {
      $$("tr", table).forEach((row) => {
        if (row.dataset.row === "head") return;
        const values = $$("[data-col]", row).map((cell) => cell.textContent.trim());
        row.classList.toggle("cs_same", values.length > 1 && values.every((v) => v === values[0]));
        // rows without data for any property (e.g. visitor-added cards) are hidden
        row.style.display = values.length && values.every((v) => v === "—") ? "none" : "";
      });
      const count = columns().length;
      if (empty) empty.classList.toggle("active", count === 0);
      table.closest(".cs_compare_table").style.display = count ? "" : "none";
      $$(".cs_compare_counter").forEach((el) => (el.textContent = count));
    };

    table.addEventListener("click", (e) => {
      const button = e.target.closest(".cs_compare_remove");
      if (!button) return;
      const id = button.closest("[data-col]").dataset.col;
      $$('[data-col="' + id + '"]', table).forEach((cell) => cell.remove());
      store.set(COMPARE_KEY, store.get(COMPARE_KEY).filter((item) => item.id !== id));
      toast("Removed from compare", "fa-code-compare");
      markSame();
    });

    const highlight = $("#compare_highlight");
    if (highlight) {
      highlight.addEventListener("change", () => wrap.classList.toggle("cs_highlight_diff", highlight.checked));
    }
    on($$(".cs_compare_clear"), "click", () => {
      store.set(COMPARE_KEY, []);
      $$("[data-col]", table).forEach((cell) => cell.remove());
      markSame();
    });
    on($$(".cs_print_btn"), "click", () => window.print());
    markSame();
  }

  /*==========================================================
    22. Mortgage Calculator
  =============================================================*/
  function mortgageCalculator() {
    $$(".cs_mortgage_calculation_form").forEach((form) => {
      const box = form.closest(".cs_single_property_mortgage") || form.parentElement;
      const num = (name, fallback) => {
        const field = $('[name="' + name + '"]', form);
        const value = field ? parseFloat(String(field.value).replace(/[^0-9.]/g, "")) : NaN;
        return isNaN(value) ? fallback : value;
      };
      const money = (value) => "$" + Math.round(value).toLocaleString("en-US");
      const fill = (name, value) => {
        const field = $('[name="' + name + '"]', form);
        if (field && !field.value) field.value = value;
      };
      fill("total", "450,000");
      fill("downpayment", "90,000");
      fill("interest", "6.5");
      fill("loan", "30");
      fill("partytax", "3,600");
      fill("insurance", "1,200");

      const calculate = () => {
        const principal = Math.max(num("total", 0) - num("downpayment", 0), 0);
        const rate = num("interest", 0) / 100 / 12;
        const months = Math.max(num("loan", 30), 1) * 12;
        const loan = rate ? (principal * rate) / (1 - Math.pow(1 + rate, -months)) : principal / months;
        const tax = num("partytax", 0) / 12;
        const insurance = num("insurance", 0) / 12;
        const total = loan + tax + insurance || 1;
        const parts = [loan, tax, insurance];
        ["cs_mortgagebar_1", "cs_mortgagebar_2", "cs_mortgagebar_3"].forEach((cls, i) => {
          const bar = $("." + cls, box);
          if (!bar) return;
          bar.style.width = Math.max((parts[i] / total) * 100, 15) + "%";
          bar.style.transition = "width 0.5s ease";
          const value = $("h3", bar);
          if (value) value.textContent = money(parts[i]) + "/mo";
        });
        let result = $(".cs_mortgage_result", box);
        if (!result) {
          result = document.createElement("p");
          result.className = "cs_mortgage_result text-18 text-heading font-medium mb-20";
          form.before(result);
        }
        result.innerHTML = 'Estimated monthly payment: <b class="text-accent"></b>';
        $("b", result).textContent = money(loan + tax + insurance);
      };

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        calculate();
      });
      on($$("input", form), "input", calculate);
      calculate();
    });
  }

  /*==========================================================
    23. Pricing Billing Switch
  =============================================================*/
  function pricingSwitch() {
    $$(".cs_billing_switch").forEach((wrap) => {
      const button = $(".cs_switch", wrap);
      if (!button) return;
      const labels = $$("[data-billing]", wrap);
      const setBilling = (yearly) => {
        button.classList.toggle("active", yearly);
        button.setAttribute("aria-checked", yearly ? "true" : "false");
        labels.forEach((label) => {
          const on = (label.dataset.billing === "yearly") === yearly;
          label.classList.toggle("active", on);
          label.setAttribute("aria-pressed", on ? "true" : "false");
        });
        $$("[data-monthly]").forEach((el) => {
          el.textContent = yearly ? el.dataset.yearly : el.dataset.monthly;
        });
        $$("[data-period]").forEach((el) => {
          el.textContent = yearly ? "/year" : "/month";
        });
      };
      // the switch toggles; each label picks its own period
      button.addEventListener("click", () =>
        setBilling(!button.classList.contains("active"))
      );
      labels.forEach((label) =>
        label.addEventListener("click", () =>
          setBilling(label.dataset.billing === "yearly")
        )
      );
      setBilling(button.classList.contains("active"));
    });
  }

  /*==========================================================
    24. Live Filter (Agents)
  =============================================================*/
  function liveFilter() {
    $$("[data-filter-list]").forEach((form) => {
      const list = $(form.dataset.filterList);
      if (!list) return;
      const items = $$(".cs_agent_item", list);
      const empty = $(".cs_empty_state", list.parentElement);
      const counter = $(".cs_toolbar_count b", form);
      const value = (name, fallback) => {
        const field = $('[name="' + name + '"]', form);
        return field ? field.value : fallback;
      };
      const apply = () => {
        const query = value("q", "").toLowerCase().trim();
        const city = value("city", "all");
        const role = value("role", "all");
        let visible = 0;
        items.forEach((item) => {
          const match =
            item.textContent.toLowerCase().includes(query) &&
            (city === "all" || item.dataset.city === city) &&
            (role === "all" || item.dataset.role === role);
          item.classList.toggle("is-hidden", !match);
          if (match) visible++;
        });
        if (counter) counter.textContent = visible;
        if (empty) empty.classList.toggle("active", visible === 0);
      };
      form.addEventListener("input", apply);
      form.addEventListener("change", apply);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        apply();
      });
    });
  }

  /*==========================================================
    25. Countdown (Coming Soon)
  =============================================================*/
  function countdown() {
    $$(".cs_countdown").forEach((el) => {
      // data-date="2027-03-01" – or data-days="45" for a rolling demo date
      const end = el.dataset.date
        ? new Date(el.dataset.date).getTime()
        : Date.now() + (parseInt(el.dataset.days, 10) || 30) * 864e5;
      const pad = (n) => String(n).padStart(2, "0");
      const tick = () => {
        const diff = Math.max(end - Date.now(), 0);
        const parts = {
          days: Math.floor(diff / 864e5),
          hours: Math.floor((diff / 36e5) % 24),
          minutes: Math.floor((diff / 6e4) % 60),
          seconds: Math.floor((diff / 1e3) % 60),
        };
        Object.keys(parts).forEach((key) => {
          const target = $('[data-unit="' + key + '"]', el);
          if (target) target.textContent = pad(parts[key]);
        });
        if (diff > 0) setTimeout(tick, 1000);
      };
      tick();
    });
  }

  /*==========================================================
    26. Scroll Spy (FAQ / Legal)
  =============================================================*/
  function scrollSpy() {
    $$("[data-scrollspy]").forEach((nav) => {
      const links = $$('a[href^="#"]', nav);
      const sections = links.map((link) => $(link.getAttribute("href"))).filter(Boolean);
      links.forEach((link) => {
        link.addEventListener("click", (e) => {
          const target = $(link.getAttribute("href"));
          if (!target) return;
          e.preventDefault();
          if (lenis) lenis.scrollTo(target, { offset: -130 });
          else target.scrollIntoView({ behavior: "smooth" });
        });
      });
      // Horizontal scroller (small screens): edge fades + keep active pill in view
      const track = $("ul", nav);
      const updateEdges = () => {
        if (!track) return;
        const max = track.scrollWidth - track.clientWidth;
        const pos = Math.abs(track.scrollLeft); // RTL reports negative scrollLeft
        nav.classList.toggle("has-prev", max > 1 && pos > 1);
        nav.classList.toggle("has-next", max > 1 && pos < max - 1);
      };
      const revealActive = (link) => {
        if (!track || track.scrollWidth <= track.clientWidth) return;
        const t = track.getBoundingClientRect();
        const l = link.getBoundingClientRect();
        const pad = 40;
        if (l.left < t.left + pad) track.scrollBy({ left: l.left - t.left - pad, behavior: "smooth" });
        else if (l.right > t.right - pad) track.scrollBy({ left: l.right - t.right + pad, behavior: "smooth" });
      };
      if (track) {
        dragScroll(track);

        track.addEventListener("scroll", updateEdges, { passive: true });
        window.addEventListener("resize", updateEdges);
        updateEdges();
      }
      if (!("IntersectionObserver" in window)) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((link) => {
              const isActive = link.getAttribute("href") === "#" + entry.target.id;
              link.classList.toggle("active", isActive);
              if (isActive) revealActive(link);
            });
          });
        },
        { rootMargin: "-30% 0px -60% 0px" }
      );
      sections.forEach((section) => observer.observe(section));
    });
  }

  /*==========================================================
    27. Auth Helpers
  =============================================================*/
  function authHelpers() {
    on($$(".cs_password_toggle"), "click", function () {
      const field = $("input", this.parentElement);
      if (!field) return;
      const show = field.type === "password";
      field.type = show ? "text" : "password";
      this.innerHTML = '<i class="fa-regular ' + (show ? "fa-eye-slash" : "fa-eye") + '"></i>';
      this.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });

    $$(".cs_auth_steps").forEach((wrap) => {
      const steps = $$(".cs_auth_step", wrap);
      const dots = $$(".cs_steps_indicator span", wrap);
      const go = (index) => {
        steps.forEach((step, i) => step.classList.toggle("active", i === index));
        dots.forEach((dot, i) => dot.classList.toggle("active", i <= index));
        const focus = $("input", steps[index]);
        if (focus) focus.focus();
      };
      steps.forEach((step, i) => {
        const form = $("form", step);
        if (!form) return;
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          if (!form.checkValidity()) return form.reportValidity();
          if (i < steps.length - 1) go(i + 1);
        });
      });
      on($$("[data-step-back]", wrap), "click", () => {
        const current = steps.findIndex((step) => step.classList.contains("active"));
        go(Math.max(current - 1, 0));
      });
    });

    $$(".cs_otp_inputs").forEach((group) => {
      const inputs = $$("input", group);
      inputs.forEach((input, i) => {
        input.addEventListener("input", () => {
          input.value = input.value.replace(/\D/g, "").slice(0, 1);
          if (input.value && inputs[i + 1]) inputs[i + 1].focus();
        });
        input.addEventListener("keydown", (e) => {
          if (e.key === "Backspace" && !input.value && inputs[i - 1]) inputs[i - 1].focus();
        });
        input.addEventListener("paste", (e) => {
          const digits = (e.clipboardData.getData("text") || "").replace(/\D/g, "");
          if (!digits) return;
          e.preventDefault();
          inputs.forEach((field, j) => (field.value = digits[j] || ""));
          inputs[Math.min(digits.length, inputs.length) - 1].focus();
        });
      });
    });

    // Demo forms (newsletter, notify, contact agent) – show a confirmation
    $$("form[data-demo-form]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!form.checkValidity()) return form.reportValidity();
        toast(form.dataset.demoForm || "Thank you! We will get back to you soon.");
        form.reset();
      });
    });
  }

  /*==========================================================
    28. Leaflet Property Map
  =============================================================*/
  function propertyMap() {
    if (typeof L === "undefined") return;
    $$(".cs_leaflet_map").forEach((el) => {
      if (el._csMap) return;
      const data = el.dataset;
      const map = L.map(el, {
        center: [parseFloat(data.lat) || 40.73, parseFloat(data.lng) || -73.99],
        zoom: parseInt(data.zoom, 10) || 13,
        scrollWheelZoom: false,
        zoomControl: false,
      });
      el._csMap = map;
      L.control.zoom({ position: "topright" }).addTo(map);
      L.tileLayer(
        data.tiles || "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }
      ).addTo(map);

      let items = [];
      const source = data.source && $(data.source);
      if (source) {
        try {
          items = JSON.parse(source.textContent);
        } catch (e) {
          items = [];
        }
      }

      const escape = (value) =>
        String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({ "&": "&", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

      const markers = [];
      if (data.single === "true") {
        L.marker(map.getCenter(), {
          icon: L.divIcon({ className: "cs_map_pin cs_type_home", html: '<span><i class="fa-solid fa-house"></i></span>', iconSize: [0, 0] }),
        }).addTo(map);
      }
      items.forEach((item, index) => {
        const marker = L.marker([item.lat, item.lng], {
          icon: L.divIcon({ className: "cs_map_pin", html: "<span>" + escape(item.price) + "</span>", iconSize: [0, 0] }),
          riseOnHover: true,
        }).addTo(map);
        marker.bindPopup(
          '<a class="cs_map_popup" href="' + escape(item.url || "property-details.html") + '">' +
            (item.img ? '<img src="' + escape(item.img) + '" alt="' + escape(item.title) + '">' : "") +
            '<div class="cs_map_popup_body"><h4>' + escape(item.title) + "</h4><p>" + escape(item.meta) + "</p><b>" + escape(item.price) + "</b></div></a>",
          { offset: [0, -30], closeButton: true }
        );
        marker.on("popupopen", () => marker.getElement().classList.add("active"));
        marker.on("popupclose", () => marker.getElement().classList.remove("active"));
        markers[index] = marker;
      });
      if (markers.length > 1 && data.fit !== "false") {
        map.fitBounds(L.featureGroup(markers).getBounds().pad(0.15));
      }

      // highlight pins when hovering list items: <div data-marker="0">
      $$('[data-map="#' + el.id + '"] [data-marker]').forEach((card) => {
        const marker = markers[parseInt(card.dataset.marker, 10)];
        if (!marker) return;
        card.addEventListener("mouseenter", () => marker.getElement() && marker.getElement().classList.add("active"));
        card.addEventListener("mouseleave", () => marker.getElement() && marker.getElement().classList.remove("active"));
        marker.on("mouseover popupopen", () => card.classList.add("is-highlight"));
        marker.on("mouseout popupclose", () => card.classList.remove("is-highlight"));
      });

      const counter = $(".cs_map_counter b", el.parentElement);
      const updateCount = () => {
        if (!counter) return;
        const bounds = map.getBounds();
        counter.textContent = markers.filter((m) => bounds.contains(m.getLatLng())).length;
      };
      map.on("moveend", updateCount);
      updateCount();

      // maps inside hidden tabs need a size refresh when shown
      el._csRefresh = () => map.invalidateSize();
    });
  }

  /*==========================================================
    29. Simple Tabs, Chips & Segments
  =============================================================*/
  function simpleTabs() {
    $$("[data-tabs]").forEach((group) => {
      const buttons = $$("[data-tab]", group);
      buttons.forEach((button) => {
        button.addEventListener("click", (e) => {
          e.preventDefault();
          buttons.forEach((b) => {
            b.classList.toggle("active", b === button);
            b.setAttribute("aria-selected", b === button ? "true" : "false");
            const panel = $(b.dataset.tab);
            if (panel) panel.classList.toggle("active", b === button);
          });
          const panel = $(button.dataset.tab);
          if (panel) $$(".cs_leaflet_map", panel).forEach((m) => m._csRefresh && m._csRefresh());
        });
      });
    });

    // single-choice button groups (segments, bed chips, time chips)
    $$(".cs_segment, .cs_beds_chips, [data-choice]").forEach((group) => {
      const buttons = $$("button", group);
      buttons.forEach((button) =>
        button.addEventListener("click", () => {
          buttons.forEach((b) => b.classList.toggle("active", b === button));
        })
      );
    });

    // chip filters: <div data-filter-group data-filter-target="#list"><button data-filter="all|cat">
    $$("[data-filter-group]").forEach((group) => {
      const target = $(group.dataset.filterTarget);
      if (!target) return;
      const buttons = $$("[data-filter]", group);
      buttons.forEach((button) =>
        button.addEventListener("click", () => {
          const value = button.dataset.filter;
          buttons.forEach((b) => b.classList.toggle("active", b === button));
          $$("[data-filter-item]", target).forEach((item) => {
            const cats = (item.dataset.cat || "").split(" ");
            item.classList.toggle("is-hidden", value !== "all" && !cats.includes(value));
          });
          if (typeof AOS !== "undefined") AOS.refresh();
        })
      );
    });
  }

  /*==========================================================
    30. Affordability Calculator
  =============================================================*/
  function affordability() {
    $$(".cs_afford").forEach((box) => {
      const inputs = $$("input[type='range']", box);
      const value = (name) => {
        const input = $('[name="' + name + '"]', box);
        return input ? parseFloat(input.value) : 0;
      };
      const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
      const short = (n) => (n >= 1e6 ? "$" + (n / 1e6).toFixed(2) + "M" : "$" + Math.round(n / 1e3) + "k");
      const fill = $(".cs_gauge_fill", box);
      const length = fill ? fill.getTotalLength() : 0;
      if (fill) fill.style.strokeDasharray = length;

      const update = () => {
        inputs.forEach((input) => {
          const out = $('output[for="' + input.id + '"]', box);
          if (out) out.textContent = input.dataset.suffix ? input.value + input.dataset.suffix : money(input.value);
        });
        const income = value("income") / 12;
        const debts = value("debts");
        const down = value("down");
        const rate = value("rate") / 100 / 12;
        // 36% back-end ratio, 30-year loan
        const payment = Math.max(income * 0.36 - debts, 0);
        const months = 360;
        const loan = rate ? (payment * (1 - Math.pow(1 + rate, -months))) / rate : payment * months;
        const price = loan + down;
        const max = parseFloat(box.dataset.max) || 1500000;
        if (fill) fill.style.strokeDashoffset = length - Math.min(price / max, 1) * length;
        const set = (sel, text) => $$(sel, box).forEach((el) => (el.textContent = text));
        set(".cs_gauge_value", short(price));
        set("[data-afford='price']", money(price));
        set("[data-afford='payment']", money(payment) + "/mo");
        set("[data-afford='loan']", money(loan));
      };
      inputs.forEach((input) => input.addEventListener("input", update));
      update();
    });
  }

  /*==========================================================
    31. Tour Date Slots & Budget Filter
  =============================================================*/
  function tourAndBudget() {
    $$(".cs_date_slots").forEach((wrap) => {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const today = new Date();
      wrap.innerHTML = "";
      for (let i = 1; i <= 7; i++) {
        const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
        const button = document.createElement("button");
        button.type = "button";
        button.innerHTML = days[d.getDay()] + "<b>" + d.getDate() + "</b>" + months[d.getMonth()];
        button.setAttribute("aria-label", days[d.getDay()] + " " + d.getDate() + " " + months[d.getMonth()]);
        if (i === 1) button.classList.add("active");
        button.addEventListener("click", () => {
          $$("button", wrap).forEach((b) => b.classList.toggle("active", b === button));
        });
        wrap.append(button);
      }
    });

    $$("[data-budget-range]").forEach((range) => {
      const list = $(range.dataset.budgetRange);
      const output = $('output[for="' + range.id + '"]');
      const empty = list && $(".cs_empty_state", list.parentElement);
      const update = () => {
        const max = parseFloat(range.value);
        if (output) output.textContent = "$" + max.toLocaleString("en-US") + "/mo";
        let visible = 0;
        $$("[data-price]", list).forEach((item) => {
          const show = parseFloat(item.dataset.price) <= max;
          item.classList.toggle("is-hidden", !show);
          if (show) visible++;
        });
        if (empty) empty.classList.toggle("active", visible === 0);
      };
      range.addEventListener("input", update);
      update();
    });
  }
  /*==========================================================
    32. Share, Filter Chips & Map Toggle
  =============================================================*/
  function listingTools() {
    on($$("[data-share]"), "click", async function (e) {
      e.preventDefault();
      const data = { title: document.title, url: window.location.href };
      try {
        if (navigator.share) {
          await navigator.share(data);
          return;
        }
        await navigator.clipboard.writeText(data.url);
        toast("Link copied to clipboard", "fa-link");
      } catch (err) {
        /* share cancelled */
      }
    });
    on($$("[data-print]"), "click", (e) => {
      e.preventDefault();
      window.print();
    });

    // removable active filter chips
    $$(".cs_active_filters").forEach((wrap) => {
      const counter = $(".cs_filter_count", wrap.closest(".cs_listing_topbar") || document);
      const refresh = () => {
        if (counter) counter.textContent = $$("button", wrap).length;
      };
      wrap.addEventListener("click", (e) => {
        const chip = e.target.closest("button");
        if (!chip) return;
        chip.remove();
        refresh();
      });
      const clear = $(".cs_clear_filters", wrap.parentElement);
      if (clear) {
        clear.addEventListener("click", () => {
          wrap.innerHTML = "";
          refresh();
        });
      }
    });
  }
  /*==========================================================
    33. Dashboard Shell (sidebar, dropdowns)
  =============================================================*/
  function dashShell() {
    const sidebar = $(".cs_dash_sidebar");
    const overlay = $(".cs_dash_overlay");
    const setSidebar = (open) => {
      if (sidebar) sidebar.classList.toggle("active", open);
      if (overlay) overlay.classList.toggle("active", open);
    };
    on($$(".cs_dash_toggle"), "click", () => setSidebar(!sidebar.classList.contains("active")));
    on($$(".cs_dash_close"), "click", () => setSidebar(false));
    // wide tables: drag sideways with the mouse
    $$(".cs_dash_table").forEach(dragScroll);
    if (overlay) overlay.addEventListener("click", () => setSidebar(false));

    $$(".cs_dropdown").forEach((drop) => {
      const button = $("[data-dropdown]", drop);
      if (!button) return;
      button.setAttribute("aria-expanded", "false");
      button.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = !drop.classList.contains("active");
        $$(".cs_dropdown.active").forEach((d) => d.classList.remove("active"));
        drop.classList.toggle("active", open);
        button.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
    const closeAll = () => $$(".cs_dropdown.active").forEach((d) => {
      d.classList.remove("active");
      const b = $("[data-dropdown]", d);
      if (b) b.setAttribute("aria-expanded", "false");
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".cs_dropdown_menu")) closeAll();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAll();
        setSidebar(false);
      }
    });
  }

  /*==========================================================
    34. Line Chart (SVG, crosshair tooltip, table view)
  =============================================================*/
  function lineCharts() {
    const NS = "http://www.w3.org/2000/svg";
    const el = (tag, attrs = {}) => {
      const node = document.createElementNS(NS, tag);
      Object.keys(attrs).forEach((k) => node.setAttribute(k, attrs[k]));
      return node;
    };
    $$("[data-line-chart]").forEach((box) => {
      const values = box.dataset.values.split(",").map(Number);
      const labels = (box.dataset.labels || "").split(",");
      const name = box.dataset.name || "Value";
      const money = box.dataset.format === "money";
      const fmt = (v) => (money ? "$" : "") + Math.round(v).toLocaleString("en-US");
      const W = 720;
      const H = 280;
      const pad = { t: 24, r: 56, b: 34, l: 48 };
      const max = Math.max(...values);
      const step = Math.pow(10, Math.floor(Math.log10(max || 1)));
      const top = Math.ceil((max * 1.1) / step) * step || 1;
      const x = (i) => pad.l + (i * (W - pad.l - pad.r)) / Math.max(values.length - 1, 1);
      const y = (v) => H - pad.b - (v / top) * (H - pad.t - pad.b);

      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `${name} chart, ${labels[0]} to ${labels[labels.length - 1]}` });
      const defs = el("defs");
      const grad = el("linearGradient", { id: "cs_chart_gradient", x1: 0, y1: 0, x2: 0, y2: 1 });
      grad.append(el("stop", { offset: "0%", "stop-color": "currentColor", "stop-opacity": 0.18 }));
      grad.append(el("stop", { offset: "100%", "stop-color": "currentColor", "stop-opacity": 0 }));
      defs.append(grad);
      svg.append(defs);
      svg.style.color = "var(--chart-color)";

      const grid = el("g", { class: "cs_chart_grid" });
      const axis = el("g", { class: "cs_chart_axis" });
      for (let i = 0; i <= 4; i++) {
        const v = (top / 4) * i;
        grid.append(el("line", { x1: pad.l, x2: W - pad.r, y1: y(v), y2: y(v) }));
        const t = el("text", { x: pad.l - 10, y: y(v) + 4, "text-anchor": "end" });
        t.textContent = v >= 1000 ? (money ? "$" : "") + v / 1000 + "k" : (money ? "$" : "") + v;
        axis.append(t);
      }
      labels.forEach((label, i) => {
        if (values.length > 8 && i % 2 && i !== labels.length - 1) return;
        const t = el("text", { x: x(i), y: H - 10, "text-anchor": "middle" });
        t.textContent = label;
        axis.append(t);
      });
      svg.append(grid, axis);

      const points = values.map((v, i) => [x(i), y(v)]);
      const line = points.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
      svg.append(el("path", { class: "cs_chart_area", d: `${line} L${x(values.length - 1)} ${H - pad.b} L${pad.l} ${H - pad.b} Z` }));
      svg.append(el("path", { class: "cs_chart_line", d: line }));

      // direct label on the latest point only
      const last = points[points.length - 1];
      svg.append(el("circle", { class: "cs_chart_end", cx: last[0], cy: last[1], r: 5 }));
      const endLabel = el("text", { class: "cs_chart_end_label", x: last[0] + 10, y: last[1] + 4 });
      endLabel.textContent = fmt(values[values.length - 1]);
      svg.append(endLabel);

      const cross = el("line", { class: "cs_chart_cross", y1: pad.t, y2: H - pad.b });
      const dot = el("circle", { class: "cs_chart_dot", r: 6 });
      svg.append(cross, dot);
      box.prepend(svg);

      const tip = document.createElement("div");
      tip.className = "cs_chart_tip";
      tip.setAttribute("aria-hidden", "true");
      box.append(tip);

      const show = (clientX) => {
        const rect = svg.getBoundingClientRect();
        const sx = ((clientX - rect.left) / rect.width) * W;
        let i = Math.round(((sx - pad.l) / (W - pad.l - pad.r)) * (values.length - 1));
        i = Math.max(0, Math.min(values.length - 1, i));
        const [px, py] = points[i];
        cross.setAttribute("x1", px);
        cross.setAttribute("x2", px);
        dot.setAttribute("cx", px);
        dot.setAttribute("cy", py);
        tip.innerHTML = "<span></span><b></b>";
        tip.firstChild.textContent = labels[i] + " · " + name;
        tip.lastChild.textContent = fmt(values[i]);
        tip.style.left = (px / W) * rect.width + "px";
        tip.style.top = (py / H) * rect.height + "px";
        box.classList.add("is-hover");
      };
      svg.addEventListener("mousemove", (e) => show(e.clientX));
      svg.addEventListener("touchstart", (e) => show(e.touches[0].clientX), { passive: true });
      svg.addEventListener("touchmove", (e) => show(e.touches[0].clientX), { passive: true });
      svg.addEventListener("mouseleave", () => box.classList.remove("is-hover"));

      // accessible table view
      const toggle = $(".cs_table_view_toggle", box.closest(".cs_dash_card") || box.parentElement);
      if (toggle) {
        const table = document.createElement("div");
        table.className = "cs_dash_table";
        table.hidden = true;
        table.innerHTML = "<table><thead><tr><th>Month</th><th></th></tr></thead><tbody></tbody></table>";
        $("thead th:last-child", table).textContent = name;
        values.forEach((v, i) => {
          const tr = document.createElement("tr");
          tr.innerHTML = "<td></td><td></td>";
          tr.firstChild.textContent = labels[i];
          tr.lastChild.textContent = fmt(v);
          $("tbody", table).append(tr);
        });
        box.after(table);
        toggle.addEventListener("click", () => {
          const showTable = table.hidden;
          table.hidden = !showTable;
          box.hidden = showTable;
          toggle.textContent = showTable ? "Show chart" : "Show table";
        });
      }
    });
    $$(".cs_hbar_fill").forEach((bar) => {
      const max = parseFloat(bar.dataset.max) || 100;
      requestAnimationFrame(() => (bar.style.width = (parseFloat(bar.dataset.value) / max) * 100 + "%"));
    });
  }

  /*==========================================================
    35. Dashboard Tables (filter tabs, select all, delete)
  =============================================================*/
  function dashTables() {
    $$("[data-status-tabs]").forEach((tabsEl) => {
      const table = $(tabsEl.dataset.statusTabs);
      if (!table) return;
      const buttons = $$("button", tabsEl);
      buttons.forEach((button) =>
        button.addEventListener("click", () => {
          buttons.forEach((b) => b.classList.toggle("active", b === button));
          const value = button.dataset.status;
          $$("tbody tr", table).forEach((tr) => {
            tr.hidden = value !== "all" && tr.dataset.status !== value;
          });
        })
      );
    });

    $$(".cs_dash_table").forEach((wrap) => {
      const all = $("[data-select-all]", wrap);
      const bar = $(".cs_bulk_bar", wrap.parentElement);
      const boxes = () => $$("tbody input[type='checkbox']", wrap);
      const refresh = () => {
        const checked = boxes().filter((b) => b.checked).length;
        if (bar) {
          bar.classList.toggle("active", checked > 0);
          const count = $(".cs_bulk_count", bar);
          if (count) count.textContent = checked;
        }
        if (all) all.checked = checked > 0 && checked === boxes().length;
      };
      if (all) all.addEventListener("change", () => {
        boxes().forEach((b) => (b.checked = all.checked));
        refresh();
      });
      wrap.addEventListener("change", (e) => {
        if (e.target.matches("tbody input[type='checkbox']")) refresh();
      });
      wrap.addEventListener("click", (e) => {
        // approve a pending row (e.g. a new agent): mark it Active
        const approve = e.target.closest("[data-approve-agent]");
        if (approve) {
          const row = approve.closest("tr");
          row.dataset.status = "Active";
          const badge = $(".cs_status", row);
          if (badge) badge.outerHTML = '<span class="cs_status cs_good"><i class="fa-solid fa-circle-check"></i>Active</span>';
          approve.remove();
          toast("Agent approved", "fa-circle-check");
          return;
        }
        const del = e.target.closest(".cs_row_delete");
        if (!del) return;
        if (!window.confirm("Delete this item? This cannot be undone.")) return;
        del.closest("tr").remove();
        toast("Item deleted", "fa-trash-can");
        refresh();
      });
      if (bar) {
        const bulkDelete = $("[data-bulk-delete]", bar);
        if (bulkDelete) bulkDelete.addEventListener("click", () => {
          const rows = boxes().filter((b) => b.checked);
          if (!rows.length || !window.confirm("Delete " + rows.length + " selected items?")) return;
          rows.forEach((b) => b.closest("tr").remove());
          toast(rows.length + " items deleted", "fa-trash-can");
          refresh();
        });
      }
    });
  }

  /*==========================================================
    36. Add Property Wizard, Uploads & Location Picker
  =============================================================*/
  function dashWizard() {
    $$(".cs_wizard").forEach((wizard) => {
      const steps = $$(".cs_wizard_steps li", wizard);
      const panels = $$(".cs_wizard_panel", wizard);
      let current = 0;
      const go = (index) => {
        current = Math.max(0, Math.min(panels.length - 1, index));
        panels.forEach((p, i) => p.classList.toggle("active", i === current));
        steps.forEach((s, i) => {
          s.classList.toggle("active", i === current);
          s.classList.toggle("done", i < current);
          s.setAttribute("aria-current", i === current ? "step" : "false");
        });
        $$(".cs_leaflet_map", panels[current]).forEach((m) => m._csRefresh && m._csRefresh());
        const prev = $("[data-wizard-prev]", wizard);
        const next = $("[data-wizard-next]", wizard);
        if (prev) prev.style.visibility = current === 0 ? "hidden" : "visible";
        if (next) $(".cs_btn_text", next).textContent = current === panels.length - 1 ? "Publish Listing" : "Continue";
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
      steps.forEach((s, i) => s.addEventListener("click", () => go(i)));
      on($$("[data-wizard-prev]", wizard), "click", () => go(current - 1));
      on($$("[data-wizard-next]", wizard), "click", () => {
        const required = $$("[required]", panels[current]);
        const invalid = required.find((f) => !f.checkValidity());
        if (invalid) {
          // a custom select hides the real <select>, so point at its field
          if (invalid.tomselect) {
            const ts = invalid.tomselect;
            ts.wrapper.classList.add("cs_invalid");
            ts.wrapper.scrollIntoView({ block: "center", behavior: "smooth" });
            ts.focus();
            ts.open();
            ts.on("change", () => ts.wrapper.classList.remove("cs_invalid"));
          } else {
            invalid.reportValidity();
          }
          return;
        }
        if (current === panels.length - 1) {
          toast("Your listing has been submitted for review", "fa-circle-check");
          return;
        }
        go(current + 1);
      });
      go(0);
    });

    // image uploads with previews
    $$(".cs_upload").forEach((zone) => {
      const input = $("input[type='file']", zone);
      const previews = zone.nextElementSibling && zone.nextElementSibling.matches(".cs_upload_previews") ? zone.nextElementSibling : null;
      if (!input || !previews) return;
      const label = () => $$("figure", previews).forEach((f, i) => {
        const cap = $("figcaption", f);
        if (cap) cap.hidden = i !== 0;
      });
      // .cs_single keeps one image (e.g. a post's featured image)
      const single = previews.classList.contains("cs_single");
      const add = (files) => {
        let images = Array.from(files).filter((f) => f.type.startsWith("image/"));
        if (single && images.length) {
          images = images.slice(0, 1);
          $$("figure", previews).forEach((f) => {
            const img = $("img", f);
            if (img && img.src.startsWith("blob:")) URL.revokeObjectURL(img.src);
            f.remove();
          });
        }
        images
          .forEach((file) => {
            const fig = document.createElement("figure");
            const img = document.createElement("img");
            img.alt = file.name;
            img.src = URL.createObjectURL(file);
            const remove = document.createElement("button");
            remove.type = "button";
            remove.setAttribute("aria-label", "Remove " + file.name);
            remove.innerHTML = '<i class="fa-solid fa-xmark"></i>';
            remove.addEventListener("click", () => {
              URL.revokeObjectURL(img.src);
              fig.remove();
              label();
            });
            const cap = document.createElement("figcaption");
            cap.textContent = "Cover";
            fig.append(img, remove, cap);
            previews.append(fig);
          });
        label();
      };
      input.addEventListener("change", () => add(input.files));
      ["dragenter", "dragover"].forEach((ev) => zone.addEventListener(ev, () => zone.classList.add("is-drag")));
      ["dragleave", "drop"].forEach((ev) => zone.addEventListener(ev, () => zone.classList.remove("is-drag")));
      $$("button", previews).forEach((b) => b.addEventListener("click", () => {
        b.closest("figure").remove();
        label();
      }));
    });

    // click the map to set the property location
    $$(".cs_leaflet_map[data-picker]").forEach((el) => {
      const map = el._csMap;
      if (!map || typeof L === "undefined") return;
      const form = el.closest("form") || document;
      const lat = $('[name="lat"]', form);
      const lng = $('[name="lng"]', form);
      const marker = L.marker(map.getCenter(), {
        draggable: true,
        icon: L.divIcon({ className: "cs_map_pin cs_type_home", html: '<span><i class="fa-solid fa-house"></i></span>', iconSize: [0, 0] }),
      }).addTo(map);
      const sync = (latlng) => {
        if (lat) lat.value = latlng.lat.toFixed(5);
        if (lng) lng.value = latlng.lng.toFixed(5);
      };
      map.on("click", (e) => {
        marker.setLatLng(e.latlng);
        sync(e.latlng);
      });
      marker.on("dragend", () => sync(marker.getLatLng()));
      sync(marker.getLatLng());
    });
  }

  /*==========================================================
    37. Messages
  =============================================================*/
  function dashChat() {
    $$(".cs_chat").forEach((chat) => {
      const threads = $$(".cs_chat_threads button", chat);
      const head = $(".cs_chat_head", chat);
      const list = $(".cs_chat_messages", chat);
      const time = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const addMessage = (text, me) => {
        const msg = document.createElement("div");
        msg.className = "cs_msg" + (me ? " cs_me" : "");
        msg.textContent = text;
        const small = document.createElement("small");
        small.textContent = time();
        msg.append(small);
        list.append(msg);
        list.scrollTop = list.scrollHeight;
      };
      threads.forEach((thread) =>
        thread.addEventListener("click", () => {
          threads.forEach((t) => t.classList.toggle("active", t === thread));
          thread.classList.remove("cs_unread");
          if (head) {
            $("img", head).src = $("img", thread).src;
            $("b", head).textContent = $(".cs_thread_top b", thread).textContent;
          }
          chat.classList.add("is-open");
        })
      );
      on($$(".cs_chat_back", chat), "click", () => chat.classList.remove("is-open"));
      const form = $(".cs_chat_composer", chat);
      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const input = $("input", form);
          const text = input.value.trim();
          if (!text) return;
          addMessage(text, true);
          input.value = "";
          setTimeout(() => addMessage("Thanks! I’ll check and get back to you shortly.", false), 1200);
        });
      }
      if (list) list.scrollTop = list.scrollHeight;
    });
  }

  /*==========================================================
    38. Favourites, Profile & Reviews helpers
  =============================================================*/
  function dashMisc() {
    // favourites saved with the heart button
    $$("[data-wishlist-list]").forEach((wrap) => {
      const saved = store.get("dreamwell_wishlist");
      const counter = $$("[data-wishlist-count]");
      const empty = $(".cs_empty_state", wrap.parentElement);
      const render = () => {
        const items = store.get("dreamwell_wishlist");
        counter.forEach((c) => (c.textContent = items.length || $$("[data-fav]", wrap).length));
        if (empty) empty.classList.toggle("active", !$$("[data-fav]", wrap).length);
      };
      if (saved.length) {
        wrap.innerHTML = "";
        saved.forEach((item) => {
          const col = document.createElement("div");
          col.className = "w-full max-w-full shrink-0 px-12 xl:flex-none xl:w-1/2";
          col.dataset.fav = item.id;
          col.innerHTML =
            '<article class="cs_listing_row"><a class="cs_listing_row_thumb"><img alt=""><span class="cs_listing_time"></span></a>' +
            '<div class="cs_listing_row_body"><div class="cs_listing_row_price mb-6"></div><h3 class="text-20 max-lg:text-[18px] font-semibold font-body mb-6"><a></a></h3>' +
            '<p class="text-14 mb-12"><i class="fa-solid fa-location-dot text-accent"></i> <span></span></p>' +
            '<div class="cs_listing_row_specs"><span class="cs_fav_specs"></span><button type="button" class="cs_text_link border-0 bg-transparent ms-auto p-0" data-unsave><i class="fa-solid fa-heart-crack"></i> Remove</button></div></div></article>';
          $$("a", col).forEach((a) => a.setAttribute("href", item.url || "property-details.html"));
          $("img", col).src = item.img;
          $("img", col).alt = item.title;
          $(".cs_listing_time", col).textContent = item.status || "Saved";
          $(".cs_listing_row_price", col).textContent = item.price;
          $("h3 a", col).textContent = item.title;
          $("p span", col).textContent = item.location;
          $(".cs_fav_specs", col).textContent = [item.beds, item.baths, item.area].filter(Boolean).join(" · ");
          wrap.append(col);
        });
      }
      wrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-unsave]");
        if (!btn) return;
        const col = btn.closest("[data-fav]");
        store.set("dreamwell_wishlist", store.get("dreamwell_wishlist").filter((i) => i.id !== col.dataset.fav));
        col.remove();
        toast("Removed from favourites", "fa-heart-crack");
        render();
      });
      render();
    });

    // avatar preview
    $$(".cs_avatar_upload input[type='file']").forEach((input) => {
      input.addEventListener("change", () => {
        const file = input.files[0];
        const img = $("img", input.closest(".cs_avatar_upload"));
        if (file && img && file.type.startsWith("image/")) img.src = URL.createObjectURL(file);
      });
    });

    // password strength
    $$("[data-strength]").forEach((input) => {
      const meter = $(input.dataset.strength);
      const label = meter && meter.nextElementSibling;
      const words = ["Too short", "Weak", "Fair", "Good", "Strong"];
      input.addEventListener("input", () => {
        const v = input.value;
        let score = 0;
        if (v.length >= 8) score++;
        if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
        if (/\d/.test(v)) score++;
        if (/[^A-Za-z0-9]/.test(v)) score++;
        if (meter) meter.dataset.level = v ? Math.max(score, 1) : 0;
        if (label) label.textContent = v ? words[score] : "";
      });
    });

    // review replies
    on($$("[data-reply-toggle]"), "click", function () {
      const box = $(".cs_reply_box", this.closest(".cs_dash_review"));
      if (box) box.classList.toggle("active");
    });
    $$(".cs_reply_box form").forEach((form) =>
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = $("textarea", form).value.trim();
        if (!text) return;
        const reply = document.createElement("div");
        reply.className = "cs_reply";
        reply.innerHTML = '<b class="text-heading block text-14">Your reply</b><span></span>';
        $("span", reply).textContent = text;
        form.closest(".cs_reply_box").replaceWith(reply);
        toast("Reply published");
      })
    );
  }
  /*==========================================================
    39. Theme Toggle (light / dark)
  =============================================================*/
  function themeToggle() {
    const root = document.documentElement;
    const paint = () => {
      const dark = root.getAttribute("data-theme") === "dark";
      $$(".cs_theme_toggle").forEach((btn) => {
        btn.setAttribute("aria-pressed", dark ? "true" : "false");
        btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      });
    };
    on($$(".cs_theme_toggle"), "click", () => {
      const dark = root.getAttribute("data-theme") !== "dark";
      if (dark) root.setAttribute("data-theme", "dark");
      else root.removeAttribute("data-theme");
      try {
        localStorage.setItem("dreamwell_theme", dark ? "dark" : "light");
      } catch (e) {
        /* storage unavailable */
      }
      paint();
    });
    paint();
  }

  /*==========================================================
    40. Filter Drawer (fixed off-canvas filters)
  =============================================================*/
  function filterDrawer() {
    const drawer = $(".cs_filter_drawer");
    if (!drawer) return;
    const overlay = $(".cs_filter_drawer_overlay");
    const openers = $$("[data-filter-drawer-open]");
    let lastFocus = null;

    const setOpen = (open) => {
      drawer.classList.toggle("active", open);
      if (overlay) overlay.classList.toggle("active", open);
      drawer.setAttribute("aria-hidden", String(!open));
      openers.forEach((btn) => btn.setAttribute("aria-expanded", String(open)));
      document.body.classList.toggle("cs_drawer_open", open);
      if (lenis) {
        if (open) lenis.stop();
        else lenis.start();
      }
      if (open) {
        lastFocus = document.activeElement;
        const close = $(".cs_filter_drawer_close", drawer);
        if (close) setTimeout(() => close.focus(), 50);
      } else if (lastFocus) {
        lastFocus.focus();
      }
    };

    on(openers, "click", (e) => {
      e.preventDefault();
      setOpen(true);
    });
    on($$("[data-filter-drawer-close]"), "click", () => setOpen(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("active")) setOpen(false);
    });
    on($$("[data-filter-drawer-reset]", drawer), "click", () => {
      $$("input[type='checkbox'], input[type='radio']", drawer).forEach((el) => (el.checked = false));
      $$("input[type='text'], input[type='number']", drawer).forEach((el) => (el.value = ""));
    });
  }

  /*==========================================================
    41. Blog Post Editor (write / edit post)
  =============================================================*/
  function postEditor() {
    $$("[data-editor]").forEach((el) => {
      if (typeof Quill === "undefined" || el.classList.contains("ql-container")) return;
      const quill = new Quill(el, {
        theme: "snow",
        placeholder: el.dataset.placeholder || "",
        modules: {
          toolbar: [
            [{ header: [2, 3, false] }],
            ["bold", "italic", "underline", "strike"],
            [{ list: "ordered" }, { list: "bullet" }],
            ["blockquote", "link", "image"],
            [{ align: [] }],
            ["clean"],
          ],
        },
      });
      el._quill = quill;
      // toolbar buttons have no text, so give them names for screen readers
      const toolbar = el.previousElementSibling;
      if (toolbar) {
        $$("button[class^='ql-']", toolbar).forEach((btn) => {
          const name = btn.className.replace("ql-", "");
          const value = btn.value ? " " + btn.value : "";
          btn.setAttribute("aria-label", (name + value).replace("ordered", "numbered list").replace("bullet", "bulleted list"));
        });
      }
      quill.root.setAttribute("aria-labelledby", el.getAttribute("aria-labelledby") || "");
      quill.root.setAttribute("role", "textbox");
      quill.root.setAttribute("aria-multiline", "true");
      const hidden = $(el.dataset.editor);
      const stats = el.dataset.stats ? $(el.dataset.stats) : null;
      const sync = () => {
        const text = quill.getText().trim();
        const words = text ? text.split(/\s+/).length : 0;
        if (hidden) hidden.value = words ? quill.getSemanticHTML().replace(/&nbsp;/g, " ") : "";
        if (stats) stats.textContent = `${words.toLocaleString()} ${words === 1 ? "word" : "words"} · ${Math.max(words ? 1 : 0, Math.round(words / 200))} min read`;
      };
      quill.on("text-change", sync);
      sync();
    });

    // permalink follows the title until the user edits it
    $$("[data-slug-from]").forEach((slug) => {
      const source = $(slug.dataset.slugFrom);
      if (!source) return;
      const slugify = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
      let auto = !slug.value;
      source.addEventListener("input", () => {
        if (!auto) return;
        slug.value = slugify(source.value);
        slug.dispatchEvent(new Event("input"));
      });
      slug.addEventListener("input", (e) => {
        if (e.isTrusted) auto = !slug.value;
      });
      slug.addEventListener("change", () => (slug.value = slugify(slug.value)));
    });

    // "12 / 60" counters under fields with data-counter + maxlength
    $$("[data-counter][maxlength]").forEach((field) => {
      const max = +field.getAttribute("maxlength");
      const count = document.createElement("span");
      count.className = "cs_char_count";
      count.setAttribute("aria-live", "polite");
      field.after(count);
      const update = () => {
        count.textContent = `${field.value.length} / ${max}`;
        count.classList.toggle("is-near", field.value.length >= max * 0.9);
      };
      field.addEventListener("input", update);
      update();
    });

    // search result preview
    $$("[data-serp]").forEach((box) => {
      // first filled field, in the order listed
      const first = (list) => list.split(",").map((s) => $(s.trim())).filter(Boolean)
        .map((f) => f.value.trim()).find(Boolean);
      const fields = [box.dataset.title, box.dataset.desc, box.dataset.slug].join(",");
      const title = $("[data-serp-title]", box);
      const desc = $("[data-serp-desc]", box);
      const slug = $("[data-serp-slug]", box);
      const defaults = [title.textContent, desc.textContent, slug.textContent];
      const update = () => {
        title.textContent = first(box.dataset.title) || defaults[0];
        desc.textContent = first(box.dataset.desc) || defaults[1];
        slug.textContent = first(box.dataset.slug) || defaults[2];
      };
      $$(fields).forEach((f) => f.addEventListener("input", update));
      update();
    });

    // tag input: pick existing tags or type new ones
    if (typeof TomSelect !== "undefined") {
      $$("select.cs_tag_select").forEach((select) => {
        if (select.tomselect) return;
        new TomSelect(select, {
          create: true,
          createOnBlur: true,
          persist: false,
          maxItems: 10,
          placeholder: select.dataset.placeholder || "",
          dropdownParent: "body",
          dropdownClass: "ts-dropdown cs_select_dropdown",
          render: {
            item: (data, escape) =>
              `<div>${escape(data.text)}<button type="button" class="cs_tag_remove" tabindex="-1" aria-label="Remove ${escape(data.text)}">&times;</button></div>`,
            option_create: (data, escape) =>
              `<div class="create">Add tag <b>${escape(data.input)}</b></div>`,
          },
          onInitialize() {
            this.dropdown.setAttribute("data-lenis-prevent", "");
            this.control.addEventListener("mousedown", (e) => {
              const remove = e.target.closest(".cs_tag_remove");
              if (!remove) return;
              e.preventDefault();
              e.stopPropagation();
              this.removeItem(remove.parentElement.dataset.value);
            });
          },
        });
      });
    }

    // demo save / publish / update / trash
    $$("form[data-post-form]").forEach((form) => {
      const status = $("[data-post-status]", form);
      const saved = $("[data-post-saved]", form);
      const editor = $("[data-editor]", form);
      const setStatus = (label, tone) => {
        if (!status) return;
        status.className = "cs_status " + tone;
        status.innerHTML = `<i class="fa-solid fa-circle"></i>${label}`;
      };
      const stamp = () => {
        if (!saved) return;
        const now = new Date();
        saved.textContent = "Saved at " + now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      };
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const action = e.submitter ? e.submitter.dataset.postAction : "draft";
        const title = $("[name='title']", form);
        const empty = editor && editor._quill ? !editor._quill.getText().trim() : false;
        if (title && !title.value.trim()) {
          title.focus();
          return toast("Add a title for your post", "fa-circle-exclamation");
        }
        if (action !== "draft" && empty) {
          if (editor._quill) editor._quill.focus();
          return toast("Write some content before publishing", "fa-circle-exclamation");
        }
        stamp();
        if (action === "draft") {
          setStatus("Draft", "cs_neutral");
          toast("Draft saved");
        } else if (action === "update") {
          setStatus("Published", "cs_good");
          toast("Post updated");
        } else {
          const date = $("[name='publish_at']", form);
          const later = date && date._flatpickr && date._flatpickr.selectedDates[0] > new Date();
          setStatus(later ? "Scheduled" : "Published", later ? "cs_warning" : "cs_good");
          toast(later ? "Post scheduled" : "Post published");
        }
      });
      on($$("[data-post-trash]", form), "click", () => {
        if (!window.confirm("Move this post to the trash? You can restore it within 30 days.")) return;
        setStatus("In trash", "cs_critical");
        toast("Post moved to trash", "fa-trash-can");
      });
    });
  }
  /*==========================================================
    42. Direction Toggle (RTL demo)
  =============================================================*/
  function dirToggle() {
    const root = document.documentElement;
    const rtl = root.getAttribute("dir") === "rtl";
    $$("[data-dir-toggle]").forEach((link) => {
      link.textContent = rtl ? "LTR Version" : "RTL Version";
      link.addEventListener("click", (e) => {
        e.preventDefault();
        try {
          localStorage.setItem("dreamwell_dir", rtl ? "ltr" : "rtl");
        } catch (err) {
          /* storage unavailable */
        }
        location.reload();
      });
    });
  }

  /*==========================================================
    43. Header Variants
  =============================================================*/
  function megaMenu() {
    const page = location.pathname.split("/").pop() || "index.html";
    $$(".cs_mega_menu a[href]").forEach((link) => {
      if (link.getAttribute("href") === page) link.classList.add("cs_current");
    });

    const thumbs = $$("img[data-mega-src]");
    if (!thumbs.length) return;
    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      thumbs.forEach((img) => {
        img.src = img.dataset.megaSrc;
        img.removeAttribute("data-mega-src");
      });
    };
    $$(".cs_has_mega").forEach((item) => {
      item.addEventListener("pointerenter", load, { once: true });
      item.addEventListener("focusin", load, { once: true });
    });
    window.addEventListener("load", () => setTimeout(load, 1500), { once: true });
  }

  // Side header: .cs_side_toggle opens #cs_side_header
  function sideHeader() {
    $$(".cs_side_toggle").forEach((toggle) => {
      const panelWrap = document.getElementById(toggle.getAttribute("aria-controls"));
      if (!panelWrap) return;
      const panel = $(".cs_side_header_panel", panelWrap);

      const open = () => {
        panelWrap.classList.add("cs_active");
        panelWrap.removeAttribute("aria-hidden");
        panelWrap.inert = false;
        toggle.setAttribute("aria-expanded", "true");
        document.documentElement.classList.add("cs_side_open");
        if (lenis) lenis.stop();
        setTimeout(() => panel && panel.focus(), 60);
      };
      const close = (returnFocus = true) => {
        panelWrap.classList.remove("cs_active");
        panelWrap.setAttribute("aria-hidden", "true");
        panelWrap.inert = true;
        toggle.setAttribute("aria-expanded", "false");
        document.documentElement.classList.remove("cs_side_open");
        if (lenis) lenis.start();
        if (returnFocus) toggle.focus();
      };

      panelWrap.inert = true;
      toggle.addEventListener("click", open);
      on($$("[data-side-header-close]", panelWrap), "click", () => close());
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && panelWrap.classList.contains("cs_active")) close();
      });
      // keep Tab inside the open panel
      panelWrap.addEventListener("keydown", (e) => {
        if (e.key !== "Tab") return;
        const items = $$("a[href], button:not([disabled]), select, input", panel).filter(
          (el) => el.offsetParent !== null
        );
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      });
      // links: close first, then follow (in-page anchors scroll smoothly)
      $$("a[href]", panel).forEach((link) => {
        link.addEventListener("click", (e) => {
          const href = link.getAttribute("href");
          if (href.startsWith("#") && href.length > 1) {
            const target = $(href);
            if (!target) return;
            e.preventDefault();
            close(false);
            if (lenis) lenis.scrollTo(target, { offset: -110 });
            else target.scrollIntoView({ behavior: "smooth" });
          } else {
            close(false);
          }
        });
      });
    });

    // accordion inside the side menu
    on($$(".cs_side_nav_toggle"), "click", function () {
      const list = this.nextElementSibling;
      const expanded = this.getAttribute("aria-expanded") === "true";
      $$(".cs_side_nav_toggle[aria-expanded='true']").forEach((other) => {
        if (other === this) return;
        other.setAttribute("aria-expanded", "false");
        if (other.nextElementSibling) slideUp(other.nextElementSibling, 300);
      });
      this.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (list) slide(list, !expanded, 300);
    });
  }

  // Top bar (Header V4): language + currency switchers.
  function topBar() {
    const rtl = document.documentElement.getAttribute("dir") === "rtl";
    $$("[data-lang-switch]").forEach((select) => {
      if (rtl) select.value = "ar";
      select.addEventListener("change", () => {
        const wantsRtl = select.value === "ar";
        if (wantsRtl !== rtl) {
          try {
            localStorage.setItem("dreamwell_dir", wantsRtl ? "rtl" : "ltr");
          } catch (err) {
            /* storage unavailable */
          }
          location.reload();
          return;
        }
        toast("Language demo – plug in your own translations", "fa-language");
      });
      tomSelectInit(select, "cs_top_dropdown");
    });

    const saved = (() => {
      try {
        return localStorage.getItem("dreamwell_currency");
      } catch (e) {
        return null;
      }
    })();
    $$("[data-currency-switch]").forEach((select) => {
      if (saved) select.value = saved;
      select.addEventListener("change", () => {
        try {
          localStorage.setItem("dreamwell_currency", select.value);
        } catch (e) {
          /* storage unavailable */
        }
        toast("Prices will show in " + select.options[select.selectedIndex].text, "fa-coins");
      });
      tomSelectInit(select, "cs_top_dropdown");
    });
  }

  // Saved-homes counter on the header heart button
  function wishlistBadge() {
    const badges = $$("[data-wishlist-badge]");
    if (!badges.length) return;
    const paint = () => {
      const count = store.get("dreamwell_wishlist").length;
      badges.forEach((badge) => (badge.textContent = count ? String(count) : ""));
    };
    paint();
    document.addEventListener("click", (e) => {
      if (e.target.closest(".cs_heart_icon")) setTimeout(paint, 0);
    });
    window.addEventListener("storage", (e) => {
      if (e.key === "dreamwell_wishlist") paint();
    });
  }

})();
