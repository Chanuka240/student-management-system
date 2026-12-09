
"use client";

import { useState, useEffect, type FormEvent } from "react";
import styles from "../dashboard.module.css";
import { authFetch } from "@/lib/auth-fetch";
type Student = {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
  active: boolean;
  user: { email: string };
};

const emptyForm = {
  id: "",
  name: "",
  email: "",
  password: "",
  phone: "",
  address: "",
  active: true,
};

const inputStyle = {
  width: "100%",
  padding: "12px",
  border: "1px solid #cbdce2",
  borderRadius: "10px",
  background: "#ffffffcc",
  color: "#183f4b",
};

const buttonStyle = {
  padding: "11px 18px",
  border: "none",
  borderRadius: "10px",
  background: "#148c98",
  color: "white",
  cursor: "pointer",
};

export default function StudentManager() {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadStudents() {
      setLoading(true);

      try {
        const params = new URLSearchParams({
          search,
          status,
          page: String(page),
        });

        const response = await authFetch(
          `/api/students?${params}`,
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
          throw new Error(data.error || "Failed to load students");
        }

        if (!controller.signal.aborted) {
          setStudents(data.students);
          setTotal(data.total);
          setTotalPages(data.totalPages);

          if (page > data.totalPages) {
            setPage(data.totalPages);
          }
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

    loadStudents();

    return () => controller.abort();
  }, [search, status, page, revision]);

  function openAddForm() {
    setForm(emptyForm);
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function editStudent(student: Student) {
    setForm({
      id: student.id,
      name: student.name,
      email: student.user.email,
      password: "",
      phone: student.phone || "",
      address: student.address || "",
      active: student.active,
    });

    setError("");
    setMessage("");
    setShowForm(true);
  }

  async function saveStudent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await authFetch("/api/students", {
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
        throw new Error(data.error || "Unable to save student");
      }

      setMessage(
        form.id
          ? "Student updated successfully!"
          : "Student added successfully!"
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

  async function deleteStudent(student: Student) {
    if (
      !window.confirm(
        `Delete ${student.name} and their enrollments permanently?`
      )
    ) return;

    setError("");
    setMessage("");
    setSaving(true);

    try {
      const response = await authFetch(
        `/api/students?id=${encodeURIComponent(student.id)}`,
        { method: "DELETE" }
      );

      if (response.status === 401) {
        window.location.assign("/");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete student");
      }

      setMessage("Student deleted successfully!");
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
            <a href="/admin">Overview</a>

            <a
              href="/admin/students"
              style={{ background: "#ffffff25" }}
            >
              Students
            </a>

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

          <small>YMBA FutureGen · 2026</small>
        </aside>

        <section className={styles.content}>

          <header className={styles.header}>
            <span>FutureGen / Student Management</span>
            <span>Administrator</span>
          </header>

          <div className={styles.heading}>
            <h1>Students</h1>
            <p>Manage student accounts and profiles.</p>
          </div>

          <button
            style={buttonStyle}
            onClick={openAddForm}
          >
            + Add Student
          </button>

          {message && (
            <p
              role="status"
              style={{
                background: "#d1fae5",
                color: "#047857",
                padding: 15,
                marginTop: 15,
                borderRadius: 10,
              }}
            >
              {message}
            </p>
          )}

          {error && (
            <p
              role="alert"
              style={{
                background: "#fee2e2",
                color: "#b91c1c",
                padding: 15,
                marginTop: 15,
                borderRadius: 10,
              }}
            >
              {error}
            </p>
          )}

          {showForm && (
            <form
              onSubmit={saveStudent}
              className={styles.course}
              style={{
                marginTop: 20,
                display: "grid",
                gap: 12,
              }}
            >
              <h2 style={{ fontSize: 22, fontWeight: 700 }}>
                {form.id ? "Edit Student" : "Add New Student"}
              </h2>

              <label htmlFor="name">Full name</label>
              <input
                id="name"
                style={inputStyle}
                placeholder="Student full name"
                value={form.name}
                maxLength={100}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                required
              />

              <label htmlFor="email">Email address</label>
              <input
                id="email"
                style={inputStyle}
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                required
              />

              {!form.id && (
                <>
                  <label htmlFor="password">
                    Password (minimum 12 characters)
                  </label>
                  <input
                    id="password"
                    style={inputStyle}
                    type="password"
                    autoComplete="new-password"
                    minLength={12}
                    value={form.password}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        password: e.target.value,
                      })
                    }
                    required
                  />
                </>
              )}

              <label htmlFor="phone">Phone number</label>
              <input
                id="phone"
                style={inputStyle}
                type="tel"
                value={form.phone}
                maxLength={30}
                onChange={(e) =>
                  setForm({ ...form, phone: e.target.value })
                }
              />

              <label htmlFor="address">Address</label>
              <textarea
                id="address"
                style={inputStyle}
                value={form.address}
                maxLength={300}
                onChange={(e) =>
                  setForm({ ...form, address: e.target.value })
                }
              />

              {form.id && (
                <>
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
                </>
              )}

              <div
                style={{
                  display: "flex",
                  gap: 10,
                  marginTop: 10,
                }}
              >
                <button
                  type="submit"
                  style={buttonStyle}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Student"}
                </button>

                <button
                  type="button"
                  disabled={saving}
                  style={{
                    ...buttonStyle,
                    background: "#64748b",
                  }}
                  onClick={() => {
                    setShowForm(false);
                    setForm(emptyForm);
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              margin: "25px 0",
            }}
          >
            <input
              aria-label="Search students"
              placeholder="Search students..."
              style={{
                ...inputStyle,
                flex: "1 1 220px",
              }}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />

            <select
              aria-label="Filter student status"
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

          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {!loading && students.map((student) => (
                  <tr key={student.id}>
                    <td>{student.name}</td>
                    <td>{student.user.email}</td>
                    <td>{student.phone || "-"}</td>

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

                    <td>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          style={buttonStyle}
                          disabled={saving}
                          onClick={() => editStudent(student)}
                        >
                          Edit
                        </button>

                        <button
                          style={{
                            ...buttonStyle,
                            background: "#dc2626",
                          }}
                          disabled={saving}
                          onClick={() => deleteStudent(student)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {loading && (
                  <tr>
                    <td colSpan={5}>Loading students...</td>
                  </tr>
                )}

                {!loading && students.length === 0 && (
                  <tr>
                    <td colSpan={5}>No students found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 12,
              marginTop: 20,
            }}
          >
            <span>{total} students found</span>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <button
                style={{
                  ...buttonStyle,
                  opacity: page <= 1 ? 0.5 : 1,
                }}
                disabled={page <= 1 || loading}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </button>

              <span>{page} / {totalPages}</span>

              <button
                style={{
                  ...buttonStyle,
                  opacity: page >= totalPages ? 0.5 : 1,
                }}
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
