
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const profileSelect = {
  id: true,
  name: true,
  phone: true,
  address: true,
  active: true,
  user: {
    select: { email: true },
  },
  enrollments: {
    include: {
      course: true,
    },
  },
} as const;

// View own profile and enrolled courses
export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  if (user.role !== "STUDENT") {
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403 }
    );
  }

  try {
    const student = await prisma.student.findUnique({
      where: { userId: user.id },
      select: profileSelect,
    });

    if (!student || !student.active) {
      return NextResponse.json(
        { error: "Student profile unavailable" },
        { status: 404 }
      );
    }

    return NextResponse.json(student, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Unable to load profile" },
      { status: 500 }
    );
  }
}

// Update own profile
export async function PUT(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const origin = request.headers.get("origin");

  if (
    user.role !== "STUDENT" ||
    request.headers.get("sec-fetch-site") === "cross-site" ||
    (origin && origin !== request.nextUrl.origin)
  ) {
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403 }
    );
  }

  if (
    !request.headers.get("content-type")
      ?.includes("application/json")
  ) {
    return NextResponse.json(
      { error: "JSON body required" },
      { status: 415 }
    );
  }

  try {
    const body = await request.json();

    if (
      typeof body?.name !== "string" ||
      !body.name.trim() ||
      body.name.length > 100 ||
      typeof body.phone !== "string" ||
      body.phone.length > 30 ||
      typeof body.address !== "string" ||
      body.address.length > 300
    ) {
      return NextResponse.json(
        { error: "Invalid profile details" },
        { status: 400 }
      );
    }

    const student = await prisma.student.update({
      where: {
        userId: user.id,
        active: true,
      },
      data: {
        name: body.name.trim(),
        phone: body.phone.trim(),
        address: body.address.trim(),
      },
      select: profileSelect,
    });

    return NextResponse.json(student);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON" },
        { status: 400 }
      );
    }

    console.error(error);

    return NextResponse.json(
      { error: "Unable to update profile" },
      { status: 500 }
    );
  }
}
