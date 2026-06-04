import { useState, useEffect } from "react";
import {
  Eye, Pencil, Trash2, X, Search,
  ChevronLeft, ChevronRight,
  Bot, MapPin, Phone, Mail, Users, Monitor,
  ChevronDown, ArrowUpDown, Plus, Microscope, Building2
} from "lucide-react";
import "./LabSetup.css";
import "./TrainingPage.css";

const STUDENT_TYPE_COLORS = {
  School:  { background: "#fef9c3", color: "#854d0e" },
  College: { background: "#dbeafe", color: "#1e40af" },
};
const LAB_TYPE_COLORS = {
  "Computer":            { background: "#f3f0ff", color: "#6d28d9" },
  "Research":            { background: "#fff7ed", color: "#c2410c" },
  "AI / ML":             { background: "#e0f7fa", color: "#006064" },
  "Digital":             { background: "#f0fdf4", color: "#166534" },
  "STEM Lab":            { background: "#fef3c7", color: "#92400e" },
  "Robotics Lab":        { background: "#ffe4e6", color: "#9f1239" },
  "Innovation Lab":      { background: "#e0f2fe", color: "#075985" },
  "ATL Lab":             { background: "#f0fdf4", color: "#14532d" },
  "Drone Lab":           { background: "#fdf4ff", color: "#7e22ce" },
  "IoT,IIOT & AIOT Lab": { background: "#fff7ed", color: "#9a3412" },
  "AICTE Idea Lab":      { background: "#ecfdf5", color: "#065f46" },
  "Customised Lab":      { background: "#f8fafc", color: "#334155" },
};
const CALL_STATUS_COLORS = {
  "Called":        { background: "#e8f5e9", color: "#2e7d32" },
  "Not Called":    { background: "#ffeef0", color: "#c62828" },
  "Callback":      { background: "#e3f2fd", color: "#1565c0" },
  "Not Reachable": { background: "#fff8e1", color: "#f57f17" },
};

const pct = (avail, total) => total ? Math.round(((total - avail) / total) * 100) : 0;

const EMPTY_FORM = {
  enquiryId: "", date: "", studentType: "School",
  organisation: "", institution: "", labName: "",
  contactPerson: "", phone: "", email: "",
  address: "", city: "", state: "", pincode: "", mapLink: "",
  totalSeats: "", equipment: [], labType: "STEM Lab",
  connectivity: "", availableDays: "", availableHours: "",
  remarks: "", source: "", assignedPR: "", callStatus: "",
  packageLabel: "", packagePrice: "",
};

