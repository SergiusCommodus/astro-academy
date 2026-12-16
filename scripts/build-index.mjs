// Builds content/index.json: a small manifest so list screens never have to download every full track.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const tdir = new URL('../content/tracks/', import.meta.url);
export function buildIndex() {
  return readdirSync(tdir, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort().map(id => {
    const t = JSON.parse(readFileSync(new URL(`${id}/track.json`, tdir), 'utf8'));
    return { id: t.id, title: t.title, segment: t.segment, description: t.description, lessons: t.lessons.map(l => ({ id: l.id, title: l.title })) };
  });
}
if (process.argv[1] && process.argv[1].endsWith('build-index.mjs')) {
  writeFileSync(new URL('../content/index.json', import.meta.url), JSON.stringify(buildIndex()) + '\n');
  console.log('content/index.json written');
}
