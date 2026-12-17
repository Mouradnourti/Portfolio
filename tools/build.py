"""Builds the portfolio pages: python tools/build.py

Writes index.html, projects.html and projects/<slug>.html from projects.py.
"""
import hashlib
from html import escape
from pathlib import Path

from PIL import Image

from projects import PROJECTS

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://mouradnourti.github.io/Portfolio/"
EMAIL = "mouradnourti13@gmail.com"
LINKEDIN = "https://www.linkedin.com/in/mourad-nourti-106b57246/"
GITHUB = "https://github.com/Mouradnourti"
INSTAGRAM = "https://www.instagram.com/morad_norti/"
X_URL = "https://x.com/mourad_nourti"

# The order of the list page: (slug, types, one line about it).
LIST = [
    ("markethub", "web ai", "A marketplace where many sellers share one cart and one checkout. My final-year project."),
    ("clinic-platform", "web", "Online booking for patients, and a private dashboard for the doctor and front desk."),
    ("rentflow", "web", "A car rental website, with the agency's own workspace behind it."),
    ("habit-tracker", "mobile", "Habits, exams and flashcards in a phone app that works without internet."),
    ("maida", "web", "Guests order from a QR code at the table, and the kitchen sees it at once."),
    ("cod-agents", "ai web", "A back office for cash-on-delivery shops, with assistants for research, ads and WhatsApp."),
    ("job-hunter-bot", "web", "Gathers internships and jobs from 20 sources and sends the best ones every morning."),
    ("opticloud", "web", "Patients, prescriptions, orders and workshop for an optical store."),
    ("rafiq", "ai web", "A support chat for online shops that answers in English, French and Darija."),
    ("adgenius", "ai web", "Writes ad scripts for small brands and turns them into video."),
    ("nettocar", "desktop", "Car-wash management with a live queue, stock and staff."),
    ("storemanager", "desktop", "Sales, stock, invoices and payroll for a shop."),
    ("mediatoolkit", "desktop", "Six everyday media tools in one Windows app."),
]
TYPES = {"web": "Web", "mobile": "Mobile", "desktop": "Desktop", "ai": "AI"}
# Part of each file's address, so a browser never pairs new pages with an old stylesheet.
VERSION = hashlib.sha256(b"".join((ROOT / f).read_bytes().replace(b"\r\n", b"\n") for f in
                                  ("assets/css/main.css", "assets/js/main.js", "assets/favicon.svg"))).hexdigest()[:8]
# A quiet colour behind each project, taken from its own screens.
TINTS = {
    "markethub": "#ebe6fb", "clinic-platform": "#dbe9f6", "rentflow": "#e4eadb", "habit-tracker": "#e2e5fb",
    "maida": "#faebd6", "cod-agents": "#e7e3fa", "job-hunter-bot": "#dfe8f8", "opticloud": "#dde8fb",
    "rafiq": "#efe9da", "adgenius": "#e5f0d8", "nettocar": "#f9e2df", "storemanager": "#f8e0e6", "mediatoolkit": "#e9e5f3",
}
BY_SLUG = {p["slug"]: p for p in PROJECTS}
assert {s for s, _, _ in LIST} == set(BY_SLUG), "every project must be in LIST"


def plain(text):
    """Sentences use commas here, not long dashes."""
    return text.replace(" — ", ", ")


def webp(name, width):
    """A light copy of a picture, made once and reused."""
    src = ROOT / "assets/img" / name
    out = ROOT / "assets/img/web" / f"{src.stem}-{width}.webp"
    if not out.exists():
        out.parent.mkdir(exist_ok=True)
        picture = Image.open(src).convert("RGB")
        picture.thumbnail((width, 4000), Image.LANCZOS)
        picture.save(out, "WEBP", quality=80, method=6)
    return f"assets/img/web/{out.name}"


def img(p, name, alt, sizes, widths=(480, 960, 1600), lazy=True):
    """The browser picks the smallest copy that is sharp enough. `sizes` is the width on the page."""
    w, h = Image.open(ROOT / "assets/img" / name).size
    usable = sorted({min(x, w) for x in widths})
    srcset = ", ".join(f"{p}{webp(name, x)} {x}w" for x in usable)
    load = 'loading="lazy" decoding="async"' if lazy else 'fetchpriority="high"'
    return (f'<img src="{p}{webp(name, usable[-1])}" srcset="{srcset}" sizes="{sizes}" '
            f'alt="{escape(alt)}" width="{w}" height="{h}" {load}>')


