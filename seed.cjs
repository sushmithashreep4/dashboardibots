require('dotenv').config();
var mongoose = require('mongoose');
var bcrypt = require('bcryptjs');

var STAFF = [
  { name: 'Admin',       email: 'info.protowiz@gmail.com', password: 'Ibots26@',        role: 'both'  },
  { name: 'Srinithi',    email: 'srinithi@ibots.com',      password: 'Srinithi@123',    role: 'staff' },
  { name: 'Sharmila',    email: 'sharmila@ibots.com',      password: 'Sharmila@123',    role: 'staff' },
  { name: 'Angel',       email: 'angel@ibots.com',         password: 'Angel@123',       role: 'staff' },
  { name: 'Shakunthala', email: 'shakunthala@ibots.com',   password: 'Shakunthala@123', role: 'staff' },
  { name: 'Pothiraj',    email: 'pothiraj@ibots.com',      password: 'Pothiraj@123',    role: 'staff' },
  { name: 'Sedhupathi',  email: 'sedhupathi@ibots.com',    password: 'Sedhupathi@123',  role: 'staff' },
  { name: 'Yaswanth',    email: 'yaswanth@ibots.com',      password: 'Yaswanth@123',    role: 'staff' },
  { name: 'Jayakumar',   email: 'jayakumar@ibots.com',     password: 'Jayakumar@123',   role: 'staff' },
  { name: 'Hariprasad',  email: 'hariprasad@ibots.com',    password: 'Hariprasad@123',  role: 'staff' },
  { name: 'Dhanush',     email: 'dhanush@ibots.com',       password: 'Dhanush@123',     role: 'staff' }
];

mongoose.connect(process.env.MONGO_URI).then(async function() {
  console.log('Connected');
  var col = mongoose.connection.db.collection('staffs');
  await col.deleteMany({});
  var docs = [];
  for (var i = 0; i < STAFF.length; i++) {
    var s = STAFF[i];
    var hashed = await bcrypt.hash(s.password, 10);
    docs.push({ name: s.name, email: s.email, password: hashed, role: s.role, createdAt: new Date() });
  }
  await col.insertMany(docs);
  console.log('Seeded ' + docs.length + ' staff');
  process.exit(0);
}).catch(function(err) { console.log(err); process.exit(1); });
