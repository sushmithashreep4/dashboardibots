import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, BookOpen, LogOut,
  Award, Star, CheckCircle, Clock, AlertTriangle,
  ChevronDown, ChevronUp, School, GraduationCap,
  Layers, X, Menu, UserCheck
} from "lucide-react";

// ─── ROLE CONFIG ─────────────────────────────────────────────────────────────
const PR_STAFF    = ["Srinithi", "Sharmila", "Angel", "Shakunthala"];
const TRAINER_STAFF = ["Angel", "Pothiraj", "Sedhupathi", "Yaswanth", "Jayakumar", "Hariprasad", "Dhanush"];

// Angel is both PR and Trainer — she gets Trainer view when logged in as trainer
// We'll derive role from STAFF_LIST entry

// ─── BATCH DATA (assignedBy = PR name, trainer = Trainer name) ───────────────
const ALL_BATCHES = [
  {
    batchId: "B001", batchName: "Batch Alpha",
    assignedBy: "Srinithi", trainer: "Pothiraj",
    students: [
      { id:"ST001", name:"Aarav Kumar",    type:"Regular",   course:"AI & ML",     domain:"Technology",  duration:"3 months", demoBy:"Srinithi",  scheduleDate:"2025-07-01", scheduleTime:"10:00 AM", kitStatus:"yes", trainingStatus:"done",          completionAlert:false, certification:"Issued",     competition:"HackFest 2025", competitionStatus:"Applied"     },
      { id:"ST002", name:"Bhavya Rajan",   type:"Part-time", course:"Web Dev",     domain:"Engineering", duration:"2 months", demoBy:"Sharmila",  scheduleDate:"2025-07-03", scheduleTime:"11:00 AM", kitStatus:"no",  trainingStatus:"no",            completionAlert:true,  certification:"Pending",    competition:"CodeSprint",    competitionStatus:"Not Applied" },
      { id:"ST003", name:"Chitra Devi",    type:"Regular",   course:"IoT Basics",  domain:"Electronics", duration:"1 month",  demoBy:"Angel",     scheduleDate:"2025-07-05", scheduleTime:"09:30 AM", kitStatus:"yes", trainingStatus:"repeat needed", completionAlert:true,  certification:"Not Issued", competition:"Robocon",       competitionStatus:"Registered"  },
      { id:"ST004", name:"Dinesh Raj",     type:"Regular",   course:"Python",      domain:"Technology",  duration:"2 months", demoBy:"Yaswanth",  scheduleDate:"2025-07-08", scheduleTime:"10:00 AM", kitStatus:"yes", trainingStatus:"done",          completionAlert:false, certification:"Issued",     competition:"DataThon",      competitionStatus:"Applied"     },
      { id:"ST005", name:"Ezhil Arasi",    type:"Part-time", course:"Robotics",    domain:"Mechanical",  duration:"3 months", demoBy:"Pothiraj",  scheduleDate:"2025-07-10", scheduleTime:"02:00 PM", kitStatus:"no",  trainingStatus:"no",            completionAlert:true,  certification:"Pending",    competition:"—",             competitionStatus:"—"           },
    ],
  },
  {
    batchId: "B002", batchName: "Batch Beta",
    assignedBy: "Sharmila", trainer: "Yaswanth",
    students: [
      { id:"ST006", name:"Farhan Ali",     type:"Regular",   course:"Embedded C",  domain:"Electronics", duration:"2 months", demoBy:"Jayakumar", scheduleDate:"2025-07-12", scheduleTime:"10:00 AM", kitStatus:"yes", trainingStatus:"done",          completionAlert:false, certification:"Issued",     competition:"TechOlympics",  competitionStatus:"Applied"     },
      { id:"ST007", name:"Geetha Priya",   type:"Regular",   course:"Data Science",domain:"Technology",  duration:"3 months", demoBy:"Hariprasad",scheduleDate:"2025-07-14", scheduleTime:"11:30 AM", kitStatus:"yes", trainingStatus:"no",            completionAlert:true,  certification:"Not Issued", competition:"DataThon",      competitionStatus:"Registered"  },
      { id:"ST008", name:"Harish V",       type:"Part-time", course:"AI & ML",     domain:"Technology",  duration:"4 months", demoBy:"Srinithi",  scheduleDate:"2025-07-16", scheduleTime:"09:00 AM", kitStatus:"no",  trainingStatus:"repeat needed", completionAlert:true,  certification:"Pending",    competition:"HackFest 2025", competitionStatus:"Not Applied" },
      { id:"ST009", name:"Indhu Selvi",    type:"Regular",   course:"Web Dev",     domain:"Engineering", duration:"2 months", demoBy:"Angel",     scheduleDate:"2025-07-18", scheduleTime:"10:00 AM", kitStatus:"yes", trainingStatus:"done",          completionAlert:false, certification:"Issued",     competition:"CodeSprint",    competitionStatus:"Applied"     },
      { id:"ST010", name:"Jeeva Krishnan", type:"Regular",   course:"Robotics",    domain:"Mechanical",  duration:"3 months", demoBy:"Dhanush",   scheduleDate:"2025-07-20", scheduleTime:"03:00 PM", kitStatus:"yes", trainingStatus:"done",          completionAlert:false, certification:"Issued",     competition:"Robocon",       competitionStatus:"Registered"  },
    ],
  },
  {
    batchId: "B003", batchName: "Batch Gamma",
    assignedBy: "Angel", trainer: "Sedhupathi",
    students: [
      { id:"ST011", name:"Kavya Nair",     type:"Regular",   course:"Python",      domain:"Technology",  duration:"2 months", demoBy:"Angel",     scheduleDate:"2025-07-22", scheduleTime:"10:00 AM", kitStatus:"yes", trainingStatus:"done",          completionAlert:false, certification:"Issued",     competition:"CodeSprint",    competitionStatus:"Applied"     },
      { id:"ST012", name:"Lokesh Kumar",   type:"Part-time", course:"Robotics",    domain:"Mechanical",  duration:"3 months", demoBy:"Shakunthala",scheduleDate:"2025-07-24",scheduleTime:"11:00 AM", kitStatus:"no",  trainingStatus:"no",            completionAlert:true,  certification:"Pending",    competition:"Robocon",       competitionStatus:"Not Applied" },
      { id:"ST013", name:"Meena Devi",     type:"Regular",   course:"AI & ML",     domain:"Technology",  duration:"4 months", demoBy:"Srinithi",  scheduleDate:"2025-07-26", scheduleTime:"09:00 AM", kitStatus:"yes", trainingStatus:"repeat needed", completionAlert:true,  certification:"Not Issued", competition:"HackFest 2025", competitionStatus:"Registered"  },
      { id:"ST014", name:"Naveen Raj",     type:"Regular",   course:"IoT Basics",  domain:"Electronics", duration:"1 month",  demoBy:"Sharmila",  scheduleDate:"2025-07-28", scheduleTime:"02:00 PM", kitStatus:"yes", trainingStatus:"done",          completionAlert:false, certification:"Issued",     competition:"TechOlympics",  competitionStatus:"Applied"     },
    ],
  },
  {
    batchId: "B004", batchName: "Batch Delta",
    assignedBy: "Shakunthala", trainer: "Jayakumar",
    students: [
      { id:"ST015", name:"Oviya S",        type:"Regular",   course:"Web Dev",     domain:"Engineering", duration:"2 months", demoBy:"Angel",     scheduleDate:"2025-08-01", scheduleTime:"10:00 AM", kitStatus:"yes", trainingStatus:"done",          completionAlert:false, certification:"Issued",     competition:"CodeSprint",    competitionStatus:"Applied"     },
      { id:"ST016", name:"Praveen Kumar",  type:"Part-time", course:"Embedded C",  domain:"Electronics", duration:"2 months", demoBy:"Pothiraj",  scheduleDate:"2025-08-03", scheduleTime:"11:30 AM", kitStatus:"no",  trainingStatus:"no",            completionAlert:true,  certification:"Pending",    competition:"—",             competitionStatus:"—"           },
      { id:"ST017", name:"Ramya Priya",    type:"Regular",   course:"Data Science",domain:"Technology",  duration:"3 months", demoBy:"Hariprasad",scheduleDate:"2025-08-05", scheduleTime:"09:00 AM", kitStatus:"yes", trainingStatus:"repeat needed", completionAlert:true,  certification:"Not Issued", competition:"DataThon",      competitionStatus:"Registered"  },
      { id:"ST018", name:"Suresh V",       type:"Regular",   course:"Python",      domain:"Technology",  duration:"2 months", demoBy:"Yaswanth",  scheduleDate:"2025-08-07", scheduleTime:"10:00 AM", kitStatus:"yes", trainingStatus:"done",          completionAlert:false, certification:"Issued",     competition:"HackFest 2025", competitionStatus:"Applied"     },
      { id:"ST019", name:"Thilaga M",      type:"Part-time", course:"Robotics",    domain:"Mechanical",  duration:"3 months", demoBy:"Dhanush",   scheduleDate:"2025-08-09", scheduleTime:"03:00 PM", kitStatus:"yes", trainingStatus:"done",          completionAlert:false, certification:"Issued",     competition:"Robocon",       competitionStatus:"Registered"  },
    ],
  },
];

