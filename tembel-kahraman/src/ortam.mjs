// Tarayıcısız ortam: filmlerin beklediği document/location/fetch arayüzünün Node karşılığı.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'; import fs from 'node:fs'; import path from 'node:path';
export const kok = path.resolve(import.meta.dirname, '..');
export function ortam(film, w, h) {
  GlobalFonts.registerFromPath(path.join(kok, 'fonts/Anton-Regular.ttf'), 'Anton');
  globalThis.window = globalThis; globalThis.location = { search: `?film=${film}&w=${w}&h=${h}` };
  globalThis.document = { createElement: () => createCanvas(8, 8), fonts: { load: async () => {} }, getElementById: () => null };
  globalThis.fetch = async u => ({ json: async () => JSON.parse(fs.readFileSync(path.join(kok, u), 'utf8')) });
}
