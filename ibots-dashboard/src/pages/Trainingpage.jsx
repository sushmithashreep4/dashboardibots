import { useState, useEffect } from "react";
import {
  Eye, Pencil, Trash2, X, Search, Plus,
  ChevronLeft, ChevronRight, ChevronDown,
  ArrowUpDown, Bot, User, GraduationCap,
  PhoneCall, TrendingUp, Clock, History,
} from "lucide-react";
import "./TrainingPage.css";

const ENQUIRY_TYPES = ["School", "College", "Professional", "Other"];
const MODES         = ["Offline", "Online", "Hybrid"];
const PR_STAFF      = ["Srinithi", "Sharmila", "Angel", "Shakunthala"];
const TRAINERS      = ["Angel", "Pothiraj", "Sedhupathi", "Yaswanth", "Jayakumar", "Hariprasad", "Dhanush"];

const CALL_STATUSES = [
  { key: "Not Called",              color: { background:"#f1f5f9", color:"#475569" } },
  { key: "Called - No Response",    color: { background:"#fef9c3", color:"#854d0e" } },
  { key: "Called - Interested",     color: { background:"#e8f5e9", color:"#2e7d32" } },
  { key: "Called - Not Interested", color: { background:"#ffeef0", color:"#c62828" } },
  { key: "Follow-up Scheduled",     color: { background:"#e3f2fd", color:"#1565c0" } },
];

const CONV_STATUSES = [
  { key: "Not Contacted", color: { background:"#f1f5f9", color:"#475569" } },
  { key: "Interested",    color: { background:"#e8f5e9", color:"#2e7d32" } },
  { key: "Enrolled",      color: { background:"#e3f2fd", color:"#1565c0" } },
  { key: "Dropped",       color: { background:"#ffeef0", color:"#c62828" } },
];

const DROP_REASONS = ["High cost", "Timing mismatch", "Location issue", "Course not satisfied"];

const STUDENT_COLORS = {
  School:       { background:"#fef9c3", color:"#854d0e" },
  College:      { background:"#dbeafe", color:"#1e40af" },
  Professional: { background:"#f3f0ff", color:"#6d28d9" },
  Other:        { background:"#f1f5f9", color:"#475569" },
};

const EMPTY_FORM = {
  eid:"", name:"", type:"School", phone:"", email:"", institution:"",
  formType:"", mode:"Offline", assigned:"Srinithi", trainer:"Angel",
  callStatus:"Not Called", callHistory:[], newCallNote:"",
  convStatus:"Not Contacted", dropReason:"", source:"",
};

const FIXED_KEYS = new Set([
  "_id","id","eid","createdAt","updatedAt","__v",
  "name","type","phone","email","source","formType",
  "institution","mode","assigned","trainer",
  "callStatus","callHistory","convStatus","dropReason",
  "date","newCallNote","_raw","resumeBase64","resumeName",
]);

const formatKey = function(k) {
  return k.replace(/([A-Z])/g, " $1").replace(/_/g, " ").trim()
    .split(" ").map(function(w){ return w.charAt(0).toUpperCase() + w.slice(1); }).join(" ");
};

const fmtFormType = function(ft) {
  var map = {
    "school-student": "School Student",
    "college-student": "College Student",
    "workshop": "Workshop",
    "vac": "Value Added Course",
    "customised-school": "Customised (School)",
    "customised-college": "Customised (College)",
    "specialised-form": "Specialised",
    "internship-apply": "Internship",
    "professional-internship": "Prof. Internship",
    "orientation-session": "Orientation Session",
    "expert-talk": "Expert Talk",
    "fdp": "FDP",
  };
  if (!ft) return "—";
  return map[ft] || ft.replace(/-/g, " ").replace(/\b\w/g, function(c){ return c.toUpperCase(); });
};

const callColor = function(s) {
  var f = CALL_STATUSES.find(function(c){ return c.key === s; });
  return f ? f.color : { background:"#f1f5f9", color:"#475569" };
};

const convColor = function(s) {
  var f = CONV_STATUSES.find(function(c){ return c.key === s; });
  return f ? f.color : { background:"#f1f5f9", color:"#475569" };
};

const today = function() {
  return new Date().toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
};

