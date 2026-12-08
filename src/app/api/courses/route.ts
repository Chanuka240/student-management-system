
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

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
        { error: "Course code already exists" },
        { status: 409 }
      );
    }

    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "Course not found" },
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

// View, search, filter and paginate courses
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

    const limit = 9;

    const where: Prisma.CourseWhereInput = {
      ...(search
        ? {
            OR: [
              {
                title: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                code: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          }
        : {}),
      ...(status === "active" ? { active: true } : {}),
      ...(status === "inactive" ? { active: false } : {}),
    };

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { enrollments: true },
          },
        },
      }),
      prisma.course.count({ where }),
    ]);

    return NextResponse.json(
      {
        courses,
        total,
        page,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return handleError(error);
  }
}

function validateCourse(body: unknown) {
  if (!body || typeof body !== "object") return null;

  const data = body as Record<string, unknown>;

  if (
    typeof data.code !== "string" ||
    !data.code.trim() ||
    data.code.length > 20 ||
    typeof data.title !== "string" ||
    !data.title.trim() ||
    data.title.length > 100 ||
    typeof data.description !== "string" ||
    data.description.length > 1000 ||
    typeof data.active !== "boolean"
  ) {
    return null;
  }

  return {
    code: data.code.trim().toUpperCase(),
    title: data.title.trim(),
    description: data.description.trim(),
    active: data.active,
  };
}

// Create course
export async function POST(request: NextRequest) {
  const denied = await authorize(request);
  if (denied) return denied;

  try {
    const data = validateCourse(await request.json());

    if (!data) {
      return NextResponse.json(
        { error: "Invalid course details" },
        { status: 400 }
      );
    }

    const course = await prisma.course.create({ data });

    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

// Update course
export async function PUT(request: NextRequest) {
  const denied = await authorize(request);
  if (denied) return denied;

  try {
    const body = await request.json();
    const data = validateCourse(body);

    if (!data || typeof body?.id !== "string") {
      return NextResponse.json(
        { error: "Invalid course details" },
        { status: 400 }
      );
    }

    const course = await prisma.course.update({
      where: { id: body.id },
      data,
    });

    return NextResponse.json(course);
  } catch (error) {
    return handleError(error);
  }
}

// Delete course
export async function DELETE(request: NextRequest) {
  const denied = await authorize(request);
  if (denied) return denied;

  try {
    const id = request.nextUrl.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Course ID is required" },
        { status: 400 }
      );
    }

    await prisma.course.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "Course deleted successfully",
    });
  } catch (error) {
    return handleError(error);
  }
}
