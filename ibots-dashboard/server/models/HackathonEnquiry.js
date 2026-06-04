const mongoose = require('mongoose');

const HackathonEnquirySchema = new mongoose.Schema({
  eid:          String,
  name:         String,
  phone:        String,
  email:        String,
  institution:  String,
  teamName:     String,
  teamSize:     Number,
  topic:        String,
  callStatus:   String,
  convStatus:   String,
  payment:      String,
  amount:       String,
  date:         String,
}, { timestamps: true });

module.exports = mongoose.model('HackathonEnquiry', HackathonEnquirySchema);