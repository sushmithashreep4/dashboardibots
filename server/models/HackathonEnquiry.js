

const mongoose = require('mongoose');
const HackathonEnquirySchema = new mongoose.Schema({}, { timestamps: true, strict: false });
module.exports = mongoose.model('HackathonEnquiry', HackathonEnquirySchema);