const mongoose = require('mongoose');
const WebinarEnquirySchema = new mongoose.Schema({}, { timestamps: true, strict: false });
module.exports = mongoose.model('WebinarEnquiry', WebinarEnquirySchema);