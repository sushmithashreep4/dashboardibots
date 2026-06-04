var router   = require('express').Router();
var mongoose = require('mongoose');
var bcrypt   = require('bcryptjs');
var jwt      = require('jsonwebtoken');

var SECRET = process.env.JWT_SECRET || 'ibots_secret_2025';

router.post('/login', async function(req, res) {
  try {
    var identifier = (req.body.identifier || req.body.email || '').trim().toLowerCase();
    var password   = req.body.password || '';

    var staff = await mongoose.connection.db.collection('staffs').findOne({
      $or: [
        { email: identifier },
        { name: { $regex: new RegExp('^' + identifier + '$', 'i') } }
      ]
    });

    if (!staff) return res.status(401).json({ message: 'Invalid credentials.' });

    var ok = await bcrypt.compare(password, staff.password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials.' });

    var token = jwt.sign(
      { id: String(staff._id), email: staff.email, role: staff.role },
      SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { name: staff.name, email: staff.email, role: staff.role }
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/signup', async function(req, res) {
  try {
    var name     = (req.body.name || '').trim();
    var email    = (req.body.email || '').trim().toLowerCase();
    var password = req.body.password || '';

    var existing = await mongoose.connection.db.collection('staffs').findOne({ email: email });
    if (existing) return res.status(400).json({ message: 'Email already registered.' });

    var hashed = await bcrypt.hash(password, 10);

    var doc = {
      name: name,
      email: email,
      password: hashed,
      role: 'staff',
      createdAt: new Date()
    };

    await mongoose.connection.db.collection('staffs').insertOne(doc);

    var token = jwt.sign(
      { email: doc.email, role: doc.role },
      SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { name: doc.name, email: doc.email, role: doc.role }
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;