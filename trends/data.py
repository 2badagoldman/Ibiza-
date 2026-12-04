#!/usr/bin/env python3
# Ibiza trend pages data (Dec 4 2026). Writes trends.json. Every stat is tied to a source key in SOURCES.
import json, sys

UPDATED = "2026-12-04"
SOURCES = {
  "tok":   {"name": "Tokchart, TikTok trending songs worldwide", "url": "https://tokchart.com/tiktok-trending-songs", "date": "2026-12-02"},
  "tokus": {"name": "Tokchart, TikTok trending sounds in the US", "url": "https://tokchart.com/tiktok-trending-sounds/united-states", "date": "2026-12-02"},
  "ne":    {"name": "NewEngen, TikTok Trends: December 2026", "url": "https://newengen.com/insights/tiktok-trends/", "date": "2026-12-01"},
  "buf":   {"name": "Buffer, trending sounds on Instagram (November 2026)", "url": "https://buffer.com/resources/trending-audio-instagram/", "date": "2026-11-03"},
  "mig":   {"name": "Metricool, top trending songs on Instagram this week", "url": "https://metricool.com/trending-instagram-songs/", "date": "2026-12-02"},
  "mtt":   {"name": "Metricool, trending songs on TikTok", "url": "https://metricool.com/tiktok-songs/", "date": "2026-12-02"},
  "spot":  {"name": "Spotify global daily chart (via kworb)", "url": "https://kworb.net/spotify/country/global_daily.html", "date": "2026-12-01"},
  "bb":    {"name": "Billboard Hot 100", "url": "https://www.billboard.com/charts/hot-100/", "date": "2026-12-05"},
  "yt":    {"name": "YouTube 2026 Culture and Trends recap", "url": "https://blog.youtube/culture-and-trends/", "date": "2026-12-01"},
  "tt":    {"name": "TurnTable Charts (Nigeria)", "url": "https://turntablecharts.com/", "date": "2026-12-01"},
}

T = []
def add(**k): T.append(k)

add(slug="all-i-want-for-christmas-is-you-mariah-carey", song="All I Want for Christmas Is You", artist="Mariah Carey",
  kind="song", status="hot", genre="Christmas pop", dj="christmas", artists=["mariah-carey"], since="2026-11-01",
  platforms=[["TikTok", "No. 1 song worldwide, about 8,880 new videos a day, up 16% in a week", "tok"],
             ["Spotify", "No. 1 on the global daily chart", "spot"],
             ["Billboard", "No. 2 on the Hot 100", "bb"],
             ["Instagram", "A top trending Reels sound for any Christmas post", "buf"]],
  hook="Mariah Carey's 1994 classic is the No. 1 song on TikTok and Spotify again. Here is the 'It's time' trend, how creators use it and where to play it nonstop.",
  intro="Every year the internet waits for one moment: Mariah Carey announcing that it is time. In December 2026 the wait is over. All I Want for Christmas Is You sits at No. 1 on TikTok's worldwide song chart and No. 1 on Spotify's global daily chart, and it is back in the top two of the Billboard Hot 100. It is the clearest sign the holiday season has officially started online.",
  trend="On TikTok the song is tied to the 'It's time' trend: creators use Mariah's audio to mark the first day of decorating, the first holiday drink of the year or the moment the tree goes up. On Instagram it has become the default sound for anything Christmas: outfit reveals, gift wrapping and family videos. The whistle-note intro and the explosion into the full band make it perfect for a slow-to-fast reveal edit.",
  why="It is one of the few songs every generation knows word for word, so it works for any audience. The structure helps too: a soft, almost music-box opening that builds into a full-speed chorus gives editors a built-in before and after. And because the song returns every year, people search it again every November and December.",
  tips=["Cut your reveal on the drum hit that kicks in after the slow intro.", "Pair it with a 'first day of Christmas' moment: tree, lights, the first cup of cocoa.", "Keep it to the hook: most viral clips use under 15 seconds of the chorus."],
  faq=[["Why is All I Want for Christmas Is You trending again?", "It returns to the top of the charts every holiday season. In early December 2026 it is No. 1 on TikTok worldwide and on Spotify's global daily chart."],
       ["Where can I listen to it nonstop with other Christmas songs?", "Ibiza's free Christmas DJ mixes it with thousands of holiday songs, back to back like a club DJ, right in your browser."]],
  related=["last-christmas-wham", "mistletoe-justin-bieber", "santa-tell-me-ariana-grande", "underneath-the-tree-kelly-clarkson"])

add(slug="last-christmas-wham", song="Last Christmas", artist="Wham!",
  kind="song", status="rising", genre="Christmas pop", dj="christmas", artists=[], since="2026-11-15",
  platforms=[["TikTok", "No. 2 song worldwide, about 18,700 new videos a day, up 57% in a week", "tok"],
             ["Spotify", "No. 2 on the global daily chart", "spot"],
             ["Billboard", "No. 3 on the Hot 100", "bb"],
             ["Instagram", "No. 6 trending Reels song this week", "mig"]],
  hook="Wham!'s Last Christmas is the fastest-growing Christmas song on TikTok this week. Here is why, the edits people are making and how DJs are flipping it.",
  intro="Last Christmas is having the biggest week of any holiday song on TikTok. It is the No. 2 song worldwide with roughly 18,700 new videos a day, growing faster than Mariah Carey's classic, and it sits at No. 2 on Spotify's global daily chart and No. 3 on the Hot 100.",
  trend="On Instagram it soundtracks festive outfit transitions, party highlights, winter giveaways and holiday mishaps. On TikTok, DJs and producers are mashing the melody with hip-hop and R&B beats, so the synth line from 1984 plays under a modern drum pattern. Those mashups are being copied by other DJs, which is pushing the sound even higher.",
  why="The song is bittersweet, so it fits both happy party clips and heartbreak storytelling. Its steady mid-tempo groove and famous synth riff are easy to loop, which is exactly what DJ mashups need. It is also one of the most streamed Christmas songs of all time, so the audience is already there.",
  tips=["Use the opening synth riff as your hook: it is recognizable in under two seconds.", "Try a story format: last year versus this year.", "If you mix it, lock it to a beat with a similar tempo instead of speeding it up."],
  faq=[["Why is Last Christmas trending on TikTok in 2026?", "It is growing more than 50% week over week, driven by outfit transitions and DJ mashups that put its synth riff over hip-hop beats."],
       ["Can I hear Last Christmas in a nonstop mix?", "Yes. Ibiza's free Christmas DJ plays it back to back with the biggest holiday songs, and Ibiza's Blend Studio is built for vocal-over-beat mashups."]],
  related=["all-i-want-for-christmas-is-you-mariah-carey", "mistletoe-justin-bieber", "drop-it-like-its-hot-x-stayin-alive-mashup"])

