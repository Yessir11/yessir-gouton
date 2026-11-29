(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isEn = document.documentElement.lang === "en";

  // Apparition au scroll
  var targets = Array.prototype.slice.call(document.querySelectorAll("[data-r]"));
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; });
      batch.forEach(function (e, i) {
        e.target.style.setProperty("--d", Math.min(i, 6) * 0.07 + "s");
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -2% 0px", threshold: 0.04 });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add("in"); });
  }

  // Position de scroll et lien actif
  var pos = document.getElementById("pos");
  var links = Array.prototype.slice.call(document.querySelectorAll(".links a"));
  var secs = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  var ticking = false;
  function onScroll() {
    ticking = false;
    var vh = window.innerHeight;
    var max = Math.max(1, document.documentElement.scrollHeight - vh);
    if (pos) pos.textContent = String(Math.round(Math.min(1, Math.max(0, window.scrollY / max)) * 100)).padStart(3, "0");
    var cur = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < vh * 0.4) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle("on", i === cur); });
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // Images manquantes : repli sur les initiales
  document.querySelectorAll("img[data-ini]").forEach(function (img) {
    img.addEventListener("error", function () {
      var span = document.createElement("span");
      span.className = "ini";
      span.textContent = img.getAttribute("data-ini");
      img.replaceWith(span);
    });
  });

  // Menu CV
  var cv = document.querySelector(".cv-menu");
  if (cv) {
    document.addEventListener("click", function (e) {
      if (cv.open && !cv.contains(e.target)) cv.open = false;
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && cv.open) cv.open = false;
    });
  }

  // Fenêtre d'aperçu des attestations
  var dlg = document.getElementById("preview");
  if (!dlg) return;
  var img = dlg.querySelector(".dlg-body img");
  var title = dlg.querySelector("h2");
  var count = dlg.querySelector(".count");
  var err = dlg.querySelector(".dlg-error");
  var list = Array.prototype.slice.call(document.querySelectorAll("[data-doc]"));
  var idx = 0;

  function show(i) {
    if (!list.length) return;
    idx = (i + list.length) % list.length;
    var b = list[idx];
    title.textContent = b.getAttribute("data-title") || "";
    count.textContent = list.length > 1 ? String(idx + 1).padStart(2, "0") + " / " + String(list.length).padStart(2, "0") : "";
    img.alt = b.getAttribute("data-title") || "";
    img.hidden = false;
    err.hidden = true;
    img.src = b.getAttribute("data-doc");
    dlg.querySelector(".dlg-body").scrollTop = 0;
  }

  list.forEach(function (b) {
    b.addEventListener("click", function () {
      show(list.indexOf(b));
      if (!dlg.open) {
        dlg.showModal();
        document.documentElement.classList.add("dlg-open");
      }
    });
  });

  img.addEventListener("error", function () { img.hidden = true; err.hidden = false; });
  dlg.querySelector(".dlg-close").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); show(idx + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); show(idx - 1); }
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", function () { document.documentElement.classList.remove("dlg-open"); });
})();
