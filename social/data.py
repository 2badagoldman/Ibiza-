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
  "TikTok Commercial Music Library trending chart, US, 7 days (Dec 7 2026, via linked TikTok account)",
  "Tokchart worldwide TikTok chart, Dec 7 2026 (videos/day + 7-day growth)",
  "Virlo trending Instagram Reels audio, 7 days to Dec 7 2026",
  "Revid.ai viral TikTok songs, Dec 6 2026 (most-reused sounds, last 30 days)",
  "Metricool trending TikTok songs, Dec 2 2026",
  "IBIZA pulse branch chart heat per DJ lane (Spotify/YouTube/Billboard), Dec 7 2026",
  "Metricool IBIZA brand 8616056: TikTok, Instagram, Facebook, X, YouTube, Nov 30 - Dec 7 2026",
]
ACCOUNTS = {   # IBIZA's own accounts, Metricool brand "IBIZA" (8616056), Nov 30 - Dec 7 2026
  "tiktok": {"views": 203, "views7": 203, "followers": 2, "via": "Metricool IBIZA brand"},
  "instagram": {"views": 219, "views7": 219, "followers": 11, "via": "Metricool IBIZA brand"},
  "youtube": {"views": 85, "views7": 85, "followers": 2, "via": "Metricool IBIZA brand"},
  "x": {"views": 0, "views7": 0, "followers": 2, "via": "Metricool IBIZA brand"},
}
_TT = "https://www.tiktok.com/@ibizagta6/video/"
P = lambda net, title, views, likes, shares, url, slug=None: dict({"net": net, "title": title, "views": views, "likes": likes, "shares": shares, "url": url}, **({"slug": slug} if slug else {}))
POSTS = [
  P("tiktok", "AI DJ Ibiza just dropped a set that doesn't miss", 186, 7, 0, _TT + "7714674222429162766"),
  P("instagram", "IBIZA x GTA VI loading screen: GloRilla x Central Cee on one beat", 178, 7, 0, "https://www.instagram.com/reel/Dgf6-bnO1vJ/", "tgif-x-doja"),
  P("tiktok", "Kendrick's Not Like Us on Skepta & Wizkid's Energy beat", 98, 1, 0, _TT + "7716477816992271629", "energy-x-not-like-us"),
  P("tiktok", "Last Christmas x All I Want For Christmas Is You on ONE beat", 38, 1, 0, _TT + "7716470103881059597", "christmas-party-mix"),
  P("tiktok", "What if Wizkid and Rema made Feel Alright together?", 36, 0, 0, _TT + "7716467407312768269", "rema-x-wizkid-feel-alright"),
  P("tiktok", "Watch Doja Cat turn into a GTA VI character", 34, 1, 0, _TT + "7716475167353867534", "watch-her-turn-into-gta-vi"),
  P("instagram", "AI DJ Ibiza just dropped a set that doesn't miss", 21, 6, 13, "https://www.instagram.com/reel/DgdFVNTO8ZP/"),
  P("tiktok", "Mariah x Feliz Navidad on ONE beat", 17, 0, 0, _TT + "7716480387446213901", "mariah-x-feliz-navidad"),
  P("tiktok", "GTA VI vs real life: can you tell which is which?", 1, 0, 0, _TT + "7716493277205138701"),
  P("tiktok", "L.A.X x Wizkid Go Low", 0, 0, 0, _TT + "7716492604740783374"),
  P("tiktok", "Doja Cat's Say So on J Hus's Militerian beat", 0, 0, 0, _TT + "7716487590982978830"),
]
S = lambda t, a, on, note, inApp, q=None: {"t": t, "a": a, "on": on, "note": note, "inApp": inApp,
  "url": "https://www.tiktok.com/search?q=" + (q or (t + " " + a)).replace(" ", "%20").replace("&", "%26")}
