
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import EnrollmentManager from "./EnrollmentManager";

export default function EnrollmentPage() {
  return (
    <Suspense fallback={<p>Loading enrollments...</p>}>
      <ProtectedEnrollments />
    </Suspense>
  );
}

async function ProtectedEnrollments() {
  const user = await getCurrentUser();

  if (!user) redirect("/session/renew?next=/admin/enrollments");
  if (user.role !== "ADMIN") redirect("/student");

  return <EnrollmentManager />;
}
