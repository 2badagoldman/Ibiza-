#!/usr/bin/env python3
"""IBIZA social snapshot -> social/signal.json (read live by /api/vsig?op=board, the 📡 Viral Signal section in /admin).
Refresh = edit this file, run it, push branch `social` ONLY (never main; main auto-deploys to prod). No deploy needed.
Fields:
  updated   ISO time of this snapshot
  accounts  {tiktok|instagram|facebook|x: {views, views7, followers, via}} only for IBIZA's OWN accounts
            (Metricool brand "IBIZA" once Dan adds it; never the 'Daniel Cognitive Ai' brand)
  posts     [{net, title, slug, views, likes, shares, url, img}]  per-post stats of IBIZA's own posts (same source)
  songs     [{t, a, on:[platforms], note, inApp, url}]  songs blowing up on social right now
  sounds    [{rank, t, a, inApp}]  TikTok trending sounds (TikTok Commercial Music Library chart via the linked TikTok account)
  facebook  Ibizadj Facebook PAGE stats + top videos (social/facebook.json from mc_build.py, Metricool brand IBIZA 8616056)
  autopost  Metricool publishing health per brand: published / failed / queued, why it fails, what's next (social/autopost.json)
"""
import json, datetime
NOW = datetime.datetime.utcnow().replace(microsecond=0).isoformat() + "Z"
SOURCES = [
  "TikTok Commercial Music Library trending chart, US, 7 days (Dec 9 2026, via linked TikTok account)",
  "Tokchart worldwide TikTok chart, Dec 9 2026 (videos/day + 7-day growth)",
  "Virlo TikTok trends, December 2026 (Christmas transitions, SZA, Avril Lavigne slow-mo)",
  "YouTube US weekly songs chart, week ending Dec 3 2026 (via PPC Land)",
  "Official Charts UK Trending chart, Dec 1 2026",
  "Metricool trending Instagram Reels songs, Dec 2 2026",
  "TikTok Year on TikTok 2026 top songs (Dec 4 2026)",
  "IBIZA pulse branch song list (inApp check), Dec 9 2026",
  "Metricool IBIZA brand 8616056: TikTok, Instagram, X, YouTube, Dec 2 - Dec 9 2026",
]
ACCOUNTS = {   # IBIZA's own accounts, Metricool brand "IBIZA" (8616056), Dec 2 - Dec 9 2026
  "tiktok": {"views": 765, "views7": 765, "followers": 5, "via": "Metricool IBIZA brand (Dec 8 TikTok posts failed: spam-risk flag)"},
  "instagram": {"views": 3095, "views7": 3095, "followers": 15, "via": "Metricool IBIZA brand"},
  "youtube": {"views": 85, "views7": 85, "followers": 5, "via": "Metricool IBIZA brand"},
  "x": {"views": 0, "views7": 0, "followers": 2, "via": "Metricool IBIZA brand"},
}
_TT = "https://www.tiktok.com/@ibizagta6/video/"
_IG = "https://www.instagram.com/reel/"
P = lambda net, title, views, likes, shares, url, slug=None: dict({"net": net, "title": title, "views": views, "likes": likes, "shares": shares, "url": url}, **({"slug": slug} if slug else {}))
POSTS = [
  P("tiktok", "Kendrick's Not Like Us on Skepta & Wizkid's Energy beat", 212, 13, 0, _TT + "7716477816992271629", "energy-x-not-like-us"),
  P("instagram", "IBIZA x GTA VI loading screen: GloRilla x Central Cee on one beat", 198, 7, 0, _IG + "Dgf6-bnO1vJ/", "tgif-x-doja"),
  P("tiktok", "IBIZA DJ just dropped a set that doesn't miss", 186, 7, 0, _TT + "7714674222429162766"),
  P("instagram", "GTA VI vs real life: can you tell which is which?", 183, 5, 0, _IG + "DgpGZfSKgWy/", "gta-vi-vs-real-life"),
  P("instagram", "Kendrick's Not Like Us on Skepta & Wizkid's Energy beat", 161, 8, 0, _IG + "DgpA59JJR4_/", "energy-x-not-like-us"),
  P("instagram", "Kanye West's Stronger on Dua Lipa's Levitating", 154, 3, 0, _IG + "DgpYjpRgydS/", "stronger-x-levitating"),
  P("instagram", "Watch Doja Cat turn into a GTA VI character", 154, 5, 1, _IG + "Dgo_vpuxv8p/", "watch-her-turn-into-gta-vi"),
  P("instagram", "Doja Cat's Say So on J Hus's Militerian beat", 153, 4, 0, _IG + "DgpFR5XxOLc/", "say-so-x-militerian"),
  P("instagram", "What if Doja Cat was in GTA VI?", 148, 3, 0, _IG + "DgpLls3A_Zs/", "rebel-doja-gta-vi"),
  P("instagram", "Taylor Swift's Shake It Off on Djo's End of Beginning", 142, 6, 0, _IG + "Dgpk4i4ohFN/", "shake-it-off-x-end-of-beginning"),
  P("instagram", "Doja Cat's Paint The Town Red on Teddy Swims' What More Can I Say", 137, 3, 0, _IG + "DgpMCVnyhI5/", "what-more-can-i-say-x-paint-the-town-red"),
  P("instagram", "Mariah x Feliz Navidad on ONE beat", 132, 7, 0, _IG + "DgpCIXgytlL/", "mariah-x-feliz-navidad"),
  P("instagram", "Doechii's DENIAL IS A RIVER on The Weeknd's Starboy beat", 130, 0, 0, _IG + "DgpSk_Thf1M/", "denial-is-a-river-x-starboy"),
  P("instagram", "Kendrick x Doja Cat: Not Like Us meets Paint The Town Red", 129, 3, 0, _IG + "DgpJvwGuG7_/", "not-like-us-x-paint-the-town-red"),
  P("instagram", "Kendrick Lamar & SZA's luther on Million Dollar Baby", 122, 3, 0, _IG + "DgpWHZttaCO/", "luther-x-million-dollar-baby"),
  P("instagram", "Shakira's Hips Don't Lie on Ayra Starr's Commas", 124, 8, 0, _IG + "Dgpod4wTf6J/", "hips-dont-lie-x-commas"),
  P("instagram", "Doja Cat x Eminem: Kiss Me More meets Without Me", 112, 6, 0, _IG + "DgpZcBtBJoM/", "kiss-me-more-x-without-me"),
  P("tiktok", "Last Christmas x All I Want For Christmas Is You on ONE beat", 109, 1, 0, _TT + "7716470103881059597", "christmas-party-mix"),
  P("instagram", "Megan Thee Stallion's Body on Drake's Nice For What", 109, 5, 0, _IG + "Dgpb5FAhzuO/", "body-x-nice-for-what"),
  P("instagram", "Doja Cat x Tate McRae: Say So meets Greedy", 63, 1, 0, _IG + "DgpOVSVu74o/", "say-so-x-greedy"),
  P("instagram", "Wizkid & Drake's Come Closer on Byron Messia's Talibans", 52, 2, 0, _IG + "Dgpf7ahpEif/", "come-closer-x-talibans"),
  P("instagram", "Fireboy DML's Peru on Rema's Calm Down", 48, 3, 0, _IG + "DgppQ7yhcmD/", "peru-x-calm-down"),
  P("tiktok", "What if Doja Cat was in GTA VI?", 23, 1, 0, _TT + "7716501287398886669", "rebel-doja-gta-vi"),
  P("instagram", "50 Cent's In Da Club on Hanumankind's Big Dawgs beat", 107, 4, 0, _IG + "DgpVEbsta-X/", "in-da-club-x-big-dawgs"),
  P("tiktok", "Mariah x Feliz Navidad on ONE beat", 51, 2, 0, _TT + "7716480387446213901", "mariah-x-feliz-navidad"),
  P("tiktok", "What if Wizkid and Rema made Feel Alright together?", 47, 1, 0, _TT + "7716467407312768269", "rema-x-wizkid-feel-alright"),
  P("tiktok", "Watch Doja Cat turn into a GTA VI character", 44, 1, 0, _TT + "7716475167353867534", "watch-her-turn-into-gta-vi"),
]
S = lambda t, a, on, note, inApp, q=None: {"t": t, "a": a, "on": on, "note": note, "inApp": inApp,
  "url": "https://www.tiktok.com/search?q=" + (q or (t + " " + a)).replace(" ", "%20").replace("&", "%26")}
