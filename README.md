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

## Photography treatment switch

The floating `photos: minimal | scattered` control bottom-right is **preview only**.
It toggles `data-media` on `<html>`; CSS hides anything marked
`data-when="scattered"` in minimal mode. Project maps always show — they're work
product, not decoration.

Once a treatment is chosen, delete the `.media-switch` block from all four pages
and the switch code from `site.js`, then hard-code `data-media` on `<html>`.

## Local preview

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Deploying

Pushes to `main` publish automatically via GitHub Pages (Settings → Pages → Deploy
from branch → `main` / root). `.nojekyll` is present so Jekyll doesn't process the
files or ignore anything beginning with an underscore.
