/* Wallpaper Gallery: grid, download buttons, preview, loader and auto-typing nav.
   Plain JS, no build step. Page scroll is fully native. */
(function () {
  "use strict";

  var CLOUD = "https://res.cloudinary.com/dn6g0fx3h/image/upload/";
  var DOWNLOAD_PATH = "M169.4 470.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 370.8 224 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 306.7L54.6 265.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z";
  var SVG_NS = "http://www.w3.org/2000/svg";

  var TAGS = [
    ["all", "All"],
    ["art", "Art"],
    ["anime", "Anime"],
    ["heroes", "Heroes"],
    ["games", "Games"],
    ["space", "Space"],
    ["nature", "Nature"],
    ["abstract", "Abstract"],
    ["urban", "Urban"]
  ];

  var data = Array.isArray(window.WALLPAPERS) ? window.WALLPAPERS : [];
  var grid = document.getElementById("gallery");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function slug(text) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  // Display URL. f_auto also converts the HEIC original so every browser can show it.
  function imageUrl(path, width) {
    return CLOUD + "w_" + width + ",c_limit,f_auto,q_auto/" + path;
  }

  // fl_attachment makes Cloudinary send Content-Disposition: attachment, so the
  // full-size file downloads even though it is on another origin.
  function downloadUrl(item) {
    var isJpgSafe = /\.(jpe?g|png)$/i.test(item.path);
    return CLOUD + (isJpgSafe ? "" : "f_jpg,") + "fl_attachment:wallpaper-" + slug(item.title) + "/" + item.path;
  }

  function markLoaded(img, done) {
    function finish() {
      img.classList.add("is-loaded");
      if (done) done();
    }
    if (img.complete && img.naturalWidth) {
      finish();
    } else {
      img.addEventListener("load", finish, { once: true });
      img.addEventListener("error", finish, { once: true });
    }
  }

  function downloadButton(item, withTooltip) {
    var a = document.createElement("a");
    a.className = "Btn";
    a.href = downloadUrl(item);
    a.setAttribute("download", "wallpaper-" + slug(item.title));
    a.setAttribute("aria-label", "Download " + item.title);

    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "svgIcon");
    svg.setAttribute("viewBox", "0 0 384 512");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", DOWNLOAD_PATH);
    svg.appendChild(path);
    a.appendChild(svg);

    var line = document.createElement("span");
    line.className = "icon2";
    a.appendChild(line);

    if (withTooltip) {
      var tip = document.createElement("span");
      tip.className = "tooltip";
      tip.setAttribute("aria-hidden", "true");
      tip.textContent = "Download";
      a.appendChild(tip);
    }
    return a;
  }

  /* ---------- Loader: shows for at least 1.8 s, then hides once the first
     wallpapers are in (4 s at most) ---------- */
  var loader = document.querySelector(".loader");
  var loaderDone = false;
  var minTimePassed = false;
  var imagesReady = false;
  var firstBatch = Math.min(4, data.length);
  var firstLoaded = 0;

  function maybeHideLoader() {
    if (minTimePassed && imagesReady) hideLoader();
  }
  setTimeout(function () { minTimePassed = true; maybeHideLoader(); }, 1800);

  function hideLoader() {
    if (loaderDone) return;
    loaderDone = true;
    if (loader) {
      loader.classList.add("loaded");
      setTimeout(function () { loader.remove(); }, 700);
    }
    startTyping();
  }
  setTimeout(hideLoader, 4000);
  if (!data.length) { imagesReady = true; }

  /* ---------- Build grid ---------- */
  var cards = [];
  if (grid) {
    var frag = document.createDocumentFragment();
    data.forEach(function (item, index) {
      var li = document.createElement("li");
      li.className = "card";
      li.dataset.tag = item.tag || "";
      li.dataset.index = String(index);

      var content = document.createElement("div");
      content.className = "card-content";

      var open = document.createElement("button");
      open.type = "button";
      open.className = "card-open";
      open.setAttribute("aria-label", "Preview " + item.title);

      var img = document.createElement("img");
      img.src = imageUrl(item.path, 480);
      img.srcset = imageUrl(item.path, 320) + " 320w, " + imageUrl(item.path, 480) + " 480w, " + imageUrl(item.path, 720) + " 720w";
      img.sizes = "(min-width: 1440px) 19vw, (min-width: 1024px) 24vw, (min-width: 640px) 32vw, 48vw";
      img.alt = item.title;
      img.width = 480;
      img.height = 853;
      img.loading = index < 8 ? "eager" : "lazy";
      img.decoding = "async";
      markLoaded(img, index < firstBatch ? function () {
        firstLoaded++;
        if (firstLoaded >= firstBatch) { imagesReady = true; maybeHideLoader(); }
      } : null);
      open.appendChild(img);
      open.addEventListener("click", function () { openViewer(index); });

      content.appendChild(open);
      content.appendChild(downloadButton(item, true));
      li.appendChild(content);
      frag.appendChild(li);
      cards.push(li);
    });
    grid.appendChild(frag);
  }

  /* ---------- Fade cards in as they enter (IntersectionObserver, no scroll listeners) ---------- */
  var revealer = null;

  function setupReveal() {
    if (revealer) revealer.disconnect();
    cards.forEach(function (c) { c.classList.remove("will-reveal", "is-in"); });
    if (reduceMotion.matches || !("IntersectionObserver" in window) || !grid) return;

    var cols = getComputedStyle(grid).gridTemplateColumns.split(" ").length || 1;
    revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -5% 0px", threshold: 0.05 });

    var shown = 0;
    cards.forEach(function (c) {
      if (c.hidden) return;
      c.style.setProperty("--col", String(shown % cols));
      shown++;
      c.classList.add("will-reveal");
      revealer.observe(c);
    });
  }
  setupReveal();
  if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", setupReveal);

  /* ---------- Categories ---------- */
  var filtersEl = document.getElementById("filters");
  var activeTag = "all";
  var chips = [];

  function applyFilter(tag) {
    if (tag === activeTag) return;
    activeTag = tag;
    cards.forEach(function (c) { c.hidden = tag !== "all" && c.dataset.tag !== tag; });
    chips.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.tag === tag ? "true" : "false"); });
    setupReveal();
  }

  if (filtersEl) {
    TAGS.forEach(function (t) {
      var used = t[0] === "all" || data.some(function (item) { return item.tag === t[0]; });
      if (!used) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.dataset.tag = t[0];
      b.textContent = t[1];
      b.setAttribute("aria-pressed", t[0] === activeTag ? "true" : "false");
      b.addEventListener("click", function () { applyFilter(t[0]); });
      filtersEl.appendChild(b);
      chips.push(b);
    });
  }

  /* ---------- Auto-typing nav ---------- */
  function startTyping() {
    var dateEl = document.querySelector(".nav-date");
    var tagEl = document.querySelector(".nav-tagline");
    var titleEl = document.querySelector(".site-title-typed");
    if (!dateEl || !tagEl || !titleEl) return;
    var d = new Date();
    var today = (d.getMonth() + 1) + "-" + d.getDate() + "-" + d.getFullYear();

    if (reduceMotion.matches || typeof window.Typed !== "function") {
      dateEl.textContent = today;
      tagEl.textContent = "Enjoy";
      titleEl.textContent = "wallpaper gallery";
      return;
    }

    // Order: date (left), then "by nassir" / "download for free" / "Enjoy" (right),
    // then "wallpaper gallery" (centre) is typed last.
    new window.Typed(dateEl, {
      strings: [today],
      typeSpeed: 80,
      showCursor: false,
      onComplete: function () {
        new window.Typed(tagEl, {
          strings: ["by nassir", "download for free", "Enjoy"],
          typeSpeed: 60,
          backSpeed: 40,
          backDelay: 1500,
          showCursor: false,
          loop: false,
          onComplete: function () {
            new window.Typed(titleEl, {
              strings: ["wallpaper gallery"],
              typeSpeed: 80,
              showCursor: false
            });
          }
        });
      }
    });
  }

  /* ---------- Preview ---------- */
  var viewer = document.getElementById("viewer");
  var vImg = document.getElementById("viewer-img");
  var vDownload = document.getElementById("viewer-download");
  var canDialog = viewer && typeof viewer.showModal === "function";
  var current = -1;
  var lastTrigger = null;

  function show(index) {
    var item = data[index];
    if (!item) return;
    current = index;
    vImg.classList.remove("is-loaded");
    vImg.alt = item.title;
    vImg.srcset = imageUrl(item.path, 900) + " 900w, " + imageUrl(item.path, 1400) + " 1400w";
    vImg.sizes = "100vw";
    vImg.src = imageUrl(item.path, 1400);
    markLoaded(vImg);
    vDownload.href = downloadUrl(item);
    vDownload.setAttribute("download", "wallpaper-" + slug(item.title));
    vDownload.setAttribute("aria-label", "Download " + item.title);

    // Warm the neighbours so the arrows feel instant.
    var list = visibleIndexes();
    var pos = list.indexOf(index);
    [pos - 1, pos + 1].forEach(function (p) {
      var near = data[list[(p + list.length) % list.length]];
      if (near) new Image().src = imageUrl(near.path, 1400);
    });
  }

  // Arrows and swipes move through the wallpapers in the current category.
  function visibleIndexes() {
    return cards.filter(function (c) { return !c.hidden; }).map(function (c) { return Number(c.dataset.index); });
  }

  function step(dir) {
    var list = visibleIndexes();
    if (!list.length) return;
    var pos = list.indexOf(current);
    show(list[(pos + dir + list.length) % list.length]);
  }

  function openViewer(index) {
    if (!canDialog) {
      window.open(imageUrl(data[index].path, 1400), "_blank", "noopener");
      return;
    }
    lastTrigger = document.activeElement;
    show(index);
    viewer.showModal();
  }

  if (canDialog) {
    document.getElementById("viewer-prev").addEventListener("click", function () { step(-1); });
    document.getElementById("viewer-next").addEventListener("click", function () { step(1); });
    document.getElementById("viewer-close").addEventListener("click", function () { viewer.close(); });

    viewer.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });

    // Tap on the empty black area closes the preview.
    viewer.addEventListener("click", function (e) {
      if (e.target === viewer) viewer.close();
    });

    viewer.addEventListener("close", function () {
      vImg.removeAttribute("src");
      vImg.removeAttribute("srcset");
      if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus({ preventScroll: true });
    });

    // Horizontal swipe on the image. Passive listeners, so scrolling and pinch are never blocked.
    var startX = null;
    var startY = null;
    vImg.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse") return;
      startX = e.clientX;
      startY = e.clientY;
    }, { passive: true });
    vImg.addEventListener("pointerup", function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      startX = startY = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
    }, { passive: true });
    vImg.addEventListener("pointercancel", function () { startX = startY = null; }, { passive: true });
  }
})();
