 /* Mobile menu toggle for custom pages, plus accessible Framer hamburger state. */
(function () {
  var MOBILE = "(max-width: 809.98px)";
  var observer = null;

  function isMobile() {
    return window.matchMedia(MOBILE).matches;
  }

  function setAttr(el, name, value) {
    if (el && el.getAttribute(name) !== value) el.setAttribute(name, value);
  }

  function setExpanded(button, open, controls) {
    if (!button) return;
    setAttr(button, "aria-expanded", open ? "true" : "false");
    setAttr(button, "aria-label", open ? "Close menu" : "Open menu");
    if (controls) {
      setAttr(controls, "id", controls.id || "framer-mobile-nav-links");
      setAttr(button, "aria-controls", controls.id);
    }
  }

  function framerNav() {
    var navs = document.querySelectorAll('nav.framer-Hy2vK[data-framer-name^="Mobile"]');
    for (var i = 0; i < navs.length; i++) {
      if (navs[i].getClientRects().length) return navs[i];
    }
    return null;
  }

  function activateFramer(icon) {
    if (!icon) return;
    /* Framer listens for pointer gestures, not just a synthetic click. */
    var target = icon.querySelector("svg") || icon;
    var r = icon.getBoundingClientRect();
    var x = r.left + r.width / 2;
    var y = r.top + r.height / 2;
    ["pointerdown", "mousedown", "pointerup", "mouseup", "click"].forEach(function (type) {
      var isPointer = type.indexOf("pointer") === 0;
      var EventType = isPointer && window.PointerEvent ? window.PointerEvent : window.MouseEvent;
      target.dispatchEvent(new EventType(type, {
        bubbles: true,
        cancelable: true,
        composed: true,
        view: window,
        clientX: x,
        clientY: y,
        button: 0,
        buttons: type === "pointerdown" || type === "mousedown" ? 1 : 0,
        pointerId: 1,
        pointerType: "mouse",
        isPrimary: true
      }));
    });
  }

  function closeCustomNav(nav) {
    if (!nav) return;
    nav.classList.remove("is-open");
    setExpanded(nav.querySelector(".nav-toggle"), false);
  }

  function ensureCustomToggle(nav) {
    if (!nav || nav.classList.contains("framer-Hy2vK")) return;
    var links = nav.querySelector(".links");
    if (links && !links.id) links.id = "site-nav-links";

    var button = nav.querySelector(".nav-toggle");
    if (!button) {
      button = document.createElement("button");
      button.type = "button";
      button.className = "nav-toggle";
      button.setAttribute("aria-controls", links ? links.id : "site-nav-links");
      button.innerHTML = '<span></span><span></span><span></span>';
      nav.appendChild(button);
    }
    setExpanded(button, nav.classList.contains("is-open"));

    if (button.getAttribute("data-nav-bound") !== "true") {
      button.setAttribute("data-nav-bound", "true");
      button.addEventListener("click", function () {
        var open = !nav.classList.contains("is-open");
        nav.classList.toggle("is-open", open);
        setExpanded(button, open);
      });
    }
  }

  function syncFramerToggle() {
    var nav = framerNav();
    if (!nav) return;
    var open = nav.getAttribute("data-framer-name") === "Mobile/Opened";
    var icon = nav.querySelector(".framer-mq7kqo-container");
    if (!icon) return;
    setAttr(icon, "role", "button");
    setAttr(icon, "tabindex", "0");
    setExpanded(icon, open, nav.querySelector(".framer-1pq9hmf"));
  }

  function openMenus() {
    var menus = [];
    if (!isMobile()) return menus;
    var f = framerNav();
    if (f && f.getAttribute("data-framer-name") === "Mobile/Opened") {
      menus.push({
        nav: f,
        button: f.querySelector(".framer-mq7kqo-container"),
        close: function () { activateFramer(f.querySelector(".framer-mq7kqo-container")); },
        focusBack: function () {
          var n = framerNav();
          var b = n && n.querySelector(".framer-mq7kqo-container");
          if (b) b.focus({ preventScroll: true });
        }
      });
    }
    document.querySelectorAll("nav.nav.is-open").forEach(function (nav) {
      menus.push({
        nav: nav,
        button: nav.querySelector(".nav-toggle"),
        close: function () { closeCustomNav(nav); },
        focusBack: function () {
          var b = nav.querySelector(".nav-toggle");
          if (b) b.focus({ preventScroll: true });
        }
      });
    });
    return menus;
  }

  function focusable(menu) {
    var items = [];
    if (menu.button) items.push(menu.button);
    menu.nav.querySelectorAll("a[href], button, [tabindex]").forEach(function (el) {
      if (el === menu.button || el.disabled) return;
      if (el.tagName !== "A" && el.tagName !== "BUTTON") return;
      if (!el.getClientRects().length || getComputedStyle(el).visibility === "hidden") return;
      if (menu.nav.classList.contains("framer-Hy2vK") && el.closest(".framer-qn7a1s")) return;
      if (el.classList.contains("logo")) return;
      items.push(el);
    });
    return items;
  }

  document.addEventListener("keydown", function (event) {
    if (!isMobile()) return;
    var menu = openMenus()[0];

    if (event.key === "Escape" && menu) {
      event.preventDefault();
      menu.close();
      menu.focusBack();
      window.setTimeout(function () { pass(); menu.focusBack(); }, 100);
      window.setTimeout(function () {
        pass();
        if (!openMenus().length && document.activeElement === document.body) menu.focusBack();
      }, 500);
      return;
    }

    var icon = event.target.closest && event.target.closest("nav.framer-Hy2vK .framer-mq7kqo-container");
    if (icon && event.target === icon && (event.key === "Enter" || event.key === " " || event.key === "Spacebar")) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) {
        activateFramer(icon);
        [100, 500].forEach(function (delay) {
          window.setTimeout(function () {
            pass();
            var n = framerNav();
            var b = n && n.querySelector(".framer-mq7kqo-container");
            if (b && (document.activeElement === document.body || !document.activeElement.isConnected)) {
              b.focus({ preventScroll: true });
            }
          }, delay);
        });
      }
      return;
    }

    if (event.key === "Tab" && menu) {
      var items = focusable(menu);
      if (!items.length) return;
      event.preventDefault();
      var index = items.indexOf(document.activeElement);
      var next;
      if (event.shiftKey) next = index <= 0 ? items.length - 1 : index - 1;
      else next = index === -1 || index === items.length - 1 ? 0 : index + 1;
      items[next].focus();
    }
  }, true);

  document.addEventListener("focusin", function (event) {
    var menu = openMenus()[0];
    if (!menu || menu.nav.contains(event.target)) return;
    var items = focusable(menu);
    if (items.length) items[0].focus({ preventScroll: true });
  });

  /* The invisible area around the Framer icon is larger than the icon itself.
     Forward real pointer events there to the inner icon that Framer listens to. */
  ["pointerdown", "mousedown", "pointerup", "mouseup", "click"].forEach(function (type) {
    document.addEventListener(type, function (event) {
      if (!event.isTrusted || !isMobile()) return;
      var icon = event.target;
      if (!icon || !icon.matches || !icon.matches('nav.framer-Hy2vK[data-framer-name^="Mobile"] .framer-mq7kqo-container')) return;
      var target = icon.querySelector("svg");
      if (!target) return;
      event.stopImmediatePropagation();
      if (type === "click") event.preventDefault();
      var isPointer = type.indexOf("pointer") === 0;
      var EventType = isPointer && window.PointerEvent ? window.PointerEvent : window.MouseEvent;
      target.dispatchEvent(new EventType(type, {
        bubbles: true,
        cancelable: true,
        composed: true,
        view: window,
        clientX: event.clientX,
        clientY: event.clientY,
        screenX: event.screenX,
        screenY: event.screenY,
        button: event.button,
        buttons: event.buttons,
        pointerId: isPointer ? event.pointerId : 1,
        pointerType: isPointer ? event.pointerType : "mouse",
        isPrimary: isPointer ? event.isPrimary : true
      }));
    }, true);
  });

  document.addEventListener("click", function (event) {
    if (!isMobile()) return;
    document.querySelectorAll("nav.nav.is-open").forEach(function (nav) {
      var link = event.target.closest && event.target.closest("a");
      if (!nav.contains(event.target) || (link && nav.contains(link))) closeCustomNav(nav);
    });
    var f = framerNav();
    if (f && f.getAttribute("data-framer-name") === "Mobile/Opened") {
      var flink = event.target.closest && event.target.closest("a");
      if (flink && f.contains(flink)) {
        activateFramer(f.querySelector(".framer-mq7kqo-container"));
      } else if (event.isTrusted && event.target.isConnected && !f.contains(event.target)) {
        activateFramer(f.querySelector(".framer-mq7kqo-container"));
      }
    }
  });

  function pass() {
    document.querySelectorAll("nav.nav").forEach(ensureCustomToggle);
    if (!isMobile()) {
      document.querySelectorAll("nav.nav.is-open").forEach(closeCustomNav);
      return;
    }
    syncFramerToggle();
  }

  function observe() {
    if (observer || !document.documentElement) return;
    var scheduled = false;
    observer = new MutationObserver(function (records) {
      if (scheduled || !isMobile()) return;
      scheduled = true;
      window.requestAnimationFrame(function () {
        scheduled = false;
        pass();
      });
    });
    observer.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-framer-name", "aria-expanded", "class", "role", "tabindex", "aria-label"]
    });
  }

  pass();
  observe();
  document.addEventListener("DOMContentLoaded", function () { pass(); observe(); });
  window.addEventListener("load", pass);
  window.addEventListener("resize", pass);
  var tries = 0;
  var timer = setInterval(function () {
    tries += 1;
    pass();
    if (tries > 80) clearInterval(timer);
  }, 250);
})();
