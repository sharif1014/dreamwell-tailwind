/* Dreamwell documentation: theme toggle, sidebar, search, scroll spy, copy buttons */
(function () {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;

  /* theme toggle (same storage key as the template) */
  const toggle = $(".cs_theme_toggle");
  const paintToggle = () => {
    if (!toggle) return;
    const dark = root.getAttribute("data-theme") === "dark";
    toggle.setAttribute("aria-pressed", String(dark));
    toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  };
  if (toggle) {
    toggle.addEventListener("click", () => {
      const dark = root.getAttribute("data-theme") !== "dark";
      if (dark) root.setAttribute("data-theme", "dark");
      else root.removeAttribute("data-theme");
      try {
        localStorage.setItem("dreamwell_theme", dark ? "dark" : "light");
      } catch (e) {
        /* storage unavailable */
      }
      paintToggle();
    });
    paintToggle();
  }

  /* mobile sidebar */
  const sidebar = $(".doc_sidebar");
  const overlay = $(".doc_overlay");
  const menuBtn = $(".doc_menu_btn");
  const setMenu = (open) => {
    sidebar.classList.toggle("active", open);
    overlay.classList.toggle("active", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  };
  if (menuBtn) menuBtn.addEventListener("click", () => setMenu(!sidebar.classList.contains("active")));
  if (overlay) overlay.addEventListener("click", () => setMenu(false));
  $$(".doc_nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sidebar.classList.contains("active")) setMenu(false);
  });

  /* search: filters the sidebar by link text and section content */
  const search = $(".doc_search input");
  const empty = $(".doc_nav_empty");
  if (search) {
    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      let visible = 0;
      $$(".doc_nav_group").forEach((group) => {
        let groupVisible = 0;
        $$("li", group).forEach((li) => {
          const link = $("a", li);
          const section = $(link.getAttribute("href"));
          const text = (link.textContent + " " + (section ? section.textContent : "")).toLowerCase();
          const match = !q || text.includes(q);
          li.classList.toggle("is-hidden", !match);
          if (match) groupVisible++;
        });
        group.classList.toggle("is-hidden", groupVisible === 0);
        visible += groupVisible;
      });
      if (empty) empty.classList.toggle("active", visible === 0);
    });
    search.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const first = $$(".doc_nav li:not(.is-hidden) a")[0];
      if (first) {
        first.click();
        location.hash = first.getAttribute("href");
      }
    });
    // "/" focuses search
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement !== search && !/input|textarea/i.test(document.activeElement.tagName)) {
        e.preventDefault();
        // on small screens the search lives in the off-canvas sidebar
        if (menuBtn && menuBtn.offsetParent && !sidebar.classList.contains("active")) setMenu(true);
        search.focus();
      }
    });
  }

  /* scroll spy */
  const links = $$(".doc_nav a");
  const sections = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
        });
      },
      { rootMargin: "-90px 0px -65% 0px" }
    );
    sections.forEach((s) => io.observe(s));
  }

  /* copy buttons */
  $$(".doc_copy").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = $("pre", btn.closest(".doc_code"));
      if (!code) return;
      const done = () => {
        btn.classList.add("copied");
        btn.lastChild.textContent = " Copied";
        setTimeout(() => {
          btn.classList.remove("copied");
          btn.lastChild.textContent = " Copy";
        }, 1600);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(code.innerText).then(done, () => {});
    });
  });
})();
