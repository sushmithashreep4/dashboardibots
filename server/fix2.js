var fs = require('fs');
var content = `const express    = require('express');
const mongoose   = require('mongoose');
const cors       = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB Connected');

    app.use('/api/auth',     require('./routes/auth'));
    app.use('/api/training', require('./routes/training'));
    app.use('/api/hackathon',require('./routes/hackathon'));
    app.use('/api/lab',      require('./routes/lab'));
    app.use('/api/demo',     require('./routes/demo'));
    app.use('/api/centre',   require('./routes/centre'));
    app.use('/api/campus',   require('./routes/campus'));
    app.use('/api/webinar',  require('./routes/webinar'));

    app.get('/', (req, res) => res.send('ibots API running'));

    app.listen(process.env.PORT || 5000, () => {
      console.log('Server running on port 5000');
    });
  })
  .catch(err => {
    console.log('MongoDB connection failed:', err.message);
  });`;
fs.writeFileSync('server.js', content);
console.log('Done');
