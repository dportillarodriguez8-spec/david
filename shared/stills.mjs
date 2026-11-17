// Uso: node shared/stills.mjs <proyecto> <IdComp> <carpeta> <frames...>
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const [proj, id, out, ...fs] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve(`${proj}/src/index.js`), publicDir: path.resolve(`${proj}/public`)});
const composition = await selectComposition({serveUrl, id});
for (const f of fs.map(Number)) await renderStill({composition, serveUrl, frame: f, output: `${out}/f${String(f).padStart(4, '0')}.png`, scale: 0.4});
