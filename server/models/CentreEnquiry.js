const mongoose = require('mongoose');
module.exports = mongoose.model('CentreEnquiry',
  new mongoose.Schema({}, { timestamps: true, strict: false }));