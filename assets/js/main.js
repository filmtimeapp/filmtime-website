/* ═══════════════════════════════════════════════════════════════
   FilmTime — filmtimeapp.loc.cc
   Interactions: header scroll state, mobile menu, reveal-on-scroll
   (JS-gated with safe fallback), FAQ accordion.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* Progressive enhancement flag — reveal styles only apply with JS */
  document.documentElement.classList.add("js");

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ─── Sticky header state ─────────────────────────────────── */
  var header = document.getElementById("site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ─── Mobile menu ─────────────────────────────────────────── */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute(
        "aria-label",
        open ? "بستن منو" : "باز و بسته کردن منو"
      );
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (
        nav.classList.contains("open") &&
        !nav.contains(e.target) &&
        !toggle.contains(e.target)
      ) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ─── Reveal on scroll (with hard fallback) ───────────────── */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  function revealAll() {
    reveals.forEach(function (el) {
      el.classList.add("in");
    });
  }

  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealAll();
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
    /* Safety net: never leave content invisible */
    setTimeout(revealAll, 3000);
  }

  /* ─── FAQ accordion ───────────────────────────────────────── */
  var items = Array.prototype.slice.call(document.querySelectorAll(".faq-item"));
  items.forEach(function (item) {
    var btn = item.querySelector(".faq-q");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");
      items.forEach(function (other) {
        other.classList.remove("open");
        var b = other.querySelector(".faq-q");
        if (b) b.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ─── Active nav link on section scroll + sliding pill ────── */
  var sections = ["features", "preview", "download", "faq"]
    .map(function (id) {
      return document.getElementById(id);
    })
    .filter(Boolean);
  var navLinks = nav
    ? Array.prototype.slice.call(
      nav.querySelectorAll('a[href^="#"]:not(.btn)')
    )
    : [];
  var activeLink = null;
  /* moves the gold pill behind the active nav link (desktop nav only) */
  function placePill(link) {
    if (!nav || !link || !window.matchMedia("(min-width: 861px)").matches) return;
    nav.style.setProperty("--pill-x", link.offsetLeft + "px");
    nav.style.setProperty("--pill-w", link.offsetWidth + "px");
    nav.style.setProperty("--pill-o", "1");
  }
  function hidePill() {
    if (nav) nav.style.setProperty("--pill-o", "0");
  }
  if (
    sections.length &&
    navLinks.length &&
    "IntersectionObserver" in window &&
    !prefersReduced
  ) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = "#" + entry.target.id;
          activeLink = null;
          navLinks.forEach(function (l) {
            var active = l.getAttribute("href") === id;
            l.classList.toggle("active", active);
            if (active) activeLink = l;
          });
          if (activeLink) placePill(activeLink);
          else hidePill();
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach(function (s) {
      spy.observe(s);
    });
    /* keep the pill aligned when the viewport resizes */
    var pillRaf = null;
    window.addEventListener("resize", function () {
      if (!activeLink || pillRaf) return;
      pillRaf = requestAnimationFrame(function () {
        placePill(activeLink);
        pillRaf = null;
      });
    }, { passive: true });
  }

  /* ─── Feature cards: cursor spotlight ─────────────────────── */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    Array.prototype.slice
      .call(document.querySelectorAll(".feature"))
      .forEach(function (card) {
        card.addEventListener("pointermove", function (e) {
          var r = card.getBoundingClientRect();
          card.style.setProperty("--mx", (e.clientX - r.left) + "px");
          card.style.setProperty("--my", (e.clientY - r.top) + "px");
        });
      });
  }

  /* ─── Hero phone: subtle 3D parallax on pointer ───────────── */
  var zone = document.querySelector(".phone-zone");
  var phoneEl = zone ? zone.querySelector(".phone") : null;
  if (
    zone &&
    phoneEl &&
    !prefersReduced &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  ) {
    var parallaxRaf = null;
    zone.addEventListener("pointermove", function (e) {
      if (parallaxRaf) return;
      parallaxRaf = requestAnimationFrame(function () {
        var r = zone.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5; /* -0.5 … 0.5 */
        var py = (e.clientY - r.top) / r.height - 0.5;
        phoneEl.style.setProperty("--ry", (px * 10).toFixed(2) + "deg");
        phoneEl.style.setProperty("--rx", (-py * 6).toFixed(2) + "deg");
        parallaxRaf = null;
      });
    });
    zone.addEventListener("pointerleave", function () {
      phoneEl.style.setProperty("--ry", "0deg");
      phoneEl.style.setProperty("--rx", "0deg");
    });
  }

  /* ─── Scroll progress bar + back-to-top ───────────────────── */
  var progress = document.getElementById("scroll-progress");
  var toTop = document.getElementById("to-top");
  var uiRaf = null;
  function onScrollUI() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress && max > 0) {
      progress.style.transform = "scaleX(" + Math.min(window.scrollY / max, 1) + ")";
    }
    if (toTop) {
      toTop.classList.toggle("show", window.scrollY > 700);
      /* conic progress ring around the button */
      toTop.style.setProperty(
        "--p",
        max > 0 ? (Math.min(window.scrollY / max, 1) * 100).toFixed(1) : "0"
      );
    }
  }
  window.addEventListener("scroll", function () {
    if (uiRaf) return;
    uiRaf = requestAnimationFrame(function () {
      onScrollUI();
      uiRaf = null;
    });
  }, { passive: true });
  onScrollUI();
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  /* ─── Magnetic buttons (desktop pointers only) ────────────── */
  if (
    !prefersReduced &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  ) {
    Array.prototype.slice
      .call(document.querySelectorAll(".magnetic"))
      .forEach(function (el) {
        var raf = null;
        el.addEventListener("pointermove", function (e) {
          if (raf) return;
          var cx = e.clientX, cy = e.clientY;
          raf = requestAnimationFrame(function () {
            var r = el.getBoundingClientRect();
            var dx = (cx - (r.left + r.width / 2)) * 0.22;
            var dy = (cy - (r.top + r.height / 2)) * 0.22;
            el.style.setProperty("--mgx", Math.max(-10, Math.min(10, dx)).toFixed(1) + "px");
            el.style.setProperty("--mgy", Math.max(-8, Math.min(8, dy)).toFixed(1) + "px");
            raf = null;
          });
        });
        el.addEventListener("pointerleave", function () {
          if (raf) { cancelAnimationFrame(raf); raf = null; }
          el.style.setProperty("--mgx", "0px");
          el.style.setProperty("--mgy", "0px");
        });
      });
  }

  /* ─── Hero cursor glow (desktop pointers only) ────────────── */
  var hero = document.querySelector(".hero");
  var glow = document.querySelector(".hero-cursor-glow");
  if (
    hero &&
    glow &&
    !prefersReduced &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  ) {
    var glowRaf = null;
    hero.addEventListener("pointermove", function (e) {
      if (glowRaf) return;
      var gx = e.clientX, gy = e.clientY;
      glowRaf = requestAnimationFrame(function () {
        var r = hero.getBoundingClientRect();
        glow.style.transform =
          "translate(" + (gx - r.left - 310) + "px, " + (gy - r.top - 310) + "px)";
        glowRaf = null;
      });
    });
  }

  /* ─── Hero headline: word-by-word blur cascade ────────────── */
  var h1 = document.getElementById("hero-title");
  if (h1 && !prefersReduced) {
    try {
      var h1Original = h1.innerHTML;
      var wordIndex = 0;
      function wrapWords(text, frag) {
        text.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(" "));
            return;
          }
          var span = document.createElement("span");
          span.className = "w-anim";
          span.style.setProperty("--wi", wordIndex++);
          span.textContent = part;
          frag.appendChild(span);
        });
      }
      var out = document.createDocumentFragment();
      Array.prototype.slice.call(h1.childNodes).forEach(function (node) {
        if (node.nodeType === 3) {
          wrapWords(node.textContent, out);
        } else if (node.nodeType === 1) {
          /* keep element wrappers (e.g. .gold) but split their inner text */
          var clone = node.cloneNode(false);
          Array.prototype.slice.call(node.childNodes).forEach(function (child) {
            if (child.nodeType === 3) wrapWords(child.textContent, clone);
            else clone.appendChild(child);
          });
          out.appendChild(clone);
        } else {
          out.appendChild(node);
        }
      });
      h1.innerHTML = "";
      h1.appendChild(out);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          Array.prototype.slice
            .call(h1.querySelectorAll(".w-anim"))
            .forEach(function (w) {
              w.classList.add("w-in");
            });
        });
      });
    } catch (err) {
      /* never risk an empty headline */
      h1.innerHTML = h1Original;
    }
  }

  /* ─── Footer: auto-updating Jalali year ───────────────────── */
  var yearEl = document.getElementById("jalali-year");
  if (yearEl) {
    try {
      var yearParts = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
        year: "numeric"
      }).formatToParts(new Date());
      for (var p = 0; p < yearParts.length; p++) {
        if (yearParts[p].type === "year" && yearParts[p].value) {
          yearEl.textContent = yearParts[p].value;
          break;
        }
      }
    } catch (err) {
      /* keep the static fallback year from the HTML */
    }
  }

})();
