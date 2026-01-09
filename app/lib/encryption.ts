import CryptoJS from "crypto-js";

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "";

if (!ENCRYPTION_KEY && process.env.NODE_ENV === "production") {
  throw new Error("ENCRYPTION_KEY environment variable is required");
}

/**
 * Encrypts sensitive data using AES-256 encryption
 * @param data - The data to encrypt (string or object)
 * @returns Encrypted string
 */
export function encrypt(data: string | object): string {
  if (!ENCRYPTION_KEY) {
    // In development, if no key is set, return a placeholder
    if (process.env.NODE_ENV === "development") {
      console.warn("ENCRYPTION_KEY not set - encryption disabled in development");
      return typeof data === "string" ? data : JSON.stringify(data);
    }
    throw new Error("ENCRYPTION_KEY is required for encryption");
  }

  const dataString = typeof data === "string" ? data : JSON.stringify(data);
  return CryptoJS.AES.encrypt(dataString, ENCRYPTION_KEY).toString();
}

/**
 * Decrypts encrypted data
 * @param encryptedData - The encrypted string
 * @returns Decrypted string
 */
export function decrypt(encryptedData: string): string {
  if (!ENCRYPTION_KEY) {
    // In development, if no key is set, return the data as-is
    if (process.env.NODE_ENV === "development") {
      return encryptedData;
    }
    throw new Error("ENCRYPTION_KEY is required for decryption");
  }

  const bytes = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
}

/**
 * Decrypts and parses JSON data
 * @param encryptedData - The encrypted string
 * @returns Parsed object
 */
export function decryptJson<T = unknown>(encryptedData: string): T {
  const decrypted = decrypt(encryptedData);
  return JSON.parse(decrypted) as T;
}
