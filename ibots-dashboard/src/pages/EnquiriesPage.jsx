import { useState, useEffect } from "react";
import {
  Eye, Pencil, Trash2, X, Search, ChevronLeft, ChevronRight,
  ChevronDown, ArrowUpDown, Bot, User, GraduationCap, PhoneCall,
  TrendingUp, Clock, History, RefreshCw, Filter,
} from "lucide-react";

const BASE = "http://localhost:5000";

/* ── constants ── */
const SOURCE_META = {
  Centre:    { label: "Centre Training", color: { background: "#dbeafe", color: "#1e40af" } },
  Campus:    { label: "Campus Training", color: { background: "#e0f2fe", color: "#075985" } },
  Hackathon: { label: "Hackathon",       color: { background: "#fef9c3", color: "#854d0e" } },
  Lab:       { label: "Lab Setup",       color: { background: "#f3f0ff", color: "#6d28d9" } },
};

const CALL_STATUSES = [
  { key: "Not Called",              color: { background: "#f1f5f9", color: "#475569" } },
  { key: "Called - No Response",    color: { background: "#fef9c3", color: "#854d0e" } },
  { key: "Called - Interested",     color: { background: "#e8f5e9", color: "#2e7d32" } },
  { key: "Called - Not Interested", color: { background: "#ffeef0", color: "#c62828" } },
  { key: "Follow-up Scheduled",     color: { background: "#e3f2fd", color: "#1565c0" } },
];

const CONV_STATUSES = [
  { key: "Not Contacted", color: { background: "#f1f5f9", color: "#475569" } },
  { key: "Interested",    color: { background: "#e8f5e9", color: "#2e7d32" } },
  { key: "Enrolled",      color: { background: "#e3f2fd", color: "#1565c0" } },
  { key: "Dropped",       color: { background: "#ffeef0", color: "#c62828" } },
];

const STUDENT_COLORS = {
  School:       { background: "#fef9c3", color: "#854d0e" },
  College:      { background: "#dbeafe", color: "#1e40af" },
  Professional: { background: "#f3f0ff", color: "#6d28d9" },
  Other:        { background: "#f1f5f9", color: "#475569" },
};

const PER = 10;

/* ── helpers ── */
const callColor = (s) => CALL_STATUSES.find((c) => c.key === s)?.color ?? { background: "#f1f5f9", color: "#475569" };
const convColor = (s) => CONV_STATUSES.find((c) => c.key === s)?.color ?? { background: "#f1f5f9", color: "#475569" };

const fmtFormType = (ft) => {
  const map = {
    "school-student": "School Student", "college-student": "College Student",
    "workshop": "Workshop", "vac": "Value Added Course",
    "customised-school": "Customised (School)", "customised-college": "Customised (College)",
    "specialised-form": "Specialised", "internship-apply": "Internship",
    "professional-internship": "Prof. Internship", "orientation-session": "Orientation Session",
    "expert-talk": "Expert Talk", "fdp": "FDP",
  };
  if (!ft) return "—";
  return map[ft] || ft.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
};

const today = () => new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

/* ── row builders ── */
function buildTrainingRow(item, i, source, prefix) {
  const t = (item.type || "").toLowerCase();
  return {
    _id:        String(item._id),
    eid:        item.eid || `${prefix}${1001 + i}`,
    source,
    date:       item.createdAt ? new Date(item.createdAt).toLocaleString("en-IN") : "—",
    name:       item.name || item.contactPerson || "",
    type:       t.includes("college") ? "College" : t.includes("school") ? "School" : t === "professional" ? "Professional" : "Other",
    phone:      item.phone || "",
    email:      item.email || "",
    institution:item.institution || "",
    formType:   item.formType || "",
    mode:       item.mode || "Offline",
    assigned:   item.assigned || "",
    trainer:    item.trainer || "",
    callStatus: item.callStatus || "Not Called",
    callHistory:Array.isArray(item.callHistory) ? item.callHistory : [],
    convStatus: item.convStatus || "Not Contacted",
    dropReason: item.dropReason || "",
    source_raw: item,
  };
}

