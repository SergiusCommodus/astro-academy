// window.keyboardAudit() lists things on the current screen a keyboard user cannot reach or cannot see focus on.
(() => {
  const NATIVE = 'a[href],button,input,select,textarea,summary,[tabindex]';
  window.keyboardAudit = () => {
    const problems = [], vis = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('[hidden]'); };
    // 1. anything that looks clickable but is not focusable
    for (const el of document.querySelectorAll('body *')) {
      if (!vis(el) || el.matches(NATIVE) || el.closest('button,a[href],label,select')) continue;
      if (getComputedStyle(el).cursor === 'pointer' || el.onclick || el.getAttribute('role') === 'button') problems.push({ kind: 'clickable but not focusable', el: el.tagName + '.' + el.className });
    }
    // 2. focusable things that cannot be reached with Tab (negative tabindex on a visible control)
    for (const el of document.querySelectorAll(NATIVE)) {
      if (!vis(el) || el.disabled) continue;
      if (el.tabIndex < 0 && !el.matches('input[type=file]') ) problems.push({ kind: 'tabindex -1 on visible control', el: el.tagName + '.' + el.className + ' ' + (el.id || '') });
      const name = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || el.labels?.[0]?.textContent || '').trim();
      if (!name && !el.matches('canvas')) problems.push({ kind: 'no accessible name', el: el.tagName + '.' + el.className + ' ' + (el.id || '') });
    }
    // 3. visible focus indicator: focus each control and check an outline or ring exists
    let tabbable = 0;
    for (const el of document.querySelectorAll(NATIVE)) {
      if (!vis(el) || el.disabled || el.tabIndex < 0) continue; tabbable++;
      el.focus({ preventScroll: true }); const cs = getComputedStyle(el);
      if (document.activeElement === el && el.matches(':focus-visible') !== false && cs.outlineStyle === 'none' && cs.boxShadow === 'none' && !/focus/.test(cs.borderColor)) problems.push({ kind: 'no visible focus style', el: el.tagName + '.' + el.className });
    }
    document.activeElement?.blur?.();
    return { tabbable, problems };
  };
})();
