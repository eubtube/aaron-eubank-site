/* Aaron Eubank — site behaviour. No dependencies; everything degrades if this
   file fails to load. */
(function () {
  "use strict";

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

  /* --- photography treatment switch ------------------------------------ *
   * Preview-only. Remembers the choice so it survives page navigation
   * while Aaron is comparing the two treatments.                          */
  var STORE = "ae-media";
  var root = document.documentElement;

  function applyMedia(mode) {
    root.setAttribute("data-media", mode);
    var btns = document.querySelectorAll(".media-switch button");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", String(btns[i].dataset.mode === mode));
    }
    try { localStorage.setItem(STORE, mode); } catch (e) { /* private mode */ }
  }

  var saved = null;
  try { saved = localStorage.getItem(STORE); } catch (e) { /* ignore */ }
  applyMedia(saved === "minimal" || saved === "scattered" ? saved : "minimal");

  var sw = document.querySelector(".media-switch");
  if (sw) {
    sw.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b && b.dataset.mode) applyMedia(b.dataset.mode);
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
