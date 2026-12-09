
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import styles from "../dashboard.module.css";
import { authFetch } from "@/lib/auth-fetch";

type Student = {
  id: string;
  name: string;
};

type Course = {
  id: string;
  title: string;
  code: string;
};

type Enrollment = {
  id: string;
  enrolledAt: string;
  student: { name: string };
  course: { title: string; code: string };
};

const inputStyle = {
  width: "100%",
  padding: 14,
  border: "1px solid #cbdce2",
  borderRadius: 12,
  background: "#ffffffcc",
  color: "#183f4b",
};

const buttonStyle = {
  padding: "12px 20px",
  border: "none",
  borderRadius: 10,
  background: "#148c98",
  color: "white",
  cursor: "pointer",
};

export default function EnrollmentManager() {
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] =
    useState<Enrollment[]>([]);

  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);

      try {
        const response = await authFetch("/api/enrollments", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (response.status === 401) {
          window.location.assign("/");
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load data");
        }

        if (!controller.signal.aborted) {
          setStudents(data.students);
          setCourses(data.courses);
          setEnrollments(data.enrollments);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Connection error"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => controller.abort();
  }, [revision]);

  async function enrollStudent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await authFetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, courseId }),
      });

      if (response.status === 401) {
        window.location.assign("/");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Enrollment failed");
      }

      setMessage("Student enrolled successfully!");
      setStudentId("");
      setCourseId("");
      setRevision((value) => value + 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Connection error"
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeEnrollment(id: string) {
    if (!window.confirm("Remove this enrollment?")) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await authFetch(
        `/api/enrollments?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );

      if (response.status === 401) {
        window.location.assign("/");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to remove enrollment");
      }

      setMessage("Enrollment removed successfully!");
      setRevision((value) => value + 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Connection error"
      );
    } finally {
      setSaving(false);
    }
  }

  const filtered = enrollments.filter((item) =>
    `${item.student.name} ${item.course.title} ${item.course.code}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className={styles.background}>
      <div className={styles.shell}>

        <aside className={styles.sidebar}>
          <div className={styles.logo}>F</div>
          <h2>FutureGen</h2>

          <nav>
            <Link href="/admin">Overview</Link>
            <Link href="/admin/students">Students</Link>
            <Link href="/admin/courses">Courses</Link>

            <Link
              href="/admin/enrollments"
              style={{ background: "#ffffff25" }}
            >
              Enrollments
            </Link>

            <form action="/api/auth/logout" method="POST">
              <button type="submit" className={styles.logout}>
                Logout
              </button>
            </form>
          </nav>

          <small>YMBA FutureGen · 2026</small>
        </aside>

        <section className={styles.content}>
          <header className={styles.header}>
            <span>FutureGen / Enrollment Management</span>
            <span>Administrator</span>
          </header>

          <div className={styles.heading}>
            <h1>Enrollments</h1>
            <p>Connect students with their courses.</p>
          </div>

          <div className={styles.stat}>
            <p>Total Enrollments</p>
            <h2>{enrollments.length}</h2>
          </div>

          <form
            onSubmit={enrollStudent}
            className={styles.course}
            style={{
              marginTop: 25,
              display: "grid",
              gap: 15,
            }}
          >
            <h2 style={{ fontSize: 22, fontWeight: 700 }}>
              New Enrollment
            </h2>

            <label htmlFor="student">Select Student</label>

            <select
              id="student"
              style={inputStyle}
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              required
            >
              <option value="">Choose a student</option>

              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name}
                </option>
              ))}
            </select>

            <label htmlFor="course">Select Course</label>

            <select
              id="course"
              style={inputStyle}
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              required
            >
              <option value="">Choose a course</option>

              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code} - {course.title}
                </option>
              ))}
            </select>

            <button
              type="submit"
              style={buttonStyle}
              disabled={saving || loading}
            >
              {saving ? "Processing..." : "Enroll Student"}
            </button>
          </form>

          {message && (
            <p role="status" style={{
              padding: 15,
              marginTop: 15,
              borderRadius: 10,
              background: "#d1fae5",
              color: "#047857",
            }}>
              {message}
            </p>
          )}

          {error && (
            <p role="alert" style={{
              padding: 15,
              marginTop: 15,
              borderRadius: 10,
              background: "#fee2e2",
              color: "#b91c1c",
            }}>
              {error}
            </p>
          )}

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>Current Enrollments</h2>
              <span>{filtered.length} records</span>
            </div>

            <input
              aria-label="Search enrollments"
              placeholder="Search student or course..."
              style={{ ...inputStyle, marginBottom: 20 }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Enrolled Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {!loading && filtered.map((item) => (
                    <tr key={item.id}>
                      <td>{item.student.name}</td>
                      <td>
                        {item.course.code} - {item.course.title}
                      </td>
                      <td>
                        {new Date(item.enrolledAt)
                          .toLocaleDateString("en-GB")}
                      </td>
                      <td>
                        <button
                          style={{
                            ...buttonStyle,
                            background: "#dc2626",
                          }}
                          disabled={saving}
                          onClick={() =>
                            removeEnrollment(item.id)
                          }
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}

                  {loading && (
                    <tr>
                      <td colSpan={4}>Loading enrollments...</td>
                    </tr>
                  )}

                  {!loading && filtered.length === 0 && (
                    <tr>
                      <td colSpan={4}>No enrollments found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}