add(slug="mistletoe-justin-bieber", song="Mistletoe", artist="Justin Bieber",
  kind="song", status="rising", genre="Christmas pop", dj="christmas", artists=["justin-bieber"], since="2026-11-20",
  platforms=[["TikTok", "No. 10 song worldwide, about 17,700 new videos a day, up 61% in a week", "tok"],
             ["Spotify", "Top 25 on the global daily chart", "spot"]],
  hook="Justin Bieber's Mistletoe is back on TikTok's worldwide top 10 with more than 60% weekly growth. Here is the trend and where to play it.",
  intro="Fourteen years after its release, Mistletoe is one of TikTok's breakout holiday songs again. It entered the worldwide top 10 this week with about 17,700 new videos a day, growing more than 60% in seven days, and it sits inside the top 25 on Spotify's global chart.",
  trend="Creators use the chorus for cozy couple clips, first-date-of-the-season posts and nostalgic throwbacks to 2011. It also shows up in 'Pinksmas' and whimsical holiday aesthetic edits, where the easy reggae-pop bounce fits soft lighting and slow camera moves.",
  why="A whole generation grew up with this song, so it hits nostalgia and holiday mood at the same time. Its laid-back tempo is gentler than most Christmas songs, which makes it the go-to sound for romantic holiday content rather than party content.",
  tips=["Use it for couple or 'date night' holiday content.", "Throwback angle: show 2011 you versus 2026 you.", "Soft lighting and slow pans match the groove better than fast cuts."],
  faq=[["Is Justin Bieber's Mistletoe trending?", "Yes. In early December 2026 it is a top-10 song on TikTok worldwide and growing more than 60% week over week."]],
  related=["all-i-want-for-christmas-is-you-mariah-carey", "santa-tell-me-ariana-grande", "last-christmas-wham"])

add(slug="santa-tell-me-ariana-grande", song="Santa Tell Me", artist="Ariana Grande",
  kind="song", status="hot", genre="Christmas pop", dj="christmas", artists=["ariana-grande"], since="2026-11-15",
  platforms=[["Spotify", "No. 8 on the global daily chart", "spot"], ["Billboard", "No. 9 on the Hot 100", "bb"]],
  hook="Ariana Grande's Santa Tell Me is top 10 on Spotify and the Hot 100 again. Why it keeps coming back and the edits that work with it.",
  intro="Santa Tell Me has turned into a modern standard. In early December 2026 it is No. 8 on Spotify's global daily chart and No. 9 on the Billboard Hot 100, sitting with songs that are decades older.",
  trend="The song works for playful, slightly dramatic holiday content: 'is this real or just for the season' storytelling, festive glam routines and holiday nails or makeup reveals. The clapping beat gives editors easy cut points.",
  why="It is the rare Christmas song built like a current pop single, with a punchy beat and Ariana's runs, so it does not feel old-fashioned next to everyday music. Younger listeners treat it as their Christmas song in the way older fans treat Mariah's.",
  tips=["Cut on the claps for clean transitions.", "Glam and beauty content performs best with this sound.", "Use the question in the lyric as on-screen text."],
  faq=[["Is Santa Tell Me on the charts in 2026?", "Yes. It is top 10 on both Spotify's global daily chart and the Billboard Hot 100 in early December 2026."]],
  related=["all-i-want-for-christmas-is-you-mariah-carey", "underneath-the-tree-kelly-clarkson", "mistletoe-justin-bieber"])

add(slug="underneath-the-tree-kelly-clarkson", song="Underneath the Tree", artist="Kelly Clarkson",
  kind="song", status="hot", genre="Christmas pop", dj="christmas", artists=["kelly-clarkson"], since="2026-11-15",
  platforms=[["Spotify", "No. 9 on the global daily chart", "spot"], ["Instagram", "Trending Reels sound for festive content", "buf"]],
  hook="Kelly Clarkson's Underneath the Tree is a top-10 Spotify song and a go-to Instagram Reels sound. Here is how people use it.",
  intro="Underneath the Tree is now firmly part of the Christmas canon. It is No. 9 on Spotify's global daily chart in early December 2026, and it is one of the trending festive sounds on Instagram Reels.",
  trend="On Reels it soundtracks decorating montages, holiday market visits and family gatherings. The big-band 'wall of sound' production makes even simple clips feel cinematic.",
  why="The song sounds like a 1960s classic but was released in 2013, so it bridges generations. Its fast, joyful energy makes it a natural pick for montages that need momentum.",
  tips=["Use it for montages with many quick clips.", "Time the bell hits to your cuts.", "Works great for brands showing a holiday setup."],
  faq=[["What is the trending Kelly Clarkson Christmas song?", "Underneath the Tree. It is a top-10 song on Spotify's global chart and a popular Instagram Reels sound in December 2026."]],
  related=["santa-tell-me-ariana-grande", "all-i-want-for-christmas-is-you-mariah-carey"])

