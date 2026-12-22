// GHOSTS: sheet body with a wavy hem, floats. ~1 unit tall, faces +z. Luggage and keys are separate instanced props.
import * as THREE from 'three';
import { toon } from '../../src/gfx.js';
import { sph, ell, cap, cyl, tor, box, U, mirX, mesh } from '../../src/sdf.js';
import { canvasTex, lathe, rb, Inst, INK } from '../../src/kit.js';
import { Kalabalik } from '../../src/kalabalik.js';

export function ghosts(sc, n) {
  const PALE = '#c3dfe6';
  const face = canvasTex(256, 256, x => { x.fillStyle = 'rgba(120,150,215,.55)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(128 + s * 74, 150, 22, 13, 0, 0, 7); x.fill(); } });
  const sheet = (a, b, c) => { const th = Math.atan2(c, a), k = Math.max(0, Math.min(1, (.70 - b) / .64)), r = .285 + .085 * k + .040 * k * k * Math.cos(7 * th), lo = .075 + .050 * Math.cos(7 * th + .9); return Math.max((Math.hypot(a, c) - r) * .85, lo - b, b - .70); };
  const body = mesh(U(.10, sph(0, .70, 0, .285), sheet), [-.46, -.02, -.46, .46, 1.04, .46], 40);
  const arm = mesh(cap([0, 0, 0], [0, -.20, .03], .060, .082), [-.11, -.32, -.10, .11, .09, .14], 18);
  const eye = mesh(ell(0, 0, 0, .072, .092, .034), [-.09, -.11, -.05, .09, .11, .05], 16), pup = mesh(ell(0, 0, 0, .028, .038, .012), [-.035, -.045, -.018, .035, .045, .018], 12);
  const sm = () => toon({ color: PALE, paint: .12, ps: 4, emi: '#7fe0d8', emiK: .10, rim: 1.5 }), em = () => toon({ color: '#fff7dc', emi: '#ffe9a0', emiK: .08, paint: .02, rim: 0, crease: false }), bm = () => toon({ color: INK, flat: 1, rim: 0 });
  const blk = toon({ color: '#3a3358', paint: .2 }), red = toon({ color: '#d8414a', paint: .15 }), pink = toon({ color: '#f29ab8', paint: .2 }), gold = toon({ color: '#f2b632', paint: .1, gloss: .3 }), tas = toon({ color: '#8a5a3a', paint: .3, ps: 14 });
  const hat = mesh(U(.015, cyl(0, .015, 0, .235, .014, .01), cyl(0, .17, 0, .150, .155, .02, .06)), [-.27, -.02, -.27, .27, .36, .27], 32), band = mesh(cyl(0, .060, 0, .158, .028, .008), [-.2, .02, -.2, .2, .1, .2], 26);
  const cap2 = mesh(U(.04, ell(0, .04, 0, .30, .035, .30), ell(0, .09, -.01, .19, .12, .19)), [-.34, -.02, -.34, .34, .24, .34], 32), flo = mesh(U(.01, sph(.17, .11, .13, .055), sph(.10, .10, .185, .05), sph(.21, .10, .06, .045)), [.03, .03, 0, .28, .18, .26], 22);
  const mous = mesh(mirX(U(.02, cap([.015, 0, 0], [.13, -.035, -.02], .036, .030), cap([.13, -.035, -.02], [.23, .035, -.09], .028, .008))), [-.27, -.09, -.14, .27, .08, .06], 44), mono = mesh(tor(0, 0, 0, .098, .012, 'z'), [-.13, -.13, -.03, .13, .13, .03], 40);
  const E = [.105, .06, .262];
  const K = new Kalabalik(sc, n, {
    kafaY: .70, salin: 1, bakis: .030, yuru: 0, agizAci: -.03,
    parcalar: {
      sheet: { geo: body, mat: toon({ color: PALE, paint: .12, ps: 4, emi: '#7fe0d8', emiK: .10, rim: 1.5, map: face, mode: 2, decal: [0, .70, .60, .60] }), rol: 'govde' },
      gozL: { geo: eye, mat: em(), rol: 'goz', p: [-E[0], E[1], E[2]] }, gozR: { geo: eye, mat: em(), rol: 'goz', p: E },
      bebL: { geo: pup, mat: bm(), rol: 'bebek', p: [-E[0], E[1], E[2] + .034] }, bebR: { geo: pup, mat: bm(), rol: 'bebek', p: [E[0], E[1], E[2] + .034] },
      mouth: { geo: mesh(ell(0, -.034, 0, .062, .034, .022), [-.08, -.08, -.035, .08, .012, .035], 18), mat: toon({ color: '#4a2f62', flat: .7, rim: 0 }), rol: 'agiz', p: [0, -.058, .278], e: [-.14, 0, 0] },
      armL: { geo: arm, mat: sm(), rol: 'kolL', p: [-.30, .54, .06], e: [-.25, 0, -.45] }, armR: { geo: arm, mat: sm(), rol: 'kolR', p: [.30, .54, .06], e: [-.25, 0, .45] },
      hat1: { geo: hat, mat: blk, rol: 'kafa', p: [.03, .245, 0], e: [-.08, 0, -.14], var: 1 }, band1: { geo: band, mat: red, rol: 'kafa', p: [.03, .245, 0], e: [-.08, 0, -.14], var: 1 },
      hat2: { geo: cap2, mat: pink, rol: 'kafa', p: [0, .235, -.02], e: [-.12, 0, .10], var: 2 }, flo2: { geo: flo, mat: gold, rol: 'kafa', p: [0, .235, -.02], e: [-.12, 0, .10], var: 2 },
      hat3: { geo: hat, mat: blk, rol: 'kafa', p: [.02, .25, -.02], e: [-.10, 0, -.10], var: 3 }, band3: { geo: band, mat: gold, rol: 'kafa', p: [.02, .25, -.02], e: [-.10, 0, -.10], var: 3 },
      mous3: { geo: mous, mat: tas, rol: 'kafa', p: [0, -.035, .295], var: 3 }, mono3: { geo: mono, mat: gold, rol: 'kafa', p: [E[0], E[1], E[2] + .02], var: 3 },
    },
  });
  // luggage: case + straps/handle (two draw calls), keys: brass + red tag
  const cs = new Inst(sc, rb(.34, .25, .13, .025), toon({ color: '#a8643c', paint: .25, ps: 9, idm: 0 }), n), st = new Inst(sc, mesh(U(0, box(-.10, 0, 0, .020, .130, .070, .006), box(.10, 0, 0, .020, .130, .070, .006), tor(0, .135, 0, .045, .013, 'z')), [-.14, -.15, -.09, .14, .21, .09], 34), toon({ color: '#5a3428', paint: .2 }), n);
  const kb = new Inst(sc, mesh(U(.004, tor(0, .06, 0, .036, .012, 'z'), cap([0, .025, 0], [0, -.09, 0], .011), cap([0, -.085, 0], [.035, -.085, 0], .009), cap([0, -.055, 0], [.028, -.055, 0], .009)), [-.06, -.11, -.02, .06, .12, .02], 40), toon({ color: '#f2b632', paint: .08, gloss: .4 }), 60), kt = new Inst(sc, rb(.075, .115, .016, .008), toon({ color: '#d8414a', paint: .1 }), 60);
  return { K, props: [cs, st, kb, kt], cs, st, kb, kt };
}
