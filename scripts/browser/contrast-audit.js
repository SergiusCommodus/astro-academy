// Paste or eval in the page: window.contrastAudit() returns text elements on the current screen below WCAG AA.
// Handles semi-transparent backgrounds (composited up the tree) and gradients (checks every stop). Skips hidden and disabled UI.
(() => {
  const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined || Number.isNaN(p[3]) ? 1 : p[3] }; };
  const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const stops = img => [...img.matchAll(/rgba?\([^)]+\)/g)].map(m => parse(m[0])).filter(Boolean);
  function backgrounds(el) { // list of candidate opaque backgrounds (several when a gradient is involved)
    let layers = [];
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n), bg = parse(cs.backgroundColor), img = cs.backgroundImage;
      layers.push({ bg: bg && bg.a > 0 ? bg : null, stops: img && img !== 'none' ? stops(img) : [] });
      if (bg && bg.a === 1 && !stops(img).length) break;
    }
    let cands = [{ r: 0, g: 0, b: 0, a: 1 }]; // page background is near black
    for (const L of layers.reverse()) {
      if (L.stops.length) cands = L.stops.flatMap(s => cands.map(c => over(s, c)));
      if (L.bg) cands = cands.map(c => over(L.bg, c));
    }
    return cands;
  }
  window.contrastAudit = () => {
    document.getAnimations().forEach(a => { try { a.finish(); } catch { /* infinite animations cannot finish */ } }); // a hidden pane never advances animations
    const bad = [], seen = new Set();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode());) {
      const t = n.nodeValue.trim(); if (!t) continue;
      const el = n.parentElement; if (!el || seen.has(el)) continue; seen.add(el);
      const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      if (cs.visibility === 'hidden' || cs.display === 'none' || r.width < 2 || r.height < 2 || el.closest('[hidden],canvas')) continue;
      if (el.closest('button:disabled,input:disabled,.opt:disabled')) continue;
      let op = 1; for (let p = el; p; p = p.parentElement) op *= parseFloat(getComputedStyle(p).opacity);
      const fg = parse(el.closest('svg') ? cs.fill : cs.color); if (!fg) continue;
      const px = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700, large = px >= 24 || (px >= 18.66 && bold);
      const need = large ? 3 : 4.5; let worst = 99;
      // For SVG text, the real background is the topmost filled shape under the text's centre (rects, bars, circles), if any.
      let shapeFill = null;
      const svg = el.closest('svg');
      if (svg) {
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2, all = [...svg.querySelectorAll('rect,circle,ellipse,polygon,path')];
        const textPos = [...svg.querySelectorAll('*')].indexOf(el);
        for (const s of all) {
          if ([...svg.querySelectorAll('*')].indexOf(s) > textPos) continue;
          const f = parse(getComputedStyle(s).fill), sr = s.getBoundingClientRect(); if (!f || f.a === 0 || getComputedStyle(s).fill === 'none') continue;
          if (sr.width * sr.height > r.width * r.height * 400) continue; // the diagram frame itself is the page panel, not a label background
          if (cx >= sr.left && cx <= sr.right && cy >= sr.top && cy <= sr.bottom) shapeFill = f;
        }
      }
      for (const b of shapeFill && shapeFill.a > 0 ? [over(shapeFill, { r: 0, g: 0, b: 0, a: 1 })] : backgrounds(el)) { const f = over({ ...fg, a: fg.a * op }, b); worst = Math.min(worst, ratio(f, b)); }
      if (worst < need) bad.push({ text: t.slice(0, 40), ratio: +worst.toFixed(2), need, color: cs.color, tag: el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ')[0] : '') });
    }
    return bad;
  };
})();
