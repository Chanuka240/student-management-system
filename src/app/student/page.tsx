
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import StudentPortal from "./StudentPortal";

export default function StudentPage() {
  return (
    <Suspense fallback={<p>Loading student portal...</p>}>
      <ProtectedPortal />
    </Suspense>
  );
}

async function ProtectedPortal() {
  const user = await getCurrentUser();

if (!user) redirect("/session/renew?next=/student");
  if (user.role !== "STUDENT") redirect("/admin");

  return <StudentPortal />;
}
