import test from 'node:test';
import assert from 'node:assert/strict';
import { completeLesson, trackProgress, nextLesson } from '../src/lessons.mjs';
import { certificateSvg, canIssueCertificate } from '../src/certificate.mjs';
import { hashCode, checkCode } from '../src/aura.mjs';
const track = { id: 't', certificate: true, lessons: [{ id: 'a' }, { id: 'b' }] };
test('lesson progress and next lesson', () => {
  let s = completeLesson({}, 't', 'a');
  s = completeLesson(s, 't', 'a');
  assert.deepEqual(trackProgress(s, track), { done: 1, total: 2, complete: false });
  assert.equal(nextLesson(s, track).id, 'b');
  s = completeLesson(s, 't', 'b');
  assert.ok(canIssueCertificate(track, trackProgress(s, track)));
  assert.ok(!canIssueCertificate({ ...track, certificate: false }, trackProgress(s, track)));
});
test('certificate escapes the name', () => {
  const svg = certificateSvg({ name: '<script>x</script>', trackTitle: 'PT', date: '2026-12-13' });
  assert.ok(!svg.includes('<script>'));
});
test('aura code check is case and space insensitive', async () => {
  const h = await hashCode('ASTRO-123');
  assert.ok(await checkCode('  astro-123 ', [h]));
  assert.ok(!(await checkCode('nope', [h])));
  assert.ok(!(await checkCode('astro-123', [])));
});
test('certificate requires every lesson in the track, whatever the count', () => {
  const mk = n => ({ id: 'x', certificate: true, lessons: Array.from({ length: n }, (_, i) => ({ id: 'l' + i })) });
  for (const n of [1, 5, 10, 13]) {
    const t = mk(n); let s = {};
    t.lessons.slice(0, -1).forEach(l => { s = completeLesson(s, 'x', l.id); });
    assert.ok(!canIssueCertificate(t, trackProgress(s, t)), `n=${n} one short`);
    s = completeLesson(s, 'x', t.lessons.at(-1).id);
    assert.ok(canIssueCertificate(t, trackProgress(s, t)), `n=${n} all done`);
  }
  // lessons added after a user finished: certificate is withdrawn until they finish the new ones
  const grown = mk(11); let s = {}; mk(10).lessons.forEach(l => { s = completeLesson(s, 'x', l.id); });
  assert.ok(!canIssueCertificate(grown, trackProgress(s, grown)));
  // empty track never qualifies
  assert.ok(!canIssueCertificate(mk(0), trackProgress({}, mk(0))));
});
