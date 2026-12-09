
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import StudentManager from "./StudentManager";

export default function StudentsPage() {
  return (
    <Suspense fallback={<p>Loading students...</p>}>
      <ProtectedStudents />
    </Suspense>
  );
}

async function ProtectedStudents() {
  const user = await getCurrentUser();

if (!user) redirect("/session/renew?next=/admin/students");
  if (user.role !== "ADMIN") redirect("/student");

  return <StudentManager />;
}
