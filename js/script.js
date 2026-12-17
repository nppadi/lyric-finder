(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const root = document.documentElement;

  // Theme setup
  let theme = null;
  try {
    theme = localStorage.getItem('theme');
  } catch (err) {}

  if (!theme) {
    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  root.dataset.theme = theme;
  const themeBtn = $('#themeBtn');
  themeBtn.setAttribute('aria-pressed', theme === 'dark');

  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    themeBtn.setAttribute('aria-pressed', next === 'dark');
    try {
      localStorage.setItem('theme', next);
    } catch (err) {}
  });

  // Mobile nav
  const menuBtn = $('#menuBtn');
  const nav = $('#nav');

  menuBtn.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', isOpen);
  });

  $('#year').textContent = new Date().getFullYear();

  // Search logic (only runs on index.html)
  const form = $('#searchForm');
  if (!form) return;

  const box = $('#lyrics');
  const status = $('#status');
  const list = $('#results');
  const btn = $('#go');
  const recentWrap = $('#recent');
  const recentList = $('#recentList');

  async function query(q) {
    const res = await fetch('/api/search?q=' + encodeURIComponent(q));
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Search failed. Try again.');
    }
    return data.hits;
  }

  // Try full phrase first, then fall back to first/last 8 words for long lyrics
  async function find(text) {
    const words = text.split(/\s+/);
    let hits = await query(text);
    if (!hits.length && words.length > 8) {
      hits = await query(words.slice(0, 8).join(' '));
    }
    if (!hits.length && words.length > 8) {
      hits = await query(words.slice(-8).join(' '));
    }
    return hits;
  }

  function createSongItem(hit, isBest) {
    const li = document.createElement('li');
    li.className = isBest ? 'song best' : 'song';

    const img = document.createElement('img');
    img.src = hit.art;
    img.width = 72;
    img.height = 72;
    img.loading = 'lazy';
    img.alt = 'Cover art for ' + hit.title + ' by ' + hit.artist;

    const info = document.createElement('div');
    info.className = 'info';

    if (isBest) {
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = 'Best match';
      info.append(badge);
    }

    const title = document.createElement('h3');
    title.textContent = hit.title;

    const artist = document.createElement('p');
    artist.textContent = hit.artist;

    info.append(title, artist);
    li.append(img, info);

    if (/^https:\/\/genius\.com\//.test(hit.url)) {
      const link = document.createElement('a');
      link.className = 'open';
      link.href = hit.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Open on Genius';
      li.append(link);
    }

    return li;
  }

  async function run(text) {
    text = text.trim().replace(/\s+/g, ' ');
    status.className = '';
    list.replaceChildren();

    if (text.length < 3) {
      status.className = 'error';
      status.textContent = 'Enter at least 3 characters.';
      box.focus();
      return;
    }

    btn.disabled = true;
    status.textContent = 'Searching...';

    try {
      const hits = await find(text);
      if (!hits.length) {
        status.textContent = 'No matches found. Try fewer words or a different line.';
      } else {
        const label = hits.length === 1 ? '1 match' : hits.length + ' matches';
        status.textContent = 'Found ' + label + '. Top result is first.';
        hits.forEach((hit, index) => list.append(createSongItem(hit, index === 0)));
        saveRecent(text);
      }
    } catch (err) {
      status.className = 'error';
      status.textContent = err.message;
    }

    btn.disabled = false;
  }

  // Recent searches in localStorage
  function getRecent() {
    try {
      return JSON.parse(localStorage.getItem('recent') || '[]');
    } catch (err) {
      return [];
    }
  }

  function saveRecent(text) {
    const updated = [text].concat(getRecent().filter(item => item !== text)).slice(0, 5);
    try {
      localStorage.setItem('recent', JSON.stringify(updated));
    } catch (err) {}
    renderRecent();
  }

  function renderRecent() {
    const items = getRecent();
    recentWrap.hidden = !items.length;
    recentList.replaceChildren();

    items.forEach(text => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.textContent = text;
      chip.title = text;
      chip.addEventListener('click', () => {
        box.value = text;
        run(text);
      });
      recentList.append(chip);
    });
  }

  $('#clearRecent').addEventListener('click', () => {
    try {
      localStorage.removeItem('recent');
    } catch (err) {}
    renderRecent();
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    run(box.value);
  });

  renderRecent();
})();
