import { useState, useEffect } from "react";
import { Eye, Trash2, X, Search, ChevronLeft, ChevronRight, Bot, Pencil, Check } from "lucide-react";
import "./TrainingPage.css";

const STUDENT_COLORS = {
  School:  { background: "#fef9c3", color: "#854d0e" },
  College: { background: "#dbeafe", color: "#1e40af" },
  Other:   { background: "#f1f5f9", color: "#475569" },
};

export default function BookDemoPage() {
  const [rows, setRows]         = useState([]);
  const [loading, setLoading]   = useState(false);
  const [query, setQuery]       = useState("");
  const [page, setPage]         = useState(1);
  const [viewItem, setViewItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [editPR, setEditPR]     = useState(null);   // { id, value }
  const PER = 10;

  useEffect(() => {
    setLoading(true);
    fetch('http://localhost:5000/api/demo')
      .then(r => r.json())
      .then(data => {
        setRows(data.map(item => ({
          _id:                    item._id,
          eid:                    item.eid || '—',
          date:                   item.createdAt ? new Date(item.createdAt).toLocaleString('en-IN') : '—',
          name:                   item.name || '',
          type:                   item.type || 'School',
          phone:                  item.phone || '',
          email:                  item.email || '',
          city:                   item.city || '',
          institution:            item.institution || '',
          grade:                  item.grade || '',
          course:                 item.course || '',
          department:             item.department || '',
          interest:               item.interest || '',
          source:                 item.source || '',
          additionalRequirements: item.additionalRequirements || '',
          assignedPR:             item.assignedPR || '',
        })));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);
  const PR_OPTIONS = [
  "Not Assigned",
  "Srinithi",
  "Sharmila",
  "Angel",
  "Shakunthala",
];

  const savePR = (id) => {
    const value = editPR.value.trim();
    fetch(`http://localhost:5000/api/demo/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assignedPR: value }),
    });
    setRows(d => d.map(r => String(r._id) === String(id) ? { ...r, assignedPR: value } : r));
    setEditPR(null);
  };

  const filtered = rows.filter(r =>
    (r.name || '').toLowerCase().includes(query) ||
    (r.eid  || '').toLowerCase().includes(query) ||
    (r.institution || '').toLowerCase().includes(query)
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER));
  const slice      = filtered.slice((page - 1) * PER, page * PER);

  return (
    <div className="enq-root">
      <div className="enq-topbar">
        <div className="enq-top-left">
          <div className="enq-logo-mini"><Bot size={16} color="#fff" /></div>
          <span className="enq-page-title">Book Demo Sessions</span>
        </div>
        <span className="enq-signed-in">Signed in: admin@gmail.com</span>
      </div>

      <div className="enq-card">
        <div className="enq-card-head">
          <div className="enq-head-left">
            <span className="enq-head-title">Demo Enquiries</span>
            <span className="enq-badge">{filtered.length} Records</span>
          </div>
          <div className="enq-search-box">
            <Search size={14} color="rgba(255,255,255,0.5)" />
            <input placeholder="Search…" value={query}
              onChange={e => { setQuery(e.target.value.toLowerCase()); setPage(1); }}
              className="enq-search-input" />
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table className="enq-table">
            <thead>
              <tr>
                <th className="enq-th">Sr.</th>
                <th className="enq-th">ID</th>
                <th className="enq-th">Name</th>
                <th className="enq-th">Type</th>
                <th className="enq-th">Phone</th>
                <th className="enq-th">Email</th>
                <th className="enq-th">Institution</th>
                <th className="enq-th">Year</th>
                <th className="enq-th">Course</th>
                <th className="enq-th">Department</th>
                <th className="enq-th">City</th>
                <th className="enq-th">Source</th>
                <th className="enq-th">Submitted</th>       {/* ← moved before Actions */}
                <th className="enq-th">Assigned PR</th>     {/* ← new */}
                <th className="enq-th enq-th-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? <tr><td colSpan={15} className="enq-no-data">Loading…</td></tr>
                : slice.length === 0
                ? <tr><td colSpan={15} className="enq-no-data">No demo enquiries found.</td></tr>
                : slice.map((r, i) => (
                  <tr key={String(r._id)} className="enq-tr">
                    <td className="enq-td enq-sr">{(page-1)*PER+i+1}</td>
                    <td className="enq-td"><span className="enq-eid" onClick={() => setViewItem(r)}>{r.eid}</span></td>
                    <td className="enq-td enq-name">{r.name}</td>
                    <td className="enq-td">
                      <span className="trn-student-badge" style={STUDENT_COLORS[r.type] || {}}>
                        {r.type}
                      </span>
                    </td>
                    <td className="enq-td enq-plain">{r.phone}</td>
                    <td className="enq-td enq-plain" style={{ fontSize: 11 }}>{r.email}</td>
                    <td className="enq-td enq-plain">{r.institution || '—'}</td>
                    <td className="enq-td enq-plain">{r.grade || '—'}</td>
                    <td className="enq-td enq-plain">{r.course || '—'}</td>
                    <td className="enq-td enq-plain">{r.department || '—'}</td>
                    <td className="enq-td enq-plain">{r.city || '—'}</td>
                    <td className="enq-td enq-plain" style={{ fontSize: 11 }}>{r.source || '—'}</td>

                    {/* ← Date now properly before Actions */}
                    <td className="enq-td enq-plain" style={{ fontSize: 11, whiteSpace: "nowrap" }}>{r.date}</td>

                    {/* ← Assigned PR inline edit */}
                    <td className="enq-td enq-plain" style={{ minWidth: 130 }}>
                      {editPR?.id === String(r._id) ? (
                        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                          <input
                            autoFocus
                            value={editPR.value}
                            onChange={e => setEditPR(p => ({ ...p, value: e.target.value }))}
                            onKeyDown={e => { if (e.key === 'Enter') savePR(r._id); if (e.key === 'Escape') setEditPR(null); }}
                            style={{
                              fontSize: 12, padding: "2px 6px", border: "1px solid #6366f1",
                              borderRadius: 4, outline: "none", width: 90,
                            }}
                          />
                          <button
                            onClick={() => savePR(r._id)}
                            style={{ background: "#6366f1", border: "none", borderRadius: 4, padding: "3px 6px", cursor: "pointer" }}
                          >
                            <Check size={12} color="#fff" />
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <span style={{ fontSize: 12, color: r.assignedPR ? "#111827" : "#9ca3af" }}>
                            {r.assignedPR || 'Not assigned'}
                          </span>
                          <button
                            className="enq-act-view"
                            onClick={() => setEditPR({ id: String(r._id), value: r.assignedPR })}
                            title="Edit PR"
                          >
                            <Pencil size={12} />
                          </button>
                        </div>
                      )}
                    </td>

                    <td className="enq-td enq-td-center">
                      <div className="enq-actions">
                        <button className="enq-act-view" onClick={() => setViewItem(r)}><Eye size={14} /></button>
                        <button className="enq-act-del" onClick={() => setDeleteId(r._id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>

        <div className="enq-pager">
          <span className="enq-page-info">
            Showing {filtered.length ? (page-1)*PER+1 : 0}–{Math.min(page*PER, filtered.length)} of {filtered.length}
          </span>
          <div className="enq-page-btns">
            <button className="enq-page-btn" disabled={page===1} onClick={() => setPage(p=>p-1)}><ChevronLeft size={14}/></button>
            {Array.from({length: totalPages}, (_, i) => (
              <button key={i+1} className={`enq-page-btn${page===i+1?" enq-page-btn-active":""}`} onClick={() => setPage(i+1)}>{i+1}</button>
            ))}
            <button className="enq-page-btn" disabled={page===totalPages} onClick={() => setPage(p=>p+1)}><ChevronRight size={14}/></button>
          </div>
        </div>
      </div>

      {viewItem && (
        <div className="enq-overlay" onClick={() => setViewItem(null)}>
          <div className="enq-popup" onClick={e => e.stopPropagation()} style={{ maxWidth: 520, width: "95%" }}>
            <div className="enq-popup-head">
              <div>
                <div className="enq-popup-eid">{viewItem.eid} — {viewItem.name}</div>
                <div className="enq-popup-date">{viewItem.date}</div>
              </div>
              <button className="enq-close-btn" onClick={() => setViewItem(null)}><X size={16}/></button>
            </div>

            <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                ["Name",                    viewItem.name],
                ["Type",                    viewItem.type],
                ["Phone",                   viewItem.phone],
                ["Email",                   viewItem.email],
                ["City",                    viewItem.city],
                ["Institution",             viewItem.institution],
                ["Grade",                   viewItem.grade],
                ["Course",                  viewItem.course],
                ["Department",              viewItem.department],
                ["Interest",                viewItem.interest],
                ["Source",                  viewItem.source],
                ["Additional Requirements", viewItem.additionalRequirements],
                ["Assigned PR",             viewItem.assignedPR],
                ["Submitted",               viewItem.date],
              ].map(([l, v]) => (
                <div key={l} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <span style={{ minWidth: 160, fontWeight: 600, fontSize: 13, color: "#6b7280", flexShrink: 0 }}>{l}</span>
                  <span style={{ fontSize: 13, color: "#111827", wordBreak: "break-word", flex: 1 }}>{v || '—'}</span>
                </div>
              ))}
            </div>

            <div className="enq-popup-footer">
              <button className="enq-btn-secondary" onClick={() => setViewItem(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="enq-overlay" onClick={() => setDeleteId(null)}>
          <div className="enq-popup enq-popup-del" onClick={e => e.stopPropagation()}>
            <div className="enq-del-icon"><Trash2 size={26} color="#ef4444"/></div>
            <div className="enq-popup-eid" style={{ marginBottom: 8 }}>Delete Record?</div>
            <p className="enq-del-msg">This action cannot be undone.</p>
            <div className="enq-del-btns">
              <button className="enq-btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="enq-btn-danger" onClick={() => {
                fetch(`http://192.168.29.145:5000/api/demo/${deleteId}`, { method: 'DELETE' });
                setRows(d => d.filter(r => String(r._id) !== String(deleteId)));
                setDeleteId(null);
              }}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}