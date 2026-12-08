
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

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

  const tokens = [
    {
      value: request.cookies.get("refresh_token")?.value,
      secret: process.env.JWT_REFRESH_SECRET,
      use: "refresh",
    },
    {
      value: request.cookies.get("access_token")?.value,
      secret: process.env.JWT_ACCESS_SECRET,
      use: "access",
    },
  ];

  for (const token of tokens) {
    if (!token.value || !token.secret) continue;

    let payload;

    try {
      const verified = await jwtVerify(
        token.value,
        new TextEncoder().encode(token.secret),
        { algorithms: ["HS256"] }
      );

      payload = verified.payload;
    } catch {
      continue;
    }

    if (
      typeof payload.sid !== "string" ||
      !payload.sub ||
      payload.tokenUse !== token.use
    ) {
      continue;
    }

    await prisma.refreshSession.updateMany({
      where: {
        id: payload.sid,
        userId: payload.sub,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  const response = NextResponse.redirect(
    new URL("/", request.url),
    303
  );

  for (const name of ["access_token", "refresh_token"]) {
    response.cookies.set(name, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }

  response.headers.set("Cache-Control", "no-store");

  return response;
}
