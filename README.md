# aitechethics.com

Static website for AI TECH ETHICS: plain HTML, one stylesheet, small scripts and self-hosted fonts. GitHub Pages publishes the `main` branch (root folder). See `DEPLOY.md` for hosting notes.

## Files you can edit

| What | File |
| --- | --- |
| Site title, logos, LinkedIn profile link | `data/site.json` |
| Featured LinkedIn posts | `data/linkedin.json` (shown on `linkedin.html`) |
| Presentations (Google Drive) | `data/presentations.json` (shown on `presentations.html`) |
| Page text, one file per page | `data/content/*.json` |
| Logo images, favicon | `assets/img/` |

## Editing with Pages CMS (no code)

Pages CMS (https://pagescms.org) is a free editor that signs in with GitHub and saves changes as commits to this repository.

First-time login:
1. Open https://app.pagescms.org/github/sundvn/aitechethics-site (the **Edit** link in the site footer goes to the same place).
2. Choose **Sign in with GitHub** and sign in as `sundvn`.
3. When GitHub asks, install or authorize the **Pages CMS** GitHub App. Choose **Only select repositories** and pick `aitechethics-site` (or all repositories), then approve.
4. Back in Pages CMS, open `sundvn/aitechethics-site`. The sidebar lists **Site title and logo**, **LinkedIn posts**, **Presentations**, **Page text** and **Logos and images**.

Only a GitHub account with write access to this repository can save changes. Visitors who click Edit but cannot sign in with such an account cannot change anything.

Saving in Pages CMS commits straight to the default branch, `main`. GitHub Pages publishes `main`, so those edits go live on their own within a minute or two, with no pull request and no merge. Changes made on another branch, such as the `site-refresh` pull request, only go live after that branch is merged into `main`.

### Page text
Each page has a list of text blocks under **Page text**. `Where it appears` says which element the block is (for example `h1 .display: ...`). Edit `Text`. Most blocks are plain text; some contain simple HTML such as `<em>`, `<strong>` or `<a href="...">` links, and a few contain `<svg>` icons. Keep that markup and only change the words. Do not change the `ID`.

## How to add a LinkedIn post

1. On LinkedIn, open the post, click the **⋯** (three dots) menu on the post and choose **Embed this post**.
2. In the code LinkedIn shows, copy only the URL inside `src="..."`. It looks like `https://www.linkedin.com/embed/feed/update/urn:li:share:7123456789012345678` or `...urn:li:activity:7123456789012345678`.
3. In Pages CMS open **LinkedIn posts**, add an entry, paste the URL into **Embed URL**, add an optional **Caption**, and make sure **Placeholder** is off. Put newer posts first. Save.
4. Or edit `data/linkedin.json` directly and add a block such as:
   ```json
   { "embed": "https://www.linkedin.com/embed/feed/update/urn:li:activity:7123456789012345678", "caption": "Optional caption" }
   ```
   Separate entries with commas.

The two entries marked `"placeholder": true` are examples. They are not shown on the site. Replace them or delete them. Only public posts can be embedded. If no posts are listed, the page shows a short note and a **Follow on LinkedIn** link.

## How to add a presentation (Google Drive)

1. Put the deck in Google Drive (PDF, PPTX or a native Google Slides deck).
2. In Drive, click **Share** and set **General access** to **Anyone with the link: Viewer**. Without this the embedded viewer cannot load the file.
3. Click **Copy link**. The link looks like `https://drive.google.com/file/d/<ID>/view?usp=sharing` for PDFs and PPTX files, or `https://docs.google.com/presentation/d/<ID>/edit?usp=sharing` for Google Slides.
4. In Pages CMS open **Presentations**, add an entry and fill in **Title**, **Event or venue**, **Date**, **Description**, and paste the link into **Google Drive link**. Make sure **Placeholder** is off. Save.
5. Or edit `data/presentations.json` directly:
   ```json
   {
     "title": "Title of the deck",
     "event": "Event or venue",
     "date": "March 2026",
     "description": "One or two lines about the talk.",
     "drive": "https://drive.google.com/file/d/<ID>/view?usp=sharing"
   }
   ```

The page reads the file ID from the link, so you can paste the link exactly as Drive gives it (a bare file ID also works). PDFs, PPTX and other Drive files are shown with `https://drive.google.com/file/d/<ID>/preview`; native Google Slides links are shown with `https://docs.google.com/presentation/d/<ID>/embed`. If you enter only a bare ID for a native Google Slides deck, also set `"type": "slides"`. Each card has an **Open in Drive** link.

Fallback: if `drive` is empty, an entry may use `"pdf": "assets/decks/file.pdf"` for a PDF stored in the repository.

The placeholder entries are examples and are not shown on the site.

## Preview locally

Run `python3 -m http.server 8080` in this folder and open http://localhost:8080. The LinkedIn and presentation lists load with JavaScript, so open them through the server, not as local files.
