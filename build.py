#!/usr/bin/env python3
"""
Render the portfolio section of portfolio.html from content/projects.json.

    python build.py

Only the blocks between the INDEX/PROJECTS markers are touched, so the rest of
portfolio.html stays hand-editable. Reordering projects is a reorder of the
JSON array; adding one is a new object in it.
"""
from __future__ import annotations

import json
import pathlib
import re
import sys
from html import escape as esc

ROOT = pathlib.Path(__file__).resolve().parent
DATA = ROOT / "content" / "projects.json"
PAGE = ROOT / "portfolio.html"
IMG = ROOT / "assets" / "img"

warnings: list[str] = []


def block(page: str, name: str, body: str) -> str:
    """Replace the content between <!-- NAME:START --> and <!-- NAME:END -->."""
    pat = re.compile(
        rf"(<!--\s*{name}:START\s*-->)(.*?)(<!--\s*{name}:END\s*-->)",
        re.S,
    )
    if not pat.search(page):
        sys.exit(f"error: {name} markers not found in {PAGE.name}")
    return pat.sub(lambda m: f"{m.group(1)}\n{body}\n    {m.group(3)}", page)


def meta_line(p: dict) -> str:
    bits = [f'<span class="org">{esc(p["org"])}</span>']
    if p.get("subtitle"):
        bits.append(f'<span class="sep">/</span><span>{esc(p["subtitle"])}</span>')
    year_cls = "est" if p.get("year_estimated") else ""
    year = f'<span class="{year_cls}">{esc(p["year"])}</span>' if year_cls else f'<span>{esc(p["year"])}</span>'
    bits.append(f'<span class="sep">/</span>{year}')
    if p.get("year_estimated"):
        bits.append(
            '<span class="sep">/</span>'
            '<abbr class="est" title="Year inferred from context — confirm and set '
            'year_estimated to false in content/projects.json">approx</abbr>'
        )
    return '<p class="project-meta">' + "".join(bits) + "</p>"


def shots_html(p: dict) -> str:
    shots = p.get("shots") or []
    if not shots:
        return ""
    figs = []
    for s in shots:
        thumb = f"assets/img/{s['src']}-thumb.jpg"
        full = f"assets/img/{s['src']}.jpg"
        for rel in (thumb, full):
            if not (ROOT / rel).exists():
                warnings.append(f"missing image: {rel}  (project {p['id']})")
        figs.append(
            '        <figure class="shot">\n'
            f'          <img src="{thumb}" data-full="{full}" alt="{esc(s["alt"])}"\n'
            '               loading="lazy" decoding="async" width="900" height="675">\n'
            f'          <figcaption>{esc(s["caption"])}</figcaption>\n'
            "        </figure>"
        )
    cls = "shots shots--2" if len(shots) > 1 else "shots"
    return f'      <div class="{cls}">\n' + "\n".join(figs) + "\n      </div>\n"


def links_html(p: dict) -> str:
    links = p.get("links") or []
    if not links:
        return ""
    out = []
    for l in links:
        href = l["href"]
        external = href.startswith("http")
        if not external and not (ROOT / href).exists():
            warnings.append(f"missing file: {href}  (project {p['id']})")
        attrs = ' target="_blank" rel="noopener"' if external else ""
        cls = "btn btn--primary" if l.get("primary") else "btn"
        arrow = "&#8599;" if external else "&#8595;"
        out.append(
            f'        <a class="{cls}" href="{esc(href)}"{attrs}>'
            f'{esc(l["label"])} <span class="arr" aria-hidden="true">{arrow}</span></a>'
        )
    return '        <div class="project-links">\n' + "\n".join(out) + "\n        </div>\n"


def project_html(p: dict, n: int) -> str:
    tags = "".join(f'<li class="tag">{esc(t)}</li>' for t in p.get("tags", []))
    paras = "\n".join(f"          <p>{esc(t)}</p>" for t in p.get("body", []))
    collab = (
        f'        <p class="project-collab">With {esc(p["collaborators"])}</p>\n'
        if p.get("collaborators")
        else ""
    )
    shots = shots_html(p)
    grid_cls = "project-grid" if shots else "project-grid project-grid--nomedia"
    return f"""    <article class="project" id="{esc(p['id'])}">
      <div class="wrap">
       <div class="{grid_cls}">
        <div class="project-n" aria-hidden="true">{n:02d}</div>
        <div class="project-main">
        {meta_line(p)}
         <h3>{esc(p['title'])}</h3>
         <div class="project-body">
{paras}
         </div>
         <ul class="tags">{tags}</ul>
{links_html(p)}{collab}        </div>
{shots}       </div>
      </div>
    </article>"""


def main() -> None:
    data = json.loads(DATA.read_text(encoding="utf-8"))
    projects = data["projects"]

    ids = [p["id"] for p in projects]
    dupes = {i for i in ids if ids.count(i) > 1}
    if dupes:
        sys.exit(f"error: duplicate project ids: {', '.join(sorted(dupes))}")

    index = "\n".join(
        f'        <li><a href="#{esc(p["id"])}">'
        f'<span class="n">{n:02d}</span><span>{esc(p["title"])}</span></a></li>'
        for n, p in enumerate(projects, 1)
    )
    body = "\n".join(project_html(p, n) for n, p in enumerate(projects, 1))

    page = PAGE.read_text(encoding="utf-8")
    page = block(page, "INDEX", f'      <ol>\n{index}\n      </ol>')
    page = block(page, "PROJECTS", body)
    page = re.sub(
        r'(<span id="project-count">)\d*(</span>)',
        rf"\g<1>{len(projects)}\g<2>",
        page,
    )
    PAGE.write_text(page, encoding="utf-8")

    print(f"built {PAGE.name} — {len(projects)} projects")
    for w in dict.fromkeys(warnings):
        print(f"  warn: {w}")
    if not warnings:
        print("  all referenced images and documents present")


if __name__ == "__main__":
    main()
