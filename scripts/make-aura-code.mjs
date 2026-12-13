// Usage: node scripts/make-aura-code.mjs [count]
// Prints new invite codes and their hashes. Give the CODE to the person; add only the HASH to content/aura-codes.json.
import { randomBytes } from 'node:crypto';
import { hashCode } from '../src/aura.mjs';
const n = Number(process.argv[2] || 1);
for (let i = 0; i < n; i++) {
  const code = 'AURA-' + randomBytes(4).toString('hex').toUpperCase();
  console.log(`${code}  ${await hashCode(code)}`);
}
