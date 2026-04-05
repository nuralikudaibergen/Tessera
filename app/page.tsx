"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { hashPassword, createToken } from "./lib/auth";

interface User {
  username: string;
  password: string;
  email: string;
  walletAddress?: string;
}

export default function Register() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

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

  const handleRegister = () => {
    setError("");

    if (!form.username || !form.email || !form.password || !form.confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    // Get existing users
    const users: User[] = JSON.parse(localStorage.getItem("users") || "[]");

    // Check if username or email already exists
    if (users.find(u => u.username === form.username)) {
      setError("Username already exists");
      return;
    }

    if (users.find(u => u.email === form.email)) {
      setError("Email already exists");
      return;
    }

    // Hash password before saving
    const hashedPassword = hashPassword(form.password);

    // Save new user with hashed password
    const newUser: User = {
      username: form.username,
      email: form.email,
      password: hashedPassword,
    };

    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    // Create token and auto-login
    const token = createToken({ username: newUser.username, email: newUser.email });
    localStorage.setItem("authToken", token);
    localStorage.setItem("currentUser", JSON.stringify(newUser));

    setSuccess(true);

    // Redirect to app after 1.5 seconds
    setTimeout(() => {
      router.push("/app");
    }, 1500);
  };

  return (
    <main style={styles.main}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logo}>◈</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 20 }}>Tessera</div>
            <div style={{ fontSize: 11, color: "#a78bfa", letterSpacing: 2 }}>CREATE ACCOUNT</div>
          </div>
        </div>

        {success ? (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>✓</div>
            <h2 style={{ fontWeight: 800, marginBottom: 12 }}>Account Created!</h2>
            <p style={{ color: "#a78bfa" }}>Welcome to Tessera...</p>
          </div>
        ) : (
          <>
            <div>
              <span style={styles.label}>Username</span>
              <input
                style={styles.input}
                placeholder="Choose a username"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
              />
            </div>

            <div>
              <span style={styles.label}>Email</span>
              <input
                style={styles.input}
                type="email"
                placeholder="your@email.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div>
              <span style={styles.label}>Password</span>
              <input
                style={styles.input}
                type="password"
                placeholder="At least 6 characters"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <div>
              <span style={styles.label}>Confirm Password</span>
              <input
                style={styles.input}
                type="password"
                placeholder="Repeat your password"
                value={form.confirmPassword}
                onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
              />
            </div>

            {error && (
              <p style={{ color: "#f87171", fontSize: 14, marginBottom: 16 }}>{error}</p>
            )}

            <button style={styles.btn} onClick={handleRegister}>
              Create Account
            </button>

            <p style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "#9ca3af" }}>
              Already have an account?{" "}
              <Link href="/login" style={styles.link}>Sign in</Link>
            </p>

            {/* Информация для пользователя */}
            <div style={{ marginTop: 32, padding: 20, background: "rgba(102,126,234,0.1)", borderRadius: 12, border: "1px solid rgba(102,126,234,0.3)" }}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: "#a78bfa" }}>ℹ️ Что нужно для работы</div>
              <div style={{ fontSize: 12, color: "#9ca3af", lineHeight: 1.6 }}>
                <div style={{ marginBottom: 8 }}>1. <strong>Кошелёк Phantom</strong> — <a href="https://phantom.com" target="_blank" style={{ color: "#667eea" }}>скачать</a></div>
                <div style={{ marginBottom: 8 }}>2. <strong>Переключиться на Devnet</strong> в настройках Phantom</div>
                <div style={{ marginBottom: 8 }}>3. <strong>Получить тестовый SOL</strong> — <a href="https://faucet.solana.com" target="_blank" style={{ color: "#667eea" }}>faucet.solana.com</a></div>
                <div>4. После входа <strong>подключить кошелёк</strong> и нажать "Link This Wallet"</div>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}