def ext(url, label, cls=""):
    return f'<a{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} href="{url}" target="_blank" rel="noopener">{label}</a>'


def page(rel, title, desc, body, p="", current="", extra="", cls=""):
    nav = [("projects", f"{p}projects.html", "Projects"), ("services", f"{p}index.html#services", "Services"),
           ("about", f"{p}index.html#about", "About"), ("contact", f"{p}index.html#contact", "Contact")]
    links = "".join(f'<a href="{h}"{" aria-current=" + chr(34) + "page" + chr(34) if k == current else ""}>{t}</a>' for k, h, t in nav)
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{escape(title)}</title>
  <meta name="description" content="{escape(desc)}">
  <meta name="author" content="Mourad Nourti">
  <meta name="theme-color" content="{"#0b3b2c" if cls == "home" else "#ffffff"}">
  <link rel="canonical" href="{SITE}{'' if rel == 'index.html' else rel}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="{escape(title)}">
  <meta property="og:description" content="{escape(desc)}">
  <meta property="og:image" content="{SITE}assets/img/mourad-nourti.jpg">
  <link rel="icon" href="{p}assets/favicon.svg?v={VERSION}" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="{p}assets/css/main.css?v={VERSION}">{extra}
</head>
<body{f' class="{cls}"' if cls else ""}>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
  <a class="name" href="{p}index.html">Mourad Nourti</a>
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav id="nav" aria-label="Main">{links}</nav>
</div></header>
<main id="main">
{body}
</main>
<footer class="foot wrap">
  <p>© <span data-year>2026</span> Mourad Nourti</p>
  <p class="foot__links">{ext(GITHUB, "GitHub")}{ext(LINKEDIN, "LinkedIn")}{ext(INSTAGRAM, "Instagram")}{ext(X_URL, "X")}</p>
</footer>
<script type="speculationrules">{{"prefetch":[{{"where":{{"href_matches":"/*"}},"eagerness":"moderate"}}]}}</script>
<script src="{p}assets/js/main.js?v={VERSION}" defer></script>
</body>
</html>
"""
    (ROOT / rel).write_text(html, encoding="utf-8", newline="\n")
    print("wrote", rel, len(html) // 1024, "KB")


def feature(slug, cover, sizes, cls=""):
    pr = BY_SLUG[slug]
    line = next(l for s, _, l in LIST if s == slug)
    return f"""      <a class="work {cls}" style="--c:{TINTS[slug]}" href="projects/{slug}.html">
        <span class="work__text"><strong>{pr["name"]}</strong><span>{line}</span></span>
        {img("", cover, "Screenshot of " + pr["name"], sizes)}
      </a>"""


def build_home():
    jsonld = f"""
  <script type="application/ld+json">
  {{"@context":"https://schema.org","@type":"Person","name":"Mourad Nourti","jobTitle":"Web and software developer","url":"{SITE}","email":"mailto:{EMAIL}","image":"{SITE}assets/img/mourad-nourti.jpg","sameAs":["{LINKEDIN}","{GITHUB}","{INSTAGRAM}","{X_URL}"]}}
  </script>"""
    services = [
        ("Web applications", "Tools for your stock, clients, orders or bookings, used from any browser and built around how you already work."),
        ("Business websites", "Fast pages that explain what you do and make it easy to call, write or book."),
        ("Online stores", "Product pages and a short order form that work well on a phone."),
        ("Desktop software", "Windows applications for stock, sales, invoices and staff, for teams that work on site."),
    ]
    faq = [
        ("How long does a project take?", "A simple website usually takes 2 to 4 weeks. A web application takes longer, depending on the number of modules. You get a timeline in the quote, before anything starts."),
        ("How much does it cost?", "Every project is different, so I quote after a short call. You receive a written quote and only commit once you agree with it."),
        ("Can you improve an existing website or application?", "Yes. I can redesign it, fix it, or add a new module."),
        ("Do you provide support after launch?", "Yes. I handle updates, maintenance and improvements after delivery."),
    ]
    half = "(max-width: 760px) 92vw, 540px"
    body = f"""<section class="hero">
  <div class="hero__text">
    <h1>I build websites and software for small businesses.</h1>
    <p class="big">I'm Mourad, a web and software developer. I turn spreadsheets, notebooks and phone calls into simple tools your team will actually use.</p>
    <p class="actions"><a class="btn" href="#contact">Contact me</a><a href="projects.html">See my projects</a></p>
  </div>
  {img("", "mourad-nourti.jpg", "Mourad Nourti", "(max-width: 760px) 100vw, 46vw", (480, 800, 1000), lazy=False)}
