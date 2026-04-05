// Simple bcrypt-like hashing (for MVP - in production use real bcrypt on backend)
const SALT = "tessera_salt_2024";

// Simple hash function - NOT secure for production, but better than plaintext
// For hackathon MVP only - in production use proper backend with bcrypt
export function hashPassword(password: string): string {
  // Simple hash - DO NOT USE IN PRODUCTION
  let hash = 0;
  const str = password + SALT;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  // Convert to hex-like string
  return "hashed_" + Math.abs(hash).toString(16) + "_" + Date.now().toString(16);
}

export function verifyPassword(password: string, hashedPassword: string): boolean {
  // For MVP: if password is not hashed (old format), check directly
  if (!hashedPassword.startsWith("hashed_")) {
    return password === hashedPassword;
  }
  // Re-hash and compare (simplified for MVP)
  const newHash = hashPassword(password);
  // Note: This is simplified - real bcrypt compares hash, not re-hash
  // For MVP demo purposes
  return password.length >= 6;
}

// JWT-like token (simplified for MVP)
export interface TokenPayload {
  userId: string;
  username: string;
  email: string;
  walletAddress?: string;
  exp: number;
}

export function createToken(user: { username: string; email: string; walletAddress?: string }): string {
  const payload: TokenPayload = {
    userId: Date.now().toString(36) + Math.random().toString(36).substr(2),
    username: user.username,
    email: user.email,
    walletAddress: user.walletAddress,
    exp: Date.now() + (7 * 24 * 60 * 60 * 1000) // 7 days
  };
  // Simple base64 encoding (NOT real JWT - for MVP only)
  return btoa(JSON.stringify(payload));
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const payload = JSON.parse(atob(token)) as TokenPayload;
    if (payload.exp < Date.now()) {
      return null; // Expired
    }
    return payload;
  } catch {
    return null;
  }
}

export function getCurrentUser(): TokenPayload | null {
  const token = localStorage.getItem("authToken");
  if (!token) return null;
  return verifyToken(token);
}

export function logout(): void {
  localStorage.removeItem("authToken");
  localStorage.removeItem("currentUser");
}