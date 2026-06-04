const mongoose = require('mongoose');
module.exports = mongoose.model('CampusEnquiry',
  new mongoose.Schema({}, { timestamps: true, strict: false }));