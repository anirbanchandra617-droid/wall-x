import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/require-auth";

const FLASK_URL = "http://127.0.0.1:5000";

export async function GET() {
  const username = await requireAuth();

  if (!username) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const response = await fetch(FLASK_URL, {
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "WALL-E Flask server unavailable" },
        { status: 502 }
      );
    }

    const html = await response.text();

    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to connect to WALL-E Flask server" },
      { status: 502 }
    );
  }
}