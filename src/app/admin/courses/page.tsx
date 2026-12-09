
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import CourseManager from "./CourseManager";

export default function CoursesPage() {
  return (
    <Suspense fallback={<p>Loading courses...</p>}>
      <ProtectedCourses />
    </Suspense>
  );
}

async function ProtectedCourses() {
  const user = await getCurrentUser();

if (!user) redirect("/session/renew?next=/admin/courses");
  if (user.role !== "ADMIN") redirect("/student");

  return <CourseManager />;
}
