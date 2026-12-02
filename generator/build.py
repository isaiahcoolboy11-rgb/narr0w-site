#!/usr/bin/env python3
"""NARR0W site v5 generator (home in home_v5.py, inner pages v3 styling). Run from /workspace/narr0w-site-v2:  python3 ../narr0w-site-v2-build/build.py

Copy lives in the constants below so it is easy to swap (for example lines from Keryx).
Write apostrophes as ' and quotes as plain characters; typo() makes them curly.
No em dashes anywhere. The brand is always NARR0W (caps, zero).
"""
import re, html
from pathlib import Path

# ---------------- links ----------------
APP = "https://apps.apple.com/app/id6761238293"
# Only set a URL once it is verified. Leave empty to omit that link (no dead links).
YOUTUBE_URL = ""
INSTAGRAM_URL = ""

# ---------------- copy (swap here) ----------------
# Alternates (kept, not used on the hero):
# HERO_LEAD = "Find"  # the headline once read "Find NARR0W."
# HERO_LINE = "A week free. Borrow the book that is changing 2+ billion lives."
# HERO_LINE = "The road is narrow. The story is not."
# HERO_LINE = "Because narrow is the gate."
# OFFER_LINE = "A week free."  # rejected: do not put promo subtext under the wordmark
# MANIFESTO_1 = "not a bible app."
# MANIFESTO_2 = "a sanctuary for a bombarded generation."
# The hero is the painting, the wordmark, and the App Store button. A line must earn its place.
# HERO_LINE left empty on purpose. The painting is the line. The Matthew 7:14 verse stays once, in the footer.
HERO_LINE = ""
HERO_EMPHASIS = ""
OFFER_LINE = ""
# "road" is the painting from commit 882d0ce (source: painting-candidates/road-03.jpg).
# "road-alt" is road-01.jpg, a closer figure, the least AI-looking of the unused candidates.
HERO_PAINTING = "road3"
HERO_PAINTING_ALT = "A lone robed figure, seen from behind, walking a narrow winding road toward a pale moon, with a few shadowed figures following far behind."
MANIFESTO_1 = "Every life in Scripture is a thread, and every thread runs scarlet."
MANIFESTO_2 = "NARR0W lets you follow it, chapter by chapter, all the way to Jesus."
APP_LINE = "The Bible, made quiet."
CIRCLE_TITLE = "Circle of Five."
CIRCLE_LINE = "A private group of up to five people."
FOUNDER_QUOTE = "I invested three years in Bible college, and I have finally narrowed down the purest formula for a Bible app."
FOUNDER_NAME = "Isaiah Howard"
FOUNDER_ROLE = "Founder"
FOUNDER_LINK = "Read more"
FINAL_LINE = ""  # no subtext in the closing CTA; the button is enough
VERSE_LINE = "Because narrow is the gate. Matthew 7:14"   # shown once, small, in the footer
WRITE_TO = "support@narr0wapp.com"      # where the "Write to us" letter is addressed (opens the visitor's mail app)
INTRO_ENABLED = False                    # the short gate animation on the home page
APPLE_PATH = "M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"

def typo(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"(\w)'(\w)", "\\1&rsquo;\\2", s)
    s = s.replace("'", "&rsquo;")
    return s

def lead_emph(text, emph):
    t = typo(text)
    if emph and emph in text:
        return t.replace(typo(emph), "<em>" + typo(emph) + "</em>", 1)
    return t

# ---------------- small wordmarks ----------------
def write_small_wordmarks():
    """Header/footer sizes are too small for the hero wordmark's thin cross, which then reads as a letter O.
    The small copy keeps the same letters with a thicker cross so the zero stays a zero."""
    thick = 160.0
    cx, cy = 5321.44 + 48.67 / 2, 808.99 + 48.67 / 2
    v = f'<rect class="cross-v" x="{cx - thick/2:.2f}" y="457.51" width="{thick:.2f}" height="1029.41"/>'
    h = f'<rect class="cross-h" x="5164.99" y="{cy - thick/2:.2f}" width="361.57" height="{thick:.2f}"/>'
    pat = re.compile(r'<rect class="cross-v"[^/]*/>\s*<rect class="cross-h"[^/]*/>', re.S)
    txt = Path("assets/img/wordmark.svg").read_text()
    out, n = pat.subn(v + "\n    " + h, txt, count=1)
    if n != 1:
        raise SystemExit("could not thicken cross")
    Path("assets/img/wordmark-sm.svg").write_text(out)
