// Film çapında paylaşılan palet ve yazı tipi yükleyici
export async function fontlar() { for (const w of [800, 900]) { const f = new FontFace('Montserrat', `url(fonts/montserrat-latin-${w}-normal.woff2)`, { weight: String(w) }); await f.load(); document.fonts.add(f); } }
// [ortam, ana ışık, sis, sis yoğunluğu, demet rengi, demet opaklığı, renk çarpanı, kenar ışığı]
export const paletler = {
  gun: ['#827ca6', '#b0937c', '#f2cba6', .0080, '#ffe9b8', .10, [1.04, 1.0, .95], '#fff0c8'],
  sert: ['#80769f', '#b98a62', '#e8b884', .010, '#ffd9a0', .10, [1.05, .99, .93], '#ffe2b0'],
  gunK: ['#9088b2', '#b0937c', '#f2cba6', .0080, '#ffe9b8', .10, [1.04, 1.0, .95], '#fff0c8'],
  sertB: ['#8f86ac', '#b98a62', '#e8b884', .010, '#ffd9a0', .10, [1.05, .99, .94], '#ffe2b0'],
  sertK: ['#8f86ac', '#b98a62', '#e8b884', .010, '#ffd9a0', .10, [1.05, .99, .94], '#ffe2b0'],
  aslanK: ['#7d739e', '#b98556', '#b08466', .014, '#ffc890', .10, [1.04, .98, .96], '#ffc890'],
  aslan: ['#6b6390', '#b98556', '#a5785c', .016, '#ffc890', .10, [1.03, .98, .96], '#ffc890'],
  aksam: ['#7d6494', '#e8894e', '#e8865c', .012, '#ffb070', .14, [1.06, .98, .95], '#ffc080'],
  koridor: ['#51436a', '#5a4034', '#2b1c30', .020, '#ffb070', .10, [1.04, .99, .97], '#ffb878'],
};
export const isik = { gun: [.42, .82, .52], sert: [.42, .82, .52], sertK: [-.42, .74, -.62], gunK: [-.62, .74, -.36], sertB: [-.62, .74, .30], aslanK: [.50, .70, -.60], aslan: [-.5, .74, .45], aksam: [-.72, .42, .50], koridor: [.2, .8, .6] };
