// Usage: node scripts/make-aura-code.mjs [count]
// Prints new invite codes and their hashes. Give the CODE to the person; add only the HASH to content/aura-codes.json.
// count must be a whole number (how many codes to generate), not a custom code, codes are always random.
import { randomBytes } from 'node:crypto';
import { hashCode } from '../src/aura.mjs';
const raw = process.argv[2] ?? '1';
const n = Number(raw);
if (!Number.isInteger(n) || n < 1) {
  console.error(`Expected a whole number of codes to generate, got "${raw}". Example: node scripts/make-aura-code.mjs 3`);
  process.exit(1);
}
for (let i = 0; i < n; i++) {
  const code = 'AURA-' + randomBytes(4).toString('hex').toUpperCase();
  console.log(`${code}  ${await hashCode(code)}`);
}
