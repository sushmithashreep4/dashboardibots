import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardHome from "./DashboardHome";
import EnquiriesPage from "./EnquiriesPage";
import {
  LayoutDashboard, ClipboardList, Settings2, UserX,
  Receipt, GraduationCap, Trophy, LogOut, Cpu, Award,
  CalendarCheck, MonitorPlay, ChevronDown,
} from "lucide-react";
import "./Dashboard.css";
import CertificateSection from "./CertificateSection";
import TrainingPage from "./TrainingPage";
import HackathonPage from "./HackathonPage";
import LabSetup from "./LabSetup";
import BookDemoPage from "./BookDemoPage";
import WebinarPage from "./WebinarPage";

const menuItems = [
  { label: "Dashboard",         icon: LayoutDashboard },
  { label: "Enquiries",         icon: ClipboardList },
  { label: "Management",        icon: Settings2 },
  { label: "Dropped",           icon: UserX },
  { label: "Bills",             icon: Receipt },
  {
    label: "Training",
    icon: GraduationCap,
    subItems: ["Centre Training", "Campus Training"],
  },
  { label: "Lab Setup",         icon: Cpu },
  { label: "Hackathon Support", icon: Trophy },
  { label: "Certificate",       icon: Award },
  { label: "Book Demo Session", icon: CalendarCheck },
  { label: "Webinar",           icon: MonitorPlay },
];

export default function Dashboard() {
  const [active, setActive] = useState("Dashboard");
  const [trainingExpanded, setTrainingExpanded] = useState(false);
  const navigate = useNavigate();

  const isTrainingActive =
    active === "Centre Training" || active === "Campus Training";

  const handleMenuClick = (label, hasSubItems) => {
    if (hasSubItems) {
      setTrainingExpanded((e) => !e);
    } else {
      setActive(label);
    }
  };

  const renderContent = () => {
    switch (active) {
      case "Certificate":       return <CertificateSection />;
      case "Centre Training":   return <TrainingPage key="centre" tab="centre" />;
      case "Campus Training":   return <TrainingPage key="campus" tab="campus" />;
      case "Hackathon Support": return <HackathonPage />;
      case "Lab Setup":         return <LabSetup />;
      case "Book Demo Session": return <BookDemoPage />;
      case "Webinar":           return <WebinarPage />;
      case "Dashboard": return <DashboardHome />;
      case "Enquiries": return <EnquiriesPage />;
      default:                  return null;
    }
  };

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <div className="brand-block">
          <span className="brand-logo">iBots</span>
        </div>
        <p className="welcome-text">Welcome admin</p>
        <nav className="menu">
          {menuItems.map(({ label, icon: Icon, subItems }) => {
            if (subItems) {
              return (
                <div key={label}>
                  <button
                    className={`menu-btn ${isTrainingActive ? "active" : ""}`}
                    onClick={() => handleMenuClick(label, true)}
                  >
                    <Icon size={18} className="menu-icon" />
                    {label}
                    <ChevronDown
                      size={14}
                      style={{
                        marginLeft: "auto",
                        transition: "transform 0.2s ease",
                        transform: trainingExpanded
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                      }}
                    />
                  </button>
                  {trainingExpanded && (
                    <div className="menu-sub">
                      {subItems.map((sub) => (
                        <button
                          key={sub}
                          className={`menu-sub-btn ${
                            active === sub ? "active" : ""
                          }`}
                          onClick={() => setActive(sub)}
                        >
                          <span className="menu-sub-dot" />
                          {sub}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
            return (
              <button
                key={label}
                className={`menu-btn ${active === label ? "active" : ""}`}
                onClick={() => setActive(label)}
              >
                <Icon size={18} className="menu-icon" />
                {label}
              </button>
            );
          })}
        </nav>
        <button className="logout-btn" onClick={() => navigate("/login")}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>
      <main className="main-content">{renderContent()}</main>
    </div>
  );
}