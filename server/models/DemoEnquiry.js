const mongoose = require('mongoose');
const DemoEnquirySchema = new mongoose.Schema({}, { timestamps: true, strict: false });
module.exports = mongoose.model('DemoEnquiry', DemoEnquirySchema);