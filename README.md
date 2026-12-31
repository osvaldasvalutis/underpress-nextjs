# UnderPress NextJS

## Instagram

Visitors never load anything from Instagram: the site keeps its own copy of the posts, in the database (Neon) and the files storage.

**When:** Vercel calls `/api/instagram-sync` once a day, at 04:00 UTC (`vercel.json`), on production only. It needs `INSTAGRAM_ACCESS_TOKEN` (a system user's token from the Meta app) and `CRON_SECRET`. To run it by hand: `curl -H "Authorization: Bearer <CRON_SECRET>" <site>/api/instagram-sync`.

**What it fetches:**

- `instagram-posts`: every post whose first item is an image and which has at least one more item. Only new ones are added: the title, slug, description and tags come from the caption, and can be changed in `/admin`, as the sync never overwrites them. Later changes on Instagram (edits, deleted posts) aren't picked up.
- `instagram-videos`: the 5 latest videos of all the other posts, reels hidden from the profile's grid included. When there's a newer one, the oldest is deleted along with its files.

Instagram gives no file of some videos (usually because of copyrighted music): in a post only the cover is saved, and `instagram-videos` skips them.

**Where it's shown:**

- Home page: the videos of `instagram-videos`, then those of `instagram-posts`, both newest first, one after another in the background.
- Darbai: all of `instagram-posts`, pinned ones first, each with a page of its own.
- Service pages: the first image of the 10 newest `instagram-posts` that have the service's hashtag (`tags` in `content/markdown/paslaugos`), pinned ones first.

Posts marked as hidden in `/admin` aren't shown anywhere.

## TODO

- **When launching the site, let search engines in:** delete `headers()` from `next.config.mjs` and deploy. Until then every response has `X-Robots-Tag: noindex`, which keeps the whole site out of Google. Afterwards `curl -sI https://www.underpress.lt/ | grep -i x-robots-tag` should print nothing.
- Service pages still show few Instagram photos, because very few posts have a service hashtag such as #ukvietimai. You can add them in /admin.
