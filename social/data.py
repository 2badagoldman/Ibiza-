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
  "TikTok Commercial Music Library trending chart, US, 7 days (Dec 6 2026)",
  "SocialPilot TikTok trends, December 2026 (socialpilot.co/blog/tiktok-trends)",
  "IBIZA Pulse hit list week of Dec 4 2026 (Billboard, Spotify via kworb, tokchart)",
]
ACCOUNTS = {}   # filled when IBIZA's own TikTok/Instagram/Facebook/X are in Metricool's IBIZA brand
POSTS = []
S = lambda t, a, on, note, inApp, q=None: {"t": t, "a": a, "on": on, "note": note, "inApp": inApp,
  "url": "https://www.tiktok.com/search?q=" + (q or (t + " " + a)).replace(" ", "%20")}
SONGS = [
  S("Housewife", "Tate McRae", ["tiktok", "instagram"], "Hook-timed outfit and hair reveals", True),
  S("What More Can I Say", "Teddy Swims", ["tiktok"], "In TikTok's top-100 trending music chart this week", True),
  S("Feel Alright", "Rema & Wizkid", ["tiktok", "youtube"], "New Afrobeats single; IBIZA's teaser tops /viral", True),
  S("All I Want for Christmas Is You", "Mariah Carey", ["tiktok", "instagram", "youtube"], "Christmas season #1 every December", True),
  S("Last Christmas", "Wham!", ["tiktok", "youtube"], "Christmas season staple", True),
  S("Can I Ride", "SIDEPIECE & 95 South", ["tiktok"], "Upbeat weekend kick-off videos", False),
  S("Coming Up Roses", "Harry Styles", ["tiktok"], "Slow, warm winter reveals", False),
  S("Numbers", "TEMPOREX", ["tiktok"], "Eerie 'In This Town' location reveals", False),
  S("Huss Huss Huss (original sound)", "Zay", ["tiktok"], "Breathing chant behind 'locked in' workout clips", False, "huss huss huss"),
]
SOUNDS = [
  {"rank": 1, "t": "Sunset in Girona", "a": "Noah Preminger & Max Light"},
  {"rank": 3, "t": "Ok I Like It", "a": "Milky Chance"},
  {"rank": 5, "t": "Take Me (To The Moon)", "a": "Ian Asher & D A N N Y"},
  {"rank": 14, "t": "Christmas", "a": "Axby"},
  {"rank": 18, "t": "Bon Bon", "a": "Fcukers"},
  {"rank": 21, "t": "AKON'S BEAUTIFUL DAY", "a": "Akon"},
  {"rank": 23, "t": "Red Room", "a": "Hiatus Kaiyote"},
  {"rank": 38, "t": "Sunset Lover", "a": "Petit Biscuit"},
  {"rank": 41, "t": "TURAJE (RWANDA SHIMA IMANA)", "a": "Ben & Chance"},
  {"rank": 57, "t": "Deep Wave (Mremz Mender ZA)", "a": "uLazi"},
  {"rank": 59, "t": "FREAKED OUT", "a": "Fat Papi & prodshushy"},
  {"rank": 72, "t": "What More Can I Say", "a": "Teddy Swims", "inApp": True},
]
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
json.dump(doc, open(__file__.rsplit("/", 1)[0] + "/signal.json", "w"), ensure_ascii=False, indent=1)
print("signal.json:", len(SONGS), "songs,", len(SOUNDS), "sounds,", len(POSTS), "posts,", len(ACCOUNTS), "accounts")
