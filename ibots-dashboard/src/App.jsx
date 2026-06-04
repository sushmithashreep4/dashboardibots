import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage      from "./pages/LoginPage";
import SignupPage     from "./pages/SignupPage";
import Dashboard      from "./pages/Dashboard";
import StaffDashboard from "./pages/StaffDashboard";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"           element={<LoginPage />} />
        <Route path="/signup"          element={<SignupPage />} />
        <Route path="/dashboard"       element={<Dashboard />} />
        <Route path="/staff-dashboard" element={<StaffDashboard />} />
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}