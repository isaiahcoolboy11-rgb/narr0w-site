# NARR0W home, v9 (from v8: real narration clip, tap-a-verse study, beats motion, phone-to-feed, Everything in it regrouped).
# NARR0W home, v8. exec'd by build.py (head, typo, BTN, APP, HERO_PAINTING... in scope).
# A walk down the stacks: the name, why it exists, then one moment per thing the app does,
# each a little deeper. Every screen is rebuilt in HTML from the real app (fonts, colors, data).

RELEASE = "The app releases in full early December."
M_BIG, M_EM = "Just the Bible.", "Nothing else on the screen."
M_BODY = ("You open your phone to read. Forty minutes later you're still scrolling.",
          "Every app on it is fighting for your attention. NARR0W is built to help you focus on the Word.")
M_LEDE = "A sanctuary for a bombarded generation."

AMP_NOTE = 'Matthew 7, NARR0W Translation. In the app, the Amplified Bible (AMP) is the default.'
TRANSLATION_NOTE = ('Scripture on this website is the NARR0W Translation. The app opens in the Amplified Bible (AMP) by default. '
                    'AMP &copy; 2015 The Lockman Foundation. Used by permission. <a href="https://www.lockman.org">www.Lockman.org</a>')

def pic(name, sizes, alt, eager=False, pos=None):
    load = 'fetchpriority="high" decoding="async"' if eager else 'loading="lazy" decoding="async"'
    st = f' style="object-position:{pos}"' if pos else ""
    return (f'<picture><source type="image/avif" srcset="/assets/img/{name}-560.avif 560w, /assets/img/{name}-1000.avif 1000w, /assets/img/{name}-1600.avif 1600w" sizes="{sizes}">'
            f'<source type="image/webp" srcset="/assets/img/{name}-560.webp 560w, /assets/img/{name}-1000.webp 1000w, /assets/img/{name}-1600.webp 1600w" sizes="{sizes}">'
            f'<img src="/assets/img/{name}-1000.webp" width="1000" height="1778" alt="{alt}" {load}{st}></picture>')

WALK_PLATE = ('<picture><source type="image/avif" srcset="/assets/img/plate3-560.avif 560w, /assets/img/plate3-1000.avif 1000w, /assets/img/plate3-1600.avif 1600w" sizes="(min-width:900px) 60vw, 125vw">'
              '<source type="image/webp" srcset="/assets/img/plate3-560.webp 560w, /assets/img/plate3-1000.webp 1000w, /assets/img/plate3-1600.webp 1600w" sizes="(min-width:900px) 60vw, 125vw">'
              '<img src="/assets/img/plate3-1000.webp" width="1000" height="1778" alt="" loading="lazy" decoding="async"></picture>')
SIG = '<svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx=".7"/><rect x="5" y="5.5" width="3" height="6.5" rx=".7"/><rect x="10" y="3" width="3" height="9" rx=".7"/><rect x="15" y="0" width="3" height="12" rx=".7"/></svg>'
WIFI = '<svg viewBox="0 0 16 12"><path d="M8 2.4c2.3 0 4.4.9 6 2.4l1.2-1.2A10.2 10.2 0 0 0 8 .7 10.2 10.2 0 0 0 .8 3.6L2 4.8a8.5 8.5 0 0 1 6-2.4Zm0 3.4c1.4 0 2.6.5 3.6 1.4l1.2-1.2A6.8 6.8 0 0 0 8 4.1 6.8 6.8 0 0 0 3.2 6l1.2 1.2c1-.9 2.2-1.4 3.6-1.4Zm0 3.4c.5 0 .9.2 1.2.5L8 11 6.8 9.7c.3-.3.7-.5 1.2-.5Z"/></svg>'
BATT = '<svg viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.6" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="17" height="9" rx="2.2"/><path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" opacity=".45"/></svg>'
BACK = '<span class="back" aria-hidden="true"><svg viewBox="0 0 10 16"><path d="M8 1 2 8l6 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'

