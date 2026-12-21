# Putting the new aitechethics.com online

This is a **static website**: plain HTML, one stylesheet, two small scripts and self-hosted fonts. No build step on the server, no database, no CMS, no trackers and no third-party requests. Any host that serves files will do.

Nothing here has been deployed. The current Google Sites version stays live until you switch.

## What is in the folder

```
index.html            Sundar's profile: ten areas of work, two ways in, clause-to-control explorer,
                      standards and government (with what can and cannot be shared), research, career
capabilities.html     Work with me: method, the five capabilities, how the roles fit, career path
record.html           Record: doctorate, designations, LinkedIn event posts, talks, the original site's work
contact.html          Email, routes, what to include
lab/index.html        The EXPLORE Lab: team cards (each linked to their papers and patents), past interns,
                      seven threads, nine instruments, method, collaborate
lab/research.html     All papers and all 14 patent applications, grouped by topic, with authors linked
standards.html        Redirect to the standards section on the home page
404.html              Not-found page
home/, about/, research-work/, frameworks/, awareness-communication/, open-source-initiative/
                      Tiny redirect pages so links to the old Google Sites addresses land on the new pages
assets/site.css       All styles (design tokens at the top)
assets/site.js        Navigation, search (Ctrl K or /), hero network, explorer, filters, reveals
assets/search-index.js  Search entries and hero network data
assets/fonts/         Newsreader, Instrument Sans, JetBrains Mono (SIL Open Font License)
assets/og.png         1200x630 social preview image
assets/img/           Logo (light and dark variants, trimmed), favicon and apple-touch-icon
CNAME, robots.txt, sitemap.xml, .nojekyll
```

## 1. Preview it on your computer

From this folder run `python -m http.server 8080`, then open http://localhost:8080.

## 2. Choose a host

Your domain sits in **Squarespace Domains** (the old Google Domains). The current site is on Google Sites, so the switch is a DNS change.

### Option A: Netlify Drop (fastest, no Git)
1. Go to https://app.netlify.com/drop and drag this folder (the one with `index.html`) onto the page.
2. You get a `*.netlify.app` address straight away. Check every page there first.
3. **Domain management > Add a domain**: enter `aitechethics.com`.
4. In **Squarespace Domains > DNS settings**, add the records Netlify shows you (a `CNAME` for `www` and an `A` or `ALIAS` for `@`). Copy the values from Netlify; do not guess them.
5. Remove the Google Sites records for `www` and `@` so the domain stops pointing at the old site.

### Option B: GitHub Pages
1. Create a repository and upload the **contents** of this folder so `index.html` is at the root.
2. **Settings > Pages**: deploy from branch `main`, folder `/ (root)`. The `CNAME` file already names `aitechethics.com`.
3. In Squarespace DNS add four `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, and a `CNAME` for `www` pointing to `<your-github-username>.github.io`. Remove the old Google Sites records.
4. When DNS resolves, tick **Enforce HTTPS**.

### Option C: Firebase Hosting (Google Cloud)
`npm install -g firebase-tools`, `firebase login`, `firebase init hosting` (public directory `.`, not a single-page app, do not overwrite `index.html`), then `firebase deploy`, and add the custom domain in the Firebase console.

## 3. Check the launch
- `https://aitechethics.com` and `https://www.aitechethics.com` both load with a padlock.
- Profile, Work with me, Standards, Record, Contact, the Lab and Lab research all open.
- An old address such as `https://aitechethics.com/about` lands on the new page.
- Search opens with Ctrl K (Cmd K on a Mac) or the Search button.
- On a phone: the menu, the capability tabs, Lab threads and the filters all work.
- Add the domain to Google Search Console and submit `sitemap.xml`.

## 4. Before you switch: content to move from Google Sites
The art, short stories, memes, games, Responsible AI in Tamil and open-source pages on the old site are listed by title on `record.html#archive`, but their pictures and text are not copied yet. Download anything you want to keep before the old site goes offline.

## 5. Adding LinkedIn posts yourself
The Events section of `record.html` is a LinkedIn stream you fill by hand. No rebuild is needed.
1. On LinkedIn, open the post, click the three dots on it and choose **Embed this post**. Copy the `<iframe ...></iframe>` code.
2. Open `record.html` in any text editor and find the comment `LINKEDIN STREAM: paste LinkedIn embed codes here`.
3. Paste each iframe on its own line between that comment and `END OF LINKEDIN STREAM`, newest first.
4. Save and upload `record.html` to your host again.
The posts appear as a grid of cards, and the "Event posts from LinkedIn" note hides itself once the first post is in. Only public posts can be embedded.

## 6. Editing later
- **Email** appears in the footers, the contact page and `mailto:` links. Search and replace `Sundar.Narayanan@aitechethics.com`.
- **The record date** is in every footer ("Record updated December 2026").
- **Lab team profiles**: the six team cards and four past interns are in `lab/index.html`. Their papers and patents are linked from `lab/research.html`.
