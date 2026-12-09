
"use client";

import { useState, useEffect, type FormEvent } from "react";
import Link from "next/link";
import styles from "../dashboard.module.css";
import { authFetch } from "@/lib/auth-fetch";

type Course = {
  id: string;
  code: string;
  title: string;
  description: string | null;
  active: boolean;
  _count: { enrollments: number };
};

const emptyForm = {
  id: "",
  code: "",
  title: "",
  description: "",
  active: true,
};

const inputStyle = {
  width: "100%",
  padding: 12,
  border: "1px solid #cbdce2",
  borderRadius: 10,
  background: "#ffffffcc",
  color: "#183f4b",
};

const buttonStyle = {
  padding: "11px 18px",
  border: "none",
  borderRadius: 10,
  background: "#148c98",
  color: "white",
  cursor: "pointer",
};

const colors = [
  "#e6b5df",
  "#9ce1cf",
  "#aed5f3",
  "#f3d3a1",
  "#cbb9ed",
];

export default function CourseManager() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCourses() {
      setLoading(true);

      try {
        const params = new URLSearchParams({
          search,
          status,
          page: String(page),
        });

        const response = await authFetch(
          `/api/courses?${params}`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (response.status === 401) {
          window.location.assign("/");
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load courses");
        }

        if (controller.signal.aborted) return;

        setCourses(data.courses);
        setTotal(data.total);
        setTotalPages(data.totalPages);

        if (page > data.totalPages) {
          setPage(data.totalPages);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : "Connection error"
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadCourses();

    return () => controller.abort();
  }, [search, status, page, revision]);

  function addCourse() {
    setForm(emptyForm);
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function editCourse(course: Course) {
    setForm({
      id: course.id,
      code: course.code,
      title: course.title,
      description: course.description || "",
      active: course.active,
    });

    setError("");
    setMessage("");
    setShowForm(true);
  }

  async function saveCourse(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await authFetch("/api/courses", {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (response.status === 401) {
        window.location.assign("/");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save course");
      }

      setMessage(
        form.id
          ? "Course updated successfully!"
          : "Course added successfully!"
      );

      setShowForm(false);
      setForm(emptyForm);
      setRevision((value) => value + 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Connection error"
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteCourse(course: Course) {
    if (
      !window.confirm(
        `Delete ${course.title} and all its enrollments permanently?`
      )
    ) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await authFetch(
        `/api/courses?id=${encodeURIComponent(course.id)}`,
        { method: "DELETE" }
      );

      if (response.status === 401) {
        window.location.assign("/");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete course");
      }

      setMessage("Course deleted successfully!");
      setRevision((value) => value + 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Connection error"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className={styles.background}>
      <div className={styles.shell}>

        <aside className={styles.sidebar}>
          <div className={styles.logo}>F</div>
          <h2>FutureGen</h2>

          <nav>
            <Link href="/admin">Overview</Link>
            <Link href="/admin/students">Students</Link>

            <Link
              href="/admin/courses"
              style={{ background: "#ffffff25" }}
            >
              Courses
            </Link>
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

          <small>YMBA FutureGen · 2026</small>
        </aside>

        <section className={styles.content}>
          <header className={styles.header}>
            <span>FutureGen / Course Management</span>
            <span>Administrator</span>
          </header>

          <div className={styles.heading}>
            <h1>Courses</h1>
            <p>Manage your educational programs.</p>
          </div>

          <button style={buttonStyle} onClick={addCourse}>
            + Add Course
          </button>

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

          {showForm && (
            <form
              onSubmit={saveCourse}
              className={styles.course}
              style={{
                display: "grid",
                gap: 12,
                marginTop: 20,
              }}
            >
              <h2 style={{ fontSize: 22, fontWeight: 700 }}>
                {form.id ? "Edit Course" : "Add New Course"}
              </h2>

              <label htmlFor="code">Course code</label>
              <input
                id="code"
                style={inputStyle}
                placeholder="CS101"
                maxLength={20}
                value={form.code}
                onChange={(e) =>
                  setForm({ ...form, code: e.target.value })
                }
                required
              />

              <label htmlFor="title">Course title</label>
              <input
                id="title"
                style={inputStyle}
                maxLength={100}
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                required
              />

              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                style={inputStyle}
                maxLength={1000}
                value={form.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
              />

              <label htmlFor="active">Status</label>
              <select
                id="active"
                style={inputStyle}
                value={String(form.active)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    active: e.target.value === "true",
                  })
                }
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>

              <div style={{ display: "flex", gap: 10 }}>
                <button
                  type="submit"
                  style={buttonStyle}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Course"}
                </button>

                <button
                  type="button"
                  disabled={saving}
                  style={{
                    ...buttonStyle,
                    background: "#64748b",
                  }}
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            margin: "25px 0",
          }}>
            <input
              aria-label="Search courses"
              placeholder="Search courses..."
              style={{ ...inputStyle, flex: "1 1 200px" }}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />

            <select
              aria-label="Filter courses"
              style={{ ...inputStyle, width: 150 }}
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {loading && <p>Loading courses...</p>}

          {!loading && courses.length === 0 && (
            <p>No courses found.</p>
          )}

          <div className={styles.courses}>
            {!loading && courses.map((course, index) => (
              <article
                key={course.id}
                className={styles.course}
              >
                <div
                  className={styles.courseIcon}
                  style={{
                    background: colors[index % colors.length],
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

                  <span className={
                    course.active
                      ? styles.active
                      : styles.inactive
                  }>
                    {course.active ? "Active" : "Inactive"}
                  </span>
                </div>

                <div style={{
                  display: "flex",
                  gap: 8,
                  marginTop: 15,
                }}>
                  <button
                    style={buttonStyle}
                    disabled={saving}
                    onClick={() => editCourse(course)}
                  >
                    Edit
                  </button>

                  <button
                    style={{
                      ...buttonStyle,
                      background: "#dc2626",
                    }}
                    disabled={saving}
                    onClick={() => deleteCourse(course)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginTop: 25,
          }}>
            <span>{total} courses found</span>

            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}>
              <button
                style={buttonStyle}
                disabled={page <= 1 || loading}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </button>

              <span>{page} / {totalPages}</span>

              <button
                style={buttonStyle}
                disabled={page >= totalPages || loading}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          </div>

        </section>
      </div>
    </main>
  );
}