export default function LabSetup() {
  var [rows, setRows]       = useState([]);
  var [loading, setLoading] = useState(false);

  useEffect(function() {
    setLoading(true);
    fetch("http://localhost:5000/api/lab")
      .then(function(r){ return r.json(); })
      .then(function(data) {
        var chronological = data.slice().sort(function(a, b) {
          return new Date(a.createdAt) - new Date(b.createdAt);
        });
        var mapped = chronological.map(function(item) {
          return {
            _id:            item._id,
            enquiryId:      item.eid || ("LB" + String(item._id).slice(-4)),
            date:           item.createdAt ? new Date(item.createdAt).toLocaleString("en-IN") : "—",
            studentType:    item.studentType || (item.orgType && item.orgType.toLowerCase().includes("school") ? "School" : "College"),
            organisation:   item.organisation || item.institution || "",
            labName:        item.labName || item.institution || "",
            orgType:        item.orgType || "",
            labType:        item.labType || item.lab_type || "",
            packageLabel:   item.packageLabel || "",
            packagePrice:   item.packagePrice || "",
            contactPerson:  item.contactPerson || item.name || "",
            designation:    item.designation || "",
            phone:          item.phone || "",
            email:          item.email || "",
            address:        item.address || "",
            city:           item.city || "",
            state:          item.state || "",
            pincode:        item.pincode || "",
            mapLink:        item.mapLink || "",
            totalSeats:     item.totalSeats || 0,
            availableSeats: item.availableSeats || 0,
            equipment:      item.equipment || [],
            connectivity:   item.connectivity || "",
            availableDays:  item.availableDays || "",
            availableHours: item.availableHours || "",
            remarks:        item.remarks || item.requirement || item.requirements || item.message || item.customMessage || "",
            source:         item.source || "—",
            assignedPR:     item.assignedPR || "—",
            callStatus:     item.callStatus || "—",
          };
        });
        setRows(mapped.reverse());
        setLoading(false);
      })
      .catch(function(){ setLoading(false); });
  }, []);

  var [query, setQuery]       = useState("");
  var [page, setPage]         = useState(1);
  var [viewItem, setViewItem] = useState(null);
  var [editItem, setEditItem] = useState(null);
  var [editForm, setEditForm] = useState({});
  var [deleteId, setDeleteId] = useState(null);
  var [addOpen, setAddOpen]   = useState(false);
  var [addForm, setAddForm]   = useState(Object.assign({}, EMPTY_FORM));

  var [filterStudentType, setFilterStudentType] = useState("All");
  var [filterLabType, setFilterLabType]         = useState("All");
  var [filterCallStatus, setFilterCallStatus]   = useState("All");
  var [sortField, setSortField]                 = useState(null);
  var [sortDir, setSortDir]                     = useState("asc");
  var PER = 8;

  function handleSort(field) {
    if (sortField === field) setSortDir(function(d){ return d === "asc" ? "desc" : "asc"; });
    else { setSortField(field); setSortDir("asc"); }
  }

  var filtered = rows.filter(function(r) {
    return (
      (r.labName || "").toLowerCase().indexOf(query) !== -1 ||
      (r.enquiryId || "").toLowerCase().indexOf(query) !== -1 ||
      (r.organisation || "").toLowerCase().indexOf(query) !== -1
    ) &&
    (filterStudentType === "All" || r.studentType === filterStudentType) &&
    (filterLabType     === "All" || r.labType     === filterLabType) &&
    (filterCallStatus  === "All" || r.callStatus  === filterCallStatus);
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

  function openEdit(item) {
    setEditItem(item);
    setEditForm(Object.assign({}, item, { equipment: (item.equipment || []).slice() }));
  }

  function saveEdit() {
    setRows(function(d){ return d.map(function(r){ return r._id === editForm._id ? Object.assign({}, editForm) : r; }); });
    setEditItem(null);
  }

  function saveAdd() {
    var newRow = Object.assign({}, addForm, {
      _id: "l" + Date.now(),
      date: new Date().toLocaleString("en-IN"),
      equipment: typeof addForm.equipment === "string"
        ? addForm.equipment.split(",").map(function(s){ return s.trim(); }).filter(Boolean)
        : addForm.equipment,
      totalSeats: Number(addForm.totalSeats) || 0,
    });
    setRows(function(d){ return [newRow].concat(d); });
    setAddOpen(false);
    setAddForm(Object.assign({}, EMPTY_FORM));
  }

  function clearFilters() {
    setFilterStudentType("All"); setFilterLabType("All");
    setFilterCallStatus("All"); setSortField(null); setPage(1);
  }

  var hasFilter = filterStudentType !== "All" || filterLabType !== "All" ||
                  filterCallStatus !== "All" || !!sortField;

  function renderSortIcon(field) {
    return (
      <ArrowUpDown size={12} style={{ marginLeft:4, opacity: sortField === field ? 1 : 0.4 }} />
    );
  }

  function EF(props) {
    var lbl = props.lbl; var k = props.k; var type = props.type || "text";
    var form = props.form; var setForm = props.setForm;
    return (
      <div className="enq-edit-field">
        <label className="enq-edit-lbl">{lbl}</label>
        <input type={type} value={form[k] || ""}
          onChange={function(e){ setForm(function(f){ return Object.assign({}, f, { [k]: e.target.value }); }); }}
          className="enq-edit-input" />
      </div>
    );
  }

  function ES(props) {
    var lbl = props.lbl; var k = props.k; var opts = props.opts;
    var form = props.form; var setForm = props.setForm;
    return (
     <ES lbl="ASSIGNED (PR)" k="assignedPR"
  opts={["—","Srinithi","Sharmila","Angel","Shakunthala"]}
  form={form} setForm={setForm} />
    );
  }

  function CommonFields(props) {
    var form = props.form; var setForm = props.setForm;
    return (
      <div>
        <EF lbl="ENQUIRY ID"     k="enquiryId"    form={form} setForm={setForm} />
        <EF lbl="ORGANISATION"   k="organisation" form={form} setForm={setForm} />
        <EF lbl="INSTITUTION"    k="institution"  form={form} setForm={setForm} />
        <EF lbl="LAB TYPE"       k="labType"      form={form} setForm={setForm} />
        <EF lbl="PACKAGE"        k="packageLabel" form={form} setForm={setForm} />
        <EF lbl="PACKAGE COST"   k="packagePrice" form={form} setForm={setForm} />
        <ES lbl="STUDENT TYPE"   k="studentType"  opts={["School","College"]} form={form} setForm={setForm} />
        <EF lbl="CONTACT PERSON" k="contactPerson" form={form} setForm={setForm} />
        <EF lbl="DESIGNATION"    k="designation"  form={form} setForm={setForm} />
        <EF lbl="PHONE"          k="phone"  type="tel"   form={form} setForm={setForm} />
        <EF lbl="EMAIL"          k="email"  type="email" form={form} setForm={setForm} />
        <EF lbl="ADDRESS"        k="address"      form={form} setForm={setForm} />
        <EF lbl="CITY"           k="city"         form={form} setForm={setForm} />
        <div className="enq-edit-field">
          <label className="enq-edit-lbl">SOURCE</label>
          <input value={form.source || "—"} className="enq-edit-input" readOnly
            style={{ background:"#f1f5f9", color:"#64748b", cursor:"not-allowed" }} />
        </div>
        <div className="enq-edit-field">
          <label className="enq-edit-lbl">ASSIGNED (PR)</label>
          <input value={form.assignedPR || "—"} className="enq-edit-input" readOnly
            style={{ background:"#f1f5f9", color:"#64748b", cursor:"not-allowed" }} />
        </div>
        <ES lbl="CALL STATUS" k="callStatus"
          opts={["—","Called","Not Called","Callback","Not Reachable"]}
          form={form} setForm={setForm} />
        <div className="enq-edit-field" style={{ gridColumn:"1 / -1" }}>
          <label className="enq-edit-lbl">EQUIPMENT (comma-separated)</label>
          <input
            value={Array.isArray(form.equipment) ? form.equipment.join(", ") : form.equipment || ""}
            onChange={function(e){ setForm(function(f){ return Object.assign({}, f, { equipment: e.target.value }); }); }}
            className="enq-edit-input" />
        </div>
        <div className="enq-edit-field" style={{ gridColumn:"1 / -1" }}>
          <label className="enq-edit-lbl">MESSAGE / REQUIREMENTS</label>
          <input value={form.remarks || ""}
            onChange={function(e){ setForm(function(f){ return Object.assign({}, f, { remarks: e.target.value }); }); }}
            className="enq-edit-input" />
        </div>
      </div>
    );
  }

  return (
    <div className="enq-root">

      <div className="enq-topbar">
        <div className="enq-top-left">
          <div className="enq-logo-mini"><Bot size={16} color="#fff" /></div>
          <span className="enq-page-title">Lab Setup</span>
        </div>
        <span className="enq-signed-in">Signed in: admin@gmail.com</span>
      </div>

      <div className="trn-filter-bar">
        <div className="trn-filter-group">
          <label className="trn-filter-label">Student</label>
          <div className="trn-select-wrap">
            <select className="trn-select" value={filterStudentType}
              onChange={function(e){ setFilterStudentType(e.target.value); setPage(1); }}>
              {["All","School","College"].map(function(v){ return <option key={v}>{v}</option>; })}
            </select>
            <ChevronDown size={13} className="trn-select-icon" />
          </div>
        </div>
        <div className="trn-filter-group">
          <label className="trn-filter-label">Lab Type</label>
          <div className="trn-select-wrap">
            <select className="trn-select" value={filterLabType}
              onChange={function(e){ setFilterLabType(e.target.value); setPage(1); }}>
              {["All","STEM Lab","Robotics Lab","Innovation Lab","ATL Lab",
                "Drone Lab","IoT,IIOT & AIOT Lab","AICTE Idea Lab","Customised Lab",
                "Computer","Research","AI / ML","Digital"].map(function(v){ return <option key={v}>{v}</option>; })}
            </select>
            <ChevronDown size={13} className="trn-select-icon" />
          </div>
        </div>
        <div className="trn-filter-group">
          <label className="trn-filter-label">Call Status</label>
          <div className="trn-select-wrap">
            <select className="trn-select" value={filterCallStatus}
              onChange={function(e){ setFilterCallStatus(e.target.value); setPage(1); }}>
              {["All","Called","Not Called","Callback","Not Reachable"].map(function(v){ return <option key={v}>{v}</option>; })}
            </select>
            <ChevronDown size={13} className="trn-select-icon" />
          </div>
        </div>
        <div className="trn-filter-group">
          <label className="trn-filter-label">Sort By</label>
          <div className="trn-sort-btns">
            {[["Lab Name","labName"],["Organisation","organisation"],["Assigned","assignedPR"]].map(function(pair) {
              var lbl = pair[0]; var field = pair[1];
              return (
                <button key={field}
                  className={"trn-sort-btn" + (sortField === field ? " trn-sort-active" : "")}
                  onClick={function(){ handleSort(field); }}>
                  {lbl}
                  {sortField === field && <span className="trn-sort-dir">{sortDir === "asc" ? "+" : "-"}</span>}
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
            <span className="enq-head-title">Lab Setup List</span>
            <span className="enq-badge">{filtered.length} Lab{filtered.length !== 1 ? "s" : ""}</span>
          </div>
          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
            <button className="lab-add-btn" onClick={function(){ setAddOpen(true); }}>
              <Plus size={14} /> Add Lab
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
                <th className="enq-th">Enquiry ID</th>
                <th className="enq-th">Student</th>
                <th className="enq-th">Org Type</th>
                <th className="enq-th trn-sortable" onClick={function(){ handleSort("organisation"); }}>
                  Organisation {renderSortIcon("organisation")}
                </th>
                <th className="enq-th">Submitted</th>
                <th className="enq-th">Lab Type</th>
                <th className="enq-th">Package</th>
                <th className="enq-th">Cost</th>
                <th className="enq-th">Designation</th>
                <th className="enq-th">City</th>
                <th className="enq-th trn-sortable" onClick={function(){ handleSort("assignedPR"); }}>
                  Assigned (PR) {renderSortIcon("assignedPR")}
                </th>
                <th className="enq-th">Call Status</th>
                <th className="enq-th enq-th-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={14} className="enq-no-data">Loading labs...</td></tr>
              ) : slice.length === 0 ? (
                <tr><td colSpan={14} className="enq-no-data">No lab records found.</td></tr>
              ) : slice.map(function(r, i) {
                return (
                  <tr key={r._id} className="enq-tr">
                    <td className="enq-td enq-sr">{(page - 1) * PER + i + 1}</td>
                    <td className="enq-td">
                      <span className="enq-eid" onClick={function(){ setViewItem(r); }}>{r.enquiryId}</span>
                    </td>
                    <td className="enq-td">
                      <span className="trn-student-badge" style={STUDENT_TYPE_COLORS[r.studentType] || {}}>
                        {r.studentType || "—"}
                      </span>
                    </td>
                    <td className="enq-td enq-plain" style={{ fontSize:11 }}>{r.orgType || "—"}</td>
                    <td className="enq-td enq-name">{r.organisation || "—"}</td>
                    <td className="enq-td enq-plain" style={{ fontSize:11, color:"#64748b", whiteSpace:"nowrap" }}>{r.date}</td>
                    <td className="enq-td">
                      <span className="lab-status-badge" style={LAB_TYPE_COLORS[r.labType] || { background:"#f1f5f9", color:"#475569" }}>
                        {r.labType || "—"}
                      </span>
                    </td>
                    <td className="enq-td enq-plain">
                      <span style={{ background:"#f3f0ff", color:"#6d28d9", borderRadius:20, padding:"3px 8px", fontSize:11, fontWeight:600 }}>
                        {r.packageLabel || "—"}
                      </span>
                    </td>
                    <td className="enq-td enq-plain" style={{ fontWeight:700, color:"#059669", fontSize:13 }}>
                      {r.packagePrice || "—"}
                    </td>
                    <td className="enq-td enq-plain">{r.designation || "—"}</td>
                    <td className="enq-td enq-plain">{r.city || "—"}</td>
                    <td className="enq-td enq-plain" style={{ fontWeight:600, color:"#2a3f6a" }}>{r.assignedPR || "—"}</td>
                    <td className="enq-td">
                      <span className="lab-status-badge"
                        style={CALL_STATUS_COLORS[r.callStatus] || { background:"#f1f5f9", color:"#475569" }}>
                        {r.callStatus || "—"}
                      </span>
                    </td>
                    <td className="enq-td enq-td-center">
                      <div className="enq-actions">
                        <button className="enq-act-view" onClick={function(){ setViewItem(r); }}><Eye size={14} /></button>
                        <button className="enq-act-edit" onClick={function(){ openEdit(r); }}><Pencil size={13} /></button>
                        <button className="enq-act-del" onClick={function(){ setDeleteId(r._id); }}><Trash2 size={13} /></button>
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
            Showing {filtered.length ? (page - 1) * PER + 1 : 0}
            {" - "}{Math.min(page * PER, filtered.length)} of {filtered.length} entries
          </span>
          <div className="enq-page-btns">
            <button className="enq-page-btn" disabled={page === 1}
              onClick={function(){ setPage(function(p){ return p - 1; }); }}>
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
            <button className="enq-page-btn" disabled={page === totalPages}
              onClick={function(){ setPage(function(p){ return p + 1; }); }}>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {viewItem && (
        <div className="enq-overlay" onClick={function(){ setViewItem(null); }}>
          <div className="enq-popup enq-popup-wide" onClick={function(e){ e.stopPropagation(); }}>
            <div className="enq-popup-head">
              <div>
                <div className="enq-popup-eid">{viewItem.enquiryId} - {viewItem.labName || "Lab"}</div>
                <div className="enq-popup-date">{viewItem.date}</div>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <span className="trn-student-badge" style={STUDENT_TYPE_COLORS[viewItem.studentType] || {}}>
                  {viewItem.studentType || "—"}
                </span>
                <span className="lab-status-badge"
                  style={CALL_STATUS_COLORS[viewItem.callStatus] || { background:"#f1f5f9", color:"#475569" }}>
                  {viewItem.callStatus || "—"}
                </span>
                <button className="enq-close-btn" onClick={function(){ setViewItem(null); }}><X size={16} /></button>
              </div>
            </div>
            <div className="lab-detail-grid">

              <div className="enq-popup-sec">
                <div className="enq-sec-head">
                  <div className="enq-sec-icon"><Building2 size={10} color="#fff" /></div>
                  Organisation and Contact
                </div>
                {[
                  ["Organisation",  viewItem.organisation],
                  ["Org Type",      viewItem.orgType],
                  ["Contact",       viewItem.contactPerson],
                  ["Designation",   viewItem.designation],
                  ["Source",        viewItem.source],
                  ["Assigned (PR)", viewItem.assignedPR],
                  ["Call Status",   viewItem.callStatus],
                ].map(function(row) {
                  return (
                    <div key={row[0]} className="enq-info-row">
                      <span className="enq-info-lbl">{row[0]}</span>
                      <span className="enq-info-val">{row[1] || "—"}</span>
                    </div>
                  );
                })}
                <div className="enq-info-row">
                  <span className="enq-info-lbl">Phone</span>
                  <span className="enq-info-val">
                    <Phone size={11} style={{ marginRight:4, verticalAlign:"middle" }} />
                    {viewItem.phone || "—"}
                  </span>
                </div>
                <div className="enq-info-row">
                  <span className="enq-info-lbl">Email</span>
                  <span className="enq-info-val">
                    <Mail size={11} style={{ marginRight:4, verticalAlign:"middle" }} />
                    {viewItem.email || "—"}
                  </span>
                </div>
              </div>

              <div className="enq-popup-sec">
                <div className="enq-sec-head">
                  <div className="enq-sec-icon"><MapPin size={10} color="#fff" /></div>
                  Location
                </div>
                {[
                  ["Address", viewItem.address],
                  ["City",    viewItem.city],
                  ["State",   viewItem.state],
                  ["Pincode", viewItem.pincode],
                ].map(function(row) {
                  return (
                    <div key={row[0]} className="enq-info-row">
                      <span className="enq-info-lbl">{row[0]}</span>
                      <span className="enq-info-val">{row[1] || "—"}</span>
                    </div>
                  );
                })}
                {viewItem.mapLink && (
                  <a className="lab-map-link" href={viewItem.mapLink} target="_blank" rel="noreferrer">
                    <MapPin size={12} /> View on Map
                  </a>
                )}
              </div>

              <div className="enq-popup-sec">
                <div className="enq-sec-head">
                  <div className="enq-sec-icon"><Microscope size={10} color="#fff" /></div>
                  Lab Details
                </div>
                {[
                  ["Lab Name",    viewItem.labName],
                  ["Lab Type",    viewItem.labType],
                  ["Package",     viewItem.packageLabel],
                  ["Cost",        viewItem.packagePrice],
                  ["Days",        viewItem.availableDays],
                  ["Hours",       viewItem.availableHours],
                  ["Submitted",   viewItem.date],
                ].map(function(row) {
                  return (
                    <div key={row[0]} className="enq-info-row">
                      <span className="enq-info-lbl">{row[0]}</span>
                      <span className="enq-info-val" style={row[0] === "Cost" ? { fontWeight:700, color:"#059669" } : {}}>
                        {row[1] || "—"}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="enq-popup-sec">
                <div className="enq-sec-head">
                  <div className="enq-sec-icon"><Users size={10} color="#fff" /></div>
                  Capacity and Equipment
                </div>
                <div className="enq-info-row">
                  <span className="enq-info-lbl">Total Seats</span>
                  <span className="enq-info-val enq-info-amount">{viewItem.totalSeats || 0}</span>
                </div>
                <div className="lab-capacity-bar-wrap" style={{ marginBottom:12 }}>
                  <div className="lab-capacity-bar-bg">
                    <div className="lab-capacity-bar-fill"
                      style={{ width: pct(viewItem.availableSeats, viewItem.totalSeats) + "%" }} />
                  </div>
                  <div className="lab-capacity-label">
                    <span>{pct(viewItem.availableSeats, viewItem.totalSeats)}% occupied</span>
                    <span>{viewItem.availableSeats || 0} free</span>
                  </div>
                </div>
                <div className="enq-info-lbl" style={{ marginBottom:4 }}>Equipment</div>
                <div className="lab-eq-tags">
                  {(viewItem.equipment || []).length > 0
                    ? (viewItem.equipment || []).map(function(eq) {
                        return (
                          <span key={eq} className="lab-eq-tag">
                            <Monitor size={9} style={{ marginRight:3, verticalAlign:"middle" }} />{eq}
                          </span>
                        );
                      })
                    : <span style={{ fontSize:12, color:"#94a3b8" }}>—</span>
                  }
                </div>
              </div>

              <div className="enq-popup-sec lab-full-sec">
                <div className="enq-sec-head">
                  <div className="enq-sec-icon"><Monitor size={10} color="#fff" /></div>
                  Message and Requirements
                </div>
                <p style={{ fontSize:13, color:"#2a3f6a", margin:0, lineHeight:1.6 }}>
                  {viewItem.remarks || "—"}
                </p>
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
                <div className="enq-popup-eid">Edit - {editItem.enquiryId}</div>
                <div className="enq-popup-date">Update lab details below</div>
              </div>
              <button className="enq-close-btn" onClick={function(){ setEditItem(null); }}><X size={16} /></button>
            </div>
            <div className="enq-edit-grid">
              <CommonFields form={editForm} setForm={setEditForm} />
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
                <div className="enq-popup-eid">Add New Lab</div>
                <div className="enq-popup-date">Fill in lab details below</div>
              </div>
              <button className="enq-close-btn" onClick={function(){ setAddOpen(false); }}><X size={16} /></button>
            </div>
            <div className="enq-edit-grid">
              <CommonFields form={addForm} setForm={setAddForm} />
            </div>
            <div className="enq-popup-footer">
              <button className="enq-btn-primary" onClick={saveAdd}>Add Lab</button>
              <button className="enq-btn-secondary" onClick={function(){ setAddOpen(false); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="enq-overlay" onClick={function(){ setDeleteId(null); }}>
          <div className="enq-popup enq-popup-del" onClick={function(e){ e.stopPropagation(); }}>
            <div className="enq-del-icon"><Trash2 size={26} color="#ef4444" /></div>
            <div className="enq-popup-eid" style={{ marginBottom:8 }}>Delete Lab Record?</div>
            <p className="enq-del-msg">This action cannot be undone. The lab record will be permanently removed.</p>
            <div className="enq-del-btns">
              <button className="enq-btn-secondary" onClick={function(){ setDeleteId(null); }}>Cancel</button>
              <button className="enq-btn-danger" onClick={function(){
                setRows(function(d){ return d.filter(function(r){ return r._id !== deleteId; }); });
                setDeleteId(null);
              }}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
