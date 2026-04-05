"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { verifyPassword, createToken } from "../lib/auth";

interface User {
  username: string;
  password: string;
  email: string;
  walletAddress?: string;
}

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({ login: "", password: "" });
  const [error, setError] = useState("");

  const styles = {
    main: {
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)",
      fontFamily: "'Segoe UI', sans-serif",
      color: "#fff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
    },
    card: {
      background: "rgba(255,255,255,0.04)",
      borderRadius: 20,
      padding: 40,
      border: "1px solid rgba(255,255,255,0.08)",
      width: "100%",
      maxWidth: 420,
    },
    input: {
      width: "100%",
      background: "rgba(255,255,255,0.06)",
      border: "1px solid rgba(255,255,255,0.12)",
      borderRadius: 12,
      padding: "14px 16px",
      color: "#fff",
      fontSize: 14,
      outline: "none",
      boxSizing: "border-box" as const,
      marginBottom: 16,
    },
    label: {
      fontSize: 12,
      color: "#a78bfa",
      fontWeight: 600,
      letterSpacing: "1px",
      textTransform: "uppercase" as const,
      display: "block",
      marginBottom: 8,
    },
    btn: {
      width: "100%",
      background: "linear-gradient(135deg, #667eea, #764ba2)",
      border: "none",
      borderRadius: 14,
      padding: 16,
      color: "#fff",
      fontWeight: 800,
      fontSize: 15,
      cursor: "pointer",
      marginTop: 10,
    },
    header: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      marginBottom: 32,
    },
    logo: {
      width: 36,
      height: 36,
      borderRadius: 10,
      background: "linear-gradient(135deg, #667eea, #764ba2)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 18,
    },
    link: {
      color: "#a78bfa",
      textDecoration: "none",
    },
  };

  const handleLogin = () => {
    setError("");

    if (!form.login || !form.password) {
      setError("Please enter username/email and password");
      return;
    }

    const users: User[] = JSON.parse(localStorage.getItem("users") || "[]");
    const user = users.find(u =>
      (u.username === form.login || u.email === form.login)
    );

    if (!user) {
      setError("Invalid credentials");
      return;
    }

    // Verify password (handles both hashed and legacy plaintext)
    if (!verifyPassword(form.password, user.password)) {
      setError("Invalid credentials");
      return;
    }

    // Create token and save
    const token = createToken({
      username: user.username,
      email: user.email,
      walletAddress: user.walletAddress
    });
    localStorage.setItem("authToken", token);
    localStorage.setItem("currentUser", JSON.stringify(user));

    // Redirect to app
    router.push("/app");
  };

  return (
    <main style={styles.main}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logo}>◈</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 20 }}>Tessera</div>
            <div style={{ fontSize: 11, color: "#a78bfa", letterSpacing: 2 }}>SIGN IN</div>
          </div>
        </div>

        <div>
          <span style={styles.label}>Username or Email</span>
          <input
            style={styles.input}
            placeholder="Enter username or email"
            value={form.login}
            onChange={e => setForm({ ...form, login: e.target.value })}
          />
        </div>

        <div>
          <span style={styles.label}>Password</span>
          <input
            style={styles.input}
            type="password"
            placeholder="Enter password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
          />
        </div>

        {error && (
          <p style={{ color: "#f87171", fontSize: 14, marginBottom: 16 }}>{error}</p>
        )}

        <button style={styles.btn} onClick={handleLogin}>
          Sign In
        </button>

        <p style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "#9ca3af" }}>
          Don't have an account?{" "}
          <Link href="/" style={styles.link}>Create account</Link>
        </p>
      </div>
    </main>
  );
}