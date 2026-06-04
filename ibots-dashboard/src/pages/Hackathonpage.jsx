import { useState, useEffect } from "react";
import {
  Eye, Pencil, Trash2, X, Search,
  ChevronLeft, ChevronRight,
  Bot, User, Briefcase,
  ChevronDown, ArrowUpDown
} from "lucide-react";
import "./HackathonPage.css";

const PAY_COLORS = {
  Paid:    { background: "#e8f5e9", color: "#2e7d32" },
  Pending: { background: "#fff3e0", color: "#e65100" },
  Partial: { background: "#e3f2fd", color: "#1565c0" },
};

const SERVICE_COLORS = {
  "End-to-End Organization": { background: "#f3f0ff", color: "#6d28d9" },
  "Movable Store Support":   { background: "#fff7ed", color: "#c2410c" },
  "Technical Mentorship":    { background: "#ecfdf5", color: "#065f46" },
  "Sponsorship Management":  { background: "#fef9c3", color: "#854d0e" },
  "All Services":            { background: "#dbeafe", color: "#1e40af" },
};

const STATUS_COLORS = {
  Confirmed:  { background: "#dbeafe", color: "#1e40af" },
  Enquiries:  { background: "#f0f4fb", color: "#5a7aaa" },
};

// ← Define your PR team members here
const PR_OPTIONS = [
  "Not Assigned",
  "Srinithi",
  "Sharmila",
  "Angel",
  "Shakunthala",
];

const numVal = (s) => parseFloat((s || "0").replace(/[₹,]/g, "")) || 0;

