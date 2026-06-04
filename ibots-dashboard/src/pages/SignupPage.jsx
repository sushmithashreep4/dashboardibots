import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, CheckCircle } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function SignupPage() {
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [showPass, setShowPass] = useState(false);
  const [focused, setFocused]   = useState(null);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    if (!name.trim() || !email.trim() || !password || !confirm) return "All fields are required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email address.";
    if (password.length < 6) return "Password must be at least 6 characters.";
    if (password !== confirm) return "Passwords do not match.";
    return null;
  };

  const handleSignup = async () => {
    setError("");
    const err = validate();
    if (err) { setError(err); return; }

    setLoading(true);
    try {
      const res  = await fetch(`${API}/api/auth/signup`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || "Signup failed."); return; }

      localStorage.setItem("ibots_token", data.token);
      localStorage.setItem("ibots_staff", JSON.stringify(data.user));
      navigate("/staff-dashboard");
    } catch {
      setError("Cannot reach server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => { if (e.key === "Enter") handleSignup(); };

  return (
    <div style={styles.root}>
      <div style={styles.card}>
        <div style={styles.logoWrap}>
          <img src="/logo.png" alt="iBots" style={styles.logoImg} />
          <span style={styles.logoText}>iBots</span>
        </div>

        <h2 style={styles.title}>Create your account</h2>
        <p style={styles.sub}>Join the iBots staff portal</p>

        <div style={styles.form}>

          {/* Name */}
          <div>
            <label style={styles.label}>Full name</label>
            <div style={{ ...styles.inputBox, ...(focused === "name" ? styles.inputFocused : {}) }}>
              <User size={16} style={styles.icon} />
              <input
                type="text"
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onFocus={() => setFocused("name")}
                onBlur={() => setFocused(null)}
                onKeyDown={handleKeyDown}
                style={styles.input}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label style={styles.label}>Email address</label>
            <div style={{ ...styles.inputBox, ...(focused === "email" ? styles.inputFocused : {}) }}>
              <Mail size={16} style={styles.icon} />
              <input
                type="email"
                placeholder="you@ibots.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocused("email")}
                onBlur={() => setFocused(null)}
                onKeyDown={handleKeyDown}
                autoComplete="email"
                style={styles.input}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label style={styles.label}>Password</label>
            <div style={{ ...styles.inputBox, ...(focused === "pw" ? styles.inputFocused : {}) }}>
              <Lock size={16} style={styles.icon} />
              <input
                type={showPass ? "text" : "password"}
                placeholder="Min. 6 characters"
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

          {/* Confirm */}
          <div>
            <label style={styles.label}>Confirm password</label>
            <div style={{ ...styles.inputBox, ...(focused === "confirm" ? styles.inputFocused : {}), ...(confirm && confirm !== password ? styles.inputError : {}) }}>
              <Lock size={16} style={styles.icon} />
              <input
                type={showPass ? "text" : "password"}
                placeholder="Re-enter password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                onFocus={() => setFocused("confirm")}
                onBlur={() => setFocused(null)}
                onKeyDown={handleKeyDown}
                autoComplete="new-password"
                style={styles.input}
              />
              {confirm && confirm === password && <CheckCircle size={16} color="#16a34a" />}
            </div>
          </div>

          {error && <p style={styles.error}>{error}</p>}

          <button
            style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}
            onClick={handleSignup}
            disabled={loading}
          >
            {loading ? "Creating account…" : <> Create Account <ArrowRight size={16} /> </>}
          </button>
        </div>

        <p style={styles.bottom}>
          Already have an account?{" "}
          <Link to="/login" style={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  root:         { minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"#ffffff", padding:"24px 0" },
  card:         { width:420, padding:40, borderRadius:20, background:"#ffffff", border:"1px solid rgba(11,29,61,0.15)", boxShadow:"0 20px 40px rgba(11,29,61,0.08)" },
  logoWrap:     { display:"flex", alignItems:"center", gap:10, marginBottom:20 },
  logoImg:      { width:40, height:40, objectFit:"contain" },
  logoText:     { fontSize:22, fontWeight:700 },
  title:        { fontSize:28, fontWeight:800, marginBottom:6 },
  sub:          { color:"#6b7280", marginBottom:24 },
  form:         { display:"flex", flexDirection:"column", gap:16 },
  label:        { display:"block", fontSize:13, fontWeight:500, marginBottom:6 },
  inputBox:     { display:"flex", alignItems:"center", background:"#fff", border:"1.5px solid #d0d9e6", borderRadius:12, padding:"12px 14px", gap:10 },
  inputFocused: { border:"1.5px solid #2f6fff", boxShadow:"0 0 0 3px rgba(47,111,255,0.12)" },
  inputError:   { border:"1.5px solid #f87171" },
  icon:         { color:"#94a3b8", flexShrink:0 },
  input:        { border:"none", outline:"none", flex:1, fontSize:14, background:"transparent" },
  eye:          { border:"none", background:"transparent", cursor:"pointer", color:"#94a3b8" },
  error:        { color:"#dc2626", fontSize:13, background:"#fff5f5", border:"1px solid #fecaca", borderRadius:8, padding:"8px 12px", margin:0 },
  btn:          { marginTop:4, padding:14, borderRadius:12, border:"none", background:"linear-gradient(135deg,#2f6fff,#163470)", color:"#fff", fontWeight:600, display:"flex", justifyContent:"center", gap:6, cursor:"pointer", fontSize:15, alignItems:"center" },
  bottom:       { marginTop:20, fontSize:13, textAlign:"center", color:"#6b7280" },
  link:         { color:"#2f6fff", fontWeight:600, textDecoration:"none" },
};