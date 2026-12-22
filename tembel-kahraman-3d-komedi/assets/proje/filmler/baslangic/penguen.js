// KALABALIK TANIMI: yeni bir yaratık yapmak için bu dosyayı kopyala. ~1 birim boy, yüz +z'ye bakar, ayak tabanı y=0.
import { toon } from '../../src/gfx.js';
import { ell, cap, tor, U, mesh } from '../../src/sdf.js';
import { canvasTex } from '../../src/kit.js';
import { Kalabalik, gozler } from '../../src/kalabalik.js';

export function penguenler(sahne, n) {
  const siyah = '#33406a', turuncu = '#f59a35';
  // decal: önden yansıtılan doku (mode 2) -> beyaz göbek ve yüz maskesi
  const gobek = canvasTex(256, 384, (x, w, h) => { x.fillStyle = '#fbf6ea'; x.beginPath(); x.ellipse(w / 2, h * .56, w * .33, h * .40, 0, 0, 7); x.fill(); });
  const yuz = canvasTex(256, 256, x => {
    x.fillStyle = '#fbf6ea'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(128 + s * 44, 132, 56, 66, 0, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(255,140,120,.55)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(128 + s * 76, 172, 20, 13, 0, 0, 7); x.fill(); }
  });
  const kanat = mesh(U(.03, cap([0, 0, 0], [0, -.30, .02], .055, .038), ell(0, -.15, 0, .045, .20, .085)), [-.1, -.40, -.13, .1, .09, .13], 48);
  const ayak = mesh(U(.02, ell(0, .02, .05, .075, .032, .10), cap([-.04, .02, .10], [-.06, .015, .17], .024), cap([0, .02, .11], [0, .015, .185], .024), cap([.04, .02, .10], [.06, .015, .17], .024)), [-.11, -.03, -.08, .11, .08, .23], 48);
  return new Kalabalik(sahne, n, {
    kafaY: .70, salin: 1.9, bacakAc: .7, bakis: .026, agizAci: .22,
    parcalar: {
      govde: { geo: mesh(U(.10, ell(0, .40, 0, .27, .36, .25), ell(0, .22, .01, .25, .19, .24)), [-.32, -.02, -.3, .32, .82, .3], 60), mat: toon({ color: siyah, paint: .2, map: gobek, mode: 2, decal: [0, .40, .58, .84] }), rol: 'govde' },
      kuyruk: { geo: mesh(cap([0, .12, -.18], [0, .06, -.33], .055, .02), [-.08, 0, -.38, .08, .2, -.1], 26), mat: toon({ color: siyah, paint: .2 }), rol: 'govde' },
      kafa: { geo: mesh(U(.03, ell(0, .13, 0, .225, .205, .21), cap([0, .32, -.02], [.03, .40, -.06], .022, .008), cap([-.02, .32, -.02], [-.05, .38, -.06], .018, .008)), [-.27, -.1, -.26, .27, .44, .26], 60), mat: toon({ color: siyah, paint: .2, map: yuz, mode: 2, decal: [0, .125, .40, .40] }), rol: 'kafa' },
      ...gozler(.082, .165, .182, .056, { ak: '#ffffff', isi: '#ffffff', isiK: .05, bebek: .42 }),
      gagaUst: { geo: mesh(ell(0, 0, .03, .058, .030, .085), [-.08, -.05, -.07, .08, .05, .14], 34), mat: toon({ color: turuncu, paint: .12 }), rol: 'kafa', p: [0, .100, .195] },
      gagaAlt: { geo: mesh(ell(0, -.012, .02, .046, .020, .065), [-.07, -.05, -.06, .07, .03, .11], 28), mat: toon({ color: '#d9702a', paint: .12 }), rol: 'agiz', p: [0, .082, .190] },
      kanatL: { geo: kanat, mat: toon({ color: siyah, paint: .2 }), rol: 'kolL', p: [-.25, .56, 0], e: [0, 0, -.22] },
      kanatR: { geo: kanat, mat: toon({ color: siyah, paint: .2 }), rol: 'kolR', p: [.25, .56, 0], e: [0, 0, .22] },
      ayakL: { geo: ayak, mat: toon({ color: turuncu, paint: .15 }), rol: 'bacakL', p: [-.12, .02, .03] },
      ayakR: { geo: ayak, mat: toon({ color: turuncu, paint: .15 }), rol: 'bacakR', p: [.12, .02, .03] },
      atki: { geo: mesh(U(.02, tor(0, .70, 0, .185, .052), cap([.10, .68, .17], [.13, .46, .235], .045, .05)), [-.27, .38, -.27, .27, .78, .32], 60), mat: toon({ color: '#e2404a', paint: .3, ps: 9 }), rol: 'govde', var: 1 },
    },
  });
}
