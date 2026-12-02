"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSession, deleteSession } from "@/lib/auth/session";
import {
  hashPassword,
  validatePasswordComplexity,
  verifyPassword,
} from "@/lib/auth/password";
import { createClient } from "@/lib/supabase/server";

export type AuthActionState = {
  error?: string;
  info?: string;
  redirectTo?: string;
};

async function runSignIn(
  username: string,
  password: string,
): Promise<AuthActionState> {
  if (!username || !password) {
    return { error: "Username and password are required." };
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("users")
    .select("id, username, password_hash, is_authorized, disabled_at")
    .eq("username", username.toLowerCase())
    .maybeSingle();

  if (error) {
    return { error: error.message };
  }

  if (!data) {
    return { error: "Invalid username or password." };
  }

  if (data.disabled_at) {
    return { error: "Account is disabled. Please contact support." };
  }

  const isValid = await verifyPassword(password, data.password_hash);
  if (!isValid) {
    return { error: "Invalid username or password." };
  }

  try {
    await createSession(data.id);
  } catch {
    return { error: "Could not create session." };
  }

  revalidatePath("/", "layout");
  const redirectTo = data.is_authorized ? "/" : "/waiting";
  return { redirectTo };
}

async function runSignUp(
  username: string,
  password: string,
): Promise<AuthActionState> {
  if (!username || !password) {
    return { error: "Username and password are required." };
  }

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const { isValid: isPasswordValid, error: passwordComplexityError } =
    await validatePasswordComplexity(password);
  if (!isPasswordValid) {
    return { error: passwordComplexityError };
  }

  const password_hash = await hashPassword(password);

  const supabase = createClient();
  const { error } = await supabase
    .from("users")
    .insert({ username: username.toLowerCase(), password_hash });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return {
    info: "Account created. Sign in and wait for an admin to approve you.",
  };
}

export async function signInFromClient(
  username: string,
  password: string,
): Promise<AuthActionState> {
  return runSignIn(username, password);
}

export async function signUpFromClient(
  username: string,
  password: string,
): Promise<AuthActionState> {
  return runSignUp(username, password);
}

export async function signIn(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const username = String(formData.get("username") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const result = await runSignIn(username, password);
  if (result.error) {
    return result;
  }
  redirect(result.redirectTo ?? "/");
}

export async function signUp(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const username = String(formData.get("username") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const result = await runSignUp(username, password);
  if (result.error) {
    return result;
  }
  if (result.info) {
    return { error: result.info };
  }
  redirect("/login");
}

export async function signOut() {
  await deleteSession();
  revalidatePath("/", "layout");
  redirect("/login");
}