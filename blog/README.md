# IBIZA blog content (branch `blog`)

ibizadj.app/blog, /blog/<slug> and the RSS feed /blog/feed.xml read `blog/posts.json` from this branch live.
Push here and the site updates in about 10 minutes, with no deploy. Never push blog posts to `main`.

Edit `posts.py`, then run `python3 posts.py > posts.json` and push. Each post:
slug, date (ISO UTC), kicker, title, excerpt, tags[], cover (image URL), coverAlt, body[].
Body blocks: "paragraph text with **bold** and [links](/viral)", {"h": "Heading"}, {"ul": [..]},
{"video": {"slug","src","poster","title"}}, {"img": url, "alt": ".."}, {"cta": ["Label", "/link"]}.
Set "draft": true to hide a post. Never delete a published post (links are shared).
