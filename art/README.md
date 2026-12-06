# IBIZA image bank for the blog (art/)

Stills from Dan's official music videos and photos (source: /mnt/project-files/ibiza-artist-repo), cut Dec 6 2026 for ibizadj.app/blog.
- `<id>.webp` 1600x900 hero, `<id>-s.webp` 800x450 thumb. `art.json` lists each with artists, tags, caption.
- blogart-build.js copies this folder into public/blogart/ at build; blogart.js falls back to jsDelivr (this branch) if that copy is missing.
- Posts are matched by their tags (artist first, then genre). Add stills for a new artist here, add them to art.json, push.
- Left out on purpose: Doechii Nissan Altima (burned-in explicit subtitles), racy frames. Never use on Kids pages.