SONGS = [
  S("Last Christmas", "Wham!", ["tiktok", "instagram", "youtube", "spotify"], "#1 TikTok worldwide Dec 9 (+20K videos/day, +20% w/w); #3 YouTube US (4.9M/wk); Last Christmas x Phat winter dance trend", True),
  S("All I Want for Christmas Is You", "Mariah Carey", ["tiktok", "youtube", "spotify"], "#1 YouTube US (6.5M views/wk); #2 TikTok worldwide (+80% w/w); It's Time Christmas transition trend", True),
  S("Flower In A Hurricane", "Justice, Tame Impala & SZA", ["youtube", "instagram", "tiktok", "spotify"], "GTA VI score: #4 YouTube US (3.8M/wk), top pop chart heat", True),
  S("Choosin' Texas", "Ella Langley", ["youtube", "spotify", "tiktok"], "#2 YouTube US (5.4M/wk); #1 country chart heat", True),
  S("Dai Dai", "Shakira & Burna Boy", ["youtube", "tiktok", "spotify"], "#7 YouTube US (3.0M/wk); #4 TikTok song of 2026", True),
  S("BbY WOW", "KAROL G, Judeline & rusowsky", ["youtube", "spotify", "tiktok"], "#7 TikTok worldwide (+36K videos/day); #6 YouTube US (3.1M/wk)", True),
  S("Boom Clap", "Charli xcx", ["tiktok", "instagram", "spotify"], "Comeback: #5 TikTok worldwide, +34K videos/day (+33% w/w)", True),
  S("Coming Up Roses", "Harry Styles", ["tiktok", "spotify"], "#10 TikTok worldwide, +37K videos/day (+77% w/w), fastest riser in top 10", True),
  S("Babydoll", "Jamie Miller", ["tiktok", "spotify"], "#9 TikTok worldwide, +17K videos/day (+36% w/w)", True),
  S("hate that i made you love me", "Ariana Grande", ["tiktok", "spotify"], "#1 TikTok song of 2026; top-10 all-lanes chart heat", True),
  S("Raindance", "Dave & Tems", ["tiktok", "spotify"], "#2 TikTok song of 2026; #2 hip-hop chart heat", True),
  S("Golden", "HUNTR/X (KPop Demon Hunters)", ["youtube", "spotify"], "#8 YouTube US (2.9M/wk)", True, "Golden KPop Demon Hunters"),
  S("Snowman", "Sia", ["youtube", "instagram", "spotify"], "#9 YouTube US (2.9M/wk); #2 all-lanes chart heat", True),
  S("Rockin' Around The Christmas Tree", "Brenda Lee", ["youtube", "tiktok", "spotify"], "#5 YouTube US (3.3M/wk); #1 Christmas lane heat", True),
  S("VOGUE", "Don Toliver ft. Tame Impala & FKA twigs", ["spotify", "youtube"], "#1 hip-hop chart heat", True, "Vogue Don Toliver"),
  S("Burn This Shit Down", "Travis Scott", ["youtube", "spotify"], "GTA VI deluxe album cut; UK Trending chart #1 (Dec 1)", True, "Burn This Down Travis Scott"),
  S("My Moon My Man", "Feist (FINNEAS remix)", ["instagram", "tiktok"], "Viral remix; #5 Reels audio (couple edits), UK Trending #3", True),
  S("Cochita Consentida", "Nico Salas", ["tiktok"], "#3 TikTok worldwide (+66% w/w)", True),
  S("Alice", "Gdee", ["tiktok", "spotify"], "#4 TikTok worldwide, +44K videos/day (+42% w/w)", True),
  S("Bonito, Bonito", "Thiago Navarro Music", ["tiktok"], "#6 TikTok worldwide, +43K videos/day (+56% w/w)", True),
  S("Feel Alright", "Rema & Wizkid", ["tiktok", "instagram", "youtube"], "IBIZA's teaser: 47 TikTok + 57 IG views", True),
  S("Housewife", "Tate McRae", ["spotify", "tiktok"], "#2 pop chart heat", True),
  S("Jingle Bell Rock", "Bobby Helms", ["youtube", "spotify"], "#10 YouTube US (2.8M/wk)", True),
  S("Callaita", "Bad Bunny", ["instagram"], "#9 Reels audio (beach/nightlife edits)", True),
  S("Dilruba Dilnasheen", "Siddhant Kaushal & Rito Riba", ["tiktok", "instagram"], "#10 TikTok worldwide, +43K videos/day (+90% w/w), fastest riser", True),
  S("Living So Good", "SZA", ["tiktok"], "SZA affirmation trend on TikTok (Dec 2026)", False, "SZA Living So Good"),
  S("Mr. Know It All", "Teddy Swims", ["spotify", "youtube"], "UK Trending chart #5", False),
  S("Broken Hearts", "Skepta, Central Cee & Jorja Smith", ["spotify", "youtube"], "UK Trending chart #8", False),
  S("Yakap 2018", "jikamarie, Skusta Clee & more", ["tiktok"], "Was #9 TikTok worldwide Dec 8 (+27K videos/day)", True),
  S("Labour", "Paris Paloma", ["instagram"], "#4 Reels audio (bold/fashion edits)", False),
]
_SND = [(1, "Sunset in Girona", "Noah Preminger & Max Light"), (3, "Ok I Like It", "Milky Chance"),
  (8, "Between Kisses and Rhymes", "GALEGO_BJJ"), (9, "A Somehow, It's Always", "Rodney Johnathan Smith"),
  (10, "Take Me (To The Moon)", "Ian Asher & D A N N Y"), (11, "Christmas", "Axby"), (12, "Red Room", "Hiatus Kaiyote"),
  (13, "AKON'S BEAUTIFUL DAY", "Akon"), (14, "Bon Bon", "Fcukers"), (15, "Christmas", "neozilla"),
  (19, "Sunset Lover", "Petit Biscuit"), (20, "Over & Over", "The Broken Orchestra"), (23, "All Yours (Instrumental)", "Tyler Herwig"),
  (25, "LENS FLARE", "Louis La Roche"), (27, "N(ex)t", "Bryson Jarrett")]
