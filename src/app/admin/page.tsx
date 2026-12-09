
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import styles from "./dashboard.module.css";

export default function AdminPage() {
  return (
    <Suspense fallback={<p>Loading dashboard...</p>}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const user = await getCurrentUser();

  if (!user) redirect("/session/renew?next=/admin");
  if (user.role !== "ADMIN") redirect("/student");

  const [students, courses, enrollments, courseList, studentList] =
    await Promise.all([
      prisma.student.count(),
      prisma.course.count(),
      prisma.enrollment.count(),

      prisma.course.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: {
          _count: { select: { enrollments: true } },
        },
      }),

      prisma.student.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { email: true } },
        },
      }),
    ]);

  return (
    <main className={styles.background}>
      <div className={styles.shell}>

        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <div className={styles.logo}>F</div>
          <h2>FutureGen</h2>

          <nav>
            <nav>
  <a href="#overview">Overview</a>
  <a href="/admin/students">Students</a>
  <a href="/admin/courses">Courses</a>
  <a href="/admin/enrollments">Enrollments</a>
  <form action="/api/auth/logout" method="POST">
    <button
      type="submit"
      className={styles.logout}
    >
      Logout
    </button>
  </form>
</nav>
          </nav>

          <small>YMBA FutureGen · 2026</small>
        </aside>

        {/* Dashboard */}
        <section className={styles.content}>

          <header className={styles.header}>
            <span>FutureGen / Administration</span>
            <div className={styles.account}>
              <span className={styles.avatar}>A</span>
              Administrator
            </div>
          </header>

          <div id="overview" className={styles.heading}>
            <h1>Overview</h1>
            <p>Welcome back, Administrator.</p>
          </div>

          {/* Statistics */}
          <div className={styles.stats}>
            {[
              { title: "Total Students", value: students },
              { title: "Total Courses", value: courses },
              { title: "Enrollments", value: enrollments },
            ].map((item) => (
              <article key={item.title} className={styles.stat}>
                <p>{item.title}</p>
                <h2>{item.value}</h2>
                <small>Live database statistics</small>
              </article>
            ))}
          </div>

          {/* Courses */}
          <section id="courses" className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>Available Courses</h2>
              <span>{courses} courses</span>
            </div>

            <div className={styles.courses}>
              {courseList.map((course, index) => (
                <article
                  key={course.id}
                  className={styles.course}
                >
                  <div
                    className={styles.courseIcon}
                    style={{
                      background: [
                        "#e6b5df",
                        "#9ce1cf",
                        "#aed5f3",
                        "#f3d3a1",
                        "#cbb9ed",
                      ][index % 5],
                    }}
                  >
                    {course.code.slice(0, 2)}
                  </div>

                  <small>{course.code}</small>
                  <h3>{course.title}</h3>
                  <p>{course.description || "No description"}</p>

                  <div className={styles.courseBottom}>
                    <span>
                      {course._count.enrollments} enrolled
                    </span>
                    <span>
                      {course.active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </article>
              ))}
            </div>

            {courseList.length === 0 && (
              <p>No courses available.</p>
            )}
          </section>

          {/* Students */}
          <section id="students" className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>Recent Students</h2>
              <span>{students} students</span>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Email Address</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {studentList.map((student) => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>{student.user.email}</td>
                      <td>
                        <span
                          className={
                            student.active
                              ? styles.active
                              : styles.inactive
                          }
                        >
                          {student.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

        </section>
      </div>
    </main>
  );
}
