
"use client";

import { useState, type FormEvent } from "react";
import styles from "./page.module.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }

      if (data.user?.role === "ADMIN") {
        window.location.assign("/admin");
      } else if (data.user?.role === "STUDENT") {
        window.location.assign("/student");
      } else {
        setError("Invalid account role.");
      }
    } catch {
      setError("Unable to connect to the login service.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.background}>
      <div className={styles.container}>

        <section className={styles.brand}>
          <div className={styles.logo}>F</div>
          <h2>FutureGen</h2>
          <small>YMBA EDUCATION PLATFORM</small>

          <div className={styles.hero}>
            <h1>
              Learn.<br />
              Manage.<br />
              <span>Grow.</span>
            </h1>

            <p>
              Your education, connected.
              Manage students and courses in one platform.
            </p>

            <div className={styles.features}>
              <div>Students</div>
              <div>Courses</div>
            </div>
          </div>

          <small>© 2026 YMBA FutureGen</small>
        </section>

        <section className={styles.login}>
          <div className={styles.formContainer}>

            <span className={styles.tag}>
              Education Portal
            </span>

            <h2>Welcome back</h2>
            <p>Sign in to access your dashboard.</p>

            <form onSubmit={handleLogin}>

              <label htmlFor="email">Email address</label>

              <input
                id="email"
                type="email"
                placeholder="name@example.com"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label htmlFor="password">Password</label>

              <div className={styles.password}>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {error && (
                <div role="alert" className={styles.error}>
                  {error}
                </div>
              )}

              <button
                className={styles.submit}
                type="submit"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>

            </form>

            <footer>
              Student & Administrator Portal
            </footer>

          </div>
        </section>

      </div>
    </main>
  );
}