</section>

<section class="wrap block" id="work">
  <div class="block__head"><h2>Selected projects</h2><a href="projects.html">All {len(LIST)} projects</a></div>
  <div class="works">
{feature("markethub", "markethub-home.jpg", "(max-width: 760px) 92vw, 760px", "work--wide")}
{feature("clinic-platform", "clinic-platform-home.jpg", half)}
{feature("rentflow", "rentflow-home.jpg", half)}
  </div>
</section>

<section class="wrap block split" id="services">
  <h2>What I do</h2>
  <div>
    <dl class="offer">
{"".join(f"      <div><dt>{t}</dt><dd>{d}</dd></div>{chr(10)}" for t, d in services)}    </dl>
    <p class="note">We start with a free call. You then get a written quote with a timeline, previews you can try while I build, and support after launch.</p>
  </div>
</section>

<section class="wrap block split" id="about">
  <h2>About me</h2>
  <div class="prose">
    <p>I handle the whole project: understanding the need, designing the database, building the interface and testing it. I work alone, so the person you talk to is the person who writes the code.</p>
    <p>Most of my projects start from a real situation: an optical store with a huge catalogue, a car wash with a queue to manage, a shop that needs invoices.</p>
    <p>I mainly use Java with Spring Boot, Python with FastAPI, PHP, Angular, React and Flutter, with PostgreSQL or MySQL for the data. I also design logos and banners in Photoshop.</p>
  </div>
</section>

<section class="wrap block split" id="faq">
  <h2>Common questions</h2>
  <div class="faq">
{"".join(f"    <details><summary>{q}</summary><p>{a}</p></details>{chr(10)}" for q, a in faq)}  </div>
</section>

<section class="contact" id="contact">
  <div class="wrap split">
    <div>
      <h2>Tell me about your project</h2>
      <p>I usually reply within 24 hours.</p>
      <p class="mail"><a href="mailto:{EMAIL}">{EMAIL}</a><button type="button" data-copy="{EMAIL}">Copy</button></p>
    </div>
    <form id="contact-form" data-to="{EMAIL}">
      <div class="two">
        <label>Your name <input name="name" type="text" autocomplete="name" required></label>
        <label>Your email <input name="email" type="email" autocomplete="email" required></label>
      </div>
      <label>What do you need? <textarea name="message" rows="5" required></textarea></label>
      <button class="btn" type="submit">Write the email</button>
      <p class="status" role="status">This opens your email app with the message ready to send.</p>
    </form>
  </div>
</section>"""
    page("index.html", "Mourad Nourti, web and software developer",
         "I build websites, web applications, online stores and management software for small businesses.", body, extra=jsonld, cls="home")


def build_list():
    rows = ""
    for slug, types, line in LIST:
        pr = BY_SLUG[slug]
        label = ", ".join(TYPES[t] for t in types.split())
        rows += f"""    <li data-types="{types}">
      <a href="projects/{slug}.html">
        <span class="thumb" style="--c:{TINTS[slug]}">{img("", pr["cover"], "", "200px", (240, 480))}</span>
        <span class="row__text"><strong>{pr["name"]}</strong><span>{line}</span></span>
        <span class="row__tech">{pr["tech"].replace(" · ", ", ")}</span>
        <span class="row__type">{label}</span>
      </a>
    </li>
"""
    count = {t: sum(t in types.split() for _, types, _ in LIST) for t in TYPES}
    filters = f'<button type="button" data-filter="all" aria-pressed="true">All <span>{len(LIST)}</span></button>' + "".join(
        f'<button type="button" data-filter="{t}" aria-pressed="false">{n} <span>{count[t]}</span></button>' for t, n in TYPES.items())
    body = f"""<section class="band"><div class="wrap">
  <h1>Projects</h1>
  <p class="big">Each one has its own page with screenshots, how it was built and the source code.</p>
  <div class="filters" role="group" aria-label="Filter by type">{filters}</div>
</div></section>
<section class="wrap">
  <ul class="rows">
{rows}  </ul>
  <p class="sr" role="status" id="filter-status"></p>
