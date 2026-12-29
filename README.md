# History for the Curious: how to update the website

**Tours, places and testimonials:** use the website's own admin page, **`/admin`** (see "The admin page" below). Everything else you will want to change is in the folder **`src/content`**. On GitHub: open the file, click the pencil icon, edit, then **Commit changes**. The site updates by itself in about a minute. If a mistake breaks the build, Vercel keeps the old site live and shows the error under Deployments.

| To change | Open this file |
|---|---|
| Add, edit or hide **tours** | the admin page (`/admin`), or `src/content/tours.json` |
| The three **region pages** (Western, Eastern, Central Europe): their pictures and 20-photo galleries with captions | `src/content/regions.js` |
| **Pictures** behind each page title, home video, private-tour picture, podcast graphic, About photos, contact details, WhatsApp, LinkedIn, About text | `src/content/site.js` |
| **Picture library**: the places you tour, whose pictures fill tour pages by themselves | the admin page (`/admin`, Places), or `src/content/places.json` |
| **Podcast** platform links, phone numbers, wording (the episode list updates itself) | `src/content/podcast.js` |
| **Articles and musings** (the download buttons) | `src/content/writings.js` |
| **Lectures**: recordings, links, lecture list | `src/content/lectures.js` |
| **Podcast sponsorship** page wording, prices, form and WhatsApp message | `src/content/sponsor.js` |
| Where **form answers** are sent (free key from web3forms.com) | `formKey` in `src/content/site.js` |
| **Donate sidebar**: amounts, currencies, wording and **payment links** | `src/content/donate.js` |
| **Podcast numbers** (the cards near the top of the podcast page) | the admin page (`/admin`, Podcast numbers), or `src/content/numbers.json` |
| **Testimonials** | the admin page (`/admin`, Testimonials), or `src/content/testimonials.json` |

## One-time setup on GitHub (two buttons)
The website has two helpers that run on GitHub by themselves. After uploading these files, start each one once:
1. Open the repository on GitHub and click **Actions** (if asked, click the green button to enable workflows).
2. Click **Save pictures** on the left, then **Run workflow**. It copies every picture still borrowed from the old website (and the logo) into `public/img/old`, repoints the links, saves the picture-library photos into `public/img/places` and adds their photographer credits. **Do this before the domain moves.** Open the finished run to read its report: it lists anything it could not fetch.
3. Click **Update podcast**, then **Run workflow**. From then on it runs four times a day.

Both helpers save their results into the repository, and the site rebuilds itself. If a run fails with a "permission" message, go to **Settings > Actions > General > Workflow permissions** and choose **Read and write permissions**. The helper files live in the folder `.github/workflows`; when uploading by hand, make sure that folder is included (it is hidden on some computers).

## Tour pages build their own pictures
The places list (admin page > Places; stored in `src/content/places.json`) is a picture library: a few captioned photos for each place you tour. When a tour's title, summary or details mention a place in the library, that tour gets, with no extra work:
- a slideshow banner behind its title,
- a **Where we go** row of pictures further down,
- its picture card on the Tours page, and the picture shown when its link is shared on WhatsApp.

So a tour called "Paris & Beyond" shows Paris; a summary that lists "Avignon, Carpentras, Arles" shows those three in that order. A country or area name ("Provence", "Italy", "Central Europe") works too. The library is used on tour pages only: the three region pages keep their own 20 picture slots each, which you fill yourself in `regions.js`.
- **New place, no picture hunting:** on the admin page, Places > Add a place (or, while editing a tour, "A place that isn't in the list"). After you save, the Save pictures helper finds up to three good free-licence photos for it and saves them.
- **Don't like an automatic picture?** Press Skip under it and save: it is replaced on the helper's next run.
- **Your own photo:** Places > that place > Add your own photo. It becomes the place's main picture.
- **Per tour:** on the tour, "Places and their pictures" lets you find the places automatically or switch them off. Star one of the tour's own photos to make it the first banner picture; the tour's other photos and the place pictures follow it.
- The photos come from Wikimedia Commons under free licences that require a credit, which the pages show in small print. Please keep the credits.

## The admin page (/admin)
A private page on the website itself for **tours**, **places** (with their pictures), **testimonials** and the **podcast numbers**. Open `https://historyforthecurious.com/admin` (or the Vercel address followed by `/admin`) and log in with your password. Make your changes, then press **Save and publish** at the bottom. The website updates in about a minute; pictures for new or skipped places arrive a few minutes after that. Every save is recorded on GitHub ("Saved by <name> on the website's admin page"), so any change can be undone from the history. The page is not linked from the website and search engines are told to ignore it.

### Switching it on (one time, about 10 minutes)
1. **Make a GitHub key.** On GitHub: your picture (top right) > **Settings** > **Developer settings** > **Personal access tokens** > **Fine-grained tokens** > **Generate new token**.
   - Name: `Website admin`. Expiration: the longest offered (note the date).
   - Repository access: **Only select repositories** > `vrmhersh/htfc-final`.
   - Repository permissions: **Contents: Read and write**, **Actions: Read-only**, **Commit statuses: Read-only**.
   - Press **Generate token** and copy it (GitHub shows it only once).
2. **Add two settings in Vercel.** Open the project > **Settings** > **Environment Variables**, and add (for Production):
   - `GITHUB_TOKEN`: the key you just copied.
   - `ADMIN_PASSWORDS`: who may log in, as name and password pairs separated by commas, e.g. `Avrumi: a-long-password, Giana: another-long-password`. Each password must be at least 10 characters and must not contain a comma. The name appears on each save.
