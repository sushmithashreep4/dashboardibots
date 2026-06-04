import { useEffect, useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line, Area, AreaChart,
} from "recharts";
import {
  Users, TrendingUp, UserCheck, UserX, Trophy,
  GraduationCap, Cpu, MonitorPlay, CalendarCheck, Award,
  PhoneCall, RefreshCw, Star,
} from "lucide-react";

const BASE = "http://localhost:5000/api";
const COLORS_PIE  = ["#2563eb","#f59e0b","#10b981","#ef4444","#8b5cf6","#06b6d4"];
const COLORS_BAR  = ["#6366f1","#f59e0b","#10b981","#ef4444","#8b5cf6","#06b6d4","#ec4899"];
const PR_STAFF  = ["Srinithi","Sharmila","Angel","Shakunthala"];
const TRAINERS  = ["Angel","Pothiraj","Sedhupathi","Yaswanth","Jayakumar","Hariprasad","Dhanush"];
const MONTHS    = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function getMonth(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return isNaN(d) ? null : MONTHS[d.getMonth()] + " " + d.getFullYear().toString().slice(2);
}

export default function DashboardHome() {
  const [rows,    setRows]    = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`${BASE}/centre`).then(r => r.json()).catch(() => []),
      fetch(`${BASE}/campus`).then(r => r.json()).catch(() => []),
    ]).then(([centre, campus]) => {
      setRows([
        ...centre.map(x => ({ ...x, _section: "Centre" })),
        ...campus.map(x => ({ ...x, _section: "Campus" })),
      ]);
      setLoading(false);
    });
  }, []);

  // ── KPIs ──────────────────────────────────────────────────────────────────
  const total      = rows.length;
  const enrolled   = rows.filter(r => r.convStatus === "Enrolled").length;
  const dropped    = rows.filter(r => r.convStatus === "Dropped").length;
  const notCalled  = rows.filter(r => !r.callStatus || r.callStatus === "Not Called").length;
  const interested = rows.filter(r => r.convStatus === "Interested").length;
  const convRate   = total ? ((enrolled / total) * 100).toFixed(1) : "0.0";

  // ── Source pie ────────────────────────────────────────────────────────────
  const sourceMap = {};
  rows.forEach(r => {
    const s = r.source || "Unknown";
    sourceMap[s] = (sourceMap[s] || 0) + 1;
  });
  const sourceData = Object.entries(sourceMap).map(([name, value]) => ({ name, value }));

  // ── Funnel bar ────────────────────────────────────────────────────────────
  const funnelData = [
    { name: "Open",      value: rows.filter(r => r.convStatus === "Not Contacted" || r.convStatus === "Interested").length },
    { name: "Enrolled",  value: enrolled },
    { name: "Dropped",   value: dropped },
  ];

  // ── Monthly employee-wise leads ───────────────────────────────────────────
  const empMonthMap = {};
  rows.forEach(r => {
    const m = getMonth(r.createdAt);
    const a = r.assigned || "Unassigned";
    if (!m) return;
    if (!empMonthMap[m]) empMonthMap[m] = {};
    empMonthMap[m][a] = (empMonthMap[m][a] || 0) + 1;
  });
  const empMonths = Object.keys(empMonthMap).slice(-4);
  const empData   = empMonths.map(m => ({ month: m, ...empMonthMap[m] }));

  // ── Revenue trend (enrolled rows, group by day using createdAt) ───────────
  const revMap = {};
  rows.filter(r => r.convStatus === "Enrolled").forEach(r => {
    if (!r.createdAt) return;
    const d = new Date(r.createdAt);
    if (isNaN(d)) return;
    const key = d.getDate() + " " + MONTHS[d.getMonth()];
    revMap[key] = (revMap[key] || 0) + 1;
  });
  const revData = Object.entries(revMap)
    .sort((a, b) => new Date("2026 " + a[0]) - new Date("2026 " + b[0]))
    .slice(-20)
    .map(([date, count]) => ({ date, value: count }));

  // ── PR leaderboard ────────────────────────────────────────────────────────
  const prBoard = PR_STAFF.map(name => ({
    name,
    total:    rows.filter(r => r.assigned === name).length,
    enrolled: rows.filter(r => r.assigned === name && r.convStatus === "Enrolled").length,
    dropped:  rows.filter(r => r.assigned === name && r.convStatus === "Dropped").length,
  })).sort((a, b) => b.enrolled - a.enrolled);

  // ── Trainer leaderboard ───────────────────────────────────────────────────
  const trBoard = TRAINERS.map(name => ({
    name,
    total:    rows.filter(r => r.trainer === name).length,
    enrolled: rows.filter(r => r.trainer === name && r.convStatus === "Enrolled").length,
  })).sort((a, b) => b.total - a.total);

  // ── Call status dist ──────────────────────────────────────────────────────
  const callMap = {};
  rows.forEach(r => { const s = r.callStatus || "Not Called"; callMap[s] = (callMap[s] || 0) + 1; });
  const callData = Object.entries(callMap).map(([name, value]) => ({ name, value }));

  // ── Section breakdown (placeholder counts) ────────────────────────────────
  const sectionCards = [
    { label: "Lab Setup",         icon: Cpu,          color: "#7c3aed", bg: "#ede9fe", value: "—" },
    { label: "Webinar",           icon: MonitorPlay,  color: "#0891b2", bg: "#cffafe", value: "—" },
    { label: "Book Demo",         icon: CalendarCheck,color: "#059669", bg: "#d1fae5", value: "—" },
    { label: "Hackathon Support", icon: Trophy,       color: "#d97706", bg: "#fef3c7", value: "—" },
    { label: "Certificate",       icon: Award,        color: "#dc2626", bg: "#fee2e2", value: "—" },
  ];

  const kpis = [
    { label: "Total Enquiries",   value: total,        icon: Users,      color: "#2563eb", bg: "#dbeafe" },
    { label: "Enrolled",          value: enrolled,     icon: UserCheck,  color: "#059669", bg: "#d1fae5" },
    { label: "Conversion Rate",   value: convRate+"%", icon: TrendingUp, color: "#7c3aed", bg: "#ede9fe" },
    { label: "Interested",        value: interested,   icon: Star,       color: "#d97706", bg: "#fef3c7" },
    { label: "Dropped",           value: dropped,      icon: UserX,      color: "#dc2626", bg: "#fee2e2" },
    { label: "Not Called",        value: notCalled,    icon: PhoneCall,  color: "#0891b2", bg: "#cffafe" },
  ];

  if (loading) {
    return (
      <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"60vh", flexDirection:"column", gap:16 }}>
        <RefreshCw size={32} color="#2563eb" style={{ animation:"spin 1s linear infinite" }} />
        <span style={{ fontFamily:"'Nunito',sans-serif", color:"#64748b", fontWeight:600 }}>Loading dashboard…</span>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  return (
    <div style={{ padding:"24px 28px", background:"#f8fafc", minHeight:"100vh", fontFamily:"'Nunito','Segoe UI',sans-serif" }}>

      {/* ── Header ── */}
      <div style={{ marginBottom:24 }}>
        <h1 style={{ margin:0, fontSize:22, fontWeight:800, color:"#0f172a" }}>Analytics Dashboard</h1>
        <p style={{ margin:"4px 0 0", fontSize:13, color:"#64748b" }}>
          Live data from Centre + Campus training. Other sections coming soon.
        </p>
      </div>

      {/* ── KPI cards ── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))", gap:14, marginBottom:24 }}>
        {kpis.map(k => (
          <div key={k.label} style={{
            background:"#fff", borderRadius:14, padding:"16px 18px",
            boxShadow:"0 1px 4px rgba(0,0,0,.06)", borderTop:`3px solid ${k.color}`,
          }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
              <span style={{ fontSize:11, fontWeight:700, color:"#64748b", textTransform:"uppercase", letterSpacing:".4px" }}>{k.label}</span>
              <div style={{ background:k.bg, borderRadius:8, padding:6 }}>
                <k.icon size={14} color={k.color} />
              </div>
            </div>
            <div style={{ fontSize:28, fontWeight:900, color:k.color }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* ── Section placeholders ── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))", gap:12, marginBottom:24 }}>
        {sectionCards.map(s => (
          <div key={s.label} style={{
            background:"#fff", borderRadius:12, padding:"14px 16px",
            boxShadow:"0 1px 4px rgba(0,0,0,.05)",
            display:"flex", alignItems:"center", gap:10,
            border:"1px solid #e2e8f0",
          }}>
            <div style={{ background:s.bg, borderRadius:8, padding:8 }}>
              <s.icon size={16} color={s.color} />
            </div>
            <div>
              <div style={{ fontSize:10, fontWeight:700, color:"#94a3b8", textTransform:"uppercase" }}>{s.label}</div>
              <div style={{ fontSize:20, fontWeight:800, color:s.color }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Row 1: Pie + Funnel ── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18, marginBottom:18 }}>
        <div style={{ background:"#fff", borderRadius:14, padding:"20px 22px", boxShadow:"0 1px 4px rgba(0,0,0,.06)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
            <div style={{ background:"#dbeafe", borderRadius:8, padding:6 }}><TrendingUp size={14} color="#2563eb" /></div>
            <span style={{ fontWeight:800, fontSize:14, color:"#0f172a" }}>Leads by Source</span>
          </div>
          {sourceData.length === 0 ? (
            <div style={{ textAlign:"center", color:"#cbd5e1", fontSize:13, padding:"40px 0" }}>No source data</div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={sourceData} cx="45%" cy="50%" outerRadius={85} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                  {sourceData.map((_, i) => <Cell key={i} fill={COLORS_PIE[i % COLORS_PIE.length]} />)}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize:11 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        <div style={{ background:"#fff", borderRadius:14, padding:"20px 22px", boxShadow:"0 1px 4px rgba(0,0,0,.06)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
            <div style={{ background:"#d1fae5", borderRadius:8, padding:6 }}><UserCheck size={14} color="#059669" /></div>
            <span style={{ fontWeight:800, fontSize:14, color:"#0f172a" }}>Enquiry Status Funnel</span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={funnelData} layout="vertical" margin={{ left:10, right:20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={{ fontSize:11 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize:12, fontWeight:700 }} width={72} />
              <Tooltip />
              <Bar dataKey="value" radius={[0,6,6,0]}>
                {funnelData.map((_, i) => <Cell key={i} fill={["#f59e0b","#10b981","#ef4444"][i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Row 2: Monthly employee leads ── */}
      <div style={{ background:"#fff", borderRadius:14, padding:"20px 22px", boxShadow:"0 1px 4px rgba(0,0,0,.06)", marginBottom:18 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
          <div style={{ background:"#ede9fe", borderRadius:8, padding:6 }}><Users size={14} color="#7c3aed" /></div>
          <span style={{ fontWeight:800, fontSize:14, color:"#0f172a" }}>Monthly PR Staff — Lead Comparison</span>
        </div>
        {empData.length === 0 ? (
          <div style={{ textAlign:"center", color:"#cbd5e1", fontSize:13, padding:"40px 0" }}>No data yet</div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={empData} margin={{ bottom:5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize:11 }} />
              <YAxis tick={{ fontSize:11 }} allowDecimals={false} />
              <Tooltip />
              <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize:11 }} />
              {PR_STAFF.map((name, i) => (
                <Bar key={name} dataKey={name} fill={COLORS_BAR[i % COLORS_BAR.length]} radius={[3,3,0,0]} maxBarSize={32} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── Row 3: Enrollment trend ── */}
      <div style={{ background:"#fff", borderRadius:14, padding:"20px 22px", boxShadow:"0 1px 4px rgba(0,0,0,.06)", marginBottom:18 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
          <div style={{ background:"#d1fae5", borderRadius:8, padding:6 }}><TrendingUp size={14} color="#059669" /></div>
          <span style={{ fontWeight:800, fontSize:14, color:"#0f172a" }}>Enrollment Trend (by Date)</span>
        </div>
        {revData.length === 0 ? (
          <div style={{ textAlign:"center", color:"#cbd5e1", fontSize:13, padding:"40px 0" }}>No enrollment data</div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revData}>
              <defs>
                <linearGradient id="enrGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10b981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize:10 }} />
              <YAxis tick={{ fontSize:11 }} allowDecimals={false} />
              <Tooltip />
              <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2.5} fill="url(#enrGrad)" dot={{ r:3, fill:"#10b981" }} name="Enrollments" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── Row 4: Call status dist ── */}
      <div style={{ background:"#fff", borderRadius:14, padding:"20px 22px", boxShadow:"0 1px 4px rgba(0,0,0,.06)", marginBottom:18 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
          <div style={{ background:"#cffafe", borderRadius:8, padding:6 }}><PhoneCall size={14} color="#0891b2" /></div>
          <span style={{ fontWeight:800, fontSize:14, color:"#0f172a" }}>Call Status Distribution</span>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={callData} margin={{ bottom:5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize:10 }} />
            <YAxis tick={{ fontSize:11 }} allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="value" radius={[4,4,0,0]} maxBarSize={44}>
              {callData.map((_, i) => <Cell key={i} fill={COLORS_BAR[i % COLORS_BAR.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ── Row 5: Leaderboards ── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18, marginBottom:18 }}>

        {/* PR Staff */}
        <div style={{ background:"#fff", borderRadius:14, padding:"20px 22px", boxShadow:"0 1px 4px rgba(0,0,0,.06)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
            <div style={{ background:"#fef3c7", borderRadius:8, padding:6 }}><Trophy size={14} color="#d97706" /></div>
            <span style={{ fontWeight:800, fontSize:14, color:"#0f172a" }}>PR Staff Leaderboard</span>
          </div>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr style={{ background:"#f8fafc" }}>
                {["#","Name","Total","Enrolled","Dropped"].map(h => (
                  <th key={h} style={{ padding:"7px 10px", textAlign: h==="#"||h==="Total"||h==="Enrolled"||h==="Dropped" ? "center" : "left",
                    fontSize:10, fontWeight:800, color:"#94a3b8", textTransform:"uppercase", letterSpacing:".4px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {prBoard.map((p, i) => (
                <tr key={p.name} style={{ borderTop:"1px solid #f1f5f9" }}>
                  <td style={{ padding:"9px 10px", textAlign:"center" }}>
                    <span style={{ fontWeight:800, color: i===0?"#f59e0b":i===1?"#94a3b8":i===2?"#b45309":"#cbd5e1", fontSize:13 }}>
                      {i===0?"🥇":i===1?"🥈":i===2?"🥉":i+1}
                    </span>
                  </td>
                  <td style={{ padding:"9px 10px", fontWeight:700, color:"#0f172a", fontSize:13 }}>{p.name}</td>
                  {/* ✅ FIXED: was "cent\ner" (broken across two lines) */}
                  <td style={{ padding:"9px 10px", textAlign:"center", fontSize:13, color:"#475569", fontWeight:600 }}>{p.total}</td>
                  <td style={{ padding:"9px 10px", textAlign:"center" }}>
                    <span style={{ background:"#d1fae5", color:"#059669", borderRadius:20, padding:"2px 10px", fontSize:11, fontWeight:700 }}>{p.enrolled}</span>
                  </td>
                  <td style={{ padding:"9px 10px", textAlign:"center" }}>
                    <span style={{ background:"#fee2e2", color:"#dc2626", borderRadius:20, padding:"2px 10px", fontSize:11, fontWeight:700 }}>{p.dropped}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Trainer */}
        <div style={{ background:"#fff", borderRadius:14, padding:"20px 22px", boxShadow:"0 1px 4px rgba(0,0,0,.06)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
            <div style={{ background:"#dbeafe", borderRadius:8, padding:6 }}><GraduationCap size={14} color="#2563eb" /></div>
            <span style={{ fontWeight:800, fontSize:14, color:"#0f172a" }}>Trainer Leaderboard</span>
          </div>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr style={{ background:"#f8fafc" }}>
                {["#","Trainer","Total Assigned","Enrolled"].map(h => (
                  <th key={h} style={{ padding:"7px 10px", textAlign: h==="#"||h==="Total Assigned"||h==="Enrolled" ? "center" : "left",
                    fontSize:10, fontWeight:800, color:"#94a3b8", textTransform:"uppercase", letterSpacing:".4px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {trBoard.map((t, i) => (
                <tr key={t.name} style={{ borderTop:"1px solid #f1f5f9" }}>
                  <td style={{ padding:"9px 10px", textAlign:"center" }}>
                    <span style={{ fontWeight:800, color: i===0?"#f59e0b":i===1?"#94a3b8":i===2?"#b45309":"#cbd5e1", fontSize:13 }}>
                      {i===0?"🥇":i===1?"🥈":i===2?"🥉":i+1}
                    </span>
                  </td>
                  <td style={{ padding:"9px 10px", fontWeight:700, color:"#0f172a", fontSize:13 }}>{t.name}</td>
                  <td style={{ padding:"9px 10px", textAlign:"center", fontSize:13, color:"#475569", fontWeight:600 }}>{t.total}</td>
                  <td style={{ padding:"9px 10px", textAlign:"center" }}>
                    <span style={{ background:"#d1fae5", color:"#059669", borderRadius:20, padding:"2px 10px", fontSize:11, fontWeight:700 }}>{t.enrolled}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Centre vs Campus split ── */}
      <div style={{ background:"#fff", borderRadius:14, padding:"20px 22px", boxShadow:"0 1px 4px rgba(0,0,0,.06)", marginBottom:8 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
          <div style={{ background:"#ede9fe", borderRadius:8, padding:6 }}><GraduationCap size={14} color="#7c3aed" /></div>
          <span style={{ fontWeight:800, fontSize:14, color:"#0f172a" }}>Centre vs Campus Breakdown</span>
        </div>
        <div style={{ display:"flex", gap:32, flexWrap:"wrap" }}>
          {["Centre","Campus"].map((sec, si) => {
            const secRows = rows.filter(r => r._section === sec);
            const secEnr  = secRows.filter(r => r.convStatus === "Enrolled").length;
            const secDrp  = secRows.filter(r => r.convStatus === "Dropped").length;
            const pct     = secRows.length ? ((secEnr / secRows.length) * 100).toFixed(0) : 0;
            const col     = si === 0 ? "#2563eb" : "#7c3aed";
            return (
              <div key={sec} style={{ flex:1, minWidth:200, background:"#f8fafc", borderRadius:12, padding:"16px 20px", border:`2px solid ${col}22` }}>
                <div style={{ fontWeight:800, fontSize:15, color:col, marginBottom:12 }}>{sec} Training</div>
                {[["Total", secRows.length, "#475569"],["Enrolled", secEnr, "#059669"],["Dropped", secDrp, "#dc2626"],["Conversion", pct+"%", col]].map(([lbl, val, c]) => (
                  <div key={lbl} style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                    <span style={{ fontSize:12, color:"#64748b", fontWeight:600 }}>{lbl}</span>
                    <span style={{ fontSize:13, color:c, fontWeight:800 }}>{val}</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}