const mongoose = require('mongoose');

const CertificateEnquirySchema = new mongoose.Schema({
  eid:         String,
  name:        String,
  phone:       String,
  email:       String,
  institution: String,
  course:      String,
  certType:    String,
  callStatus:  String,
  convStatus:  String,
  payment:     String,
  amount:      String,
  date:        String,
}, { timestamps: true });

module.exports = mongoose.model('CertificateEnquiry', CertificateEnquirySchema);