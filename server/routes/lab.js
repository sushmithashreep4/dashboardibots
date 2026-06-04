const router = require('express').Router();
const Enquiry = require('../models/LabEnquiry');

router.get('/', async (req, res) => {
  try {
    const data = await Enquiry.collection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const count = await Enquiry.collection.countDocuments();
    const eid = `LB${1001 + count}`;
    const doc = {
      ...req.body,
      eid,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await Enquiry.collection.insertOne(doc);
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { ObjectId } = require('mongodb');
    await Enquiry.collection.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { ...req.body, updatedAt: new Date() } }
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Enquiry.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;