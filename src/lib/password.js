// PBKDF2-SHA256 password hashing on WebCrypto. Plain JS so the Worker and
// scripts/create-admin.mjs share one implementation.
const ITERATIONS = 100_000; // the most the Workers runtime allows

export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 128;

/** @param {Uint8Array} bytes */
const toBase64 = (bytes) => btoa(String.fromCharCode(...bytes));
/** @param {string} text */
const fromBase64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

/** @param {string} password @param {Uint8Array<ArrayBuffer>} salt */
async function derive(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, key, 256));
}

/** @param {string} password */
export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `${toBase64(salt)}:${toBase64(await derive(password, salt))}`;
}

/** @param {string} password @param {string} stored */
export async function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const expected = fromBase64(hash);
  const actual = await derive(password, fromBase64(salt));
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected[i] ^ actual[i];
  return diff === 0;
}

export function randomPassword() {
  return toBase64(crypto.getRandomValues(new Uint8Array(12)));
}