write_small_wordmarks()

def write_ink_and_seal():
    """Stationery pieces for /write/: a flat dark-ink wordmark, and a gold seal carrying the zero-with-cross."""
    sm = Path("assets/img/wordmark-sm.svg").read_text()
    ink = sm.replace("url(#silver)", "#2b2118")
    ink = re.sub(r"<defs>.*?</defs>", "", ink, flags=re.S)
    Path("assets/img/wordmark-ink.svg").write_text(ink)
    mark = Path("assets/img/mark.svg").read_text()
    zero = re.search(r'<g transform="translate\(65.36 1747.71\) scale\(1 -1\)"[^>]*>\s*(<path d="[^"]+"/>)', mark).group(1)
    thick = 120.0
    cx, cy = 5321.44 + 48.67 / 2, 808.99 + 48.67 / 2
    cross = (f'<rect x="{cx - thick/2:.2f}" y="457.51" width="{thick:.2f}" height="1029.41"/>'
             f'<rect x="5164.99" y="{cy - thick/2:.2f}" width="361.57" height="{thick:.2f}"/>')
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true">
<defs><radialGradient id="g" cx="35%" cy="28%" r="85%"><stop offset="0" stop-color="#ecd49b"/><stop offset=".55" stop-color="#cfae6c"/><stop offset="1" stop-color="#9c7d42"/></radialGradient></defs>
<circle cx="50" cy="50" r="48" fill="url(#g)"/>
<circle cx="50" cy="50" r="42" fill="none" stroke="#6b5128" stroke-opacity=".35" stroke-width="1"/>
<svg x="33" y="22" width="34" height="56" viewBox="4872.95 5.56 945.64 1884.30">
<g fill="#fff3d2" fill-opacity=".55" transform="translate(-14 -22)"><g transform="translate(65.36 1747.71) scale(1 -1)">{zero}</g><g>{cross}</g></g>
<g fill="#5e4520" fill-opacity=".85"><g transform="translate(65.36 1747.71) scale(1 -1)">{zero}</g><g>{cross}</g></g>
</svg>
</svg>"""
    Path("assets/img/seal.svg").write_text(svg)
write_ink_and_seal()

def logo():
    return '<a class="logo" href="/" aria-label="NARR0W home"><img src="/assets/img/wordmark-sm.svg" width="7480" height="1895" alt="NARR0W"></a>'

# The official Apple "Download on the App Store" badge (white artwork from developer.apple.com, colors inverted per Apple's white badge).
# Gated: the badge still links to the App Store, but wears a veil: "Releasing early December".
BTN = f"""<a class="badge gated" href="{APP}" aria-label="NARR0W on the App Store. Releasing early December."><img src="/assets/img/app-store-white.svg" width="120" height="40" alt=""><span class="veil" aria-hidden="true"><em>Releasing early December</em></span></a>"""

def head(title, desc, url, body_extra="", extra="", css="v3", gate=False):
    gate_css = '<link rel="stylesheet" href="/assets/css/gate.css">' if gate else ""
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0f0c09">
<link rel="canonical" href="https://narr0wapp.com{url}">
<meta property="og:site_name" content="NARR0W">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://narr0wapp.com{url}">
<meta property="og:image" content="https://narr0wapp.com/assets/img/og.jpg?v=9">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="https://narr0wapp.com/assets/img/og.jpg?v=9">
<link rel="preload" href="/assets/fonts/cormorant.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/cormorant-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="/assets/img/mark.svg" type="image/svg+xml">
<link rel="icon" href="/assets/img/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
{extra}<link rel="stylesheet" href="/assets/css/{css}.css">
{gate_css}<link rel="stylesheet" href="/assets/css/site8.css">
<script src="/assets/js/site8.js" defer></script>
<script>document.documentElement.classList.add("js")</script>
</head>
"""

def social_links():
    out = []
    for label, href in (("YouTube", YOUTUBE_URL), ("Instagram", INSTAGRAM_URL)):
        if href and href.startswith("http"):
            out.append(f'<a href="{href}">{label}</a>')
    return out

