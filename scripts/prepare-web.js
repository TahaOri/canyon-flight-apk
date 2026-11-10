const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'www');
const lib = path.join(out, 'lib');
const three = path.join(root, 'node_modules', 'three', 'build', 'three.min.js');

if (!fs.existsSync(three)) {
  console.error('Three.js is missing. Run `npm install` first.');
  process.exit(1);
}
fs.mkdirSync(lib, { recursive: true });
fs.copyFileSync(path.join(root, 'index.html'), path.join(out, 'index.html'));
fs.copyFileSync(three, path.join(lib, 'three.min.js'));
console.log('Web app prepared in www/');
