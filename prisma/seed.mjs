
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const studentPassword = process.env.SEED_STUDENT_PASSWORD;

  if (
    !adminPassword ||
    !studentPassword ||
    adminPassword.length < 12 ||
    studentPassword.length < 12 ||
    adminPassword === studentPassword
  ) {
    throw new Error("Configure two different test passwords in .env");
  }

  // Create admin account
  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      passwordHash: await bcrypt.hash(adminPassword, 12),
      role: "ADMIN",
    },
  });

  // Sample students
  const studentData = [
    { name: "Kamal Silva", email: "kamal@example.com" },
    { name: "Nimal Perera", email: "nimal@example.com" },
    { name: "Amaya Fernando", email: "amaya@example.com" },
  ];

  const students = [];

  for (const data of studentData) {
    const user = await prisma.user.upsert({
      where: { email: data.email },
      update: {},
      create: {
        email: data.email,
        passwordHash: await bcrypt.hash(studentPassword, 12),
        role: "STUDENT",
      },
    });

    const student = await prisma.student.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        name: data.name,
      },
    });

    students.push(student);
  }

  // Sample courses
  const courseData = [
    {
      code: "CS101",
      title: "Computer Science",
      description: "Introduction to computing",
    },
    {
      code: "CY101",
      title: "Cybersecurity",
      description: "Fundamentals of cybersecurity",
    },
    {
      code: "WD101",
      title: "Web Development",
      description: "Modern web development",
    },
  ];

  const courses = [];

  for (const data of courseData) {
    const course = await prisma.course.upsert({
      where: { code: data.code },
      update: {},
      create: data,
    });

    courses.push(course);
  }

  // Create enrollments
  for (let i = 0; i < students.length; i++) {
    await prisma.enrollment.upsert({
      where: {
        studentId_courseId: {
          studentId: students[i].id,
          courseId: courses[i].id,
        },
      },
      update: {},
      create: {
        studentId: students[i].id,
        courseId: courses[i].id,
      },
    });
  }

  console.log("Database seeded successfully!");
  console.log("Admin, students, courses and enrollments created.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

  