function buildHackathonRow(item, i) {
  return {
    _id:        String(item._id),
    eid:        item.eid || `HK${1001 + i}`,
    source:     "Hackathon",
    date:       item.createdAt ? new Date(item.createdAt).toLocaleString("en-IN") : item.date || "—",
    name:       item.name || "",
    type:       "Other",
    phone:      item.phone || "",
    email:      item.email || "",
    institution:item.institution || "",
    formType:   item.topic || "",
    mode:       "—",
    assigned:   "",
    trainer:    "",
    callStatus: item.callStatus || "Not Called",
    callHistory:[],
    convStatus: item.convStatus || "Not Contacted",
    dropReason: "",
    teamName:   item.teamName || "",
    teamSize:   item.teamSize || "",
    payment:    item.payment || "",
    amount:     item.amount || "",
    source_raw: item,
  };
}

function buildLabRow(item, i) {
  return {
    _id:        String(item._id),
    eid:        item.eid || `LB${1001 + i}`,
    source:     "Lab",
    date:       item.createdAt ? new Date(item.createdAt).toLocaleString("en-IN") : "—",
    name:       item.contactPerson || item.name || "",
    type:       "Other",
    phone:      item.phone || "",
    email:      item.email || "",
    institution:item.institution || item.organisation || "",
    formType:   item.labName || item.labType || "",
    mode:       "—",
    assigned:   "",
    trainer:    "",
    callStatus: item.callStatus || "Not Called",
    callHistory:[],
    convStatus: item.convStatus || "Not Contacted",
    dropReason: "",
    city:       item.city || "",
    state:      item.state || "",
    status:     item.status || "",
    source_raw: item,
  };
}

/* ── fetch helpers ── */
async function fetchAll(setRows, setLoading) {
  setLoading(true);
  try {
    const [centre, campus, hackathon, lab] = await Promise.all([
      fetch(`${BASE}/api/centre`).then((r) => r.json()).catch(() => []),
      fetch(`${BASE}/api/campus`).then((r) => r.json()).catch(() => []),
      fetch(`${BASE}/api/hackathon`).then((r) => r.json()).catch(() => []),
      fetch(`${BASE}/api/lab`).then((r) => r.json()).catch(() => []),
    ]);
    const combined = [
      ...centre.map((item, i) => buildTrainingRow(item, i, "Centre", "CT")),
      ...campus.map((item, i) => buildTrainingRow(item, i, "Campus", "CP")),
      ...hackathon.map((item, i) => buildHackathonRow(item, i)),
      ...lab.map((item, i) => buildLabRow(item, i)),
    ];
    // sort newest first by date string fallback
    combined.sort((a, b) => new Date(b.source_raw?.createdAt || 0) - new Date(a.source_raw?.createdAt || 0));
    setRows(combined);
  } catch (err) {
    console.error("fetchAll error:", err);
  } finally {
    setLoading(false);
  }
}