def footer():
    more = ['<a href="/drop/">The Drop</a>', '<a href="/shop/">Goods</a>', '<a href="/founder/">Founder</a>'] + social_links() + ['<a href="/write/">Write to us</a>']
    return f"""<footer class="site">
<div class="wrap">
<p class="more-h">More from NARR0W</p>
<nav class="more" aria-label="More from NARR0W">{"".join(more)}</nav>
<nav class="legal" aria-label="Legal"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/support">Support</a></nav>
<p class="fine">&copy; 2026 NARR0W<br>{typo(VERSE_LINE)}</p>
</div>
</footer>
<script>
(function(){{var n=document.querySelectorAll(".reveal");if(!("IntersectionObserver" in window)){{n.forEach(function(e){{e.classList.add("in")}});return}}
var o=new IntersectionObserver(function(a){{a.forEach(function(e){{if(e.isIntersecting){{e.target.classList.add("in");o.unobserve(e.target)}}}})}},{{rootMargin:"0px 0px -8% 0px",threshold:.08}});n.forEach(function(e){{o.observe(e)}})}})();
</script>
</body>
</html>
"""

WM_HERO = '<img src="/assets/img/wordmark.svg" width="7480" height="1895" alt="NARR0W">'

# ================= HOME (v5) =================
# The v5 home page lives in home_v5.py next to this file (v4 home is in build-v4-backup.py).
exec(Path(__file__).with_name("home_v9.py").read_text())

# ================= FOUNDER =================
f = head("Isaiah Howard, Founder · NARR0W",
         "Did you know the Bible is a PSA? Why we built NARR0W: a pure, social and addictive way to encounter God's Word.",
         "/founder/", gate=True)
f += f"""<body class="inner founder">
<a class="skip" href="#psa">Skip to the PSA</a>
<div class="bar">{logo()}<a class="navdrop" href="/drop/">The Drop</a></div>
<main id="psa">
<section class="scr open">
<div class="wrap">
<p class="eyebrow fade d1">Public service announcement</p>
<h1 class="fade d1">Did you know the Bible is <em>a PSA?</em></h1>
<p class="lead fade d3">We built NARR0W as a PSA to this generation.</p>
</div>
</section>

<section class="scr beat">
<div class="wrap">
<p class="is reveal">The Bible is</p>
<h2 class="word reveal">PURE</h2>
<div class="copy reveal">
<p>There is a purity to the Word that was never given room to breathe. It has been suffocated for so long on other platforms.</p>
<p>Scripture isn&rsquo;t hard to read because it&rsquo;s hard. It&rsquo;s hard because everything else on your phone is screaming for your attention.</p>
<p class="em">We designed NARR0W so the Bible can make you catch your breath. It can only do that when it can breathe.</p>
</div>
<p class="proof reveal">No ads, no feeds, no streaks. Just the text, and a voice that lights each word as it reads.</p>
<a class="go reveal" href="/#listen">See it read <span aria-hidden="true">&rarr;</span></a>
</div>
</section>

<section class="scr beat">
<div class="wrap">
<p class="is reveal">The Bible is</p>
<h2 class="word reveal">SOCIAL</h2>
<div class="copy reveal">
<p>It was built in circles, taught in circles, proclaimed in circles. Jesus gathered. It was never meant to be read alone.</p>
<p class="em">That&rsquo;s why I love Circle of Five.</p>
<span class="ring5" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
</div>
<p class="proof reveal">Circle of Five: read with five people you trust, and send a verse as a gift.</p>
<a class="go reveal" href="/#circle">Meet the Circle <span aria-hidden="true">&rarr;</span></a>
</div>
</section>

<section class="scr beat">
<div class="wrap">
<p class="is reveal">The Bible is</p>
<h2 class="word reveal">ADDICTIVE</h2>
<div class="copy reveal">
<p>It is the true endless scroll. What it gives is boundless, and gorgeously life changing.</p>
<p class="em">You get addicted to it by eating it, sleeping it, absorbing it, and going back to it.</p>
</div>
<p class="proof reveal">66 books. Every chapter narrated. Word studies under about 20,000 verses, to go deeper.</p>
<a class="go reveal" href="/#study">Go deeper <span aria-hidden="true">&rarr;</span></a>
</div>
</section>

<section class="scr close" id="letter">
<div class="wrap">
<p class="big reveal">Your Bible keeps losing to your phone.</p>
<p class="big gold reveal">NARR0W is its leverage.</p>
<p class="copy reveal"><span class="em">NARR0W gives you a pure, social and addictive way to encounter God&rsquo;s Word.</span></p>
<p class="who reveal"><strong>{typo(FOUNDER_NAME)}</strong> {typo(FOUNDER_ROLE)}</p>
<div class="cta reveal">{BTN}</div>
<a class="go reveal" href="/drop/">The Drop: what's new <span aria-hidden="true">&rarr;</span></a>
</div>
</section>
</main>
{footer()}"""
Path("founder").mkdir(exist_ok=True)
Path("founder/index.html").write_text(f)

