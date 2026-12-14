/* ── helpers.js — pure utility functions ───────────────────────────── */

export const ok = value => ({ ok: true, value });
export const err = error => ({ ok: false, error });
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const uid = p => p + '-' + Math.random().toString(36).slice(2, 8);

export function fmt(ms) {
  if (ms == null || !isFinite(ms) || ms <= 0) return '0:00';
  const s = Math.round(ms / 1000);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
export function fmtClock(ts) {
  const d = new Date(ts);
  return d.toTimeString().slice(0, 8) + '.' + String(d.getMilliseconds()).padStart(3, '0');
}
export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export const b64u = {
  enc: s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  dec: s => {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    return new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));
  }
};
export async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; }
  catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = t; ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select();
      const done = document.execCommand('copy'); ta.remove(); return done;
    } catch { return false; }
  }
}

export function sanitizeName(s) { return String(s ?? '').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, 80); }
export function titleFromFile(name) {
  const base = name.replace(/\.[^.]+$/, '');
  const parts = base.split(' - ');
  return (parts.length > 1 ? parts.slice(1).join(' - ') : base).trim();
}
export function artistFromFile(name) {
  const parts = name.replace(/\.[^.]+$/, '').split(' - ');
  return parts.length > 1 ? parts[0].trim() : null;
}

/* ── safe localStorage wrapper (Incognito / Private mode fallback) ── */
const _mem = {};
export const safeStorage = {
  getItem(k) { try { return localStorage.getItem(k); } catch { return _mem[k] ?? null; } },
  setItem(k, v) { try { localStorage.setItem(k, v); } catch { _mem[k] = v; } },
  removeItem(k) { try { localStorage.removeItem(k); } catch { delete _mem[k]; } }
};
