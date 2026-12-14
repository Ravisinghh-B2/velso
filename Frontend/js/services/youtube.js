/* ── youtube.js — YouTube oEmbed / validation service ──────────────── */

import { ok, err, sanitizeName, sleep } from '../utils/helpers.js';

export function parseVideoId(input) {
  const s = String(input ?? '').trim();
  if (!s) return err('Paste a YouTube link or video ID.');
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return ok(s);
  const m = s.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return m ? ok(m[1]) : err('That does not look like a YouTube link or an 11-character video ID.');
}

export function normalizeOEmbed(videoId, raw) {
  if (!raw || typeof raw.title !== 'string') return err('Unexpected metadata from YouTube.');
  return ok({
    title: sanitizeName(raw.title),
    artist: sanitizeName(raw.author_name),
    artwork: typeof raw.thumbnail_url === 'string' ? raw.thumbnail_url : `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
  });
}

export async function fetchOEmbed(videoId, cacheGet, cacheSet, tries = 3) {
  const cached = cacheGet('oembed', videoId);
  if (cached) return ok(cached);
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent('https://www.youtube.com/watch?v=' + videoId)}&format=json`);
      if (r.status === 404) return err('Video not found on YouTube.');
      if (r.status === 401 || r.status === 403) return err('The owner disabled embedding for this video.');
      if (!r.ok) throw new Error('http ' + r.status);
      const norm = normalizeOEmbed(videoId, await r.json());
      if (norm.ok) cacheSet('oembed', videoId, norm.value);
      return norm;
    } catch { if (i < tries - 1) await sleep(350 * 2 ** i); }
  }
  return err(navigator.onLine ? 'YouTube metadata is unreachable right now.' : 'You appear to be offline.');
}

export function makeYT(videoId, title, artist, artwork) {
  return { id: 'yt:' + videoId, source: 'youtube', videoId, title: sanitizeName(title) || 'YouTube video', artist: sanitizeName(artist) || 'Unknown artist', artwork, durationMs: 0, addedAt: Date.now() };
}