# ================= THE DROP =================
import json as _json
_D = _json.loads(Path("drop/drops.json").read_text()) if Path("drop/drops.json").exists() else {}
def _drop_card(d):
    st = d.get("status", "live")
    tag = {"now": "Now", "soon": "Soon", "live": "", "limited": "Limited"}.get(st, "")
    tagh = f'<span class="tag {st}">{typo(tag)}</span>' if tag else ""
    left = f'<span class="left">{typo(d["left"])}</span>' if d.get("left") else ""
    link = f'<a class="go" href="{d["link"]}">{typo(d.get("linkText","Open"))} <span aria-hidden="true">&rarr;</span></a>' if d.get("link") else ""
    return (f'<li class="drop {st} reveal"><p class="when">{typo(d.get("date",""))}</p>'
            f'<div class="card">{tagh}<h2>{typo(d["title"])}</h2><p>{typo(d["body"])}</p>{left}{link}</div></li>')
_items = _D.get("drops", [])
_lim = [d for d in _items if d.get("status") == "limited"]
_app = "".join(_drop_card(d) for d in _items if d.get("section", "app") == "app")
_soon = "".join(_drop_card(d) for d in _items if d.get("section") == "coming")
_next = _D.get("next", "")
_nexth = f'<li class="drop next reveal"><p class="when">Next</p><div class="card"><h2>{typo(_next)}</h2></div></li>' if _next else ""
# v9: unlabeled goods drift in a slow ring around the gate mark. Line icons, no names: the idea, not the catalogue.
_GOODS = [
    '<path d="M8 4 4 6.5 2.5 11l3 1.2L7 10v10h10V10l1.5 2.2 3-1.2L20 6.5 16 4c-.6 1.6-2.2 2.6-4 2.6S8.6 5.6 8 4Z"/>',            # shirt
    '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M8.5 3v18M11 8h5M11 11.5h5"/>',                                    # notebook
    '<path d="M7 3h10v18l-5-4-5 4Z"/>',                                                                                             # bookmark
    '<path d="M5 8h14l-1.2 12.5H6.2Z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>',                                                     # tote
    '<path d="M5 7h11v9a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z"/><path d="M16 9.5h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M9 3.5c0 1 1 1 1 2M12.5 3.5c0 1 1 1 1 2"/>',  # mug
    '<path d="M4.5 19.5 5.6 15 16 4.6l3.4 3.4L9 18.4Z"/><path d="M14 6.6l3.4 3.4"/>',                                               # pen
]
_orbit = "".join(f'<span class="g" style="--k:{k}"><svg viewBox="0 0 24 24">{g}</svg></span>' for k, g in enumerate(_GOODS))
dr = head("The Drop · NARR0W", "What's new in NARR0W, and what's next. Newest first.", "/drop/", extra='<link rel="stylesheet" href="/assets/css/drop9.css">\n')
dr += f"""<body class="inner drop-page drop9">
<a class="skip" href="#log">Skip to the list</a>
<div class="bar">{logo()}<a class="navdrop" href="/drop/" aria-current="page">The Drop</a></div>
<main>
<header class="page-h">
<div class="wrap dh">
<div class="dh-copy"><p class="eyebrow fade d1">The Drop</p><h1 class="fade d1">What&rsquo;s new, <em>and what&rsquo;s next.</em></h1>
<p class="lead fade d3">New in the app, and things made for the shelf instead of the screen. Newest first.</p>
<p class="stamp fade d3">Last updated {typo(_D.get("updatedLabel", ""))}<span class="found" hidden> &middot; You found the hidden one</span></p></div>
<div class="orbit fade d3" aria-hidden="true"><i class="ring"></i><i class="core"></i><div class="spin">{_orbit}</div></div>
</div>
</header>
<section class="logwrap" id="log"><div class="wrap">
<h2 class="lh">In the app</h2>
<ol class="log">{_app}</ol>
<h2 class="lh">Coming</h2>
<ol class="log">{_soon}{_nexth}</ol>
</div></section>
</main>
{footer()}"""
Path("drop").mkdir(exist_ok=True)
Path("drop/index.html").write_text(dr)

