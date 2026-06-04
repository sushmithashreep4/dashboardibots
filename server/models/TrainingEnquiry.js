const mongoose = require("mongoose");

const TrainingEnquirySchema = new mongoose.Schema({
  eid: String,
  name: String,
  type: String,
  phone: String,
  email: String,
  institution: String,
  grade: String,
  course: String,
  domain: String,
  mode: String,
  assigned: String,
  trainer: String,
  callStatus: String,
  nextFollowup: String,
  nextFollowupTime: String,
  reminder: Boolean,
  callHistory: Array,
  convStatus: String,
  dropReason: String,
  payment: String,
  paymentMethod: String,
  amount: String,
  date: String,
}, { timestamps: true, strict: false });

module.exports = mongoose.model("TrainingEnquiry", TrainingEnquirySchema);
