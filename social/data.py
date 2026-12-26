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
  "TikTok Commercial Music Library trending chart, US, 7 days (Dec 26 2026, via linked TikTok account)",
  "Tokchart worldwide TikTok chart, Dec 26 2026 (top 10 only; videos/day + 7-day growth)",
  "Spotify daily charts via kworb: Global Dec 24 2026; US and Nigeria Dec 22 2026 (newest available Dec 26)",
  "UK Official Singles Chart, Dec 25-31 2026 + Official Trending Chart, Dec 22 2026",
  "Billboard Hot 100 dated Dec 26 2026",
  "YouTube US + global weekly songs charts, week ending Dec 3 2026 (via PPC Land; no newer recap found Dec 26)",
  "SocialPilot trending Instagram Reels audio, published Dec 14 2026",
  "TikTok Year on TikTok 2026 top songs (Dec 4 2026)",
  "IBIZA pulse report Dec 26 + song list Dec 25 2026 (inApp check)",
  "Metricool IBIZA brand 8616056: TikTok, Instagram, X, YouTube, Dec 19 - Dec 25 2026",
]
ACCOUNTS = {   # IBIZA's own accounts, Metricool brand "IBIZA" (8616056); views7 = Dec 19 - Dec 25 2026, views = best total seen
  "tiktok": {"views": 880, "views7": 36, "followers": 6, "via": "Metricool IBIZA brand (views = post sum; Dec 25 not in yet; TikTok slots since Dec 8 fail spam-risk)"},
  "instagram": {"views": 3795, "views7": 506, "followers": 23, "via": "Metricool IBIZA brand"},
  "youtube": {"views": 2008, "views7": 212, "followers": 6, "via": "Metricool IBIZA brand (Dec 24-25 views not in yet)"},
  "x": {"views": 0, "views7": 0, "followers": 2, "via": "Metricool IBIZA brand"},
}
_TT = "https://www.tiktok.com/@ibizagta6/video/"
_IG = "https://www.instagram.com/reel/"
P = lambda net, title, views, likes, shares, url, slug=None: dict({"net": net, "title": title, "views": views, "likes": likes, "shares": shares, "url": url}, **({"slug": slug} if slug else {}))
POSTS = [
  P('instagram', "Central Cee x GloRilla in GTA VI (Dec 20)", 19, 0, 0, _IG + 'DhJsOr8PWIT/', 'tgif-x-doja-gta-vi'),
  P('instagram', "Repost: Wizkid's Go Low verse on repeat (Dec 20)", 15, 2, 0, _IG + 'DhLTO_zhreu/', 'go-low-wizkid-v3'),
  P('instagram', "Round 2: What if Doja Cat was in GTA VI? (Dec 19)", 55, 0, 0, _IG + 'DhJDCYEhlm2/', 'rebel-doja-gta-vi'),
  P('instagram', "Repost: Lil Wayne and 2Pac on Additup's Gangsta B*tch beat (Dec 19)", 13, 0, 0, _IG + 'DhIucCcxFbO/', 'gangsta-x-wayne-x-2pac'),
  P('instagram', "Repost: GTA VI vs real life (Dec 19)", 6, 0, 0, _IG + 'DhHHb-dBOiH/', 'gta-vi-vs-real-life'),
  P('instagram', "Repost: Doja Cat's Paint The Town Red on Teddy Swims' What More Can I Say (Dec 18)", 52, 1, 0, _IG + 'DhGePsBxCjM/', 'what-more-can-i-say-x-paint-the-town-red'),
  P('instagram', "Repost: Busta Rhymes x Cardi B, Break Ya Neck meets Up (Dec 18)", 11, 0, 0, _IG + 'DhGJpnPAORR/', 'break-ya-neck-x-up'),
  P('instagram', "Repost: Doja Cat's Say So on J Hus's Militerian beat (Dec 17)", 31, 1, 0, _IG + 'DhEipNoR-Hq/', 'say-so-x-militerian'),
  P('instagram', "Repost: 21 Savage's redrum on Eminem's Till I Collapse (Dec 17)", 53, 1, 0, _IG + 'DhDk87ft3TI/', 'redrum-x-till-i-collapse'),
  P('instagram', "Repost: 50 Cent's In Da Club on Hanumankind's Big Dawgs beat (Dec 17)", 9, 1, 0, _IG + 'DhD5c-LSiFg/', 'in-da-club-x-big-dawgs'),
  P('instagram', "Repost: Megan Thee Stallion's Mamushi on Future's Like That beat (Dec 16)", 33, 0, 0, _IG + 'DhB92e9q_j1/', 'mamushi-x-like-that'),
  P('instagram', "Round 2: Doechii's DENIAL IS A RIVER on The Weeknd's Starboy beat (Dec 16)", 52, 0, 0, _IG + 'DhBUsPOAdj9/', 'denial-is-a-river-x-starboy'),
  P('instagram', "Repost: Doja Cat x Tate McRae, Say So meets Greedy (Dec 16)", 53, 1, 0, _IG + 'DhBAHR-OZnw/', 'say-so-x-greedy'),
  P('instagram', "Repost: Doechii's Nissan Altima on Dua Lipa's Houdini beat (Dec 16)", 2, 0, 0, _IG + 'Dg_ZDkWOMaF/', 'nissan-altima-x-houdini'),
  P('instagram', "Repost: Kanye West's Stronger on Dua Lipa's Levitating (Dec 11)", 5, 0, 0, _IG + 'Dg0IGCQC2E7/', 'stronger-x-levitating'),
  P('tiktok', "Kendrick x Doja Cat: Not Like Us meets Paint The Town Red", 9, 1, 0, _TT + '7716497699624717582', 'not-like-us-x-paint-the-town-red'),
  P('tiktok', "Doja Cat's Say So on J Hus's Militerian beat", 8, 1, 0, _TT + '7716487590982978830', 'say-so-x-militerian'),
  P('tiktok', 'GTA VI vs real life: can you tell which is which?', 8, 1, 0, _TT + '7716493277205138701', 'gta-vi-vs-real-life'),
  P('tiktok', "GloRilla's TGIF on Central Cee's Doja beat", 4, 0, 0, _TT + '7716495115505847566', 'tgif-x-doja'),
  P('tiktok', 'L.A.X x Wizkid Go Low', 4, 1, 0, _TT + '7716492604740783374', 'go-low'),
  P('instagram', "Repost: Watch Doja Cat turn into a GTA VI character (Dec 15)", 54, 1, 0, _IG + 'Dg-bVB_gWQx/', 'watch-her-turn-into-gta-vi'),
  P('instagram', "Repost: L.A.X x Wizkid Go Low (Dec 15)", 9, 1, 0, _IG + 'Dg-v3GSgbJQ/', 'go-low'),
  P('instagram', "Round 2: Doja Cat x Eminem, Kiss Me More meets Without Me (Dec 12)", 4, 0, 0, _IG + 'Dg1F37sB79z/', 'kiss-me-more-x-without-me'),
  P('instagram', "Round 2: Rema's FUN on Master KG's Jerusalema (Dec 13)", 123, 1, 0, _IG + 'Dg5mUS1hDxz/', 'fun-x-jerusalema'),
  P('instagram', "Repost: GloRilla's TGIF on Central Cee's Doja beat (Dec 14)", 25, 1, 0, _IG + 'Dg6PeYdBZjm/', 'tgif-x-doja'),
  P('instagram', "Repost: Wizkid's Show You the Money beat under Young Jonn's Elumelu (Dec 14)", 16, 1, 0, _IG + 'Dg8LEJxMmMr/', 'elumelu-x-show-you-the-money'),
  P('instagram', "Repost: Kendrick Lamar's squabble up on Usher's Yeah! beat (Dec 13)", 8, 0, 0, _IG + 'Dg3qw2AKjA3/', 'squabble-up-x-yeah'),
  P('instagram', "Repost: Megan Thee Stallion's Body on Drake's Nice For What (Dec 15)", 8, 0, 0, _IG + 'Dg80RFZBCCG/', 'body-x-nice-for-what'),
  P('instagram', "Repost: Hozier's Too Sweet on Dua Lipa's Houdini (Dec 14)", 7, 0, 0, _IG + 'Dg72lTkBlIj/', 'too-sweet-x-houdini'),
  P('instagram', "Round 2: Shakira's Hips Don't Lie on Ayra Starr's Commas (Dec 13)", 120, 3, 0, _IG + 'Dg5RrBkBDzq/', 'hips-dont-lie-x-commas'),
  P('instagram', "Repost: Last Christmas x All I Want For Christmas Is You (Dec 8)", 13, 3, 0, _IG + 'DgsZs-IAzjj/', 'christmas-party-mix'),
  P('instagram', "Repost: Wizkid x Rema Feel Alright (Dec 8)", 12, 0, 0, _IG + 'DgsuTAmCMLu/', 'rema-x-wizkid-feel-alright'),
  P('instagram', "Rema's FUN on Master KG's Jerusalema", 11, 1, 0, _IG + 'DgpgwL1PFXO/', 'fun-x-jerusalema'),
  P('instagram', "Wizkid's Show You the Money beat under Young Jonn's Elumelu", 16, 2, 0, _IG + 'DgphjFHB1pK/', 'elumelu-x-show-you-the-money'),
  P('instagram', "Lil Wayne and 2Pac on Additup's Gangsta B*tch beat", 16, 0, 0, _IG + 'DgpPePziIld/', 'gangsta-x-wayne-x-2pac'),
  P('tiktok', "Kendrick's Not Like Us on Skepta & Wizkid's Energy beat", 214, 13, 0, _TT + '7716477816992271629', 'energy-x-not-like-us'),
  P('instagram', 'IBIZA x GTA VI loading screen: GloRilla x Central Cee on one beat', 270, 8, 0, _IG + 'Dgf6-bnO1vJ/', 'tgif-x-doja'),
  P('tiktok', "IBIZA DJ just dropped a set that doesn't miss", 186, 7, 0, _TT + '7714674222429162766'),
  P('instagram', 'GTA VI vs real life: can you tell which is which?', 183, 5, 0, _IG + 'DgpGZfSKgWy/', 'gta-vi-vs-real-life'),
  P('instagram', "Kendrick's Not Like Us on Skepta & Wizkid's Energy beat", 162, 8, 0, _IG + 'DgpA59JJR4_/', 'energy-x-not-like-us'),
  P('instagram', 'What if Doja Cat was in GTA VI?', 159, 4, 0, _IG + 'DgpLls3A_Zs/', 'rebel-doja-gta-vi'),
  P('instagram', "Kanye West's Stronger on Dua Lipa's Levitating", 156, 4, 0, _IG + 'DgpYjpRgydS/', 'stronger-x-levitating'),
  P('instagram', 'Watch Doja Cat turn into a GTA VI character', 155, 5, 1, _IG + 'Dgo_vpuxv8p/', 'watch-her-turn-into-gta-vi'),
  P('instagram', "Doja Cat's Say So on J Hus's Militerian beat", 154, 5, 0, _IG + 'DgpFR5XxOLc/', 'say-so-x-militerian'),
  P('instagram', "Asake, Burna Boy, Slick & Victony on Laho (Dec 10, Dan's post: 14 likes)", 154, 15, 0, _IG + 'DgwLsWkO4z_/'),
  P('instagram', "Taylor Swift's Shake It Off on Djo's End of Beginning", 144, 6, 0, _IG + 'Dgpk4i4ohFN/', 'shake-it-off-x-end-of-beginning'),
  P('instagram', "Doja Cat's Paint The Town Red on Teddy Swims' What More Can I Say", 140, 3, 0, _IG + 'DgpMCVnyhI5/', 'what-more-can-i-say-x-paint-the-town-red'),
  P('instagram', "Doechii's DENIAL IS A RIVER on The Weeknd's Starboy beat", 136, 1, 0, _IG + 'DgpSk_Thf1M/', 'denial-is-a-river-x-starboy'),
  P('instagram', 'Mariah x Feliz Navidad on ONE beat', 132, 7, 0, _IG + 'DgpCIXgytlL/', 'mariah-x-feliz-navidad'),
  P('instagram', 'Kendrick x Doja Cat: Not Like Us meets Paint The Town Red', 130, 4, 0, _IG + 'DgpJvwGuG7_/', 'not-like-us-x-paint-the-town-red'),
  P('instagram', "Shakira's Hips Don't Lie on Ayra Starr's Commas", 124, 8, 0, _IG + 'Dgpod4wTf6J/', 'hips-dont-lie-x-commas'),
  P('instagram', "Kendrick Lamar & SZA's luther on Million Dollar Baby", 124, 3, 0, _IG + 'DgpWHZttaCO/', 'luther-x-million-dollar-baby'),
  P('instagram', "Megan Thee Stallion's Body on Drake's Nice For What", 115, 7, 0, _IG + 'Dgpb5FAhzuO/', 'body-x-nice-for-what'),
  P('instagram', 'Doja Cat x Eminem: Kiss Me More meets Without Me', 115, 7, 0, _IG + 'DgpZcBtBJoM/', 'kiss-me-more-x-without-me'),
  P('tiktok', 'Last Christmas x All I Want For Christmas Is You on ONE beat', 121, 2, 0, _TT + '7716470103881059597', 'christmas-party-mix'),
  P('instagram', "50 Cent's In Da Club on Hanumankind's Big Dawgs beat", 115, 4, 0, _IG + 'DgpVEbsta-X/', 'in-da-club-x-big-dawgs'),
  P('instagram', "Repost: Wizkid & Drake's Come Closer on Byron Messia's Talibans (Dec 12)", 38, 1, 0, _IG + 'Dg3BeJeNaYF/', 'come-closer-x-talibans'),
  P('instagram', "Repost: Miley Cyrus's Flowers on Dua Lipa's Houdini (Dec 12)", 21, 0, 0, _IG + 'Dg2s3zZM9w1/', 'flowers-x-houdini'),
  P('instagram', 'Doja Cat x Tate McRae: Say So meets Greedy', 70, 2, 0, _IG + 'DgpOVSVu74o/', 'say-so-x-greedy'),
  P('instagram', 'Central Cee x GloRilla in GTA VI', 69, 1, 0, _IG + 'DgpQnW3p6Z8/', 'tgif-x-doja-gta-vi'),
  P('instagram', 'What if Wizkid and Rema made Feel Alright together?', 59, 3, 1, _IG + 'Dgo8UVioYL6/', 'rema-x-wizkid-feel-alright'),
  P('tiktok', 'Mariah x Feliz Navidad on ONE beat', 61, 2, 0, _TT + '7716480387446213901', 'mariah-x-feliz-navidad'),
  P('instagram', "Fireboy DML's Peru on Rema's Calm Down", 53, 3, 0, _IG + 'DgppQ7yhcmD/', 'peru-x-calm-down'),
  P('instagram', "Wizkid & Drake's Come Closer on Byron Messia's Talibans", 53, 2, 0, _IG + 'Dgpf7ahpEif/', 'come-closer-x-talibans'),
  P('instagram', 'Round 2: Mariah x Feliz Navidad on ONE beat (Dec 9)', 52, 1, 0, _IG + 'Dgu-fw4vnk4/', 'mariah-x-feliz-navidad'),
  P('instagram', 'Kendrick x Doja Cat repost: Not Like Us meets Paint The Town Red (Dec 10)', 52, 1, 0, _IG + 'Dgv8SRoTk2S/', 'not-like-us-x-paint-the-town-red'),
  P('tiktok', 'What if Wizkid and Rema made Feel Alright together?', 50, 1, 0, _TT + '7716467407312768269', 'rema-x-wizkid-feel-alright'),
  P('instagram', "GloRilla's TGIF on Central Cee's Doja beat", 48, 0, 0, _IG + 'DgpImyIqVzN/', 'tgif-x-doja'),
  P('instagram', "Repost: Taylor Swift's Shake It Off on Djo's End of Beginning (Dec 10)", 47, 2, 0, _IG + 'DgxjTuGgeZ5/', 'shake-it-off-x-end-of-beginning'),
  P('tiktok', 'Watch Doja Cat turn into a GTA VI character', 51, 1, 0, _TT + '7716475167353867534', 'watch-her-turn-into-gta-vi'),
  P('instagram', "Megan Thee Stallion's Mamushi on Future's Like That beat", 45, 3, 0, _IG + 'Dgpc3vhBp3o/', 'mamushi-x-like-that'),
  P('instagram', "Repost: Kendrick's Not Like Us on Energy (Dec 10)", 45, 2, 0, _IG + 'Dgx34dtOZwq/', 'energy-x-not-like-us'),
  P('instagram', "Repost: Fireboy DML's Peru on Rema's Calm Down (Dec 11)", 47, 1, 0, _IG + 'Dg0crw_hHZ2/', 'peru-x-calm-down'),
  P('tiktok', "Wizkid's Go Low verse on repeat for 60 seconds", 54, 1, 0, _TT + '7716472029234416910', 'go-low-wizkid-v3'),
  P('instagram', "Hozier's Too Sweet on Dua Lipa's Houdini", 34, 0, 0, _IG + 'Dgpi46ROTMH/', 'too-sweet-x-houdini'),
  P('instagram', 'Last Christmas x All I Want For Christmas Is You on ONE beat', 33, 2, 0, _IG + 'Dgo9ewQpeG6/', 'christmas-party-mix'),
  P('tiktok', 'What if Doja Cat was in GTA VI?', 35, 1, 0, _TT + '7716501287398886669', 'rebel-doja-gta-vi'),
  P('instagram', "Wizkid's Go Low verse on repeat for 60 seconds", 31, 4, 0, _IG + 'Dgo-p1Yse17/', 'go-low-wizkid-v3'),
  P('instagram', "Miley Cyrus's Flowers on Dua Lipa's Houdini", 33, 3, 0, _IG + 'DgpjvDJg1sP/', 'flowers-x-houdini'),
  P('instagram', "Tyla's Water on Chris Brown's Under The Influence (Dec 9)", 30, 3, 0, _IG + 'DgvTGBAQ-3n/', 'water-x-under-the-influence'),
  P('instagram', "Sabrina Carpenter's Taste on Kenya Grace's Strangers", 29, 2, 0, _IG + 'DgpnvXnKW4M/', 'taste-x-strangers'),
  P('instagram', "Repost: Sabrina Carpenter's Taste on Kenya Grace's Strangers (Dec 11)", 30, 2, 0, _IG + 'DgyhFQihIHV/', 'taste-x-strangers'),
  P('instagram', "Tyla's Water on Chris Brown's Under The Influence", 34, 2, 0, _IG + 'DgpeC0LhgUn/', 'water-x-under-the-influence'),
  P('instagram', "21 Savage's redrum on Eminem's Till I Collapse", 32, 0, 0, _IG + 'DgpaluHBNmF/', 'redrum-x-till-i-collapse'),
  P('instagram', 'Busta Rhymes x Cardi B: Break Ya Neck meets Up', 32, 1, 0, _IG + 'DgpTuIjKsFi/', 'break-ya-neck-x-up'),
  P('tiktok', 'Doja Cat x Tate McRae: Say So meets Greedy', 21, 0, 0, _TT + '7716508279970549006', 'say-so-x-greedy'),
  P('tiktok', "Doja Cat's Paint The Town Red on Teddy Swims' What More Can I Say", 15, 1, 0, _TT + '7716502683372309774', 'what-more-can-i-say-x-paint-the-town-red'),
  P('tiktok', "Doechii's Nissan Altima on Dua Lipa's Houdini beat", 38, 1, 0, _TT + '7716505439726210317', 'nissan-altima-x-houdini'),
  P('instagram', "IBIZA DJ just dropped a set that doesn't miss (Dec 2)", 21, 6, 13, _IG + 'DgdFVNTO8ZP/'),
  P('instagram', "Repost: Kendrick Lamar & SZA's luther on Million Dollar Baby (Dec 9)", 9, 0, 0, _IG + 'DgtXgrjB17t/', 'luther-x-million-dollar-baby'),
  P('instagram', "Kendrick Lamar's squabble up on Usher's Yeah! beat", 9, 0, 0, _IG + 'DgpXJfbhUtt/', 'squabble-up-x-yeah'),
  P('instagram', 'L.A.X x Wizkid Go Low', 8, 0, 0, _IG + 'DgpHdWsvvt2/', 'go-low'),
  P('instagram', "Doechii's Nissan Altima on Dua Lipa's Houdini beat", 3, 0, 0, _IG + 'DgpNL31TkYp/', 'nissan-altima-x-houdini'),
]
S = lambda t, a, on, note, inApp, q=None: {"t": t, "a": a, "on": on, "note": note, "inApp": inApp,
  "url": "https://www.tiktok.com/search?q=" + (q or (t + " " + a)).replace(" ", "%20").replace("&", "%26")}
