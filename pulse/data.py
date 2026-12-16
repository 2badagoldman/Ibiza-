#!/usr/bin/env python3
"""IBIZA daily hit list ("Pulse") per DJ, refreshed every day by the research agent.  Branch `pulse`, file pulse/pulse.json.

The app reads this live through /api/pulse (no deploy needed). Refresh (daily) = edit LANES below, set WEEK to today's date,
run `python3 pulse/data.py`, commit, push to branch `pulse` ONLY (never main: main auto-deploys prod).

Status per song:
  new  = broke out in the last ~7 days (charts debut / TikTok / fresh release)  -> slotted early in every set
  hot  = big right now and still climbing or holding                    -> played often
  core = proven fan favourite this season                               -> steady rotation
  cool = fading (fans moving on, season over)                           -> rests, plays rarely
Never delete a song that fans still love: move it new -> hot -> core -> cool.
Rules (Dan): fan-proven hits first; Americans + kids first on general DJs; Kids DJ = kid-safe only;
peer-level, recognisable songs; must-plays (Dilemma, International Love, Go Low, Naija classics,
Afrobeats musts) are owned by other build steps and are NOT listed here.
Aliases: "@pop:8" pulls the top 8 non-cool songs of lane pop (new first, then hot, then core).
"""
import json, os, re, sys, datetime

