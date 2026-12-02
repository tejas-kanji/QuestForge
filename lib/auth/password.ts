import { hash, verify } from "@node-rs/argon2";

const MAX_PASSWORD_LENGTH = 128;

const PASSWORD_HASH_OPTIONS = {
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
  outputLen: 32
} as const;

/**
 * 
 * @param _password - The password to hash.
 * @returns The hashed password.
 * @throws {Error} If the password is too long.
 * @throws {Error} If the password is too short.
 * @throws {Error} If the password is too weak.
 */
export async function hashPassword(_password: string): Promise<string> {
  try {

    // Double safety check
    const { isValid, error } = await validatePasswordComplexity(_password);
    if (!isValid) {
      throw new Error(error);
    }

    const hashedPassword = await hash(_password, PASSWORD_HASH_OPTIONS);
    return hashedPassword;
  } catch (error) {
    console.error("Error hashing password:", error);
    throw new Error("Failed to hash password");
  }
}

export async function verifyPassword(
  _password: string,
  _passwordHash: string,
): Promise<boolean> {
  try {
    const isValid = await verify(_passwordHash, _password);
    return isValid;
  } catch (error) {
    console.error("[ERROR] Error verifying password:", error);
    return false;
  }
}

/**
 * The password should have below complexity:
 * - At least 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 * - At least one special character
 * @param password - The password to validate.
 * @returns {isValid: boolean, error: string} - Whether the password is valid and an error message if not.
 */
export async function validatePasswordComplexity(password: string): Promise<{ isValid: boolean, error: string }> {
  if (password.length < 8) {
    return { isValid: false, error: "Password must be at least 8 characters." };
  }

  if (password.length > MAX_PASSWORD_LENGTH) {
    return { isValid: false, error: "Password must be less than 128 characters." };
  }

  if (!/[A-Z]/.test(password)) {
    return { isValid: false, error: "Password must contain at least one uppercase letter." };
  }

  if (!/[a-z]/.test(password)) {
    return { isValid: false, error: "Password must contain at least one lowercase letter." };
  }

  if (!/[0-9]/.test(password)) {
    return { isValid: false, error: "Password must contain at least one number." };
  }

  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    return { isValid: false, error: "Password must contain at least one special character." };
  }

  return { isValid: true, error: "" };
}