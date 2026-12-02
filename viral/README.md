# Ibiza · Viral Hits (ibizadj.app/viral)

Files on this branch are pulled at build time by `viral-build.js` (pinned commit, sha-checked).

Add a new viral blend:
1. Put the file in `viral/media/` (video: 720x1280 H.264 MP4 with `-movflags +faststart`, ~1-3 MB per 30 s, plus a `<slug>.jpg` poster; audio: MP3).
2. Add one entry to `viral/viral.json` (slug, type video|audio, artists, title, vocal, beat, caption, media, sha1, bytes, dur, explicit, added; optional poster, poster_sha1, blend = /blend/<slug> page).
   Titles say "AI Blend", never "leak" or "unreleased".
3. Commit, then bump the pinned commit (and viral-core.js sha if it changed) in `viral-build.js` and redeploy through the ship queue.

## Blend Studio shelf (Dec 2 2026)
viralbs.js/viralbs.css are injected into index.html only. They read /viral/a/feed.json and show a "Viral Hits" row at the top of Blend Studio (#bstudio .bs-magic). Adding a blend to viral.json adds it to the page AND Blend Studio. ?viralbs=0 turns the shelf off.