add(slug="flower-in-a-hurricane-gta-6", song="Flower In A Hurricane", artist="Justice, Tame Impala & SZA",
  kind="song", status="hot", genre="Electronic pop", dj="gamenight", artists=["sza"], since="2026-11-19",
  platforms=[["Spotify", "No. 3 on the global daily chart", "spot"], ["Billboard", "No. 11 on the Hot 100", "bb"]],
  hook="Flower In A Hurricane from the GTA VI soundtrack is No. 3 on Spotify. The song, the collaboration and why the game made it a hit.",
  intro="Grand Theft Auto VI did not just break gaming records, it broke a song. Flower In A Hurricane, the collaboration between Justice, Tame Impala and SZA from the game's soundtrack, is No. 3 on Spotify's global daily chart and No. 11 on the Billboard Hot 100 in early December 2026.",
  trend="Fans are using the track for 'GTA 6 in real life' edits, sunset drives, Vice City-style neon city footage and loading-screen style photo edits that copy the game's painted art. It is also the soundtrack to a lot of first-impressions and gameplay highlight videos.",
  why="It combines three fan bases: French electronic duo Justice, psychedelic pop act Tame Impala and SZA's R&B audience. The game gave it a massive launch moment, and its dreamy, driving groove fits the night-drive aesthetic people associate with GTA.",
  tips=["Pair it with driving footage or city lights at night.", "Copy the GTA loading-screen look: bold painted stills with big titles.", "Use the drop for the moment your edit reveals the main shot."],
  faq=[["What is the song from GTA 6 that everyone is playing?", "Flower In A Hurricane by Justice, Tame Impala and SZA. In early December 2026 it is No. 3 on Spotify's global chart."],
       ["Can I hear the GTA VI songs mixed together?", "Ibiza's GT AutoTracks DJ plays a nonstop mix built around this year's game soundtrack, free in your browser."]],
  related=["gta-6-soundtrack-trending-songs", "beat-it-michael-jackson", "olimpo-neton-vega-fuerza-regida"])

add(slug="gta-6-soundtrack-trending-songs", song="GTA VI soundtrack", artist="Various artists",
  kind="format", status="hot", genre="Game soundtrack", dj="gamenight", artists=["travis-scott", "fuerza-regida", "sza"], viral=["tgif-x-doja"], since="2026-11-19",
  platforms=[["YouTube", "GTA VI drew about 3.5 billion views on release day, Nov 19", "yt"],
             ["Spotify", "Three soundtrack songs in the global top 30: Flower In A Hurricane No. 3, Fuerza Regida's Suzuki No. 15, Travis Scott's Burn This Shit Down No. 30", "spot"],
             ["TikTok", "'X in GTA 6' loading-screen edits and 'GTA 6 in real life' clips", "ne"]],
  hook="The GTA 6 soundtrack songs that are trending right now on Spotify, TikTok and YouTube Shorts, plus the edit formats everyone is copying.",
  intro="Grand Theft Auto VI arrived on November 19 and took over every platform at once. YouTube says the game drew about 3.5 billion views on release day, and three songs from its soundtrack are inside Spotify's global top 30: Flower In A Hurricane by Justice, Tame Impala and SZA, Suzuki by Fuerza Regida, and Burn This Shit Down by Travis Scott.",
  trend="Two video formats dominate. The first is 'GTA 6 in real life': people film their own city, car or night out and grade it to look like the game. The second is the loading-screen edit, where a celebrity, a friend or a pet becomes a painted GTA cover with a bold title like 'What if Doja was in GTA VI?'. Both need a soundtrack song to feel official.",
  why="GTA soundtracks have always been how millions of people discover music. This one mixes electronic, R&B, hip-hop and regional Mexican music, so each song reaches a different audience, and the game's huge streaming and video presence keeps sending people to search the tracks.",
  tips=["Grade your footage warm orange and pink for the Vice City look.", "Loading-screen edits work best as 3 to 4 tilted panels with one big title.", "Use a soundtrack song in the first second so viewers instantly get the reference."],
  faq=[["What songs are on the GTA 6 soundtrack that are trending?", "In early December 2026 the biggest are Flower In A Hurricane (Justice, Tame Impala and SZA), Suzuki (Fuerza Regida) and Burn This Shit Down (Travis Scott)."],
       ["How do I make a GTA 6 loading-screen edit?", "Turn a few photos into painted, high-contrast stills, place them as tilted panels, add one big title and use a soundtrack song. Ibiza made one with GloRilla and Central Cee's blend; watch it on Ibiza Viral."]],
  related=["flower-in-a-hurricane-gta-6", "olimpo-neton-vega-fuerza-regida", "beat-it-michael-jackson"])

add(slug="whatcha-say-jason-derulo", song="Whatcha Say", artist="Jason Derulo",
  kind="song", status="hot", genre="Pop / R&B throwback", dj="y2010", artists=["jason-derulo"], since="2026-11-20",
  platforms=[["TikTok", "No. 3 trending sound in the US, more than 114,000 videos", "tokus"],
             ["TikTok", "Soundtrack to the 'Gossip Girl Thanksgiving' trend", "ne"]],
  hook="Jason Derulo's 2009 hit Whatcha Say is a top TikTok sound in the US again thanks to the Gossip Girl Thanksgiving trend. Here is how it works.",
  intro="Whatcha Say, Jason Derulo's 2009 debut single, is one of the top trending sounds in the US on TikTok, with more than 114,000 videos made with it. A throwback this old usually needs a format to bring it back, and this one has a great one.",
  trend="The 'Gossip Girl Thanksgiving' trend recreates a tense family dinner: long, loaded glances across the table, awkward silences and dramatic reveals, all cut to the 'whatcha say' hook. It spread over Thanksgiving week and kept going into December as people film holiday dinners.",
  why="The hook is built on a pitched-up vocal sample of Imogen Heap's Hide and Seek, which sounds instantly dramatic, so it works as a joke soundtrack for tiny family tensions. Millennials know it from 2009, and Gen Z knows the sample from years of memes.",
  tips=["Film everyone at the table looking at one person, then cut on the hook.", "Use slow zooms for the 'dramatic glance' feel.", "Keep it under 10 seconds: the joke lands on one line."],
  faq=[["Why is Whatcha Say by Jason Derulo trending?", "It is the sound of the 'Gossip Girl Thanksgiving' TikTok trend, where creators act out tense family-dinner moments."],
       ["What song does Whatcha Say sample?", "It samples Imogen Heap's 2005 song Hide and Seek."]],
  related=["famous-mozzy-iamsu-nonchalant-trend", "boom-clap-charli-xcx", "pump-it-black-eyed-peas"])