# ================= SHOP =================
sh = head("Goods · NARR0W", "NARR0W goods, off the screen. Coming soon.", "/shop/")
sh += f"""<body class="inner shop">
<a class="skip" href="#wait">Skip to the waitlist</a>
<div class="bar">{logo()}<a class="navdrop" href="/drop/">The Drop</a></div>
<main>
<section class="wait-page" id="wait">
<div class="wrap">
<h1 class="fade d1">NARR0W, <em>off the screen.</em></h1>
<p class="line fade d2">Coming soon. Leave your email and we will tell you when the Goods open.</p>
<!-- The waitlist has no backend. Like /write/, it opens the visitor's mail app with a message to WRITE_TO; nothing is stored on the site. -->
<form class="wl fade d3" id="wl" data-mailto="{WRITE_TO}" novalidate>
<label class="sr" for="wl-email">Email address</label>
<input id="wl-email" type="email" name="email" placeholder="you@email.com" autocomplete="email" inputmode="email" required>
<button type="submit">Join the waitlist</button>
</form>
<p class="wl-msg" id="wl-msg" role="status" aria-live="polite"></p>
</div>
</section>
</main>
{footer()}"""
sh = sh.replace("</body>", """<script>
(function(){var f=document.getElementById("wl"),m=document.getElementById("wl-msg");if(!f)return;
f.addEventListener("submit",function(e){e.preventDefault();var v=document.getElementById("wl-email").value.trim();
if(!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v)){m.textContent="Please enter a valid email address.";return}
var to=f.getAttribute("data-mailto");
if(to){window.location.href="mailto:"+to+"?subject="+encodeURIComponent("NARR0W Goods waitlist")+"&body="+encodeURIComponent("Please add me to the NARR0W Goods waitlist: "+v);m.textContent="Your mail app should open. Send the message to join."}
else{m.textContent="The waitlist opens soon. Please check back."}});})();
</script>
</body>""")
Path("shop").mkdir(exist_ok=True)
Path("shop/index.html").write_text(sh)


