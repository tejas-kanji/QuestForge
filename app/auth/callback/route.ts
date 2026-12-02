import { NextResponse } from "next/server";

/** Supabase Auth OAuth is not used; custom sessions handle login. */
export async function GET(request: Request) {
  const { origin } = new URL(request.url);
  return NextResponse.redirect(`${origin}/login`);
}