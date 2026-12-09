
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
        { error: "Student is already enrolled in this course" },
        { status: 409 }
      );
    }

    if (error.code === "P2025" || error.code === "P2003") {
      return NextResponse.json(
        { error: "Record not found" },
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

// View enrollments and available options
export async function GET(request: NextRequest) {
  const denied = await authorize(request);
  if (denied) return denied;

  try {
    const [enrollments, students, courses] =
      await Promise.all([
        prisma.enrollment.findMany({
          orderBy: { enrolledAt: "desc" },
          include: {
            student: {
              select: { name: true },
            },
            course: {
              select: { title: true, code: true },
            },
          },
        }),

        prisma.student.findMany({
          where: { active: true },
          select: { id: true, name: true },
          orderBy: { name: "asc" },
        }),

        prisma.course.findMany({
          where: { active: true },
          select: {
            id: true,
            title: true,
            code: true,
          },
          orderBy: { title: "asc" },
        }),
      ]);

    return NextResponse.json(
      { enrollments, students, courses },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return handleError(error);
  }
}

// Enroll student
export async function POST(request: NextRequest) {
  const denied = await authorize(request);
  if (denied) return denied;

  try {
    const body = await request.json();

    if (
      typeof body?.studentId !== "string" ||
      typeof body.courseId !== "string" ||
      !body.studentId ||
      !body.courseId
    ) {
      return NextResponse.json(
        { error: "Select a student and a course" },
        { status: 400 }
      );
    }

    const [student, course] = await Promise.all([
      prisma.student.findUnique({
        where: { id: body.studentId },
      }),
      prisma.course.findUnique({
        where: { id: body.courseId },
      }),
    ]);

    if (!student?.active || !course?.active) {
      return NextResponse.json(
        { error: "Select an active student and course" },
        { status: 400 }
      );
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        studentId: body.studentId,
        courseId: body.courseId,
      },
    });

    return NextResponse.json(enrollment, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

// Remove enrollment
export async function DELETE(request: NextRequest) {
  const denied = await authorize(request);
  if (denied) return denied;

  try {
    const id = request.nextUrl.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Enrollment ID is required" },
        { status: 400 }
      );
    }

    await prisma.enrollment.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "Enrollment removed successfully",
    });
  } catch (error) {
    return handleError(error);
  }
}

