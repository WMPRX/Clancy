// DÖRT KELEPÇE: 16:9, 1080p60. Bölümler söze bağlıdır; ses.py aynı çapaları kullanır.
import { cekirdek } from './cekirdek.js';
export default async function () {
  const F = await cekirdek(), bol = process.env.ONIZLE ? ['onizle'] : (process.env.BOL ?? 'b1,b2,b3,b4,b5,b6').split(',');
  for (const b of bol) (await import(`./${b}.js`)).default(F);
  F.bitir();
}