def phone(screen, label, cls="", tilt=False, caption=""):
    return f"""<figure class="device {cls}">
<div class="iphone"{' data-tilt' if tilt else ''} role="img" aria-label="{label}">
<i class="btn b-action"></i><i class="btn b-up"></i><i class="btn b-down"></i><i class="btn b-power"></i>
<div class="bezel"><div class="screen">
<div class="status" aria-hidden="true"><span class="time">9:41</span><span class="island"></span><span class="icons">{SIG}{WIFI}{BATT}</span></div>
{screen}
<span class="home-ind" aria-hidden="true"></span><span class="glare" aria-hidden="true"></span>
</div></div>
</div>
<span class="floor" aria-hidden="true"></span>
{f'<figcaption>{caption}</figcaption>' if caption else ''}
</figure>"""

# 1. The reader: Matthew 7:12-15, NARR0W Translation (/workspace/narr0w-translation/chapters/matthew/07.txt).
READER = f"""<div class="runhead">{BACK}</div>
<div class="page" aria-hidden="true">
<p class="book">MATTHEW</p><p class="chap">7</p>
<p class="spk">Jesus</p>
<p class="v"><sup>12</sup>So in everything, treat other people the way you want them to treat you. This is the heart of the Law and the Prophets.</p>
<p class="v"><sup>13</sup>Go in through the narrow gate. The gate is wide and the road is easy that leads to destruction, and many go in through it. <sup>14</sup><mark>But small is the gate and narrow the way that leads to life, and only a few find it.</mark></p>
<p class="v"><sup>15</sup>Watch out for false prophets. They come to you dressed like sheep, but inside they are hungry wolves.</p>
<p class="v"><sup>16</sup>You will know them by their fruit. People do not pick grapes from thornbushes or figs from thistles, do they?</p>
</div><div class="topfade"></div><div class="botfade"></div>"""

# 2. Word study: tap a VERSE (not a word). The whole verse takes the gold underlay and a study sheet rises with the
#    original-language entries for that verse. John 8:12, NARR0W Translation; the entries are the app's bundled study (G5457, G4653).
STUDY = f"""<div class="runhead">{BACK}</div>
<div class="page study" aria-hidden="true">
<p class="book">JOHN</p><p class="chap">8</p>
<p class="v dim"><sup>11</sup>&ldquo;No one, Lord,&rdquo; she said. And Jesus said, &ldquo;Neither do I condemn you. Go, and from now on, sin no more.&rdquo;</p>
<p class="v tv"><span class="vt"><sup>12</sup>Jesus spoke to them again: &ldquo;I am the light of the world. Whoever follows Me will never walk in darkness, but will have the light of life.&rdquo;</span><i class="touch"></i></p>
<p class="v dim"><sup>13</sup>So the Pharisees said to Him, &ldquo;You are testifying about Yourself. Your testimony is not valid.&rdquo;</p>
</div><div class="topfade"></div>
<div class="note" aria-hidden="true">
<span class="grab"></span>
<p class="nref">John 8:12<span>Study</span></p>
<div class="ne"><p class="nw">Light</p><p class="nl"><i>ph&#333;s</i> &middot; &phi;&#8182;&sigmaf;</p><p class="nm">Light, illumination. Used for God showing Himself, and for life.</p></div>
<div class="ne"><p class="nw">Darkness</p><p class="nl"><i>skotia</i> &middot; &sigma;&kappa;&omicron;&tau;&#943;&alpha;</p><p class="nm">Darkness, spiritual blindness, the realm of sin and death.</p></div>
<p class="ng">G5457 &middot; G4653</p>
</div>"""