// ─── IN PROGRESS DATA (by trainer) ──────────────────────────────────────────
const ALL_INPROGRESS = [
  { id:1, trainer:"Pothiraj",   type:"School",  institution:"St. Mary's MHSS", date:"2025-06-10", content:"Intro to Robotics",     hrs:3 },
  { id:2, trainer:"Yaswanth",   type:"College", institution:"SRM Institute",   date:"2025-06-12", content:"Python Bootcamp",        hrs:6 },
  { id:3, trainer:"Sedhupathi", type:"School",  institution:"DAV School",      date:"2025-06-15", content:"AI Awareness Workshop",  hrs:2 },
  { id:4, trainer:"Jayakumar",  type:"College", institution:"Anna University", date:"2025-06-18", content:"IoT Hands-on",           hrs:4 },
  { id:5, trainer:"Hariprasad", type:"School",  institution:"Velammal Academy",date:"2025-06-20", content:"Coding Basics",          hrs:3 },
  { id:6, trainer:"Dhanush",    type:"College", institution:"Loyola College",  date:"2025-06-22", content:"Embedded C Workshop",    hrs:5 },
  { id:7, trainer:"Pothiraj",   type:"School",  institution:"SBOA School",     date:"2025-06-25", content:"Robotics Demo",          hrs:2 },
];

