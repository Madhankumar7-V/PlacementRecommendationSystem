/** Shared password hashing - use this everywhere so login and seed stay in sync. */
export function simpleHash(pass) {
  const s = pass != null ? String(pass) : '';
  return Buffer.from(s + 'salt').toString('base64');
}
