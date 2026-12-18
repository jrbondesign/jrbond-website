/* Adds a Websites link to every site nav, including Framer pages after hydration. */
(function () {
  var HREF = "/websites";

  function ensureStyle() {
    if (document.getElementById("websites-nav-style")) return;
    var style = document.createElement("style");
    style.id = "websites-nav-style";
    style.textContent =
      "nav .framer-1pq9hmf{flex-wrap:nowrap}" +
      "@media (max-width:1199px){nav.framer-Hy2vK .framer-1pq9hmf{gap:28px!important}}" +
      "a[data-websites-nav] p,a[data-websites-nav]{white-space:nowrap}" +
      /* Keep the Framer mobile menu closed until the hamburger opens it. */
      "@media (max-width:809px){" +
      'nav[data-framer-name="Mobile/Closed"] .framer-1pq9hmf,' +
      "nav.framer-v-1rkpzad .framer-1pq9hmf{display:none!important}" +
      'nav[data-framer-name="Mobile/Closed"],' +
      "nav.framer-v-1rkpzad.framer-1i6ukx5{height:auto!important;overflow:visible!important}" +
      'nav[data-framer-name="Mobile/Opened"] .framer-1pq9hmf,' +
      "nav.framer-v-18ybyce .framer-1pq9hmf{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:16px!important;width:100%!important;max-width:100%!important}" +
      "}";
    document.head.appendChild(style);
  }

  function relabel(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.indexOf("About") !== -1) {
        node.nodeValue = node.nodeValue.replace("About", "Websites");
      }
    }
  }

  function linkText(a) {
    return (a.textContent || "").replace(/\s+/g, " ").trim();
  }

  function alreadyThere(nav) {
    var links = nav.querySelectorAll("a");
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute("href") || "";
      if (linkText(links[i]) === "Websites" || /websites/i.test(href)) return true;
    }
    return false;
  }

  function aboutLink(nav) {
    var links = nav.querySelectorAll("a");
    for (var i = 0; i < links.length; i++) {
      if (linkText(links[i]) === "About") return links[i];
    }
    return null;
  }

  function decorate(nav) {
    if (alreadyThere(nav)) return;
    var about = aboutLink(nav);
    if (!about) return;
    var container = about.closest(".framer-qhx4dz-container");
    if (!container && about.parentElement && about.parentElement !== nav) {
      var parentLinks = about.parentElement.querySelectorAll("a");
      if (parentLinks.length === 1) container = about.parentElement;
    }
    var source = container || about;
    var clone = source.cloneNode(true);
    var link = clone.matches && clone.matches("a") ? clone : clone.querySelector("a");
    if (!link) return;
    link.setAttribute("href", HREF);
    link.setAttribute("data-websites-nav", "true");
    link.removeAttribute("data-framer-page-link-current");
    relabel(clone);
    if (container && container.parentElement) {
      container.parentElement.insertBefore(clone, container);
    } else if (about.parentElement) {
      about.parentElement.insertBefore(clone, about);
    }
  }

  function pass() {
    ensureStyle();
    var navs = document.querySelectorAll("nav");
    for (var i = 0; i < navs.length; i++) decorate(navs[i]);
  }

  function start() {
    pass();
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      pass();
      if (tries > 80) clearInterval(timer);
    }, 250);
  }

  /* Style the closed menu immediately, but wait to mutate nav markup until
     Framer has hydrated so React does not hit a mismatch. */
  ensureStyle();
  function afterHydration() {
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      if (document.readyState === "complete" || tries > 50) {
        clearInterval(timer);
        start();
      }
    }, 100);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", afterHydration);
  } else {
    afterHydration();
  }
})();