SONGS = [
  S("All I Want for Christmas Is You", "Mariah Carey", ["tiktok", "instagram", "youtube", "spotify"], "#1 on Tokchart worldwide TikTok chart Dec 7; top-5 Reels audio", True),
  S("Last Christmas", "Wham!", ["tiktok", "instagram", "youtube", "spotify"], "#2 TikTok worldwide, +40K videos/day (+44% w/w); instrumental #3 on Reels", True),
  S("Flower In A Hurricane", "Justice, Tame Impala & SZA", ["instagram", "tiktok", "spotify"], "#1 Instagram Reels audio this week (GTA VI score); top-3 reused TikTok sound", True),
  S("Boom Clap", "Charli xcx", ["tiktok", "instagram", "spotify"], "Comeback: #4 TikTok worldwide (+62% w/w), #6 on Reels, up 18 on Spotify", True),
  S("Coming Up Roses", "Harry Styles", ["tiktok", "spotify"], "#8 TikTok worldwide, +19K videos/day (+54% w/w)", True),
  S("Go Easy", "Dua Lipa", ["instagram", "spotify", "youtube"], "GTA VI album cut; top-10 Reels audio and #3 on IBIZA pop chart heat", True),
  S("Training Season", "Dua Lipa", ["instagram"], "Royal Albert Hall live version is #9 Reels audio this week", True),
  S("Rockin' Around The Christmas Tree", "Brenda Lee", ["tiktok", "spotify"], "Most-reused TikTok song of the last 30 days", True),
  S("Dilruba Dilnasheen", "Siddhant Kaushal & Rito Riba", ["instagram", "tiktok"], "#2 Reels audio, #10 TikTok worldwide (+39% w/w)", True),
  S("Cochita Consentida", "Nico Salas", ["tiktok", "spotify"], "#5 TikTok worldwide, +15K videos/day (+59% w/w)", True),
  S("Babydoll", "Jamie Miller", ["tiktok", "spotify"], "#9 TikTok worldwide (+73% w/w), up 29 on Spotify", True),
  S("Heather", "Conan Gray", ["tiktok", "spotify"], "#1 on IBIZA's TikTok + all-lanes chart heat", True),
  S("Snowman", "Sia", ["instagram", "tiktok", "spotify"], "Winter edits; top-15 Reels audio", True),
  S("My Moon My Man", "Feist (Finneas cover)", ["instagram", "tiktok"], "Soft launches and couple edits; #7 Reels audio", True),
  S("What More Can I Say", "Teddy Swims", ["tiktok", "youtube"], "#2 Metricool TikTok songs this week; relationship storytelling", True),
  S("VOGUE", "Don Toliver ft. Tame Impala & FKA twigs", ["spotify", "youtube"], "Top-5 hip-hop chart heat", True, "Vogue Don Toliver"),
  S("Feel Alright", "Rema & Wizkid", ["tiktok", "youtube"], "Afrobeats single; IBIZA's teaser tops /viral", True),
  S("BbY WOW", "KAROL G", ["youtube", "spotify", "tiktok"], "Latin + reggaeton chart heat, on IBIZA's TikTok lane", True),
  S("GTA VI", "Skillibeng ft. Skippa", ["tiktok", "youtube"], "GTA VI hype; IBIZA's TikTok lane heat", True),
  S("Choosin' Texas", "Ella Langley", ["spotify", "tiktok"], "Top country chart heat", True),
  S("Santa Tell Me", "Ariana Grande", ["tiktok", "spotify"], "Remixed Christmas sound, top-20 reused TikTok audio", True),
  S("Whatcha Say", "Jason Derulo", ["tiktok"], "Holiday family-video comeback (Metricool TikTok picks)", True),
  S("03' Bonnie & Clyde", "JAY-Z ft. Beyonce", ["instagram"], "Top-11 Reels audio this week; couple edits", False, "Bonnie and Clyde Jay-Z Beyonce"),
  S("Calico Christmas", "Lana Del Rey", ["tiktok"], "New: fastest-rising TikTok sound in Revid sample (3.1x)", False),
  S("Alice", "Gdee", ["tiktok"], "#7 TikTok worldwide, +28K videos/day (+78% w/w)", False),
  S("Bang!", "AJR", ["tiktok"], "Top-10 reused TikTok sound, last 30 days", False),
  S("Gonna Make You Sweat (Everybody Dance Now)", "C+C Music Factory", ["tiktok"], "NFL highlight sound, cooling -70% w/w", False),
]
_SND = [(1, "Sunset in Girona", "Noah Preminger & Max Light"), (3, "Ok I Like It", "Milky Chance"),
  (7, "Take Me (To The Moon)", "Ian Asher & D A N N Y"), (9, "Between Kisses and Rhymes", "GALEGO_BJJ"),
  (10, "A Somehow, It's Always", "Rodney Johnathan Smith"), (15, "Christmas", "Axby"), (16, "Plenty of Time", "The Albatross"),
  (17, "AKON'S BEAUTIFUL DAY", "Akon"), (18, "Red Room", "Hiatus Kaiyote"), (19, "Bon Bon", "Fcukers"),
  (20, "final wish", "dreem"), (23, "A Confident Push", "The Sura Quintet"), (25, "Over & Over", "The Broken Orchestra"),
  (27, "Reb!rth", "Earl Major"), (30, "TREND DAS FRUTAS", "Dj Rhamon Dm")]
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
