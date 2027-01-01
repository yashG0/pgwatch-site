# PgWatch website

The project site for [PgWatch](https://github.com/yashG0/pgwatch), a native PostgreSQL workspace for Linux.

It is a static site: plain HTML, CSS and a little JavaScript. There is no build step, framework or package manager. The design is inspired by GNOME's libadwaita (header bar, boxed lists, pill buttons, GNOME accent colours). It is a web implementation, not GTK running in the browser.

## Features

- **Light, dark and system themes.** The theme button cycles System, Light and Dark, and the choice is saved in the browser.
- **GNOME accent colours.** The palette button offers the nine GNOME accents. The default is blue.
- **Theme-aware screenshots.** The hero shows the light or dark screenshot to match the active theme.
- **Responsive layout** from phones to wide desktops, with a collapsing mobile menu.
- **Accessible by default:** skip link, keyboard-navigable tabs, visible focus rings, and reduced-motion support.
- **Documentation pages** for keyboard shortcuts and troubleshooting.

## Structure

```text
.
├── index.html            Landing page
├── styles.css            Design tokens and components (shared)
├── main.js               Theme, accent picker, gallery, scroll-spy, copy button
├── assets/
│   ├── logo/logo.svg     App icon and favicon
│   └── ss/               Screenshots: 01 connect, 02 editor (dark), 03 editor (light)
└── docs/
    ├── docs.css          Documentation styles
    ├── shortcuts.html
    └── troubleshooting.html
```

## Run locally

From this folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Customising

**Default accent colour.** Change `--accent-bg` in the `:root` block of `styles.css`. For GNOME purple, use `#9141ac`. Visitors can still pick their own accent.

**Release version.** Update the `v1.3.1` chip in the hero of `index.html` when you ship a new release.

**Screenshots.** Replace the files in `assets/ss/` and update the tab `data-dark` / `data-light` attributes in `index.html`. Recommended naming for all five workflow tabs:

- `assets/ss/editor-dark.png` / `assets/ss/editor-light.png` (or `editor.png`)
- `assets/ss/explain-dark.png` / `assets/ss/explain-light.png` (or `explain.png`)
- `assets/ss/sessions-dark.png` / `assets/ss/sessions-light.png` (or `sessions.png`)
- `assets/ss/performance-dark.png` / `assets/ss/performance-light.png` (or `performance.png`)
- `assets/ss/connect-dark.png` / `assets/ss/connect-light.png` (or `connect.png`)

The showcase container keeps a fixed `1920 / 1048` aspect ratio to avoid layout shifts across tabs.

**Optional hero demo clip.** Record a silent 10–15 s workflow clip (run query → open EXPLAIN plan → expand node → view Sessions & Locks), save it as `assets/demo/pgwatch-demo.webm` and `assets/demo/pgwatch-demo.mp4`, and uncomment the `<video>` block inside `<figure class="window hero-media">` in `index.html`. Visitors with `prefers-reduced-motion: reduce` automatically stay on the static screenshot fallback.

**Colours and spacing.** Everything is driven by CSS custom properties at the top of `styles.css`. There are no hard-coded colours in the components apart from the terminal block.

## Deploying

The site works on any static host. For GitHub Pages, publish this folder with a GitHub Actions workflow (**Settings → Pages → Source → GitHub Actions**). All links are relative, so it works both at a domain root and under `/pgwatch/`.

## Credits and licences

- Icons are inline SVGs in the Lucide style (ISC licence).
- The site uses system fonts only (Adwaita Sans, Cantarell, Inter or the system UI font). No font files or third-party scripts are loaded.
- PgWatch is licensed under GPL-3.0-or-later. See the [main repository](https://github.com/yashG0/pgwatch).
