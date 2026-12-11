// Pure interpolation helpers. Everything on screen is derived from time through these.

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, u) => a + (b - a) * u;

/** Progress 0→1 of t across [a, b], clamped. */
export const seg = (t, a, b) => clamp((t - a) / (b - a));

/** Quintic smootherstep: zero velocity and acceleration at both ends. */
export const smooth = (u) => { const v = clamp(u); return v * v * v * (v * (v * 6 - 15) + 10); };

/** Window that fades in over `fade` after a, holds 1, and fades out over `fade` before b. */
export const pulse = (t, a, b, fade = 1) => Math.min(smooth(seg(t, a, a + fade)), 1 - smooth(seg(t, b - fade, b)));

/** Sine wave in [-1, 1]; phase is in turns (0–1). */
export const wave = (t, period, phase = 0) => Math.sin((t / period + phase) * Math.PI * 2);
