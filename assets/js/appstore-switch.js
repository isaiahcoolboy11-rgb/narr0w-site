/* App Store switch (Dec 8, 2026). One switch for the whole site.
   false = App Store download buttons go to /christmas and read "Join the 3 Days of Christmas".
   true  = everything goes back to the App Store: original hrefs (from data-appstore-href), the original
           App Store badge look, the "App Store" footer links, and the Circle Night (/n/) fallback.
   The Smart App Banner meta on /n/ is commented out in n/index.html; uncomment it there too when flipping back. */
(function () {
  var APPSTORE_LINKS_LIVE = true;   // Dec 13, 2026: live app is 1.0.6, App Store links are back on
  if (!APPSTORE_LINKS_LIVE) return;
  document.documentElement.classList.add("appstore-live");
  var els = document.querySelectorAll("[data-appstore-href], [data-appstore-fallback]");
  for (var i = 0; i < els.length; i++) {
    var el = els[i], orig = el.getAttribute("data-appstore-href") || el.getAttribute("data-appstore-fallback");
    if (!orig) continue;
    if (el.hasAttribute("href")) el.setAttribute("href", orig);
    else el.setAttribute("data-fallback", orig);
    var lab = el.getAttribute("data-appstore-label");
    if (lab) el.setAttribute("aria-label", lab);
  }
})();
