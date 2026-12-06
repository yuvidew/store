import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// Promisified scrypt (node:crypto) so we need no extra hashing dependency.
const scryptAsync = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 64, (err, key) => (err ? reject(err) : resolve(key))),
  );

// Hashes a password as "salt:hash" (hex) with a random per-user salt.
export const hashPassword = async (password: string) => {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
};

// Verifies a password against a stored "salt:hash" using a constant-time compare.
export const verifyPassword = async (password: string, stored: string) => {
  const [saltHex, hashHex] = stored.split(":");
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scryptAsync(password, Buffer.from(saltHex, "hex"));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
};
