// Logical arena coordinates stay independent of browser resolution.
export const VIEW = { w: 1280, h: 800 };
export const PITCH = { left: 100, right: 1180, top: 184, bottom: 704, cy: 444, goalHalf: 66 };
export const STEP = 1 / 120;
export const MATCH_SECONDS = 120;
export const COLORS = { cream: '#f6eed2', muted: '#a4bdb1', amber: '#ffc35a', teal: '#49ded0', ink: '#0a201e', grass: '#195b45' };
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