add(slug="what-more-can-i-say-teddy-swims", song="What More Can I Say", artist="Teddy Swims",
  kind="song", status="hot", genre="Soul pop", dj="pop", artists=[], since="2026-11-25",
  platforms=[["TikTok", "In this week's top-10 TikTok song lists", "mtt"]],
  hook="Teddy Swims' What More Can I Say is climbing TikTok's top songs. What the song is about, how creators use it and where to play it.",
  intro="Teddy Swims' What More Can I Say is one of the songs pushing into TikTok's top-10 lists in early December 2026. After Lose Control made him one of the biggest new voices of the decade, this one is following the same path: one big emotional chorus that people cannot stop using.",
  trend="Creators use it for emotional storytelling, apology and 'things I never said' posts, as well as vocal covers, since his raspy soul delivery is a challenge singers love to try.",
  why="Big, honest vocals cut through a feed full of fast edits. The song builds slowly to a chorus that feels like a release, which is perfect for videos that save their emotional moment for the end.",
  tips=["Hold your key moment for the chorus.", "Text-on-screen storytelling fits this song better than dance.", "Covers do well: show the hardest line."],
  faq=[["Is Teddy Swims' What More Can I Say trending on TikTok?", "Yes. It is in this week's top-10 TikTok song lists in early December 2026."]],
  related=["babydoll-dominic-fike", "my-moon-my-man-trend", "boom-clap-charli-xcx"])

add(slug="boom-clap-charli-xcx", song="Boom Clap", artist="Charli xcx",
  kind="song", status="rising", genre="Pop", dj="pop", artists=["charli-xcx"], since="2026-11-28",
  platforms=[["TikTok", "No. 9 song worldwide, about 9,400 new videos a day, up 83% in a week", "tok"]],
  hook="Charli xcx's Boom Clap is surging on TikTok again, up 83% in a week. Why a 2014 song is back and the edits that use it.",
  intro="Boom Clap, Charli xcx's 2014 breakout, is one of TikTok's fastest climbers this week. It is the No. 9 song worldwide with about 9,400 new videos a day, up 83% in seven days.",
  trend="The 'boom clap, the sound of my heart' hook is being used for heart-eyes moments: crushes, pets, best friends and favorite places. Many clips pair the chorus with a camera beat-drop on the claps.",
  why="Charli xcx's recent run made fans dig into her catalog, and Boom Clap is the most instantly joyful song in it. The claps are perfect edit points, so it is easy to make something that looks polished.",
  tips=["Cut exactly on the claps.", "Use it to introduce something you love.", "Bright, sunny footage matches the song's energy."],
  faq=[["Why is Boom Clap by Charli xcx trending again?", "It is up 83% in a week on TikTok as creators use its 'sound of my heart' hook for crush, pet and best-friend videos."]],
  related=["whatcha-say-jason-derulo", "housewife-tate-mcrae", "angel-of-my-dreams-jade-runway-trend"])

add(slug="bonito-bonito-thiago-navarro", song="Bonito, Bonito", artist="Thiago Navarro Music",
  kind="song", status="hot", genre="Spanish-language pop", dj="latin", artists=[], since="2026-11-25",
  platforms=[["TikTok", "No. 3 song worldwide, about 46,900 new videos a day", "tok"]],
  hook="Bonito, Bonito by Thiago Navarro Music is one of the most-used songs on TikTok worldwide. What it is and why creators love it.",
  intro="Bonito, Bonito is the biggest surprise on TikTok's worldwide chart. The Spanish-language pop song by Thiago Navarro Music is No. 3 worldwide with about 46,900 new videos a day, more than any other song in the top 10, and it just appeared on Spotify for the first time.",
  trend="The repeated 'bonito, bonito' (beautiful, beautiful) hook is used to show off anything pretty: outfits, food, travel views, babies and pets. Because the word is so simple, the sound travels across languages and countries.",
  why="A one-word hook that everyone understands, a warm Latin pop groove and a positive message make it easy for anyone to use. Songs like this spread from creator to creator long before they reach the radio.",
  tips=["Show the 'beautiful thing' right on the hook.", "Works for travel and food content in any language.", "Pair with warm colors and slow motion."],
  faq=[["What does Bonito, Bonito mean?", "'Bonito' means 'beautiful' or 'pretty' in Spanish. Creators use the hook to show off anything beautiful."],
       ["Who sings Bonito, Bonito on TikTok?", "The trending version is by Thiago Navarro Music, No. 3 on TikTok's worldwide song chart in early December 2026."]],
  related=["olimpo-neton-vega-fuerza-regida", "callaita-bad-bunny", "dai-dai-shakira-burna-boy"])

add(slug="olimpo-neton-vega-fuerza-regida", song="Olimpo", artist="Neton Vega & Fuerza Regida",
  kind="song", status="rising", genre="Regional Mexican", dj="regional", artists=["fuerza-regida"], since="2026-11-28",
  platforms=[["TikTok", "No. 5 song worldwide, up 81% in a week", "tok"], ["Spotify", "Up 29 places on Spotify", "tok"]],
  hook="Olimpo by Neton Vega and Fuerza Regida is up 81% on TikTok this week. Regional Mexican music's latest crossover, explained.",
  intro="Regional Mexican music keeps crossing over. Olimpo by Neton Vega and Fuerza Regida is the No. 5 song on TikTok worldwide and one of the fastest growers, up 81% in seven days, and it jumped 29 places on Spotify.",
  trend="It soundtracks flex content: trucks, jewelry, outfits and crew walk-ups, with the corrido guitar and brass giving it a confident, cinematic swagger. It also appears in sports edits and slow-motion entrances.",
  why="Fuerza Regida is having a huge year, including Suzuki on the GTA VI soundtrack, and Neton Vega is one of the genre's rising voices. Corridos tumbados have a built-in swagger that works for 'main character' videos.",
  tips=["Use it for slow-motion entrances.", "Show the flex on the first guitar stab.", "Crew and squad videos work especially well."],
  faq=[["Is Olimpo by Neton Vega trending?", "Yes. It is a top-5 song on TikTok worldwide in early December 2026 and growing more than 80% a week."]],
  related=["gta-6-soundtrack-trending-songs", "bonito-bonito-thiago-navarro", "callaita-bad-bunny"])