WEEK = "2026-12-16"
SOURCES = [
    "Spotify daily charts via kworb, read Dec 16 via web (Lizzy's Chrome not connected): Nigeria Dec 14 (EF Moon Me Gan Gan #1, BNXN If You Like #2, Terry Apala Mushin +2, Peruzzi INFERNO +2; Asake Wa +14, BNXN Eja Meja +8, Wizkid Jogodo +7, Blaqbonez PRESSURE/Chanel +7, TxC Nakupenda +7; Zinoleesky Loner -15, FOLA swagged out -9), US Dec 14 (Christmas top 19; VOGUE +10, the cure +10, stupid song +11, Steve Lacy nothing +12 / the feeling +15, Whiskey Myers +10, Ashe +8, Housewife +8), Global Dec 14 (Wham! #1; Ashe Stop The Wedding! #5, BbY WOW #9, Justice #10, the cure +10, Love is Blind +34, Radiohead Creep +20, Coming Up Roses +19, Mr. Brightside +17, BTS SWIM +14, Olivia Dean So Easy +13)",
    "tokchart TikTok worldwide Dec 16 2026 (Wham!, Mariah, Cochita Consentida, GDEE Alice, EF Moon Me Gan Gan, Boom Clap, zunro studio Mohabbat Si Zamana Si (skipped: studio project), Grizzy Bub ULTI AGAD +82%, Ishqa, Bonito Bonito)",
    "IBIZA /api/pulse?op=report Dec 16 21:50 UTC: chart heat per lane (adds Mr Eazi Sugar Daddy, Stephen Wilson Jr. I'm a Song, Elevation Worship & Chris Brown Trust In God, Navjot Ahuja Khat, Sai Abhyankkar FA FA FA); crowd plays afrobeats 173, ibiza 71, china 39, india 32, hsm 30; no tune-outs or hooked songs yet",
    "Billboard Hot 100 dated Dec 19 2026, read Dec 15 on Lizzy's Chrome: Mariah #1 (24th week at #1), Wham! #2, Christmas fills the top 14; Don Toliver NITROUS week: VOGUE debuts #15, MSG #40, CENTERSTAGE #45, $100,000,000 #51, 2 Much $, Donchella, New Life (w/ Ye), Creme Brulee, Are You In Love?, Surreal, Company Pt. 4 (w/ Usher) all debut; ENHYPEN I Want You debut #93; re-entries Andy Williams Happy Holiday, Ed Sheeran & Elton Merry Christmas, Donny Hathaway This Christmas; falling: Housewife, Stupid Song, Flower In A Hurricane, Jaded, Expectations",
    "Spotify daily charts via kworb, read Dec 15 via web: Nigeria Dec 13 (EF Moon Me Gan Gan #1, BNXN If You Like #2, Olamide & FOLA Jaiye #3, No Limit Hello #4; Zinoleesky Loner +19, Banku Riddim +14, Zlatan 9-5 +11, Asake Nzaza +8, Victony TWIN +4; Davido B4 B4 -6, Kidd Carder Oh My -3), US Dec 13 (Christmas top 28, Bing Crosby +3, Vince Guaraldi +3, Olivia Rodrigo the cure +4, Steve Lacy nothing +4; Ella Langley Choosin' Texas -7, VOGUE -7, Justice -5), Global Dec 13 (Wham! #1, Chris Rea +5, Sweater Weather +5, Gigi Perez +7, BTS SWIM +6; VOGUE -10, Die With A Smile -5)",
    "tokchart TikTok worldwide Dec 15 2026 (Nico Salas Cochita Consentida #1, Mariah, GDEE Alice, Wham!, Boom Clap, EF Moon Me Gan Gan, Grizzy Bub ULTI AGAD, Bonito Bonito, zunro studio Mohabbat Si Zamana Si (skipped: studio project), Yasmin Sensação)",
    "IBIZA /api/pulse?op=report Dec 15 21:50 UTC: chart heat per lane (adds Sushin Shyam & Yung Raja Killin' 'em, Tony Kakkar Akhiyan Unplugged; NMIXX/Hearts2Hearts climbing on K-pop); crowd plays afrobeats 142, ibiza 73, china 41, india 33, hsm 31; no tune-outs or hooked songs yet",
    "Spotify daily charts via kworb, read Dec 14 via web (Lizzy's Chrome not connected): Nigeria Dec 12 (EF Moon Me Gan Gan #1, BNXN If You Like #2, Zlatan/Shoday/Peruzzi 9-5 +23, Abefe Money +10, Victony & FOLA TWIN +7, Asake Remember +7; No Limit Hello, FOLA swagged out, Tempoe, MANYA, PRESSURE falling after debut), US Dec 12 (Christmas top 21, Springsteen +15, Elton John +11, Jackson 5 I Saw Mommy Kissing Santa Claus +13, Laufey +17; Olivia Rodrigo the cure -17, Housewife -14, VOGUE -10), Global Dec 12 (Wham! #1, Christmas surge: Chris Rea +33, Eagles +38, Carol of the Bells +37, Deck The Hall +45, Ed Sheeran & Elton +40; Felipe e Rodrigo Pós +20)",
    "tokchart TikTok worldwide Dec 14 2026 (Mariah, Wham!, GDEE Alice, Cochita Consentida, Boom Clap, Resenha dos Amigos 2.0, Bonito Bonito, SuaveRenzo & Muddy2Oppy BUMPIN new, Yasmin Sensação, Grizzy Bub ULTI AGAD new)",
    "IBIZA /api/pulse?op=report Dec 14 21:50 UTC: chart heat per lane (adds KAROL G Coleccionando Heridas, Bulin 47 Dame Hombro, Cameron Whitcomb Kingdom of Fear, Anne Wilson Christmas, Josh Wilson, Anirudh One Sun One Moon/Hangova, Wizkid & Drake Come Closer); crowd plays afrobeats 146, ibiza 76, china 42, india 34, hsm 32; no tune-outs or hooked songs yet",
    "Spotify daily charts via kworb, read Dec 13 via web (Lizzy's Chrome not connected): Nigeria Dec 11 (EF Moon Me Gan Gan #1; debuts No Limit Hello #2, FOLA swagged out #4, Tempoe LISTEN TO MY VOICE #11, scottyolorin MANYA #13, Blaqbonez PRESSURE $$$ #18, 30BG Oh Bebe #24, Teni AROMANCIA #44; Zinoleesky Omo Ologo -15, Rema Feel Alright -15), US Dec 11 (Brenda Lee #1, Christmas top 12, Justice Flower In A Hurricane +7, Elton John Step Into Christmas +22, Springsteen Santa Claus Is Comin' to Town +23, Justice My Only Vice debut; Don Toliver MSG -16), Global Dec 11 (Wham! #1, Justice My Only Vice debut #38, Resenha 011 +13, Shakin' Stevens +23, Billie Jean +12; Ravyn Lenae -12)",
    "tokchart TikTok worldwide Dec 13 2026 (Mariah, Wham!, Cochita Consentida, GDEE Alice, Yasmin Sensação Deixa Eu Te Chamar De Meu Amor new, Boom Clap, cinta si sokolil, BbY WOW, Bonito Bonito)",
    "IBIZA /api/pulse?op=report Dec 13 21:50 UTC: chart heat per lane (No Limit Hello 100 on Afrobeats, Justice Flower In A Hurricane 96 on pop); crowd plays afrobeats 151, ibiza 78, china 43, hsm 33, india 26; no tune-outs or hooked songs yet",
    "Spotify daily charts via kworb, read Dec 12 via web (Lizzy's Chrome not connected): Nigeria Dec 10 (EF Moon Me Gan Gan #1, Terry Apala Mushin +11 to #9, Kidd Carder Oh My #4, Abefe Ire #7; Zinoleesky Loner #49, Banku Riddim #50 fading), US Dec 10 (Brenda Lee #1, Christmas top 8, Jonas Brothers Like It's Christmas +13, Burl Ives Rudolph +11, Kelly & Ariana +8), Global Dec 10 (Wham! #1, Neton Vega Olimpo +11, Bieber Beauty And A Beat +7, FINNEAS My Moon My Man +22, Rey Quinto ATRAVESAO +10; Ravyn Lenae -17, Gigi Perez -9)",
    'tokchart TikTok worldwide Dec 12 2026 (Wham!, Mariah, Cochita Consentida, GDEE Alice, Boom Clap, cinta si sokolil, Bonito Bonito, Babydoll, Resenha dos Amigos 2.0, Coming Up Roses); Ishqa dropped out',
    'New Music Friday Dec 11 2026 (ratingsgamemusic): Jack Harlow & BNYX MOTION, Rich The Kid & Rema When I Go, Chainsmokers I Will Wait For You, Justice GTA VI score',
    'IBIZA /api/pulse?op=report Dec 12 21:48 UTC: chart heat per lane (adds Kabza Abalele, Alicia Keys, Taylor Swift I Knew It I Knew You, Luke Combs Be By You, Peso Pluma daño, KATSEYE Gabriela, Forrest Frank, Bollywood Aeroplane/Tere Bina/Saiyaara); crowd plays afrobeats 156, ibiza 81, china 45, hsm 34, india 27; no tune-outs or hooked songs yet',
    "Spotify daily charts via kworb, read Dec 11 via web (Lizzy's Chrome not connected): Nigeria Dec 9 (EF Moon Me Gan Gan #1, Seyi Vibez BACK 2 U +3, FOLA attention! +7, Burna Boy 23 +11, Seyi Vibez ILOME +5, Asake MCBH +3; Zinoleesky Loner -11, Banku Riddim -4), US Dec 8 (Christmas top 4, Paul McCartney +7, Bieber Mistletoe +5, Drake Headlines +16, Hold On We're Going Home +43, Laufey Santa Baby +28), Global Dec 8 (Ravyn Lenae +7, Gigi Perez +11, JLo On The Floor +69, Chainsmokers Closer +45, Dua Lipa Training Season +28, Anuel AA Amanece +19, Fuerza Regida La Noche Perfecta debut)",
    "tokchart TikTok worldwide Dec 11 2026 (Cochita Consentida, Mariah, GDEE Alice, Wham!, Boom Clap, Babydoll, Bonito Bonito, Ishqa (Dar-E-Nijaat) new, cinta si sokolil, Fuerza Regida Por Mujeres Cómo Tú new); Dilruba Dilnasheen dropped out",
    "IBIZA /api/pulse?op=report Dec 11 21:50 UTC: chart heat per lane; crowd plays afrobeats 161, ibiza 78, china 46, hsm 35, india 28; no tune-outs or hooked songs yet",
    "Spotify daily charts via kworb, read Dec 10 via web (Lizzy's Chrome not connected): Nigeria Dec 8 (Kidd Carder & Mavo Big Bum Bum +5 to #4, Abefe Money +14, Double Gee2x Ore Agbako +18, Young Jonn Glass in the Air +16, Asake Wa +18, Rema FUN +11; Zinoleesky Activate/Sisi Eko/Fast Fast falling), US Dec 8 (Christmas top 4, Paul McCartney +7, Noah Kahan Willing and Able +8, The Killers Mr. Brightside), Global Dec 8 (Gigi Perez Sailor Song +11, Ravyn Lenae +7, P!nk, Iris, Treat You Better, DG Resenha 011)",
    "tokchart TikTok worldwide Dec 9-10 2026 (Wham!, Mariah, Cochita Consentida, GDEE Alice, Boom Clap, Bonito Bonito, BbY WOW, cinta si sokolil, Babydoll, Dilruba Dilnasheen)",
    "IBIZA /api/pulse?op=report Dec 10 21:48 UTC: chart heat per lane (adds KAGE Right Now, Zee Nxumalo Ngithathiwe, Ozuna x De La Rose Malas Ideas, TXT Angel Bite, Rey Quinto Increible); crowd plays afrobeats 167, ibiza 79, china 48, hsm 37; no tune-outs or hooked songs yet",
    "Spotify daily charts via kworb, read Dec 9 via web (Lizzy's Chrome not connected): Nigeria Dec 7 (EF Moon Me Gan Gan +3 to #1, Kidd Carder & Mavo Big Bum Bum +10 to #9, Zinoleesky & Qing Madi Sisi Eko debut, scottyolorin ROCKSTAR/RANGE ROVER +8), US Dec 6 (Bublé Holly Jolly +4, Eartha Kitt +7, Malcolm Todd +5), Global Dec 6 (Katy Perry The One That Got Away, Sweater Weather +6, Ravyn Lenae Love Me Not)",
    "tokchart TikTok worldwide Dec 9 2026 (Wham!, Mariah, Cochita Consentida, GDEE Alice, Boom Clap, Bonito Bonito, BbY WOW, Henrique Raul cinta si sokolil, Babydoll, Dilruba Dilnasheen); Yakap 2018 + Resenha dos Amigos 2.0 dropped out",
    "New songs week of Dec 7-13 2026: Lana Del Rey Calico Christmas, LISA Christmas Came Early, Sienna Spiro The End of the World, Monaleo Parking Lot Pimpin, Joel Corry U Remind Me, Alan Walker/Khalid/ERA SOLITAIRE",
    "IBIZA /api/pulse?op=report Dec 9 21:49 UTC: chart heat per lane; crowd plays afrobeats 173, china 49, hsm 38; no tune-outs or hooked songs yet",
    "Billboard Hot 100 dated Dec 12 2026, read Dec 8 on Lizzy's Chrome (Mariah back to #1, Christmas wave fills the top 15; debuts Kanye West Out Of My Mind, Carly Rae Jepsen Run Away With Me, Elton John & CMAT Step Into Christmas, FINNEAS My Moon My Man)",
    "Spotify daily charts via kworb, read Dec 8 on Lizzy's Chrome: Global Dec 6 (Wham! #1, GDEE Alice + Vince Guaraldi debuts, Queen Thank God It's Christmas +60), US Dec 6 (Brenda Lee #1), Nigeria Dec 6 (BNXN If You Like #1, EF Moon Me Gan Gan +20 to #4, Zinoleesky Banku Riddim/Activate, Zaylevelten Style)",
    "tokchart TikTok worldwide Dec 8 2026 (Wham!, Mariah, Cochita Consentida, Boom Clap, Bonito Bonito, GDEE Alice, Resenha dos Amigos 2.0, Babydoll, Yakap 2018, Coming Up Roses)",
    "IBIZA /api/pulse?op=report Dec 8 21:50 UTC: chart heat per lane; crowd plays afrobeats 178, china 51, hsm 39; no tune-outs or hooked songs yet",
    "Spotify daily charts via kworb, read Dec 7 2026 on Lizzy's Chrome: Global Dec 6 (Wham! #1, Christmas wave, CODE KUNST x Jung Kook, GDEE Alice debut), US Dec 6 (Brenda Lee #1, Don Toliver NITROUS cooling), Nigeria Dec 5 (BNXN If You Like #1, Zinoleesky album debut, EF Moon climbing)",
    "tokchart TikTok worldwide Dec 7 2026 (Mariah, Wham!, Resenha dos Amigos 2.0, Boom Clap, Cochita Consentida, Bonito Bonito, GDEE Alice, Coming Up Roses, Babydoll, Dilruba Dilnasheen)",
    "IBIZA /api/pulse?op=report Dec 7 21:50 UTC: chart heat per lane; crowd plays afrobeats 184, china 53, hsm 40; no tune-outs or hooked songs yet",
    "tokchart TikTok worldwide Dec 5-6 2026 (Mariah #1, Wham!, Conan Gray Heather, Nico Salas Cochita Consentida, Dilruba Dilnasheen, Bonito Bonito, Babydoll, BbY WOW, Prince Royce Rechazame); read Dec 6 via web (Lizzy's Chrome offline)",
    "Billboard Hot 100 dated Dec 5 2026 still current (Ella Langley Choosin' Texas #1 30th week; 6 Christmas songs in top 10); Dec 12 chart publishes Dec 8",
    "IBIZA /api/pulse?op=report Dec 6 21:47 UTC: chart heat per lane (YouTube/Apple/Deezer); crowd plays afrobeats 190, china 55, hsm 42; no tune-outs or hooked songs yet",
    "Billboard Hot 100 dated Dec 5 2026 (Ella Langley #1; debuts Travis Scott, Cardi B, Playboi Carti, Lainey Wilson, Dua Lipa 'Go Easy'); read Dec 5 via web search (Lizzy's Chrome offline)",
    "tokchart TikTok worldwide Dec 5 2026 05:01 UTC (Boom Clap #1, Babydoll, Brenda Lee, Wham! in top 10)",
    "New Music Friday Dec 4 2026: Don Toliver NITROUS album (VOGUE, $100,000,000, CENTERSTAGE)",
    "IBIZA /api/pulse?op=report Dec 5 21:49 UTC: chart heat per DJ; no fan tune-outs or hooked songs yet",
    "Spotify daily charts via kworb (read Dec 4 2026 evening on Lizzy's Chrome): US Dec 3, Nigeria Dec 2, South Africa Dec 2",
    "tokchart TikTok trending audios worldwide Dec 4 2026 05:01 UTC (Boom Clap #1)",
    "IBIZA /api/pulse?op=report Dec 4 21:50 UTC: chart heat per DJ (YouTube/Apple/Deezer tags); no fan tune-outs yet",
    "Billboard Hot 100 + genre charts dated Dec 6 2026 (morning run)",
]

