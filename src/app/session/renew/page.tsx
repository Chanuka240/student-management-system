
"use client";

import { useEffect } from "react";
import { refreshSession } from "@/lib/auth-fetch";

const allowedPages = [
  "/admin",
  "/admin/students",
  "/admin/courses",
  "/admin/enrollments",
  "/student",
];

export default function RenewSessionPage() {
  useEffect(() => {
    let active = true;

    const params = new URLSearchParams(
      window.location.search
    );

    const next = params.get("next") || "/";

    refreshSession().then((success) => {
      if (!active) return;

      window.location.replace(
        success && allowedPages.includes(next)
          ? next
          : "/"
      );
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main style={{
      minHeight: "100vh",
      display: "grid",
      placeItems: "center",
      background: "#dceaf0",
      color: "#183f4b",
    }}>
      <div style={{ textAlign: "center" }}>
        <h2 style={{
          fontSize: 24,
          fontWeight: 700,
        }}>
          FutureGen
        </h2>

        <p>Restoring your session...</p>
      </div>
    </main>
  );
}