// ─── BADGE ───────────────────────────────────────────────────────────────────
function Badge({ value }) {
  const cfg = {
    done:            { bg:"#dcfce7", color:"#166534", label:"Done"          },
    no:              { bg:"#fee2e2", color:"#991b1b", label:"No"            },
    "repeat needed": { bg:"#fef9c3", color:"#854d0e", label:"Repeat Needed" },
    yes:             { bg:"#dcfce7", color:"#166534", label:"Yes"           },
    Issued:          { bg:"#dbeafe", color:"#1e40af", label:"Issued"        },
    Pending:         { bg:"#fef9c3", color:"#854d0e", label:"Pending"       },
    "Not Issued":    { bg:"#fee2e2", color:"#991b1b", label:"Not Issued"    },
    Applied:         { bg:"#e0e7ff", color:"#3730a3", label:"Applied"       },
    Registered:      { bg:"#dbeafe", color:"#1e40af", label:"Registered"    },
    "Not Applied":   { bg:"#f3f4f6", color:"#6b7280", label:"Not Applied"   },
  };
  const c = cfg[value] || { bg:"#f3f4f6", color:"#374151", label:value };
  return <span style={{ background:c.bg, color:c.color, borderRadius:6, padding:"2px 8px", fontSize:11, fontWeight:600, whiteSpace:"nowrap" }}>{c.label}</span>;
}