def L(status, *pairs):
    return [{"a": a, "t": t, "st": status} for a, t in pairs]

LANES = {
  "afrobeats":
    L("new", ("Mr Eazi", "Sugar Daddy"), ("TxC, Davido & Zlatan", "Nakupenda"), ("BNXN", "Online"))
    + L("hot", ("Zlatan, Shoday & Peruzzi", "9-5"), ("Victony & FOLA", "TWIN"), ("Rich The Kid & Rema", "When I Go"),
        ("OMAH LAY", "Bad Influence"), ("No Limit", "Hello"), ("FOLA", "swagged out"), ("Tempoe", "LISTEN TO MY VOICE"),
        ("scottyolorin", "MANYA"), ("Blaqbonez", "PRESSURE $$$"), ("Double Gee2x", "Ore Agbako"), ("Terry Apala", "Mushin"),
        ("FOLA", "attention!"), ("Burna Boy", "23"), ("Seyi Vibez", "ILOME"), ("Asake", "MCBH"),
        ("Kidd Carder & Mavo", "Big Bum Bum"), ("scottyolorin", "ROCKSTAR/RANGE ROVER"), ("Rema", "FUN"),
        ("Zaylevelten & Txmmyily", "Style"), ("EF Moon", "Me Gan Gan"), ("Abefe & Muyeez", "Ire"), ("Shoday", "WHITE LAMBO"),
        ("Olamide", "Alujon"), ("Asake", "WHY LOVE"), ("Rema & Wizkid", "Feel Alright"), ("Burna Boy", "Bigger"),
        ("Tems", "African Love Story"), ("Rema", "Velvet"), ("Rema", "TANZANIA"), ("Rema", "SUGA"), ("BNXN", "If You Like"),
        ("Olamide & FOLA", "Jaiye"), ("Seyi Vibez", "Back 2 U"), ("Asake", "Gratitude"), ("FOLA", "miss u ii (nriri)"),
        ("FOLA", "waf"), ("Peruzzi, Zlatan & Shoday", "INFERNO"), ("Rema", "Oh No"), ("Blaqbonez & Asake", "IKEBE 3000"),
        ("Davido, Mayorkun & FOLA", "B4 B4"), ("Asake", "Forgiveness"), ("Seyi Vibez", "GTA"), ("Sarz & BNXN", "Back Outside"),
        ("Young Jonn", "Elumelu"), ("Seyi Vibez", "VOLUME"), ("BNXN & Asake", "Eja Meja"),
        ("Victony, Don Toliver & Summer Walker", "Slick"), ("DJ Goja, Jason Derulo & Melody", "Mi Chico"),
        ("Dave & Tems", "Raindance"), ("Blaqbonez", "BIG PERFORMER"), ("Abefe", "Money"), ("Wizkid & Asake", "Jogodo"),
        ("Asake", "Remember"), ("BNXN & FOLA", "Very Soon"), ("Rema", "TEA"), ("Asake", "Nzaza"), ("Asake", "Wa"))
    + L("core", ("30BG", "Oh Bebe"), ("Teni", "AROMANCIA"), ("Kidd Carder & BNXN", "Oh My"), ("Young Jonn", "Glass in the Air"),
        ("Zinoleesky", "Omo Ologo"), ("Zinoleesky", "Banku Riddim"), ("Shakira & Burna Boy", "Dai Dai"),
        ("Blaqbonez & Asake", "Chanel"), ("Tyla", "Chanel"), ("FOLA & Ayra Starr", "Treat U Right"),
        ("Sleepy Hallow & Davido", "Sad Face"), ("Tyla", "Is It Love"), ("2Baba", "Permit Me"),
        ("Zinoleesky & Kizz Daniel", "Loner"))
    + L("cool", ("Zinoleesky", "Activate"), ("Zinoleesky & Qing Madi", "Sisi Eko"), ("Zinoleesky & Adekunle Gold", "Fast Fast")),
  "yoruba":
    L("hot", ("Zlatan, Shoday & Peruzzi", "9-5"), ("Double Gee2x", "Ore Agbako"), ("Terry Apala", "Mushin"), ("EF Moon", "Me Gan Gan"),
        ("Abefe & Muyeez", "Ire"), ("Olamide", "Alujon"), ("Seyi Vibez", "Back 2 U"), ("Seyi Vibez", "GTA"),
        ("Seyi Vibez", "VOLUME"), ("Olamide & FOLA", "Jaiye"), ("Asake", "Forgiveness"), ("Asake", "MCBH"),
        ("Seyi Vibez", "ILOME"), ("Abefe", "Money"), ("Asake", "Wa"))
    + L("core", ("Teni", "AROMANCIA"), ("Zinoleesky", "Omo Ologo"), ("Zinoleesky", "Banku Riddim"), ("Zinoleesky & Kizz Daniel", "Loner"))
    + L("cool", ("Zinoleesky", "Activate"), ("Zinoleesky & Qing Madi", "Sisi Eko"), ("Zinoleesky & Adekunle Gold", "Fast Fast")),
  "amapiano":
    L("new", ("Dj Smallz", "ZEP"), ("House Of ESAMA", "Askies I'm Sorry"), ("Diamond Platnumz, Xduppy & DJ Maphorisa", "Tse Monate"),
        ("Kabza De Small & Msaki", "Vukani"), ("DJ Maphorisa & Xduppy", "Sorry Batswadi Baka"),
        ("ShakaMan YKTV & Royal MusiQ", "Xigubu"))
    + L("hot", ("TxC", "Nakupenda"), ("Kabza De Small", "Abalele"), ("DJ Maphorisa", "MONEY CONSTANT"), ("Asake", "WHY LOVE"),
        ("DJ Zinhle", "Nayvee's Prayer"), ("Tman Xpress", "Remember"), ("Thatohatsi, Sjava & Shaunmusiq", "Ama hem hem"),
        ("W4DE & Royal MusiQ", "TEZE"), ("Mihlali The Guy", "Wo Lo"), ("DJ Zinhle", "Baba Yilwa"),
        ("Royal MusiQ", "H's On The Table"), ("Empro", "Polo"), ("Focalistic", "Gumba Fire"), ("Zee Nxumalo", "Ngithathiwe"))
    + L("core", ("Sam Deep", "Shela"), ("DJ Maphorisa", "Abantwana Bakho")),
  "hiphop":
    L("new", ("Don Toliver", "Are You In Love?"), ("Don Toliver & Ye", "New Life"), ("Don Toliver & The-Dream", "2 Much $"),
        ("Don Toliver", "Donchella"), ("Don Toliver & YoungBoy Never Broke Again", "Creme Brulee"))
    + L("hot", ("Drake, Don Toliver & Yebba", "Cold Shoulder"), ("Monaleo", "Parking Lot Pimpin"), ("Rich The Kid & Rema", "When I Go"),
        ("Travis Scott", "RHYNO"), ("Cardi B", "AH HA"), ("Lil Baby", "Dead Fresh"),
        ("Don Toliver, FKA twigs & Tame Impala", "VOGUE"), ("Don Toliver", "CENTERSTAGE"), ("Don Toliver", "$100,000,000"),
        ("Drake", "Janice STFU"), ("Travis Scott", "Burn This Shit Down"), ("Don Toliver", "E85"),
        ("BigXthaPlug & Ella Langley", "Hell At Night"), ("Dave & Tems", "Raindance"), ("Playboi Carti", "Ahh Yea"),
        ("Drake & Don Toliver", "Solar Eclipse"), ("Drake", "Headlines"), ("Drake", "Quebec"), ("Gunna", "Count Up"),
        ("Megan Thee Stallion", "Thin Ice"), ("BigXthaPlug", "Give It All"), ("Belly Gang Kushington & 21 Savage", "WTF GOIN"),
        ("Dolly Babe & Megan Thee Stallion", "Pink Blush"), ("Don Toliver & SZA", "MSG"), ("Don Toliver", "Party With The Boys"))
    + L("core", ("Jack Harlow & BNYX", "MOTION"), ("Kanye West", "Out Of My Mind"), ("Cardi B", "Don't Chart"),
        ("Zeddy Will", "Bow Bow Bow"), ("Kanye West", "Touch the Sky"), ("Mozzy & Iamsu!", "Famous"),
        ("Lil Baby", "Mr. Do Something"), ("J. Cole", "No Role Modelz"), ("Drake & Majid Jordan", "Hold On, We're Going Home"),
        ("Drake, Wizkid & Kyla", "One Dance"), ("French Montana & Swae Lee", "Unforgettable"),
        ("Kanye West & Dwele", "Flashing Lights"), ("J. Cole & Miguel", "Power Trip"),
        ("A Boogie Wit da Hoodie", "Still Think About You"), ("Wizkid & Drake", "Come Closer")),
  "rnb":
    L("new", ("Don Toliver & Usher", "Company, Pt. 4"), ("Don Toliver & SAILORR", "Surreal"))
    + L("hot", ("OMAH LAY", "Bad Influence"), ("Jhené Aiko & Kendrick Lamar", "So Good"), ("Season 25", "Shotta's."),
        ("Bruno Mars", "I Just Might"), ("Tems", "What You Need"), ("KAGE", "Right Now"), ("Olivia Dean", "Man I Need"),
        ("Steve Lacy", "nothing"), ("Steve Lacy", "The Feeling"), ("Olivia Dean", "So Easy (To Fall In Love)"),
        ("Leon Thomas", "Trophy"), ("Daniel Caesar", "Who Knows"), ("Rod Wave", "Dope Girl"), ("Durand Bernarr", "My Life"),
        ("Victony, Don Toliver & Summer Walker", "Slick"))
    + L("core", ("Ravyn Lenae", "Love Me Not"), ("The Weeknd", "Wicked Games"), ("Alicia Keys", "If I Ain't Got You"),
        ("Kehlani", "Folded"), ("Miguel", "Sure Thing"), ("SZA", "Snooze"), ("The Weeknd", "Blinding Lights"),
        ("TLC", "No Scrubs"), ("USHER, Lil Jon & Ludacris", "Yeah!"), ("Chris Brown", "Residuals"),
        ("Luther Vandross", "Never Too Much")),
  "pop":
    L("new", ("ENHYPEN", "I Want You"), ("Olivia Dean", "So Easy (To Fall In Love)"), ("Steve Lacy", "the feeling"))
    + L("hot", ("The Chainsmokers", "I Will Wait For You"), ("Justice & The Weeknd", "My Only Vice"),
        ("Taylor Swift", "I Knew It, I Knew You"), ("Sienna Spiro", "The End of the World"), ("Slayyyter", "brand new chanel$"),
        ("GDEE", "Alice"), ("Olivia Rodrigo", "deja vu"), ("Justin Bieber & Nicki Minaj", "Beauty And A Beat"),
        ("FINNEAS", "My Moon My Man"), ("Katy Perry", "The One That Got Away"), ("Lady Gaga & Bruno Mars", "Die With A Smile"),
        ("Olivia Rodrigo & Chappell Roan", "Expectations"), ("KATSEYE", "Animal"), ("Ariana Grande", "petal"),
        ("Dua Lipa", "Go Easy"), ("Bruno Mars", "Risk It All"), ("Justice, Tame Impala & SZA", "Flower In A Hurricane"),
        ("Olivia Rodrigo", "the cure"), ("Olivia Rodrigo", "stupid song"), ("Malcolm Todd", "Earrings"),
        ("Tate McRae", "Housewife"), ("Ashe", "Stop The Wedding!"), ("Olivia Dean", "Man I Need"), ("ADÉLA", "Nicole Kidman"),
        ("Ariana Grande", "hate that i made you love me"), ("Tame Impala & JENNIE", "Dracula"), ("Taylor Swift", "Patient Zero"),
        ("SIENNA SPIRO", "Great Expectation"), ("Jamie Miller", "Babydoll"), ("sombr", "back to friends"),
        ("Olivia Rodrigo", "drop dead"), ("Charli xcx", "Boom Clap"), ("ADÉLA", "Ain't In LA"), ("Noah Kahan", "Draw You Out"),
        ("Steve Lacy", "nothing"), ("Temper City", "Self Aware"), ("Radiohead", "Creep"), ("Gigi Perez", "Sailor Song"),
        ("The Killers", "Mr. Brightside"), ("Shawn Mendes", "Treat You Better"), ("Harry Styles", "Coming Up Roses"))
    + L("core", ("Carly Rae Jepsen", "Run Away With Me"), ("Noah Kahan", "Willing and Able"), ("CODE KUNST & Jung Kook", "Love is Blind"),
        ("Harry Styles", "Sign of the Times"), ("The Police", "Every Breath You Take"), ("Arctic Monkeys", "I Wanna Be Yours"),
        ("Billie Eilish", "BIRDS OF A FEATHER"), ("Ravyn Lenae", "Love Me Not"), ("Bella Kay", "iloveitiloveitiloveit"),
        ("PinkPantheress & Zara Larsson", "Stateside"), ("Taylor Swift", "The Fate of Ophelia"), ("Dominic Fike", "Babydoll"),
        ("Justin Bieber", "DAISIES"), ("The Black Eyed Peas", "Pump It"), ("Alex Warren", "Ordinary"), ("Djo", "End of Beginning"),
        ("The Neighbourhood", "Sweater Weather"), ("P!nk & Nate Ruess", "Just Give Me a Reason"), ("The Goo Goo Dolls", "Iris"),
        ("Dua Lipa", "Training Season"), ("The Chainsmokers & Halsey", "Closer"), ("OneRepublic", "Counting Stars"),
        ("Ariana Grande", "Into You"), ("Jennifer Lopez & Pitbull", "On The Floor"), ("Michael Jackson", "Billie Jean"))
    + L("cool", ("JADE", "Angel of My Dreams"), ("Conan Gray", "Heather"), ("Teddy Swims", "What More Can I Say")),
  "country":
    L("new", ("Miranda Lambert & Ella Langley", "Snakeskin Boots"), ("Ella Langley", "Loving Life Again"),
        ("Ella Langley", "weren't for the wind"), ("Stephen Wilson Jr. & Chris Stapleton", "I'm a Song"))
    + L("hot", ("Cameron Whitcomb", "Kingdom of Fear"), ("Taylor Swift", "I Knew It, I Knew You"), ("Luke Combs", "Be By You"),
        ("Ella Langley & Morgan Wallen", "I Can't Love You Anymore"), ("Ella Langley", "Choosin' Texas"),
        ("Stella Lefty", "Boston"), ("Koe Wetzel & Ella Langley", "Jaded"), ("Ella Langley", "Be Her"),
        ("Whiskey Myers", "Broken Window Serenade"), ("Morgan Wallen", "I Got Better"), ("Morgan Wallen", "Last Thing You Need"),
        ("Morgan Wallen", "Been By Now"), ("Zach Bryan", "Lies"), ("Cody Johnson", "Take Me Back"),
        ("Luke Combs", "Rethink Some Things"), ("BigXthaPlug & Ella Langley", "Hell At Night"), ("Lainey Wilson", "Just A Woman"),
        ("Lainey Wilson & John Mayer", "Phone, Keys, Wallet"), ("Corey Kent", "Empty Words"), ("Dan + Shay", "Say So"),
        ("Hudson Westbrook", "Painted You Pretty"), ("Stella Lefty & Vincent Mason", "Something To Lose"),
        ("Treaty Oak Revival", "Missed Call"))
    + L("core", ("Ella Langley & Riley Green", "you look like you love me"), ("Riley Green", "Worst Way"), ("Brooks & Dunn", "Neon Moon"),
        ("Shaboozey", "Cowgirl"), ("Jelly Roll", "Hands Up"))
    + L("cool", ("Riley Green", "Think You Drunk")),
  "latin":
    L("new", ("Anuel AA", "Vuelve"), ("Myke Towers & Rauw Alejandro", "Tremendo Desastre"), ("KAROL G", "Coleccionando Heridas"))
    + L("hot", ("Ozuna & De La Rose", "Malas Ideas"), ("Anuel AA & Haze", "Amanece"), ("DG & Batidão Stronda", "Resenha 011"),
        ("Nico Salas", "Cochita Consentida"), ("Anuel AA & De La Rose", "Sexo Nama"),
        ("Anuel AA, Cosculluela & Chris Jedi", "LOS DIABLOS"), ("Anuel AA & Ovy On The Drums", "NEBLINA"), ("KAROL G", "BbY WOW"),
        ("Bad Bunny", "DtMF"), ("Bad Bunny", "BAILE INoLVIDABLE"), ("Bad Bunny", "EoO"), ("Fuerza Regida", "Suzuki"),
        ("KAROL G & Drake", "Ahi"), ("Omar Courtz", "Koko"), ("Neton Vega & Fuerza Regida", "Olimpo"),
        ("Thiago Navarro Music", "Bonito, Bonito"),
        ("El Bogueto, Anuel AA, Fuerza Regida & Yung Beef", "Cuando No Era Cantante RMX"),
        ("Rey Quinto & Peso Pluma", "ATRAVESAO"))
    + L("core", ("Bad Bunny", "NUEVAYoL"), ("KAROL G", "Si Antes Te Hubiera Conocido"), ("Prince Royce", "Rechazame"),
        ("Danny Ocean", "Me Rehúso"), ("Grupo Frontera", "un x100to")),
  "reggaeton":
    L("new", ("Anuel AA", "Vuelve"), ("Myke Towers & Rauw Alejandro", "Tremendo Desastre"), ("KAROL G", "Coleccionando Heridas"),
        ("Bulin 47", "Dame Hombro"))
    + L("hot", ("Ozuna & De La Rose", "Malas Ideas"), ("Anuel AA & Haze", "Amanece"),
        ("Anuel AA, Cosculluela & Chris Jedi", "LOS DIABLOS"), ("Anuel AA & Ovy On The Drums", "NEBLINA"),
        ("Anuel AA, Blessd & Wisin", "INSTAGRAM"), ("Anuel AA & De La Rose", "Sexo Nama"), ("KAROL G", "BbY WOW"),
        ("Bad Bunny", "BAILE INoLVIDABLE"), ("Omar Courtz", "Koko"), ("Bad Bunny", "Callaita"), ("KAROL G & Drake", "Ahi"),
        ("Bad Bunny", "DtMF"), ("El Bogueto, Anuel AA, Fuerza Regida & Yung Beef", "Cuando No Era Cantante RMX")),
  "regional":
    L("new", ("Fuerza Regida", "Sentimental"), ("Fuerza Regida", "El Próximo Viernes"), ("Fuerza Regida", "Que No Quede Huella"))
    + L("hot", ("Rey Quinto & Tito Double P", "Increíble"), ("Fuerza Regida", "Es De Tejas"), ("Fuerza Regida", "Y Todo Para Qué"),
        ("Natanael Cano", "OLIVIA LA FLAKA"), ("Grupo Firme", "El Beneficio De La Duda"), ("Peso Pluma", "daño"),
        ("Fuerza Regida & Neton Vega", "La Noche Perfecta"), ("Fuerza Regida", "Por Mujeres Cómo Tú"),
        ("Rey Quinto & Peso Pluma", "ATRAVESAO"), ("Luis Miguel", "Mi Gran Amor"), ("Fuerza Regida", "Suzuki"),
        ("Neton Vega & Fuerza Regida", "Olimpo"), ("Natanael Cano", "Mar Azul"), ("Los Dos de Tamaulipas", "Ayudame"),
        ("Oscar Maydon & Fuerza Regida", "Tu Boda"), ("Fuerza Regida", "Marlboro Rojo"), ("Lenin Ramírez", "Todo Lo Fue"))
    + L("core", ("Carín León", "Que Vuelvas"), ("Grupo Frontera", "un x100to")),
  "house":
    L("new", ("Sonny Fodera & Becky Hill", "Say Something"), ("Prospa", "Free Your Mind"), ("Bebe Rexha & Faithless", "New Religion"),
        ("Disco Lines & Tinashe", "No Broke Boys"), ("LATIN MAFIA", "Te Estoy Correteando"), ("Kolter & FISHER", "Hey Everybody"))
    + L("hot", ("The Chainsmokers", "I Will Wait For You"), ("Joel Corry", "U Remind Me"), ("Alan Walker, Khalid & ERA", "SOLITAIRE"),
        ("Justice & The Weeknd", "My Only Vice"), ("Imael Angel & Cali Bee", "BAD TIMES"), ("Cloonee", "Good Girl"),
        ("HUGEL", "Movin' To The Sun"), ("SIDEPIECE & 95 South", "Can I Ride"), ("Tame Impala & JENNIE", "Dracula"),
        ("ZXKAI & slxughter", "No Batidao"), ("HUGEL & SOLTO", "Jamaican (Bam Bam)"), ("ANOTR & 54 Ultra", "Talk To You"),
        ("Tame Impala", "Loser"), ("Prospa & Cloonee", "Want Need Love"), ("KATO & Jon", "Turn The Lights Off"),
        ("Justin Bieber", "Beauty And A Beat"))
    + L("core", ("Daft Punk", "One More Time"), ("Avicii", "Wake Me Up"), ("Jennifer Lopez & Pitbull", "On The Floor"))
    + L("cool", ("Chris Grey, R3BEL & Kryd", "Let The Light In")),
  "christmas":
    L("new", ("Andy Williams", "Happy Holiday / The Holiday Season"), ("Dean Martin", "Silver Bells"))
    + L("hot", ("The Jackson 5", "I Saw Mommy Kissing Santa Claus"), ("Bing Crosby", "Do You Hear What I Hear?"),
        ("Darlene Love", "All Alone on Christmas"), ("LISA", "Christmas Came Early"), ("Lana Del Rey", "Calico Christmas"),
        ("Bruce Springsteen", "Santa Claus Is Comin' to Town"), ("Elton John & CMAT", "Step Into Christmas"),
        ("Queen", "Thank God It's Christmas"), ("Bing Crosby", "White Christmas"), ("Frank Sinatra", "Jingle Bells"),
        ("Bing Crosby & The Andrews Sisters", "Mele Kalikimaka"), ("The Beach Boys", "Little Saint Nick"),
        ("The Jackson 5", "Santa Claus Is Coming To Town"), ("Gwen Stefani & Blake Shelton", "You Make It Feel Like Christmas"),
        ("Ed Sheeran & Elton John", "Merry Christmas"), ("Stevie Wonder", "What Christmas Means To Me"),
        ("Laufey", "Winter Wonderland"), ("Laufey", "Santa Baby"), ("Jonas Brothers", "Like It's Christmas"),
        ("Frank Sinatra", "Have Yourself A Merry Little Christmas"), ("Vince Guaraldi Trio", "Christmas Time Is Here"),
        ("Sabrina Carpenter", "A Nonsense Christmas"), ("Chris Rea", "Driving Home for Christmas"),
        ("Shakin' Stevens", "Merry Christmas Everyone"), ("Bleachers", "Merry Christmas, Please Don't Call"),
        ("Coldplay", "Christmas Lights"), ("Chuck Berry", "Run Rudolph Run"), ("Paul McCartney", "Wonderful Christmastime"),
        ("Olivia Rodrigo", "take me home (4 christmas)"), ("John Lennon & Yoko Ono", "Happy Xmas (War Is Over)"),
        ("Band Aid", "Do They Know It's Christmas?"), ("Brenda Lee", "Rockin' Around The Christmas Tree"),
        ("Mariah Carey", "All I Want for Christmas Is You"), ("Bobby Helms", "Jingle Bell Rock"), ("Wham!", "Last Christmas"),
        ("Andy Williams", "It's the Most Wonderful Time of the Year"), ("Ariana Grande", "Santa Tell Me"),
        ("Kelly Clarkson", "Underneath the Tree"), ("Dean Martin", "Let It Snow! Let It Snow! Let It Snow!"),
        ("The Ronettes", "Sleigh Ride"), ("Darlene Love", "Christmas (Baby Please Come Home)"),
        ("Nat King Cole", "The Christmas Song"), ("José Feliciano", "Feliz Navidad"),
        ("Michael Bublé", "It's Beginning to Look a Lot like Christmas"), ("Sia", "Snowman"), ("Justin Bieber", "Mistletoe"),
        ("Kelly Clarkson & Ariana Grande", "Santa, Can't You Hear Me"), ("Michael Bublé", "Holly Jolly Christmas"),
        ("Eartha Kitt", "Santa Baby"), ("Eagles", "Please Come Home for Christmas"),
        ("Perry Como & The Fontane Sisters", "It's Beginning to Look a Lot Like Christmas"),
        ("Gene Autry", "Here Comes Santa Claus"), ("Frank Sinatra", "Let It Snow! Let It Snow! Let It Snow!"),
        ("Burl Ives", "Rudolph The Red-Nosed Reindeer"), ("John Williams", "Carol of the Bells"),
        ("Elvis Presley", "Blue Christmas"), ("Donny Hathaway", "This Christmas"), ("Pentatonix", "Hallelujah"),
        ("Nat King Cole", "Deck The Hall"))
    + L("core", ("The Drifters", "White Christmas"), ("Burl Ives", "A Holly Jolly Christmas"), ("The Pogues", "Fairytale of New York"),
        ("Mariah Carey", "Christmas (Baby Please Come Home)"), ("Britney Spears", "My Only Wish (This Year)"),
        ("Taylor Swift", "Christmas Tree Farm"), ("Darlene Love", "Winter Wonderland")),
  "tiktok":
    L("new", ("Mr Eazi", "Sugar Daddy"))
    + L("hot", ("Yasmin Sensação", "Deixa Eu Te Chamar De Meu Amor"), ("SuaveRenzo & Muddy2Oppy", "BUMPIN"), ("Grizzy Bub", "ULTI AGAD"),
        ("Masicka", "Peppa Pot"), ("Skillibeng & Skippa", "GTA VI"), ("Ozuna & De La Rose", "Malas Ideas"),
        ("Fuerza Regida", "Por Mujeres Cómo Tú"), ("GDEE", "Alice"), ("Nico Salas", "Cochita Consentida"),
        ("Mariah Carey", "All I Want for Christmas Is You"), ("Thiago Navarro Music", "Bonito, Bonito"), ("KAROL G", "BbY WOW"),
        ("2Baba", "Permit Me"), ("Charli xcx", "Boom Clap"), ("Jamie Miller", "Babydoll"),
        ("Brenda Lee", "Rockin' Around The Christmas Tree"), ("Wham!", "Last Christmas"), ("Tate McRae", "Housewife"),
        ("Bruno Mars", "Risk It All"), ("ZXKAI & slxughter", "No Batidao"), ("Peruzzi, Zlatan & Shoday", "INFERNO"),
        ("Travis Scott", "Burn This Shit Down"), ("Justice, Tame Impala & SZA", "Flower In A Hurricane"),
        ("EF Moon", "Me Gan Gan"), ("Fuerza Regida", "Suzuki"))
    + L("core", ("Carly Rae Jepsen", "Run Away With Me"), ("Harry Styles", "Coming Up Roses"), ("Prince Royce", "Rechazame"),
        ("Steve Lacy", "The Feeling"), ("Shakira & Burna Boy", "Dai Dai"), ("Feist", "My Moon My Man"),
        ("Carl Douglas", "Kung Fu Fighting"), ("Diana Ross", "Upside Down"), ("The Black Eyed Peas", "Pump It"),
        ("Michael Jackson", "Beat It"))
    + L("cool", ("Henrique Raul", "cinta si sokolil (Wetan Style)"), ("Conan Gray", "Heather"), ("Teddy Swims", "What More Can I Say"),
        ("Jason Derulo", "Whatcha Say"), ("JADE", "Angel of My Dreams"),
        ("Nabeel Shaukat Ali, Naveed Nashad & Osaf Fateh Ali Khan", "Ishqa"),
        ("Siddhant Kaushal & Rito Riba", "Dilruba Dilnasheen"), ("jikamarie", "Yakap 2018"),
        ("Arapuca Hits", "Resenha dos Amigos 2.0")),
  "gospel":
    L("new", ("Forrest Frank, LOST & FOUND & ZVC", "2 STEP THE ENEMY"), ("Jeremy Camp", "Revival"),
        ("Anne Wilson", "I Still Believe In Christmas"), ("Josh Wilson", "How Loved You Are"),
        ("Anne Wilson & Josh Turner", "The Manger"), ("Elevation Worship & Chris Brown", "Trust In God"))
    + L("hot", ("George Paul", "Jesus Is Coming"), ("Jon Reddick", "Holding On (Praise God)"), ("Cochren & Co.", "What Grace Can Do"),
        ("Forrest Frank", "OKAY!"), ("Forrest Frank", "YOUR WAY'S BETTER"), ("Brandon Lake", "How Good God Is"),
        ("Forrest Frank", "WHAT A LIFE"), ("Kirk Franklin & GloRilla", "This Time"), ("Chandler Moore", "God, I'm Just Grateful"),
        ("Leanna Crawford", "Thank God"), ("Elevation Rhythm & Josiah Queen", "AMAZING!"), ("Forrest Frank", "NEW SEASON"),
        ("CeCe Winans", "Worthy Of It All"), ("Koryn Hawthorne", "His Favorite"), ("Pastor Mike Jr.", "Suddenly"),
        ("Kirk Franklin & Davido", "Hope In You"), ("Brandon Lake", "Hard Fought Hallelujah"),
        ("Ben Fuller & Carrie Underwood", "If It Was Up To Me"), ("Joe L Barnes & Seph Schlueter", "Road Less Traveled"),
        ("Elevation Worship, Brandon Lake, Chris Brown & Chandler Moore", "Praise"), ("Forrest Frank", "Your Way's Better"),
        ("Elevation Rhythm", "Washed"), ("Marvin Sapp", "He's Not Finished")),
  "kpop":
    L("new", ("ILLIT", "You're Under Arrest"), ("IVE", "Looks Can Kill"), ("ENHYPEN", "I Want You"))
    + L("hot", ("NMIXX", "Heavy Serenade"), ("Hearts2Hearts", "Lemon Tang"), ("TOMORROW X TOGETHER", "Angel Bite"),
        ("CODE KUNST & Jung Kook", "Love is Blind"), ("BTS", "Body to Body"), ("KATSEYE", "Gabriela"), ("HWASA", "Good Goodbye"),
        ("ILLIT", "It's Me"), ("BTS", "SWIM"), ("Tame Impala & JENNIE", "Dracula"), ("aespa", "KISS N TELL"),
        ("Hearts2Hearts", "RUDE!"))
    + L("core", ("HUNTR/X", "Golden"), ("ROSÉ & Bruno Mars", "APT."), ("Crush & j-hope", "Rush Hour"), ("ILLIT", "NOT CUTE ANYMORE"),
        ("RESCENE", "LOVE ATTACK")),
  "soul":
    L("core", ("Diana Ross", "Upside Down"), ("Carl Douglas", "Kung Fu Fighting"), ("Bill Withers", "Lovely Day"),
        ("Earth, Wind & Fire", "September"), ("Whitney Houston", "I Wanna Dance with Somebody (Who Loves Me)"),
        ("Philip Bailey & Phil Collins", "Easy Lover"), ("Marvin Gaye & Tammi Terrell", "Ain't No Mountain High Enough"),
        ("Bobby Caldwell", "What You Won't Do for Love"), ("The Gap Band", "You Dropped a Bomb on Me"),
        ("Al Green", "Let's Stay Together"), ("Marvin Gaye", "Mercy Mercy Me (The Ecology)"), ("Cameo", "Word Up!")),
  "bollywood":
    L("new", ("Anirudh Ravichander", "One Sun One Moon"), ("Sai Abhyankkar", "Radhimaa"),
        ("Yo Yo Honey Singh", "Insomaniac Insomaniac"), ("Sushin Shyam & Yung Raja", "Killin' 'em"),
        ("Tony Kakkar", "Akhiyan Unplugged"), ("Navjot Ahuja", "Khat"), ("Sai Abhyankkar", "FA FA FA"))
    + L("hot", ("Anirudh Ravichander", "Hangova"), ("Maan Panu & Tav", "I Met Her Again"), ("Sai Abhyankkar", "Pavazha Malli"),
        ("A.R. Rahman", "Tere Bina"), ("Paal Dabba", "Aeroplane"), ("Sai Abhyankkar", "Veezha Veera"),
        ("Shashwat Sachdev", "Gehra Hua"), ("Mitta Ror", "Sheesha"), ("Jind Universe", "High On You"),
        ("Shashwat Sachdev", "Jaiye Sajana"), ("Anirudh Ravichander", "Raga of Revenge"), ("Sai Abhyankkar", "Magale"),
        ("Banjaare", "Barsaat"), ("Tanishk Bagchi", "Saiyaara"), ("Hamza Malik & Zain Zohaib", "Alfaaz"),
        ("Anirudh Ravichander", "One Name"), ("Anuv Jain", "Arz Kiya Hai"))
    + L("core", ("Kailash Kher", "Teri Deewani"))
    + L("cool", ("Nabeel Shaukat Ali, Naveed Nashad & Osaf Fateh Ali Khan", "Ishqa"),
        ("Siddhant Kaushal & Rito Riba", "Dilruba Dilnasheen")),
  # Kids: kid-safe, recognisable, seasonal. Nothing is ever collected on Kids; this list only steers the order.
  "kids":
    L("new", ("Andy Williams", "Happy Holiday / The Holiday Season"))
    + L("hot", ("Taylor Swift", "I Knew It, I Knew You"), ("HUNTR/X", "Golden"), ("Saja Boys", "Soda Pop"), ("HUNTR/X", "How It's Done"),
        ("Gene Autry", "Rudolph the Red-Nosed Reindeer"), ("Bobby Helms", "Jingle Bell Rock"),
        ("Brenda Lee", "Rockin' Around The Christmas Tree"), ("Burl Ives", "A Holly Jolly Christmas"),
        ("Gayla Peevey", "I Want a Hippopotamus for Christmas"), ("The Beach Boys", "Little Saint Nick"),
        ("Mariah Carey", "All I Want for Christmas Is You"), ("Sia", "Snowman"),
        ("Thurl Ravenscroft", "You're A Mean One, Mr. Grinch"), ("Vince Guaraldi Trio", "Linus And Lucy"),
        ("Burl Ives", "Rudolph The Red-Nosed Reindeer"), ("Vince Guaraldi Trio", "Christmas Time Is Here"),
        ("Taylor Swift", "Christmas Tree Farm"), ("Jonas Brothers", "Like It's Christmas"),
        ("The Jackson 5", "Santa Claus Is Coming To Town"), ("Gene Autry", "Here Comes Santa Claus"),
        ("The Jackson 5", "I Saw Mommy Kissing Santa Claus"))
    + L("core", ("Gene Autry", "Frosty the Snowman"), ("Carl Douglas", "Kung Fu Fighting")),
  # General DJs: Americans first, the biggest recognisable songs, a little Afrobeats spice.
  "all": ["@pop:8", "@hiphop:4", "@christmas:5", "@country:2", "@afrobeats:3"],
  "ibiza": ["@pop:6", "@house:4", "@tiktok:4", "@afrobeats:3"],
  "y2026": ["@pop:10", "@hiphop:5", "@country:3", "@latin:2"],
  "usa": ["@pop:8", "@hiphop:6", "@country:5", "@rnb:3"],
  "blends": [],
}

