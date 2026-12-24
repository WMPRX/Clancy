import { poz, YUZ, S, PI, SIRT, YUZU } from './cekirdek.js';
export default F => { const { C, kam, oyna, K, E, P, kop, eline, koy, Y } = F; const L = [
 ['salon', s => { oyna(K.sen, poz.yuru(1, { pos: [0, 0, 1] })); oyna(K.dev, poz.bagli(1, { pos: [-2.5, 0, -1] }), YUZ.ofkeli); return kam(s, [0, 2.0, 7.4], [0, 1.6, -4], 55); }],
 ['salon', s => { oyna(K.dev, poz.kaldir({ pos: [2, 0, -3] }), YUZ.zor); koy(E.halter, [2, 2.35, -2.95]); P.salon.demirSet(.25); return kam(s, [5, 1.8, 3], [-3, 1.4, -4], 60); }],
 ['koridor', s => { P.koridor.kapak.rotation.y = -1.7; P.koridor.foto.visible = true; P.koridor.enkaz.visible = true; oyna(K.spr, poz.dur(1, { pos: [-1.2, 0, .4], yaw: -2 })); return kam(s, [.8, 1.6, 3.6], [-1.5, 1.4, -1.4], 55); }],
 ['stadyum', s => { P.stadyum.halk(1, { cos: .8, yari: 45 }); P.stadyum.vagon(4); oyna(K.sen, poz.kos(1, { pos: [8, 0, -3], yaw: PI / 2 })); return kam(s, [12, 5, 13], [2, 2, -6], 58); }],
 ['stadyum', s => { P.stadyum.halk(1, { cos: .8, yari: 45 }); oyna(K.dev, poz.dur(1, { pos: [8, .62, -8.2] })); return kam(s, [7, 2.4, -1], [8.3, 2.2, -10], 50); }],
 ['stadyum', s => { P.stadyum.halk(1, { cos: .8, yari: 45, yan: 0 }); return kam(s, [18, 2.4, 6], [34, 3.4, 4], 50); }],
 ['dag', s => { P.dag.durum({ h: 'gunduz' }); oyna(K.usta, poz.dur(1, { pos: [-1, 0, 0] })); oyna(K.sen, poz.dur(1, { pos: [1, 0, -1] })); kop.oyna(1, { p: [-2, 0, .3], mod: 'otur' }); return kam(s, [1, 4.4, 11], [0, 1.4, -4], 58); }],
 ['dag', s => { P.dag.durum({ h: 'aksam', cat: 1, mezar: 1, cukur: [2, 0, 0] }); oyna(K.sen, poz.yumruk(1, 0, { pos: [4.4, 0, -.9], yaw: PI })); return kam(s, [1.2, 1.6, 1.6], [4.4, 1.7, -3], 50); }, 'aksam'],
 ['dag', s => { P.dag.durum({ h: 'safak', yanik: 1, mezar: 1, filiz: 1, moloz: 1, kaya: 0 }); return kam(s, [1, 3, 8], [0, 1, -4], 58); }, 'safak'],
 ['dag', s => { P.dag.durum({ h: 'gece' }); P.dag.yak(1, [...P.dag.kir(-4.2, 3.4, -4.8, 26, 5, 2.6, 1.3), ...P.dag.kir(-.7, 2.4, -5.6, 14, 2.4, 1, 1)]); F.duman(1, [-4, 4.4, -5], 16); return kam(s, [3, 2, 6], [-2, 1.8, -4], 55); }, 'yangin'],
 ['dag', s => { P.dag.durum({ h: 'gece' }); return kam(s, [-2, 5, -8], [12, -6, 30], 55); }, 'gece'],
 ['dag', s => { return kam(s, [12, -3, 16], [5, 1.0, 4], 50); }],
 ['ic', s => { oyna(K.kucuk, poz.otur(1, { pos: [.2, .2, -1.2] })); oyna(K.usta, poz.dur(1, { pos: [-.9, 0, -.5], yaw: .8 })); koy(E.kavanoz, [1.55, .43, .1]); return kam(s, [.4, 1.5, 3.4], [0, 1.0, -1.2], 50); }],
 ['oda', s => { oyna(K.sen, poz.dur(1, { pos: [.5, 0, -1], yaw: PI - .3 })); return kam(s, [-.4, 1.6, 2.4], [.2, 1.6, -2], 45); }],
 ['bilim', s => { P.bilim.goster('terazi', 'araba'); return kam(s, [0, 2.4, 7], [0, 1.4, 0], 45); }],
 ['bilim', s => { P.bilim.renk('kizil'); P.bilim.goster('kemik', 'pres', 'beyin'); return kam(s, [0, 2.4, 7], [0, 1.4, 0], 45); }] ];
 L.forEach(([a, f, h], i) => C(i + .0, a, f, { hava: h })); };
