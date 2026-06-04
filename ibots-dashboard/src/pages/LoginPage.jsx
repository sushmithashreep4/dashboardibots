import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, ArrowRight, Lock, Users, ShieldCheck } from "lucide-react";

const API = "http://localhost:5000";

export default function LoginPage() {
  const [loginType, setLoginType] = useState("admin");
  const [identifier, setId]       = useState("");
  const [password, setPassword]   = useState("");
  const [showPass, setShowPass]   = useState(false);
  const [focused, setFocused]     = useState(null);
  const [error, setError]         = useState("");
  const [loading, setLoading]     = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError("");
    if (!identifier || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    try {
      const res  = await fetch(API + "/api/auth/login", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Invalid credentials.");
        return;
      }
      localStorage.setItem("ibots_token", data.token);
      localStorage.setItem("ibots_staff", JSON.stringify(data.user));
      if (data.user.role === "both" || data.user.role === "admin") {
        navigate("/dashboard");
      } else {
        navigate("/staff-dashboard");
      }
    } catch {
      setError("Cannot reach server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  const switchTab = (type) => {
    setLoginType(type);
    setId("");
    setPassword("");
    setError("");
  };

  return (
    <div style={styles.root}>
      <div style={styles.card}>

        <div style={styles.logoWrap}>
          <img src="/logo.png" alt="iBots" style={styles.logoImg} />
          <span style={styles.logoText}>iBots</span>
        </div>

        <h2 style={styles.title}>Welcome back</h2>
        <p style={styles.sub}>Sign in to your iBots account</p>

        <div style={styles.toggle}>
          <button
            onClick={() => switchTab("admin")}
            style={{ ...styles.toggleBtn, ...(loginType === "admin" ? styles.activeTab : {}) }}
          >
            <ShieldCheck size={14} /> Admin
          </button>
          <button
            onClick={() => switchTab("staff")}
            style={{ ...styles.toggleBtn, ...(loginType === "staff" ? styles.activeTab : {}) }}
          >
            <Users size={14} /> Staff
          </button>
        </div>

        {loginType === "staff" && (
          <div style={styles.hint}>
            Enter your <strong>name</strong> (e.g. Srinithi) or email · Password: <strong>YourName@123</strong>
          </div>
        )}

        <div style={styles.form}>

          <div>
            <label style={styles.label}>
              {loginType === "admin" ? "Email address" : "Name or Email"}
            </label>
            <div style={{ ...styles.inputBox, ...(focused === "id" ? styles.inputFocused : {}) }}>
              <Mail size={16} style={styles.icon} />
              <input
                type="text"
                placeholder={loginType === "admin" ? "you@company.com" : "e.g. Srinithi"}
                value={identifier}
                onChange={(e) => setId(e.target.value)}
                onFocus={() => setFocused("id")}
                onBlur={() => setFocused(null)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                style={styles.input}
              />
            </div>
          </div>

          <div>
            <div style={styles.labelRow}>
              <label style={styles.label}>Password</label>
              <span style={styles.forgot}>Forgot password?</span>
            </div>
            <div style={{ ...styles.inputBox, ...(focused === "pw" ? styles.inputFocused : {}) }}>
              <Lock size={16} style={styles.icon} />
              <input
                type={showPass ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocused("pw")}
                onBlur={() => setFocused(null)}
                onKeyDown={handleKeyDown}
                autoComplete="new-password"
                style={styles.input}
              />
              <button type="button" onClick={() => setShowPass(!showPass)} style={styles.eye}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && <p style={styles.error}>{error}</p>}

          <button
            style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? "Signing in..." : <><span>Sign In</span><ArrowRight size={16} /></>}
          </button>

        </div>

        <p style={styles.bottom}>
          Don&apos;t have an account?{" "}
          <span style={styles.link}>Request access</span>
        </p>

      </div>
    </div>
  );
}

const styles = {
  root:         { height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#ffffff" },
  card:         { width: 420, padding: 40, borderRadius: 20, background: "#ffffff", border: "1px solid rgba(11,29,61,0.15)", boxShadow: "0 20px 40px rgba(11,29,61,0.08)" },
  logoWrap:     { display: "flex", alignItems: "center", gap: 10, marginBottom: 20 },
  logoImg:      { width: 40, height: 40, objectFit: "contain" },
  logoText:     { fontSize: 22, fontWeight: 700 },
  title:        { fontSize: 28, fontWeight: 800, marginBottom: 6 },
  sub:          { color: "#6b7280", marginBottom: 20 },
  toggle:       { display: "flex", border: "1px solid #d0d9e6", borderRadius: 12, marginBottom: 14, overflow: "hidden" },
  toggleBtn:    { flex: 1, padding: 10, border: "none", background: "transparent", display: "flex", gap: 6, justifyContent: "center", cursor: "pointer", fontSize: 14, fontWeight: 500, alignItems: "center" },
  activeTab:    { background: "#f4f7fc", color: "#2f6fff", fontWeight: 700 },
  hint:         { background: "#f0f5ff", border: "1px solid #c7d9ff", borderRadius: 10, padding: "8px 12px", fontSize: 12, color: "#2f6fff", marginBottom: 14 },
  form:         { display: "flex", flexDirection: "column", gap: 14 },
  label:        { fontSize: 13, fontWeight: 500 },
  labelRow:     { display: "flex", justifyContent: "space-between", marginBottom: 6 },
  forgot:       { color: "#2f6fff", fontSize: 13, cursor: "pointer" },
  inputBox:     { display: "flex", alignItems: "center", background: "#fff", border: "1.5px solid #d0d9e6", borderRadius: 12, padding: "12px 14px", gap: 10 },
  inputFocused: { border: "1.5px solid #2f6fff", boxShadow: "0 0 0 3px rgba(47,111,255,0.12)" },
  icon:         { color: "#94a3b8", flexShrink: 0 },
  input:        { border: "none", outline: "none", flex: 1, fontSize: 14, background: "transparent" },
  eye:          { border: "none", background: "transparent", cursor: "pointer", color: "#94a3b8" },
  error:        { color: "#dc2626", fontSize: 13, background: "#fff5f5", border: "1px solid #fecaca", borderRadius: 8, padding: "8px 12px", margin: 0 },
  btn:          { marginTop: 6, padding: 14, borderRadius: 12, border: "none", background: "linear-gradient(135deg, #2f6fff, #163470)", color: "#fff", fontWeight: 600, display: "flex", justifyContent: "center", gap: 6, cursor: "pointer", fontSize: 15, alignItems: "center" },
  bottom:       { marginTop: 20, fontSize: 13, textAlign: "center", color: "#6b7280" },
  link:         { color: "#2f6fff", fontWeight: 600, cursor: "pointer" },
};
