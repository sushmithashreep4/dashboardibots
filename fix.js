var fs = require('fs');
var c = fs.readFileSync('server.js', 'utf8');
if (c.indexOf('/api/auth') === -1) {
  fs.writeFileSync('server.js', c.replace('app.use(express.json', "app.use('/api/auth', require('./routes/auth'));\napp.use(express.json"));
  console.log('Done');
} else {
  console.log('Already exists');
}