SONGS = [
  S('All I Want for Christmas Is You', 'Mariah Carey', ["tiktok", "youtube", "spotify", "instagram"], '#1 TikTok worldwide Dec 26 (+18K videos/day, +53% w/w); #1 Hot 100 (Dec 26 chart); #2 Spotify Global (Dec 24, 22.8M streams)', True),
  S('Last Christmas', 'Wham!', ["tiktok", "spotify", "youtube", "instagram"], 'Back to #1 in the UK (Dec 25-31); #1 Spotify Global (Dec 24, 26.5M streams); #2 TikTok worldwide Dec 26 (+20K videos/day, +83% w/w)', True),
  S('Mistletoe', 'Justin Bieber', ["tiktok", "spotify"], '#3 TikTok worldwide Dec 26 (+16K videos/day, +31% w/w); #16 Spotify Global (Dec 24); #29 UK', True),
  S('Jingle Bell Rock', 'Bobby Helms', ["tiktok", "spotify", "youtube"], '#4 TikTok worldwide Dec 26 (+85% w/w, the fastest growth in the top 10); #2 Hot 100; #4 Spotify Global (Dec 24); #8 UK', True),
  S('Me Gan Gan', 'EF Moon', ["tiktok", "spotify"], 'Back in the TikTok worldwide top 10 at #5 Dec 26 (+20K videos/day, +49% w/w); #1 Spotify Nigeria (Dec 22)', True),
  S('Aquel Nap ZzZz', 'Rauw Alejandro', ["tiktok", "youtube"], 'New in the TikTok worldwide top 10 at #9 Dec 26 (+23K videos/day, +21% w/w); #6 trending YouTube music video worldwide (Dec 25)', True),
  S('ULTI AGAD', 'Grizzy Bub', ["tiktok"], '#7 TikTok worldwide Dec 26 (+19K videos/day, +16% w/w)', True),
  S('Jelita', 'YaleeeRoel, Brayo OG & YauwMepha', ["tiktok"], '#10 TikTok worldwide Dec 26, with the most new videos in the top 10 (+44K/day, +70% w/w)', False, 'Jelita YaleeeRoel'),
  S('Twinkling Lights (Reimagined)', 'Auni', ["tiktok"], 'New in the TikTok worldwide top 10 at #8 Dec 26 (+14K videos/day, +70% w/w)', False, 'Twinkling Lights Auni'),
  S('Korin', 'Seyi Vibez & Burna Boy', ["spotify"], '#2 Spotify Nigeria (Dec 22, 457K streams)', True),
  S('BbY WOW', 'KAROL G, Judeline & rusowsky', ["spotify", "youtube", "tiktok"], 'The top non-holiday song on Spotify Global (#55, Dec 24); #6 YouTube US (week to Dec 3)', True),
  S('Stop The Wedding!', 'Ashe', ["spotify"], '#12 UK (Dec 25-31), the top non-holiday song there; #60 Spotify Global (Dec 24)', True),
  S('The End of the World', 'Sienna Spiro', ["spotify"], '#58 Spotify Global on Christmas Eve, still +1.3M streams/day on the week; #5 UK Official Trending Chart (Dec 22)', True),
  S("Choosin' Texas", 'Ella Langley', ["youtube", "spotify", "tiktok"], '#38 Spotify US (Dec 22), the top non-holiday song there; #2 YouTube US (week to Dec 3)', True),
  S('Boston', 'Stella Lefty', ["spotify"], '#30 Hot 100, the top non-holiday song in the US (Dec 26 chart)', True),
  S('VOGUE', 'Don Toliver, Tame Impala & FKA twigs', ["spotify"], '#45 Spotify US (Dec 22) in the middle of Christmas week', True),
  S('Babydoll', 'Jamie Miller', ["tiktok", "youtube", "spotify"], '#22 UK (Dec 25-31), one of the few non-holiday songs in the top 25', True),
  S('Flower In A Hurricane', 'Justice, Tame Impala & SZA', ["youtube", "spotify", "instagram", "tiktok"], 'GTA VI score: #31 UK (Dec 25-31); #4 YouTube US (week to Dec 3)', True),
  S('My Only Vice', 'Justice & The Weeknd', ["spotify"], 'GTA VI score: new on the Hot 100 at #81 (Dec 26 chart)', True),
  S('Dai Dai', 'Shakira & Burna Boy', ["youtube", "tiktok", "spotify"], '#3 YouTube worldwide, #7 YouTube US (week to Dec 3); #4 TikTok song of 2026', True),
  S("Rockin' Around The Christmas Tree", 'Brenda Lee', ["spotify", "instagram", "youtube", "tiktok"], '#3 Spotify Global (Dec 24, 19M streams); #4 Hot 100; #4 UK; ~2M Reels', True),
  S('Santa Tell Me', 'Ariana Grande', ["spotify", "tiktok", "instagram"], '#5 Spotify Global (Dec 24); #5 Hot 100; #9 UK; left the TikTok worldwide top 10 on Dec 26 (was #5)', True),
  S('Step Into Christmas', 'Elton John & CMAT', ["spotify", "youtube"], '#2 UK (Dec 25-31) after winning Christmas No. 1; #26 Spotify Global (Dec 24)', True),
  S('Underneath the Tree', 'Kelly Clarkson', ["spotify", "youtube"], '#6 Spotify Global (Dec 24); #6 UK; peak of #7 on the Hot 100 (Dec 26 chart)', True),
  S('Snowman', 'Sia', ["youtube", "spotify", "instagram"], 'New UK peak of #11 (Dec 25-31); #9 Spotify Global (Dec 24); slowed version trending on Reels', True, 'Snowman Sia'),
  S("It's the Most Wonderful Time of the Year", 'Andy Williams', ["instagram", "spotify", "youtube"], '#7 Spotify Global (Dec 24); #13 UK; ~571K Reels', True, 'Most Wonderful Time of the Year Andy Williams'),
  S('Feliz Navidad', 'José Feliciano', ["spotify", "youtube"], '#8 Spotify Global (Dec 24, 14.1M streams); UK peak of #17 (Dec 25-31)', True),
  S('hate that i made you love me', 'Ariana Grande', ["tiktok", "spotify"], '#1 TikTok song of 2026', True),
  S('Raindance', 'Dave & Tems', ["tiktok", "spotify"], '#2 TikTok song of 2026', True),
  S('Feel Alright', 'Rema & Wizkid', ["tiktok", "instagram", "youtube"], "IBIZA's teaser: 50 TikTok + 71 IG views; a top Facebook reel", True),
]
_SND = [(1, 'Sunset in Girona', 'Noah Preminger & Max Light'), (3, 'SHADOWS FALL', 'DJ Daniel Havij'), (5, '寻找丢失 ESPECIALLY (QUARTET)', 'Opensound'), (6, '相思種籽', '田希仁'), (7, "S'enfuir par les toits", 'Skabe'), (8, 'Take Me (To The Moon)', 'Ian Asher & D A N N Y'), (10, 'Double Apple', 'David Cutter Music'), (12, 'Dame Tu Querer', 'Ramon Chicharron'), (13, 'Red Room', 'Hiatus Kaiyote'), (14, 'Jazz Blue', 'Wallvas'), (16, "AKON'S BEAUTIFUL DAY", 'Akon'), (17, 'All Yours - Instrumental', 'Tyler Herwig'), (18, '天気の良い日は街へ', '田中芳典'), (19, 'VASI ( V A )', 'Dastian'), (20, 'Afternoon Jazz', 'Ember')]
SOUNDS = [{"rank": r, "t": t, "a": a, "inApp": False} for r, t, a in _SND]   # top 15 music tracks (sound effects/stock jingles skipped)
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
