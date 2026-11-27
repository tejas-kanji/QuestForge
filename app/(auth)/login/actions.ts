"use server";

// Login still uses Supabase Auth (signInWithPassword / signUp / signOut).
// That is separate from public.users. Custom auth does not run until you
// replace the bodies below.
//
// TODO(you): signIn
//   1. Load public.users by lowercased username (service role).
//   2. verifyPassword() from lib/auth/password.ts.
//   3. Reject when disabled_at is set.
//   4. Insert public.sessions (token_hash only) and setSessionCookie().
//   5. If is_authorized is false, redirect("/waiting"), else redirect("/").
//
// TODO(you): signUp
//   Move this to app/(auth)/signup and call signUpAccount() in
//   lib/account/signup.ts. Leave is_authorized false.
//
// TODO(you): signOut
//   Set sessions.revoked_at and clearSessionCookie(). Stop calling supabase.auth.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { verifyPassword } from "@/lib/auth/password";

export type AuthActionState = {
  error?: string;
  info?: string;
};

async function runSignIn(
  username: string,
  password: string,
): Promise<AuthActionState> {
  if (!username || !password) {
    return { error: "Email and password are required." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from("users").select("*").eq("username", username).single();

  if (error) {
    return { error: error.message };
  }

  if (!data) {
    return { error: "User not found." };
  }

  if (data?.disabled_at) {
    return { error: "Account is disabled. Please contact support." };
  }

  // verifyPassword() from lib/auth/password.ts
  const isValid = await verifyPassword(password, data.password);
  if (!isValid) {
    return { error: "Invalid username or password." };
  }

  revalidatePath("/", "layout");
  return {};
}

async function runSignUp(
  username: string,
  password: string,
): Promise<AuthActionState> {
  if (!username || !password) {
    return { error: "Email and password are required." };
  }

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from("users").insert({ username, password }).select("*").single();

  if (error) {
    return { error: error.message };
  }

  if (data.user && !data.session) {
    return {
      info: "Account created. If email confirmation is on in Supabase, check your inbox, then sign in.",
    };
  }

  revalidatePath("/", "layout");
  return {};
}

/** Used by `useLoginStore`; returns errors only (success → client navigates). */
export async function signInFromClient(
  email: string,
  password: string,
): Promise<AuthActionState> {
  return runSignIn(email.trim(), password);
}

/** Used by `useSignupStore`; returns errors or info (success → client navigates). */
export async function signUpFromClient(
  email: string,
  password: string,
): Promise<AuthActionState> {
  return runSignUp(email.trim(), password);
}

export async function signIn(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const result = await runSignIn(email, password);
  if (result.error) {
    return result;
  }
  redirect("/");
}

export async function signUp(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const result = await runSignUp(email, password);
  if (result.error) {
    return result;
  }
  if (result.info) {
    return { error: result.info };
  }
  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
