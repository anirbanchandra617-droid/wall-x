export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/require-auth";
import { publishCommand } from "@/lib/mqtt";

export async function POST(request: Request) {
  const username = await requireAuth();

  if (!username) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const mode = body?.mode;

    if (mode !== "manual" && mode !== "auto") {
      return NextResponse.json(
        { error: "Invalid mode" },
        { status: 400 }
      );
    }

    await publishCommand(mode);

    return NextResponse.json({
      success: true,
      mode,
    });
  } catch (error) {
    console.error("Mode MQTT error:", error);

    return NextResponse.json(
      { error: "Unable to send mode to WALL-E" },
      { status: 502 }
    );
  }
}