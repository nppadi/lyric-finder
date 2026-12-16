# Lyric Finder

Type any part of a song’s lyrics (a few words or a whole verse) and find the song. Plain HTML, one stylesheet (`css/style.css`), JavaScript (`js/script.js`) and one small serverless function (`api/search.js`).

## Requirements checklist
- Pages: Search and How it works, with a shared navigation bar
- Semantic HTML, alt text on every image (including song covers), labelled form input
- One external stylesheet, Flexbox (header, rows) and Grid (hero, cards), mobile view at 719px and below
- JavaScript: lyric search with fetch, saved recent searches, saved light/dark theme, mobile menu toggle

## Set up (about 5 minutes)
1. Make a free Genius account, open https://genius.com/api-clients, create an API client and click Generate Access Token.
2. Push this folder to a public GitHub repo (commit in small steps, for example `Add search page`, `Add Genius search function`, `Add recent searches`).
3. On Vercel choose Add New Project, import the repo, open Settings > Environment Variables, add `GENIUS_TOKEN` with your token, then deploy (redeploy if you added the token after the first deploy).
4. To test on your computer run `npx vercel dev`. Opening index.html directly will not search, because the `/api/search` function only runs on Vercel.

Never put the token in `script.js` or commit it to GitHub.
