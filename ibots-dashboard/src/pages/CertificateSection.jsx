import { useState, useRef } from "react";
import "./CertificateSection.css";
import certBg from "../assets/ibotscert.png";

export default function CertificateSection() {
  const [form, setForm] = useState({
    studentName: "",
    studentId: "",
    programTitle: "",
    courseName: "",
    date: "",
    duration: "",
  });

  const certRef = useRef(null);

  const handle = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  /* ── PNG download ── */
  const downloadPNG = async () => {
    const { default: html2canvas } = await import(
      "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.esm.js"
    );
    const canvas = await html2canvas(certRef.current, { scale: 2, useCORS: true });
    const link = document.createElement("a");
    link.download = `${form.studentName || "certificate"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  /* ── PDF download ── */
  const downloadPDF = async () => {
    const { default: html2canvas } = await import(
      "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.esm.js"
    );
    const { jsPDF } = await import(
      "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"
    );
    const canvas = await html2canvas(certRef.current, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "px",
      format: [canvas.width / 2, canvas.height / 2],
    });
    pdf.addImage(imgData, "PNG", 0, 0, canvas.width / 2, canvas.height / 2);
    pdf.save(`${form.studentName || "certificate"}.pdf`);
  };

  const filled = form.studentName || form.courseName;

  return (
    <div className="cert-page">

      {/* ── LEFT: FORM ── */}
      <div className="cert-form-panel">
        <div className="cert-form-header">
          <div className="cert-form-icon">🎓</div>
          <div>
            <h2 className="cert-form-title">Generate Certificate</h2>
            <p className="cert-form-sub">Fill in the details to preview and download</p>
          </div>
        </div>

        <div className="cert-fields">
          {[
            { name: "programTitle", label: "Program Title",    placeholder: "e.g. Summer Camp - Tech Training Program", type: "text" },
            { name: "studentName",  label: "Student Name",     placeholder: "e.g. Arjun Kumar",    type: "text" },
            { name: "studentId",    label: "Student ID",       placeholder: "e.g. IB-2024-001",    type: "text" },
            { name: "courseName",   label: "Course Name",      placeholder: "e.g. Robotics & AI",  type: "text" },
            { name: "date",         label: "Completion Date",  placeholder: "",                    type: "date" },
            { name: "duration",     label: "Duration",         placeholder: "e.g. 3 Months",       type: "text" },
          ].map(({ name, label, placeholder, type }) => (
            <div className="cert-field" key={name}>
              <label className="cert-label">{label}</label>
              <input
                className="cert-input"
                type={type}
                name={name}
                value={form[name]}
                onChange={handle}
                placeholder={placeholder}
              />
            </div>
          ))}
        </div>

        <div className="cert-actions">
          <button className="cert-btn cert-btn-png" onClick={downloadPNG} disabled={!filled}>
            <span>⬇</span> Download PNG
          </button>
          <button className="cert-btn cert-btn-pdf" onClick={downloadPDF} disabled={!filled}>
            <span>📄</span> Download PDF
          </button>
        </div>
      </div>

      {/* ── RIGHT: PREVIEW ── */}
      <div className="cert-preview-panel">
        <p className="cert-preview-label">Live Preview</p>

        <div className="cert-canvas" ref={certRef}>
          <div className="cert-template-wrapper">
            <img src={certBg} alt="certificate" className="cert-bg-img" />

            <div className="cert-overlay">

              {/* Program Title — top heading area */}
              <div className="cert-overlay-program">
                {form.programTitle || "Summer Camp - Tech Training Program"}
              </div>

              {/* Student Name — below "This is to certify that" */}
              <div className="cert-overlay-name">
                {form.studentName || "Student Name"}
              </div>

              {/* Course + meta — body paragraph area */}
              <div className="cert-overlay-body">
                has successfully completed the <strong>{form.courseName || "Course Name"}</strong> Training Program
                {form.duration ? `, Duration: ${form.duration}` : ""}
                {form.studentId ? ` | ID: ${form.studentId}` : ""}
                {form.date ? ` | Date: ${new Date(form.date).toLocaleDateString("en-IN", {
                  day: "numeric", month: "long", year: "numeric",
                })}` : ""}
              </div>

            </div>
          </div>
        </div>
      </div>

    </div>
  );
}