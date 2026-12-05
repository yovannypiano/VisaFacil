import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';

const DEV_FALLBACK_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
const HEX_64_REGEX = /^[0-9a-fA-F]{64}$/;

function getEncryptionKey(): Buffer {
  const configuredKey = process.env.ENCRYPTION_KEY?.trim();

  if (process.env.NODE_ENV === 'production') {
    if (!configuredKey || !HEX_64_REGEX.test(configuredKey)) {
      throw new Error(
        'ENCRYPTION_KEY es obligatoria en producción y debe ser una clave hexadecimal de 64 caracteres (32 bytes).'
      );
    }
    return Buffer.from(configuredKey, 'hex');
  }

  const hexKey = configuredKey || DEV_FALLBACK_KEY;
  if (HEX_64_REGEX.test(hexKey)) {
    return Buffer.from(hexKey, 'hex');
  }
  return crypto.createHash('sha256').update(hexKey).digest();
}

export interface EncryptedPayload {
  cipherText: string;
  iv: string;
  authTag: string;
}

export function encryptSensitiveData(plainText: string): EncryptedPayload {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(plainText, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  const authTag = cipher.getAuthTag();

  return {
    cipherText: encrypted,
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64'),
  };
}

export function decryptSensitiveData(payload: EncryptedPayload): string {
  const key = getEncryptionKey();
  const iv = Buffer.from(payload.iv, 'base64');
  const authTag = Buffer.from(payload.authTag, 'base64');
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  let decrypted = decipher.update(payload.cipherText, 'base64', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