3. **Redeploy** so the settings take effect: **Deployments** > the newest one > the **⋯** menu > **Redeploy**.
4. Open `/admin` and log in.

- **To remove someone or change a password:** edit `ADMIN_PASSWORDS` in Vercel and redeploy. Anyone removed is logged out.
- **When the GitHub key expires,** the admin page says so. Make a new key (step 1), replace `GITHUB_TOKEN` in Vercel and redeploy.
- The saving program is `api/admin.js` and runs on Vercel. If the website ever moves to different hosting, it needs moving too.

## Link previews (WhatsApp, iMessage, Facebook)
Every page now has its own title, description and picture for link previews; this happens during each build (`scripts/share-pages.mjs`). Tours use their first library picture, other pages their banner, and anything without a picture uses `public/share.jpg` (swap that file to change the default; keep it 1200 x 630 and under 300 KB). Set your real address in `site.js` > `url`. WhatsApp remembers old previews for a while; to test a fresh one, add `?v=2` to the end of the link.

## Testimonials on the home page and tour pages
On the admin page (Testimonials), the star chooses the three shown on the home page and on tour pages. A tour word, e.g. `provence`, makes that testimonial appear first on tours with that word in their heading.

## Adding a new tour
On the admin page, press **New tour**, fill in the boxes and press **Save and publish**. The admin page explains each box.
- Tours sort themselves by start date, and move to "Past tours" by themselves after the end date.
- **Every tour gets its own web page automatically** (`/tours/your-address`). The address is made from the heading and year.
- Status: Open, Sold out/Waiting list or Private. Tick "Hide this tour" to keep it as a draft.
- **Private tours** show their description, photos and podcast episodes like any other tour. Instead of the "Register your interest" card they show a private-trip message (`site.js`: `privateTitle` and `privateText`).
- You can still edit `src/content/tours.json` by hand on GitHub. Keep the quotes and commas exactly as they are; `src/content/tours.js` explains each part.

The Tours page shows the upcoming tours, then the past tours, then three picture links (Western, Eastern and Central Europe). Tours are not grouped by region. Each picture opens its own page with a gallery of 20 pictures and captions, which you fill in `src/content/regions.js`.

## Pictures: where they go
1. Upload the picture into the folder **`public/img`** (GitHub: open the folder, **Add file > Upload files**).
2. Put its link in the right place, written as `/img/file-name.jpg`.

| Picture | Where to put the link |
|---|---|
| Banner behind each page title | `site.js` > `pageImages` (about, contact, podcast, lectures, testimonials, sponsor, tours, writings) |
| The three region pictures on the Tours page (also the banner of each region page) | `regions.js` > `img` |
| The 20 gallery pictures and captions on each region page | `regions.js` > `gallery` (replace `img: ""` and the caption on each line) |
| The "Articles" and "Musings" pictures on the home page (both link to Writings) | `site.js` > `homeWritings` |
| Picture for private tours without a starred photo (optional) | `site.js` > `privateImage` |
| A single tour's own picture | admin page > the tour > Your own photos > star |
| Podcast episode names graphic | `site.js` > `podcastGraphic` |
| Photo at the bottom of the Podcast page | `site.js` > `podcastPhoto` |
| The four About page slideshow photos | `site.js` > `aboutPhotos` |
| Two pictures on the Lectures page | `site.js` > `lectureImages` |

Until a link is added, the spot shows a dashed placeholder labelled with where to put it. When everything is filled in, set `showPlaceholders: false` in `site.js` to hide the labels.

## Home page video (instead of the slideshow)
The banner is a slideshow of pictures and short silent videos, listed in order in `site.js` > `heroSlides`. To add a video, upload a short `.mp4` (10 to 20 seconds, under 8 MB is best) to the **`public`** folder and add a line such as `{ video: "/my-video.mp4", img: "/still-picture.webp" },`. The picture shows while the video loads.

## Articles and musings: where the files go
Upload each file into **`public/docs`**. The file name must match the name in `src/content/writings.js` exactly (see `public/docs/README.txt` for the full list). To add a new one, upload it and add one line to `writings.js`.

## Podcast
- **The episode list updates itself.** The Update podcast helper reads the podcast feed (`site.js` > `podcastFeed`) four times a day and saves the list into `src/content/episodes.json`. New episodes appear on the Podcast page within a few hours, with a search box and the site's own player. Nothing to edit.
- Until the helper has run for the first time, the page shows the eleven episodes that were typed in by hand.
- If the feed address ever changes, the helper looks it up from Apple Podcasts and tells you the new address in its report.
- Optional: paste a Podbean "playlist" embed link into `site.js` > `podbeanEmbed` to show Podbean's own whole-podcast player instead.
- Lecture recordings: upload `.mp3` files to `public/audio` and set `src` in `lectures.js`.

## Contact page
There is no message form: visitors use the email, phone and WhatsApp links. Change these in `site.js`. The photo beside them is `public/img/contact.jpg`.

## Before moving the domain
Run the **Save pictures** helper (see "One-time setup" above) and read its report. When it says all pictures are saved, nothing depends on the old website any more. The articles in `public/docs` still need uploading by hand (see `public/docs/README.txt`).
