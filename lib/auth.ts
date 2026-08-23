import crypto from "crypto";

export function verifySessionToken(token: string): string | null {
  try {
    const secret = process.env.WALL_E_SESSION_SECRET;

    if (!secret) {
      return null;
    }

    const decoded = Buffer.from(token, "base64url").toString("utf8");

    const parts = decoded.split(":");

    if (parts.length !== 3) {
      return null;
    }

    const username = parts[0];
    const timestamp = parts[1];
    const signature = parts[2];

    const data = `${username}:${timestamp}`;

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(data)
      .digest("hex");

    if (signature.length !== expectedSignature.length) {
      return null;
    }

    if (
      !crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expectedSignature)
      )
    ) {
      return null;
    }

    const tokenAge = Date.now() - Number(timestamp);

    const maxAge = 8 * 60 * 60 * 1000;

    if (!Number.isFinite(tokenAge) || tokenAge < 0 || tokenAge > maxAge) {
      return null;
    }

    return username;
  } catch {
    return null;
  }
}