// ─── STUDENT TABLE ───────────────────────────────────────────────────────────
function StudentTable({ students }) {
  return (
    <div style={{ overflowX:"auto" }}>
      <table style={s.table}>
        <thead>
          <tr>
            {["ID","Name","Type","Course","Domain","Duration","Demo By","Date","Time","Kit","Training","Alert","Certification","Competition","Comp. Status"].map(h => (
              <th key={h} style={s.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {students.map((st, i) => (
            <tr key={st.id} style={{ background: i%2===0?"#fff":"#f9fafb" }}>
              <td style={s.td}>{st.id}</td>
              <td style={{ ...s.td, fontWeight:600, whiteSpace:"nowrap" }}>{st.name}</td>
              <td style={s.td}>{st.type}</td>
              <td style={s.td}>{st.course}</td>
              <td style={s.td}>{st.domain}</td>
              <td style={s.td}>{st.duration}</td>
              <td style={s.td}>{st.demoBy}</td>
              <td style={s.td}>{st.scheduleDate}</td>
              <td style={s.td}>{st.scheduleTime}</td>
              <td style={s.td}><Badge value={st.kitStatus}/></td>
              <td style={s.td}><Badge value={st.trainingStatus}/></td>
              <td style={s.td}>{st.completionAlert ? <span style={{ color:"#d97706", fontWeight:700 }}>⚠️ Yes</span> : <span style={{ color:"#16a34a" }}>✓ No</span>}</td>
              <td style={s.td}><Badge value={st.certification}/></td>
              <td style={{ ...s.td, whiteSpace:"nowrap" }}>{st.competition}</td>
              <td style={s.td}><Badge value={st.competitionStatus}/></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PR DASHBOARD — shows only batches this PR person assigned
// ═══════════════════════════════════════════════════════════════════════════
function PRDashboard({ staff }) {
  const [expanded, setExpanded] = useState(null);
  const myBatches = ALL_BATCHES.filter(b => b.assignedBy === staff.name);
  const allStudents = myBatches.flatMap(b => b.students);
  const done      = allStudents.filter(s => s.trainingStatus === "done").length;
  const certified = allStudents.filter(s => s.certification === "Issued").length;
  const alerts    = allStudents.filter(s => s.completionAlert);

  const widgets = [
    { icon:<Layers size={22}/>,    label:"Batches Assigned",  value:myBatches.length,              color:"#2f6fff", bg:"#eff4ff" },
    { icon:<Users size={22}/>,     label:"Total Students",    value:allStudents.length,             color:"#0891b2", bg:"#ecfeff" },
    { icon:<BookOpen size={22}/>,  label:"Training Status",   value:`${done}/${allStudents.length} Done`, color:"#16a34a", bg:"#f0fdf4" },
    { icon:<Award size={22}/>,     label:"Certifications",    value:`${certified} Issued`,          color:"#d97706", bg:"#fffbeb" },
  ];

  return (
    <div>
      {/* Role tag */}
      <div style={s.roleTag}>
        <UserCheck size={14}/> PR — Batch Assignment
      </div>
      <h2 style={s.sectionTitle}>My Assigned Batches</h2>
      <p style={s.sectionSub}>Welcome, <strong>{staff.name}</strong>. Showing batches you assigned.</p>

      {/* Widgets */}
      <div style={s.widgetGrid}>
        {widgets.map((w,i) => (
          <div key={i} style={{ ...s.widget, borderTop:`4px solid ${w.color}` }}>
            <div style={{ ...s.widgetIcon, background:w.bg, color:w.color }}>{w.icon}</div>
            <div>
              <div style={s.widgetValue}>{w.value}</div>
              <div style={s.widgetLabel}>{w.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Batch accordion */}
      <h3 style={{ ...s.sectionTitle, marginTop:28 }}>Batch Details</h3>
      {myBatches.length === 0 && <p style={{ color:"#6b7280", fontSize:14 }}>No batches assigned yet.</p>}
      {myBatches.map(batch => (
        <div key={batch.batchId} style={s.batchCard}>
          <button style={s.batchHeader} onClick={() => setExpanded(expanded===batch.batchId ? null : batch.batchId)}>
            <span style={s.batchTitle}>
              <Layers size={16} color="#2f6fff"/>
              {batch.batchName}
              <span style={s.batchCount}>{batch.students.length} students</span>
              <span style={s.trainerTag}>🎓 Trainer: {batch.trainer}</span>
            </span>
            {expanded===batch.batchId ? <ChevronUp size={18}/> : <ChevronDown size={18}/>}
          </button>
          {expanded===batch.batchId && <StudentTable students={batch.students}/>}
        </div>
      ))}

      {/* Alerts */}
      {alerts.length > 0 && (
        <>
          <h3 style={{ ...s.sectionTitle, marginTop:28 }}>⚠️ Completion Alerts</h3>
          <div style={s.alertList}>
            {alerts.map(st => (
              <div key={st.id} style={s.alertRow}>
                <AlertTriangle size={15} color="#d97706"/>
                <span><strong>{st.name}</strong> ({st.course}) — <Badge value={st.trainingStatus}/></span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TRAINER DASHBOARD — shows their batches + their In Progress sessions
// ═══════════════════════════════════════════════════════════════════════════
function TrainerDashboard({ staff }) {
  const [activeTab, setActiveTab]   = useState("batches");
  const [expanded, setExpanded]     = useState(null);
  const [ipFilter, setIpFilter]     = useState("All");

  const myBatches    = ALL_BATCHES.filter(b => b.trainer === staff.name);
  const myInProgress = ALL_INPROGRESS.filter(r => r.trainer === staff.name);
  const allStudents  = myBatches.flatMap(b => b.students);
  const done         = allStudents.filter(s => s.trainingStatus === "done").length;
  const certified    = allStudents.filter(s => s.certification === "Issued").length;
  const alerts       = allStudents.filter(s => s.completionAlert);
  const totalHrs     = myInProgress.reduce((a,r) => a+r.hrs, 0);

  const filteredIP = ipFilter === "All" ? myInProgress : myInProgress.filter(r => r.type === ipFilter);

  const tabs = [
    { id:"batches",    label:"My Batches",   icon:<Layers size={15}/> },
    { id:"inprogress", label:"In Progress",  icon:<BookOpen size={15}/> },
  ];

  const widgets = [
    { icon:<Layers size={22}/>,   label:"My Batches",       value:myBatches.length,               color:"#2f6fff", bg:"#eff4ff" },
    { icon:<Users size={22}/>,    label:"Total Students",   value:allStudents.length,              color:"#0891b2", bg:"#ecfeff" },
    { icon:<BookOpen size={22}/>, label:"Training Done",    value:`${done}/${allStudents.length}`, color:"#16a34a", bg:"#f0fdf4" },
    { icon:<Award size={22}/>,    label:"Certifications",   value:`${certified} Issued`,           color:"#d97706", bg:"#fffbeb" },
    { icon:<Star size={22}/>,     label:"Trainer Rating",   value:"4.7 / 5.0",                    color:"#7c3aed", bg:"#f5f3ff" },
    { icon:<Clock size={22}/>,    label:"Training Hours",   value:`${totalHrs} hrs`,              color:"#0e7490", bg:"#ecfeff" },
  ];

  return (
    <div>
      <div style={s.roleTag}>🎓 Trainer</div>
      <h2 style={s.sectionTitle}>My Training Overview</h2>
      <p style={s.sectionSub}>Welcome, <strong>{staff.name}</strong>. Your batches and sessions.</p>

      {/* Widgets */}
      <div style={s.widgetGrid}>
        {widgets.map((w,i) => (
          <div key={i} style={{ ...s.widget, borderTop:`4px solid ${w.color}` }}>
            <div style={{ ...s.widgetIcon, background:w.bg, color:w.color }}>{w.icon}</div>
            <div>
              <div style={s.widgetValue}>{w.value}</div>
              <div style={s.widgetLabel}>{w.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div style={{ ...s.alertList, margin:"20px 0" }}>
          {alerts.map(st => (
            <div key={st.id} style={s.alertRow}>
              <AlertTriangle size={15} color="#d97706"/>
              <span><strong>{st.name}</strong> ({st.course}) — <Badge value={st.trainingStatus}/></span>
            </div>
          ))}
        </div>
      )}

      {/* Sub tabs */}
      <div style={s.subTabRow}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            style={{ ...s.subTab, background:activeTab===t.id?"#2f6fff":"#f4f7fc", color:activeTab===t.id?"#fff":"#374151" }}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {/* My Batches */}
      {activeTab === "batches" && (
        <div>
          <div style={s.statsRow}>
            <div style={s.statChip}><CheckCircle size={14}/> {done} Completed</div>
            <div style={s.statChip}><Clock size={14}/> {allStudents.filter(x=>x.trainingStatus==="no").length} Pending</div>
            <div style={s.statChip}><AlertTriangle size={14}/> {allStudents.filter(x=>x.trainingStatus==="repeat needed").length} Repeat</div>
          </div>
          {myBatches.length === 0 && <p style={{ color:"#6b7280", fontSize:14 }}>No batches assigned to you yet.</p>}
          {myBatches.map(batch => (
            <div key={batch.batchId} style={s.batchCard}>
              <button style={s.batchHeader} onClick={() => setExpanded(expanded===batch.batchId?null:batch.batchId)}>
                <span style={s.batchTitle}>
                  <Layers size={16} color="#2f6fff"/>
                  {batch.batchName}
                  <span style={s.batchCount}>{batch.students.length} students</span>
                  <span style={{ ...s.trainerTag, background:"#f0fdf4", color:"#166534" }}>📋 Assigned by: {batch.assignedBy}</span>
                </span>
                {expanded===batch.batchId ? <ChevronUp size={18}/> : <ChevronDown size={18}/>}
              </button>
              {expanded===batch.batchId && <StudentTable students={batch.students}/>}
            </div>
          ))}
        </div>
      )}

      {/* In Progress */}
      {activeTab === "inprogress" && (
        <div>
          <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
            {["All","School","College"].map(t => (
              <button key={t} onClick={() => setIpFilter(t)}
                style={{ ...s.pill, background:ipFilter===t?"#2f6fff":"#f4f7fc", color:ipFilter===t?"#fff":"#374151" }}>
                {t==="School"?<School size={13}/>:t==="College"?<GraduationCap size={13}/>:null}{t}
              </button>
            ))}
            <span style={s.hrsChip}>My Total: {filteredIP.reduce((a,r)=>a+r.hrs,0)} hrs</span>
          </div>
          {filteredIP.length === 0 && <p style={{ color:"#6b7280", fontSize:14 }}>No sessions found.</p>}
          <div style={s.inProgressGrid}>
            {filteredIP.map(row => (
              <div key={row.id} style={s.ipCard}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    {row.type==="School"?<School size={18} color="#2f6fff"/>:<GraduationCap size={18} color="#7c3aed"/>}
                    <span style={{ fontWeight:700, fontSize:14 }}>{row.institution}</span>
                  </div>
                  <span style={{ ...s.typeBadge, background:row.type==="School"?"#eff4ff":"#f5f3ff", color:row.type==="School"?"#2f6fff":"#7c3aed" }}>{row.type}</span>
                </div>
                <div style={s.ipRow}><span style={s.ipLabel}>📅 Date</span><span>{row.date}</span></div>
                <div style={s.ipRow}><span style={s.ipLabel}>📚 Content</span><span>{row.content}</span></div>
                <div style={s.ipRow}><span style={s.ipLabel}>⏱ Hours</span><strong>{row.hrs} hrs</strong></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN SHELL
// ═══════════════════════════════════════════════════════════════════════════
export default function StaffDashboard() {
  const [staff, setStaff]           = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading]       = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
  try {
    const token  = localStorage.getItem("ibots_token");
    const stored = localStorage.getItem("ibots_staff");
    if (!token || !stored) { navigate("/login"); return; }
    const parsed = JSON.parse(stored);
    if (parsed.role !== "staff") { navigate("/dashboard"); return; }
    setStaff(parsed);
  } catch {
    navigate("/login");
  } finally {
    setLoading(false);
  }
}, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("ibots_staff");
    navigate("/login");
  };

  const isPR      = staff && PR_STAFF.includes(staff.name) && !TRAINER_STAFF.includes(staff.name);
  const isTrainer = staff && TRAINER_STAFF.includes(staff.name);
  // Angel is in both — treat as Trainer since she's listed in TRAINER_STAFF
  const roleLabel = isTrainer ? "Trainer" : "PR";

  if (loading) return <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"100vh", fontSize:16, color:"#6b7280" }}>Loading...</div>;
  if (!staff)  return null;

  return (
    <div style={s.shell}>
      {/* SIDEBAR */}
      <aside style={{ ...s.sidebar, width:sidebarOpen?240:64 }}>
        <div style={s.sidebarTop}>
          <img src="/logo.png" alt="iBots" style={s.sidebarLogo}/>
          {sidebarOpen && <span style={s.sidebarBrand}>iBots</span>}
          <button style={s.collapseBtn} onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X size={16}/> : <Menu size={16}/>}
          </button>
        </div>

        {sidebarOpen && (
          <div style={s.staffCard}>
            <div style={s.staffAvatar}>{staff.name[0]}</div>
            <div>
              <div style={s.staffName}>{staff.name}</div>
              <div style={s.staffRole}>{roleLabel}</div>
            </div>
          </div>
        )}

        <nav style={s.nav}>
          <div style={{ ...s.navBtn, background:"#eff4ff", color:"#2f6fff", fontWeight:700, justifyContent:sidebarOpen?"flex-start":"center" }}>
            <LayoutDashboard size={18}/>
            {sidebarOpen && <span>Dashboard</span>}
          </div>
        </nav>

        <button
          style={{ ...s.navBtn, color:"#ef4444", margin:"0 8px 16px", width:"auto", justifyContent:sidebarOpen?"flex-start":"center" }}
          onClick={handleLogout}
          title={!sidebarOpen?"Logout":""}
        >
          <LogOut size={18}/>
          {sidebarOpen && <span>Logout</span>}
        </button>
      </aside>

      {/* MAIN */}
      <main style={s.main}>
        <div style={s.topbar}>
          <h1 style={s.topbarTitle}>Staff Portal</h1>
          <div style={s.topbarRight}>
            <div style={s.avatarSmall}>{staff.name[0]}</div>
            <div>
              <div style={{ fontSize:14, fontWeight:600 }}>{staff.name}</div>
              <div style={{ fontSize:11, color:"#94a3b8" }}>{roleLabel}</div>
            </div>
          </div>
        </div>
        <div style={s.content}>
          {isTrainer ? <TrainerDashboard staff={staff}/> : <PRDashboard staff={staff}/>}
        </div>
      </main>
    </div>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const s = {
  shell:         { display:"flex", height:"100vh", fontFamily:"'Segoe UI',sans-serif", background:"#f8fafc" },
  sidebar:       { background:"#fff", borderRight:"1px solid #e2e8f0", display:"flex", flexDirection:"column", padding:"20px 0 0", flexShrink:0, transition:"width 0.2s", overflow:"hidden" },
  sidebarTop:    { display:"flex", alignItems:"center", gap:10, padding:"0 16px 16px", borderBottom:"1px solid #e2e8f0", marginBottom:12 },
  sidebarLogo:   { width:32, height:32, objectFit:"contain", flexShrink:0 },
  sidebarBrand:  { fontWeight:800, fontSize:16, flex:1, whiteSpace:"nowrap" },
  collapseBtn:   { background:"none", border:"none", cursor:"pointer", color:"#64748b", padding:4, flexShrink:0 },
  staffCard:     { display:"flex", alignItems:"center", gap:10, padding:"10px 16px 16px", borderBottom:"1px solid #e2e8f0", marginBottom:8 },
  staffAvatar:   { width:36, height:36, borderRadius:"50%", background:"linear-gradient(135deg,#2f6fff,#163470)", color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:16, flexShrink:0 },
  staffName:     { fontWeight:600, fontSize:13, whiteSpace:"nowrap" },
  staffRole:     { fontSize:11, color:"#94a3b8" },
  nav:           { flex:1, display:"flex", flexDirection:"column", gap:4, padding:"0 8px" },
  navBtn:        { display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:10, border:"none", cursor:"pointer", fontSize:14, textAlign:"left", width:"100%", transition:"all 0.15s", whiteSpace:"nowrap" },
  main:          { flex:1, display:"flex", flexDirection:"column", overflow:"hidden" },
  topbar:        { background:"#fff", borderBottom:"1px solid #e2e8f0", padding:"16px 28px", display:"flex", justifyContent:"space-between", alignItems:"center", flexShrink:0 },
  topbarTitle:   { margin:0, fontSize:20, fontWeight:800 },
  topbarRight:   { display:"flex", alignItems:"center", gap:10 },
  avatarSmall:   { width:36, height:36, borderRadius:"50%", background:"linear-gradient(135deg,#2f6fff,#163470)", color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:15 },
  content:       { flex:1, overflowY:"auto", padding:28 },
  roleTag:       { display:"inline-flex", alignItems:"center", gap:6, background:"#eff4ff", color:"#2f6fff", borderRadius:20, padding:"4px 12px", fontSize:12, fontWeight:700, marginBottom:12 },
  sectionTitle:  { fontSize:18, fontWeight:800, marginBottom:4, marginTop:0 },
  sectionSub:    { color:"#6b7280", marginBottom:24, fontSize:14 },
  widgetGrid:    { display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))", gap:16 },
  widget:        { background:"#fff", borderRadius:14, padding:18, display:"flex", alignItems:"center", gap:14, boxShadow:"0 1px 4px rgba(0,0,0,0.06)" },
  widgetIcon:    { width:44, height:44, borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 },
  widgetValue:   { fontSize:18, fontWeight:800 },
  widgetLabel:   { fontSize:12, color:"#6b7280", marginTop:2 },
  alertList:     { display:"flex", flexDirection:"column", gap:10 },
  alertRow:      { display:"flex", alignItems:"center", gap:10, background:"#fffbeb", border:"1px solid #fde68a", borderRadius:10, padding:"10px 14px", fontSize:13 },
  statsRow:      { display:"flex", gap:10, marginBottom:16, flexWrap:"wrap" },
  statChip:      { display:"flex", alignItems:"center", gap:6, background:"#fff", border:"1px solid #e2e8f0", borderRadius:20, padding:"6px 14px", fontSize:13, fontWeight:500 },
  batchCard:     { background:"#fff", borderRadius:14, marginBottom:16, overflow:"hidden", boxShadow:"0 1px 4px rgba(0,0,0,0.06)" },
  batchHeader:   { width:"100%", display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 20px", border:"none", background:"#fff", cursor:"pointer", borderBottom:"1px solid #e2e8f0" },
  batchTitle:    { display:"flex", alignItems:"center", gap:10, fontWeight:700, fontSize:15, flexWrap:"wrap" },
  batchCount:    { background:"#eff4ff", color:"#2f6fff", borderRadius:20, padding:"2px 10px", fontSize:12, fontWeight:600 },
  trainerTag:    { background:"#fdf4ff", color:"#7c3aed", borderRadius:20, padding:"2px 10px", fontSize:12, fontWeight:600 },
  table:         { width:"100%", borderCollapse:"collapse", fontSize:12 },
  th:            { background:"#f8fafc", padding:"10px 12px", textAlign:"left", fontWeight:600, color:"#64748b", whiteSpace:"nowrap", borderBottom:"1px solid #e2e8f0" },
  td:            { padding:"10px 12px", borderBottom:"1px solid #f1f5f9", color:"#1e293b" },
  subTabRow:     { display:"flex", gap:8, margin:"20px 0 16px" },
  subTab:        { display:"flex", alignItems:"center", gap:6, border:"none", borderRadius:20, padding:"8px 18px", fontSize:13, fontWeight:600, cursor:"pointer" },
  pill:          { display:"flex", alignItems:"center", gap:6, border:"none", borderRadius:20, padding:"6px 14px", fontSize:13, fontWeight:600, cursor:"pointer" },
  hrsChip:       { marginLeft:"auto", background:"#f0fdf4", color:"#166534", borderRadius:20, padding:"6px 14px", fontSize:13, fontWeight:700 },
  inProgressGrid:{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:16 },
  ipCard:        { background:"#fff", borderRadius:14, padding:18, boxShadow:"0 1px 4px rgba(0,0,0,0.06)" },
  ipRow:         { display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:6, color:"#374151" },
  ipLabel:       { color:"#94a3b8", fontWeight:500 },
  typeBadge:     { borderRadius:8, padding:"2px 10px", fontSize:11, fontWeight:700 },
};