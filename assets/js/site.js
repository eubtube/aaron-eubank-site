/* Aaron Eubank — site behaviour. No dependencies; everything degrades if this
   file fails to load. */
(function () {
  "use strict";

  var root = document.documentElement;

  /* Marks that this file is running, so the CSS can use the collapsing mobile
     menu. Without it the nav falls back to a plain wrapped row, rather than a
     menu stuck open over the page. Set first, before anything can throw. */
  root.setAttribute("data-js", "");

  /* --- mobile nav ------------------------------------------------------- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");

  if (toggle && links) {
    var mq = window.matchMedia("(max-width: 660px)");
    var sync = function () {
      if (mq.matches) {
        links.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      } else {
        links.hidden = false;
      }
    };
    sync();
    mq.addEventListener("change", sync);

    toggle.addEventListener("click", function () {
      var open = links.hidden;
      links.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A" && mq.matches) {
        links.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* --- preview switches ------------------------------------------------- *
   * Two design decisions still open: photography treatment and aurora
   * intensity. Each maps to a data-* attribute on <html> and is remembered
   * so it survives page navigation while Aaron compares them. All of this
   * comes out once the choices are made. (Type is settled: Newsreader over
   * IBM Plex Sans, set directly in :root.)                                 */
  var SETTINGS = {
    media: { key: "ae-media", values: ["minimal", "scattered"], fallback: "minimal" },
    bg:    { key: "ae-bg",    values: ["off", "soft", "vivid"], fallback: "vivid" }
  };

  function read(name) {
    var s = SETTINGS[name];
    var v = null;
    try { v = localStorage.getItem(s.key); } catch (e) { /* private mode */ }
    return s.values.indexOf(v) > -1 ? v : s.fallback;
  }

  function apply(name, value) {
    var s = SETTINGS[name];
    if (s.values.indexOf(value) === -1) value = s.fallback;
    root.setAttribute("data-" + name, value);
    var btns = document.querySelectorAll('.labs button[data-set="' + name + '"]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", String(btns[i].dataset.value === value));
    }
    try { localStorage.setItem(s.key, value); } catch (e) { /* ignore */ }
  }

  Object.keys(SETTINGS).forEach(function (name) { apply(name, read(name)); });

  var labs = document.querySelector(".labs");
  if (labs) {
    labs.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.classList.contains("labs-collapse")) {
        var collapsed = labs.dataset.collapsed === "true";
        labs.dataset.collapsed = String(!collapsed);
        b.textContent = collapsed ? "−" : "+";
        b.setAttribute("aria-label", collapsed ? "Collapse preview controls" : "Expand preview controls");
        return;
      }
      if (b.dataset.set) apply(b.dataset.set, b.dataset.value);
    });
  }

  /* --- lightbox for project imagery ------------------------------------ */
  var lb = document.getElementById("lightbox");
  if (lb && typeof lb.showModal === "function") {
    var lbImg = lb.querySelector("img");
    var lbCap = lb.querySelector(".lb-cap");

    document.addEventListener("click", function (e) {
      var shot = e.target.closest(".shot");
      if (!shot) return;
      var img = shot.querySelector("img");
      if (!img) return;
      lbImg.src = img.dataset.full || img.src;
      lbImg.alt = img.alt;
      var cap = shot.querySelector("figcaption");
      lbCap.textContent = cap ? cap.textContent : "";
      lb.showModal();
    });

    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.closest(".lb-close")) lb.close();
    });
    lb.addEventListener("close", function () { lbImg.removeAttribute("src"); });
  }

  /* --- scroll-spy on the portfolio index -------------------------------- */
  var index = document.querySelector(".pf-index");
  if (index && "IntersectionObserver" in window) {
    var sections = document.querySelectorAll(".project[id]");
    if (sections.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var a = index.querySelector('a[href="#' + en.target.id + '"]');
          if (!a) return;
          if (en.isIntersecting) a.style.color = "var(--accent)";
          else a.style.removeProperty("color");
        });
      }, { rootMargin: "-30% 0px -60% 0px" });
      sections.forEach(function (s) { io.observe(s); });
    }
  }
})();
