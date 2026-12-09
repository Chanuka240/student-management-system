
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import bcrypt from "bcryptjs";

async function authorize(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const origin = request.headers.get("origin");

  if (
    user.role !== "ADMIN" ||
    request.headers.get("sec-fetch-site") === "cross-site" ||
    (origin && origin !== request.nextUrl.origin)
  ) {
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403 }
    );
  }

  return null;
}

function handleError(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 409 }
      );
    }

    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "Student not found" },
        { status: 404 }
      );
    }
  }

  if (error instanceof SyntaxError) {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: 400 }
    );
  }

  console.error(error);

  return NextResponse.json(
    { error: "Internal server error" },
    { status: 500 }
  );
}

// GET: View, search, filter and paginate students
export async function GET(request: NextRequest) {
  const denied = await authorize(request);
  if (denied) return denied;

  try {
    const params = request.nextUrl.searchParams;
    const search = (params.get("search") || "").slice(0, 150);
    const status = params.get("status") || "all";
    const requestedPage = Number(params.get("page") || 1);

    const page = Number.isSafeInteger(requestedPage)
      ? Math.max(1, Math.min(10000, requestedPage))
      : 1;

    const limit = 10;

    const where: Prisma.StudentWhereInput = {
      ...(search
        ? {
            OR: [
              {
                name: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                user: {
                  email: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            ],
          }
        : {}),
      ...(status === "active" ? { active: true } : {}),
      ...(status === "inactive" ? { active: false } : {}),
    };

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { email: true },
          },
        },
      }),
      prisma.student.count({ where }),
    ]);

    return NextResponse.json(
      {
        students,
        total,
        page,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    return handleError(error);
  }
}

// POST: Create student
export async function POST(request: NextRequest) {
  const denied = await authorize(request);
  if (denied) return denied;

  try {
    if (!request.headers.get("content-type")?.includes("application/json")) {
      return NextResponse.json(
        { error: "JSON body required" },
        { status: 415 }
      );
    }

    const body = await request.json();

    if (
      typeof body?.name !== "string" ||
      !body.name.trim() ||
      body.name.length > 100 ||
      typeof body.email !== "string" ||
      body.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()) ||
      typeof body.password !== "string" ||
      body.password.length < 12 ||
      Buffer.byteLength(body.password, "utf8") > 72
    ) {
      return NextResponse.json(
        { error: "Invalid student details" },
        { status: 400 }
      );
    }

    const student = await prisma.student.create({
      data: {
        name: body.name.trim(),
        phone:
          typeof body.phone === "string"
            ? body.phone.slice(0, 30)
            : null,
        address:
          typeof body.address === "string"
            ? body.address.slice(0, 300)
            : null,
        user: {
          create: {
            email: body.email.trim().toLowerCase(),
            passwordHash: await bcrypt.hash(body.password, 12),
            role: "STUDENT",
          },
        },
      },
    });

    return NextResponse.json(student, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

// PUT: Update student
export async function PUT(request: NextRequest) {
  const denied = await authorize(request);
  if (denied) return denied;

  try {
    if (!request.headers.get("content-type")?.includes("application/json")) {
      return NextResponse.json(
        { error: "JSON body required" },
        { status: 415 }
      );
    }

    const body = await request.json();

    if (
      typeof body?.id !== "string" ||
      typeof body.name !== "string" ||
      !body.name.trim() ||
      body.name.length > 100 ||
      typeof body.email !== "string" ||
      body.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()) ||
      typeof body.active !== "boolean"
    ) {
      return NextResponse.json(
        { error: "Invalid student details" },
        { status: 400 }
      );
    }

    const student = await prisma.student.update({
      where: { id: body.id },
      data: {
        name: body.name.trim(),
        phone:
          typeof body.phone === "string"
            ? body.phone.slice(0, 30)
            : null,
        address:
          typeof body.address === "string"
            ? body.address.slice(0, 300)
            : null,
        active: body.active,
        user: {
          update: {
            email: body.email.trim().toLowerCase(),
          },
        },
      },
    });

    return NextResponse.json(student);
  } catch (error) {
    return handleError(error);
  }
}

// DELETE: Delete student and associated account
export async function DELETE(request: NextRequest) {
  const denied = await authorize(request);
  if (denied) return denied;

  try {
    const id = request.nextUrl.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Student ID is required" },
        { status: 400 }
      );
    }

    const student = await prisma.student.findUnique({
      where: { id },
    });

    if (!student) {
      return NextResponse.json(
        { error: "Student not found" },
        { status: 404 }
      );
    }

    await prisma.user.delete({
      where: {
        id: student.userId,
        role: "STUDENT",
      },
    });

    return NextResponse.json({
      message: "Student deleted successfully",
    });
  } catch (error) {
    return handleError(error);
  }
}