</section>"""
    page("projects.html", "Projects | Mourad Nourti",
         f"{len(LIST)} projects by Mourad Nourti: web applications, mobile and desktop software.", body, current="projects")


def build_case(i, slug):
    pr = BY_SLUG[slug]
    p = "../"
    nxt = BY_SLUG[LIST[(i + 1) % len(LIST)][0]]
    actions = []
    if pr.get("demo"):
        actions.append(ext(pr["demo"], "Open the live demo", "btn"))
    if pr.get("repo"):
        actions.append(ext(pr["repo"], "Source code on GitHub", "" if actions else "btn"))
    if pr.get("video"):
        vsrc, poster, vcap = pr["video"]
        media = f"""<figure class="media" id="demo">
    <video controls muted playsinline preload="none" poster="{p}{webp(poster, 1280)}" aria-label="Demo of {pr["name"]}">
      <source src="{p}assets/video/{vsrc}" type="video/mp4">
      <a href="{p}assets/video/{vsrc}">Download the video</a>
    </video>
    <figcaption>{plain(vcap)}</figcaption>
  </figure>"""
    else:
        media = f'<figure class="media">{img(p, pr["cover"], pr["name"] + ", main screen", "(max-width: 1200px) 92vw, 1160px", lazy=False)}</figure>'
    facts = "".join(f"<div><dt>{k}</dt><dd>{v.replace(' · ', ', ')}</dd></div>" for k, v in pr["meta"] if k != "Stack")
    facts += f"<div><dt>Built with</dt><dd>{', '.join(pr['stack'])}</dd></div>"
    feats = "".join(f"      <div><dt>{t}</dt><dd>{plain(d)}</dd></div>\n" for t, d in pr["features"] + pr.get("ai_features", []))
    logins = ""
    if pr.get("logins"):
        logins = """
<section class="wrap block split" id="try">
  <h2>Try it yourself</h2>
  <div>
    <p>Sign in to the live demo with one of these test accounts.</p>
    <dl class="plain">
""" + "".join(f'      <div><dt>{r}</dt><dd><code>{e}</code> <button type="button" data-copy="{e}">Copy</button><br><code>{w}</code> <button type="button" data-copy="{w}">Copy</button></dd></div>\n'
              for r, e, w in pr["logins"]) + "    </dl>\n  </div>\n</section>\n"
    shots = "".join(f"""    <figure>
      <button type="button" data-zoom="{p}{webp(src, min(1600, Image.open(ROOT / "assets/img" / src).width))}" aria-label="Enlarge: {escape(title.replace('&amp;', '&'))}">{img(p, src, pr["name"] + ": " + title.replace("&amp;", "&"), "(max-width: 640px) 92vw, 560px")}</button>
      <figcaption><strong>{title}.</strong> {plain(cap)}</figcaption>
    </figure>
""" for src, title, cap, _ in pr["gallery"] if pr.get("video") or src != pr["cover"])
    body = f"""<section class="band band--case" style="--c:{TINTS[slug]}"><div class="wrap">
  <p class="back"><a href="{p}projects.html">All projects</a></p>
  <h1>{pr["name"]}</h1>
  <p class="big">{plain(pr["summary"])}</p>
  <p class="actions">{"".join(actions)}</p>
</div></section>
<div class="wrap">{media}</div>

<section class="wrap block split">
  <dl class="facts">{facts}</dl>
  <div class="prose">
    <h2>The problem</h2>
    <p>{plain(pr["brief"])}</p>
    <h2>What I built</h2>
    <p>{plain(pr["built"])}</p>
    <h2>How it's built</h2>
    <p>{plain(pr["approach"])}</p>
  </div>
</section>

<section class="wrap block split">
  <h2>Main features</h2>
  <dl class="plain">
{feats}  </dl>
</section>
{logins}
<section class="wrap block">
  <h2>Screens</h2>
  <div class="shots">
{shots}  </div>
</section>

<section class="wrap next">
  <a href="{nxt["slug"]}.html"><span>Next project</span><strong>{nxt["name"]}</strong></a>
  <a href="{p}index.html#contact"><span>Need something similar?</span><strong>Contact me</strong></a>
</section>"""
    page(f"projects/{slug}.html", f"{pr['name']} | Mourad Nourti", next(l for s, _, l in LIST if s == slug), body, p=p, current="projects")


if __name__ == "__main__":
    build_home()
    build_list()
    for n, (s, _, _) in enumerate(LIST):
        build_case(n, s)
