import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

export type PasswordHash = { salt: string; hash: string };
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, options, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

export async function hashPassword(password: string): Promise<PasswordHash> {
  const salt = randomBytes(16);
  const hash = await derive(password, salt);
  return { salt: salt.toString("hex"), hash: hash.toString("hex") };
}

export async function verifyPassword(
  password: string,
  credential?: PasswordHash,
): Promise<boolean> {
  // Perform the derivation even when there is no matching account.
  const salt = credential
    ? Buffer.from(credential.salt, "hex")
    : Buffer.alloc(16);
  const expected = credential
    ? Buffer.from(credential.hash, "hex")
    : Buffer.alloc(64);
  const actual = await derive(password, salt);
  return (
    expected.length === actual.length &&
    timingSafeEqual(expected, actual) &&
    !!credential
  );
}
