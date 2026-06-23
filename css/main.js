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
  // 2. Parallax: the big spore and the dates/address drift slower than the page.
  //    Transforms only (no reflow), anchored to 0 at the top so the designed
  //    layout is untouched, and disabled for reduced-motion users.
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const layers = [];
    document.querySelectorAll(".rail .spore").forEach(function (el) {
      layers.push({ el: el, rate: 0.34 });
    });
    document.querySelectorAll(".bigdates").forEach(function (el) {
      layers.push({ el: el, rate: 0.20 });
    });

    if (layers.length) {
      let ticking = false;
      const apply = function () {
        const y = window.pageYOffset;
        layers.forEach(function (layer) {
          layer.el.style.transform = "translate3d(0," + (y * layer.rate).toFixed(1) + "px,0)";
        });
        ticking = false;
      };
      window.addEventListener("scroll", function () {
        if (!ticking) { ticking = true; requestAnimationFrame(apply); }
      }, { passive: true });
      apply();
    }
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
});
