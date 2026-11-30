const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'www');
const lib = path.join(out, 'lib');
const sourceHtml = path.join(root, 'index.html');
const three = path.join(root, 'node_modules', 'three', 'build', 'three.min.js');
const progression = path.join(__dirname, 'progression.js');
const homeStep1 = path.join(__dirname, 'home-step1.js');
const shopStep2 = path.join(__dirname, 'shop-step2.js');
const modeStep3 = path.join(__dirname, 'mode-step3.js');
const modeStep4 = path.join(__dirname, 'mode-step4.js');

for (const [file, description] of [[three, 'Three.js'], [sourceHtml, 'index.html'], [progression, 'progression.js'], [homeStep1, 'home-step1.js'], [shopStep2, 'shop-step2.js'], [modeStep3, 'mode-step3.js'], [modeStep4, 'mode-step4.js']]) {
  if (!fs.existsSync(file)) {
    console.error(`${description} is missing. Run npm install first.`);
    process.exit(1);
  }
}

fs.mkdirSync(lib, { recursive: true });
fs.copyFileSync(three, path.join(lib, 'three.min.js'));

let html = fs.readFileSync(sourceHtml, 'utf8');

const mountainLoop = /for\(let i=0;i<22;i\+\+\)\{const m=new THREE\.Mesh\(new THREE\.ConeGeometry\(rand\(10,25\),rand\(24,56\),6\),mat\(i%2\?0x81685a:0x9b7964\)\);m\.position\.set\(rand\(-100,100\),rand\(3,20\),-170-rand\(0,260\)\);scene\.add\(m\);world\.push\(m\)\}/;
html = html.replace(mountainLoop, '');
html = html.replace('desiredX=tx*6.25,desiredY=ty*3.65', 'desiredX=tx*7.2,desiredY=ty*5.2');

for (const marker of ['function start(', 'function finish(', 'function update(', 'از حلقه جا ماندی', 'به دیواره‌ی صخره‌ای دره خوردی']) {
  if (!html.includes(marker)) {
    console.error(`Cannot prepare game: missing source marker ${marker}`);
    process.exit(1);
  }
}

const closeAt = html.lastIndexOf('})();');
if (closeAt < 0) {
  console.error('Cannot prepare game: closing IIFE marker was not found.');
  process.exit(1);
}

html = html.slice(0, closeAt)
  + '\n' + fs.readFileSync(progression, 'utf8')
  + '\n' + fs.readFileSync(homeStep1, 'utf8')
  + '\n' + fs.readFileSync(shopStep2, 'utf8')
  + '\n' + fs.readFileSync(modeStep3, 'utf8')
  + '\n' + fs.readFileSync(modeStep4, 'utf8')
  + '\n' + html.slice(closeAt);

fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('Prepared the responsive game bundle with four playable modes.');
