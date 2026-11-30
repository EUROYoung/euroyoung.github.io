# EUROYoung website

Website of [EUROYoung](https://euroyoung.eu), the EURO Forum for early-stage researchers in
Operational Research. Built with [Astro](https://astro.build): almost everything you may want
to change is a YAML file in `src/data/`, editable directly on GitHub.

## Where things are

| What | File |
| --- | --- |
| Workshops and PhD schools (dates, venue, plenary speakers, committees, sponsors, photos) | `src/data/workshops.yaml` |
| Programme and other long sections of a workshop page | `src/content/workshops/<id>.md` |
| Panels and sessions (Activities page) | `src/data/activities.yaml` |
| News (home page, News page, RSS feed) | `src/data/news.yaml` |
| Positions, schools and courses | `src/data/opportunities.yaml` |
| Board | `src/data/board.yaml` |
| Email, social links, join form, key numbers | `src/data/site.yaml` |
| Countries of the EURO member societies (map and About page) | `src/data/countries.yaml` |
| Images and PDFs | `public/assets/` (served at `/assets/...`) |
| Look and feel | `src/styles/global.css`, `src/styles/euroyoung.css` |

### Add a workshop

1. Add an entry to `src/data/workshops.yaml` (copy the previous one). `lat` and `lon` place the
   city on the animated map of the home page; `upcoming: true` marks the next edition.
2. Optional: create `src/content/workshops/<id>.md` with the programme (see the other files for
   the format) and put the photos in `public/assets/images/<folder>/`, then set `photos: <folder>`.
3. A plenary speaker needs only `name`; add `affiliation`, `photo`, `title`, `abstract`, `bio`,
   `website` and `slides` when you have them. Without a photo the initials are shown.

### Add a news item or an opportunity

Add an entry at the top of `src/data/news.yaml` or under `open:` in `src/data/opportunities.yaml`.
Expired opportunities go under `past:`.

## Run it on your computer

Node.js 22 or later:

```sh
npm install
npm run dev      # http://localhost:4321, reloads when you edit a file
npm run build    # the site in dist/
```

## Publishing

- **Live site**: every push to `master` is built and published on GitHub Pages by
  `.github/workflows/deploy.yml` (Settings → Pages → Source must be "GitHub Actions").
  The custom domain is in `public/CNAME`.
- **Draft previews**: Cloudflare Pages builds the `draft` branch of the preview repository with
  `npm run build` (output `dist`). There pages get a `noindex` tag and a "Draft preview" label,
  and files over 25 MB (a Cloudflare limit) are left out.

Old addresses of the previous Jekyll site (`/naples2025/`, `/lugano2026/`, `/pastworkshops/`,
`/_pages/workshop22/`, ...) redirect to the new pages; the list is in `astro.config.mjs`.

## The old website

The previous Jekyll site (Minimal Mistakes theme), as it was online until November 2026, is kept
unchanged in the branch [`old-site-jekyll`](https://github.com/EUROYoung/euroyoung.github.io/tree/old-site-jekyll)
and in the tag `jekyll-site-final`. Nothing there is deleted: any page, image or document of the
old site can be recovered from it.
