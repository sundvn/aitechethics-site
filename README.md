# aitechethics.com

Static website for AI TECH ETHICS: plain HTML, one stylesheet, small scripts and self-hosted fonts. GitHub Pages publishes the `main` branch (root folder). See `DEPLOY.md` for hosting notes.

## Files you can edit

| What | File |
| --- | --- |
| Site title, logos, LinkedIn profile link | `data/site.json` |
| LinkedIn posts | `data/linkedin.json` (shown in the LinkedIn posts carousel on `content.html`) |
| Content: book, memes, hand-drawn cartoons, videos, presentations, documents, podcasts, other images | `data/content-items.json` (shown on `content.html`) |
| Images for memes, cartoons, covers and thumbnails | `assets/img/content/` |
| Page text, one file per page | `data/content/*.json` |
| Logo images, favicon | `assets/img/` |

## Editing with Pages CMS (no code)

Pages CMS (https://pagescms.org) is a free editor that signs in with GitHub and saves changes as commits to this repository.

First-time login:
1. Open https://app.pagescms.org/github/sundvn/aitechethics-site (the **Edit** link in the site footer goes to the same place).
2. Choose **Sign in with GitHub** and sign in as `sundvn`.
3. When GitHub asks, install or authorize the **Pages CMS** GitHub App. Choose **Only select repositories** and pick `aitechethics-site` (or all repositories), then approve.
4. Back in Pages CMS, open `sundvn/aitechethics-site`. The sidebar lists **Site title and logo**, **Content: LinkedIn posts**, **Content: book, memes, cartoons, videos, presentations, podcasts**, **Page text** and **Logos and images**.

Only a GitHub account with write access to this repository can save changes. Visitors who click Edit but cannot sign in with such an account cannot change anything.

Saving in Pages CMS commits straight to the default branch, `main`. GitHub Pages publishes `main`, so those edits go live on their own within a minute or two, with no pull request and no merge. Changes made on another branch, such as the `site-refresh` pull request, only go live after that branch is merged into `main`.

### Page text
Each page has a list of text blocks under **Page text**. `Where it appears` says which element the block is (for example `h1 .display: ...`). Edit `Text`. Most blocks are plain text; some contain simple HTML such as `<em>`, `<strong>` or `<a href="...">` links, and a few contain `<svg>` icons. Keep that markup and only change the words. Do not change the `ID`.

## How to add a LinkedIn post

LinkedIn posts are shown in the **LinkedIn posts** carousel on the Content page (`content.html#linkedin`). The old `linkedin.html` redirects there.

1. On LinkedIn, open the post, click the **⋯** (three dots) menu on the post and choose **Embed this post**.
2. In the code LinkedIn shows, copy only the URL inside `src="..."`. It looks like `https://www.linkedin.com/embed/feed/update/urn:li:share:7123456789012345678` or `...urn:li:activity:7123456789012345678`.
3. In Pages CMS open **LinkedIn posts**, add an entry, paste the URL into **Embed URL**, add an optional **Caption**, and make sure **Placeholder** is off. Put newer posts first. Save.
4. Or edit `data/linkedin.json` directly and add a block such as:
   ```json
   { "embed": "https://www.linkedin.com/embed/feed/update/urn:li:activity:7123456789012345678", "caption": "Optional caption" }
   ```
   Separate entries with commas.

The two entries marked `"placeholder": true` are examples. They are not shown on the site. Replace them or delete them. Only public posts can be embedded. Optional: add a **Title**, a **Date**, or a **Thumbnail image** for the card face. Without a thumbnail the card shows the caption or title. Clicking the centre card opens the LinkedIn embed with a **View on LinkedIn** link. If no posts are listed, the LinkedIn carousel is hidden.

## How to add content (book, memes, cartoons, videos, presentations, podcasts)

The **Content** page (`content.html`) starts with a featured **Book** section, then up to seven carousels stacked from top to bottom, each with a heading: **Memes**, **Cartoons (hand-drawn)**, **Videos**, **Presentations** (decks and documents), **Podcasts**, **LinkedIn posts** and **Images** (other images). Links at the top of the page jump to a section. A section with no real items is hidden; if every section is empty the page shows a short note. The old `presentations.html` and `linkedin.html` redirect to this page.

Images, videos, presentations, documents and podcasts come from `data/content-items.json`. LinkedIn posts come from `data/linkedin.json` (see above).

Each carousel is a 3D coverflow: the centre item is large and flat, and its neighbours are smaller and angled. Move through it with the arrows, by swiping or dragging, with a horizontal trackpad scroll, or with the left and right arrow keys when it has focus. Dots, or an "n / m" counter for long lists, show the position. Clicking a side item brings it to the centre; clicking the centre item opens it (a larger view for images, a player for videos and podcasts, a viewer for decks and documents, the LinkedIn embed for posts). With "reduce motion" turned on, the carousel is flat. Decks, documents, Drive images and Drive videos show a Drive thumbnail on the card (`https://drive.google.com/thumbnail?id=<ID>&sz=w1600`, with `https://lh3.googleusercontent.com/d/<ID>=w1600` as fallback); if no thumbnail loads, a card with the title is shown.

### Fields in `data/content-items.json`

| Field | Meaning |
| --- | --- |
| `drive` | **Main field.** Google Drive share link or file ID. The file must be shared as **Anyone with the link: Viewer**. |
| `type` | `meme`, `cartoon`, `tamil`, `image`, `video`, `presentation`, `document`, `framework`, `lecture`, `podcast` or `book`. This decides the section. `meme` goes in Memes, `cartoon` in Cartoons (hand-drawn), `tamil` in AI Ethics in Tamil (right after Cartoons), `image` in Images at the bottom, `book` in the featured Book section. |
| `title` | Title shown on the card and when opened. |
| `link` | A link outside Drive: for podcasts a Spotify, Apple Podcasts or YouTube link; for videos a YouTube link. (`video` is still read as well.) |
| `tag` | Optional label on the card. |
| `subtitle`, `author`, `publisher`, `edition`, `year` | Book only, all optional. `year` is shown only when filled in. |
| `event` | Optional event, venue or show. |
| `date` | Used to sort newest first within each carousel, for example `March 2026`, `12 March 2026` or `2026-03-12`. Items without a readable date come last. |
| `description` | Optional one or two lines. |
| `image` | Optional uploaded image in `assets/img/content/`: the image itself, or a cover for a video or podcast. If both `image` and `drive` are set, the uploaded image is shown on the card. |
| `slides` | `true` only if `drive` is a bare file ID of a native Google Slides deck. `false` forces the Drive file preview (`https://drive.google.com/file/d/<ID>/preview`), useful for a PowerPoint file opened through a Slides link. Slides links that contain `rtpof=true` are PowerPoint files and use the Drive preview automatically. |
| `placeholder` | `true` hides the item. |

### Sharing from Google Drive (all types)
1. Put the file in Google Drive.
2. Click **Share** and set **General access** to **Anyone with the link: Viewer**. Without this the site cannot show the file.
3. Click **Copy link**. Links look like `https://drive.google.com/file/d/<ID>/view?usp=sharing`, or `https://docs.google.com/presentation/d/<ID>/edit?usp=sharing` for native Google Slides.
4. In Pages CMS open **Content: book, memes, cartoons, videos, presentations, podcasts**, add an entry, paste the link into **Google Drive link (paste here)**, choose the **Type**, fill in **Title**, **Date** and any optional fields, make sure **Placeholder** is off, and save.

Images and cartoons are shown by linking to Google Drive; do not store copies of them in this repository. Every Drive file must be shared as **Anyone with the link: Viewer**.

The page reads the file ID from the link, so paste the link exactly as Drive gives it (a bare file ID also works).

### Meme
Set **Type** to Meme and paste the Drive link. Memes appear in the Memes carousel.
```json
{ "drive": "https://drive.google.com/file/d/<ID>/view?usp=sharing", "type": "meme", "title": "Title", "date": "June 2026" }
```

### Image (other images)
Set **Type** to Image for images that are not memes or cartoons. They appear in the Images carousel at the bottom of the page.

### Book
Add an entry with **Type** set to Book (featured at the top) and paste the book's Drive link (a PDF shared as Anyone with the link: Viewer). It appears as a featured section at the top of the Content page, with the cover on the left and a **Read the book** button that opens the full Drive preview. Optional fields: **Subtitle**, **Author**, **Publisher** (shown as "Published by ..."), **Edition and publication date**, and **Publication year** (leave empty to show no year). **Description** can hold several paragraphs; leave a blank line between them. Only the first visible book entry is shown. A **Book** link in the site footer points to `content.html#book`.
```json
{ "drive": "https://drive.google.com/file/d/<ID>/view?usp=sharing", "type": "book", "title": "#BetaverseMusings", "subtitle": "Satire, Sarcasm, and Expressions associated with AI Ethics and Governance", "author": "Sundaraparipurnan Narayanan", "publisher": "AI Tech Ethics", "edition": "First edition, August 2024", "year": "" }
```

### Cartoon (hand-drawn)
Set **Type** to Cartoon (hand-drawn) and paste the Drive link of the drawing. Cartoons appear in their own carousel, right after Memes. The drawing can be an image or a PDF in Drive; the card shows the Drive thumbnail (page 1 for a PDF). Opening a single-page PDF shows the large drawing. If a PDF cartoon has several pages, set **Number of pages** to the page count so opening it shows the full Drive preview.

### Disclaimer
A small note is shown under the Memes and Cartoons carousels: "These memes and cartoons are contextual references, used to raise awareness of AI ethics issues. They are not meant to portray or malign any organisation or individual." To change it, edit the block with ID `content-5` under **Page text > Content page** in Pages CMS.

### Presentation or document
Paste the Drive link (PDF, PPTX, native Google Slides or another Drive file) and set **Type** to Presentation or Document. Decks and documents open in a viewer with an **Open in Drive** link. Native Google Slides use `https://docs.google.com/presentation/d/<ID>/embed`; other Drive files use `https://drive.google.com/file/d/<ID>/preview`.
```json
{ "drive": "https://drive.google.com/file/d/<ID>/view?usp=sharing", "type": "presentation", "title": "Title of the deck", "event": "Event or venue", "date": "March 2026" }
```
Fallback: if `drive` is empty, an entry may use `"pdf": "assets/decks/file.pdf"` for a PDF stored in the repository.

### AI Ethics in Tamil
Set **Type** to AI Ethics in Tamil and paste the Drive link of the PDF (shared as Anyone with the link: Viewer). These items appear in their own **AI Ethics in Tamil** carousel, right after Cartoons. The card shows the Drive thumbnail (page 1 for a PDF), and clicking the centre card opens the full Drive preview with every page, with an **Open in Drive** link. The section stays hidden while it has no entries.

```json
{ "drive": "https://drive.google.com/file/d/<ID>/view?usp=sharing", "type": "tamil", "title": "AI Ethics in Tamil with memes" }
```

### Framework
Set **Type** to Framework and paste the Drive link of the framework image (PNG or JPG, shared as Anyone with the link: Viewer). Frameworks appear in their own **Frameworks** carousel, right after Presentations. The card shows the Drive thumbnail, and clicking the centre card opens the larger image. A framework image can also be uploaded with **Upload an image or cover** (the current framework images are stored in `assets/frameworks/` and referenced by `image`); an uploaded image is shown instead of the Drive thumbnail, both on the card and in the larger view. The Frameworks section stays hidden while it has no entries.

```json
{ "drive": "https://drive.google.com/file/d/<ID>/view?usp=sharing", "type": "framework", "title": "CRISP Framework" }
```

### Lecture
Set **Type** to Lecture and paste the lecture page URL into **Link outside Drive**. Lectures appear in their own **Lectures** carousel, right after Frameworks. If the lecture page has a YouTube video, paste the YouTube link into **Lecture video (YouTube link, optional)**: the card shows the video thumbnail, and clicking the centre card plays the video, with an **Open lecture page** link. Without a video, the card shows the picture given in **image** (an external image URL is fine), or a title card, and clicking opens the lecture page in a new tab. The Lectures section stays hidden while it has no entries.

```json
{ "type": "lecture", "title": "Understanding AI Governance through Games", "link": "https://aiethicscourse.org/lectures/understanding-ai-gov-through-games", "video": "https://www.youtube.com/watch?v=<ID>" }
```

### Video
Set **Type** to Video and paste a Drive video link into **Google Drive link**, or a YouTube link into **Link outside Drive**.

### Podcast
Set **Type** to Podcast and add one of:
- a Spotify episode or show link, for example `https://open.spotify.com/episode/<ID>` (played with `https://open.spotify.com/embed/episode/<ID>`);
- an Apple Podcasts link, for example `https://podcasts.apple.com/us/podcast/<name>/id<ID>` (played with `embed.podcasts.apple.com`);
- a YouTube link;
- a Google Drive audio file link (played with the Drive preview player).

The card shows the cover image if you upload one or give a Drive link with a picture, otherwise a styled podcast card with the title. Opening the card plays the episode.
```json
{ "type": "podcast", "title": "Episode title", "event": "Show name", "date": "April 2026", "link": "https://open.spotify.com/episode/<ID>" }
```

The placeholder entries are examples and are not shown on the site.

## Preview locally

Run `python3 -m http.server 8080` in this folder and open http://localhost:8080. The LinkedIn and Content lists load with JavaScript, so open them through the server, not as local files.
