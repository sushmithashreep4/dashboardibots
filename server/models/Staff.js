var mongoose = require('mongoose');

var staffSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role:     { type: String, default: 'staff' },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Staff || mongoose.model('Staff', staffSchema);