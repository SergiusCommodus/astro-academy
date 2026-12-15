// Reads brand colors from ../brand/tokens.css at runtime so canvas drawing never drifts from the brand.
const FALLBACK = { '--ink': '#F2F4FF', '--accent': '#9DB4FF', '--cyan': '#6FD8FF', '--free': '#3FD99A', '--amber': '#F2C15A', '--danger': '#FF8A73', '--surface2': '#181B26', '--line': '#22263A', '--line2': '#2F3550', '--logo-ring-start': '#B9A8FF', '--logo-ring-mid': '#7C5CFF', '--logo-ring-end': '#3FD0F0' };
export const token = name => (typeof document !== 'undefined' && getComputedStyle(document.documentElement).getPropertyValue(name).trim()) || FALLBACK[name] || '#ffffff';
export const rgba = (hex, a) => { const h = hex.replace('#', ''), n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
