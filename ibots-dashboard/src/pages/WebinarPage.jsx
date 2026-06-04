import { useState, useEffect } from "react";
import { Eye, Trash2, X, Search, ChevronLeft, ChevronRight, Bot } from "lucide-react";
import "./TrainingPage.css";

const STUDENT_COLORS = {
  School:  { background: "#fef9c3", color: "#854d0e" },
  College: { background: "#dbeafe", color: "#1e40af" },
  Other:   { background: "#f1f5f9", color: "#475569" },
};

export default function WebinarPage() {
  const [rows, setRows]         = useState([]);
  const [loading, setLoading]   = useState(false);
  const [query, setQuery]       = useState("");
  const [page, setPage]         = useState(1);
  const [viewItem, setViewItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const PER = 10;

  useEffect(() => {
    setLoading(true);
    fetch('http://localhost:5000/api/webinar')
      .then(r => r.json())
      .then(data => {
        setRows(data.map(item => ({
          _id:         item._id,
          eid:         item.eid || '—',
          date:        item.createdAt ? new Date(item.createdAt).toLocaleString('en-IN') : '—',
          name:        item.name || '',
          type:        item.type || 'School',
          phone:       item.phone || '',
          email:       item.email || '',
          city:        item.city || '',
          institution: item.institution || '',
          interest:    item.interest || '',
          source:      item.source || '',
        })));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = rows.filter(r =>
    (r.name || '').toLowerCase().includes(query) ||
    (r.eid  || '').toLowerCase().includes(query)
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER));
  const slice      = filtered.slice((page - 1) * PER, page * PER);

  return (
    <div className="enq-root">
      <div className="enq-topbar">
        <div className="enq-top-left">
          <div className="enq-logo-mini"><Bot size={16} color="#fff" /></div>
          <span className="enq-page-title">Webinar Registrations</span>
        </div>
        <span className="enq-signed-in">Signed in: admin@gmail.com</span>
      </div>

      <div className="enq-card">
        <div className="enq-card-head">
          <div className="enq-head-left">
            <span className="enq-head-title">Webinar Registrations</span>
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
                <th className="enq-th">City</th>
                <th className="enq-th">Interest</th>
                <th className="enq-th">Source</th>
                <th className="enq-th">Submitted</th>
                <th className="enq-th enq-th-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? <tr><td colSpan={12} className="enq-no-data">Loading…</td></tr>
                : slice.length === 0
                ? <tr><td colSpan={12} className="enq-no-data">No webinar registrations found.</td></tr>
                : slice.map((r, i) => (
                  <tr key={String(r._id)} className="enq-tr">
                    <td className="enq-td enq-sr">{(page-1)*PER+i+1}</td>
                    <td className="enq-td"><span className="enq-eid" onClick={() => setViewItem(r)}>{r.eid}</span></td>
                    <td className="enq-td enq-name">{r.name}</td>
                    <td className="enq-td">
                      <span className="trn-student-badge" style={STUDENT_COLORS[r.type] || {}}>{r.type}</span>
                    </td>
                    <td className="enq-td enq-plain">{r.phone}</td>
                    <td className="enq-td enq-plain" style={{ fontSize: 11 }}>{r.email}</td>
                    <td className="enq-td enq-plain">{r.institution || '—'}</td>
                    <td className="enq-td enq-plain">{r.city || '—'}</td>
                    <td className="enq-td enq-plain">{r.interest || '—'}</td>
                    <td className="enq-td enq-plain" style={{ fontSize: 11 }}>{r.source || '—'}</td>
                    <td className="enq-td enq-plain" style={{ fontSize: 11, whiteSpace: "nowrap" }}>{r.date}</td>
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
          <div className="enq-popup" onClick={e => e.stopPropagation()}>
            <div className="enq-popup-head">
              <div>
                <div className="enq-popup-eid">{viewItem.eid} — {viewItem.name}</div>
                <div className="enq-popup-date">{viewItem.date}</div>
              </div>
              <button className="enq-close-btn" onClick={() => setViewItem(null)}><X size={16}/></button>
            </div>
            <div style={{ padding: "20px 24px" }}>
              {[
                ["Name", viewItem.name], ["Type", viewItem.type], ["Phone", viewItem.phone],
                ["Email", viewItem.email], ["City", viewItem.city], ["Institution", viewItem.institution],
                ["Interest", viewItem.interest], ["Source", viewItem.source], ["Submitted", viewItem.date],
              ].map(([l, v]) => (
                <div key={l} className="enq-info-row">
                  <span className="enq-info-lbl">{l}</span>
                  <span className="enq-info-val">{v || '—'}</span>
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
                fetch(`http://192.168.29.145:5000/api/webinar/${deleteId}`, { method: 'DELETE' });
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