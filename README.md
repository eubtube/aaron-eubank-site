# eubankaaron.github.io

Personal site — geospatial and data engineering portfolio. Plain static HTML/CSS/JS,
no build toolchain, served by GitHub Pages.

## Layout

```
index.html          Home + About
resume.html         Skills, education, experience
portfolio.html      Generated project section (see below)
contact.html        Contact
404.html            Not-found page
build.py            Renders the portfolio from content/projects.json
content/
  projects.json     Portfolio source of truth
assets/
  css/site.css      All styles. Design tokens live at the top in :root.
  js/site.js        Nav, photo-treatment switch, lightbox, scroll-spy
  img/              Web-optimised images (committed)
  docs/             Resume + report PDFs
_source/img/        Full-resolution originals (gitignored, ~108 MB)
```

## Editing the portfolio

Everything about the 14 projects lives in `content/projects.json`. After editing it:

```bash
python build.py
```

That rewrites only the two marked blocks in `portfolio.html`
(`<!-- INDEX:START -->` and `<!-- PROJECTS:START -->`); the rest of the file stays
hand-editable. The script also warns about any image or PDF a project references
that isn't actually on disk.

To **reorder** projects, reorder the array. To **add** one, add an object — the
index, numbering and count update themselves.

`year_estimated: true` renders the year in amber with an "approx" marker, so
unconfirmed dates are visible rather than silently wrong. Set it to `false` once
a date is confirmed.

## Images

Source images are kept full-resolution in `_source/img/` and are **not** committed.
Web derivatives in `assets/img/` are what ship: a `<name>.jpg` at 2000 px for the
lightbox and a `<name>-thumb.jpg` at 900 px for the grid. Photography is capped at
2400 px.

If you add a new source image, regenerate derivatives with Pillow — resize to those
long-edge limits at JPEG quality ~80 and save progressive.

## Preview switches

The floating panel bottom-right is **preview only** — three open design decisions,
each mapped to a `data-*` attribute on `<html>` and remembered in `localStorage`:

| Control | Attribute | Values |
| --- | --- | --- |
| Bg | `data-bg` | `off` · `soft` · `vivid` |
| Photos | `data-media` | `minimal` · `scattered` |

Aurora intensity is `--aurora-op` / `--aurora-blur` / `--aurora-sat` / `--veil`.
Photography is hidden in minimal mode via `data-when="scattered"`; project maps
always show, since they're work product rather than decoration.

**To finalise**, once the two remaining choices are made:

1. Hard-code the winning values on `<html>` in all five pages.
2. Delete the `.labs` block from each page and the "preview switches" section of
   `site.js`.

## Type

Settled: **Newsreader** for headings, **IBM Plex Sans** for body — set directly
in `:root` as `--head` / `--body`, with `--head-weight`, `--head-track`,
`--head-line` and `--body-size` alongside. The Google Fonts request loads only
these two.

Three other pairings were trialled behind a `data-type` switch (Instrument Serif
+ Inter, Fraunces + Inter, Space Grotesk + Source Serif 4). That machinery is
gone; `git log` has it if it's ever worth revisiting.

## The aurora ground

The site is light. A fixed five-blob pastel mesh (`.aurora`) drifting on 34–47s
loops **is** the page background, with a white `.aurora-veil` over it to keep body
copy readable. It sits at `z-index: -2` / `-1`; `body`, `.section`, `.projects`
and `.project` are all transparent so the mesh runs the full height of the page.

Content that needs to stay legible sits on frosted glass — `var(--panel)` plus
`backdrop-filter: blur(20px) saturate(170%)`. That's the stat strip, skills grid,
education and contact cards, the project index, the facts list and the footer.

Animation is disabled under `prefers-reduced-motion`; the colours stay, they just
hold still.

### Contrast

Text colours are chosen to survive the most saturated part of the mesh (the
yellow, around `#ffe49a`), not just the pale areas:

| Token | Hex | Worst-case ratio |
| --- | --- | --- |
| `--ink` | `#16141f` | ~15:1 |
| `--ink-2` | `#443f55` | ~7.3:1 |
| `--ink-3` | `#5f5a73` | ~4.9:1 |
| `--accent` | `#4c3fd6` | ~6.2:1 |

If you push `--aurora-sat` higher or drop `--veil`, re-check `--ink-3` — it's the
one with the least headroom.

## Local preview

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Deploying

Pushes to `main` publish automatically via GitHub Pages (Settings → Pages → Deploy
from branch → `main` / root). `.nojekyll` is present so Jekyll doesn't process the
files or ignore anything beginning with an underscore.
