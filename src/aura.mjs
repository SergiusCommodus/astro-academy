// Aura invite gate. Client side only: it keeps casual visitors out, it is NOT real security.
// codes.json holds SHA-256 hashes of valid codes (never the codes themselves).
export async function hashCode(code, subtle = globalThis.crypto.subtle) {
  const buf = await subtle.digest('SHA-256', new TextEncoder().encode(String(code).trim().toUpperCase()));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
export const checkCode = async (code, hashes = []) => hashes.includes(await hashCode(code));
