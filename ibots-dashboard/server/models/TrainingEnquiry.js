const mongoose = require('mongoose');

const LabEnquirySchema = new mongoose.Schema({
  eid:            String,
  contactPerson:  String,
  designation:    String,
  institution:    String,
  organisation:   String,
  orgType:        String,
  studentType:    String,
  labName:        String,
  labType:        String,
  phone:          String,
  email:          String,
  city:           String,
  address:        String,
  state:          String,
  pincode:        String,
  availableSpace: String,
  requirement:    String,
  source:         String,
  status:         { type: String, default: 'Active' },
  callStatus:     String,
  convStatus:     String,
  payment:        String,
  amount:         String,
  totalSeats:     Number,
  availableSeats: Number,
  connectivity:   String,
  availableDays:  String,
  availableHours: String,
  equipment:      [String],
  mapLink:        String,
  remarks:        String,
}, { timestamps: true, strict: false });

LabEnquirySchema.pre('save', async function (next) {
  if (this.eid) return next();
  try {
    const count = await this.constructor.countDocuments();
    this.eid = `LB${1001 + count}`;
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model('LabEnquiry', LabEnquirySchema);