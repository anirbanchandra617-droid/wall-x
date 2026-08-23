import { NextResponse } from "next/server";
import crypto from "crypto";

export const runtime = "nodejs";

function createSessionToken(username: string) {
  const secret = process.env.WALL_E_SESSION_SECRET;

  if (!secret) {
    throw new Error("WALL_E_SESSION_SECRET is not configured");
  }

  const timestamp = Date.now().toString();
  const data = `${username}:${timestamp}`;

  const signature = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest("hex");

  return Buffer.from(`${data}:${signature}`).toString("base64url");
}

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    const correctUsername = process.env.WALL_E_USERNAME;
    const correctPassword = process.env.WALL_E_PASSWORD;

    if (!correctUsername || !correctPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Server authentication is not configured.",
        },
        { status: 500 }
      );
    }

    if (
      username !== correctUsername ||
      password !== correctPassword
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid username or password.",
        },
        { status: 401 }
      );
    }

    const token = createSessionToken(username);

    const response = NextResponse.json({
      success: true,
      message: "Login successful",
    });

    response.cookies.set("wall_e_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return response;
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}