/* composition-scribble — UI wiring. Independent implementation. MIT. */

(function () {
  const PRESETS = {
    square: { w: 800, h: 800 },
    a4p: { w: 794, h: 1123 },
    a4l: { w: 1123, h: 794 },
    wide: { w: 1280, h: 720 },
    classic: { w: 1024, h: 768 },
  };

  const INKS = {
    black: "#1a1612",
    blue: "#2d5a8a",
    gray: "#5e584f",
    rust: "#9c3b24",
    green: "#2c5a3c",
    random: "random",
  };

  const PAPERS = {
    white: "#ffffff",
    cream: "#f4ecd8",
    charcoal: "#2c2824",
    ink: "#11100e",
  };

  const LANG_KEY = "composition-scribble-lang";
  const THEME_KEY = "composition-scribble-theme";
  const canvas = document.getElementById("sheet");
  const ctx = canvas.getContext("2d");
  const statusEl = document.getElementById("status");
  const creditEl = document.getElementById("credit");
  const customPair = document.getElementById("custom-pair");

  let lang = "en";
  let artPixels = null;

  function detectLang() {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved && window.CS_I18N[saved]) return saved;
    const nav = (navigator.language || "en").toLowerCase();
    if (nav.startsWith("zh-tw") || nav.startsWith("zh-hant") || nav.startsWith("zh-hk")) {
      return "zh-Hant";
    }
    if (nav.startsWith("zh")) return "zh-Hans";
    if (nav.startsWith("ja")) return "ja";
    return "en";
  }

  function t(key) {
    const pack = window.CS_I18N[lang] || window.CS_I18N.en;
    return pack[key] || window.CS_I18N.en[key] || key;
  }

  function applyI18n() {
    document.documentElement.lang = lang;
    document.title = t("title");
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-option]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n-option"));
    });
    document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      const label = t(el.getAttribute("data-i18n-title"));
      el.setAttribute("title", label);
      el.setAttribute("aria-label", label);
    });
    document.getElementById("stamp-text").placeholder = t("stampPlaceholder");
    creditEl.innerHTML = t("credit");
    document.querySelectorAll(".langs button").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
    });
    syncThemeButton();
    renderStatus();
  }

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark"
      ? "dark"
      : "light";
  }

  function syncThemeButton() {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    const dark = currentTheme() === "dark";
    const label = t(dark ? "themeDark" : "themeLight");
    btn.setAttribute("aria-pressed", String(dark));
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
  }

  function applyTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "dark" ? "#504e49" : "#faf9f5");
    syncThemeButton();
  }

  function currentSize() {
    const preset = document.getElementById("sheet-preset").value;
    if (preset === "custom") {
      const w = clampInt(document.getElementById("sheet-w").value, 200, 4096, 1080);
      const h = clampInt(document.getElementById("sheet-h").value, 200, 4096, 1080);
      return { w: w, h: h };
    }
    return PRESETS[preset];
  }

  function clampInt(value, lo, hi, fallback) {
    const n = parseInt(value, 10);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(lo, Math.min(hi, n));
  }

  function settings() {
    const size = currentSize();
    const inkKey = document.querySelector('.swatch[data-ink][aria-pressed="true"]').dataset.ink;
    const paperKey = document.querySelector('.swatch[data-paper][aria-pressed="true"]').dataset.paper;
    return {
      w: size.w,
      h: size.h,
      kind: document.getElementById("mark-kind").value,
      count: Number(document.getElementById("mark-count").value),
      weightLo: Number(document.getElementById("weight-lo").value),
      weightHi: Number(document.getElementById("weight-hi").value),
      inkAlpha: Number(document.getElementById("ink-alpha").value) / 100,
      tangle: Number(document.getElementById("tangle").value),
      ink: INKS[inkKey],
      paper: PAPERS[paperKey],
      stamp: document.getElementById("stamp-text").value,
      stampCorner: document.getElementById("stamp-corner").value,
      stampAlpha: Number(document.getElementById("stamp-alpha").value) / 100,
    };
  }

  function syncOutputs() {
    document.getElementById("mark-count-out").textContent = document.getElementById("mark-count").value;
    document.getElementById("weight-lo-out").textContent = document.getElementById("weight-lo").value + " px";
    document.getElementById("weight-hi-out").textContent = document.getElementById("weight-hi").value + " px";
    document.getElementById("ink-alpha-out").textContent = document.getElementById("ink-alpha").value + " %";
    document.getElementById("tangle-out").textContent = document.getElementById("tangle").value;
    document.getElementById("stamp-alpha-out").textContent = document.getElementById("stamp-alpha").value + " %";
  }

  function renderStatus() {
    const s = settings();
    const kindLabel = t(
      {
        mix: "optMix",
        doodle: "optDoodle",
        spline: "optSpline",
        bow: "optBow",
        stroke: "optStroke",
        form: "optForm",
      }[s.kind]
    );
    statusEl.textContent = t("status")
      .replace("{w}", String(s.w))
      .replace("{h}", String(s.h))
      .replace("{kind}", kindLabel)
      .replace("{count}", String(s.count));
  }

  function resizeCanvas(w, h) {
    canvas.width = w;
    canvas.height = h;
  }

  function generate() {
    const s = settings();
    resizeCanvas(s.w, s.h);
    window.ScribbleDraw.paintScene(ctx, s.w, s.h, s);
    artPixels = ctx.getImageData(0, 0, s.w, s.h);
    window.ScribbleDraw.paintStamp(ctx, s.w, s.h, s);
    renderStatus();
  }

  function restamp() {
    const s = settings();
    if (!artPixels || canvas.width !== s.w || canvas.height !== s.h) {
      generate();
      return;
    }
    ctx.putImageData(artPixels, 0, 0);
    window.ScribbleDraw.paintStamp(ctx, s.w, s.h, s);
  }

  function savePng() {
    const s = settings();
    const stamp = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    const now = new Date();
    const pad = function (n) {
      return String(n).padStart(2, "0");
    };
    a.href = stamp;
    a.download =
      "composition-scribble-" +
      now.getFullYear() +
      pad(now.getMonth() + 1) +
      pad(now.getDate()) +
      "-" +
      pad(now.getHours()) +
      pad(now.getMinutes()) +
      pad(now.getSeconds()) +
      "-" +
      s.w +
      "x" +
      s.h +
      ".png";
    a.click();
  }

  function setPressedGroup(selector, el) {
    document.querySelectorAll(selector).forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn === el));
    });
  }

  function bind() {
    document.querySelectorAll(".langs button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        lang = btn.dataset.lang;
        localStorage.setItem(LANG_KEY, lang);
        applyI18n();
      });
    });

    document.getElementById("theme-toggle").addEventListener("click", function () {
      applyTheme(currentTheme() === "dark" ? "light" : "dark");
    });

    document.getElementById("sheet-preset").addEventListener("change", function () {
      customPair.classList.toggle("hidden", this.value !== "custom");
      generate();
    });
    document.getElementById("sheet-w").addEventListener("change", generate);
    document.getElementById("sheet-h").addEventListener("change", generate);
    document.getElementById("mark-kind").addEventListener("change", generate);

    ["mark-count", "weight-lo", "weight-hi", "ink-alpha", "tangle"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", function () {
        syncOutputs();
      });
      document.getElementById(id).addEventListener("change", generate);
    });

    document.querySelectorAll(".swatch[data-ink]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setPressedGroup(".swatch[data-ink]", btn);
        generate();
      });
    });
    document.querySelectorAll(".swatch[data-paper]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setPressedGroup(".swatch[data-paper]", btn);
        generate();
      });
    });

    document.getElementById("stamp-text").addEventListener("input", restamp);
    document.getElementById("stamp-corner").addEventListener("change", restamp);
    document.getElementById("stamp-alpha").addEventListener("input", function () {
      syncOutputs();
      restamp();
    });

    document.getElementById("generate").addEventListener("click", generate);
    document.getElementById("save").addEventListener("click", savePng);

    window.addEventListener("keydown", function (ev) {
      if (ev.code !== "Space" && ev.key !== " ") return;
      const tag = (ev.target && ev.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      ev.preventDefault();
      generate();
    });
  }

  lang = detectLang();
  applyTheme(localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light");
  bind();
  syncOutputs();
  applyI18n();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(generate);
  } else {
    generate();
  }
})();
