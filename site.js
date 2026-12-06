/* Niharika Jain — Portfolio · shared script
   - Hero entrance: backdrop first, then staggered photo groups from their edges, then greeting.
     Plays once per page load. Skipped entirely for prefers-reduced-motion.
   - One-time subtle reveals for intro + project thumbnails.
   - Footer name marquee (slow loop, paused for reduced motion and on hover). */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce) return; // Static composition: everything already in its final place.

  /* ---------- Hero entrance ---------- */
  var hero = document.querySelector(".hero");
  if (hero) {
    var photos = Array.prototype.slice.call(hero.querySelectorAll(".ph"));
    var BACKDROP_MS = 350; // backdrop leads
    var STEP_MS = 85;      // stagger within the sequence
    var GROUP_GAP_MS = 120; // breath between back layer and front layer

    // Order by data-order (back layer first, then front layer)
    photos
      .slice()
      .sort(function (a, b) { return (+a.dataset.order) - (+b.dataset.order); })
      .forEach(function (el, i) {
        var group = +el.dataset.group || 1;
        var delay = BACKDROP_MS + i * STEP_MS + (group - 1) * GROUP_GAP_MS;
        el.style.setProperty("--delay", delay + "ms");
      });
    var last = BACKDROP_MS + photos.length * STEP_MS + GROUP_GAP_MS;
    hero.style.setProperty("--greet-delay", (last + 150) + "ms");

    root.classList.add("hero-anim");

    // Wait for the collage images (max 1.2 s) so nothing animates in half-loaded.
    var imgs = Array.prototype.slice.call(hero.querySelectorAll("image"));
    var started = false;
    var start = function () {
      if (started) return;
      started = true;
      requestAnimationFrame(function () { root.classList.add("hero-play"); });
    };
    var pending = imgs.map(function (img) {
      var href = img.getAttribute("href");
      return new Promise(function (res) {
        var probe = new Image();
        probe.onload = probe.onerror = res;
        probe.src = href;
      });
    });
    Promise.all(pending).then(start);
    setTimeout(start, 1200);

    // Clean up after the sequence so hover/resize never re-trigger anything.
    setTimeout(function () {
      root.classList.remove("hero-anim", "hero-play");
    }, last + 1400);
  }

  /* ---------- Subtle one-time reveals ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    root.classList.add("reveal-on");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.15 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Footer marquee ---------- */
  root.classList.add("marquee-on");
})();