add(slug="dai-dai-shakira-burna-boy", song="Dai Dai", artist="Shakira & Burna Boy",
  kind="song", status="steady", genre="Latin Afrobeats", dj="afrobeats", artists=["shakira", "burna-boy"], viral=["higher-x-asibe-happy"], since="2026-06-01",
  platforms=[["YouTube", "No. 2 song of 2026 in the US on YouTube's year-end recap", "yt"], ["Spotify", "Still in the global top 120 months after release", "spot"]],
  hook="Shakira and Burna Boy's Dai Dai is YouTube's No. 2 song of 2026 in the US. Why the Latin x Afrobeats collab won the year.",
  intro="Dai Dai, the collaboration between Shakira and Burna Boy, is one of the songs of 2026. YouTube's year-end recap lists it as the No. 2 song of the year in the US, and it is still in Spotify's global top 120 months after release.",
  trend="It is a celebration song: dance challenges, wedding and party clips, and sports highlights. Its blend of Latin pop and Afrobeats rhythm means it works on dance floors in Lagos, Bogotá and Miami alike.",
  why="Shakira has a long history of global crossover anthems, and Burna Boy is one of Afrobeats' biggest stars. Putting the two audiences together gave the song a reach almost no other release had this year.",
  tips=["Group dance clips perform best.", "Use it for celebration moments: goals, weddings, birthdays.", "Mix in Afrobeats or Latin sets: it bridges both."],
  faq=[["Is Dai Dai the biggest song of 2026?", "On YouTube's 2026 recap it is the No. 2 song of the year in the US."],
       ["Where can I hear Dai Dai mixed with Afrobeats hits?", "Ibiza's free Afrobeats DJ mixes Burna Boy, Wizkid, Rema and more nonstop."]],
  related=["jogodo-asake-wizkid", "bonito-bonito-thiago-navarro", "beat-it-michael-jackson"])

add(slug="jogodo-asake-wizkid", song="Jogodo", artist="Asake & Wizkid",
  kind="song", status="steady", genre="Afrobeats", dj="afrobeats", artists=["asake", "wizkid"], viral=["rema-x-wizkid-feel-alright", "go-low"], since="2026-09-01",
  platforms=[["TurnTable", "Nine weeks at No. 1 on Nigeria's TurnTable Top 100", "tt"]],
  hook="Asake and Wizkid's Jogodo spent nine weeks at No. 1 in Nigeria. The Afrobeats hit of 2026, explained, plus where to mix it.",
  intro="2026 is Asake's year in Afrobeats, and Jogodo with Wizkid is the proof. The song held the No. 1 spot on Nigeria's TurnTable Top 100 for nine weeks, the kind of run only the biggest Afrobeats records reach.",
  trend="It is everywhere in dance videos, owambe parties and street-dance clips from Lagos to London, and DJs use it as a peak-time record in Afrobeats sets.",
  why="Asake's fuji-influenced chants and amapiano-style log drums meet Wizkid's smooth delivery, combining two of the genre's most loyal fan bases. The hook is short and chantable, which is what makes Afrobeats records travel.",
  tips=["Dance content wins: show the footwork.", "Use the chant as a call-and-response with friends.", "Put it next to other Wizkid and Asake records in a set."],
  faq=[["How long was Jogodo No. 1 in Nigeria?", "Nine weeks at No. 1 on the TurnTable Top 100."],
       ["Where can I play Asake and Wizkid back to back?", "Ibiza's free Afrobeats DJ plays them nonstop, and Ibiza Viral has Wizkid blends like Go Low and Feel Alright."]],
  related=["dai-dai-shakira-burna-boy", "olimpo-neton-vega-fuerza-regida"])

add(slug="housewife-tate-mcrae", song="Housewife", artist="Tate McRae",
  kind="song", status="hot", genre="Pop", dj="pop", artists=["tate-mcrae"], viral=["say-so-x-greedy"], since="2026-11-06",
  platforms=[["TikTok", "Top US trending sound (Nov 6 to 12) and the 'Housewife' outfit and work reveal trend", "ne"]],
  hook="Tate McRae's Housewife powers TikTok's outfit and job reveal trend. How the trend works and how to make your own.",
  intro="Tate McRae's Housewife is one of the most-used pop songs on TikTok this season. It appeared on the US trending sounds chart in November and powers a trend of its own: the 'Housewife' outfit and work reveal.",
  trend="Creators start with a calm, ordinary shot, then cut on the beat to reveal their real outfit or their surprising job: nurse, welder, pilot, chef. POV lip-syncs and glow-up transformations use the same structure.",
  why="Tate McRae writes choreography-ready pop, and the song's sharp beat changes give clean reveal moments. The idea of a twist between what people expect and who you really are fits almost anyone.",
  tips=["Plan one strong 'before' and one surprising 'after'.", "Cut on the beat switch.", "Job reveals get more shares than outfit reveals."],
  faq=[["What is the Housewife trend on TikTok?", "Creators use Tate McRae's Housewife to reveal their outfit or their job with a quick cut on the beat."]],
  related=["angel-of-my-dreams-jade-runway-trend", "boom-clap-charli-xcx", "upside-down-diana-ross"])

add(slug="my-moon-my-man-trend", song="My Moon My Man", artist="Feist (Finneas cover)",
  kind="song", status="hot", genre="Indie pop", dj="pop", artists=[], since="2026-11-15",
  platforms=[["TikTok", "Soundtrack of the 'My Moon My Man' soft-launch trend (Finneas cover)", "ne"],
             ["Instagram", "No. 5 trending Reels song (Speetha version) for weddings and engagements", "mig"]],
  hook="My Moon My Man is the soft-launch song of the season on TikTok and Instagram. The versions, the trend and how to use it.",
  intro="A 2007 Feist song has become this season's relationship soundtrack. Finneas' cover of My Moon My Man powers TikTok's soft-launch trend, and a version by Speetha is No. 5 on Instagram's trending Reels songs this week.",
  trend="On TikTok people 'soft launch' a partner: a hand on a steering wheel, two coffee cups, a shadow, never a full face. On Instagram the song moves into engagements, weddings and couples' videos.",
  why="The cover is intimate and hushed, so it adds mystery to tiny details. It is also a song people discover through the trend and then search, which is exactly the kind of search that brings new listeners to the original.",
  tips=["Show details, not faces, for a true soft launch.", "Use the quietest line for your reveal.", "For proposals, start the clip on the chorus."],
  faq=[["Who sings the My Moon My Man version on TikTok?", "The trending TikTok version is Finneas' cover of Feist's 2007 song. On Instagram a version by Speetha is also trending."],
       ["What is a soft launch on TikTok?", "Hinting at a new relationship without showing the person's face, like two coffee cups or holding hands."]],
  related=["what-more-can-i-say-teddy-swims", "housewife-tate-mcrae", "upside-down-diana-ross"])

