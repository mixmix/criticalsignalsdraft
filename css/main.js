// Critical Signals — image randomiser, spore/dates parallax, sign-up handling.

// 1. Randomise the photo in each marked spot, distinct per page.
//    Runs immediately (this script is at the end of <body>, so the spots already
//    exist) to minimise any swap from the static default images. There are 10
//    interchangeable 1920x1080 photos; each page draws distinct ones (no repeats).
(function randomiseImages() {
  const spots = document.querySelectorAll("[data-img-spot]");
  if (!spots.length) return;

  const pool = Array.from({ length: 10 }, (_, i) => "assets/img/" + (i + 1) + ".jpeg");
  for (let i = pool.length - 1; i > 0; i--) {            // Fisher–Yates shuffle
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  spots.forEach(function (el, i) {
    const url = pool[i];                                  // distinct image per spot
    if (el.tagName === "IMG") el.src = url;
    else el.style.backgroundImage = "url('" + url + "')";
  });
})();

document.addEventListener("DOMContentLoaded", function () {
  // 2. Parallax: the spore + dates drift slower than the page, and the hero and
  //    middle photos drift gently "behind" it. Transforms / background-position only
  //    (no reflow); the designed layout is untouched and it's off for reduced-motion.
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // elements that translate proportionally to page scroll (anchored at the top)
    const drifters = [];
    document.querySelectorAll(".rail .spore").forEach(function (el) {
      drifters.push({ el: el, rate: 0.34 });
    });
    document.querySelectorAll(".bigdates").forEach(function (el) {
      drifters.push({ el: el, rate: 0.20 });
    });

    // hero background photo: shift its background-position (any reveal stays hidden
    // behind the sticky menu, so no white edges appear)
    const heroes = Array.prototype.slice.call(document.querySelectorAll(".hero"));

    // middle band photo: drift within a clipped, slightly over-scaled frame so the
    // edges never expose white (the extra scale is hidden under the column/footer overlaps)
    const PHOTO_SCALE = 1.14;
    const photos = Array.prototype.slice.call(document.querySelectorAll(".imgband__photo"));
    photos.forEach(function (el) { el.style.willChange = "transform"; });

    let ticking = false;
    const apply = function () {
      const y = window.pageYOffset;
      const vh = window.innerHeight;

      drifters.forEach(function (d) {
        d.el.style.transform = "translate3d(0," + (y * d.rate).toFixed(1) + "px,0)";
      });
      heroes.forEach(function (h) {
        h.style.backgroundPositionY = (y * 0.18).toFixed(1) + "px";
      });
      photos.forEach(function (img) {
        const r = img.getBoundingClientRect();
        const slack = (r.height * (PHOTO_SCALE - 1)) / 2;        // headroom each side
        let t = -((r.top + r.height / 2) - vh / 2) * 0.09;       // negative = lag / behind
        if (t > slack) t = slack; else if (t < -slack) t = -slack;
        img.style.transform = "translate3d(0," + t.toFixed(1) + "px,0) scale(" + PHOTO_SCALE + ")";
      });
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(apply); }
    }, { passive: true });
    window.addEventListener("resize", apply, { passive: true });
    apply();
  }

  // 3. Hero outline CTA acting as an inline email field.
  document.querySelectorAll(".cta--outline").forEach(function (form) {
    const input = form.querySelector("input");
    if (!input) return;
    input.addEventListener("focus", function () { form.classList.add("is-active"); });
    input.addEventListener("blur", function () { if (!input.value) form.classList.remove("is-active"); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!input.value) { input.focus(); return; }
      form.innerHTML = "Thanks — you're subscribed";
    });
  });

  // 4. Footer sign-up forms.
  document.querySelectorAll("form.signup-form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const input = form.querySelector("input[type=email]");
      const btn = form.querySelector("button");
      if (input && input.value) {
        input.value = "";
        input.placeholder = "Thanks — you're subscribed";
        if (btn) btn.textContent = "Done";
      }
    });
  });

  // 5. Dark-mode toggle. The saved theme is applied pre-paint by an inline <head>
  //    script (see build.js); here we just flip it and remember the choice.
  const root = document.documentElement;
  const toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    const sync = function () {
      toggle.setAttribute("aria-pressed", root.getAttribute("data-theme") === "dark" ? "true" : "false");
    };
    sync();
    toggle.addEventListener("click", function () {
      const dark = root.getAttribute("data-theme") === "dark";
      try {
        if (dark) { root.removeAttribute("data-theme"); localStorage.setItem("theme", "light"); }
        else { root.setAttribute("data-theme", "dark"); localStorage.setItem("theme", "dark"); }
      } catch (e) {
        if (dark) root.removeAttribute("data-theme"); else root.setAttribute("data-theme", "dark");
      }
      sync();
    });
  }
});
