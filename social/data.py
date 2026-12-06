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
  "TikTok Commercial Music Library trending chart, US, 7 days (Dec 6 2026, via linked TikTok account)",
  "NewEngen TikTok trends, December 2026 (newengen.com/insights/tiktok-trends)",
  "Revid.ai viral TikTok songs, Dec 5 2026 (most-reused sounds, last 30 days)",
  "IBIZA /api/pulse?op=report chart heat per DJ lane (Spotify/YouTube/Billboard), Dec 6 2026",
  "Metricool IBIZA brand 8616056: TikTok, Instagram, Facebook, X, YouTube, last 7 days (tracking began Dec 5-6)",
]
ACCOUNTS = {   # IBIZA's own accounts, Metricool brand "IBIZA" (8616056), Nov 29 - Dec 6 2026
  "instagram": {"views": 209, "views7": 209, "followers": 11, "via": "Metricool IBIZA brand"},
  "youtube": {"views": 83, "views7": 83, "followers": 2, "via": "Metricool IBIZA brand"},
  "tiktok": {"views": 0, "views7": 0, "followers": 2, "via": "Metricool IBIZA brand"},
  "x": {"views": 0, "views7": 0, "followers": 2, "via": "Metricool IBIZA brand"},
}
POSTS = [
  {"net": "instagram", "title": "IBIZA x GTA VI loading screen: GloRilla x Central Cee on one beat", "slug": "tgif-x-doja",
   "views": 170, "likes": 7, "shares": 0, "url": "https://www.instagram.com/reel/Dgf6-bnO1vJ/"},
  {"net": "instagram", "title": "AI DJ Ibiza just dropped a set that doesn't miss", "views": 21, "likes": 6, "shares": 13,
   "url": "https://www.instagram.com/reel/DgdFVNTO8ZP/"},
]
S = lambda t, a, on, note, inApp, q=None: {"t": t, "a": a, "on": on, "note": note, "inApp": inApp,
  "url": "https://www.tiktok.com/search?q=" + (q or (t + " " + a)).replace(" ", "%20").replace("&", "%26")}
SONGS = [
  S("All I Want for Christmas Is You", "Mariah Carey", ["tiktok", "instagram", "youtube", "spotify"], "#1 across IBIZA's all-lanes chart; 'It's Time' holiday-reveal audio", True),
  S("Housewife", "Tate McRae", ["tiktok", "instagram", "spotify"], "Confident outfit reveals + glow-ups; #2 on pop chart heat", True),
  S("Rockin' Around The Christmas Tree", "Brenda Lee", ["tiktok", "spotify"], "Most-reused TikTok song of the last 30 days; #1 Christmas chart", True),
  S("Last Christmas", "Wham!", ["tiktok", "youtube", "spotify"], "Top of pop chart heat this week", True),
  S("VOGUE", "Don Toliver ft. Tame Impala & FKA twigs", ["spotify", "youtube"], "#1 hip-hop chart heat; top-3 all lanes", True, "Vogue Don Toliver"),
  S("Flower In A Hurricane", "Justice, Tame Impala & SZA", ["tiktok", "spotify"], "Top-5 most-reused TikTok sound this month", True),
  S("Snowman", "Sia", ["tiktok", "spotify"], "#2 across all lanes; winter edits", True),
  S("Feel Alright", "Rema & Wizkid", ["tiktok", "youtube"], "Afrobeats single; IBIZA's teaser tops /viral", True),
  S("Forgiveness", "Asake", ["youtube", "spotify"], "#1 Afrobeats chart heat", True),
  S("BbY WOW", "KAROL G", ["youtube", "spotify", "tiktok"], "#1 Latin + reggaeton chart heat", True),
  S("Choosin' Texas", "Ella Langley", ["spotify", "tiktok"], "#1 country, top-5 all lanes", True),
  S("stupid song", "Olivia Rodrigo", ["spotify", "youtube"], "Top-10 pop + all lanes", True),
  S("Coming Up Roses", "Harry Styles", ["tiktok"], "Romance edits and 'only me and you' montages", True),
  S("The Feeling", "Steve Lacy", ["tiktok"], "Soft-focus lifestyle montages, late-night drives", True),
  S("Famous (I'm the One)", "Mozzy & Iamsu!", ["tiktok"], "'Tries to act nonchalant' then-vs-now throwbacks", True),
  S("My Moon My Man", "Feist (Finneas cover)", ["tiktok", "instagram"], "Finneas cover behind soft launches and couple edits", True),
  S("GTA VI", "Skillibeng ft. Skippa", ["tiktok", "youtube"], "GTA VI hype; top of IBIZA's TikTok lane heat", True),
  S("Can I Ride", "SIDEPIECE & 95 South", ["tiktok"], "Weekend kick-off videos; #3 house chart heat", True),
  S("Nicole Kidman", "ADÉLA", ["spotify", "tiktok"], "Top-6 all lanes chart heat", True),
  S("Boston", "Stella Lefty", ["spotify", "tiktok"], "Country breakout, top-10 all lanes", True),
  S("Kung Fu Fighting", "Carl Douglas", ["tiktok"], "Tag-team water-bottle stacking with kung fu poses", True),
  S("Abantwana Bakho", "DJ Maphorisa", ["youtube", "spotify"], "#1 Amapiano chart heat", True),
  S("Gonna Make You Sweat (Everybody Dance Now)", "C+C Music Factory", ["tiktok"], "Top creator sound (NFL highlights), cooling -56% w/w", False),
  S("I'm With You", "Avril Lavigne", ["tiktok"], "Slowed sincere lip-syncs as kids/pets move through frame", False),
  S("Just Give Me a Reason", "P!nk ft. Nate Ruess", ["tiktok"], "Top-5 most-reused TikTok sound this month", False),
]
_SND = [(1, "Sunset in Girona", "Noah Preminger & Max Light"), (3, "Ok I Like It", "Milky Chance"),
  (7, "Take Me (To The Moon)", "Ian Asher & D A N N Y"), (9, "Between Kisses and Rhymes", "GALEGO_BJJ"),
  (10, "A Somehow, It's Always", "Rodney Johnathan Smith"), (15, "Christmas", "Axby"), (16, "Plenty of Time", "The Albatross"),
  (17, "AKON'S BEAUTIFUL DAY", "Akon"), (18, "Red Room", "Hiatus Kaiyote"), (19, "Bon Bon", "Fcukers"),
  (20, "final wish", "dreem"), (25, "Over & Over", "The Broken Orchestra"), (30, "TREND DAS FRUTAS", "Dj Rhamon Dm"),
  (32, "Sunset Lover", "Petit Biscuit"), (41, "TURAJE (RWANDA SHIMA IMANA)", "Ben & Chance")]
SOUNDS = [{"rank": r, "t": t, "a": a} for r, t, a in _SND]   # top 15 music tracks (sound effects/jingles skipped)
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
