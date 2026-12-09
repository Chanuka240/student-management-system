
"use client";

import { useEffect, useState, type FormEvent } from "react";
import styles from "../admin/dashboard.module.css";
import { authFetch } from "@/lib/auth-fetch";

type Profile = {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
  active: boolean;
  user: { email: string };
  enrollments: {
    id: string;
    enrolledAt: string;
    course: {
      id: string;
      code: string;
      title: string;
      description: string | null;
      active: boolean;
    };
  }[];
};

const inputStyle = {
  width: "100%",
  padding: 13,
  border: "1px solid #cbdce2",
  borderRadius: 10,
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

const colors = [
  "#e6b5df",
  "#9ce1cf",
  "#aed5f3",
  "#f3d3a1",
];

export default function StudentPortal() {
  const [profile, setProfile] =
    useState<Profile | null>(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
  });

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const response = await authFetch("/api/student/profile", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (response.status === 401) {
          window.location.assign("/");
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load profile");
        }

        if (!controller.signal.aborted) {
          setProfile(data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Connection error"
          );
        }
      }
    }

    loadProfile();

    return () => controller.abort();
  }, []);

  function editProfile() {
    if (!profile) return;

    setForm({
      name: profile.name,
      phone: profile.phone || "",
      address: profile.address || "",
    });

    setError("");
    setMessage("");
    setEditing(true);
  }

  async function saveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await authFetch("/api/student/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (response.status === 401) {
        window.location.assign("/");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Profile update failed");
      }

      setProfile(data);
      setEditing(false);
      setMessage("Profile updated successfully!");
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
            <a href="#overview">Dashboard</a>
            <a href="#profile">My Profile</a>
            <a href="#courses">My Courses</a>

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
            <span>FutureGen / Student Portal</span>
            <span>Student Account</span>
          </header>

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

          {!profile && !error && (
            <p>Loading your profile...</p>
          )}

          {profile && (
            <>
              <div id="overview" className={styles.heading}>
                <h1>Welcome, {profile.name.split(" ")[0]}!</h1>
                <p>Continue your learning journey.</p>
              </div>

              <div className={styles.stats}>
                <article className={styles.stat}>
                  <p>My Courses</p>
                  <h2>{profile.enrollments.length}</h2>
                </article>

                <article className={styles.stat}>
                  <p>Account Status</p>
                  <h2 style={{ fontSize: 28 }}>Active</h2>
                </article>
              </div>

              <section id="profile" className={styles.section}>
                <div className={styles.sectionHeader}>
                  <h2>My Profile</h2>

                  {!editing && (
                    <button
                      style={buttonStyle}
                      onClick={editProfile}
                    >
                      Edit Profile
                    </button>
                  )}
                </div>

                <div className={styles.course}>
                  {!editing ? (
                    <>
                      <div className={styles.courseIcon}
                        style={{ background: "#9ce1cf" }}>
                        {profile.name.charAt(0).toUpperCase()}
                      </div>

                      <h3>{profile.name}</h3>

                      <div style={{
                        display: "grid",
                        gap: 12,
                        marginTop: 20,
                        fontSize: 14,
                      }}>
                        <div>
                          <strong>Email:</strong> {profile.user.email}
                        </div>

                        <div>
                          <strong>Phone:</strong> {profile.phone || "-"}
                        </div>

                        <div>
                          <strong>Address:</strong> {profile.address || "-"}
                        </div>
                      </div>
                    </>
                  ) : (
                    <form
                      onSubmit={saveProfile}
                      style={{ display: "grid", gap: 12 }}
                    >
                      <label htmlFor="name">Full Name</label>
                      <input
                        id="name"
                        style={inputStyle}
                        value={form.name}
                        maxLength={100}
                        required
                        onChange={(e) =>
                          setForm({
                            ...form,
                            name: e.target.value,
                          })
                        }
                      />

                      <label htmlFor="email">Email Address</label>
                      <input
                        id="email"
                        style={{
                          ...inputStyle,
                          opacity: 0.7,
                        }}
                        value={profile.user.email}
                        readOnly
                      />

                      <label htmlFor="phone">Phone</label>
                      <input
                        id="phone"
                        type="tel"
                        style={inputStyle}
                        maxLength={30}
                        value={form.phone}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            phone: e.target.value,
                          })
                        }
                      />

                      <label htmlFor="address">Address</label>
                      <textarea
                        id="address"
                        style={inputStyle}
                        maxLength={300}
                        value={form.address}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            address: e.target.value,
                          })
                        }
                      />

                      <div style={{
                        display: "flex",
                        gap: 10,
                      }}>
                        <button
                          type="submit"
                          style={buttonStyle}
                          disabled={saving}
                        >
                          {saving ? "Saving..." : "Save Profile"}
                        </button>

                        <button
                          type="button"
                          disabled={saving}
                          style={{
                            ...buttonStyle,
                            background: "#64748b",
                          }}
                          onClick={() => setEditing(false)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </section>

              <section id="courses" className={styles.section}>
                <div className={styles.sectionHeader}>
                  <h2>My Courses</h2>
                  <span>
                    {profile.enrollments.length} enrolled
                  </span>
                </div>

                <div className={styles.courses}>
                  {profile.enrollments.map((item, index) => (
                    <article
                      key={item.id}
                      className={styles.course}
                    >
                      <div
                        className={styles.courseIcon}
                        style={{
                          background:
                            colors[index % colors.length],
                        }}
                      >
                        {item.course.code.slice(0, 2)}
                      </div>

                      <small>{item.course.code}</small>
                      <h3>{item.course.title}</h3>

                      <p>
                        {item.course.description ||
                          "No description available"}
                      </p>

                      <div className={styles.courseBottom}>
                        <span>Enrolled</span>
                        <span>
                          {item.course.active
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>

                {profile.enrollments.length === 0 && (
                  <p>You are not enrolled in any courses yet.</p>
                )}
              </section>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
