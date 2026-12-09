
import { NextRequest, NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import { createHash, randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";

function hashToken(token: string) {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}

function unauthorized() {
  return NextResponse.json(
    { error: "Session expired. Please login again." },
    { status: 401 }
  );
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    (origin && origin !== request.nextUrl.origin)
  ) {
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403 }
    );
  }

  const token = request.cookies.get("refresh_token")?.value;

  const accessSecret = process.env.JWT_ACCESS_SECRET;
  const refreshSecret = process.env.JWT_REFRESH_SECRET;

  if (!accessSecret || !refreshSecret) {
    return NextResponse.json(
      { error: "Server configuration error" },
      { status: 500 }
    );
  }

  if (!token) return unauthorized();

  const accessKey = new TextEncoder().encode(accessSecret);
  const refreshKey = new TextEncoder().encode(refreshSecret);

  let payload;

  try {
    const verified = await jwtVerify(token, refreshKey, {
      algorithms: ["HS256"],
    });

    payload = verified.payload;
  } catch {
    return unauthorized();
  }

  if (
    !payload.sub ||
    typeof payload.sid !== "string" ||
    payload.tokenUse !== "refresh"
  ) {
    return unauthorized();
  }

  try {
    const session = await prisma.refreshSession.findFirst({
      where: {
        id: payload.sid,
        userId: payload.sub,
        revokedAt: null,
        expiresAt: { gt: new Date() },
        tokenHash: hashToken(token),
      },
      include: {
        user: {
          include: {
            student: true,
          },
        },
      },
    });

    if (!session) return unauthorized();

    if (
      session.user.role === "STUDENT" &&
      !session.user.student?.active
    ) {
      return unauthorized();
    }

    const now = Math.floor(Date.now() / 1000);

    const expires = Math.floor(
      session.expiresAt.getTime() / 1000
    );

    const refreshLifetime = expires - now;
    const accessLifetime = Math.min(900, refreshLifetime);

    if (refreshLifetime <= 0) return unauthorized();

    const accessToken = await new SignJWT({
      role: session.user.role,
      sid: session.id,
      tokenUse: "access",
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(session.userId)
      .setIssuedAt(now)
      .setExpirationTime(now + accessLifetime)
      .sign(accessKey);

    const refreshToken = await new SignJWT({
      sid: session.id,
      tokenUse: "refresh",
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(session.userId)
      .setJti(randomUUID())
      .setIssuedAt(now)
      .setExpirationTime(expires)
      .sign(refreshKey);

    const updated = await prisma.refreshSession.updateMany({
      where: {
        id: session.id,
        tokenHash: hashToken(token),
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      data: {
        tokenHash: hashToken(refreshToken),
      },
    });

    if (updated.count !== 1) {
      return unauthorized();
    }

    const response = NextResponse.json({
      message: "Session refreshed",
      role: session.user.role,
    });

    const options = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
    };

    response.cookies.set("access_token", accessToken, {
      ...options,
      maxAge: accessLifetime,
    });

    response.cookies.set("refresh_token", refreshToken, {
      ...options,
      maxAge: refreshLifetime,
    });

    response.headers.set("Cache-Control", "no-store");

    return response;
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Unable to refresh session" },
      { status: 500 }
    );
  }
}