# 3. Stillness: Psalm 46:10, the first verse every new reader meets, and its first walk station.
STILL = """<div class="still" aria-hidden="true">
<p class="st-ref">PSALM 46:10</p>
<p class="st-verse">Be <span class="spot">still</span>, and know that I am God.</p>
<p class="st-q">Still from what?</p>
<p class="st-m">The Hebrew is closer to &ldquo;let your hands drop.&rdquo; It is the word for ceasing a struggle.</p>
<p class="st-d">I can let my hands drop.</p>
<p class="st-dots"><i class="on"></i><i class="on"></i><i></i><i></i><i></i></p>
</div>"""
REFLECT = """<div class="still reflect" aria-hidden="true">
<p class="st-ref">JOHN 8:12</p>
<p class="st-verse sm">I am the light of the world: he that followeth me shall not walk in darkness.</p>
<p class="st-m">Light shows what is real, and it gives life.</p>
<p class="st-q big">Where does this verse find you today?</p>
<span class="carry">Carry this one</span>
</div>"""

# 4. Circle of Five: the bookshelf with a verse gift arriving (the app's own toast).
SPINES = [("#746b5b",.86),("#61715d",.95),("#61715d",.8),("#746880",1),("#746880",.9),("#826a3b",.84),("#5f6d8a",.97),("#5f6d8a",.88),("#786a5e",.92),("#637063",.8),("#8A5A5A",1),("#746b5b",.9)]
def shelf(seed):
    return "".join(f'<i style="--c:{c};--h:{h:.2f}"></i>' for c, h in (SPINES[seed:] + SPINES[:seed]))
GIFT = f"""<div class="shelf-screen" aria-hidden="true">
<p class="sh-l">LAW &amp; HISTORY</p><div class="row">{shelf(0)}</div>
<p class="sh-l">WISDOM &amp; POETRY</p><div class="row">{shelf(3)}</div>
<p class="sh-l">GOSPELS</p><div class="row">{shelf(6)}</div>
<div class="toast"><span class="gi"><svg viewBox="0 0 20 20"><path d="M3 8h14v3H3zM4.5 11h11v6h-11zM10 8v9M10 8C8 4 5 5 6.5 7.2 7.3 8 10 8 10 8Zm0 0c2-4 5-3 3.5-.8C12.7 8 10 8 10 8Z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg></span>
<span class="tt"><b>VERSE GIFT FROM HANNAH</b><strong>Psalm 46:10</strong><small>&ldquo;Thought of you this morning.&rdquo;</small></span><span class="tx">&times;</span></div>
</div>"""
import random as _r
_r.seed(7)
_cols=[c for c,_ in SPINES]
STACK="".join(f'<i class="{"pull" if k==11 else ""}" style="--c:{_cols[k%len(_cols)]};--h:{(0.97 if k==11 else _r.uniform(.62,1)):.2f};--wd:{(20 if k==11 else _r.choice([11,13,15,17,19]))}"></i>' for k in range(22))
RING = [("H","c1"),("E","c2"),("M","c3"),("R","c4"),("","plus")]
# 66 spines for ADDICTIVE: one per book, coloured by section (Law, History, Wisdom, Prophets, Gospels+Acts, Letters, Revelation).
_SECTIONS = [(5,"#746b5b"),(12,"#61715d"),(5,"#826a3b"),(17,"#746880"),(5,"#5f6d8a"),(21,"#786a5e"),(1,"#8A5A5A")]
_r.seed(66)
_books = [c for n, c in _SECTIONS for _ in range(n)]
SHELF66 = "".join(f'<i style="--c:{c};--h:{_r.uniform(.62,1):.2f};--i:{k}"{" class=\"pick\"" if k==39 else ""}></i>' for k, c in enumerate(_books))
SOCIAL5 = "".join(f'<i class="{c}" style="--k:{k};--sx:{sx}px;--sy:{sy}px"></i>' for k, (c, sx, sy) in enumerate([("d1",-22,-30),("d2",34,-14),("d3",26,30),("d4",-30,24),("d5",-6,-40)]))
CLIP = {"t":[[0.24,0.34],[0.34,0.82],[0.82,1.06],[1.06,1.22],[1.22,1.5],[1.76,1.84],[1.84,2.18],[2.18,2.44],[2.44,2.68],[2.68,2.88],[2.88,3.1],[3.1,3.38],[3.38,3.64],[4.1,4.22],[4.22,4.54],[4.54,4.72],[4.72,5.0],[5.0,5.4],[5.4,5.84]],"dur":6.2}
import json as _js
FEED_CARDS = "".join(
    f'<div class="fc{" vid" if k%3==1 else ""}"><p class="fh"><i class="fa" style="--h:{(k*47)%360}"></i><b></b><b class="s"></b></p>'
    f'<div class="fm" style="--h:{(k*61+20)%360}">{"<i class=\"play\"></i>" if k%3==1 else ""}</div>'
    f'<p class="fx"><span class="ht"></span><span class="n">{["12.4K","3,091","88K","640","1.2M","27K","9,310","402K"][k%8]}</span><span class="dot3"></span></p></div>'
    for k in range(9))

