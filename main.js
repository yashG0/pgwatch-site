"use strict";
const root = document.documentElement;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const store = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* storage unavailable */
    }
  },
};

/* Theme: System -> Light -> Dark. data-scheme always holds the resolved scheme. */
const modes = ["system", "light", "dark"];
const icons = { system: "monitor", light: "sun", dark: "moon" };
const dark = matchMedia("(prefers-color-scheme: dark)");
let mode = modes.includes(store.get("pgwatch-theme"))
  ? store.get("pgwatch-theme")
  : "system";

let activeLightboxSource = null;

function resolveShotSrc(el) {
  if (!el) return "";
  return root.dataset.scheme === "dark"
    ? el.dataset.dark || el.dataset.light || ""
    : el.dataset.light || el.dataset.dark || "";
}

function applyTheme() {
  root.dataset.scheme =
    mode === "system" ? (dark.matches ? "dark" : "light") : mode;
  $$("[data-theme-toggle]").forEach((b) => {
    b.setAttribute(
      "aria-label",
      `Theme: ${mode[0].toUpperCase() + mode.slice(1)}. Activate to change.`,
    );
    b.title = `Theme: ${mode}`;
    $(".theme-toggle-icon", b).innerHTML =
      `<svg class="icon" aria-hidden="true"><use href="#icon-${icons[mode]}"></use></svg>`;
  });
  /* Sync open lightbox screenshot with active theme */
  const lbImg = $("#lightbox-image");
  if (activeLightboxSource && lbImg && $("#lightbox")?.open) {
    const next = resolveShotSrc(activeLightboxSource);
    if (next && lbImg.getAttribute("src") !== next) lbImg.src = next;
  }
}

applyTheme();
$$("[data-theme-toggle]").forEach((b) =>
  b.addEventListener("click", () => {
    mode = modes[(modes.indexOf(mode) + 1) % modes.length];
    store.set("pgwatch-theme", mode);
    applyTheme();
  }),
);
dark.addEventListener?.("change", () => mode === "system" && applyTheme());

/* Product demonstration video (click-to-play, keyboard accessible, no autoplay) */
const demoVideo = $("#demo-video");
const demoPlayBtn = $("#demo-play");
if (demoVideo && demoPlayBtn) {
  const startPlayback = () => {
    demoPlayBtn.hidden = true;
    demoVideo.controls = true;
    demoVideo.play().catch(() => {
      demoPlayBtn.hidden = false;
      demoVideo.controls = false;
    });
    demoVideo.focus();
  };
  demoPlayBtn.addEventListener("click", startPlayback);
  demoVideo.addEventListener("ended", () => {
    demoVideo.controls = false;
    demoPlayBtn.hidden = false;
  });
}

/* Native screenshot lightbox dialog */
const lightbox = $("#lightbox");
const lbImg = $("#lightbox-image");
const lbTitle = $("#lightbox-title");
const lbClose = $("#lightbox-close");
if (lightbox && lbImg && lbTitle && lbClose) {
  $$("[data-lightbox]").forEach((btn) =>
    btn.addEventListener("click", () => {
      activeLightboxSource = btn;
      lbImg.src = resolveShotSrc(btn);
      lbImg.alt = btn.dataset.alt || btn.dataset.title || "PgWatch screenshot";
      lbTitle.textContent = btn.dataset.title || "Screenshot";
      if (typeof lightbox.showModal === "function") {
        lightbox.showModal();
      }
    }),
  );
  lbClose.addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener("close", () => {
    activeLightboxSource?.focus();
    activeLightboxSource = null;
  });
}

/* Mobile menu */
const menuBtn = $(".menu-toggle"),
  links = $(".nav-links");
