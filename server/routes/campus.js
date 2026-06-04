var router = require('express').Router();
var mongoose = require('mongoose');

router.get('/', async function(req, res) {
  try {
    var data = await mongoose.connection.db.collection('campusenquiries').find({}).sort({ createdAt: -1 }).toArray();
    res.json(data);
  } catch(err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async function(req, res) {
  try {
    var count = await mongoose.connection.db.collection('campusenquiries').countDocuments();
    var doc = Object.assign({}, req.body, { eid: 'CP' + (1001 + count), createdAt: new Date(), updatedAt: new Date() });
    await mongoose.connection.db.collection('campusenquiries').insertOne(doc);
    res.json({ success: true, data: doc });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id', async function(req, res) {
  try {
    var ObjectId = require('mongodb').ObjectId;
    await mongoose.connection.db.collection('campusenquiries').updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: Object.assign({}, req.body, { updatedAt: new Date() }) }
    );
    res.json({ ok: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', async function(req, res) {
  try {
    var ObjectId = require('mongodb').ObjectId;
    await mongoose.connection.db.collection('campusenquiries').deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ ok: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;