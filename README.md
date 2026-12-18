# Lyric Finder

Small web app I built for my capstone project. You type in whatever words from a song you remember and it pulls up matching tracks from Genius.

**Features**
- Search by a short line or a longer verse
- Saves recent searches in the browser
- Light/dark mode toggle and mobile menu
- A quick "How it works" page

**How to run it locally**
You need a Genius API token saved as `GENIUS_TOKEN` in a `.env.local` file, then run `npx vercel dev` so the `/api/search` endpoint works. (Just opening `index.html` won't search.)

**Live link:** https://lyric-finder-blue.vercel.app/
