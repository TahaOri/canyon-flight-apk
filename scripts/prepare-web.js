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

// Add collision rules and visual polish to the source before bundling the app.
const htmlPath = path.join(out, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');
const patches = [
  [
    'plane.position.x=clamp(plane.position.x,-6.4,6.4);plane.position.y=clamp(plane.position.y,-3.6,4.3);',
    "if(Math.abs(plane.position.x)>5.55||plane.position.y>3.65||plane.position.y< -3.35){shake=.9;finish();$('resultTitle').textContent='💥 به دیواره‌ی دره خوردی';$('resultText').textContent='برای زنده ماندن، داخل دره پرواز کن.';return}plane.position.x=clamp(plane.position.x,-6.4,6.4);plane.position.y=clamp(plane.position.y,-3.6,4.3);",
    'play-area collision boundaries'
  ],
  [
    'else{shake=.25}',
    "else{shake=.9;finish();$('resultTitle').textContent='💥 از حلقه جا ماندی';$('resultText').textContent='از مرکز حلقه عبور کن تا پرواز ادامه پیدا کند.';return}",
    'missed-gate collision'
  ],
  [
    'renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));',
    'renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;',
    'mobile-friendly shadow rendering'
  ],
  [
    'const sun=new THREE.DirectionalLight(0xffdfb1,2.1);sun.position.set(-15,25,15);scene.add(sun);',
    'const sun=new THREE.DirectionalLight(0xffdfb1,2.1);sun.position.set(-15,25,15);sun.castShadow=true;sun.shadow.mapSize.set(512,512);sun.shadow.camera.left=-25;sun.shadow.camera.right=25;sun.shadow.camera.top=25;sun.shadow.camera.bottom=-25;scene.add(sun);',
    'directional sunlight and soft shadows'
  ],
  [
    'buildCanyon();buildPlane();buildSky();addEventListener',
    'buildCanyon();buildPlane();buildSky();scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});addEventListener',
    'scene shadow details'
  ]
];
for (const [needle, replacement, description] of patches) {
  if (!html.includes(needle)) {
    console.error(`Could not apply game enhancement: ${description}. Source layout has changed.`);
    process.exit(1);
  }
  html = html.replace(needle, replacement);
}
fs.writeFileSync(htmlPath, html);
console.log('Web app prepared in www/ with collisions and visual enhancements.');
