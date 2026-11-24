// Uso: node shared/stills3d.mjs <proyecto> <carpeta> <Id:frame> ...   (WebGL por software)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const [proj, out, ...items] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve(`${proj}/src/index.js`), publicDir: path.resolve(`${proj}/public`)});
for (const it of items) {
  const [id, fr] = it.split(':');
  const composition = await selectComposition({serveUrl, id, chromiumOptions: {gl: 'angle'}});
  await renderStill({composition, serveUrl, frame: Number(fr), output: `${out}/${id}_${fr}.png`, scale: 0.4, chromiumOptions: {gl: 'angle'}, timeoutInMilliseconds: 120000});
}
