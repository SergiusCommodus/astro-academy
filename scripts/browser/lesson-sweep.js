// window.sweepLessons(check) opens every lesson in the read-only lesson view (no progress changes) and runs check(trackId, lesson)
// on each screen. Uses MessageChannel yields so a hidden browser pane does not throttle it. Results land in window.__log.
(() => {
  const yieldTick = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
  window.sweepLessons = async check => {
    const idx = await (await fetch('../content/index.json')).json();
    window.__log = { n: 0, fails: [], found: {} }; window.__done = false;
    for (const t of idx) for (const l of t.lessons) {
      document.querySelector('#tabs [data-go="home"]').click(); for (let i = 0; i < 40; i++) await yieldTick();
      const b = document.querySelector('#app [data-go="how"]'); if (!b) { window.__log.fails.push('nohome'); continue; }
      b.dataset.go = 'lesson'; b.dataset.arg = `${t.id}/${l.id}`; b.click();
      let ok = false; for (let i = 0; i < 4000; i++) { await yieldTick(); if (document.querySelector('.view h2')?.textContent === l.title) { ok = true; break; } }
      if (!ok) { window.__log.fails.push(`${t.id}/${l.id}`); continue; }
      window.__log.n++;
      for (const [k, v] of check(t.id, l) || []) (window.__log.found[k] = window.__log.found[k] || []).push(`${t.id}/${l.id}: ${v}`);
    }
    window.__done = true;
  };
})();
