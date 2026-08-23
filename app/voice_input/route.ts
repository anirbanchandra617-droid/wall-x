import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/require-auth";

const FLASK_URL = "http://127.0.0.1:5000";

export async function POST(request: Request) {
  const username = await requireAuth();

  if (!username) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.text();

    const response = await fetch(`${FLASK_URL}/voice_input`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body,
      cache: "no-store",
    });

    const data = await response.text();

    return new NextResponse(data, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("content-type") ||
          "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to connect to WALL-E Flask server" },
      { status: 502 }
    );
  }
}