/* ══════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════ */
export default function EnquiriesPage() {
  const [rows,         setRows]         = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [query,        setQuery]        = useState("");
  const [page,         setPage]         = useState(1);
  const [viewItem,     setViewItem]     = useState(null);
  const [filterSource, setFilterSource] = useState("All");
  const [filterCall,   setFilterCall]   = useState("All");
  const [filterConv,   setFilterConv]   = useState("All");
  const [sortField,    setSortField]    = useState(null);
  const [sortDir,      setSortDir]      = useState("asc");

  useEffect(() => { fetchAll(setRows, setLoading); }, []);

  function handleRefresh() { fetchAll(setRows, setLoading); }

  function handleSort(field) {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("asc"); }
  }

  function clearFilters() {
    setFilterSource("All"); setFilterCall("All"); setFilterConv("All");
    setSortField(null); setPage(1);
  }

  const hasFilter = filterSource !== "All" || filterCall !== "All" || filterConv !== "All" || !!sortField;

  /* ── filter + sort ── */
  let filtered = rows.filter((r) => {
    const q = query.toLowerCase();
    return (
      ((r.name || "").toLowerCase().includes(q) ||
       (r.eid  || "").toLowerCase().includes(q) ||
       (r.institution || "").toLowerCase().includes(q) ||
       (r.phone || "").includes(q)) &&
      (filterSource === "All" || r.source === filterSource) &&
      (filterCall   === "All" || r.callStatus === filterCall) &&
      (filterConv   === "All" || r.convStatus === filterConv)
    );
  });

  if (sortField) {
    filtered = [...filtered].sort((a, b) => {
      const av = String(a[sortField] || "").toLowerCase();
      const bv = String(b[sortField] || "").toLowerCase();
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER));
  const slice      = filtered.slice((page - 1) * PER, page * PER);

  /* ── stats ── */
  const total    = rows.length;
  const enrolled = rows.filter((r) => r.convStatus === "Enrolled").length;
  const dropped  = rows.filter((r) => r.convStatus === "Dropped").length;
  const pending  = rows.filter((r) => r.callStatus === "Not Called").length;

  /* ── source counts ── */
  const srcCount = (src) => rows.filter((r) => r.source === src).length;

  /* ── view modal extra fields ── */
  const SKIP = new Set(["_id", "eid", "source", "date", "name", "type", "phone", "email",
    "institution", "formType", "mode", "assigned", "trainer", "callStatus",
    "callHistory", "convStatus", "dropReason", "source_raw", "_raw"]);

  function extraFields(item) {
    return Object.entries(item)
      .filter(([k, v]) => !SKIP.has(k) && v !== null && v !== undefined && v !== "" && v !== "—" && typeof v !== "object")
      .map(([k, v]) => [k.replace(/([A-Z])/g, " $1").replace(/\b\w/g, (c) => c.toUpperCase()), String(v)]);
  }

  /* ══════════ RENDER ══════════ */
  return (
    <div className="enq-root">

      {/* TOP BAR */}
      <div className="enq-topbar">
        <div className="enq-top-left">
          <div className="enq-logo-mini"><Bot size={16} color="#fff" /></div>
          <span className="enq-page-title">All Enquiries</span>
        </div>
        <span className="enq-signed-in">admin@gmail.com</span>
      </div>

      {/* SOURCE TABS */}
      <div style={{ display: "flex", gap: 0, borderBottom: "2px solid #e2e8f0", background: "#fff", padding: "0 24px", flexWrap: "wrap" }}>
        {[["All", "All Sources", total], ...Object.entries(SOURCE_META).map(([k, v]) => [k, v.label, srcCount(k)])].map(([key, label, count]) => {
          const isActive = filterSource === key;
          return (
            <button key={key}
              onClick={() => { setFilterSource(key); setPage(1); }}
              style={{
                padding: "14px 20px", fontWeight: 700, fontSize: 13, border: "none",
                background: "none", cursor: "pointer", fontFamily: "'Nunito','Segoe UI',sans-serif",
                borderBottom: isActive ? "3px solid #2f6fff" : "3px solid transparent",
                color: isActive ? "#2f6fff" : "#64748b",
              }}>
              {label}
              <span style={{
                marginLeft: 7, background: isActive ? "#dbeafe" : "#f1f5f9",
                color: isActive ? "#1e40af" : "#64748b",
                borderRadius: 20, padding: "2px 8px", fontSize: 11,
              }}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* STAT BANNER */}
      <div className="trn-stat-banner">
        {[
          { label: "Total",      val: total,    color: "#2f6fff" },
          { label: "Enrolled",   val: enrolled, color: "#2e7d32" },
          { label: "Dropped",    val: dropped,  color: "#c62828" },
          { label: "Not Called", val: pending,  color: "#e65100" },
        ].map((s) => (
          <div key={s.label} className="trn-stat-card">
            <div className="trn-stat-label">{s.label}</div>
            <div className="trn-stat-val" style={{ color: s.color }}>{s.val}</div>
          </div>
        ))}
        {Object.entries(SOURCE_META).map(([key, meta]) => (
          <div key={key} className="trn-stat-card">
            <div className="trn-stat-label">{meta.label}</div>
            <div className="trn-stat-val" style={{ color: meta.color.color }}>{srcCount(key)}</div>
          </div>
        ))}
      </div>

      {/* FILTER BAR */}
      <div className="trn-filter-bar">
        <div className="trn-filter-group">
          <label className="trn-filter-label">Call Status</label>
          <div className="trn-select-wrap">
            <select className="trn-select" value={filterCall} onChange={(e) => { setFilterCall(e.target.value); setPage(1); }}>
              {["All", ...CALL_STATUSES.map((c) => c.key)].map((v) => <option key={v}>{v}</option>)}
            </select>
            <ChevronDown size={13} className="trn-select-icon" />
          </div>
        </div>
        <div className="trn-filter-group">
          <label className="trn-filter-label">Conversion</label>
          <div className="trn-select-wrap">
            <select className="trn-select" value={filterConv} onChange={(e) => { setFilterConv(e.target.value); setPage(1); }}>
              {["All", ...CONV_STATUSES.map((c) => c.key)].map((v) => <option key={v}>{v}</option>)}
            </select>
            <ChevronDown size={13} className="trn-select-icon" />
          </div>
        </div>
        <div className="trn-filter-group">
          <label className="trn-filter-label">Sort By</label>
          <div className="trn-sort-btns">
            {[["Name", "name"], ["Date", "date"]].map(([lbl, field]) => (
              <button key={field}
                className={"trn-sort-btn" + (sortField === field ? " trn-sort-active" : "")}
                onClick={() => handleSort(field)}>
                {lbl}
                {sortField === field && <span className="trn-sort-dir">{sortDir === "asc" ? " ↑" : " ↓"}</span>}
              </button>
            ))}
          </div>
        </div>
        {hasFilter && <button className="trn-clear-btn" onClick={clearFilters}>Clear</button>}
      </div>

      {/* TABLE CARD */}
      <div className="enq-card">
        <div className="enq-card-head">
          <div className="enq-head-left">
            <span className="enq-head-title">All Enquiries</span>
            <span className="enq-badge">{filtered.length} Record{filtered.length !== 1 ? "s" : ""}</span>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button onClick={handleRefresh}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "6px 14px", borderRadius: 8,
                border: "1px solid rgba(255,255,255,0.3)",
                background: "rgba(255,255,255,0.15)", color: "#fff",
                fontSize: 12, fontWeight: 600, cursor: "pointer",
              }}>
              <RefreshCw size={13} /> Refresh
            </button>
            <div className="enq-search-box">
              <Search size={14} color="rgba(255,255,255,0.5)" />
              <input placeholder="Search name, ID, phone…" value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                className="enq-search-input" style={{ width: 180 }} />
            </div>
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table className="enq-table">
            <thead>
              <tr>
                <th className="enq-th">Sr.</th>
                <th className="enq-th trn-sortable" onClick={() => handleSort("date")}>
                  Date <ArrowUpDown size={12} style={{ marginLeft: 4, opacity: sortField === "date" ? 1 : 0.4 }} />
                </th>
                <th className="enq-th">ID</th>
                <th className="enq-th trn-sortable" onClick={() => handleSort("name")}>
                  Name <ArrowUpDown size={12} style={{ marginLeft: 4, opacity: sortField === "name" ? 1 : 0.4 }} />
                </th>
                <th className="enq-th">Source</th>
                <th className="enq-th">Type / Topic</th>
                <th className="enq-th">Phone</th>
                <th className="enq-th">Institution</th>
                <th className="enq-th">Call Status</th>
                <th className="enq-th">Conversion</th>
                <th className="enq-th enq-th-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={11} className="enq-no-data">Loading all enquiries…</td></tr>
              ) : slice.length === 0 ? (
                <tr><td colSpan={11} className="enq-no-data">No enquiries found.</td></tr>
              ) : slice.map((r, i) => (
                <tr key={r._id + r.source} className="enq-tr">
                  <td className="enq-td enq-sr">{(page - 1) * PER + i + 1}</td>
                  <td className="enq-td enq-plain" style={{ fontSize: 11, color: "#64748b", whiteSpace: "nowrap" }}>{r.date}</td>
                  <td className="enq-td">
                    <span className="enq-eid" onClick={() => setViewItem(r)}>{r.eid}</span>
                  </td>
                  <td className="enq-td enq-name">{r.name || "—"}</td>
                  <td className="enq-td">
                    <span style={{ ...SOURCE_META[r.source]?.color, borderRadius: 20, padding: "3px 9px", fontSize: 11, fontWeight: 700, display: "inline-block" }}>
                      {SOURCE_META[r.source]?.label || r.source}
                    </span>
                  </td>
                  <td className="enq-td">
                    {r.source === "Hackathon" || r.source === "Lab" ? (
                      <span style={{ background: "#f1f5f9", color: "#475569", borderRadius: 20, padding: "3px 8px", fontSize: 11, fontWeight: 600 }}>
                        {r.formType || "—"}
                      </span>
                    ) : (
                      <span style={{ ...STUDENT_COLORS[r.type], borderRadius: 20, padding: "3px 8px", fontSize: 11, fontWeight: 600 }}>
                        {r.type}
                      </span>
                    )}
                  </td>
                  <td className="enq-td enq-plain">{r.phone || "—"}</td>
                  <td className="enq-td enq-plain" style={{ maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis" }}>{r.institution || "—"}</td>
                  <td className="enq-td">
                    <span className="trn-call-badge" style={callColor(r.callStatus)}>{r.callStatus}</span>
                  </td>
                  <td className="enq-td">
                    <span className="trn-conv-badge" style={convColor(r.convStatus)}>
                      {r.convStatus}{r.convStatus === "Dropped" && r.dropReason ? ` - ${r.dropReason}` : ""}
                    </span>
                  </td>
                  <td className="enq-td enq-td-center">
                    <div className="enq-actions">
                      <button className="enq-act-view" onClick={() => setViewItem(r)}><Eye size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="enq-pager">
          <span className="enq-page-info">
            Showing {filtered.length ? (page - 1) * PER + 1 : 0}–{Math.min(page * PER, filtered.length)} of {filtered.length}
          </span>
          <div className="enq-page-btns">
            <button className="enq-page-btn" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i + 1}
                className={"enq-page-btn" + (page === i + 1 ? " enq-page-btn-active" : "")}
                onClick={() => setPage(i + 1)}>
                {i + 1}
              </button>
            ))}
            <button className="enq-page-btn" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ── VIEW MODAL ── */}
      {viewItem && (
        <div className="enq-overlay" onClick={() => setViewItem(null)}>
          <div className="enq-popup enq-popup-xl" onClick={(e) => e.stopPropagation()}>
            <div className="enq-popup-head">
              <div>
                <div className="enq-popup-eid">{viewItem.eid} — {viewItem.name || "—"}</div>
                <div className="enq-popup-date">Received: {viewItem.date}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ ...SOURCE_META[viewItem.source]?.color, borderRadius: 20, padding: "3px 12px", fontSize: 11, fontWeight: 700 }}>
                  {SOURCE_META[viewItem.source]?.label || viewItem.source}
                </span>
                <button className="enq-close-btn" onClick={() => setViewItem(null)}><X size={16} /></button>
              </div>
            </div>

            <div className="enq-popup-grid enq-popup-grid-3">

              {/* Contact */}
              <div className="enq-popup-sec">
                <div className="enq-sec-head"><div className="enq-sec-icon"><User size={10} color="#fff" /></div>Contact</div>
                {[["Name", viewItem.name], ["Phone", viewItem.phone], ["Email", viewItem.email]].map(([lbl, val]) => (
                  <div key={lbl} className="enq-info-row">
                    <span className="enq-info-lbl">{lbl}</span>
                    <span className="enq-info-val">{val || "—"}</span>
                  </div>
                ))}
              </div>

              {/* Details */}
              <div className="enq-popup-sec">
                <div className="enq-sec-head"><div className="enq-sec-icon"><GraduationCap size={10} color="#fff" /></div>Details</div>
                {[["Institution", viewItem.institution], ["Type / Topic", viewItem.formType || viewItem.type], ["Mode", viewItem.mode]].map(([lbl, val]) => (
                  <div key={lbl} className="enq-info-row">
                    <span className="enq-info-lbl">{lbl}</span>
                    <span className="enq-info-val">{val || "—"}</span>
                  </div>
                ))}
                {viewItem.assigned && (
                  <div className="enq-info-row">
                    <span className="enq-info-lbl">Assigned</span>
                    <span className="trn-assigned-chip">{viewItem.assigned}</span>
                  </div>
                )}
                {viewItem.trainer && (
                  <div className="enq-info-row">
                    <span className="enq-info-lbl">Trainer</span>
                    <span className="trn-trainer-chip">{viewItem.trainer}</span>
                  </div>
                )}
              </div>

              {/* Conversion */}
              <div className="enq-popup-sec">
                <div className="enq-sec-head"><div className="enq-sec-icon"><TrendingUp size={10} color="#fff" /></div>Conversion</div>
                <div className="enq-info-row">
                  <span className="enq-info-lbl">Status</span>
                  <span className="trn-conv-badge" style={convColor(viewItem.convStatus)}>{viewItem.convStatus}</span>
                </div>
                {viewItem.convStatus === "Dropped" && viewItem.dropReason && (
                  <div className="enq-info-row">
                    <span className="enq-info-lbl">Drop Reason</span>
                    <span className="enq-info-val" style={{ color: "#c62828" }}>{viewItem.dropReason}</span>
                  </div>
                )}
              </div>

              {/* Extra fields (hackathon team, lab city/state, etc.) */}
              {extraFields(viewItem).length > 0 && (
                <div className="enq-popup-sec">
                  <div className="enq-sec-head"><div className="enq-sec-icon"><Filter size={10} color="#fff" /></div>Additional Info</div>
                  {extraFields(viewItem).map(([lbl, val]) => (
                    <div key={lbl} className="enq-info-row">
                      <span className="enq-info-lbl">{lbl}</span>
                      <span className="enq-info-val">{val}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Call Status + History (Training / Centre / Campus only) */}
              {(viewItem.source === "Centre" || viewItem.source === "Campus") && (
                <div className="enq-popup-sec enq-popup-sec-full">
                  <div className="enq-sec-head"><div className="enq-sec-icon"><PhoneCall size={10} color="#fff" /></div>Call Status</div>
                  <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
                    <div>
                      <div className="enq-info-row">
                        <span className="enq-info-lbl">Status</span>
                        <span className="trn-call-badge" style={callColor(viewItem.callStatus)}>{viewItem.callStatus}</span>
                      </div>
                    </div>
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                        <History size={12} color="#8fa8cc" />
                        <span style={{ fontSize: 11, fontWeight: 700, color: "#2a3f6a", textTransform: "uppercase", letterSpacing: ".5px" }}>Call History</span>
                      </div>
                      {!viewItem.callHistory || viewItem.callHistory.length === 0 ? (
                        <span style={{ fontSize: 12, color: "#c0d0e8" }}>No calls logged yet.</span>
                      ) : (
                        <div className="trn-call-history">
                          {viewItem.callHistory.map((h, idx) => (
                            <div key={idx} className="trn-call-log-item">
                              <div className="trn-call-log-dot" style={{ background: callColor(h.status).color }} />
                              <div>
                                <div style={{ fontWeight: 600, color: "#071226" }}>{h.status}</div>
                                <div className="trn-call-log-meta">
                                  <Clock size={9} style={{ marginRight: 3, verticalAlign: "middle" }} />{h.date}
                                </div>
                                {h.note && <div style={{ marginTop: 3, color: "#5a7aaa" }}>{h.note}</div>}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Call status simple row for Hackathon / Lab */}
              {(viewItem.source === "Hackathon" || viewItem.source === "Lab") && (
                <div className="enq-popup-sec">
                  <div className="enq-sec-head"><div className="enq-sec-icon"><PhoneCall size={10} color="#fff" /></div>Call Status</div>
                  <div className="enq-info-row">
                    <span className="enq-info-lbl">Status</span>
                    <span className="trn-call-badge" style={callColor(viewItem.callStatus)}>{viewItem.callStatus}</span>
                  </div>
                </div>
              )}

            </div>

            <div className="enq-popup-footer">
              <button className="enq-btn-secondary" onClick={() => setViewItem(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}