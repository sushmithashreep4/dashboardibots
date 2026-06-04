const router  = require('express').Router();
const Enquiry = require('../models/CentreEnquiry');

router.get('/', async (req, res) => {
  try {
    const data = await Enquiry.collection.find({}).sort({ createdAt: -1 }).toArray();
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  try {
    const count = await Enquiry.collection.countDocuments();
    const doc = { ...req.body, eid: `CT${1001 + count}`, createdAt: new Date(), updatedAt: new Date() };
    await Enquiry.collection.insertOne(doc);
    res.json(doc);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const { ObjectId } = require('mongodb');
    await Enquiry.collection.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { ...req.body, updatedAt: new Date() } }
    );
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const { ObjectId } = require('mongodb');
    await Enquiry.collection.deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;