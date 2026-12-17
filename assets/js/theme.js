/*
 * Dreamwell – theme and direction before the first paint
 * -------------------------------------------------------
 * Load this file in <head> WITHOUT defer/async. It must run before the page
 * is drawn, so the saved dark mode and RTL choice apply with no flash.
 * All other JavaScript loads at the bottom of <body>.
 * A saved choice overrides the dir / data-theme set on <html>.
 */
(function () {
  try {
    var root = document.documentElement;
    var theme = localStorage.getItem("dreamwell_theme");
    var dir = localStorage.getItem("dreamwell_dir");
    if (theme === "dark") root.setAttribute("data-theme", "dark");
    else if (theme === "light") root.removeAttribute("data-theme");
    if (dir === "rtl") root.setAttribute("dir", "rtl");
    else if (dir === "ltr") root.setAttribute("dir", "ltr");
  } catch (e) {
    /* storage unavailable: keep the defaults set on <html> */
  }
})();