add(slug="angel-of-my-dreams-jade-runway-trend", song="Angel of My Dreams", artist="JADE",
  kind="song", status="hot", genre="Pop", dj="pop", artists=[], since="2026-11-20",
  platforms=[["TikTok", "Soundtrack of the 'Kylie Jenner runway hip pop' trend", "ne"]],
  hook="JADE's Angel of My Dreams is the sound of TikTok's Kylie Jenner runway hip pop trend. How to do it.",
  intro="JADE's Angel of My Dreams is behind one of December's most copied TikTok moves: recreating Kylie Jenner's runway walk, complete with the hip pop and the slightly hesitant turn at the end.",
  trend="People walk a 'runway' at home, at work or in the street, hit the hip pop on the beat and copy the pause before the turn. It works in groups and with pets carried down the runway too.",
  why="The song shifts styles mid-track, giving a perfect, dramatic beat for the pose. JADE has built a reputation for bold pop, and the trend is introducing her to a much wider audience.",
  tips=["Practice the hesitation before the turn: that is the joke.", "Any long hallway becomes a runway.", "Do it in heels, sneakers or slippers."],
  faq=[["What song is the Kylie Jenner runway trend?", "Angel of My Dreams by JADE."]],
  related=["housewife-tate-mcrae", "boom-clap-charli-xcx", "you-spin-me-round-chipmunks-dance"])

add(slug="you-spin-me-round-chipmunks-dance", song="You Spin Me Round (Like a Record)", artist="Dead or Alive (sped-up chipmunk version)",
  kind="format", status="hot", genre="80s dance", dj="ibiza", artists=[], since="2026-11-20",
  platforms=[["TikTok", "The 'Chipmunks Dance' group routine trend", "ne"]],
  hook="The sped-up chipmunk You Spin Me Round is behind TikTok's Chipmunks Dance. The routine, the original song and how to do it.",
  intro="A sped-up, chipmunk-voiced version of Dead or Alive's 1984 club classic You Spin Me Round (Like a Record) is the soundtrack to one of TikTok's most fun group trends this season: the Chipmunks Dance.",
  trend="Groups of three do a short routine of jumps, kicks and turns, usually in matching outfits, styled like the three famous cartoon chipmunks. It is a big hit with friends, siblings and coworkers.",
  why="High-pitched voices are instantly funny, and the original song's relentless dance beat keeps the energy high. A routine for exactly three people gives a clear casting call that friend groups want to answer.",
  tips=["You need exactly three people.", "Matching colors sell the chipmunk look.", "Keep the routine to the first chorus."],
  faq=[["What song is the Chipmunks Dance on TikTok?", "A sped-up, chipmunk-voiced version of Dead or Alive's You Spin Me Round (Like a Record)."]],
  related=["kung-fu-fighting-bottle-stack", "angel-of-my-dreams-jade-runway-trend", "pump-it-black-eyed-peas"])

add(slug="kung-fu-fighting-bottle-stack", song="Kung Fu Fighting", artist="Carl Douglas",
  kind="format", status="hot", genre="70s disco", dj="soul", artists=[], since="2026-11-20",
  platforms=[["TikTok", "The 'Kung Fu Fighting bottle stack' tag-team trend", "ne"]],
  hook="TikTok's Kung Fu Fighting bottle stack trend uses Carl Douglas' 1974 hit. How the tag-team challenge works.",
  intro="Carl Douglas' 1974 disco hit Everybody Was Kung Fu Fighting is soundtracking a playful TikTok challenge: the bottle stack.",
  trend="Teams take turns stacking bottles, and each player strikes a kung fu pose as they tag in. The song's punch sound effects become the moments for each pose.",
  why="The song is a built-in action movie, with hits and shouts that tell you exactly when to move. It is also a challenge you can try at home with whatever is in the fridge.",
  tips=["Assign one pose per player.", "Film from the side so every stack is visible.", "Hit your pose on the 'hoo-ha'."],
  faq=[["What is the bottle stack trend on TikTok?", "Teams stack bottles in turns, striking a kung fu pose to Carl Douglas' Kung Fu Fighting each time they tag in."]],
  related=["you-spin-me-round-chipmunks-dance", "pump-it-black-eyed-peas"])

add(slug="upside-down-diana-ross", song="Upside Down", artist="Diana Ross",
  kind="song", status="hot", genre="Disco / soul", dj="soul", artists=["diana-ross"], since="2026-11-03",
  platforms=[["Instagram", "Trending Reels sound for flip-the-camera transitions", "buf"]],
  hook="Diana Ross' Upside Down is a trending Instagram Reels sound for flip-the-camera transitions. How to do the trend.",
  intro="Diana Ross' 1980 hit Upside Down is a trending Reels sound on Instagram, thanks to a transition that fits the title perfectly.",
  trend="Creators mouth the lyrics, flip the camera upside down and use hand gestures to reveal a new hairstyle, outfit or makeup look on the other side of the turn.",
  why="Nile Rodgers' guitar groove is one of the most recognizable in pop, and the lyric literally tells you what to do with the camera. Easy instruction plus a classic song equals a trend.",
  tips=["Flip the phone on the word 'upside'.", "Hide the cut with your hand.", "Before and after beauty looks perform best."],
  faq=[["What is the Upside Down trend on Instagram?", "Creators lip-sync Diana Ross' Upside Down, flip the camera and reveal a new look."]],
  related=["housewife-tate-mcrae", "touch-the-sky-kanye-west-toggle-on", "pump-it-black-eyed-peas"])