# ================= WRITE TO US =================
w = head("Write to us · NARR0W", "Write a letter to NARR0W.", "/write/")
w += f"""<body class="inner write">
<a class="skip" href="#lt">Skip to the letter</a>
<div class="bar">{logo()}<a class="navdrop" href="/drop/">The Drop</a></div>
<main>
<section class="write-page">
<div class="wrap">
<h1 class="fade d1">Write to us.</h1>
<div class="stage fade d2">
<form class="paper" id="lt" data-to="{WRITE_TO}" novalidate>
<img class="ink" src="/assets/img/wordmark-ink.svg" width="7480" height="1895" alt="NARR0W">
<img class="seal" src="/assets/img/seal.svg" width="100" height="100" alt="">
<fieldset class="kinds">
<legend class="sr">What is this about</legend>
<label><input type="radio" name="kind" value="hello" checked><span>Hello</span></label>
<label><input type="radio" name="kind" value="feedback"><span>Feedback</span></label>
<label><input type="radio" name="kind" value="bug"><span>Bug</span></label>
</fieldset>
<p class="hint" id="lt-hint" hidden>Include your iPhone model and iOS version.</p>
<p class="salut">Dear NARR0W,</p>
<label class="sr" for="lt-msg">Your message</label>
<textarea id="lt-msg" name="message" rows="7" placeholder="Write here." required></textarea>
<div class="pair">
<div><label class="sr" for="lt-name">Your name</label><input id="lt-name" name="name" type="text" placeholder="Your name" autocomplete="name"></div>
<div><label class="sr" for="lt-email">Your email</label><input id="lt-email" name="email" type="email" placeholder="Your email, for a reply" autocomplete="email" inputmode="email"></div>
</div>
<div class="foot"><p class="to">To {WRITE_TO}</p><button type="submit">Send</button></div>
<p class="err" id="lt-err" role="alert"></p>
</form>
<div class="sent" id="lt-sent" hidden>
<p class="done">Your letter is ready in your mail app.</p>
<p class="small">Nothing is sent until you press send there. If it did not open, write to <a href="mailto:{WRITE_TO}">{WRITE_TO}</a>.</p>
</div>
</div>
<p class="review fade d3"><a href="{APP}?action=write-review">Loved it? Leave a review on the App Store.</a></p>
</div>
</section>
</main>
{footer()}"""
w = w.replace("</body>", """<script>
(function(){var f=document.getElementById("lt");if(!f)return;
var sent=document.getElementById("lt-sent"),err=document.getElementById("lt-err"),hint=document.getElementById("lt-hint");
function syncHint(){var k=(f.querySelector("input[name=kind]:checked")||{}).value;if(hint)hint.hidden=k!=="bug"}
f.addEventListener("change",function(e){if(e.target.name==="kind")syncHint()});
try{var t=(new URLSearchParams(location.search).get("type")||"").toLowerCase();
if(t==="feedback"||t==="bug"||t==="hello"){var r=f.querySelector('input[name=kind][value="'+t+'"]');if(r)r.checked=true}}catch(e){}
syncHint();
f.addEventListener("submit",function(e){e.preventDefault();
var m=f.message.value.trim(),n=f.name.value.trim(),em=f.email.value.trim();
if(!m){err.textContent="Please write a message first.";f.message.focus();return}
if(em&&!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(em)){err.textContent="That email address does not look right.";f.email.focus();return}
err.textContent="";
var body=m+(n||em?"\\n\\n":"")+(n?n:"")+(n&&em?"\\n":"")+(em?em:"");
var subjects={hello:"Hello \u00b7 NARR0W",feedback:"Feedback \u00b7 NARR0W",bug:"Bug \u00b7 NARR0W"};
var kind=(f.querySelector("input[name=kind]:checked")||{}).value||"hello";
var url="mailto:"+f.getAttribute("data-to")+"?subject="+encodeURIComponent(subjects[kind]||subjects.hello)+"&body="+encodeURIComponent(body);
function done(){f.hidden=true;sent.hidden=false;sent.classList.add("in");window.location.href=url}
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
if(reduce||!f.animate){done();return}
f.querySelector("button").disabled=true;
var a=f.animate([
{transform:"perspective(900px) rotateX(0) translateY(0) scale(1)",opacity:1,offset:0},
{transform:"perspective(900px) rotateX(38deg) translateY(0) scale(.9,.62)",opacity:1,offset:.42,easing:"cubic-bezier(.5,0,.2,1)"},
{transform:"perspective(900px) rotateX(38deg) translateY(-70vh) scale(.82,.5)",opacity:0,offset:1}
],{duration:620,fill:"forwards",easing:"cubic-bezier(.45,0,.25,1)"});
a.onfinish=done;setTimeout(function(){if(!sent.classList.contains("in"))done()},900)});})();
</script>
</body>""")
Path("write").mkdir(exist_ok=True)
Path("write/index.html").write_text(w)

# ================= 404 =================
lost = head("Not found · NARR0W", "This page is not here.", "/404")
lost += f"""<body class="inner lost">
<a class="skip" href="#content">Skip to content</a>
<div class="bar">{logo()}<a class="navdrop" href="/drop/">The Drop</a></div>
<main id="content">
<section class="lost-page">
<div class="wrap">
<h1 class="fade d1">This page is not here.</h1>
<a class="more-link fade d2" href="/">Go back to NARR0W</a>
</div>
</section>
</main>
{footer()}"""
Path("404.html").write_text(lost)

# ================= sitemap =================
Path("sitemap.xml").write_text("""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://narr0wapp.com/</loc></url>
  <url><loc>https://narr0wapp.com/drop/</loc></url>
  <url><loc>https://narr0wapp.com/shop/</loc></url>
  <url><loc>https://narr0wapp.com/founder/</loc></url>
  <url><loc>https://narr0wapp.com/write/</loc></url>
  <url><loc>https://narr0wapp.com/privacy</loc></url>
  <url><loc>https://narr0wapp.com/terms</loc></url>
  <url><loc>https://narr0wapp.com/support</loc></url>
</urlset>
""")
print("built")
