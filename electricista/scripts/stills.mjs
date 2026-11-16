import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const out = process.argv[2]; const frames = process.argv.slice(3).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.js'), publicDir: path.resolve('public')});
const composition = await selectComposition({serveUrl, id: 'IPElectricidad'});
for (const f of frames) await renderStill({composition, serveUrl, frame: f, output: `${out}/f${String(f).padStart(4, '0')}.png`, scale: 0.4});
