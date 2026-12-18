/* Mobile menu toggle for custom pages, plus accessible Framer hamburger state. */
(function () {
  var MOBILE = "(max-width: 809.98px)";

  function isMobile() {
    return window.matchMedia(MOBILE).matches;
  }

  function setExpanded(button, open) {
    if (!button) return;
    button.setAttribute("aria-expanded", open ? "true" : "false");
    button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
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
      button.innerHTML = "<span></span><span></span><span></span>";
      nav.appendChild(button);
    }
    setExpanded(button, nav.classList.contains("is-open"));

    if (button.getAttribute("data-nav-bound") === "true") return;
    button.setAttribute("data-nav-bound", "true");
    button.addEventListener("click", function () {
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      setExpanded(button, open);
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeCustomNav(nav);
      });
    });
  }

  function syncFramerToggle() {
    var nav = document.querySelector('nav.framer-Hy2vK[data-framer-name^="Mobile"]');
    if (!nav) return;
    var open = nav.getAttribute("data-framer-name") === "Mobile/Opened";
    var icon = nav.querySelector(".framer-mq7kqo-container");
    if (!icon) return;
    icon.setAttribute("role", "button");
    icon.setAttribute("tabindex", "0");
    icon.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    icon.setAttribute("aria-expanded", open ? "true" : "false");
    if (icon.getAttribute("data-nav-bound") === "true") return;
    icon.setAttribute("data-nav-bound", "true");
    icon.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        icon.click();
      }
    });
  }

  function closeFramerMenu() {
    var nav = document.querySelector('nav.framer-Hy2vK[data-framer-name="Mobile/Opened"]');
    if (!nav) return;
    var icon = nav.querySelector(".framer-mq7kqo-container");
    if (icon) icon.click();
  }

  function bindFramerLinks() {
    document.querySelectorAll('nav.framer-Hy2vK[data-framer-name="Mobile/Opened"] a').forEach(function (link) {
      if (link.getAttribute("data-nav-close") === "true") return;
      link.setAttribute("data-nav-close", "true");
      link.addEventListener("click", function () {
        closeFramerMenu();
      });
    });
  }

  function pass() {
    document.querySelectorAll("nav.nav").forEach(ensureCustomToggle);
    if (!isMobile()) {
      document.querySelectorAll("nav.nav.is-open").forEach(closeCustomNav);
      return;
    }
    syncFramerToggle();
    bindFramerLinks();
  }

  pass();
  document.addEventListener("DOMContentLoaded", pass);
  window.addEventListener("resize", pass);
  var tries = 0;
  var timer = setInterval(function () {
    tries += 1;
    pass();
    if (tries > 80) clearInterval(timer);
  }, 250);
})();
