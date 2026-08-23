export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/require-auth";
import { publishCommand } from "@/lib/mqtt";

const ALLOWED_COMMANDS = [
  "forward",
  "backward",
  "left",
  "right",
  "stop",
  "left_hand",
  "both_hand",
  "right_hand",
];

export async function POST(request: Request) {
  // 1. Check WALL-E login/session
  const username = await requireAuth();

  if (!username) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    // 2. Read command from frontend
    const body = await request.json();
    const command = body?.command;

    // 3. Validate command
    if (
      typeof command !== "string" ||
      !ALLOWED_COMMANDS.includes(command)
    ) {
      return NextResponse.json(
        { error: "Invalid command" },
        { status: 400 }
      );
    }

    // 4. Send command to HiveMQ
    await publishCommand(command);

    // 5. Tell frontend it worked
    return NextResponse.json({
      success: true,
      command,
    });
  } catch (error) {
    console.error("MQTT command error:", error);

    return NextResponse.json(
      {
        error: "Unable to send command to WALL-E",
      },
      { status: 502 }
    );
  }
}