SOUNDS = [{"rank": r, "t": t, "a": a, "inApp": False} for r, t, a in _SND]   # top 15 music tracks (sound effects/jingles skipped)
# Facebook page (Ibizadj) + auto-post health from Metricool: social/mc_build.py writes facebook.json + autopost.json
import os
_D = os.path.dirname(os.path.abspath(__file__))
def _j(n):
  try: return json.load(open(os.path.join(_D, n)))
  except Exception: return None
FACEBOOK, AUTOPOST = _j("facebook.json"), _j("autopost.json")
if FACEBOOK:
  T = FACEBOOK.get("totals") or {}
  ACCOUNTS["facebook"] = {"views": T.get("views"), "views7": T.get("views7"), "followers": T.get("followers"), "via": "Metricool IBIZA brand"}
  for v in FACEBOOK.get("videos") or []:
    POSTS.append({"net": "facebook", "title": v.get("title") or "Facebook video", "views": v.get("views") or 0, "likes": v.get("likes") or 0,
                  "shares": v.get("shares") or 0, "url": v.get("url"), "img": v.get("img")})
doc = {"v": 1, "updated": NOW, "sources": SOURCES, "accounts": ACCOUNTS, "posts": POSTS, "songs": SONGS, "sounds": SOUNDS,
       "facebook": FACEBOOK, "autopost": AUTOPOST}
assert all(k in ("tiktok", "instagram", "facebook", "x", "youtube", "threads", "snapchat") for k in ACCOUNTS)
assert all(s["t"] and s["on"] for s in SONGS)
assert 10 <= len(SONGS) <= 30 and len(SOUNDS) == 15
json.dump(doc, open(__file__.rsplit("/", 1)[0] + "/signal.json", "w"), ensure_ascii=False, indent=1)
print("signal.json:", len(SONGS), "songs,", len(SOUNDS), "sounds,", len(POSTS), "posts,", len(ACCOUNTS), "accounts")