function buildRow(item, i, prefix) {
  var t = (item.type || "").toLowerCase();
  var fallbackEid = prefix + String(1001 + i);
  return {
    id:          String(item._id),
    eid:         item.eid ? item.eid : fallbackEid,
    date:        item.createdAt ? new Date(item.createdAt).toLocaleString("en-IN") : "—",
    name:        item.name || item.contactPerson || "",
    type:        t.indexOf("college") !== -1 ? "College" : t.indexOf("school") !== -1 ? "School" : t === "professional" ? "Professional" : "Other",
    phone:       item.phone || "",
    email:       item.email || "",
    institution: item.institution || "",
    formType:    item.formType || "",
    mode:        item.mode || "Offline",
    assigned:    item.assigned || "Srinithi",
    trainer:     item.trainer || "",
    callStatus:  item.callStatus || "Not Called",
    callHistory: Array.isArray(item.callHistory) ? item.callHistory : [],
    convStatus:  item.convStatus || "Not Contacted",
    dropReason:  item.dropReason || "",
    source:      item.source || "",
    _raw:        item,
  };
}

function loadCentre(setter) {
  return fetch("http://localhost:5000/api/centre")
    .then(function(r){ return r.json(); })
    .then(function(data){
      setter(data.map(function(item, i){ return buildRow(item, i, "CT"); }));
    })
    .catch(function(err){ console.log("Centre error:", err); });
}

function loadCampus(setter) {
  return fetch("http://localhost:5000/api/campus")
    .then(function(r){ return r.json(); })
    .then(function(data){
      setter(data.map(function(item, i){ return buildRow(item, i, "CP"); }));
    })
    .catch(function(err){ console.log("Campus error:", err); });
}