KIDS_BAD = re.compile(r"shit|fuck|glock|totito|bum bum|ikebe|dope|stfu|sex", re.I)

def expand():
    out = {}
    def top(l, n):
        rank = {"new": 0, "hot": 1, "core": 2}
        base = [x for x in LANES[l] if isinstance(x, dict) and x["st"] in rank]
        return sorted(base, key=lambda x: rank[x["st"]])[:n]
    for lane, items in LANES.items():
        res, seen = [], set()
        for x in items:
            src = [x]
            if isinstance(x, str):
                m = re.fullmatch(r"@([a-z0-9]+):(\d+)", x); assert m, x
                src = [dict(y, via=m.group(1)) for y in top(m.group(1), int(m.group(2)))]
            for y in src:
                k = (y["a"].lower(), y["t"].lower())
                if k in seen: continue
                seen.add(k); res.append(y)
        out[lane] = res
    return out

def main():
    lanes = expand()
    for lane, items in lanes.items():
        for x in items:
            assert x["st"] in ("new", "hot", "core", "cool"), (lane, x)
            assert x["a"].strip() and x["t"].strip(), (lane, x)
    for x in lanes["kids"]:
        assert not KIDS_BAD.search(x["t"] + " " + x["a"]), ("kids unsafe", x)
    n = sum(len(v) for v in lanes.values())
    assert n >= 150, n
    wk = datetime.date.fromisoformat(WEEK)
    doc = {"v": 1, "week": WEEK, "next": str(wk + datetime.timedelta(days=1)), "sources": SOURCES,
           "rules": "new=slot early each set, hot=play often, core=steady, cool=rest. Must-plays live in other build steps.",
           "lanes": lanes}
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "pulse.json")
    with open(path, "w") as f: json.dump(doc, f, ensure_ascii=False, indent=1)
    print("pulse.json:", n, "songs in", len(lanes), "lanes, week", WEEK)

if __name__ == "__main__":
    main()
