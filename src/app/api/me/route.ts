import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";

/**
 * Protected endpoint returning only the authenticated user's safe profile data.
 * Never exposes `passwordHash` or internal tokens.
 */
export async function GET() {
  const { user, response } = await authorizeApi();
  if (response) return response;

  return NextResponse.json({ user });
}