add(slug="drop-it-like-its-hot-x-stayin-alive-mashup", song="Drop It Like It's Hot x Stayin' Alive", artist="Altego (mashup of Snoop Dogg and Bee Gees)",
  kind="song", status="hot", genre="Mashup", dj="blends", artists=["snoop-dogg", "bee-gees"], viral=["in-da-club-x-big-dawgs", "break-ya-neck-x-up"], since="2026-11-03",
  platforms=[["Instagram", "No. 1 on Buffer's trending Instagram sounds list for November", "buf"]],
  hook="Altego's Drop It Like It's Hot x Stayin' Alive mashup is Instagram's top trending sound. Why mashups win and how to make your own blend.",
  intro="The top trending sound on Instagram in Buffer's November list is not a new single, it is a mashup: Altego's mix of Snoop Dogg and Pharrell's Drop It Like It's Hot with the Bee Gees' Stayin' Alive.",
  trend="Creators zoom slowly into an encouraging message for their followers, with the mashup's groove carrying the moment. It is also a favorite for dance and nightlife clips.",
  why="Mashups give two generations a song they both know at once. Stayin' Alive's disco groove and Drop It Like It's Hot's minimal beat sit together naturally, which is the secret of every great blend: the tempo and groove match before anything else.",
  tips=["Zoom slowly into your message on the drop.", "Mashups of two classics travel further than new songs.", "Want your own? Lock tempo first, then key."],
  faq=[["Who made the Drop It Like It's Hot x Stayin' Alive mashup?", "The trending version is the Altego mix."],
       ["Can I make my own mashup?", "Yes. Ibiza's Blend Studio and King of Blends DJ put vocals over matching beats for free, and Ibiza Viral has ready-made blends like In Da Club on the Big Dawgs beat."]],
  related=["last-christmas-wham", "touch-the-sky-kanye-west-toggle-on", "pump-it-black-eyed-peas"])

add(slug="touch-the-sky-kanye-west-toggle-on", song="Touch the Sky", artist="Kanye West",
  kind="format", status="hot", genre="Hip-hop", dj="hiphop", artists=["kanye-west"], since="2026-11-03",
  platforms=[["Instagram", "The 'Toggle on' reveal trend (audio built on Touch the Sky)", "buf"]],
  hook="Instagram's 'Toggle on' trend uses a snippet of Kanye West's Touch the Sky. How brands and creators use the switch reveal.",
  intro="One of Instagram's most useful trends for creators and brands uses a snippet of Kanye West's 2005 single Touch the Sky: the 'Toggle on' reveal.",
  trend="An animated ON/OFF switch flips on screen, and the video cuts to a new look, product or announcement. Brands use it to tease launches; creators use it for glow-ups and 'holiday mode on' posts.",
  why="The horn sample from Curtis Mayfield's Move On Up is pure triumph, so anything revealed after the switch feels like a victory. The format is simple to copy and fits any niche.",
  tips=["Put the switch animation right before the horns.", "Use it for launches, 'holiday mode on' or glow-ups.", "Keep the reveal shot bright and centered."],
  faq=[["What song is the Toggle on trend?", "The audio uses a snippet of Kanye West's Touch the Sky."]],
  related=["drop-it-like-its-hot-x-stayin-alive-mashup", "upside-down-diana-ross", "famous-mozzy-iamsu-nonchalant-trend"])

add(slug="pump-it-black-eyed-peas", song="Pump It", artist="The Black Eyed Peas",
  kind="format", status="hot", genre="Pop / hip-hop", dj="pop", artists=["black-eyed-peas"], since="2026-11-03",
  platforms=[["Instagram", "The labeled 'mini vlog' trend", "buf"]],
  hook="The Black Eyed Peas' Pump It powers Instagram's labeled mini vlog trend. How to film yours.",
  intro="Pump It, the Black Eyed Peas' 2005 hit built on the classic surf-rock riff of Misirlou, is the soundtrack to Instagram's mini vlog trend.",
  trend="Creators label every part of their day as if it were a game loadout: the setting, the fuel (coffee), the tools, the outfit. Each label pops on a beat of the riff.",
  why="The riff is fast and urgent, so even ordinary mornings feel like a mission. The labeling format makes boring footage interesting and is easy to adapt to any job or hobby.",
  tips=["One label per beat.", "Film your real routine: it does not need to be glamorous.", "End on the main 'mission' of your day."],
  faq=[["What is the Pump It mini vlog trend?", "Creators label each part of their day on the beat of the Black Eyed Peas' Pump It."]],
  related=["kung-fu-fighting-bottle-stack", "touch-the-sky-kanye-west-toggle-on", "whatcha-say-jason-derulo"])

add(slug="famous-mozzy-iamsu-nonchalant-trend", song="Famous (I'm the One)", artist="Mozzy & Iamsu!",
  kind="format", status="hot", genre="Hip-hop", dj="hiphop", artists=[], since="2026-11-20",
  platforms=[["TikTok", "The 'tries to act nonchalant' throwback trend", "ne"]],
  hook="TikTok's 'tries to act nonchalant' throwback trend uses Mozzy and Iamsu!'s Famous. How siblings are doing it.",
  intro="Mozzy and Iamsu!'s Famous (I'm the One) is behind one of TikTok's funniest family trends right now.",
  trend="Siblings or old friends pose today, acting cool and nonchalant, then cut to old home videos of themselves going completely all in: dancing wildly, singing, performing for the camera.",
  why="The contrast between grown-up cool and childhood energy is instantly relatable, and the song's confident West Coast bounce makes the 'cool' half of the joke work.",
  tips=["Dig out real throwback footage: it has to be authentic.", "Stay stone-faced in the present-day shot.", "Siblings and childhood friends work best."],
  faq=[["What song is the act nonchalant throwback trend?", "Famous (I'm the One) by Mozzy and Iamsu!."]],
  related=["whatcha-say-jason-derulo", "touch-the-sky-kanye-west-toggle-on"])

add(slug="beat-it-michael-jackson", song="Beat It", artist="Michael Jackson",
  kind="song", status="steady", genre="Pop / rock", dj="bigmichael", artists=["michael-jackson"], since="2026-06-01",
  platforms=[["YouTube", "No. 5 song of 2026 in the US on YouTube's year-end recap", "yt"]],
  hook="Michael Jackson's Beat It is one of YouTube's top songs of 2026 in the US. Why a 1983 classic is beating new releases.",
  intro="More than four decades after release, Beat It is one of the biggest songs of 2026. YouTube's year-end recap lists it as the No. 5 song of the year in the US, ahead of almost every new release.",
  trend="The song powers dance covers, sports highlights and 'legend' edits, and the iconic intro and Eddie Van Halen guitar solo are everywhere in Shorts and Reels.",
  why="Michael Jackson's catalog keeps finding new audiences through short video, film and games. Beat It in particular has a riff and a dance that anyone can recognize in one second.",
  tips=["Use the opening riff as your hook.", "Dance covers with the famous moves still go viral.", "The guitar solo is perfect for sports highlight peaks."],
  faq=[["Is Beat It popular in 2026?", "Yes. YouTube's 2026 recap lists it as the No. 5 song of the year in the US."],
       ["Where can I hear Michael Jackson nonstop?", "Ibiza's Big Michael Radio is a free nonstop mix in your browser."]],
  related=["gta-6-soundtrack-trending-songs", "dai-dai-shakira-burna-boy", "babydoll-dominic-fike"])

