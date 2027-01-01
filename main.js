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
  const activeGalleryTab = $('.toggle[aria-selected="true"]');
  if (activeGalleryTab) syncGalleryImage(activeGalleryTab);
}

/* Screenshot toggle group (theme-aware light/dark swap) */
const tabs = $$(".toggle");
const img = $("#gallery-image");
function resolveTabImage(tab) {
  const isDark = root.dataset.scheme === "dark";
  if (isDark) return tab.dataset.dark || tab.dataset.light || tab.dataset.image;
  return tab.dataset.light || tab.dataset.dark || tab.dataset.image;
}
function syncGalleryImage(tab) {
  if (!img || !tab) return;
  const nextSrc = resolveTabImage(tab);
  if (nextSrc && img.getAttribute("src") !== nextSrc) {
    img.src = nextSrc;
  }
}
function pick(tab, focus) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
  });
  syncGalleryImage(tab);
  img.alt = tab.dataset.alt;
  $("#gallery-title").textContent = tab.dataset.title;
  $("#gallery-desc").textContent = tab.dataset.desc;
  $("#gallery-frame").classList.toggle("is-transparent", !!tab.dataset.flat);
  if (focus) tab.focus();
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => pick(t));
  t.addEventListener("keydown", (e) => {
    const k = {
      ArrowRight: i + 1,
      ArrowLeft: i - 1,
      Home: 0,
      End: tabs.length - 1,
    }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    pick(tabs[(k + tabs.length) % tabs.length], true);
  });
});

/* Optional silent looping hero demo clip with reduced-motion guard */
const demoVideo = $("[data-demo-video]");
if (demoVideo) {
  const heroMedia = demoVideo.closest(".hero-media");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const syncDemoVideo = () => {
    if (reducedMotion.matches) {
      demoVideo.pause();
      heroMedia?.classList.remove("has-video");
    } else {
      heroMedia?.classList.add("has-video");
      demoVideo.play().catch(() => {
        heroMedia?.classList.remove("has-video");
      });
    }
  };
  syncDemoVideo();
  reducedMotion.addEventListener?.("change", syncDemoVideo);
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

/* Scroll-spy for in-page nav and docs topic chips */
function observeNavLinks(anchors, activeFn) {
  if (!anchors.length || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        anchors.forEach((a) => activeFn(a, a.getAttribute("href") === "#" + en.target.id));
      }),
    { rootMargin: "-40% 0px -55% 0px" },
  );
  anchors.forEach((a) => {
    const s = $(a.getAttribute("href"));
    if (s) io.observe(s);
  });
}
observeNavLinks($$('.nav-links > a[href^="#"]'), (a, on) =>
  a.toggleAttribute("aria-current", on),
);
observeNavLinks($$('.topic-nav a[href^="#"]'), (a, on) =>
  a.classList.toggle("is-active", on),
);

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
