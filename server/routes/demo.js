var router = require('express').Router();
var mongoose = require('mongoose');

router.get('/', async function(req, res) {
  try {
    var data = await mongoose.connection.db.collection('demoenquiries').find({}).sort({ createdAt: -1 }).toArray();
    res.json(data);
  } catch(err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async function(req, res) {
  try {
    var count = await mongoose.connection.db.collection('demoenquiries').countDocuments();
    var doc = Object.assign({}, req.body, { eid: 'DM' + (1001 + count), createdAt: new Date(), updatedAt: new Date() });
    await mongoose.connection.db.collection('demoenquiries').insertOne(doc);
    res.json({ success: true, data: doc });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

router.patch('/:id', async function(req, res) {
  try {
    var { ObjectId } = require('mongodb');
    await mongoose.connection.db.collection('demoenquiries').updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body }
    );
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', async function(req, res) {
  try {
    var { ObjectId } = require('mongodb');
    await mongoose.connection.db.collection('demoenquiries').deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;