function setMenu(open) {
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute(
    "aria-label",
    open ? "Close navigation" : "Open navigation",
  );
  links.classList.toggle("is-open", open);
  document.body.classList.toggle("menu-open", open);
}
if (menuBtn && links) {
  menuBtn.addEventListener("click", () =>
    setMenu(menuBtn.getAttribute("aria-expanded") !== "true"),
  );
  $$("a", links).forEach((a) =>
    a.addEventListener("click", () => setMenu(false)),
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && links.classList.contains("is-open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });
}

/* Scroll-spy for top navbar in-page links (deterministic, zero flicker) */
const navAnchors = $$('.nav-links > a[href^="#"]');
if (navAnchors.length) {
  const navSections = navAnchors
    .map((a) => ({ a, el: $(a.getAttribute("href")) }))
    .filter((item) => item.el)
    .sort((x, y) => x.el.offsetTop - y.el.offsetTop);

  const setActiveNav = (targetAnchor) => {
    navAnchors.forEach((a) => {
      if (a === targetAnchor) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  };

  let navTick = false;
  const syncNavActive = () => {
    navTick = false;
    const y = window.scrollY;
    const doc = document.documentElement;
    if (y < 160) {
      setActiveNav(null);
      return;
    }
    if (window.innerHeight + y >= doc.scrollHeight - 40) {
      setActiveNav(navSections[navSections.length - 1]?.a || null);
      return;
    }
    let current = null;
    for (const item of navSections) {
      if (item.el.getBoundingClientRect().top <= 120) {
        current = item.a;
      }
    }
    setActiveNav(current);
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!navTick) {
        navTick = true;
        requestAnimationFrame(syncNavActive);
      }
    },
    { passive: true },
  );
  window.addEventListener("hashchange", () => requestAnimationFrame(syncNavActive));
  syncNavActive();
}

/* Scroll-spy for docs topic chips */
const topicAnchors = $$('.topic-nav a[href^="#"]');
if (topicAnchors.length && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        topicAnchors.forEach((a) =>
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id),
        );
      }),
    { rootMargin: "-15% 0px -70% 0px" },
  );
  topicAnchors.forEach((a) => {
    const s = $(a.getAttribute("href"));
    if (s) io.observe(s);
  });
}

/* Download method tabs (#install: Flatpak / AppImage / Source) */
const dlTabs = $$(".dl-tab");
function pickDl(tab, focus) {
  dlTabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    const panel = $(`#${t.getAttribute("aria-controls")}`);
    if (panel) panel.hidden = !on;
  });
  if (focus) tab.focus();
}
dlTabs.forEach((t, i) => {
  t.addEventListener("click", () => pickDl(t));
  t.addEventListener("keydown", (e) => {
    const k = {
      ArrowRight: i + 1,
      ArrowLeft: i - 1,
      Home: 0,
      End: dlTabs.length - 1,
    }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    pickDl(dlTabs[(k + dlTabs.length) % dlTabs.length], true);
  });
});

/* Distro dependency tabs (#install) */
const depTabs = $$(".deps-tab");
function pickDep(tab, focus) {
  depTabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    const panel = $(`#${t.getAttribute("aria-controls")}`);
    if (panel) panel.hidden = !on;
  });
  if (focus) tab.focus();
}
depTabs.forEach((t, i) => {
  t.addEventListener("click", () => pickDep(t));
  t.addEventListener("keydown", (e) => {
    const k = {
      ArrowRight: i + 1,
      ArrowLeft: i - 1,
      Home: 0,
      End: depTabs.length - 1,
    }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    pickDep(depTabs[(k + depTabs.length) % depTabs.length], true);
  });
});

/* Copy + toast */
const toast = $("#toast");
let tt;
function say(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("is-visible");
  clearTimeout(tt);
  tt = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}
$$("[data-copy], [data-copy-target]").forEach((b) =>
  b.addEventListener("click", async () => {
    let text = b.dataset.copy;
    if (!text && b.dataset.copyTarget) {
      const target = $(b.dataset.copyTarget);
      text = target ? target.textContent.trim() : "";
    }
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      const original = b.textContent;
      b.textContent = "Copied";
      say(b.dataset.copyLabel || "Copied to clipboard");
      setTimeout(() => {
        b.textContent = original;
      }, 1800);
    } catch {
      say("Clipboard unavailable. Select and copy manually.");
    }
  }),
);

/* Share / send to desktop */
$$("[data-share]").forEach((b) =>
  b.addEventListener("click", async () => {
    const data = { title: document.title, url: location.origin + "/" };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
    } catch (e) {
      if (e.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(data.url);
      say("Link copied");
    } catch {
      say(data.url);
    }
  }),
);

/* Close mobile menu on outside tap */
document.addEventListener("click", (e) => {
  if (
    links?.classList.contains("is-open") &&
    !links.contains(e.target) &&
    !menuBtn.contains(e.target)
  )
    setMenu(false);
});

const y = $("#year");
if (y) y.textContent = new Date().getFullYear();
