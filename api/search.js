module.exports = async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 300);

  if (q.length < 3) {
    return res.status(400).json({ error: 'Type at least 3 characters.' });
  }

  const token = process.env.GENIUS_TOKEN;
  if (!token) {
    return res.status(500).json({ error: 'Missing GENIUS_TOKEN on the server.' });
  }

  try {
    const r = await fetch('https://api.genius.com/search?per_page=10&q=' + encodeURIComponent(q), {
      headers: { Authorization: 'Bearer ' + token }
    });

    if (!r.ok) {
      return res.status(502).json({ error: 'Genius did not respond. Try again.' });
    }

    const data = await r.json();
    const hits = (data.response.hits || [])
      .filter(h => h.type === 'song')
      .map(h => ({
        title: h.result.title,
        artist: h.result.primary_artist.name,
        art: h.result.song_art_image_thumbnail_url,
        url: h.result.url
      }));

    res.setHeader('Cache-Control', 's-maxage=3600');
    res.status(200).json({ hits });
  } catch (err) {
    res.status(500).json({ error: 'Search failed. Check your connection and try again.' });
  }
};
