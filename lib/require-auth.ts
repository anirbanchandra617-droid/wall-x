import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/auth";

export async function requireAuth() {
  const cookieStore = await cookies();

  const token = cookieStore.get("wall_e_session")?.value;

  if (!token) {
    return null;
  }

  const username = verifySessionToken(token);

  if (!username) {
    return null;
  }

  return username;
}