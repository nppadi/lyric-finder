(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const root = document.documentElement;

  // 1. Saved theme
  let theme = null;
  try { theme = localStorage.getItem('theme'); } catch (e) {}
  if (!theme) theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  root.dataset.theme = theme;
  const themeBtn = $('#themeBtn');
  themeBtn.setAttribute('aria-pressed', theme === 'dark');
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    themeBtn.setAttribute('aria-pressed', next === 'dark');
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // 2. Mobile menu toggle
  const menuBtn = $('#menuBtn'), nav = $('#nav');
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  $('#year').textContent = new Date().getFullYear();

  // 3. Lyric search (home page)
  const form = $('#searchForm');
  if (!form) return;
  const box = $('#lyrics'), status = $('#status'), list = $('#results'), btn = $('#go');
  const recentWrap = $('#recent'), recentList = $('#recentList');

  async function query(q) {
    const r = await fetch('/api/search?q=' + encodeURIComponent(q));
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || 'Search failed. Try again.');
    return d.hits;
  }

  // Any length: try the full text first, then the opening and closing words of a long paste.
  async function find(text) {
    const words = text.split(/\s+/);
    let hits = await query(text);
    if (!hits.length && words.length > 8) hits = await query(words.slice(0, 8).join(' '));
    if (!hits.length && words.length > 8) hits = await query(words.slice(-8).join(' '));
    return hits;
  }

  function song(h, best) {
    const li = document.createElement('li');
    li.className = 'song' + (best ? ' best' : '');
    const img = document.createElement('img');
    img.src = h.art; img.width = 72; img.height = 72; img.loading = 'lazy';
    img.alt = 'Cover art for ' + h.title + ' by ' + h.artist;
    const info = document.createElement('div');
    info.className = 'info';
    if (best) { const b = document.createElement('span'); b.className = 'badge'; b.textContent = 'Best match'; info.append(b); }
    const t = document.createElement('h3'); t.textContent = h.title;
    const a = document.createElement('p'); a.textContent = h.artist;
    info.append(t, a);
    li.append(img, info);
    if (/^https:\/\/genius\.com\//.test(h.url)) {
      const link = document.createElement('a');
      link.className = 'open'; link.href = h.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
      link.textContent = 'Read the lyrics';
      li.append(link);
    }
    return li;
  }

  async function run(text) {
    text = text.trim().replace(/\s+/g, ' ');
    status.className = '';
    list.replaceChildren();
    if (text.length < 3) { status.className = 'error'; status.textContent = 'Type at least 3 characters of the lyrics.'; box.focus(); return; }
    btn.disabled = true; status.textContent = 'Searching…';
    try {
      const hits = await find(text);
      if (!hits.length) { status.textContent = 'No songs found. Try other words from the chorus, or fewer words.'; }
      else {
        status.textContent = 'Found ' + hits.length + ' possible ' + (hits.length === 1 ? 'song' : 'songs') + '. The best match is first.';
        hits.forEach((h, i) => list.append(song(h, i === 0)));
        remember(text);
      }
    } catch (err) {
      status.className = 'error'; status.textContent = err.message;
    }
    btn.disabled = false;
  }

  // 4. Saved recent searches
  function recents() { try { return JSON.parse(localStorage.getItem('recent') || '[]'); } catch (e) { return []; } }
  function remember(text) {
    const next = [text].concat(recents().filter(x => x !== text)).slice(0, 5);
    try { localStorage.setItem('recent', JSON.stringify(next)); } catch (e) {}
    drawRecent();
  }
  function drawRecent() {
    const items = recents();
    recentWrap.hidden = !items.length;
    recentList.replaceChildren();
    items.forEach(text => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = text; b.title = text;
      b.addEventListener('click', () => { box.value = text; run(text); });
      recentList.append(b);
    });
  }
  $('#clearRecent').addEventListener('click', () => { try { localStorage.removeItem('recent'); } catch (e) {} drawRecent(); });

  form.addEventListener('submit', e => { e.preventDefault(); run(box.value); });
  drawRecent();
})();
