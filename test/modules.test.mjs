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
