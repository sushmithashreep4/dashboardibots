const mongoose = require("mongoose");

const LabEnquirySchema = new mongoose.Schema({
  contactPerson: String,
  designation: String,
  institution: String,
  orgType: String,
  phone: String,
  email: String,
  city: String,
  availableSpace: String,
  message: String,
  source: String,
  labName: String,
  formType: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("LabEnquiry", LabEnquirySchema);