add(slug="babydoll-dominic-fike", song="Babydoll", artist="Dominic Fike",
  kind="song", status="steady", genre="Alt pop", dj="pop", artists=[], since="2026-06-01",
  platforms=[["YouTube Shorts", "One of the top songs on YouTube Shorts in 2026", "yt"]],
  hook="Dominic Fike's Babydoll is one of the top YouTube Shorts songs of 2026. Why the short song works so well in short video.",
  intro="Babydoll by Dominic Fike is one of the defining sounds of YouTube Shorts in 2026, named in YouTube's year-end recap of the top Shorts songs.",
  trend="Its laid-back, lo-fi guitar feel soundtracks aesthetic edits, skate and surf clips, day-in-the-life vlogs and photo dumps.",
  why="The song is short and loops naturally, which is exactly what a Shorts feed rewards. It sounds relaxed without being sleepy, so it fits almost any everyday content.",
  tips=["Photo dumps and daily vlogs fit best.", "Let the loop restart cleanly at the end.", "Natural light, no heavy filters."],
  faq=[["Is Babydoll by Dominic Fike trending?", "Yes. YouTube named it one of the top Shorts songs of 2026."]],
  related=["what-more-can-i-say-teddy-swims", "my-moon-my-man-trend", "beat-it-michael-jackson"])

add(slug="dilruba-dilnasheen-siddhant-kaushal", song="Dilruba Dilnasheen", artist="Siddhant Kaushal & Rito Riba",
  kind="song", status="hot", genre="Indian pop", dj="bollywood", artists=[], since="2026-11-25",
  platforms=[["TikTok", "No. 4 song worldwide, about 16,400 new videos a day, up 18% in a week", "tok"]],
  hook="Dilruba Dilnasheen is a top-5 TikTok song worldwide. The Indian pop track and the trend behind it.",
  intro="Dilruba Dilnasheen by Siddhant Kaushal and Rito Riba is one of the world's biggest TikTok songs right now. It is No. 4 worldwide with about 16,400 new videos a day, up 18% in a week.",
  trend="It is used for romantic edits, wedding season content and dance clips, with its sweeping melody fitting slow-motion and dramatic close-ups.",
  why="South Asian music has one of the biggest and most active audiences on short video, and a romantic hook during wedding season travels quickly across the diaspora worldwide.",
  tips=["Wedding and festive outfit content fits perfectly.", "Use slow motion on the melody's peak.", "Dance duets do especially well."],
  faq=[["Who sings Dilruba Dilnasheen?", "Siddhant Kaushal and Rito Riba. It is No. 4 on TikTok's worldwide song chart in early December 2026."]],
  related=["bonito-bonito-thiago-navarro", "dai-dai-shakira-burna-boy"])

add(slug="callaita-bad-bunny", song="Callaita", artist="Bad Bunny",
  kind="song", status="hot", genre="Reggaeton", dj="reggaeton", artists=["bad-bunny"], since="2026-11-25",
  platforms=[["Instagram", "No. 9 trending Reels song this week", "mig"]],
  hook="Bad Bunny's Callaita is back on Instagram's trending Reels songs. How creators use it for beach, travel and nightlife.",
  intro="Bad Bunny's Callaita, the laid-back reggaeton hit with Tainy, is No. 9 on Instagram's trending Reels songs in early December 2026.",
  trend="It soundtracks beach days, travel reels, nightlife and lifestyle content. Its slow, sunny groove is especially popular with people escaping winter to warmer places.",
  why="Bad Bunny is one of the most streamed artists in the world, and Callaita is his most relaxed hit: easy to put under almost anything that feels like a vacation.",
  tips=["Sun, water and night lights fit best.", "Slow pans over fast cuts.", "Escape-winter travel content is perfect for December."],
  faq=[["Is Callaita by Bad Bunny trending?", "Yes. It is a top-10 trending song on Instagram Reels in early December 2026."]],
  related=["bonito-bonito-thiago-navarro", "olimpo-neton-vega-fuerza-regida", "dai-dai-shakira-burna-boy"])

DJ_NAMES = {"christmas": "Christmas DJ", "gamenight": "GT AutoTracks DJ", "y2010": "2010 Throwback DJ", "pop": "Pop DJ", "latin": "Latin DJ",
  "regional": "Regional Mexican DJ", "afrobeats": "Afrobeats DJ", "ibiza": "Ibiza Anthems DJ", "soul": "Soul & Funk DJ", "blends": "King of Blends",
  "hiphop": "Hip-Hop DJ", "bigmichael": "Big Michael Radio", "bollywood": "Bollywood DJ", "reggaeton": "Reggaeton DJ"}

slugs = {t["slug"] for t in T}
for t in T:
  t.setdefault("viral", []); t["updated"] = UPDATED
  assert t["dj"] in DJ_NAMES, t["dj"]
  for r in t["related"]: assert r in slugs, (t["slug"], r)
  for p in t["platforms"]: assert p[2] in SOURCES, p
  assert len(t["hook"]) <= 170, (t["slug"], len(t["hook"]))
out = {"v": 1, "updated": UPDATED, "sources": SOURCES, "djs": DJ_NAMES,
  "hub": {"intro": "What the internet is playing right now, explained. Ibiza tracks the songs and sounds taking off across TikTok, Instagram Reels, YouTube Shorts, Spotify and the Billboard charts, then tells you what each trend is, why it is working and how to ride it. Every song links straight into a free nonstop DJ mix, so you can go from scrolling to playing in one tap."},
  "items": T}
json.dump(out, open(sys.argv[1] if len(sys.argv) > 1 else "trends.json", "w"), ensure_ascii=False, indent=1)
print(len(T), "trends")
