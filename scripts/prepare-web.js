const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'www');
const lib = path.join(out, 'lib');
const sourceHtml = path.join(root, 'index.html');
const three = path.join(root, 'node_modules', 'three', 'build', 'three.min.js');

if (!fs.existsSync(three)) {
  console.error('Three.js is missing. Run `npm install` first.');
  process.exit(1);
}
if (!fs.existsSync(sourceHtml)) {
  console.error('index.html is missing from the project root.');
  process.exit(1);
}

fs.mkdirSync(lib, { recursive: true });
fs.copyFileSync(three, path.join(lib, 'three.min.js'));

// Keep the build step in sync with the current game source. Give the player
// enough steering range to actually reach the canyon collision limits.
let html = fs.readFileSync(sourceHtml, 'utf8');
const oldSteering = 'desiredX=tx*6.25,desiredY=ty*3.65';
const newSteering = 'desiredX=tx*7.2,desiredY=ty*5.2';
if (html.includes(oldSteering)) {
  html = html.replace(oldSteering, newSteering);
} else if (!html.includes(newSteering)) {
  console.error('Could not find the game steering limits in index.html; refusing to build an unexpected version.');
  process.exit(1);
}

for (const required of ['function finish(', 'از حلقه جا ماندی', 'به دیواره‌ی صخره‌ای دره خوردی']) {
  if (!html.includes(required)) {
    console.error(`Game source is missing expected crash behavior: ${required}`);
    process.exit(1);
  }
}

fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('Web app prepared in www/ with the current game, crash rules, and mobile steering range.');
