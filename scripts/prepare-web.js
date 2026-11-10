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

// Keep distant decorative peaks out of the ring flight path: on a mobile
// perspective view, large foreground silhouettes can visually cover gates.
let html = fs.readFileSync(sourceHtml, 'utf8');
const mountainLoop = 'for(let i=0;i<22;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(rand(10,25),rand(24,56),6),mat(i%2?0x81685a:0x9b7964));m.position.set(rand(-100,100),rand(3,20),-170-rand(0,260));scene.add(m);world.push(m)}';
if (!html.includes(mountainLoop)) {
  console.error('Could not locate the distant mountain decoration in index.html.');
  process.exit(1);
}
html = html.replace(mountainLoop, '');

// Give the player enough steering range to reach the canyon collision limits.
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
console.log('Web app prepared with clear gate visibility and reachable mobile collision limits.');
