/* ============================================================
   WASD — portfolio behaviour
   ============================================================ */
(() => {
  "use strict";

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };

  /* ── theme ──────────────────────────────────────────── */

  const root = document.documentElement;
  const savedTheme = store.get("wasd-theme");
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  root.dataset.theme = savedTheme || (prefersLight ? "light" : "dark");

  $("#themeToggle")?.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    store.set("wasd-theme", next);
  });

  /* ── language ───────────────────────────────────────── */

  const PHRASES = {
    en: [
      "clone → strip → build → ship",
      "roblox reference → unity mobile",
      "let the agents do the boring half.",
    ],
    vi: [
      "clone → dọn → dựng → phát hành",
      "game roblox tham khảo → unity mobile",
      "để agent làm nửa việc nhàm chán.",
    ],
  };

  let lang = store.get("wasd-lang") === "vi" ? "vi" : "en";

  function applyLang() {
    root.lang = lang;
    $$("[data-en]").forEach((el) => {
      const text = el.dataset[lang];
      if (text) el.textContent = text;
    });
    const label = $("#langLabel");
    if (label) label.textContent = lang === "en" ? "VI" : "EN";
    startTyping();
  }

  $("#langToggle")?.addEventListener("click", () => {
    lang = lang === "en" ? "vi" : "en";
    store.set("wasd-lang", lang);
    applyLang();
  });

  /* ── typing effect ──────────────────────────────────── */

  const typed = $("#typed");
  let typingToken = 0;

  function startTyping() {
    if (!typed) return;
    const token = ++typingToken;
    const lines = PHRASES[lang];

    if (reduced) { typed.textContent = lines[0]; return; }

    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    (async () => {
      let i = 0;
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const line = lines[i % lines.length];
        for (let c = 1; c <= line.length; c++) {
          if (token !== typingToken) return;
          typed.textContent = line.slice(0, c);
          await wait(42);
        }
        await wait(1900);
        for (let c = line.length; c >= 0; c--) {
          if (token !== typingToken) return;
          typed.textContent = line.slice(0, c);
          await wait(18);
        }
        await wait(260);
        i++;
      }
    })();
  }

  /* ── nav ────────────────────────────────────────────── */

  const nav = $("#nav");
  const progress = $("#scrollProgress");
  const links = $$(".nav__links a");

  function onScroll() {
    const y = window.scrollY;
    nav?.classList.toggle("is-stuck", y > 24);
    if (progress) {
      const max = document.body.scrollHeight - window.innerHeight;
      progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const burger = $("#burger");
  const menu = $(".nav__links");
  burger?.addEventListener("click", () => {
    const open = menu.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
  });
  links.forEach((a) => a.addEventListener("click", () => {
    menu?.classList.remove("is-open");
    burger?.setAttribute("aria-expanded", "false");
  }));

  const sections = $$("main section[id]");
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${e.target.id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => spy.observe(s));
  }

  /* ── reveal, counters ───────────────────── */

  function countUp(el) {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";
    if (reduced) { el.textContent = target + suffix; return; }
    const dur = 1200;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        $$("[data-count]", e.target).forEach(countUp);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach((el) => io.observe(el));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("is-in"));
    $$("[data-count]").forEach(countUp);
  }

  /* ── WASD keycaps ───────────────────────────────────── */

  const keyEls = new Map($$(".hero__keys [data-key]").map((el) => [el.dataset.key, el]));
  const typingInField = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || typingInField(e)) return;
    keyEls.get(e.key.toLowerCase())?.classList.add("is-down");
  });
  window.addEventListener("keyup", (e) => {
    keyEls.get(e.key.toLowerCase())?.classList.remove("is-down");
  });
  keyEls.forEach((el) => {
    el.addEventListener("pointerdown", () => el.classList.add("is-down"));
    ["pointerup", "pointerleave"].forEach((ev) => el.addEventListener(ev, () => el.classList.remove("is-down")));
  });

  /* ── hero dot grid ─────────────────────────────────── */

  const canvas = $("#dotgrid");
  if (canvas && !reduced) {
    const ctx = canvas.getContext("2d");
    const GAP = 28;
    let w = 0, h = 0, dpr = 1, raf = 0, t = 0;
    const pointer = { x: -9999, y: -9999 };

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      const light = root.dataset.theme === "light";
      const base = light ? "11, 26, 51" : "238, 243, 251";
      const hot  = light ? "0, 120, 212" : "53, 193, 241";
      t += 0.012;
      ctx.clearRect(0, 0, w, h);

      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = GAP / 2; x < w; x += GAP) {
          const dx = x - pointer.x, dy = y - pointer.y;
          const near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 170);
          const wave = (Math.sin(x * 0.012 + y * 0.008 + t) + 1) * 0.5;
          const r = 0.9 + near * 2.2 + wave * 0.35;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fillStyle = near > 0.02
            ? `rgba(${hot}, ${0.25 + near * 0.7})`
            : `rgba(${base}, ${0.07 + wave * 0.07})`;
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(draw);
    }

    canvas.parentElement.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    }, { passive: true });
    canvas.parentElement.addEventListener("pointerleave", () => {
      pointer.x = pointer.y = -9999;
    });

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 160);
    });

    // Pause the loop while the hero is off-screen.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { if (!raf) raf = requestAnimationFrame(draw); }
        else { cancelAnimationFrame(raf); raf = 0; }
      }, { threshold: 0 }).observe(canvas);
    }

    resize();
    raf = requestAnimationFrame(draw);
  }

  /* ── boot ───────────────────────────────────────────── */

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  applyLang();
})();
