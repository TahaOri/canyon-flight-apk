const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'www');
const lib = path.join(out, 'lib');
const sourceHtml = path.join(root, 'index.html');
const three = path.join(root, 'node_modules', 'three', 'build', 'three.min.js');
const required = ['progression.js','home-step1.js','shop-step2.js','mode-step3.js','mode-step4.js','results-step5.js','stats-step6.js'];

for (const name of required) {
  const file = path.join(__dirname, name);
  if (!fs.existsSync(file)) { console.error(`${name} is missing.`); process.exit(1); }
}
if (!fs.existsSync(three) || !fs.existsSync(sourceHtml)) { console.error('Three.js or index.html is missing.'); process.exit(1); }

fs.mkdirSync(lib, { recursive: true });
fs.copyFileSync(three, path.join(lib, 'three.min.js'));

let html = fs.readFileSync(sourceHtml, 'utf8');

// Remove the decorative cone-peak loop regardless of whitespace or its iteration count.
// The previous exact-match regex could silently miss small source formatting changes.
const mountainLoopStart = /for\s*\(\s*let\s+i\s*=\s*0\s*;\s*i\s*<\s*\d+\s*;\s*i\s*\+\+\s*\)\s*\{/g;
let removedMountainLoops = 0;
let candidate;
while ((candidate = mountainLoopStart.exec(html)) !== null) {
  let depth = 1;
  let end = candidate.index + candidate[0].length;
  for (; end < html.length && depth > 0; end++) {
    if (html[end] === '{') depth++;
    else if (html[end] === '}') depth--;
  }
  if (depth !== 0) {
    console.error('Cannot prepare game: decorative mountain loop is not balanced.');
    process.exit(1);
  }
  const loop = html.slice(candidate.index, end);
  if (/ConeGeometry/.test(loop) && /scene\.add\s*\(/.test(loop) && /world\.push\s*\(/.test(loop)) {
    html = html.slice(0, candidate.index) + html.slice(end);
    removedMountainLoops++;
    mountainLoopStart.lastIndex = candidate.index;
  }
}
if (removedMountainLoops === 0) {
  console.error('Cannot prepare game: decorative cone-mountain loop was not found; refusing to build with peaks in the flight path.');
  process.exit(1);
}

html = html.replace('desiredX=tx*6.25,desiredY=ty*3.65', 'desiredX=tx*7.2,desiredY=ty*5.2');

for (const marker of ['function start(', 'function finish(', 'function update(', 'از حلقه جا ماندی', 'به دیواره‌ی صخره‌ای دره خوردی']) {
  if (!html.includes(marker)) { console.error(`Cannot prepare game: missing source marker ${marker}`); process.exit(1); }
}

const closeAt = html.lastIndexOf('})();');
if (closeAt < 0) { console.error('Cannot prepare game: closing IIFE marker was not found.'); process.exit(1); }

let additions = '';
for (const name of required) additions += '\n' + fs.readFileSync(path.join(__dirname, name), 'utf8');
html = html.slice(0, closeAt) + additions + '\n' + html.slice(closeAt);

fs.writeFileSync(path.join(out, 'index.html'), html);
console.log(`Prepared the responsive game bundle; removed ${removedMountainLoops} decorative mountain loop(s).`);
