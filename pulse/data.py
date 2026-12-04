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

WEEK = "2026-12-04"
SOURCES = [
    "Billboard Hot 100, Hot R&B/Hip-Hop, U.S. Afrobeats, Hot Latin, Country, Dance/Electronic, Gospel, Christian (chart dated Dec 6 2026)",
    "Spotify weekly charts Nov 26 2026 via kworb: global, US, UK, Nigeria, South Africa",
    "tokchart TikTok trending Dec 4 2026; IBIZA trend pages (branch trends) Dec 4 2026",
]

def L(status, *pairs):
    return [{"a": a, "t": t, "st": status} for a, t in pairs]

LANES = {
  "afrobeats":
    L("new", ("Rema & Wizkid", "Feel Alright"), ("Burna Boy", "Bigger"), ("Tems", "African Love Story"),
      ("Rema", "Velvet"), ("Kidd Carder & BNXN", "Oh My"), ("Rema", "TANZANIA"), ("Rema", "SUGA"))
    + L("hot", ("Rema", "Oh No"), ("BNXN", "If You Like"), ("Zlatan, Peruzzi & Shoday", "INFERNO"),
        ("Olamide & FOLA", "Jaiye"), ("Seyi Vibez", "Back 2 U"), ("Asake", "Forgiveness"), ("Asake", "Gratitude"),
        ("Davido, Mayorkun & FOLA", "B4 B4"), ("Blaqbonez & Asake", "IKEBE 3000"), ("Victony, Don Toliver & Summer Walker", "Slick"),
        ("DJ Goja, Jason Derulo & Melody", "Mi Chico"), ("Tyla", "Chanel"), ("FOLA", "miss u ii (nriri)"),
        ("Sarz & BNXN", "Back Outside"), ("Young Jonn", "Elumelu"), ("Seyi Vibez", "GTA"), ("BNXN & Asake", "Eja Meja"))
    + L("core", ("Shakira & Burna Boy", "Dai Dai"), ("Asake & Wizkid", "Jogodo"), ("Blaqbonez & Asake", "Chanel"),
        ("FOLA & Ayra Starr", "Treat U Right"), ("Sleepy Hallow & Davido", "Sad Face"), ("Tyla", "Is It Love"), ("FOLA", "Attention!")),
  "yoruba":
    L("hot", ("Seyi Vibez", "Back 2 U"), ("Seyi Vibez", "GTA"), ("Zinoleesky", "Omo Ologo"), ("Olamide & FOLA", "Jaiye"),
      ("Asake", "Forgiveness"), ("Asake", "MCBH"), ("Seyi Vibez", "ILOME")),
  "amapiano":
    L("new", ("W4DE & Royal MusiQ", "TEZE"), ("Sam Deep", "Shela"), ("Tman Xpress", "Remember"))
    + L("hot", ("DJ Zinhle", "Nayvee's Prayer"), ("Mihlali The Guy", "Wo Lo"), ("DJ Zinhle", "Baba Yilwa"),
        ("Royal MusiQ", "Hands On The Table"), ("Empro", "Polo")),
  "hiphop":
    L("new", ("Drake", "Janice STFU"), ("Lil Baby", "Dead Fresh"), ("Cardi B", "AH HA"), ("Travis Scott", "RHYNO"))
    + L("hot", ("Travis Scott", "Burn This Shit Down"), ("Playboi Carti", "Ahh Yea"), ("Drake & Don Toliver", "Solar Eclipse"),
        ("Don Toliver", "Party With The Band"), ("Drake", "Quebec"), ("Gunna", "Count Up"), ("Megan Thee Stallion", "Thin Ice"),
        ("BigXthaPlug", "Give It All"), ("Cardi B", "Don't Chart"), ("Zeddy Will", "Bow Bow Bow"))
    + L("core", ("Kanye West", "Touch the Sky"), ("Mozzy & Iamsu!", "Famous"), ("Lil Baby", "Mr. Do Something")),
  "rnb":
    L("new", ("Bruno Mars", "I Just Might"), ("Tems", "What You Need"))
    + L("hot", ("Steve Lacy", "The Feeling"), ("Olivia Dean", "Man I Need"), ("Leon Thomas", "Trophy"), ("Rod Wave", "Dope Girl"),
        ("Durand Bernarr", "My Life"), ("Victony, Don Toliver & Summer Walker", "Slick")),
  "pop":
    L("new", ("Tame Impala & JENNIE", "Dracula"), ("Taylor Swift", "Patient Zero"), ("Ariana Grande", "hate that i made you love me"),
      ("SIENNA SPIRO", "Great Expectation"))
    + L("hot", ("Tate McRae", "Housewife"), ("Justice, Tame Impala & SZA", "Flower In A Hurricane"), ("Olivia Rodrigo", "stupid song"),
        ("Ashe", "Stop The Wedding!"), ("ADÉLA", "Nicole Kidman"), ("Jamie Miller", "Babydoll"), ("Olivia Rodrigo", "the cure"),
        ("Malcolm Todd", "Earrings"), ("sombr", "back to friends"), ("Teddy Swims", "What More Can I Say"), ("Charli xcx", "Boom Clap"),
        ("Olivia Dean", "Man I Need"), ("ADÉLA", "Ain't In LA"))
    + L("core", ("Taylor Swift", "The Fate of Ophelia"), ("Dominic Fike", "Babydoll"), ("JADE", "Angel of My Dreams"),
        ("The Black Eyed Peas", "Pump It"), ("Lady Gaga & Bruno Mars", "Die With A Smile")),
  "country":
    L("new", ("Stella Lefty", "Boston"), ("Koe Wetzel & Ella Langley", "Jaded"))
    + L("hot", ("Ella Langley", "Choosin' Texas"), ("Morgan Wallen", "Last Thing You Need"), ("Morgan Wallen", "Been By Now"),
        ("Ella Langley", "Be Her"), ("Cody Johnson", "Take Me Back"), ("Luke Combs", "Rethink Some Things"),
        ("Riley Green", "Think You Drunk"), ("Whiskey Myers", "Broken Window Serenade")),
  "latin":
    L("new", ("Myke Towers & Rauw Alejandro", "Tremendo Desastre"))
    + L("hot", ("KAROL G", "BbY WOW"), ("Fuerza Regida", "Suzuki"), ("Bad Bunny", "DtMF"), ("KAROL G & Drake", "Ahi"),
        ("Omar Courtz", "Koko"), ("Neton Vega & Fuerza Regida", "Olimpo"), ("Thiago Navarro Music", "Bonito, Bonito")),
  "reggaeton":
    L("new", ("Myke Towers & Rauw Alejandro", "Tremendo Desastre"))
    + L("hot", ("KAROL G", "BbY WOW"), ("Omar Courtz", "Koko"), ("Bad Bunny", "Callaita"), ("KAROL G & Drake", "Ahi"), ("Bad Bunny", "DtMF")),
  "regional":
    L("hot", ("Fuerza Regida", "Suzuki"), ("Neton Vega & Fuerza Regida", "Olimpo"), ("Los Dos de Tamaulipas", "Ayudame")),
  "house":
    L("new", ("Tame Impala & JENNIE", "Dracula"), ("Disco Lines & Tinashe", "No Broke Boys"))
    + L("hot", ("ZXKAI & slxughter", "No Batidao"), ("HUGEL & SOLTO", "Jamaican (Bam Bam)"), ("Chris Grey, R3BEL & Kryd", "Let The Light In"),
        ("Prospa & Cloonee", "Want Need Love"), ("KATO & Jon", "Turn The Lights Off"), ("Justin Bieber", "Beauty And A Beat")),
  "christmas":
    L("hot", ("Mariah Carey", "All I Want for Christmas Is You"), ("Wham!", "Last Christmas"), ("Brenda Lee", "Rockin' Around The Christmas Tree"),
      ("Bobby Helms", "Jingle Bell Rock"), ("Ariana Grande", "Santa Tell Me"), ("Andy Williams", "It's the Most Wonderful Time of the Year"),
      ("Kelly Clarkson", "Underneath the Tree"), ("Sia", "Snowman"), ("José Feliciano", "Feliz Navidad"), ("Justin Bieber", "Mistletoe"))
    + L("core", ("Dean Martin", "Let It Snow! Let It Snow! Let It Snow!"), ("Darlene Love", "Christmas (Baby Please Come Home)"),
        ("The Ronettes", "Sleigh Ride"), ("Michael Bublé", "It's Beginning to Look a Lot like Christmas"), ("Burl Ives", "A Holly Jolly Christmas"),
        ("Nat King Cole", "The Christmas Song"), ("The Pogues", "Fairytale of New York"), ("Michael Bublé", "Holly Jolly Christmas")),
  "tiktok":
    L("new", ("Charli xcx", "Boom Clap"), ("ZXKAI & slxughter", "No Batidao"), ("Travis Scott", "Burn This Shit Down"))
    + L("hot", ("Jamie Miller", "Babydoll"), ("Tate McRae", "Housewife"), ("Jason Derulo", "Whatcha Say"), ("Teddy Swims", "What More Can I Say"),
        ("Shakira & Burna Boy", "Dai Dai"), ("Justice, Tame Impala & SZA", "Flower In A Hurricane"), ("Steve Lacy", "The Feeling"),
        ("Feist", "My Moon My Man"), ("JADE", "Angel of My Dreams"), ("Thiago Navarro Music", "Bonito, Bonito"))
    + L("core", ("Carl Douglas", "Kung Fu Fighting"), ("Diana Ross", "Upside Down"), ("The Black Eyed Peas", "Pump It"), ("Michael Jackson", "Beat It")),
  "gospel":
    L("hot", ("Kirk Franklin & GloRilla", "This Time"), ("Chandler Moore", "God, I'm Just Grateful"), ("CeCe Winans", "Worthy Of It All"),
      ("Koryn Hawthorne", "His Favorite"), ("Pastor Mike Jr.", "Suddenly"), ("Kirk Franklin & Davido", "Hope In You"),
      ("Brandon Lake", "Hard Fought Hallelujah"), ("Forrest Frank", "Your Way's Better"), ("Elevation Rhythm", "Washed"), ("Marvin Sapp", "He's Not Finished")),
  "kpop":
    L("hot", ("BTS", "SWIM"), ("Tame Impala & JENNIE", "Dracula")),
  "soul":
    L("core", ("Diana Ross", "Upside Down"), ("Carl Douglas", "Kung Fu Fighting"), ("Bill Withers", "Lovely Day"), ("Earth, Wind & Fire", "September")),
  "bollywood":
    L("hot", ("Siddhant Kaushal & Rito Riba", "Dilruba Dilnasheen")),
  # Kids: kid-safe, recognisable, seasonal. Nothing is ever collected on Kids; this list only steers the order.
  "kids":
    L("hot", ("HUNTR/X", "Golden"), ("Saja Boys", "Soda Pop"), ("HUNTR/X", "How It's Done"), ("Gene Autry", "Rudolph the Red-Nosed Reindeer"),
      ("Bobby Helms", "Jingle Bell Rock"), ("Brenda Lee", "Rockin' Around The Christmas Tree"), ("Burl Ives", "A Holly Jolly Christmas"))
    + L("core", ("Gene Autry", "Frosty the Snowman"), ("Carl Douglas", "Kung Fu Fighting")),
  # General DJs: Americans first, the biggest recognisable songs, a little Afrobeats spice.
  "all": ["@pop:8", "@hiphop:4", "@christmas:4", "@country:2", "@afrobeats:3"],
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