hero_preload = (
    f'<link rel="preload" as="image" type="image/avif" href="/assets/img/{HERO_PAINTING}-1000.avif" '
    f'imagesrcset="/assets/img/{HERO_PAINTING}-560.avif 560w, /assets/img/{HERO_PAINTING}-1000.avif 1000w, /assets/img/{HERO_PAINTING}-1600.avif 1600w" imagesizes="(min-width:900px) 48vw, 100vw">\n'
    '<link rel="preload" href="/assets/fonts/noto-serif-regular.woff2" as="font" type="font/woff2" crossorigin>\n')
intro_js = ('<script>try{if(sessionStorage.getItem("narrIntro")){document.documentElement.classList.add("seen")}else{sessionStorage.setItem("narrIntro","1")}}catch(e){}</script>\n'
            if INTRO_ENABLED else '<script>document.documentElement.classList.add("seen")</script>\n')
home = head("NARR0W", "Just the Bible. Nothing else on the screen. No ads, no feeds, no streaks. Every chapter read aloud, every character in their own voice, each word lit as it is spoken. $19.99 once. You own it.", "/", extra=intro_js + hero_preload, css="v9", gate=True)
INTRO_HTML = '<div class="intro" aria-hidden="true"><i class="half l"></i><i class="half r"></i><i class="slit"></i></div>' if INTRO_ENABLED else ''

READ_WORDS = "But small is the gate and narrow the way that leads to life, and only a few find it.".split()
read_line = " ".join(f'<span style="--i:{i}">{w}</span>' for i, w in enumerate(READ_WORDS))

FEATURE_GROUPS = [
    ("Read", [("The reader", "One column. A dark page. Nothing else.", "#reader"),
              ("Read along", "Every chapter read aloud, each character in their own voice. The word you hear lights up.", "#listen")]),
    ("Go deeper", [("Word study", "Tap a verse. The Hebrew or Greek opens beneath it, on about 20,000 verses.", "#study"),
                   ("Stillness", "Hold one verse. Walk it word by word. Carry one question into your day.", "#still")]),
    ("Together", [("Circle of Five", "Up to five people you trust, in the same Book. Free.", "#circle"),
                  ("Verse gifts", "Send a verse with a line of your own.", "#circle")]),
    ("Yours", [("Pay once", "$19.99. No subscription. No ads.", "#get"),
               ("Borrow first", "Free for 7 days. Keep it if it keeps you.", "#get")]),
]
def _fcell(t, d, h):
    return f'<li><a href="{h}"><h3>{typo(t)}</h3><p>{typo(d)}</p></a></li>'
INSIDE_HTML = "".join(f'<div class="fgroup depth"><p class="fg-l">{g}</p><ul>{"".join(_fcell(*x) for x in items)}</ul></div>' for g, items in FEATURE_GROUPS)

