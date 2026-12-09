
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

export async function getCurrentUser() {
  const token = (await cookies()).get("access_token")?.value;
  const secret = process.env.JWT_ACCESS_SECRET;

  if (!token || !secret) return null;

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
      { algorithms: ["HS256"] }
    );

    if (
      !payload.sub ||
      typeof payload.sid !== "string" ||
      payload.tokenUse !== "access"
    ) {
      return null;
    }

    const session = await prisma.refreshSession.findFirst({
      where: {
        id: payload.sid,
        userId: payload.sub,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            student: {
              select: { active: true },
            },
          },
        },
      },
    });

    if (!session) return null;

    if (
      session.user.role === "STUDENT" &&
      !session.user.student?.active
    ) {
      return null;
    }

    return session.user;
  } catch {
    return null;
  }
}
