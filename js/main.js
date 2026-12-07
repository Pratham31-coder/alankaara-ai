(function () {
  "use strict";

  var CFG = window.ALANKAARA || {};
  var NUMBER = CFG.WHATSAPP_NUMBER || "919849923508";
  var LABELS = {
    screen: { capacitive: "Capacitive Touch", ir: "IR Touch" },
    mount: { wall: "Wall Mount", standee: "Standee" },
    size: { "32": "32 inch", "43": "43 inch", "55": "55 inch" }
  };
  var SHORT = {
    screen: { capacitive: "Capacitive", ir: "IR" },
    mount: { wall: "Wall Mount", standee: "Standee" },
    size: { "32": "32″", "43": "43″", "55": "55″" }
  };

  function $(s, root) { return (root || document).querySelector(s); }
  function $$(s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); }

  function waUrl(text) {
    return "https://wa.me/" + NUMBER + "?text=" + encodeURIComponent(text);
  }
  function openWhatsApp(text) {
    var url = waUrl(text);
    var w = window.open(url, "_blank", "noopener");
    if (!w) window.location.href = url;
    track("whatsapp_click");
  }
  function track(name) {
    if (typeof window.gtag === "function") window.gtag("event", name);
    if (typeof window.fbq === "function") window.fbq("track", "Contact");
  }

  /* ---------- Config-driven contact details ---------- */
  $$("[data-wa]").forEach(function (a) {
    a.href = waUrl(a.getAttribute("data-wa-text") || CFG.GENERIC_MESSAGE || "Hi Alankaara.ai");
    a.target = "_blank";
    a.rel = "noopener";
    a.addEventListener("click", function () { track("whatsapp_click"); });
  });
  if (CFG.WHATSAPP_DISPLAY) $$("[data-wa-display]").forEach(function (el) { el.textContent = CFG.WHATSAPP_DISPLAY; });
  if (CFG.EMAIL) $$("[data-email]").forEach(function (el) { el.href = "mailto:" + CFG.EMAIL; el.textContent = CFG.EMAIL; });
  if (CFG.CITY) $$("[data-city]").forEach(function (el) { el.textContent = CFG.CITY; });
  var yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Header ---------- */
  var header = $(".site-header");
  var burger = $(".burger");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 24); }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function closeMenu() {
    header.classList.remove("menu-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
  }
  burger.addEventListener("click", function () {
    var open = header.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  $$(".nav a").forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  /* ---------- Reveal on scroll + active nav ---------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (location.search.indexOf("static") > -1) document.documentElement.classList.remove("js");
  if ("IntersectionObserver" in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); revealIO.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    $$(".reveal").forEach(function (el) { revealIO.observe(el); });

    var links = {};
    $$(".nav a[href^='#']").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var a = links[en.target.id];
        if (a && en.isIntersecting) {
          $$(".nav a.active").forEach(function (x) { x.classList.remove("active"); });
          a.classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) navIO.observe(s); });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Hero video ---------- */
  var heroVideo = $(".hero-video");
  if (heroVideo) {
    if (reduceMotion) {
      heroVideo.removeAttribute("autoplay");
      heroVideo.pause();
    } else if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { var p = heroVideo.play(); if (p && p.catch) p.catch(function () {}); }
          else heroVideo.pause();
        });
      }, { threshold: 0.15 }).observe(heroVideo);
    }
  }

  /* ---------- Demo video facade ---------- */
  var facade = $(".demo-facade");
  if (facade) {
    facade.addEventListener("click", function () {
      var v = document.createElement("video");
      v.className = "demo-player";
      v.controls = true;
      v.playsInline = true;
      v.setAttribute("playsinline", "");
      v.preload = "auto";
      v.poster = "assets/video/poster.jpg";
      v.src = "assets/video/demo-720.mp4";
      facade.replaceWith(v);
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      if (heroVideo) heroVideo.pause();
      track("demo_play");
    });
  }

  /* ---------- Quote form ---------- */
  var form = $("#quote-form");
  if (!form) return;
  var summary = $("#summary");
  var summaryBox = $(".summary");
  var sendBtn = $("#send-btn");
  var qty = $("#qty");

  function val(name) { var r = form.querySelector("input[name='" + name + "']:checked"); return r ? r.value : ""; }
  function setChoice(name, value) {
    var r = form.querySelector("input[name='" + name + "'][value='" + value + "']");
    if (r) { r.checked = true; clearError(r.closest(".seg-group")); }
  }
  function qtyVal() { var n = parseInt(qty.value, 10); return isNaN(n) || n < 1 ? 1 : Math.min(n, 999); }

  function requiredFields() { return $$("input[required]", form); }
  function isComplete() {
    return val("screen") && val("mount") && val("size") &&
      requiredFields().every(function (i) { return i.value.trim().length > 0; });
  }

  function updateSummary() {
    var parts = [];
    ["screen", "mount", "size"].forEach(function (k) { var v = val(k); if (v) parts.push(SHORT[k][v]); });
    if (parts.length) {
      summary.textContent = parts.join(" · ") + " · ×" + qtyVal();
    } else {
      summary.textContent = "Choose screen, mounting & size";
    }
    summaryBox.classList.toggle("ready", parts.length === 3);
    sendBtn.classList.toggle("is-incomplete", !isComplete());
    syncHash();
  }

  function syncHash() {
    if (!history.replaceState) return;
    var q = [];
    ["screen", "mount", "size"].forEach(function (k) { var v = val(k); if (v) q.push(k + "=" + v); });
    if (!q.length) return;
    if (location.hash.indexOf("#enquire") === 0 || form.contains(document.activeElement)) {
      history.replaceState(null, "", "#enquire?" + q.join("&"));
    }
  }

  function readHash() {
    var h = location.hash;
    var i = h.indexOf("?");
    if (i === -1) return;
    h.slice(i + 1).split("&").forEach(function (pair) {
      var kv = pair.split("=");
      if (LABELS[kv[0]] && LABELS[kv[0]][kv[1]]) setChoice(kv[0], kv[1]);
    });
    if (h.indexOf("#enquire") === 0) {
      setTimeout(function () { document.getElementById("enquire").scrollIntoView(); }, 50);
    }
  }

  function clearError(el) { if (el) el.classList.remove("invalid"); }
  function setError(el) { if (el) el.classList.add("invalid"); }

  function validate() {
    var firstBad = null;
    ["screen", "mount", "size"].forEach(function (k) {
      var g = form.querySelector(".seg-group[data-group='" + k + "']");
      if (!val(k)) { setError(g); firstBad = firstBad || g; } else clearError(g);
    });
    requiredFields().forEach(function (inp) {
      var f = inp.closest(".field");
      if (!inp.value.trim()) { setError(f); firstBad = firstBad || f; } else clearError(f);
    });
    return firstBad;
  }

  function buildMessage() {
    var lines = [
      "Hi Alankaara.ai, I'm interested in an AI Virtual Try-On.",
      "",
      "Screen: " + LABELS.screen[val("screen")],
      "Mounting: " + LABELS.mount[val("mount")],
      "Size: " + LABELS.size[val("size")],
      "Quantity: " + qtyVal(),
      "Name: " + $("#f-name").value.trim(),
      "Business: " + $("#f-biz").value.trim(),
      "City: " + $("#f-city").value.trim()
    ];
    var msg = $("#f-msg").value.trim();
    if (msg) lines.push("Message: " + msg);
    return lines.join("\n");
  }

  form.addEventListener("change", function (e) {
    if (e.target.type === "radio") clearError(e.target.closest(".seg-group"));
    updateSummary();
  });
  form.addEventListener("input", function (e) {
    if (e.target.required && e.target.value.trim()) clearError(e.target.closest(".field"));
    updateSummary();
  });
  qty.addEventListener("blur", function () { qty.value = qtyVal(); updateSummary(); });
  $$("[data-qty]", form).forEach(function (b) {
    b.addEventListener("click", function () {
      qty.value = Math.max(1, Math.min(999, qtyVal() + parseInt(b.getAttribute("data-qty"), 10)));
      updateSummary();
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = validate();
    if (bad) {
      bad.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      var focusable = bad.querySelector("input");
      if (focusable) setTimeout(function () { focusable.focus({ preventScroll: true }); }, 300);
      return;
    }
    openWhatsApp(buildMessage());
  });

  /* "Select this" buttons */
  $$("[data-select]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var parts = btn.getAttribute("data-select").split(":");
      setChoice(parts[0], parts[1]);
      updateSummary();
      var target = document.getElementById("enquire");
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      var g = form.querySelector(".seg-group[data-group='" + parts[0] + "']");
      if (g) {
        g.classList.remove("flash"); void g.offsetWidth; g.classList.add("flash");
        setTimeout(function () { g.classList.remove("flash"); }, 1300);
      }
      if (history.replaceState) {
        var q = [];
        ["screen", "mount", "size"].forEach(function (k) { var v = val(k); if (v) q.push(k + "=" + v); });
        history.replaceState(null, "", "#enquire?" + q.join("&"));
      }
    });
  });

  /* Hero CTA: go to the form if nothing chosen yet, as it builds a better enquiry */
  var heroCta = $("[data-wa-hero]");
  if (heroCta) {
    heroCta.addEventListener("click", function (e) {
      e.preventDefault();
      document.getElementById("enquire").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      setTimeout(function () { var first = form.querySelector("input[name='screen']"); if (first) first.focus({ preventScroll: true }); }, 700);
    });
  }

  readHash();
  updateSummary();
})();