export default function HackathonPage() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/hackathon')
      .then(r => r.json())
      .then(data => {
        const mapped = data.map((item, i) => ({
          id:         String(item._id),
          eid:        item.eid || `HK${1001 + i}`,
          date:       item.createdAt ? new Date(item.createdAt).toLocaleString('en-IN') : '—',
          name:       item.name || '',
          org:        item.organization || '',
          service:    item.servicesRequired || '—',
          phone:      item.phone || '',
          email:      item.email || '',
          location:   item.city || '',
          eventDate:  item.hackathonDate || '—',
          eventName:  '—',
          teamSize:   '—',
          website:    '—',
          payment:    'Pending',
          amount:     '₹0',
          assigned:   item.assignedPR || 'Not Assigned',  // ← from API
          pstatus:    'Enquiries',
          notes:      item.message || '',
          source:     item.source || '',
        }));
        setRows(mapped);
      })
      .catch(err => console.log('Fetch error:', err));
  }, []);

  const [query, setQuery]       = useState("");
  const [page, setPage]         = useState(1);
  const [viewItem, setViewItem] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deleteId, setDeleteId] = useState(null);

  const [filterService, setFilterService] = useState("All");
  const [filterPayment, setFilterPayment] = useState("All");
  const [filterStatus, setFilterStatus]   = useState("All");

  const [sortField, setSortField] = useState(null);
  const [sortDir, setSortDir]     = useState("asc");

  const PER = 8;

  const handleSort = (field) => {
    if (sortField === field) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("asc"); }
  };

  // Save assigned PR inline via PATCH
  const saveAssignedPR = (id, value) => {
    fetch(`http://192.168.29.145:5000/api/hackathon/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assignedPR: value }),
    }).catch(err => console.log('PATCH error:', err));
    setRows(d => d.map(r => r.id === id ? { ...r, assigned: value } : r));
  };

  let filtered = rows.filter(r =>
    ((r.name || '').toLowerCase().includes(query) ||
     (r.eid  || '').toLowerCase().includes(query) ||
     (r.org  || '').toLowerCase().includes(query)) &&
    (filterService === "All" || r.service === filterService) &&
    (filterPayment === "All" || r.payment === filterPayment) &&
    (filterStatus  === "All" || r.pstatus === filterStatus)
  );

  if (sortField) {
    filtered = [...filtered].sort((a, b) => {
      let aVal = sortField === "amount" ? numVal(a.amount) : (a[sortField] || "").toLowerCase();
      let bVal = sortField === "amount" ? numVal(b.amount) : (b[sortField] || "").toLowerCase();
      if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER));
  const slice      = filtered.slice((page - 1) * PER, page * PER);
  const filtTotal  = filtered.reduce((s, r) => s + numVal(r.amount), 0);
  const pageTotal  = slice.reduce((s, r) => s + numVal(r.amount), 0);

  const openEdit = (item) => { setEditItem(item); setEditForm({ ...item }); };
  const saveEdit = () => {
    fetch(`http://192.168.29.145:5000/api/hackathon/${editForm.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assignedPR: editForm.assigned, pstatus: editForm.pstatus }),
    }).catch(err => console.log('PATCH error:', err));
    setRows(d => d.map(r => r.id === editForm.id ? { ...editForm } : r));
    setEditItem(null);
  };

  const clearFilters = () => {
    setFilterService("All"); setFilterPayment("All"); setFilterStatus("All");
    setSortField(null); setPage(1);
  };

  const hasActiveFilter =
    filterService !== "All" || filterPayment !== "All" ||
    filterStatus !== "All" || sortField;

  const SortIcon = ({ field }) => (
    <ArrowUpDown size={12} className={`sort-icon ${sortField === field ? "sort-active" : ""}`} />
  );

  return (
    <div className="hk-root">

      <div className="hk-topbar">
        <div className="hk-top-left">
          <div className="hk-logo-mini"><Bot size={16} color="#fff" /></div>
          <span className="hk-page-title">Hackathon Support</span>
        </div>
        <span className="hk-signed-in">Signed in: admin@gmail.com</span>
      </div>

      <div className="hk-filter-bar">
        <div className="hk-filter-group">
          <label className="hk-filter-label">Service</label>
          <div className="hk-select-wrap">
            <select className="hk-select" value={filterService} onChange={e => { setFilterService(e.target.value); setPage(1); }}>
              {["All","End-to-End Organization","Movable Store Support","Technical Mentorship","Sponsorship Management","All Services"].map(v => <option key={v}>{v}</option>)}
            </select>
            <ChevronDown size={13} className="hk-select-icon" />
          </div>
        </div>

        <div className="hk-filter-group">
          <label className="hk-filter-label">Payment</label>
          <div className="hk-select-wrap">
            <select className="hk-select" value={filterPayment} onChange={e => { setFilterPayment(e.target.value); setPage(1); }}>
              {["All","Paid","Pending","Partial"].map(v => <option key={v}>{v}</option>)}
            </select>
            <ChevronDown size={13} className="hk-select-icon" />
          </div>
        </div>

        <div className="hk-filter-group">
          <label className="hk-filter-label">Status</label>
          <div className="hk-select-wrap">
            <select className="hk-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
              {["All","Confirmed","Enquiries"].map(v => <option key={v}>{v}</option>)}
            </select>
            <ChevronDown size={13} className="hk-select-icon" />
          </div>
        </div>

        <div className="hk-filter-group">
          <label className="hk-filter-label">Sort By</label>
          <div className="hk-sort-btns">
            {[["Name","name"],["Amount","amount"],["Date","date"]].map(([lbl, field]) => (
              <button key={field}
                className={`hk-sort-btn ${sortField === field ? "hk-sort-active" : ""}`}
                onClick={() => handleSort(field)}>
                {lbl}
                {sortField === field && <span className="hk-sort-dir">{sortDir === "asc" ? "↑" : "↓"}</span>}
              </button>
            ))}
          </div>
        </div>

        {hasActiveFilter && <button className="hk-clear-btn" onClick={clearFilters}>✕ Clear</button>}
      </div>

      <div className="hk-card">
        <div className="hk-card-head">
          <div className="hk-head-left">
            <span className="hk-head-title">Hackathon Support List</span>
            <span className="hk-badge">Total (Filtered): ₹{filtTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
            <span className="hk-badge">Total Value (Page): ₹{pageTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="hk-search-box">
            <Search size={14} color="rgba(255,255,255,0.5)" />
            <input placeholder="Search…" value={query}
              onChange={e => { setQuery(e.target.value.toLowerCase()); setPage(1); }}
              className="hk-search-input" />
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table className="hk-table">
            <thead>
              <tr>
                <th className="hk-th">Sr.</th>
                <th className="hk-th">Enquiry ID</th>
                <th className="hk-th trn-sortable" onClick={() => handleSort("name")}>
                  Name <SortIcon field="name" />
                </th>
                <th className="hk-th">Institution / Organisation</th>
                <th className="hk-th">Service</th>
                <th className="hk-th">Location</th>
                <th className="hk-th">Phone</th>
                <th className="hk-th">Source</th>
                <th className="hk-th">Submitted</th>
                <th className="hk-th">Assigned PR</th>   {/* ← new */}
                <th className="hk-th">Status</th>
                <th className="hk-th hk-th-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {slice.length === 0
                ? <tr><td colSpan={12} className="hk-no-data">No hackathon records found.</td></tr>
                : slice.map((r, i) => (
                  <tr key={r.id} className="hk-tr">
                    <td className="hk-td hk-sr">{(page - 1) * PER + i + 1}</td>
                    <td className="hk-td">
                      <span className="hk-eid" onClick={() => setViewItem(r)}>{r.eid}</span>
                    </td>
                    <td className="hk-td hk-name">{r.name}</td>
                    <td className="hk-td hk-org">{r.org || '—'}</td>
                    <td className="hk-td">
                      <span className="hk-service-badge" style={SERVICE_COLORS[r.service] || { background:"#f0f4fb", color:"#5a7aaa" }}>
                        {r.service}
                      </span>
                    </td>
                    <td className="hk-td">{r.location || '—'}</td>
                    <td className="hk-td">{r.phone || '—'}</td>
                    <td className="hk-td" style={{ fontSize: 11 }}>{r.source || '—'}</td>
                    <td className="hk-td" style={{ fontSize: 11, whiteSpace: "nowrap" }}>{r.date}</td>

                    {/* ← Inline PR dropdown */}
                    <td className="hk-td" style={{ minWidth: 140 }}>
                      <div className="hk-select-wrap" style={{ minWidth: 130 }}>
                        <select
                          className="hk-select"
                          value={r.assigned}
                          onChange={e => saveAssignedPR(r.id, e.target.value)}
                          style={{
                            fontSize: 11,
                            padding: "3px 22px 3px 8px",
                            color: r.assigned === "Not Assigned" ? "#9ca3af" : "#111827",
                            background: r.assigned === "Not Assigned" ? "#f9fafb" : "#eef2ff",
                            border: "1px solid #e5e7eb",
                            borderRadius: 6,
                            cursor: "pointer",
                          }}
                        >
                          {PR_OPTIONS.map(p => <option key={p}>{p}</option>)}
                        </select>
                        <ChevronDown size={11} className="hk-select-icon" />
                      </div>
                    </td>

                    <td className="hk-td">
                      <span className="hk-status-badge" style={STATUS_COLORS[r.pstatus] || {}}>{r.pstatus}</span>
                    </td>
                    <td className="hk-td hk-td-center">
                      <div className="hk-actions">
                        <button className="hk-act-view" onClick={() => setViewItem(r)}><Eye size={14} /></button>
                        <button className="hk-act-edit" onClick={() => openEdit(r)}><Pencil size={13} /></button>
                        <button className="hk-act-del" onClick={() => setDeleteId(r.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>

        <div className="hk-pager">
          <span className="hk-page-info">
            Showing {filtered.length ? (page - 1) * PER + 1 : 0}–{Math.min(page * PER, filtered.length)} of {filtered.length} entries
          </span>
          <div className="hk-page-btns">
            <button className="hk-page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}><ChevronLeft size={14} /></button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i + 1}
                className={`hk-page-btn${page === i + 1 ? " hk-page-btn-active" : ""}`}
                onClick={() => setPage(i + 1)}>{i + 1}</button>
            ))}
            <button className="hk-page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}><ChevronRight size={14} /></button>
          </div>
        </div>
      </div>

      {viewItem && (
        <div className="hk-overlay" onClick={() => setViewItem(null)}>
          <div className="hk-popup hk-popup-wide" onClick={e => e.stopPropagation()}>
            <div className="hk-popup-head">
              <div>
                <div className="hk-popup-eid">{viewItem.eid}</div>
                <div className="hk-popup-date">{viewItem.date}</div>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <span className="hk-service-badge" style={SERVICE_COLORS[viewItem.service] || {}}>
                  {viewItem.service}
                </span>
                <span className="hk-status-badge" style={STATUS_COLORS[viewItem.pstatus] || {}}>
                  {viewItem.pstatus}
                </span>
                <button className="hk-close-btn" onClick={() => setViewItem(null)}><X size={16} /></button>
              </div>
            </div>

            <div className="hk-popup-grid">
              <div className="hk-popup-sec">
                <div className="hk-sec-head">
                  <div className="hk-sec-icon"><User size={10} color="#fff" /></div>
                  Contact Details
                </div>
                {[
                  ["Name",        viewItem.name],
                  ["Phone",       viewItem.phone],
                  ["Email",       viewItem.email],
                  ["Location",    viewItem.location],
                  ["Source",      viewItem.source],
                  ["Assigned PR", viewItem.assigned],   // ← shown in view popup
                ].map(([lbl, val]) => (
                  <div key={lbl} className="hk-info-row">
                    <span className="hk-info-lbl">{lbl}</span>
                    <span className="hk-info-val">{val || '—'}</span>
                  </div>
                ))}
              </div>

              <div className="hk-popup-sec">
                <div className="hk-sec-head">
                  <div className="hk-sec-icon"><Briefcase size={10} color="#fff" /></div>
                  Organisation & Event
                </div>
                {[
                  ["Organisation", viewItem.org],
                  ["Event Date",   viewItem.eventDate],
                  ["Service",      viewItem.service],
                  ["Submitted",    viewItem.date],
                ].map(([lbl, val]) => (
                  <div key={lbl} className="hk-info-row">
                    <span className="hk-info-lbl">{lbl}</span>
                    <span className="hk-info-val">{val || '—'}</span>
                  </div>
                ))}
              </div>

              <div className="hk-popup-sec hk-popup-sec-notes">
                <div className="hk-sec-head">
                  <div className="hk-sec-icon"><Briefcase size={10} color="#fff" /></div>
                  Message / Requirements
                </div>
                <p className="hk-notes-text">{viewItem.notes || "—"}</p>
              </div>
            </div>

            <div className="hk-popup-footer">
              <button className="hk-btn-primary" onClick={() => { setViewItem(null); openEdit(viewItem); }}>
                <Pencil size={13} style={{ marginRight: 6 }} />Edit Record
              </button>
              <button className="hk-btn-secondary" onClick={() => setViewItem(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {editItem && (
        <div className="hk-overlay" onClick={() => setEditItem(null)}>
          <div className="hk-popup hk-popup-sm" onClick={e => e.stopPropagation()}>
            <div className="hk-popup-head">
              <div>
                <div className="hk-popup-eid">Edit — {editItem.eid}</div>
                <div className="hk-popup-date">Update details below</div>
              </div>
              <button className="hk-close-btn" onClick={() => setEditItem(null)}><X size={16} /></button>
            </div>
            <div className="hk-edit-grid">
              {[
                ["NAME",         "name",      "text"],
                ["PHONE",        "phone",     "tel"],
                ["EMAIL",        "email",     "email"],
                ["LOCATION",     "location",  "text"],
                ["ORGANISATION", "org",       "text"],
                ["EVENT DATE",   "eventDate", "text"],
                ["SERVICE",      "service",   "text"],
              ].map(([lbl, key, type]) => (
                <div key={key} className="hk-edit-field">
                  <label className="hk-edit-lbl">{lbl}</label>
                  <input type={type} value={editForm[key] || ""}
                    onChange={e => setEditForm(f => ({ ...f, [key]: e.target.value }))}
                    className="hk-edit-input" />
                </div>
              ))}

              {/* ← Assigned PR dropdown in edit modal */}
              <div className="hk-edit-field">
                <label className="hk-edit-lbl">ASSIGNED PR</label>
                <select
                  value={editForm.assigned || "Not Assigned"}
                  onChange={e => setEditForm(f => ({ ...f, assigned: e.target.value }))}
                  className="hk-edit-input"
                >
                  {PR_OPTIONS.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>

              <div className="hk-edit-field">
                <label className="hk-edit-lbl">ENQUIRY STATUS</label>
                <select value={editForm.pstatus || ""} onChange={e => setEditForm(f => ({ ...f, pstatus: e.target.value }))} className="hk-edit-input">
                  {["Confirmed","Enquiries"].map(v => <option key={v}>{v}</option>)}
                </select>
              </div>

              <div className="hk-edit-field hk-edit-field-full">
                <label className="hk-edit-lbl">NOTES</label>
                <textarea value={editForm.notes || ""} onChange={e => setEditForm(f => ({ ...f, notes: e.target.value }))} className="hk-edit-input hk-edit-textarea" rows={3} />
              </div>
            </div>
            <div className="hk-popup-footer">
              <button className="hk-btn-primary" onClick={saveEdit}>Save Changes</button>
              <button className="hk-btn-secondary" onClick={() => setEditItem(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="hk-overlay" onClick={() => setDeleteId(null)}>
          <div className="hk-popup hk-popup-del" onClick={e => e.stopPropagation()}>
            <div className="hk-del-icon"><Trash2 size={26} color="#ef4444" /></div>
            <div className="hk-popup-eid" style={{ marginBottom: 8 }}>Delete Record?</div>
            <p className="hk-del-msg">This action cannot be undone.</p>
            <div className="hk-del-btns">
              <button className="hk-btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="hk-btn-danger" onClick={() => { setRows(d => d.filter(r => r.id !== deleteId)); setDeleteId(null); }}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}