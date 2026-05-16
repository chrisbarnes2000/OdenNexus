import { IKeyManager } from './types';
import * as idb from 'idb-keyval';

export class KeyManager implements IKeyManager {
  private static MASTER_KEY_ID = 'oden-nexus-crypto-key';
  private cachedKey: string | null = null;

  async encryptKey(key: string): Promise<{ encrypted: string; iv: string }> {
    const cryptoKey = await this.getOrCreateMasterKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(key);

    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      cryptoKey,
      encoded
    );

    return {
      encrypted: this.arrayBufferToBase64(ciphertext),
      iv: this.arrayBufferToBase64(iv.buffer)
    };
  }

  async decryptKey(encrypted: string, iv: string): Promise<string> {
    const cryptoKey = await this.getOrCreateMasterKey();
    const ivBuffer = this.base64ToArrayBuffer(iv);
    const ciphertext = this.base64ToArrayBuffer(encrypted);

    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: new Uint8Array(ivBuffer) },
      cryptoKey,
      ciphertext
    );

    return new TextDecoder().decode(decrypted);
  }

  async setKey(key: string): Promise<void> {
    const { encrypted, iv } = await this.encryptKey(key);
    this.cachedKey = key;
    await idb.set('custom_gemini_key', { encrypted, iv });
  }

  async getKey(): Promise<string | null> {
    if (this.cachedKey) return this.cachedKey;
    const store = await idb.get('custom_gemini_key');
    if (!store) return null;
    try {
      this.cachedKey = await this.decryptKey(store.encrypted, store.iv);
      return this.cachedKey;
    } catch (e) {
      console.error('Failed to decrypt API key:', e);
      return null;
    }
  }

  clearKey(): void {
    this.cachedKey = null;
    idb.del('custom_gemini_key');
  }

  isUserKeyProvided(): boolean {
    return !!this.cachedKey; // This might need a more robust check if we want sync status
  }

  private async getOrCreateMasterKey(): Promise<CryptoKey> {
    let key = await idb.get(KeyManager.MASTER_KEY_ID);
    if (!key) {
      key = await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt', 'decrypt']
      );
      await idb.set(KeyManager.MASTER_KEY_ID, key);
    }
    return key;
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binaryStr = atob(base64);
    const len = binaryStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
    }
    return bytes.buffer;
  }
}

export const keyManager = new KeyManager();
