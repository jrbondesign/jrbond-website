/* Shared mobile header and full screen menu for every page type. */
(function () {
  var media = window.matchMedia("(max-width: 809.98px)");
  var header, overlay, toggle, brand;
  var isOpen = false;
  var saved = null;
  var inertElements = [];
  var observer = null;
  var lastMenuFocus = null;

  var hamburger = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M1 5h22M1 12h22M1 19h22"/></svg>';
  var closeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 3l18 18M21 3L3 21"/></svg>';

  function section() {
    var path = window.location.pathname.replace(/^\/jrbond\.com(?=\/|$)/, "").replace(/\/$/, "");
    if (path === "" || path === "/index.html" || path === "/index" || path === "/contact.html" || path === "/contact") return "";
    if (path === "/websites" || path === "/websites.html") return "Websites";
    if (path === "/about.html" || path === "/about") return "About";
    if (path === "/work.html" || path === "/work" ||
        path.indexOf("/work/") === 0 ||
        /^\/(one-signup-tool-three-products|boosting-revenue|strategic-product-leadership-churn-reduction|Revitalizing-The-Contact-Record-UX)(\.html)?$/.test(path)) return "Work";
    return "";
  }

  function link(label, href, className) {
    var a = document.createElement("a");
    a.href = href;
    a.className = className;
    a.textContent = label;
    return a;
  }

  function build() {
    if (header || !document.body) return;
    if (!document.querySelector("nav.nav, nav.framer-Hy2vK") && !document.getElementById("main")) return;

    header = document.createElement("header");
    header.id = "jb-mobile-header";
    brand = link("Jonathan Bond", "/", "jb-mobile-brand");
    toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "jb-mobile-toggle";
    toggle.setAttribute("aria-label", "Open menu");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "jb-mobile-menu");
    toggle.innerHTML = hamburger;
    header.appendChild(brand);
    header.appendChild(toggle);

    overlay = document.createElement("nav");
    overlay.id = "jb-mobile-menu";
    overlay.setAttribute("aria-label", "Main");
    overlay.hidden = true;

    var list = document.createElement("div");
    list.className = "jb-mobile-links";
    var current = section();
    [["Work", "/work.html"], ["Websites", "/websites"], ["About", "/about.html"]].forEach(function (item) {
      var a = link("", item[1], "jb-mobile-link");
      var text = document.createElement("span");
      text.textContent = item[0];
      a.appendChild(text);
      if (item[0] === current) {
        a.setAttribute("aria-current", "page");
        var dot = document.createElement("span");
        dot.className = "jb-mobile-dot";
        dot.setAttribute("aria-hidden", "true");
        var sr = document.createElement("span");
        sr.className = "jb-mobile-sr";
        sr.textContent = " (current page)";
        a.appendChild(dot);
        a.appendChild(sr);
      }
      list.appendChild(a);
    });
    overlay.appendChild(list);
    overlay.appendChild(link("Contact", "/contact.html", "jb-mobile-contact"));

    var social = document.createElement("div");
    social.className = "jb-mobile-social";
    [
      ["ADPList", "https://adplist.org/mentors/jonathan-bond"],
      ["X", "https://x.com/jrbond"],
      ["LinkedIn", "https://www.linkedin.com/in/jbond/"]
    ].forEach(function (item) {
      var a = link(item[0], item[1], "jb-mobile-social-link");
      a.target = "_blank";
      a.rel = "noopener";
      social.appendChild(a);
    });
    overlay.appendChild(social);

    document.body.insertBefore(header, document.body.firstChild);
    document.body.appendChild(overlay);
    document.documentElement.classList.add("jb-shared-nav");

    toggle.addEventListener("click", function () {
      if (isOpen) closeMenu();
      else openMenu();
    });

    function onLink(event) {
      var a = event.target.closest && event.target.closest("a");
      if (!a || !isOpen) return;
      closeMenu();
    }
    overlay.addEventListener("click", onLink);
    brand.addEventListener("click", onLink);
  }

  function focusable() {
    return [brand, toggle].concat(Array.prototype.slice.call(overlay.querySelectorAll("a[href], button:not([disabled])")));
  }

  function makeInert() {
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el === header || el === overlay) return;
      if (el.hasAttribute("inert")) return;
      el.setAttribute("inert", "");
      inertElements.push(el);
    });
  }

  function remember(el, property, value) {
    saved.styles.push({
      el: el,
      property: property,
      value: el.style.getPropertyValue(property),
      priority: el.style.getPropertyPriority(property)
    });
    el.style.setProperty(property, value, "important");
  }

  function openMenu() {
    if (isOpen || !media.matches) return;
    isOpen = true;
    saved = { x: window.scrollX, y: window.scrollY, styles: [] };
    lastHash = window.location.hash;
    lastMenuFocus = toggle;
    overlay.hidden = false;
    overlay.scrollTop = 0;
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    toggle.innerHTML = closeIcon;

    remember(document.documentElement, "overflow", "hidden");
    remember(document.body, "overflow", "hidden");
    remember(document.body, "position", "fixed");
    remember(document.body, "top", -saved.y + "px");
    remember(document.body, "left", -saved.x + "px");
    remember(document.body, "width", "100%");

    makeInert();
    toggle.focus({ preventScroll: true });
  }

  function closeMenu(returnFocus) {
    if (!isOpen) return;
    isOpen = false;
    overlay.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    toggle.innerHTML = hamburger;

    inertElements.forEach(function (el) { el.removeAttribute("inert"); });
    inertElements = [];

    var state = saved;
    saved = null;
    lastMenuFocus = null;
    state.styles.reverse().forEach(function (s) {
      if (s.value) s.el.style.setProperty(s.property, s.value, s.priority);
      else s.el.style.removeProperty(s.property);
    });
    window.scrollTo({ left: state.x, top: state.y, behavior: "instant" });
    if (returnFocus !== false) toggle.focus({ preventScroll: true });
  }

  document.addEventListener("keydown", function (event) {
    if (!isOpen) return;
    if (event.key === "Escape" || event.key === "Esc") {
      event.preventDefault();
      event.stopPropagation();
      closeMenu();
      return;
    }
    if (event.key === "Tab") {
      var items = focusable();
      var index = items.indexOf(document.activeElement);
      var next;
      if (event.shiftKey) next = index <= 0 ? items.length - 1 : index - 1;
      else next = index === -1 || index === items.length - 1 ? 0 : index + 1;
      event.preventDefault();
      items[next].focus();
    }
  }, true);

  document.addEventListener("focusin", function (event) {
    if (!isOpen) return;
    if (!header.contains(event.target) && !overlay.contains(event.target)) {
      toggle.focus({ preventScroll: true });
    } else {
      lastMenuFocus = event.target;
    }
  });

  function normalize(href) {
    try {
      var u = new URL(href, window.location.href);
      if (u.origin !== window.location.origin) return u.href;
      var path = u.pathname.replace(/\.html$/, "").replace(/\/index$/, "").replace(/\/$/, "");
      return path || "/";
    } catch (e) {
      return href;
    }
  }

  function desktopLinks() {
    return Array.prototype.filter.call(document.querySelectorAll("nav a[href]"), function (a) {
      if (header.contains(a) || overlay.contains(a)) return false;
      var s = getComputedStyle(a);
      return a.getClientRects().length > 0 && a.getBoundingClientRect().width > 0 &&
        s.visibility !== "hidden" && !a.closest("[inert]");
    });
  }

  var desktopTransition = 0;

  function focusDesktop(previous) {
    var links = desktopLinks();
    if (!links.length) return false;
    var target = null;
    if (previous && previous.tagName === "A") {
      var wanted = normalize(previous.href);
      target = links.filter(function (a) { return normalize(a.href) === wanted; })[0] || null;
    }
    target = target || links[0];
    target.focus({ preventScroll: true });
    return document.activeElement === target;
  }

  function sync() {
    if (media.matches) {
      desktopTransition += 1;
      build();
    } else if (isOpen) {
      var active = document.activeElement;
      var previous = (header.contains(active) || overlay.contains(active)) ? active : lastMenuFocus;
      closeMenu(false);
      focusDesktop(previous);

      /* Framer renders its desktop navigation shortly after the breakpoint changes. */
      var transition = ++desktopTransition;
      var attempts = 0;
      function restore() {
        if (transition !== desktopTransition || media.matches || isOpen) return;
        attempts += 1;
        var current = document.activeElement;
        var lost = !current || current === document.body || !current.isConnected ||
          !current.getClientRects().length;
        if (lost) focusDesktop(previous);

        if (attempts < 20) {
          window.setTimeout(restore, 50);
        } else if (!document.activeElement || document.activeElement === document.body) {
          var main = document.querySelector("main, #main");
          if (main) {
            if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
            main.focus({ preventScroll: true });
          }
        }
      }
      window.setTimeout(restore, 50);
    }
  }

  /* Close before the AI projects router renders the destination page. */
  var lastHash = window.location.hash;
  function onHistoryChange(event) {
    if (!isOpen) {
      lastHash = window.location.hash;
      return;
    }
    if (window.location.hash === lastHash) return;
    lastHash = window.location.hash;
    if (/\/work\/ph-0b06105b(\.html)?$/.test(window.location.pathname)) {
      /* The AI projects router starts each view at the top. */
      saved.x = 0;
      saved.y = 0;
    }
    closeMenu();
  }
  window.addEventListener("popstate", onHistoryChange, true);
  window.addEventListener("hashchange", onHistoryChange, true);

  function init() {
    sync();
    if (media.addEventListener) media.addEventListener("change", sync);
    else media.addListener(sync);
    window.addEventListener("resize", sync);
    observer = new MutationObserver(function () {
      if (isOpen) makeInert();
      else if (!header && media.matches) build();
    });
    observer.observe(document.body, { childList: true });
    window.addEventListener("pageshow", function () {
      if (isOpen) closeMenu();
      sync();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