function downloadResume(item) {
  var base64 = item._raw.resumeBase64;
  var filename = item._raw.resumeName || "resume.pdf";
  var byteString = atob(base64.split(",")[1]);
  var mime = base64.split(",")[0].split(":")[1].split(";")[0];
  var ab = new ArrayBuffer(byteString.length);
  var ia = new Uint8Array(ab);
  var idx = 0;
  while (idx < byteString.length) {
    ia[idx] = byteString.charCodeAt(idx);
    idx++;
  }
  var blob = new Blob([ab], { type: mime });
  var url = URL.createObjectURL(blob);
  var link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function TrainingPage() {
  var [activeTab, setActiveTab]   = useState("centre");
  var [centreRows, setCentreRows] = useState([]);
  var [campusRows, setCampusRows] = useState([]);
  var [loading, setLoading]       = useState(true);

  useEffect(function () {
  setLoading(true);

  if (activeTab === "centre") {
    loadCentre(setCentreRows).then(function () {
      setLoading(false);
    });
  } else {
    loadCampus(setCampusRows).then(function () {
      setLoading(false);
    });
  }
}, [activeTab]);

  function handleRefresh() {
  setLoading(true);

  if (activeTab === "centre") {
    loadCentre(setCentreRows).then(function () {
      setLoading(false);
    });
  } else {
    loadCampus(setCampusRows).then(function () {
      setLoading(false);
    });
  }
}

  var rows = activeTab === "centre" ? centreRows : campusRows;

  var [query,          setQuery]          = useState("");
  var [page,           setPage]           = useState(1);
  var [viewItem,       setViewItem]       = useState(null);
  var [editItem,       setEditItem]       = useState(null);
  var [editForm,       setEditForm]       = useState({});
  var [deleteId,       setDeleteId]       = useState(null);
  var [addOpen,        setAddOpen]        = useState(false);
  var [addForm,        setAddForm]        = useState(Object.assign({}, EMPTY_FORM));
  var [filterType,     setFilterType]     = useState("All");
  var [filterFormType, setFilterFormType] = useState("All");
  var [filterCall,     setFilterCall]     = useState("All");
  var [filterConv,     setFilterConv]     = useState("All");
  var [sortField,      setSortField]      = useState(null);
  var [sortDir,        setSortDir]        = useState("asc");

  var PER = 8;

  function switchTab(tab) {
    setActiveTab(tab); setPage(1); setQuery("");
    setFilterType("All"); setFilterFormType("All");
    setFilterCall("All"); setFilterConv("All"); setSortField(null);
  }

  function handleSort(field) {
    if (sortField === field) setSortDir(function(d){ return d === "asc" ? "desc" : "asc"; });
    else { setSortField(field); setSortDir("asc"); }
  }

  var uniqueFormTypes = ["All"].concat(
    Array.from(new Set(rows.map(function(r){ return r.formType; }).filter(Boolean)))
  );

  var filtered = rows.filter(function(r) {
    var q = query.toLowerCase();
    return (
      (r.name || "").toLowerCase().indexOf(q) !== -1 ||
      (r.eid  || "").toLowerCase().indexOf(q) !== -1 ||
      (r.institution || "").toLowerCase().indexOf(q) !== -1
    ) &&
    (filterType     === "All" || r.type       === filterType) &&
    (filterFormType === "All" || r.formType   === filterFormType) &&
    (filterCall     === "All" || r.callStatus === filterCall) &&
    (filterConv     === "All" || r.convStatus === filterConv);
  });

  if (sortField) {
    filtered = filtered.slice().sort(function(a, b) {
      var av = String(a[sortField] || "").toLowerCase();
      var bv = String(b[sortField] || "").toLowerCase();
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }

  var totalPages = Math.max(1, Math.ceil(filtered.length / PER));
  var slice      = filtered.slice((page - 1) * PER, page * PER);
  var total      = rows.length;
  var enrolled   = rows.filter(function(r){ return r.convStatus === "Enrolled"; }).length;
  var dropped    = rows.filter(function(r){ return r.convStatus === "Dropped"; }).length;
  var pending    = rows.filter(function(r){ return r.callStatus === "Not Called"; }).length;

  function openEdit(item) { setEditItem(item); setEditForm(Object.assign({}, item, { newCallNote: "" })); }

  function saveEdit() {
    var form = Object.assign({}, editForm);
    if (form.newCallNote && form.newCallNote.trim()) {
      form.callHistory = (form.callHistory || []).concat([{
        date: today(), status: form.callStatus, note: form.newCallNote.trim()
      }]);
    }
    delete form.newCallNote;
    if (activeTab === "centre") setCentreRows(function(d){ return d.map(function(r){ return r.id === form.id ? form : r; }); });
    else setCampusRows(function(d){ return d.map(function(r){ return r.id === form.id ? form : r; }); });
    setEditItem(null);
  }

  function saveAdd() {
    var form = Object.assign({}, addForm, { id: Date.now(), date: new Date().toLocaleString("en-IN") });
    delete form.newCallNote;
    if (activeTab === "centre") setCentreRows(function(d){ return [form].concat(d); });
    else setCampusRows(function(d){ return [form].concat(d); });
    setAddOpen(false);
    setAddForm(Object.assign({}, EMPTY_FORM));
  }

  function clearFilters() {
    setFilterType("All"); setFilterFormType("All");
    setFilterCall("All"); setFilterConv("All");
    setSortField(null); setPage(1);
  }

  var hasFilter = filterType !== "All" || filterFormType !== "All" ||
    filterCall !== "All" || filterConv !== "All" || !!sortField;

  function getExtraFields(item) {
    if (!item._raw) return [];
    return Object.entries(item._raw).filter(function(entry) {
      var k = entry[0]; var v = entry[1];
      return !FIXED_KEYS.has(k) && v !== null && v !== undefined && v !== "" &&
             !Array.isArray(v) && typeof v !== "object";
    }).map(function(entry){ return [formatKey(entry[0]), String(entry[1])]; });
  }

  function PillGroup(props) {
    return (
      <div className="trn-pill-group">
        {props.options.map(function(opt) {
          return (
            <label key={opt.key} style={{ display:"flex", alignItems:"center" }}>
              <input type="radio" name={props.name} value={opt.key}
                checked={props.value === opt.key}
                onChange={function(){ props.onChange(opt.key); }}
                className="trn-pill-radio" />
              <span className="trn-pill-label">{opt.key}</span>
            </label>
          );
        })}
      </div>
    );
  }

  function FormFields(props) {
    var form = props.form;
    var setForm = props.setForm;
    function set(k, v) { setForm(function(f){ return Object.assign({}, f, { [k]: v }); }); }
    return (
      <div>
        <div className="enq-form-section-label">
          <div className="enq-form-section-icon"><User size={10} color="#fff" /></div>Basic
        </div>
        <div className="enq-edit-field"><label className="enq-edit-lbl">NAME</label>
          <input type="text" value={form.name || ""} onChange={function(e){ set("name", e.target.value); }} className="enq-edit-input" /></div>
        <div className="enq-edit-field"><label className="enq-edit-lbl">TYPE</label>
          <select value={form.type || ""} onChange={function(e){ set("type", e.target.value); }} className="enq-edit-input enq-edit-select">
            {ENQUIRY_TYPES.map(function(v){ return <option key={v}>{v}</option>; })}</select></div>
        <div className="enq-edit-field"><label className="enq-edit-lbl">PHONE</label>
          <input type="tel" value={form.phone || ""} onChange={function(e){ set("phone", e.target.value); }} className="enq-edit-input" /></div>
        <div className="enq-edit-field"><label className="enq-edit-lbl">EMAIL</label>
          <input type="email" value={form.email || ""} onChange={function(e){ set("email", e.target.value); }} className="enq-edit-input" /></div>
        <div className="enq-edit-field"><label className="enq-edit-lbl">SOURCE</label>
          <input type="text" value={form.source || ""} onChange={function(e){ set("source", e.target.value); }} className="enq-edit-input" /></div>
        <div className="enq-form-section-label">
          <div className="enq-form-section-icon"><GraduationCap size={10} color="#fff" /></div>Details
        </div>
        <div className="enq-edit-field"><label className="enq-edit-lbl">INSTITUTION</label>
          <input type="text" value={form.institution || ""} onChange={function(e){ set("institution", e.target.value); }} className="enq-edit-input" /></div>
        <div className="enq-edit-field"><label className="enq-edit-lbl">FORM TYPE</label>
          <input type="text" value={form.formType || ""} onChange={function(e){ set("formType", e.target.value); }} className="enq-edit-input" /></div>
        <div className="enq-edit-field"><label className="enq-edit-lbl">MODE</label>
          <select value={form.mode || ""} onChange={function(e){ set("mode", e.target.value); }} className="enq-edit-input enq-edit-select">
            {MODES.map(function(v){ return <option key={v}>{v}</option>; })}</select></div>
        <div className="enq-edit-field"><label className="enq-edit-lbl">ASSIGNED TO</label>
          <select value={form.assigned || ""} onChange={function(e){ set("assigned", e.target.value); }} className="enq-edit-input enq-edit-select">
            {PR_STAFF.map(function(v){ return <option key={v}>{v}</option>; })}</select></div>
        <div className="enq-edit-field"><label className="enq-edit-lbl">TRAINER</label>
          <select value={form.trainer || ""} onChange={function(e){ set("trainer", e.target.value); }} className="enq-edit-input enq-edit-select">
            {TRAINERS.map(function(v){ return <option key={v}>{v}</option>; })}</select></div>
        <div className="enq-form-section-label">
          <div className="enq-form-section-icon"><PhoneCall size={10} color="#fff" /></div>Call Status
        </div>
        <div className="enq-edit-field enq-edit-field-full">
          <label className="enq-edit-lbl">CALL STATUS</label>
          <PillGroup name={"cs-" + (form.id || "new")} options={CALL_STATUSES} value={form.callStatus}
            onChange={function(v){ set("callStatus", v); }} />
        </div>
        <div className="enq-edit-field enq-edit-field-full">
          <label className="enq-edit-lbl">CALL LOG NOTE</label>
          <textarea value={form.newCallNote || ""} onChange={function(e){ set("newCallNote", e.target.value); }}
            placeholder="Add a note..." className="enq-edit-textarea" />
        </div>
        <div className="enq-form-section-label">
          <div className="enq-form-section-icon"><TrendingUp size={10} color="#fff" /></div>Conversion
        </div>
        <div className="enq-edit-field enq-edit-field-full">
          <label className="enq-edit-lbl">CONVERSION STATUS</label>
          <PillGroup name={"conv-" + (form.id || "new")} options={CONV_STATUSES} value={form.convStatus}
            onChange={function(v){ setForm(function(f){ return Object.assign({}, f, { convStatus: v, dropReason: v !== "Dropped" ? "" : f.dropReason }); }); }} />
        </div>
        {form.convStatus === "Dropped" && (
          <div className="enq-edit-field enq-edit-field-full">
            <label className="enq-edit-lbl">DROP REASON</label>
            <div className="trn-pill-group">
              {DROP_REASONS.map(function(r) {
                return (
                  <label key={r} style={{ display:"flex", alignItems:"center" }}>
                    <input type="radio" name={"drop-" + (form.id || "new")} value={r}
                      checked={form.dropReason === r}
                      onChange={function(){ set("dropReason", r); }}
                      className="trn-pill-radio" />
                    <span className="trn-pill-label" style={{ background:"#ffeef0", color:"#c62828", borderColor:"#fecaca" }}>{r}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="enq-root">

      <div className="enq-topbar">
        <div className="enq-top-left">
          <div className="enq-logo-mini"><Bot size={16} color="#fff" /></div>
          <span className="enq-page-title">Training</span>
        </div>
        <span className="enq-signed-in">admin@gmail.com</span>
      </div>

      <div style={{ display:"flex", gap:0, borderBottom:"2px solid #e2e8f0", background:"#fff", padding:"0 24px" }}>
        {[["centre","Centre Training"],["campus","Campus Training"]].map(function(pair) {
          var key = pair[0]; var label = pair[1]; var isActive = activeTab === key;
          return (
            <button key={key} onClick={function(){ switchTab(key); }}
              style={{ padding:"14px 24px", fontWeight:700, fontSize:13, border:"none", background:"none", cursor:"pointer",
                borderBottom: isActive ? "3px solid #2f6fff" : "3px solid transparent",
                color: isActive ? "#2f6fff" : "#64748b", fontFamily:"'Nunito','Segoe UI',sans-serif" }}>
              {label}
              <span style={{ marginLeft:8, background: isActive ? "#dbeafe" : "#f1f5f9",
                color: isActive ? "#1e40af" : "#64748b", borderRadius:20, padding:"2px 8px", fontSize:11 }}>
                {isActive ? filtered.length : (key === "centre" ? centreRows.length : campusRows.length)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="trn-stat-banner">
        {[
          { label:"Total",     val:total,    color:"#2f6fff" },
          { label:"Enrolled",  val:enrolled, color:"#2e7d32" },
          { label:"Dropped",   val:dropped,  color:"#c62828" },
          { label:"Not Called",val:pending,  color:"#e65100" },
        ].map(function(s) {
          return (
            <div key={s.label} className="trn-stat-card">
              <div className="trn-stat-label">{s.label}</div>
              <div className="trn-stat-val" style={{ color:s.color }}>{s.val}</div>
            </div>
          );
        })}
      </div>

      <div className="trn-filter-bar">
        <div className="trn-filter-group">
          <label className="trn-filter-label">Type</label>
          <div className="trn-select-wrap">
            <select className="trn-select" value={filterType} onChange={function(e){ setFilterType(e.target.value); setPage(1); }}>
              {["All"].concat(ENQUIRY_TYPES).map(function(v){ return <option key={v}>{v}</option>; })}
            </select>
            <ChevronDown size={13} className="trn-select-icon" />
          </div>
        </div>
        <div className="trn-filter-group">
          <label className="trn-filter-label">Form Type</label>
          <div className="trn-select-wrap">
            <select className="trn-select" value={filterFormType} onChange={function(e){ setFilterFormType(e.target.value); setPage(1); }}>
              {uniqueFormTypes.map(function(v){
                return <option key={v} value={v}>{v === "All" ? v : fmtFormType(v)}</option>;
              })}
            </select>
            <ChevronDown size={13} className="trn-select-icon" />
          </div>
        </div>
        <div className="trn-filter-group">
          <label className="trn-filter-label">Call Status</label>
          <div className="trn-select-wrap">
            <select className="trn-select" value={filterCall} onChange={function(e){ setFilterCall(e.target.value); setPage(1); }}>
              {["All"].concat(CALL_STATUSES.map(function(c){ return c.key; })).map(function(v){ return <option key={v}>{v}</option>; })}
            </select>
            <ChevronDown size={13} className="trn-select-icon" />
          </div>
        </div>
        <div className="trn-filter-group">
          <label className="trn-filter-label">Conversion</label>
          <div className="trn-select-wrap">
            <select className="trn-select" value={filterConv} onChange={function(e){ setFilterConv(e.target.value); setPage(1); }}>
              {["All"].concat(CONV_STATUSES.map(function(c){ return c.key; })).map(function(v){ return <option key={v}>{v}</option>; })}
            </select>
            <ChevronDown size={13} className="trn-select-icon" />
          </div>
        </div>
        <div className="trn-filter-group">
          <label className="trn-filter-label">Sort By</label>
          <div className="trn-sort-btns">
            {[["Name","name"],["Date","date"]].map(function(pair) {
              var lbl = pair[0]; var field = pair[1];
              return (
                <button key={field}
                  className={"trn-sort-btn" + (sortField === field ? " trn-sort-active" : "")}
                  onClick={function(){ handleSort(field); }}>
                  {lbl}
                  {sortField === field && <span className="trn-sort-dir">{sortDir === "asc" ? " +" : " -"}</span>}
                </button>
              );
            })}
          </div>
        </div>
        {hasFilter && <button className="trn-clear-btn" onClick={clearFilters}>Clear</button>}
      </div>

      <div className="enq-card">
        <div className="enq-card-head">
          <div className="enq-head-left">
            <span className="enq-head-title">{activeTab === "centre" ? "Centre Training" : "Campus Training"}</span>
            <span className="enq-badge">{filtered.length} Record{filtered.length !== 1 ? "s" : ""}</span>
          </div>
          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
            <button className="enq-add-btn" onClick={function(){ setAddOpen(true); }}>
              <Plus size={14} /> Add Enquiry
            </button>
            <button onClick={handleRefresh}
              style={{ padding:"6px 14px", borderRadius:8, border:"1px solid rgba(255,255,255,0.3)",
                background:"rgba(255,255,255,0.15)", color:"#fff", fontSize:12, fontWeight:600, cursor:"pointer" }}>
              Refresh
            </button>
            <div className="enq-search-box">
              <Search size={14} color="rgba(255,255,255,0.5)" />
              <input placeholder="Search..." value={query}
                onChange={function(e){ setQuery(e.target.value.toLowerCase()); setPage(1); }}
                className="enq-search-input" />
            </div>
          </div>
        </div>

        <div style={{ overflowX:"auto" }}>
          <table className="enq-table">
            <thead>
              <tr>
                <th className="enq-th">Sr.</th>
                <th className="enq-th trn-sortable" onClick={function(){ handleSort("date"); }}>
                  Date Received <ArrowUpDown size={12} style={{ marginLeft:4, opacity: sortField === "date" ? 1 : 0.4 }} />
                </th>
                <th className="enq-th">Enquiry ID</th>
                <th className="enq-th trn-sortable" onClick={function(){ handleSort("name"); }}>
                  Name <ArrowUpDown size={12} style={{ marginLeft:4, opacity: sortField === "name" ? 1 : 0.4 }} />
                </th>
                <th className="enq-th">Type</th>
                <th className="enq-th">Form Type</th>
                <th className="enq-th">Phone</th>
                <th className="enq-th">Source</th>
                <th className="enq-th">Call Status</th>
                <th className="enq-th">Conversion</th>
                <th className="enq-th">Assigned</th>
                <th className="enq-th enq-th-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={12} className="enq-no-data">Loading...</td></tr>
              ) : slice.length === 0 ? (
                <tr><td colSpan={12} className="enq-no-data">No enquiries found.</td></tr>
              ) : slice.map(function(r, i) {
                return (
                  <tr key={r.id} className="enq-tr">
                    <td className="enq-td enq-sr">{(page - 1) * PER + i + 1}</td>
                    <td className="enq-td enq-plain" style={{ fontSize:11, color:"#64748b", whiteSpace:"nowrap" }}>{r.date}</td>
                    <td className="enq-td">
                      <span className="enq-eid" onClick={function(){ setViewItem(r); }}>{r.eid}</span>
                    </td>
                    <td className="enq-td enq-name">{r.name || "—"}</td>
                    <td className="enq-td">
                      <span className="trn-student-badge" style={STUDENT_COLORS[r.type] || {}}>{r.type}</span>
                    </td>
                    <td className="enq-td">
                      <span style={{ background:"#e0f2fe", color:"#075985", borderRadius:20, padding:"3px 8px",
                        fontSize:11, fontWeight:600, whiteSpace:"nowrap" }}>
                        {fmtFormType(r.formType)}
                      </span>
                    </td>
                    <td className="enq-td enq-plain">{r.phone || "—"}</td>
                    <td className="enq-td enq-plain" style={{ fontSize:11 }}>{r.source || "—"}</td>
                    <td className="enq-td">
                      <span className="trn-call-badge" style={callColor(r.callStatus)}>{r.callStatus}</span>
                    </td>
                    <td className="enq-td">
                      <span className="trn-conv-badge" style={convColor(r.convStatus)}>
                        {r.convStatus}{r.convStatus === "Dropped" && r.dropReason ? " - " + r.dropReason : ""}
                      </span>
                    </td>
                    <td className="enq-td enq-plain">{r.assigned}</td>
                    <td className="enq-td enq-td-center">
                      <div className="enq-actions">
                        <button className="enq-act-view" onClick={function(){ setViewItem(r); }}><Eye size={14} /></button>
                        <button className="enq-act-edit" onClick={function(){ openEdit(r); }}><Pencil size={13} /></button>
                        <button className="enq-act-del" onClick={function(){ setDeleteId(r.id); }}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="enq-pager">
          <span className="enq-page-info">
            Showing {filtered.length ? (page - 1) * PER + 1 : 0}{" - "}{Math.min(page * PER, filtered.length)} of {filtered.length}
          </span>
          <div className="enq-page-btns">
            <button className="enq-page-btn" disabled={page === 1} onClick={function(){ setPage(function(p){ return p - 1; }); }}>
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, function(_, i) {
              return (
                <button key={i + 1}
                  className={"enq-page-btn" + (page === i + 1 ? " enq-page-btn-active" : "")}
                  onClick={function(){ setPage(i + 1); }}>
                  {i + 1}
                </button>
              );
            })}
            <button className="enq-page-btn" disabled={page === totalPages} onClick={function(){ setPage(function(p){ return p + 1; }); }}>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {viewItem && (
        <div className="enq-overlay" onClick={function(){ setViewItem(null); }}>
          <div className="enq-popup enq-popup-xl" onClick={function(e){ e.stopPropagation(); }}>
            <div className="enq-popup-head">
              <div>
                <div className="enq-popup-eid">{viewItem.eid} - {viewItem.name || "—"}</div>
                <div className="enq-popup-date">Received: {viewItem.date}</div>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <span className="trn-student-badge" style={STUDENT_COLORS[viewItem.type] || {}}>{viewItem.type}</span>
                <span style={{ background:"#e0f2fe", color:"#075985", borderRadius:20, padding:"3px 10px", fontSize:11, fontWeight:700 }}>
                  {fmtFormType(viewItem.formType)}
                </span>
                <button className="enq-close-btn" onClick={function(){ setViewItem(null); }}><X size={16} /></button>
              </div>
            </div>

            <div className="enq-popup-grid enq-popup-grid-3">

              <div className="enq-popup-sec">
                <div className="enq-sec-head"><div className="enq-sec-icon"><User size={10} color="#fff" /></div>Contact</div>
                {[["Name",viewItem.name],["Phone",viewItem.phone],["Email",viewItem.email],["Source",viewItem.source]].map(function(row) {
                  return (
                    <div key={row[0]} className="enq-info-row">
                      <span className="enq-info-lbl">{row[0]}</span>
                      <span className="enq-info-val">{row[1] || "—"}</span>
                    </div>
                  );
                })}
              </div>

              <div className="enq-popup-sec">
                <div className="enq-sec-head"><div className="enq-sec-icon"><GraduationCap size={10} color="#fff" /></div>Programme</div>
                {[
                  ["Institution", viewItem.institution],
                  ["Form Type", fmtFormType(viewItem.formType)],
                  ["Mode", viewItem.mode],
                ].map(function(row) {
                  return (
                    <div key={row[0]} className="enq-info-row">
                      <span className="enq-info-lbl">{row[0]}</span>
                      <span className="enq-info-val">{row[1] || "—"}</span>
                    </div>
                  );
                })}
                <div className="enq-info-row">
                  <span className="enq-info-lbl">Assigned</span>
                  <span className="trn-assigned-chip">{viewItem.assigned}</span>
                </div>
                <div className="enq-info-row">
                  <span className="enq-info-lbl">Trainer</span>
                  <span className="trn-trainer-chip">{viewItem.trainer || "—"}</span>
                </div>
              </div>

              <div className="enq-popup-sec">
                <div className="enq-sec-head"><div className="enq-sec-icon"><TrendingUp size={10} color="#fff" /></div>Conversion</div>
                <div className="enq-info-row">
                  <span className="enq-info-lbl">Status</span>
                  <span className="trn-conv-badge" style={convColor(viewItem.convStatus)}>{viewItem.convStatus}</span>
                </div>
                {viewItem.convStatus === "Dropped" && viewItem.dropReason && (
                  <div className="enq-info-row">
                    <span className="enq-info-lbl">Drop Reason</span>
                    <span className="enq-info-val" style={{ color:"#c62828" }}>{viewItem.dropReason}</span>
                  </div>
                )}
              </div>

              {viewItem._raw && viewItem._raw.resumeBase64 && (
                <div className="enq-popup-sec">
                  <div className="enq-sec-head"><div className="enq-sec-icon"><User size={10} color="#fff" /></div>Resume</div>
                  <div className="enq-info-row">
                    <span className="enq-info-lbl">File</span>
                    <button
                      onClick={function(){ downloadResume(viewItem); }}
                      style={{ color:"#2f6fff", fontWeight:600, fontSize:12, border:"none", cursor:"pointer",
                        background:"#dbeafe", padding:"4px 12px", borderRadius:20 }}
                    >
                      Download Resume
                    </button>
                  </div>
                </div>
              )}

              {getExtraFields(viewItem).length > 0 && (
                <div className="enq-popup-sec">
                  <div className="enq-sec-head"><div className="enq-sec-icon"><User size={10} color="#fff" /></div>Additional Details</div>
                  {getExtraFields(viewItem).map(function(row) {
                    return (
                      <div key={row[0]} className="enq-info-row">
                        <span className="enq-info-lbl">{row[0]}</span>
                        <span className="enq-info-val">{row[1] || "—"}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="enq-popup-sec enq-popup-sec-full">
                <div className="enq-sec-head"><div className="enq-sec-icon"><PhoneCall size={10} color="#fff" /></div>Call Status</div>
                <div style={{ display:"flex", gap:32, flexWrap:"wrap" }}>
                  <div>
                    <div className="enq-info-row">
                      <span className="enq-info-lbl">Status</span>
                      <span className="trn-call-badge" style={callColor(viewItem.callStatus)}>{viewItem.callStatus}</span>
                    </div>
                  </div>
                  <div style={{ flex:1, minWidth:220 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:8 }}>
                      <History size={12} color="#8fa8cc" />
                      <span style={{ fontSize:11, fontWeight:700, color:"#2a3f6a", textTransform:"uppercase", letterSpacing:".5px" }}>Call History</span>
                    </div>
                    {!viewItem.callHistory || viewItem.callHistory.length === 0 ? (
                      <span style={{ fontSize:12, color:"#c0d0e8" }}>No calls logged yet.</span>
                    ) : (
                      <div className="trn-call-history">
                        {viewItem.callHistory.map(function(h, idx) {
                          return (
                            <div key={idx} className="trn-call-log-item">
                              <div className="trn-call-log-dot" style={{ background: callColor(h.status).color }} />
                              <div>
                                <div style={{ fontWeight:600, color:"#071226" }}>{h.status}</div>
                                <div className="trn-call-log-meta">
                                  <Clock size={9} style={{ marginRight:3, verticalAlign:"middle" }} />{h.date}
                                </div>
                                {h.note && <div style={{ marginTop:3, color:"#5a7aaa" }}>{h.note}</div>}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

            </div>

            <div className="enq-popup-footer">
              <button className="enq-btn-primary" onClick={function(){ setViewItem(null); openEdit(viewItem); }}>
                <Pencil size={13} style={{ marginRight:6 }} />Edit Record
              </button>
              <button className="enq-btn-secondary" onClick={function(){ setViewItem(null); }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {editItem && (
        <div className="enq-overlay" onClick={function(){ setEditItem(null); }}>
          <div className="enq-popup enq-popup-wide" onClick={function(e){ e.stopPropagation(); }}>
            <div className="enq-popup-head">
              <div>
                <div className="enq-popup-eid">Edit - {editItem.eid}</div>
                <div className="enq-popup-date">Update below</div>
              </div>
              <button className="enq-close-btn" onClick={function(){ setEditItem(null); }}><X size={16} /></button>
            </div>
            <div className="enq-edit-grid">
              <FormFields form={editForm} setForm={setEditForm} />
            </div>
            <div className="enq-popup-footer">
              <button className="enq-btn-primary" onClick={saveEdit}>Save Changes</button>
              <button className="enq-btn-secondary" onClick={function(){ setEditItem(null); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {addOpen && (
        <div className="enq-overlay" onClick={function(){ setAddOpen(false); }}>
          <div className="enq-popup enq-popup-wide" onClick={function(e){ e.stopPropagation(); }}>
            <div className="enq-popup-head">
              <div>
                <div className="enq-popup-eid">New {activeTab === "centre" ? "Centre" : "Campus"} Enquiry</div>
                <div className="enq-popup-date">Fill in details</div>
              </div>
              <button className="enq-close-btn" onClick={function(){ setAddOpen(false); }}><X size={16} /></button>
            </div>
            <div className="enq-edit-grid">
              <FormFields form={addForm} setForm={setAddForm} />
            </div>
            <div className="enq-popup-footer">
              <button className="enq-btn-primary" onClick={saveAdd}>Add Enquiry</button>
              <button className="enq-btn-secondary" onClick={function(){ setAddOpen(false); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="enq-overlay" onClick={function(){ setDeleteId(null); }}>
          <div className="enq-popup enq-popup-del" onClick={function(e){ e.stopPropagation(); }}>
            <div className="enq-del-icon"><Trash2 size={26} color="#ef4444" /></div>
            <div className="enq-popup-eid" style={{ marginBottom:8 }}>Delete Record?</div>
            <p className="enq-del-msg">This action cannot be undone.</p>
            <div className="enq-del-btns">
              <button className="enq-btn-secondary" onClick={function(){ setDeleteId(null); }}>Cancel</button>
              <button className="enq-btn-danger" onClick={function(){
                if (activeTab === "centre") setCentreRows(function(d){ return d.filter(function(r){ return r.id !== deleteId; }); });
                else setCampusRows(function(d){ return d.filter(function(r){ return r.id !== deleteId; }); });
                setDeleteId(null);
              }}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}