// OKSİJEN: gövdesinde O₂ yazan, iri gözlü minik mavi yaratıklar (aynı parçadan onlarca kopya)
import { toon } from '../../src/gfx.js';
import { sph, ell, cap, mesh } from '../../src/sdf.js';
import { canvasTex, INK } from '../../src/kit.js';
import { Kalabalik, gozler } from '../../src/kalabalik.js';
export function oksijenler(sc, n) {
  const yazi = canvasTex(512, 512, (x, w) => { x.textAlign = 'center'; x.lineJoin = 'round'; x.strokeStyle = INK; x.fillStyle = '#ffffff'; x.lineWidth = 34; x.font = '250px Anton'; x.strokeText('O', w * .40, 350); x.fillText('O', w * .40, 350); x.lineWidth = 26; x.font = '140px Anton'; x.strokeText('2', w * .68, 400); x.fillText('2', w * .68, 400); });
  const mavi = toon({ color: '#4fb4ff', paint: .14, ps: 5, gloss: .35, emi: '#1c5fd0', emiK: .25, map: yazi, mode: 2, decal: [0, .20, .40, .40] }), koyu = toon({ color: '#2a63c8', paint: .15 });
  return new Kalabalik(sc, n, { kafaY: .40, salin: 2.2, bacakAc: 1.0, bakis: .02, parcalar: {
    govde: { geo: mesh(ell(0, .32, 0, .25, .25, .24), [-.32, 0, -.32, .32, .64, .32], 26), mat: mavi, rol: 'govde' }, ...gozler(.085, .06, .175, .072),
    agiz: { geo: mesh(ell(0, 0, 0, .05, .022, .02), [-.08, -.05, -.05, .08, .05, .05], 12), mat: toon({ color: '#5d1526', flat: .6 }), rol: 'agiz', p: [0, -.055, .222] },
    bacakL: { geo: mesh(cap([0, 0, 0], [0, -.10, .02], .035, .05), [-.08, -.18, -.08, .08, .06, .1], 12), mat: koyu, rol: 'bacakL', p: [-.09, .13, 0] }, bacakR: { geo: mesh(cap([0, 0, 0], [0, -.10, .02], .035, .05), [-.08, -.18, -.08, .08, .06, .1], 12), mat: koyu, rol: 'bacakR', p: [.09, .13, 0] },
    kolL: { geo: mesh(cap([0, 0, 0], [-.03, -.13, 0], .028, .038), [-.1, -.2, -.07, .06, .05, .07], 12), mat: koyu, rol: 'kolL', p: [-.23, .33, 0] }, kolR: { geo: mesh(cap([0, 0, 0], [.03, -.13, 0], .028, .038), [-.06, -.2, -.07, .1, .05, .07], 12), mat: koyu, rol: 'kolR', p: [.23, .33, 0] } } });
}
