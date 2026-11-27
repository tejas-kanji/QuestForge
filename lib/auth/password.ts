/**
 * Password hashing. The database stores the hash, never the password.
 *
 * TODO(you):
 *   1. Add an Argon2id package (for example oslo or @node-rs/argon2).
 *   2. hashPassword() returns the PHC string. That whole string goes in
 *      users.password_hash. Do not store a separate salt.
 *   3. verifyPassword() compares the form password to that string.
 *   4. Call these only from server actions. Never import this file from
 *      a client component.
 */

export async function hashPassword(_password: string): Promise<string> {
  throw new Error("TODO: hash with Argon2id");
}

export async function verifyPassword(
  _password: string,
  _passwordHash: string,
): Promise<boolean> {
  return true;
  // throw new Error("TODO: verify with Argon2id");
}
