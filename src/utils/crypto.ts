/**
 * AES-GCM helpers using Web Crypto API.
 * IMPORTANT: Do NOT hardcode long-term AES keys in frontend. Use ephemeral keys from server/KMS.
 *
 * Example safe pattern:
 * 1. Client requests an ephemeral encryption key from server (server authenticates and returns base64 key).
 * 2. Client imports the key and uses encryptAES/decryptAES for the request payload.
 * 3. Server deletes key or rotates it. Key never stored in client code permanently.
 */

function b64ToArrayBuffer(b64: string) {
  const binary = atob(b64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

function arrayBufferToBase64(buf: ArrayBuffer) {
  const bytes = new Uint8Array(buf);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

export async function importAESKeyFromBase64(base64Key: string) {
  const raw = b64ToArrayBuffer(base64Key);
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

export async function encryptAESGCM(key: CryptoKey, plainText: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12)); // 96-bit nonce
  const enc = new TextEncoder().encode(plainText);
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc);
  // return base64 iv + cipher for transport
  return {
    iv: arrayBufferToBase64(iv.buffer),
    ciphertext: arrayBufferToBase64(cipher),
  };
}

export async function decryptAESGCM(key: CryptoKey, ivB64: string, cipherB64: string) {
  const iv = new Uint8Array(b64ToArrayBuffer(ivB64));
  const cipher = b64ToArrayBuffer(cipherB64);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
  return new TextDecoder().decode(plain);
}