home += f"""<body class="home v8 v9">
{INTRO_HTML}
<a class="skip" href="#why">Skip to content</a>
<main>
<div class="track" data-track>
<header class="hero">
<div class="art" data-parallax>{pic(HERO_PAINTING, "(min-width:900px) 48vw, 100vw", HERO_PAINTING_ALT, eager=True)}
<div class="scene" aria-hidden="true" hidden>{WALK_PLATE}<div class="walker"><img src="/assets/img/walker3.webp" width="560" height="1340" alt="" loading="lazy" decoding="async"></div></div>
</div>
<i class="gate" aria-hidden="true"></i>
<div class="hero-in" data-heroin>
<h1 class="wm fade d1"><button type="button" class="wm-btn" aria-label="NARR0W"><img src="/assets/img/wordmark.svg" width="7480" height="1895" alt=""><i aria-hidden="true"></i></button></h1>
<p class="hero-line fade d2">Your Bible keeps losing to your phone. <em>NARR0W is its leverage.</em></p>
<div class="hero-cta fade d3">{BTN}</div>
<p class="hero-verse fade d4" aria-hidden="true">Because narrow is the gate<span>&middot;</span>Matthew 7:14</p>
</div>
</header>
</div>

<section class="feed" id="phone" aria-label="Your phone">
<div class="feed-stage">
<div class="wrap feed-grid">
<div class="feed-words" aria-live="off">
<p class="label gm">Your phone</p>
<ol class="fw">
<li style="--s:0">The feed.</li><li style="--s:1">The algorithm.</li><li style="--s:2">The short videos.</li><li style="--s:3">The endless scroll.</li>
</ol>
<p class="fw-k">All of it built <em>to keep you.</em></p>
<p class="fw-n">Matthew 7 is about three minutes, read aloud. <em>NARR0W gives you those minutes back.</em></p>
</div>
<div class="feed-vis" aria-hidden="true">
<figure class="device feedphone">
<div class="iphone">
<i class="btn b-action"></i><i class="btn b-up"></i><i class="btn b-down"></i><i class="btn b-power"></i>
<div class="bezel"><div class="screen">
<div class="status"><span class="time">9:41</span><span class="island"></span><span class="icons">{SIG}{WIFI}{BATT}</span></div>
<div class="fd"><div class="fd-top"><b></b><span class="bell"><i></i></span></div><div class="fd-col">{FEED_CARDS}{FEED_CARDS}</div></div>
<i class="gl l"></i><i class="gl r"></i><i class="slit"></i>
<div class="fd-read"><p class="book">MATTHEW</p><p class="chap">7</p><p class="v"><sup>13</sup>Go in through the narrow gate. The gate is wide and the road is easy that leads to destruction, and many go in through it.</p><p class="v"><sup>14</sup><mark>But small is the gate and narrow the way that leads to life, and only a few find it.</mark></p></div>
<span class="home-ind"></span><span class="glare"></span>
</div></div>
</div>
<span class="floor"></span>
</figure>
</div>
</div>
</div>
</section>

<section class="why" id="why">
<div class="wrap grid">
<h2 class="big depth"><span>{typo(M_BIG)}</span><em>{typo(M_EM)}</em></h2>
<div class="side depth">
{"".join(f'<p>{typo(l)}</p>' for l in M_BODY)}
<p class="lede">{typo(M_LEDE)}</p>
<a class="go" href="/founder/">Why we built it <span aria-hidden="true">&rarr;</span></a>
</div>
</div>
</section>

<section class="beats" aria-label="The Bible is">
<div class="wrap">
<p class="label gm depth">The Bible is</p>
<div class="bgrid">
<article class="bt beat b-pure"><h3><span class="w">PURE</span><span class="pd" aria-hidden="true"></span></h3><p>No ads. No feed. No streak to keep. Open it and there is only the text, and a voice that reads it to you.</p><a class="go" href="#listen">Hear it read <span aria-hidden="true">&rarr;</span></a></article>
<article class="bt beat b-social"><h3><span class="w">SOCIAL</span><span class="pd" aria-hidden="true"></span></h3><div class="c5" aria-hidden="true"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="27"/></svg>{SOCIAL5}<b class="gift"><i></i></b></div><p>Read with up to five people you trust. Send one a verse with a line of your own. It arrives like a letter, not a post.</p><a class="go" href="#circle">Meet the Circle <span aria-hidden="true">&rarr;</span></a></article>
<article class="bt beat b-add"><h3><span class="w">ADDICTIVE</span><span class="pd" aria-hidden="true"><i class="shock"></i></span></h3><p><span class="n" data-n="66">66</span> books. Every chapter, read aloud. Every character, their own voice. Tap a verse and the Hebrew or Greek opens beneath it, on about <span class="n" data-n="20000">20,000</span> verses.</p><div class="shelf66" aria-hidden="true">{SHELF66}</div><a class="go" href="#study">Go deeper <span aria-hidden="true">&rarr;</span></a></article>
</div>
</div>
</section>

<section class="moment m-listen" id="listen" aria-label="Read along">
<div class="wrap">
<div class="mcopy depth center"><p class="label gm">Read along</p><h2>Press play. Every word <em>lights up.</em></h2><p class="sub">Every chapter, read aloud. Every character, their own voice. The word you hear is the word that glows.</p></div>
<div class="reading depth" data-read data-t='{_js.dumps(CLIP["t"])}'>
<p class="rl" aria-hidden="true">{read_line}</p>
<p class="sr">Matthew 7:14: But small is the gate and narrow the way that leads to life, and only a few find it.</p>
<div class="player">
<button type="button" class="pp" aria-label="Play Matthew 7:14, read aloud" aria-pressed="false"><svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg></button>
<span class="bar" aria-hidden="true"><i></i></span>
<span class="ref">Matthew 7:14 <span class="who">&middot; the voice of Jesus</span></span>
<span class="tm" aria-hidden="true">0:06</span>
<audio preload="none"><source src="/assets/audio/matthew-7-14.m4a" type="audio/mp4"><source src="/assets/audio/matthew-7-14.mp3" type="audio/mpeg"></audio>
</div>
<p class="ai">Narrated with AI voices. NARR0W Translation.</p>
</div>
</div>
</section>


<section class="moment m-reader" id="reader" aria-label="The reader">
<div class="wrap mgrid">
<div class="mcopy depth"><p class="label gm">The reader</p><h2>Room for the <em>Word.</em></h2><p class="sub">One column of text on a dark page. No sidebar, no pop-ups, no menu in the way.</p></div>
<div class="mvis depth">{phone(READER, "The NARR0W reader on iPhone, open to Matthew 7.", tilt=True, caption=AMP_NOTE)}</div>
</div>
</section>

<section class="moment m-study flip" id="study" aria-label="Word study">
<div class="wrap mgrid">
<div class="mcopy depth"><p class="label gm">Word study</p><h2>Tap a verse. See what&rsquo;s <em>under it.</em></h2><p class="sub">A study sheet rises from the bottom of the page: the Hebrew or Greek behind the verse, and what the words meant. About 20,000 verses have one.</p></div>
<div class="mvis depth" data-study>{phone(STUDY, "Word study in NARR0W: John 8:12 is tapped and a study sheet rises with the Greek behind light and darkness.", cls="is-open")}</div>
</div>
</section>

<section class="moment m-still" id="still" aria-label="Stillness">
<div class="wrap mgrid">
<div class="mcopy depth"><p class="label gm">Stillness</p><h2>Sit still with <em>the Word.</em></h2><p class="sub">One verse fills the screen. You walk through it a word at a time, then take one question into your day.</p></div>
<div class="mvis depth duo">{phone(REFLECT, "A Stillness reflection on John 8:12.", cls="back-phone")}{phone(STILL, "Stillness in NARR0W: Psalm 46:10, the word still lit.", cls="front-phone")}</div>
</div>
</section>

<section class="moment m-circle flip" id="circle" aria-label="Circle of Five">
<div class="wrap mgrid">
<div class="mcopy depth"><p class="label gm">Circle of Five</p><h2>Read with the <em>five people</em> who&rsquo;d notice if you stopped.</h2><p class="sub">Not a group chat. Not a feed. Up to five people you trust, reading the same Book. See when they&rsquo;re in the Word, and send one a verse with a line of your own. Circle of Five is free.</p></div>
<div class="mvis depth ringed">
<div class="ring" aria-hidden="true">{"".join(f'<span class="av {c}" style="--k:{k}">{i}</span>' for k, (i, c) in enumerate(RING))}</div>
{phone(GIFT, "A verse gift from Hannah arriving over the NARR0W bookshelf.")}
</div>
</div>
</section>

<section class="own" aria-label="Own it">
<div class="wrap depth">
<h2><span>You don&rsquo;t rent a Bible.</span> <em>You own it.</em></h2>
<p class="sub">$19.99 once, and the whole Book is yours for good. No subscription. Not sure yet? Borrow it free for 7 days.</p>
<a class="go" href="#inside">Everything in it <span aria-hidden="true">&rarr;</span></a>
</div>
</section>

<section class="inside" id="inside" aria-label="What is in the app">
<div class="wrap">
<p class="label gm depth">Everything in it</p>
<div class="fgrid9">{INSIDE_HTML}</div>
</div>
</section>

<section class="founder-t" aria-label="From the founder">
<div class="wrap ft-grid depth">
<p class="label gm">From the founder</p>
<blockquote class="quote">My generation is bombarded. Every app on your phone is fighting for your attention.</blockquote>
<div class="ft-side">
<p class="excerpt">I&rsquo;m Isaiah. I spent three years in Bible college, then built NARR0W as one quiet place to focus on the Word and the narrow way.</p>
<p class="sign"><span class="mono" aria-hidden="true">IH</span><span><strong>{typo(FOUNDER_NAME)}</strong><small>{typo(FOUNDER_ROLE)}</small></span></p>
<a class="more-link" href="/founder/">Read the full letter <span aria-hidden="true">&rarr;</span></a>
</div>
</div>
</section>

<section class="final" id="get" aria-label="Get the app">
<div class="fbg" aria-hidden="true">{pic(HERO_PAINTING, "100vw", "", pos="50% 14%")}</div>
<div class="wrap depth">
<p class="find">Get NARR0W on your iPhone.</p>
<p class="wm-f"><img src="/assets/img/wordmark.svg" width="7480" height="1895" alt="NARR0W" loading="lazy"><i aria-hidden="true"></i></p>
{BTN}
<a class="go" href="/drop/">The Drop: what's new <span aria-hidden="true">&rarr;</span></a>
</div>
</section>
</main>
<footer class="site5">
<div class="wrap">
<div class="frow">
<a class="brand" href="/" aria-label="NARR0W home"><img src="/assets/img/wordmark-sm.svg" width="7480" height="1895" alt="NARR0W"></a>
<nav class="more" aria-label="More from NARR0W"><a href="/drop/">The Drop</a><a href="/founder/">Founder</a><a href="/shop/">Goods</a>{"".join(social_links())}<a href="/write/">Write to us</a></nav>
</div>
<div class="frow fine">
<p>&copy; 2026 NARR0W<span class="sep">&middot;</span><em>{typo(VERSE_LINE)}</em></p>
<p class="tnote">{TRANSLATION_NOTE}</p>
<nav class="legal" aria-label="Legal"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/support">Support</a></nav>
</div>
</div>
</footer>
<script src="/assets/js/v9.js" defer></script>
</body>
</html>
"""
Path("index.html").write_text(home)
