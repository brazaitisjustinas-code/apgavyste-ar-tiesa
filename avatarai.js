/* =========================================================
   „Apgavystė ar tiesa?“ – modulinė personažų sistema (Avatar Renderer).
   Personažas saugomas kaip mažas objektas su elementų identifikatoriais ir spalvomis, pvz.:
     { v:1, type:'neu', face:'oval', skin:'#E2A985', hair:'side', hairC:'#3B2A22', eyes:'almond', eyeC:'#4F7A54',
       brows:'soft', expr:'smile', beard:'none', outfit:'hoodie', outC:'#1F3A4D', hat:'none', glasses:'round',
       acc:'none', bg:'#5D8C91', tex:'grid' }
   Atvaizdas sudaromas iš sluoksnių (fonas → plaukai už galvos → kaklas → apranga → vaidmens apranga →
   galva → akys → antakiai → barzda → nosis ir burna → ūsai → plaukai → galvos apdangalas → akiniai →
   aksesuarai → vaidmens atributai). Visi elementai pritaikomi pagal veido formą ir kūno tipą,
   todėl tarpusavyje dera be persidengimo klaidų.
   AV.render(cfg, {mode:'neutral'|'scam'|'det', crop:'head'|'bust', tag:'OP-…', anim:true})
   ========================================================= */
(function () {
  var AV = {};
  var INK = '#1B1718', PAPER = '#F4EEE4';

  /* ---------- spalvų paletės ---------- */
  var SKIN = ['#F6D9C6', '#EFC4A5', '#E3AC88', '#D59C72', '#C0855C', '#A46B43', '#835233', '#663E24', '#4B2C1B', '#F0CBA2'];
  var HAIRC = ['#1E1A1A', '#3B2A22', '#5A3B26', '#7A4A2A', '#8E3B22', '#C0652E', '#D8B26A', '#ECE0BC', '#8D8A86', '#E9E7E2', '#2F6F73', '#6E2433', '#5B4A86'];
  var EYEC = ['#5A3A22', '#2A1C14', '#7B6A3A', '#4F7A54', '#4A79A6', '#7D8A92', '#A8742E'];
  var OUTC = ['#2B2D31', '#1F3A4D', '#5B6B4A', '#7A2E33', '#B89B6A', '#D9D2C3', '#3E5C66', '#6B4E3D', '#8C8F93', '#C46A3F', '#3A3F6B', '#E3B04B'];
  var BGC = ['#D9D0C1', '#C9B79C', '#8FA3A6', '#5D8C91', '#2F4A57', '#3B3A3F', '#A63D40', '#C6A15B', '#7A8B6F', '#B5694E', '#6E6A8E', '#E6DFD3', '#1D2428', '#9C8BA0'];

  function hx(c) { c = c.replace('#', ''); return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; }
  function toHex(a) { return '#' + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function shade(c, f) { var a = hx(c); return toHex(a.map(function (v) { return f < 0 ? v * (1 + f) : v + (255 - v) * f; })); }
  function lum(c) { var a = hx(c); return (0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2]) / 255; }
  AV.shade = shade;

  /* ---------- geometrija ---------- */
  var CX = 100, EY = 104;
  function R(x) { return CX + x; }
  function L(x) { return CX - x; }
  function n(v) { return Math.round(v * 10) / 10; }

  // Veido formos: cw – skruostų plotis, jw/jy – žandikaulis, hw/hy – smakras. Viršugalvis visiems vienodas (y≈56),
  // todėl šukuosenos ir galvos apdangalai visada sutampa.
  var FACES = [
    { id: 'oval', t: 'Ovalus', cw: 36, jw: 28, jy: 134, hw: 10, hy: 150 },
    { id: 'round', t: 'Apvalus', cw: 38.5, jw: 33, jy: 131, hw: 16, hy: 147 },
    { id: 'square', t: 'Kampuotas', cw: 37, jw: 35, jy: 137, hw: 20, hy: 149 },
    { id: 'heart', t: 'Širdies', cw: 38, jw: 24, jy: 132, hw: 6, hy: 150 },
    { id: 'long', t: 'Pailgas', cw: 34, jw: 29, jy: 141, hw: 11, hy: 157 },
    { id: 'diamond', t: 'Rombo', cw: 39, jw: 25, jy: 135, hw: 8, hy: 151 },
    { id: 'pear', t: 'Platus žandikaulis', cw: 35, jw: 37, jy: 137, hw: 18, hy: 149 }
  ];
  function facePath(f) {
    var cw = f.cw, jw = f.jw, jy = f.jy, hw = f.hw, hy = f.hy;
    return 'M100,56 C' + R(24) + ',56 ' + R(cw) + ',68 ' + R(cw) + ',96 C' + R(cw) + ',' + (jy - 16) + ' ' + R(jw + 3) + ',' + (jy - 6) + ' ' + R(jw) + ',' + jy +
      ' C' + R(jw - 5) + ',' + (hy - 5) + ' ' + R(hw + 6) + ',' + hy + ' ' + R(hw) + ',' + hy + ' Q100,' + (hy + 3) + ' ' + L(hw) + ',' + hy +
      ' C' + L(hw + 6) + ',' + hy + ' ' + L(jw - 5) + ',' + (hy - 5) + ' ' + L(jw) + ',' + jy + ' C' + L(jw + 3) + ',' + (jy - 6) + ' ' + L(cw) + ',' + (jy - 16) + ' ' + L(cw) + ',96' +
      ' C' + L(cw) + ',68 ' + L(24) + ',56 100,56Z';
  }

  // Kūno tipas ir bruožų išraiška. Nė vienas kitas elementas nuo jo nepriklauso.
  var TYPES = [
    { id: 'soft', t: 'Švelnūs bruožai', sw: 60, nw: 12.5, soft: 1 },
    { id: 'neu', t: 'Neutralūs bruožai', sw: 67, nw: 14, soft: 0 },
    { id: 'bold', t: 'Ryškūs bruožai', sw: 75, nw: 16.5, soft: -1 },
    { id: 'broad', t: 'Tvirtas sudėjimas', sw: 83, nw: 18.5, soft: -1 }
  ];
  function torso(sw, nw, extra) {
    var s = sw + (extra || 0), top = 172;
    return 'M' + L(s + 9) + ',224 C' + L(s + 7) + ',198 ' + L(s - 2) + ',184 ' + L(s - 20) + ',180 L' + L(nw + 7) + ',' + top +
      ' Q100,' + (top + 9) + ' ' + R(nw + 7) + ',' + top + ' L' + R(s - 20) + ',180 C' + R(s - 2) + ',184 ' + R(s + 7) + ',198 ' + R(s + 9) + ',224Z';
  }

  /* ---------- SVG pagalbinės ---------- */
  function P(d, fill, sw, extra) { return '<path d="' + d + '" fill="' + (fill || 'none') + '"' + (sw ? ' stroke="' + INK + '" stroke-width="' + sw + '" stroke-linejoin="round" stroke-linecap="round"' : '') + (extra || '') + '/>'; }
  function S(d, color, w, extra) { return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>'; }
  function C(x, y, r, fill, sw, extra) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + r + '" fill="' + fill + '"' + (sw ? ' stroke="' + INK + '" stroke-width="' + sw + '"' : '') + (extra || '') + '/>'; }
  function E(x, y, rx, ry, fill, sw, extra) { return '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (sw ? ' stroke="' + INK + '" stroke-width="' + sw + '"' : '') + (extra || '') + '/>'; }
  function mir(fn) { return fn(1) + fn(-1); } // simetriški elementai: fn(sign)
  function X(s, x) { return CX + s * x; }

  /* ---------- šukuosenos ----------
     Kiekviena funkcija gauna veido formą ir grąžina: back (už galvos), front (virš veido), over (virš aprangos), tall. */
  function cap(cw, top, lineY, sideY) {
    // pagrindinė „kepurėlė“: viršugalvis + plaukų linija ties kakta
    sideY = sideY || 100;
    return 'M' + L(cw + 2.5) + ',' + sideY + ' C' + L(cw + 4) + ',' + (top + 18) + ' ' + L(24) + ',' + top + ' 100,' + top + ' C' + R(24) + ',' + top + ' ' + R(cw + 4) + ',' + (top + 18) + ' ' + R(cw + 2.5) + ',' + sideY +
      ' L' + R(cw - 3) + ',' + sideY + ' C' + R(cw - 4) + ',' + (lineY + 6) + ' ' + R(18) + ',' + lineY + ' 100,' + lineY + ' C' + L(18) + ',' + lineY + ' ' + L(cw - 4) + ',' + (lineY + 6) + ' ' + L(cw - 3) + ',' + sideY + 'Z';
  }
  var HAIRS = [
    { id: 'bald', t: 'Plika galva', f: function (f, c) { return { front: S('M' + L(14) + ',66 Q100,60 ' + R(4) + ',63', shade(c.skin, 0.35), 3, ' opacity=".7"') }; } },
    { id: 'buzz', t: 'Trumpai nukirpti', f: function (f, c) { return { front: P(cap(f.cw, 50, 70, 96), c.hairC, 0, ' opacity=".85"') + P(cap(f.cw, 50, 70, 96), 'url(#avp-dots)', 0, ' opacity=".5"') }; } },
    { id: 'crew', t: 'Klasikinis trumpas', f: function (f, c) {
      var cw = f.cw;
      return { front: P('M' + L(cw + 2.5) + ',98 C' + L(cw + 5) + ',56 ' + L(24) + ',42 100,43 C' + R(26) + ',42 ' + R(cw + 5) + ',56 ' + R(cw + 2.5) + ',98 L' + R(cw - 3) + ',98 C' + R(cw - 3) + ',80 ' + R(26) + ',72 ' + R(10) + ',70 C' + R(2) + ',74 ' + L(10) + ',68 ' + L(20) + ',71 C' + L(cw - 4) + ',74 ' + L(cw - 3) + ',84 ' + L(cw - 3) + ',98Z', c.hairC, 2.2) +
        S('M' + L(12) + ',52 Q' + L(2) + ',48 ' + R(10) + ',51', c.hl, 2.2) };
    } },
    { id: 'side', t: 'Šoninis skyrimas', f: function (f, c) {
      var cw = f.cw;
      return { front: P('M' + L(cw + 2.5) + ',100 C' + L(cw + 6) + ',56 ' + L(26) + ',40 ' + L(4) + ',41 C' + R(22) + ',38 ' + R(cw + 6) + ',52 ' + R(cw + 2.5) + ',100 L' + R(cw - 3) + ',100 C' + R(cw - 4) + ',84 ' + R(cw - 8) + ',72 ' + R(20) + ',66 C' + R(6) + ',62 ' + L(10) + ',70 ' + L(24) + ',82 C' + L(cw - 4) + ',86 ' + L(cw - 3) + ',92 ' + L(cw - 3) + ',100Z', c.hairC, 2.2) +
        S('M' + L(12) + ',44 L' + L(14) + ',58', INK, 1.6) + S('M' + R(2) + ',48 C' + R(14) + ',48 ' + R(24) + ',54 ' + R(30) + ',66', c.hl, 2.2) };
    } },
    { id: 'slick', t: 'Atgal sušukuoti', f: function (f, c) {
      var cw = f.cw;
      return { front: P(cap(cw, 38, 64, 96), c.hairC, 2.2) + S('M' + L(16) + ',62 C' + L(14) + ',50 ' + L(6) + ',44 ' + R(4) + ',42', c.hl, 2) + S('M' + R(2) + ',62 C' + R(4) + ',52 ' + R(12) + ',46 ' + R(22) + ',46', c.hl, 2) + S('M' + R(18) + ',64 C' + R(22) + ',56 ' + R(28) + ',54 ' + R(32) + ',56', c.hl, 2) };
    } },
    { id: 'curls', t: 'Trumpos garbanos', f: function (f, c) {
      var cw = f.cw, out = '', pts = [[-cw - 1, 92], [-cw + 1, 76], [-cw + 8, 62], [-24, 50], [-12, 44], [0, 42], [12, 44], [24, 50], [cw - 8, 62], [cw - 1, 76], [cw + 1, 92]];
      var base = P(cap(cw, 46, 70, 98), c.hairC, 2.2);
      pts.forEach(function (p) { out += C(CX + p[0], p[1], 8.5, c.hairC, 2.2); });
      var fr = [[-20, 68], [-8, 66], [5, 66], [18, 68]];
      fr.forEach(function (p) { out += C(CX + p[0], p[1], 7.5, c.hairC, 2.2); });
      return { front: base + out + S('M' + L(4) + ',46 a4,4 0 0 1 7,1 M' + R(18) + ',54 a4,4 0 0 1 6,3 M' + L(26) + ',60 a4,4 0 0 1 5,-2', c.hl, 1.8) };
    } },
    { id: 'afro', t: 'Afro', tall: 1, f: function (f, c) {
      var cw = f.cw;
      return { back: P('M' + L(cw + 20) + ',118 C' + L(cw + 30) + ',56 ' + L(30) + ',22 100,22 C' + R(30) + ',22 ' + R(cw + 30) + ',56 ' + R(cw + 20) + ',118 C' + R(cw + 12) + ',128 ' + R(cw + 2) + ',122 ' + R(cw) + ',112 L' + L(cw) + ',112 C' + L(cw + 2) + ',122 ' + L(cw + 12) + ',128 ' + L(cw + 20) + ',118Z', c.hairC, 2.2) +
          P('M' + L(cw + 20) + ',118 C' + L(cw + 30) + ',56 ' + L(30) + ',22 100,22 C' + R(30) + ',22 ' + R(cw + 30) + ',56 ' + R(cw + 20) + ',118', 'url(#avp-dots)', 0, ' opacity=".35"'),
        front: P(cap(cw, 44, 70, 100), c.hairC, 0) + S('M' + L(cw - 3) + ',100 C' + L(cw - 4) + ',82 ' + L(18) + ',70 100,70 C' + R(18) + ',70 ' + R(cw - 4) + ',82 ' + R(cw - 3) + ',100', INK, 2.2) +
          S('M' + L(30) + ',40 a6,6 0 0 1 10,-4 M' + R(20) + ',34 a6,6 0 0 1 10,4 M' + L(cw + 14) + ',70 a6,6 0 0 1 4,-9', c.hl, 2) };
    } },
    { id: 'mohawk', t: 'Irokezas', tall: 1, f: function (f, c) {
      var cw = f.cw;
      return { front: P(cap(cw, 52, 72, 96), c.hairC, 0, ' opacity=".55"') + P(cap(cw, 52, 72, 96), 'url(#avp-dots)', 0, ' opacity=".45"') +
        P('M' + L(10) + ',72 L' + L(14) + ',44 L' + L(6) + ',36 L' + L(9) + ',24 L' + R(2) + ',28 L' + R(4) + ',18 L' + R(11) + ',30 L' + R(16) + ',26 L' + R(13) + ',44 L' + R(10) + ',72 Q100,76 ' + L(10) + ',72Z', c.hairC, 2.2) +
        S('M' + R(2) + ',34 L' + R(1) + ',62', c.hl, 2) };
    } },
    { id: 'bob', t: 'Kirpimas iki smakro', f: function (f, c) {
      var cw = f.cw;
      return { back: P('M' + L(cw + 8) + ',100 C' + L(cw + 10) + ',52 ' + L(28) + ',38 100,38 C' + R(28) + ',38 ' + R(cw + 10) + ',52 ' + R(cw + 8) + ',100 L' + R(cw + 10) + ',140 C' + R(cw + 2) + ',146 ' + R(cw - 8) + ',146 ' + R(cw - 12) + ',142 L' + L(cw - 12) + ',142 C' + L(cw - 8) + ',146 ' + L(cw + 2) + ',146 ' + L(cw + 10) + ',140Z', c.hairC, 2.2),
        front: P('M' + L(cw + 6) + ',112 C' + L(cw + 8) + ',54 ' + L(24) + ',40 100,40 C' + R(24) + ',40 ' + R(cw + 8) + ',54 ' + R(cw + 6) + ',112 L' + R(cw - 2) + ',116 C' + R(cw - 2) + ',96 ' + R(cw - 4) + ',84 ' + R(cw - 8) + ',78 L' + L(cw - 8) + ',80 C' + L(cw - 4) + ',86 ' + L(cw - 2) + ',96 ' + L(cw - 2) + ',116Z', c.hairC, 2.2) +
          P('M' + L(cw - 5) + ',84 C' + L(cw - 6) + ',60 ' + L(14) + ',50 100,50 C' + R(14) + ',50 ' + R(cw - 6) + ',60 ' + R(cw - 5) + ',84 L' + R(18) + ',80 L' + R(8) + ',84 L' + L(4) + ',80 L' + L(16) + ',84 Z', c.hairC, 0) + S('M' + L(cw - 5) + ',84 L' + L(16) + ',84 L' + L(4) + ',80 L' + R(8) + ',84 L' + R(18) + ',80 L' + R(cw - 5) + ',84', INK, 2.2) +
          S('M' + L(18) + ',48 C' + L(6) + ',44 ' + R(10) + ',44 ' + R(22) + ',50', c.hl, 2.2) };
    } },
    { id: 'long', t: 'Ilgi tiesūs', f: function (f, c) {
      var cw = f.cw;
      return { back: P('M' + L(cw + 6) + ',100 C' + L(cw + 8) + ',52 ' + L(28) + ',38 100,38 C' + R(28) + ',38 ' + R(cw + 8) + ',52 ' + R(cw + 6) + ',100 C' + R(cw + 10) + ',150 ' + R(cw + 14) + ',186 ' + R(cw + 10) + ',206 L' + L(cw + 10) + ',206 C' + L(cw + 14) + ',186 ' + L(cw + 10) + ',150 ' + L(cw + 6) + ',100Z', c.hairC, 2.2) + S('M' + L(cw + 2) + ',150 L' + L(cw + 4) + ',196 M' + R(cw + 2) + ',150 L' + R(cw + 4) + ',196', c.dk, 2),
        front: P('M' + L(cw + 4) + ',118 C' + L(cw + 6) + ',54 ' + L(22) + ',40 100,42 C' + R(22) + ',40 ' + R(cw + 6) + ',54 ' + R(cw + 4) + ',118 L' + R(cw - 2) + ',120 C' + R(cw - 2) + ',96 ' + R(cw - 6) + ',72 ' + R(4) + ',60 L100,52 L' + L(4) + ',60 C' + L(cw - 6) + ',72 ' + L(cw - 2) + ',96 ' + L(cw - 2) + ',120Z', c.hairC, 2.2) +
          S('M100,46 L100,56', INK, 1.4) + S('M' + R(8) + ',52 C' + R(18) + ',58 ' + R(26) + ',70 ' + R(30) + ',86 M' + L(8) + ',52 C' + L(18) + ',58 ' + L(26) + ',70 ' + L(30) + ',86', c.hl, 2) };
    } },
    { id: 'pony', t: 'Arklio uodega', f: function (f, c) {
      var cw = f.cw;
      return { back: P('M' + R(cw - 4) + ',62 C' + R(cw + 20) + ',60 ' + R(cw + 26) + ',96 ' + R(cw + 18) + ',140 C' + R(cw + 14) + ',156 ' + R(cw + 4) + ',162 ' + R(cw - 2) + ',158 C' + R(cw + 10) + ',130 ' + R(cw + 8) + ',96 ' + R(cw - 8) + ',76Z', c.hairC, 2.2) + S('M' + R(cw + 12) + ',90 C' + R(cw + 16) + ',110 ' + R(cw + 14) + ',130 ' + R(cw + 8) + ',148', c.hl, 2),
        front: P(cap(cw, 42, 66, 98), c.hairC, 2.2) + E(R(cw - 3), 64, 4, 6, c.dk, 1.8) + S('M' + L(18) + ',62 C' + L(10) + ',50 ' + R(6) + ',46 ' + R(cw - 6) + ',60 M' + L(4) + ',64 C' + R(4) + ',54 ' + R(16) + ',52 ' + R(cw - 6) + ',62', c.hl, 1.8) };
    } },
    { id: 'bun', t: 'Kuodas', tall: 1, f: function (f, c) {
      var cw = f.cw;
      return { back: C(100, 32, 15, c.hairC, 2.2) + S('M90,26 Q100,20 110,26', c.hl, 2),
        front: P(cap(cw, 44, 66, 98), c.hairC, 2.2) + P('M90,46 Q100,42 110,46 L110,50 Q100,47 90,50Z', c.dk, 1.6) + S('M' + L(20) + ',62 C' + L(14) + ',52 ' + L(4) + ',50 100,50 M' + R(20) + ',62 C' + R(14) + ',52 ' + R(4) + ',50 100,50', c.hl, 1.8) };
    } },
    { id: 'braids', t: 'Dvi kasos', f: function (f, c) {
      var cw = f.cw, br = '';
      [1, -1].forEach(function (s) {
        var x = X(s, cw + 2);
        for (var i = 0; i < 6; i++) br += E(x + s * 1.5, 124 + i * 13, 6.5, 8, c.hairC, 2);
        br += P('M' + n(x - 4) + ',198 L' + n(x + 4) + ',198 L' + n(x + 2) + ',210 L' + n(x - 2) + ',210Z', c.hairC, 1.6) + '<rect x="' + n(x - 5) + '" y="193" width="10" height="4" fill="' + c.acc + '" stroke="' + INK + '" stroke-width="1.4"/>';
      });
      return { front: P(cap(cw, 44, 68, 112), c.hairC, 2.2) + S('M100,46 L100,64', INK, 1.4) + S('M' + R(6) + ',50 C' + R(18) + ',54 ' + R(26) + ',62 ' + R(30) + ',76 M' + L(6) + ',50 C' + L(18) + ',54 ' + L(26) + ',62 ' + L(30) + ',76', c.hl, 1.8), over: br };
    } },
    { id: 'wavy', t: 'Banguoti iki pečių', f: function (f, c) {
      var cw = f.cw;
      return { back: P('M' + L(cw + 8) + ',96 C' + L(cw + 12) + ',48 ' + L(28) + ',36 100,36 C' + R(28) + ',36 ' + R(cw + 12) + ',48 ' + R(cw + 8) + ',96 C' + R(cw + 18) + ',116 ' + R(cw + 6) + ',132 ' + R(cw + 16) + ',150 C' + R(cw + 24) + ',164 ' + R(cw + 14) + ',178 ' + R(cw + 4) + ',180 L' + L(cw + 4) + ',180 C' + L(cw + 14) + ',178 ' + L(cw + 24) + ',164 ' + L(cw + 16) + ',150 C' + L(cw + 6) + ',132 ' + L(cw + 18) + ',116 ' + L(cw + 8) + ',96Z', c.hairC, 2.2),
        front: P('M' + L(cw + 5) + ',114 C' + L(cw + 8) + ',52 ' + L(20) + ',38 ' + L(2) + ',42 C' + R(24) + ',38 ' + R(cw + 8) + ',54 ' + R(cw + 5) + ',114 C' + R(cw) + ',104 ' + R(cw - 2) + ',92 ' + R(cw - 4) + ',84 C' + R(cw - 10) + ',70 ' + R(14) + ',62 ' + R(2) + ',62 C' + L(8) + ',66 ' + L(20) + ',62 ' + L(28) + ',74 C' + L(cw - 2) + ',84 ' + L(cw) + ',100 ' + L(cw + 5) + ',114Z', c.hairC, 2.2) +
          S('M' + L(20) + ',48 C' + L(10) + ',44 ' + R(4) + ',44 ' + R(16) + ',48 M' + R(cw + 4) + ',124 C' + R(cw + 10) + ',134 ' + R(cw + 6) + ',142 ' + R(cw + 12) + ',152', c.hl, 2) };
    } },
    { id: 'pixie', t: 'Trumpas su kirpčiukais', f: function (f, c) {
      var cw = f.cw;
      return { front: P('M' + L(cw + 2.5) + ',102 C' + L(cw + 5) + ',54 ' + L(24) + ',42 100,42 C' + R(26) + ',42 ' + R(cw + 5) + ',54 ' + R(cw + 2.5) + ',100 L' + R(cw - 3) + ',98 C' + R(cw - 4) + ',84 ' + R(cw - 8) + ',76 ' + R(cw - 12) + ',74 L' + R(10) + ',84 L' + R(4) + ',74 L' + L(8) + ',82 L' + L(12) + ',72 L' + L(24) + ',82 C' + L(cw - 4) + ',84 ' + L(cw - 3) + ',92 ' + L(cw - 3) + ',102Z', c.hairC, 2.2) +
        S('M' + L(14) + ',50 C' + L(2) + ',48 ' + R(12) + ',50 ' + R(22) + ',58', c.hl, 2) };
    } },
    { id: 'locs', t: 'Dredai', f: function (f, c) {
      var cw = f.cw, b = '', fr = '';
      [-1, 1].forEach(function (s) {
        for (var i = 0; i < 4; i++) { var x = X(s, cw - 2 + i * 4.5); b += S('M' + n(x) + ',80 C' + n(x + s * 4) + ',120 ' + n(x + s * 2) + ',150 ' + n(x + s * 6) + ',' + (178 - i * 4), INK, 8.5) + S('M' + n(x) + ',80 C' + n(x + s * 4) + ',120 ' + n(x + s * 2) + ',150 ' + n(x + s * 6) + ',' + (178 - i * 4), c.hairC, 5.2); }
      });
      [-22, -11, 0, 11, 22].forEach(function (dx, i) { fr += S('M' + (100 + dx) + ',50 C' + (100 + dx * 1.15) + ',62 ' + (100 + dx * 1.25) + ',68 ' + (100 + dx * 1.3) + ',' + (78 - Math.abs(dx) * 0.2), INK, 8) + S('M' + (100 + dx) + ',50 C' + (100 + dx * 1.15) + ',62 ' + (100 + dx * 1.25) + ',68 ' + (100 + dx * 1.3) + ',' + (78 - Math.abs(dx) * 0.2), c.hairC, 4.8); });
      return { back: b, front: P(cap(cw, 42, 62, 100), c.hairC, 2.2) + fr };
    } },
    { id: 'curtain', t: 'Vidurinis skyrimas', f: function (f, c) {
      var cw = f.cw;
      return { front: P('M' + L(cw + 3) + ',108 C' + L(cw + 6) + ',54 ' + L(24) + ',40 100,40 C' + R(24) + ',40 ' + R(cw + 6) + ',54 ' + R(cw + 3) + ',108 L' + R(cw - 2) + ',110 C' + R(cw - 4) + ',92 ' + R(cw - 10) + ',80 ' + R(18) + ',74 C' + R(8) + ',70 ' + R(3) + ',64 100,56 C' + L(3) + ',64 ' + L(8) + ',70 ' + L(18) + ',74 C' + L(cw - 10) + ',80 ' + L(cw - 4) + ',92 ' + L(cw - 2) + ',110Z', c.hairC, 2.2) +
        S('M' + R(6) + ',50 C' + R(16) + ',54 ' + R(24) + ',62 ' + R(30) + ',80 M' + L(6) + ',50 C' + L(16) + ',54 ' + L(24) + ',62 ' + L(30) + ',80', c.hl, 2) };
    } },
    { id: 'spiky', t: 'Spygliuoti', tall: 1, f: function (f, c) {
      var cw = f.cw;
      return { front: P('M' + L(cw + 2.5) + ',98 L' + L(cw + 8) + ',70 L' + L(cw - 2) + ',66 L' + L(cw + 2) + ',46 L' + L(18) + ',50 L' + L(16) + ',30 L' + L(4) + ',44 L' + R(4) + ',26 L' + R(10) + ',44 L' + R(24) + ',32 L' + R(22) + ',52 L' + R(cw + 4) + ',48 L' + R(cw - 1) + ',66 L' + R(cw + 8) + ',72 L' + R(cw + 2.5) + ',98 L' + R(cw - 3) + ',98 C' + R(cw - 4) + ',82 ' + R(18) + ',72 100,72 C' + L(18) + ',72 ' + L(cw - 4) + ',82 ' + L(cw - 3) + ',98Z', c.hairC, 2.2) +
        S('M' + R(4) + ',34 L' + R(2) + ',52 M' + L(14) + ',38 L' + L(10) + ',54', c.hl, 2) };
    } },
    { id: 'longcurl', t: 'Ilgos garbanos', f: function (f, c) {
      var cw = f.cw, b = '', fr = '';
      var pts = [[-cw - 10, 104], [-cw - 14, 124], [-cw - 12, 146], [-cw - 16, 166], [-cw - 8, 186], [cw + 10, 104], [cw + 14, 124], [cw + 12, 146], [cw + 16, 166], [cw + 8, 186], [-cw - 8, 80], [cw + 8, 80], [-cw + 2, 196], [cw - 2, 196]];
      pts.forEach(function (p) { b += C(CX + p[0], p[1], 12, c.hairC, 2.2); });
      var tp = [[-cw, 70], [-24, 50], [-8, 44], [8, 44], [24, 50], [cw, 70], [-cw - 2, 92], [cw + 2, 92]];
      tp.forEach(function (p) { fr += C(CX + p[0], p[1], 11, c.hairC, 2.2); });
      return { back: P('M' + L(cw + 14) + ',90 L' + R(cw + 14) + ',90 L' + R(cw + 14) + ',196 L' + L(cw + 14) + ',196Z', c.hairC) + b,
        front: P(cap(cw, 42, 66, 108), c.hairC, 2.2) + fr + P('M' + L(cw - 4) + ',100 C' + L(cw - 4) + ',70 ' + L(16) + ',60 100,60 C' + R(16) + ',60 ' + R(cw - 4) + ',70 ' + R(cw - 4) + ',100 L' + R(cw - 8) + ',84 C' + R(20) + ',70 ' + L(20) + ',70 ' + L(cw - 8) + ',84Z', c.hairC) +
          S('M' + L(12) + ',46 a5,5 0 0 1 8,0 M' + R(20) + ',52 a5,5 0 0 1 7,4 M' + L(cw + 12) + ',140 a5,5 0 0 1 4,-7', c.hl, 1.8) };
    } }
  ];

  /* ---------- akys, antakiai, išraiškos ---------- */
  var EYES = [
    { id: 'round', t: 'Apvalios', rx: 5.6, ry: 5.4 },
    { id: 'almond', t: 'Migdolinės', rx: 7, ry: 4.4, pt: 1 },
    { id: 'narrow', t: 'Siauros', rx: 7, ry: 3, pt: 1 },
    { id: 'hooded', t: 'Gilios', rx: 6.4, ry: 4.8, lid: 0.3 },
    { id: 'wide', t: 'Didelės', rx: 7.2, ry: 6.2 },
    { id: 'sleepy', t: 'Mieguistos', rx: 6.6, ry: 5, lid: 0.36 },
    { id: 'up', t: 'Pakeltais kampučiais', rx: 7, ry: 4.4, pt: 1, tilt: -7 }
  ];
  var BROWS = [
    { id: 'soft', t: 'Švelnūs', d: 'M-8,1 Q0,-3 8,0', w: 2.6 },
    { id: 'straight', t: 'Tiesūs', d: 'M-8,0 L8,-1', w: 3 },
    { id: 'arched', t: 'Išlenkti', d: 'M-8,2 Q-1,-5 8,1', w: 2.4 },
    { id: 'thick', t: 'Stori', d: 'M-9,1 Q0,-3 9,0', w: 4.8 },
    { id: 'thin', t: 'Ploni', d: 'M-8,1 Q0,-2.5 8,0', w: 1.5 },
    { id: 'angled', t: 'Kampuoti', d: 'M-8,2 L3,-3 L8,0', w: 2.8 },
    { id: 'bushy', t: 'Kuoduoti', d: 'M-9,2 Q-2,-4 9,0', w: 5.6, rough: 1 }
  ];
  // Išraiška keičia burną, antakių padėtį ir vokus.
  var EXPRS = [
    { id: 'neutral', t: 'Rami', m: 'M91,134 Q100,136 109,134' },
    { id: 'smile', t: 'Šypsena', m: 'M88,131 Q100,142 112,131', cheek: 1, lowLid: 0.1 },
    { id: 'grin', t: 'Plati šypsena', open: 'M87,130 Q100,147 113,130 Q100,134 87,130Z', teeth: 'M89,131 Q100,134.5 111,131 L110,134.5 Q100,137 90,134.5Z', cheek: 1, lowLid: 0.2 },
    { id: 'smirk', t: 'Šypsnys kampučiu', m: 'M90,135 Q102,136 112,129', browR: -3 },
    { id: 'serious', t: 'Rimta', m: 'M91,135 L109,135', browIn: 3 },
    { id: 'surprised', t: 'Nustebusi', open: 'M100,130 C105,130 106,142 100,142 C94,142 95,130 100,130Z', browDy: -4, eyeS: 1.12 },
    { id: 'skeptic', t: 'Skeptiška', m: 'M91,135 Q100,134 109,132', browR: -5, browLIn: 2 },
    { id: 'determined', t: 'Ryžtinga', m: 'M90,134 Q100,133 110,134', browIn: 4, lowLid: 0.1 },
    { id: 'worried', t: 'Sunerimusi', m: 'M90,136 Q95,132 100,135 Q105,132 110,136', browOut: 3 },
    { id: 'laugh', t: 'Juokiasi', open: 'M88,130 Q100,148 112,130Z', teeth: 'M89.5,130.5 L110.5,130.5 L109,134 Q100,135.5 91,134Z', closed: 1, cheek: 1 },
    { id: 'sly', t: 'Gudri', m: 'M92,134 Q101,138 110,132', lowLid: 0.3, browR: -2, browIn: 1 }
  ];
  var BEARDS = [
    { id: 'none', t: 'Be barzdos' }, { id: 'stubble', t: 'Neskusta' }, { id: 'mustache', t: 'Ūsai' }, { id: 'goatee', t: 'Ožio barzdelė' },
    { id: 'full', t: 'Pilna barzda' }, { id: 'chin', t: 'Barzda palei žandikaulį' }, { id: 'handlebar', t: 'Riesti ūsai' }, { id: 'patch', t: 'Barzdelė po lūpa' }
  ];

  /* ---------- apranga ---------- */
  var OUTFITS = [
    { id: 'hoodie', t: 'Džemperis su gobtuvu' }, { id: 'tee', t: 'Marškinėliai' }, { id: 'tie', t: 'Marškiniai su kaklaraiščiu' },
    { id: 'blazer', t: 'Švarkas' }, { id: 'turtle', t: 'Megztinis aukštu kaklu' }, { id: 'vneck', t: 'Megztinis su apykakle' },
    { id: 'denim', t: 'Džinsinė striukė' }, { id: 'leather', t: 'Odinė striukė' }, { id: 'vest', t: 'Liemenė' },
    { id: 'varsity', t: 'Universiteto striukė' }, { id: 'polo', t: 'Polo marškinėliai' }, { id: 'puffer', t: 'Pūkinė striukė' },
    { id: 'cardigan', t: 'Kardiganas' }, { id: 'flannel', t: 'Languoti marškiniai' }, { id: 'suit', t: 'Kostiumas su peteliške' },
    { id: 'overalls', t: 'Kombinezonas' }, { id: 'track', t: 'Sportinė striukė' },
    { id: 'dcoat', t: 'Specialus detektyvo paltas', lock: 'coat' }, { id: 'senior', t: 'Vyresniojo detektyvo apranga', lock: 'senior' }
  ];
  var HATS = [
    { id: 'none', t: 'Be galvos apdangalo' }, { id: 'beanie', t: 'Megzta kepurė', clip: 66 }, { id: 'cap', t: 'Kepurė su snapeliu', clip: 62 },
    { id: 'capback', t: 'Atgal atsukta kepurė', clip: 60 }, { id: 'beret', t: 'Beretė', clip: 56 }, { id: 'bucket', t: 'Panamos kepurė', clip: 68 },
    { id: 'flat', t: 'Plokščia kepurė', clip: 62 }, { id: 'band', t: 'Galvos juosta' }, { id: 'bandana', t: 'Skarelė', clip: 64 },
    { id: 'phones', t: 'Ausinės' }, { id: 'scarf', t: 'Galvos skara', clip: 999 }, { id: 'pompom', t: 'Kepurė su bumbulu', clip: 66 },
    { id: 'fedora', t: 'Klasikinė detektyvo skrybėlė', clip: 60, lock: 'hat' }
  ];
  var GLASSES = [
    { id: 'none', t: 'Be akinių' }, { id: 'round', t: 'Apvalūs' }, { id: 'square', t: 'Kampuoti' }, { id: 'thick', t: 'Stori rėmeliai' },
    { id: 'cat', t: 'Pakelti kampučiai' }, { id: 'aviator', t: 'Lakūno' }, { id: 'half', t: 'Pusrėmiai' }, { id: 'shades', t: 'Tamsūs akiniai' }, { id: 'monocle', t: 'Monoklis' }
  ];
  var ACCS = [
    { id: 'none', t: 'Be aksesuaro' }, { id: 'freckles', t: 'Strazdanos' }, { id: 'mole', t: 'Apgamas' }, { id: 'studs', t: 'Auskarai' },
    { id: 'hoops', t: 'Auskarai žiedai' }, { id: 'nose', t: 'Auskaras nosyje' }, { id: 'scar', t: 'Randas' }, { id: 'plaster', t: 'Pleistras' },
    { id: 'chain', t: 'Grandinėlė' }, { id: 'pendant', t: 'Pakabukas' }, { id: 'scarf', t: 'Šalikas' }, { id: 'pen', t: 'Rašiklis už ausies' },
    { id: 'neckphones', t: 'Ausinės ant kaklo' }, { id: 'pin', t: 'Ženkliukas' },
    { id: 'badge', t: 'Tyrėjo pažymėjimas', lock: 'badge' }, { id: 'shield', t: 'Apsaugos simbolis', lock: 'shield' }
  ];
  var TEXS = [
    { id: 'plain', t: 'Lygus' }, { id: 'mug', t: 'Ūgio skalė' }, { id: 'dots', t: 'Rastras' }, { id: 'grid', t: 'Languotas' },
    { id: 'lines', t: 'Įstrižos linijos' }, { id: 'brick', t: 'Plytų siena' }, { id: 'city', t: 'Naktinis miestas' }, { id: 'file', t: 'Bylos lapas' },
    { id: 'expert', t: 'Eksperto fonas', lock: 'expert' }
  ];

  // Atrakinami elementai (tik kosmetiniai)
  AV.LOCKS = {
    badge: { t: 'Tyrėjo pažymėjimas', how: 'Atpažink pirmą apgavystę' },
    hat: { t: 'Klasikinė detektyvo skrybėlė', how: 'Atpažink 3 apgavystes iš eilės' },
    coat: { t: 'Specialus detektyvo paltas', how: 'Teisingai nustatyk 5 sukčiavimo požymius' },
    shield: { t: 'Apsaugos simbolis', how: 'Pasirink saugų reagavimo būdą' },
    senior: { t: 'Vyresniojo detektyvo apranga', how: 'Išspręsk visas sužaistas bylas (bent 3)' },
    expert: { t: 'Eksperto profilio fonas', how: 'Pasiek aukštą finansinio saugumo rezultatą' }
  };

  function opts(list) { return list; }
  function swatches(list, names) { return list.map(function (c, i) { return { id: c, t: names ? names[i] : c, color: c }; }); }

  // Kategorijos redaktoriui. zoom – peržiūros miniatiūros apkarpymas (viewBox).
  AV.CATS = [
    { k: 'type', t: 'Personažo tipas', items: opts(TYPES), zoom: '10 40 180 184' },
    { k: 'face', t: 'Veido forma', items: opts(FACES), zoom: '44 40 112 130' },
    { k: 'skin', t: 'Odos atspalvis', items: swatches(SKIN, ['Labai šviesus', 'Šviesus', 'Šviesus šiltas', 'Vidutinis', 'Alyvinis', 'Rusvas', 'Tamsus', 'Labai tamsus', 'Gilus tamsus', 'Gelsvas']), color: 1 },
    { k: 'hair', t: 'Šukuosena', items: opts(HAIRS), zoom: '24 14 152 160' },
    { k: 'hairC', t: 'Plaukų spalva', items: swatches(HAIRC, ['Juoda', 'Tamsiai ruda', 'Ruda', 'Kaštoninė', 'Varinė', 'Ruda-raudona', 'Šviesi', 'Platininė', 'Žila', 'Balta', 'Žalsvai mėlyna', 'Bordo', 'Violetinė']), color: 1 },
    { k: 'eyes', t: 'Akių forma', items: opts(EYES), zoom: '70 88 60 32' },
    { k: 'eyeC', t: 'Akių spalva', items: swatches(EYEC, ['Rudos', 'Tamsiai rudos', 'Riešutinės', 'Žalios', 'Mėlynos', 'Pilkos', 'Gintarinės']), color: 1 },
    { k: 'brows', t: 'Antakiai', items: opts(BROWS), zoom: '70 80 60 34' },
    { k: 'expr', t: 'Veido išraiška', items: opts(EXPRS), zoom: '58 74 84 80' },
    { k: 'beard', t: 'Barzda ir ūsai', items: opts(BEARDS), zoom: '54 96 92 70' },
    { k: 'outfit', t: 'Apranga', items: opts(OUTFITS), zoom: '0 128 200 96' },
    { k: 'outC', t: 'Aprangos spalva', items: swatches(OUTC, ['Grafito', 'Tamsiai mėlyna', 'Alyvuogių', 'Bordo', 'Kupranugario', 'Kreminė', 'Plieno', 'Ruda', 'Pilka', 'Rūdžių', 'Indigo', 'Garstyčių']), color: 1 },
    { k: 'hat', t: 'Galvos apdangalas', items: opts(HATS), zoom: '24 6 152 140' },
    { k: 'glasses', t: 'Akiniai', items: opts(GLASSES), zoom: '56 84 88 42' },
    { k: 'acc', t: 'Aksesuarai', items: opts(ACCS), zoom: '20 60 160 164' },
    { k: 'bg', t: 'Fono spalva', items: swatches(BGC, ['Popierius', 'Manila aplankas', 'Plienas', 'Žalsva', 'Naktinė mėlyna', 'Grafitas', 'Bordo', 'Gintaras', 'Šalavijas', 'Terakota', 'Prieblanda', 'Šilta balta', 'Rašalas', 'Alyvinė']), color: 1 },
    { k: 'tex', t: 'Fono tekstūra', items: opts(TEXS), zoom: '0 0 200 224' }
  ];
  var BYK = {}; AV.CATS.forEach(function (c) { BYK[c.k] = c; });
  AV.cat = function (k) { return BYK[k]; };
  function item(k, id) { var l = BYK[k].items; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return l[0]; }
  AV.item = item;

  /* ---------- duomenų modelis ---------- */
  function hash(s) { var h = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = hash(seed) || 1; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  AV.hash = hash;
  var NONE_BIAS = { hat: 0.55, glasses: 0.5, acc: 0.4, beard: 0.6 };
  function randomPick(k, r, unlocked) {
    var l = BYK[k].items.filter(function (x) { return !x.lock || (unlocked && unlocked[x.lock]); });
    if (NONE_BIAS[k] && r() < NONE_BIAS[k]) return 'none';
    return l[Math.floor(r() * l.length)].id;
  }
  AV.randomPick = function (k, seed, unlocked) { return randomPick(k, typeof seed === 'function' ? seed : rng(seed), unlocked); };
  AV.random = function (seed, unlocked) {
    var r = rng(seed === undefined ? Math.random() + ':' + Date.now() : seed), o = { v: 1 };
    AV.CATS.forEach(function (c) { o[c.k] = randomPick(c.k, r, unlocked); });
    if (o.tex === 'expert') o.tex = 'plain';
    return o;
  };
  // Grąžina pilną, saugų objektą: nežinomi ar sugadinti laukai pakeičiami atsitiktiniais (pagal seed).
  AV.sanitize = function (o, seed) {
    var base = null, out = { v: 1 };
    if (typeof o === 'string') { try { o = JSON.parse(o); } catch (e) { o = null; } }
    o = o && typeof o === 'object' ? o : {};
    AV.CATS.forEach(function (c) {
      var v = o[c.k], ok = false;
      for (var i = 0; i < c.items.length; i++) if (c.items[i].id === v) { ok = true; break; }
      if (!ok) { base = base || AV.random(seed || 'x'); v = base[c.k]; }
      out[c.k] = v;
    });
    return out;
  };
  AV.equal = function (a, b) { return AV.CATS.every(function (c) { return a[c.k] === b[c.k]; }); };
  AV.lockedIn = function (o, unlocked) { return AV.CATS.filter(function (c) { var it = item(c.k, o[c.k]); return it.lock && !(unlocked && unlocked[it.lock]); }).map(function (c) { return c.k; }); };

  /* =========================================================
     SLUOKSNIAI
     ========================================================= */
  function bgLayer(c, u, mode, tag) {
    var col = c.bg, tex = c.tex, out = '';
    if (mode === 'scam') { col = '#3A2226'; tex = 'scam'; }
    if (mode === 'det') { col = '#1F3542'; tex = 'det'; }
    var ln = lum(col) > 0.55 ? '#00000026' : '#FFFFFF1F', ln2 = lum(col) > 0.55 ? '#0000004a' : '#FFFFFF38';
    out += '<rect width="200" height="224" fill="' + col + '"/>';
    if (tex === 'mug') {
      for (var y = 20; y < 224; y += 12) out += '<path d="M0,' + y + 'H' + (y % 36 === 20 ? 26 : 14) + ' M200,' + y + 'H' + (y % 36 === 20 ? 174 : 186) + '" stroke="' + ln2 + '" stroke-width="1.4"/>';
      out += '<path d="M0,56H200 M0,140H200" stroke="' + ln + '" stroke-width="1"/>';
      out += '<text x="6" y="52" font-family="IBM Plex Mono,monospace" font-size="8" fill="' + ln2 + '">180</text><text x="6" y="136" font-family="IBM Plex Mono,monospace" font-size="8" fill="' + ln2 + '">160</text>';
    } else if (tex === 'dots') out += '<rect width="200" height="224" fill="url(#avp-dots-' + (lum(col) > 0.55 ? 'l' : 'w') + ')"/>';
    else if (tex === 'grid') { for (var g = 0; g < 224; g += 14) out += '<path d="M' + g + ',0V224 M0,' + g + 'H200" stroke="' + ln + '" stroke-width="1"/>'; }
    else if (tex === 'lines') { for (var d = -224; d < 200; d += 12) out += '<path d="M' + d + ',224 L' + (d + 224) + ',0" stroke="' + ln + '" stroke-width="3"/>'; }
    else if (tex === 'brick') { for (var by = 0, row = 0; by < 224; by += 16, row++) { out += '<path d="M0,' + by + 'H200" stroke="' + ln2 + '" stroke-width="1.4"/>'; for (var bx = (row % 2) * 18; bx < 200; bx += 36) out += '<path d="M' + bx + ',' + by + 'v16" stroke="' + ln2 + '" stroke-width="1.4"/>'; } }
    else if (tex === 'city') {
      out += '<path d="M0,224 V150 H14 V120 H30 V138 H38 V96 H56 V130 H64 V110 H76 V150 H124 V104 H136 V84 H152 V126 H160 V112 H174 V136 H186 V98 H200 V224Z" fill="' + shade(col, -0.35) + '"/>';
      [[42, 104], [46, 116], [140, 92], [144, 104], [178, 106], [18, 128], [70, 118], [150, 112]].forEach(function (w) { out += '<rect x="' + w[0] + '" y="' + w[1] + '" width="4" height="5" fill="#E8C97A" opacity=".75"/>'; });
      out += C(164, 30, 11, '#EFE6CF', 0, ' opacity=".8"');
    } else if (tex === 'file') {
      out += '<rect x="14" y="10" width="172" height="214" fill="#00000014"/><rect x="10" y="6" width="172" height="214" fill="' + shade(col, 0.25) + '" stroke="' + ln2 + '"/>';
      for (var fy = 30; fy < 220; fy += 10) out += '<path d="M18,' + fy + 'H174" stroke="' + ln + '" stroke-width=".8"/>';
      out += '<text x="20" y="22" font-family="IBM Plex Mono,monospace" font-size="9" letter-spacing="1.5" fill="' + ln2 + '">ASMENS BYLA</text>';
    } else if (tex === 'expert') {
      out += '<rect width="200" height="224" fill="#1C2A30"/>';
      for (var r = 30; r < 200; r += 18) out += C(100, 100, r, 'none', 0, ' stroke="#C6A15B" stroke-opacity=".28" stroke-width="1.2"');
      for (var a = 0; a < 24; a++) { var an = a * Math.PI / 12; out += '<path d="M' + n(100 + Math.cos(an) * 40) + ',' + n(100 + Math.sin(an) * 40) + ' L' + n(100 + Math.cos(an) * 160) + ',' + n(100 + Math.sin(an) * 160) + '" stroke="#C6A15B" stroke-opacity=".14" stroke-width="5"/>'; }
      out += '<text x="100" y="20" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="8" letter-spacing="2" fill="#C6A15B" opacity=".8">FINANSINIO SAUGUMO EKSPERTAS</text>';
    } else if (tex === 'scam') {
      out += '<rect x="0" y="0" width="200" height="224" fill="url(#avp-lines-d)"/>';
      out += '<rect x="102" y="12" width="90" height="20" fill="none" stroke="#C04A4E" stroke-width="2" transform="rotate(-8 147 22)" opacity=".75"/><text x="147" y="26.5" text-anchor="middle" textLength="80" lengthAdjust="spacingAndGlyphs" transform="rotate(-8 147 22)" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="13" letter-spacing="1" fill="#C04A4E" opacity=".85">KONFIDENCIALU</text>';
      out += '<rect x="10" y="16" width="50" height="5" fill="#00000055"/><rect x="10" y="25" width="34" height="5" fill="#00000055"/>';
    } else if (tex === 'det') {
      for (var dg = 0; dg < 224; dg += 16) out += '<path d="M' + dg + ',0V224 M0,' + dg + 'H200" stroke="#7FB7A41a" stroke-width="1"/>';
      out += C(166, 34, 22, 'none', 0, ' stroke="#C6A15B" stroke-opacity=".35" stroke-width="2"') + '<path d="M182,50 L196,64" stroke="#C6A15B" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>';
      out += '<path d="M10,18 L52,30 L40,62" stroke="#A63D40" stroke-opacity=".5" stroke-width="1.2" fill="none"/>' + C(10, 18, 2.5, '#A63D40') + C(52, 30, 2.5, '#C6A15B') + C(40, 62, 2.5, '#A63D40');
    }
    return out;
  }

  function neckLayer(c, ty, f, skinD) {
    var nw = ty.nw;
    return P('M' + L(nw) + ',' + (f.jy - 6) + ' L' + L(nw + 1) + ',176 Q100,186 ' + R(nw + 1) + ',176 L' + R(nw) + ',' + (f.jy - 6) + 'Z', c.skin, 2.2) +
      P('M' + L(nw) + ',' + (f.hy - 8) + ' Q100,' + (f.hy + 14) + ' ' + R(nw) + ',' + (f.hy - 8) + ' L' + R(nw) + ',' + (f.hy + 2) + ' Q100,' + (f.hy + 20) + ' ' + L(nw) + ',' + (f.hy + 2) + 'Z', skinD, 0, ' opacity=".55"');
  }

  function outfitLayer(c, ty, u) {
    var sw = ty.sw, nw = ty.nw, col = c.outC, d1 = shade(col, -0.28), l1 = shade(col, 0.22), id = c.outfit;
    var base = torso(sw, nw), o = '';
    var shirt = '#EDE7DA';
    var acc2 = lum(col) > 0.5 ? '#2B2D31' : '#E8E2D9';
    function body(fill) { return P(base, fill || col, 2.4); }
    function fold() { return S('M' + L(sw - 14) + ',204 Q' + L(sw - 18) + ',214 ' + L(sw - 16) + ',224 M' + R(sw - 14) + ',204 Q' + R(sw - 18) + ',214 ' + R(sw - 16) + ',224', d1, 2); }
    function vgap(depth, fill) { return P('M' + L(nw + 7) + ',172 L100,' + depth + ' L' + R(nw + 7) + ',172 Q100,181 ' + L(nw + 7) + ',172Z', fill, 2); }
    function lapels(color, depth, wide) {
      wide = wide || 16;
      return mir(function (s) { return P('M' + X(s, nw + 6) + ',171 L' + X(s, nw + wide) + ',186 L' + X(s, nw + 9) + ',190 L' + X(s, 3) + ',' + depth + ' L' + X(s, nw - 2) + ',176Z', color, 2); });
    }
    function collar(color) { return mir(function (s) { return P('M' + X(s, nw + 7) + ',169 L' + X(s, 2) + ',184 L' + X(s, nw + 12) + ',186Z', color, 2); }); }
    switch (id) {
      case 'hoodie':
        o = body() + P('M' + L(nw + 22) + ',182 C' + L(nw + 24) + ',166 ' + L(nw + 8) + ',160 100,160 C' + R(nw + 8) + ',160 ' + R(nw + 24) + ',166 ' + R(nw + 22) + ',182 C' + R(nw + 10) + ',176 ' + R(nw + 6) + ',172 100,180 C' + L(nw + 6) + ',172 ' + L(nw + 10) + ',176 ' + L(nw + 22) + ',182Z', l1, 2.2) +
          S('M' + L(6) + ',182 L' + L(8) + ',206 M' + R(6) + ',182 L' + R(7) + ',204', acc2, 2) + C(L(8), 208, 2.2, acc2) + C(R(7), 206, 2.2, acc2) + P('M' + L(26) + ',224 L' + L(22) + ',206 L' + R(22) + ',206 L' + R(26) + ',224', 'none', 2) + fold();
        break;
      case 'tee':
        o = body() + P('M' + L(nw + 7) + ',172 Q100,183 ' + R(nw + 7) + ',172', 'none', 0, ' stroke="' + d1 + '" stroke-width="4"') + S('M' + L(sw - 16) + ',196 L' + L(sw - 22) + ',224 M' + R(sw - 16) + ',196 L' + R(sw - 22) + ',224', d1, 2);
        break;
      case 'tie':
        o = body(shirt) + collar('#F6F1E6') + P('M96,186 L104,186 L106,190 L103,192 L108,222 L100,226 L92,222 L97,192 L94,190Z', col, 2) + S('M100,194 L100,222', d1, 1.2) + S('M' + L(sw - 16) + ',198 L' + L(sw - 20) + ',224 M' + R(sw - 16) + ',198 L' + R(sw - 20) + ',224', '#CFC6B6', 2);
        break;
      case 'blazer':
        o = body() + vgap(222, shirt) + collar('#F6F1E6') + lapels(d1, 216) + C(R(10), 214, 2, INK) + S('M' + R(sw - 34) + ',204 h14', d1, 2);
        break;
      case 'turtle':
        o = body() + P('M' + L(nw + 3) + ',158 L' + L(nw + 5) + ',178 Q100,186 ' + R(nw + 5) + ',178 L' + R(nw + 3) + ',158 Q100,164 ' + L(nw + 3) + ',158Z', col, 2.2) +
          S('M' + L(nw - 1) + ',166 Q100,172 ' + R(nw - 1) + ',166 M' + L(nw) + ',172 Q100,178 ' + R(nw) + ',172', d1, 1.6) + S('M' + L(sw - 20) + ',200 L' + L(sw - 22) + ',224 M' + R(sw - 20) + ',200 L' + R(sw - 22) + ',224 M' + L(sw - 30) + ',198 L' + L(sw - 31) + ',224 M' + R(sw - 30) + ',198 L' + R(sw - 31) + ',224', d1, 1.6);
        break;
      case 'vneck':
        o = body() + vgap(204, shirt) + collar('#F6F1E6') + P('M' + L(nw + 7) + ',172 L100,204 L' + R(nw + 7) + ',172', 'none', 0, ' stroke="' + d1 + '" stroke-width="4"') + S('M' + L(sw - 6) + ',218 H' + R(sw - 6), d1, 2, ' stroke-dasharray="2 3"');
        break;
      case 'denim':
        o = body('#4E6F94') + vgap(222, shirt) + P('M' + L(nw + 7) + ',170 L' + L(4) + ',188 L' + L(nw + 18) + ',188 L' + L(nw + 13) + ',172Z M' + R(nw + 7) + ',170 L' + R(4) + ',188 L' + R(nw + 18) + ',188 L' + R(nw + 13) + ',172Z', '#5E82A8', 2) +
          mir(function (s) { return P('M' + X(s, 14) + ',198 h' + (s * 22) + ' v10 h' + (-s * 22) + 'Z', '#5E82A8', 1.8) + S('M' + X(s, 6) + ',190 V224', '#E3B04B', 1.4, ' stroke-dasharray="2 2"'); }) + P(base, 'none', 0, ' stroke="#E3B04B" stroke-width="1" stroke-dasharray="2 2" transform="translate(0 2) scale(1)" opacity=".0"');
        if (col !== '#2B2D31') o = o.replace(/#4E6F94/g, shade(col, -0.05)).replace(/#5E82A8/g, l1);
        break;
      case 'leather':
        o = body('#26221F') + vgap(222, col) + mir(function (s) { return P('M' + X(s, nw + 6) + ',170 L' + X(s, nw + 24) + ',188 L' + X(s, nw + 14) + ',196 L' + X(s, 6) + ',222 L' + X(s, nw - 1) + ',178Z', '#36302B', 2); }) +
          S('M' + R(4) + ',196 L' + R(2) + ',224', '#9A938A', 1.6) + S('M' + L(sw - 10) + ',190 L' + L(sw - 24) + ',204', '#55504A', 2) + C(R(nw + 15), 192, 1.8, '#9A938A');
        break;
      case 'vest':
        o = body(shirt) + collar('#F6F1E6') + mir(function (s) { return P('M' + X(s, nw + 8) + ',174 L' + X(s, sw - 22) + ',184 L' + X(s, sw - 14) + ',224 L' + X(s, 0) + ',224 L' + X(s, 0) + ',214Z', col, 2.2); }) +
          C(100, 200, 1.8, INK) + C(100, 210, 1.8, INK) + C(100, 220, 1.8, INK) + P('M96,186 L104,186 L102,192 L98,192Z', '#7A2E33', 1.6);
        break;
      case 'varsity':
        o = body(col) + P('M' + L(sw + 9) + ',224 C' + L(sw + 7) + ',198 ' + L(sw - 2) + ',184 ' + L(sw - 20) + ',180 L' + L(sw - 32) + ',182 L' + L(sw - 30) + ',224Z M' + R(sw + 9) + ',224 C' + R(sw + 7) + ',198 ' + R(sw - 2) + ',184 ' + R(sw - 20) + ',180 L' + R(sw - 32) + ',182 L' + R(sw - 30) + ',224Z', '#E9E2D2', 2) +
          P('M' + L(nw + 7) + ',172 Q100,183 ' + R(nw + 7) + ',172', 'none', 0, ' stroke="' + acc2 + '" stroke-width="5"') + S('M100,180 V224', d1, 2) + C(104, 196, 1.6, '#E9E2D2') + C(104, 210, 1.6, '#E9E2D2') +
          '<text x="' + L(sw - 46) + '" y="210" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="20" fill="#E9E2D2" stroke="' + INK + '" stroke-width=".8">A</text>';
        break;
      case 'polo':
        o = body() + P('M' + L(nw + 7) + ',170 L' + L(2) + ',182 L' + L(nw + 14) + ',186Z M' + R(nw + 7) + ',170 L' + R(2) + ',182 L' + R(nw + 14) + ',186Z', l1, 2) + P('M97,181 L103,181 L103,200 L97,200Z', d1, 1.6) + C(100, 188, 1.3, PAPER) + C(100, 195, 1.3, PAPER);
        break;
      case 'puffer':
        o = P(torso(sw, nw, 5), col, 2.4) + [192, 204, 216].map(function (y) { return S('M' + L(sw + 8) + ',' + y + ' Q100,' + (y + 5) + ' ' + R(sw + 8) + ',' + y, d1, 2); }).join('') +
          P('M' + L(nw + 9) + ',162 L' + L(nw + 10) + ',180 Q100,190 ' + R(nw + 10) + ',180 L' + R(nw + 9) + ',162 Q100,170 ' + L(nw + 9) + ',162Z', l1, 2.2) + S('M100,184 V224', INK, 1.6);
        break;
      case 'cardigan':
        o = body(shirt) + P('M' + L(nw + 7) + ',172 Q100,183 ' + R(nw + 7) + ',172', 'none', 0, ' stroke="#CFC6B6" stroke-width="3"') +
          mir(function (s) { return P('M' + X(s, nw + 6) + ',171 L' + X(s, sw - 20) + ',180 C' + X(s, sw - 2) + ',184 ' + X(s, sw + 7) + ',198 ' + X(s, sw + 9) + ',224 L' + X(s, 8) + ',224 L' + X(s, 6) + ',196Z', col, 2.2); }) +
          C(L(9), 202, 1.8, l1, 1.2) + C(L(9), 214, 1.8, l1, 1.2);
        break;
      case 'flannel':
        o = body() + '<g clip-path="url(#' + u + 'tor)"><rect x="0" y="160" width="200" height="70" fill="url(#avp-check)"/></g>' + P(base, 'none', 2.4) + collar(d1) + S('M100,184 V224', INK, 1.4) + C(103, 196, 1.4, INK) + C(103, 210, 1.4, INK);
        break;
      case 'suit':
        o = body() + vgap(222, shirt) + collar('#F6F1E6') + lapels(d1, 214, 18) + P('M92,184 L100,188 L108,184 L108,192 L100,188 L92,192Z', '#A63D40', 1.6) + C(R(8), 212, 1.8, INK) + P('M' + L(sw - 34) + ',196 l10,-3 l2,4 l-10,3Z', '#E9E2D2', 1.2);
        break;
      case 'overalls':
        o = body('#E9E2D2') + P('M' + L(nw + 7) + ',172 Q100,183 ' + R(nw + 7) + ',172', 'none', 0, ' stroke="#CFC6B6" stroke-width="3"') +
          P('M' + L(24) + ',224 L' + L(22) + ',198 L' + R(22) + ',198 L' + R(24) + ',224Z', col, 2.2) + mir(function (s) { return P('M' + X(s, 18) + ',200 L' + X(s, sw - 18) + ',180 L' + X(s, sw - 26) + ',178 L' + X(s, 26) + ',200Z', col, 2) + C(X(s, 20), 203, 2.2, '#C6A15B', 1.2); }) + P('M' + L(10) + ',206 h20 v10 h-20Z', d1, 1.6);
        break;
      case 'track':
        o = body() + P('M' + L(nw + 6) + ',164 L' + L(nw + 7) + ',178 L100,184 L' + R(nw + 7) + ',178 L' + R(nw + 6) + ',164 Q100,170 ' + L(nw + 6) + ',164Z', col, 2.2) + S('M100,184 V224', '#D9D2C3', 2) +
          mir(function (s) { return S('M' + X(s, sw - 4) + ',192 L' + X(s, sw + 4) + ',224', '#E9E2D2', 3) + S('M' + X(s, sw - 10) + ',190 L' + X(s, sw - 2) + ',224', '#E9E2D2', 3); });
        break;
      case 'dcoat':
        o = P(torso(sw, nw, 3), '#8A6A44', 2.4) + vgap(222, '#E9E2D2') + mir(function (s) { return P('M' + X(s, nw + 5) + ',168 L' + X(s, nw + 26) + ',186 L' + X(s, nw + 15) + ',194 L' + X(s, 2) + ',222 L' + X(s, nw - 2) + ',176Z', '#A07E54', 2) + C(X(s, 16), 208, 2.2, '#3A2A1A'); }) +
          P('M' + L(sw + 6) + ',216 L' + R(sw + 6) + ',216 L' + R(sw + 6) + ',224 L' + L(sw + 6) + ',224Z', '#6E5232', 2) + P('M' + L(nw + 26) + ',196 l12,-4 l3,9 l-12,4Z', '#C6A15B', 1.6) + S('M' + L(nw + 31) + ',198 l3,5', INK, 1);
        break;
      case 'senior':
        o = body('#2C3138') + vgap(222, shirt) + collar('#F6F1E6') + P('M96,184 L104,184 L106,188 L103,190 L108,222 L100,226 L92,222 L97,190 L94,188Z', '#7A2E33', 1.8) +
          mir(function (s) { return P('M' + X(s, nw + 8) + ',176 L' + X(s, 13) + ',192 L' + X(s, 12) + ',224 L' + X(s, 2) + ',224 L' + X(s, 6) + ',196Z', '#3F4650', 1.8); }) + lapels('#1E2228', 206, 20) +
          P('M' + R(sw - 32) + ',194 l6,-8 l6,8 l-6,8Z', '#C6A15B', 1.4) + C(R(sw - 26), 194, 2.2, '#F3D98E') + S('M' + L(sw - 30) + ',200 q8,4 16,0', '#C6A15B', 1.4);
        break;
      default:
        o = body();
    }
    return o;
  }

  function roleBody(c, ty, mode) {
    var sw = ty.sw, nw = ty.nw;
    if (mode === 'scam') {
      var coat = '#2A2729', dk = '#1A1819';
      return P(torso(sw, nw, 4), coat, 2.4) + P('M' + L(nw + 8) + ',172 L100,224 L' + R(nw + 8) + ',172 Q100,182 ' + L(nw + 8) + ',172Z', c.outC, 2) +
        mir(function (s) { return P('M' + X(s, nw + 3) + ',156 L' + X(s, nw + 22) + ',176 L' + X(s, nw + 18) + ',196 L' + X(s, 4) + ',224 L' + X(s, nw - 2) + ',180 L' + X(s, nw - 1) + ',160Z', dk, 2.2) + S('M' + X(s, nw + 6) + ',166 L' + X(s, nw + 16) + ',182', '#4A4547', 1.6); }) +
        S('M' + L(sw + 2) + ',214 L' + R(sw + 2) + ',214', '#4A4547', 3);
    }
    if (mode === 'det') {
      var tc = '#7B6A4E', tl = '#8E7B5C';
      return P(torso(sw, nw, 4), tc, 2.4) + P('M' + L(nw + 8) + ',172 L100,222 L' + R(nw + 8) + ',172 Q100,182 ' + L(nw + 8) + ',172Z', c.outC, 2) +
        mir(function (s) { return P('M' + X(s, nw + 5) + ',166 L' + X(s, nw + 28) + ',186 L' + X(s, nw + 16) + ',194 L' + X(s, 3) + ',222 L' + X(s, nw - 2) + ',176Z', tl, 2) + C(X(s, 18), 210, 2.2, '#3A2E1E'); }) +
        P('M' + L(sw + 8) + ',214 L' + R(sw + 8) + ',214 L' + R(sw + 9) + ',222 L' + L(sw + 9) + ',222Z', '#5E4F38', 2);
    }
    return '';
  }

  function earsLayer(c, f, skinD) {
    return mir(function (s) { return E(X(s, f.cw - 1), EY + 2, 6, 10, c.skin, 2.2) + S('M' + X(s, f.cw + 1) + ',' + (EY - 3) + ' q' + (s * 3) + ',5 0,10', skinD, 1.6); });
  }

  function faceLayer(c, f, ty, u, skinD, mode) {
    var fp = facePath(f), out = P(fp, c.skin, 2.4);
    // neo-noir šešėlis: šviesa iš kairės, šešėlis dešinėje veido pusėje (rastru)
    out += '<g clip-path="url(#' + u + 'f)">' + P('M' + R(14) + ',40 C' + R(6) + ',90 ' + R(22) + ',130 ' + R(4) + ',170 L210,170 L210,40Z', skinD, 0, ' opacity="' + (mode === 'scam' ? 0.75 : 0.5) + '"') +
      P('M' + R(14) + ',40 C' + R(6) + ',90 ' + R(22) + ',130 ' + R(4) + ',170 L210,170 L210,40Z', 'url(#avp-dots)', 0, ' opacity=".35"') + '</g>';
    if (ty.soft < 0) out += S('M' + L(f.jw - 3) + ',' + (f.jy - 2) + ' Q' + L(f.jw - 6) + ',' + (f.jy + 6) + ' ' + L(f.hw + 4) + ',' + (f.hy - 3), skinD, 1.6, ' opacity=".8"');
    return out;
  }

  function eyesLayer(c, ex, ty) {
    var e = item('eyes', c.eyes), ss = ex.eyeS || 1, out = '';
    var rx = e.rx * ss, ry = e.ry * ss, ir = Math.min(3.7, ry * 0.92);
    if (ex.closed) return mir(function (s) { return S('M' + X(s, 15 + rx) + ',' + (EY + 1) + ' Q' + X(s, 15) + ',' + (EY - 5) + ' ' + X(s, 15 - rx) + ',' + (EY + 1), INK, 2.4); });
    mir(function (s) {
      var cx = X(s, 15), tilt = (e.tilt || 0) * s, g = '<g transform="rotate(' + tilt + ' ' + cx + ' ' + EY + ')">';
      var shape = e.pt ? 'M' + n(cx - rx) + ',' + EY + ' Q' + cx + ',' + n(EY - ry * 2) + ' ' + n(cx + rx) + ',' + EY + ' Q' + cx + ',' + n(EY + ry * 1.6) + ' ' + n(cx - rx) + ',' + EY + 'Z' : '';
      g += shape ? P(shape, PAPER, 1.8) : E(cx, EY, n(rx), n(ry), PAPER, 1.8);
      g += C(cx - s * 0.6, EY + 0.3, n(ir), c.eyeC) + C(cx - s * 0.6, EY + 0.3, n(ir * 0.45), INK) + C(cx - s * 0.6 - 1.2, EY - 1.2, 1, '#FFFFFF', 0, ' opacity=".9"');
      var lid = Math.max(e.lid || 0, ex.lowLid ? 0 : 0);
      if (lid) g += P('M' + n(cx - rx - 1) + ',' + n(EY - ry - 1) + ' L' + n(cx + rx + 1) + ',' + n(EY - ry - 1) + ' L' + n(cx + rx + 1) + ',' + n(EY - ry + ry * 2 * lid) + ' Q' + cx + ',' + n(EY - ry + ry * 2 * lid + 2) + ' ' + n(cx - rx - 1) + ',' + n(EY - ry + ry * 2 * lid) + 'Z', c.skin, 0) + S('M' + n(cx - rx) + ',' + n(EY - ry + ry * 2 * lid) + ' Q' + cx + ',' + n(EY - ry + ry * 2 * lid + 2) + ' ' + n(cx + rx) + ',' + n(EY - ry + ry * 2 * lid), INK, 1.8);
      if (ex.lowLid && !e.lid) g += P('M' + n(cx - rx - 1) + ',' + n(EY + ry + 1) + ' L' + n(cx + rx + 1) + ',' + n(EY + ry + 1) + ' L' + n(cx + rx + 1) + ',' + n(EY + ry - ry * 2 * ex.lowLid) + ' Q' + cx + ',' + n(EY + ry - ry * 2 * ex.lowLid - 1.5) + ' ' + n(cx - rx - 1) + ',' + n(EY + ry - ry * 2 * ex.lowLid) + 'Z', c.skin, 0) + S('M' + n(cx - rx + 1) + ',' + n(EY + ry - ry * 2 * ex.lowLid) + ' Q' + cx + ',' + n(EY + ry - ry * 2 * ex.lowLid - 1.5) + ' ' + n(cx + rx - 1) + ',' + n(EY + ry - ry * 2 * ex.lowLid), INK, 1.2);
      // viršutinio voko linija
      g += S('M' + n(cx - rx - 0.5) + ',' + n(EY - (e.pt ? 0.5 : ry * 0.25)) + ' Q' + cx + ',' + n(EY - ry * (e.pt ? 2 : 1.25)) + ' ' + n(cx + rx + 0.5) + ',' + n(EY - (e.pt ? 0.5 : ry * 0.25)), INK, 2.4);
      if (ty.soft > 0) g += S('M' + n(cx + s * (rx - 0.5)) + ',' + n(EY - ry * 0.6) + ' l' + (s * 3) + ',-2.5', INK, 1.6);
      out += g + '</g>';
      return '';
    });
    return out;
  }

  function browsLayer(c, ex, ty) {
    var b = item('brows', c.brows), col = lum(c.hairC) > 0.6 ? shade(c.hairC, -0.45) : shade(c.hairC, -0.15), out = '';
    var w = b.w + (ty.soft < 0 ? 0.6 : 0);
    [1, -1].forEach(function (s) {
      var dy = (ex.browDy || 0) + (s === 1 && ex.browR ? ex.browR : 0);
      var rot = 0;
      if (ex.browIn) rot += s * ex.browIn * 4.5;   // vidiniai galai žemyn
      if (ex.browOut) rot -= s * ex.browOut * 5; // vidiniai galai aukštyn
      if (s === -1 && ex.browLIn) rot += -ex.browLIn * 4;
      var tr = 'translate(' + X(s, 15) + ' ' + (EY - 13 + dy) + ') scale(' + (-s) + ' 1) rotate(' + (-rot) + ')';
      out += '<g transform="' + tr + '">' + S(b.d, INK, w + 1.6) + S(b.d, col, w) + (b.rough ? S('M-6,-1 l2,-2 M-1,-2 l2,-2 M4,-1 l2,-2', col, 1.4) : '') + '</g>';
    });
    return out;
  }

  function beardLayer(c, f, u, which) {
    var id = c.beard, col = c.hairC, out = '';
    if (id === 'none') return '';
    var region = 'M0,114 C' + L(f.cw - 6) + ',118 ' + L(18) + ',124 100,125 C' + R(18) + ',124 ' + R(f.cw - 6) + ',118 200,114 L200,200 L0,200Z M100,127 C' + R(14) + ',127 ' + R(15) + ',140 100,141 C' + L(15) + ',140 ' + L(14) + ',127 100,127Z';
    if (which === 'base') {
      if (id === 'stubble') out = '<g clip-path="url(#' + u + 'f)">' + P(region.split(' M100,127')[0], col, 0, ' opacity=".22"') + P(region.split(' M100,127')[0], 'url(#avp-dots)', 0, ' opacity=".55"') + '</g>';
      else if (id === 'full') out = '<g clip-path="url(#' + u + 'f)">' + P(region, col, 0, ' fill-rule="evenodd"') + '</g>' + P('M' + L(f.jw + 1) + ',' + (f.jy - 4) + ' C' + L(f.jw - 2) + ',' + (f.hy + 12) + ' ' + R(f.jw - 2) + ',' + (f.hy + 12) + ' ' + R(f.jw + 1) + ',' + (f.jy - 4) + ' C' + R(f.jw - 6) + ',' + (f.hy - 2) + ' ' + L(f.jw - 6) + ',' + (f.hy - 2) + ' ' + L(f.jw + 1) + ',' + (f.jy - 4) + 'Z', col, 2.2) +
        S('M' + L(10) + ',' + (f.hy + 2) + ' l2,4 M' + R(6) + ',' + (f.hy + 3) + ' l2,4 M100,' + (f.hy + 5) + ' l1,4', shade(col, 0.3), 1.4);
      else if (id === 'chin') out = '<g clip-path="url(#' + u + 'f)"><g clip-path="url(#' + u + 'low)">' + P(facePath(f), 'none', 0, ' stroke="' + col + '" stroke-width="12"') + '</g></g>' + P('M' + L(f.hw + 6) + ',' + (f.hy - 1) + ' Q100,' + (f.hy + 7) + ' ' + R(f.hw + 6) + ',' + (f.hy - 1), 'none', 0, ' stroke="' + col + '" stroke-width="4"');
      else if (id === 'goatee') out = P('M89,138 Q100,135 111,138 L110,' + (f.hy - 1) + ' Q100,' + (f.hy + 6) + ' 90,' + (f.hy - 1) + 'Z', col, 2);
      else if (id === 'patch') out = P('M96,140 L104,140 L100,147Z', col, 1.6);
    } else {
      if (id === 'mustache' || id === 'full' || id === 'goatee') out = P('M86,131 C91,124 97,125 100,127.5 C103,125 109,124 114,131 C108,129.5 104,130 100,131 C96,130 92,129.5 86,131Z', col, 2);
      if (id === 'handlebar') out = P('M84,128 C80,128 80,123 83,122 C82,126 86,127 88,126 C92,123 97,124 100,127 C103,124 108,123 112,126 C114,127 118,126 117,122 C120,123 120,128 116,128 C111,132 105,130 100,131 C95,130 89,132 84,128Z', col, 2);
    }
    return out;
  }

  function mouthLayer(c, ex, ty) {
    var nose = S('M100,104 Q96.5,116 98,120 Q101,122.5 104.5,119.5', INK, 2) + S('M96,121 q-2,1 -3,-1', INK, 1.4, ' opacity=".6"');
    var m = '', lip = shade(c.skin, -0.28);
    if (ex.open) { m = P(ex.open, '#4A2226', 2.2); if (ex.teeth) m += P(ex.teeth, PAPER, 0); }
    else {
      m += S(ex.m, INK, 2.4);
      if (ty.soft > 0 && !ex.open && ['full', 'goatee', 'mustache', 'handlebar'].indexOf(c.beard) < 0) m += S('M95,139.5 Q100,141 105,139.5', lip, 2.2);
    }
    if (ex.cheek) m += mir(function (s) { return E(X(s, 22), 122, 5, 3, '#D8746A', 0, ' opacity=".25"'); });
    return nose + m;
  }

  function hairColors(c) {
    var hc = c.hairC, l = lum(hc);
    return { hairC: hc, hl: l > 0.6 ? shade(hc, -0.18) : shade(hc, 0.28), dk: shade(hc, -0.3), acc: '#A63D40', skin: c.skin };
  }

  function hatLayer(c, f, which) {
    var id = c.hat, cw = f.cw, col = c.outC, d1, l1, o = '';
    var hc = (col === c.outC && c.outfit !== 'none') ? shade(col, 0.1) : col;
    if (lum(hc) > 0.75) hc = '#3E5C66';
    d1 = shade(hc, -0.3); l1 = shade(hc, 0.2);
    if (which === 'back') {
      if (id === 'scarf') return P('M' + L(cw + 9) + ',150 C' + L(cw + 12) + ',54 ' + L(28) + ',34 100,34 C' + R(28) + ',34 ' + R(cw + 12) + ',54 ' + R(cw + 9) + ',150 C' + R(cw + 22) + ',176 ' + R(cw + 26) + ',200 ' + R(cw + 18) + ',220 L' + L(cw + 18) + ',220 C' + L(cw + 26) + ',200 ' + L(cw + 22) + ',176 ' + L(cw + 9) + ',150Z', hc, 2.4);
      return '';
    }
    switch (id) {
      case 'beanie':
        o = P('M' + L(cw + 5) + ',72 C' + L(cw + 6) + ',30 ' + L(20) + ',26 100,26 C' + R(20) + ',26 ' + R(cw + 6) + ',30 ' + R(cw + 5) + ',72Z', hc, 2.4) + P('M' + L(cw + 7) + ',64 Q100,56 ' + R(cw + 7) + ',64 L' + R(cw + 7) + ',78 Q100,70 ' + L(cw + 7) + ',78Z', d1, 2.4) +
          [-24, -12, 0, 12, 24].map(function (x) { return S('M' + (100 + x) + ',' + (61 + Math.abs(x) * 0.06) + ' v12', shade(d1, -0.25), 1.4); }).join('');
        break;
      case 'pompom':
        o = C(100, 22, 10, '#E9E2D2', 2.2) + P('M' + L(cw + 5) + ',72 C' + L(cw + 6) + ',32 ' + L(20) + ',28 100,28 C' + R(20) + ',28 ' + R(cw + 6) + ',32 ' + R(cw + 5) + ',72Z', hc, 2.4) +
          S('M' + L(cw - 2) + ',52 Q100,40 ' + R(cw - 2) + ',52', '#E9E2D2', 4) + P('M' + L(cw + 7) + ',64 Q100,56 ' + R(cw + 7) + ',64 L' + R(cw + 7) + ',78 Q100,70 ' + L(cw + 7) + ',78Z', '#E9E2D2', 2.4);
        break;
      case 'cap':
        o = P('M' + L(cw + 4) + ',68 C' + L(cw + 4) + ',30 ' + L(18) + ',28 100,28 C' + R(18) + ',28 ' + R(cw + 4) + ',30 ' + R(cw + 4) + ',68Z', hc, 2.4) + P('M' + L(cw + 6) + ',66 Q100,58 ' + R(cw + 6) + ',66 Q' + R(cw + 8) + ',78 ' + R(cw - 4) + ',78 Q100,72 ' + L(cw - 4) + ',78 Q' + L(cw + 8) + ',78 ' + L(cw + 6) + ',66Z', d1, 2.4) +
          S('M100,29 V60', d1, 1.6) + C(100, 30, 2.5, d1, 1.4);
        break;
      case 'capback':
        o = P('M' + L(cw + 4) + ',66 C' + L(cw + 4) + ',30 ' + L(18) + ',28 100,28 C' + R(18) + ',28 ' + R(cw + 4) + ',30 ' + R(cw + 4) + ',66 Q100,60 ' + L(cw + 4) + ',66Z', hc, 2.4) +
          P('M80,58 Q100,52 120,58 L118,66 Q100,61 82,66Z', 'none', 2) + P('M88,60 h24 v4 h-24z', d1, 1.4) + C(100, 30, 2.5, d1, 1.4);
        break;
      case 'beret':
        o = P('M' + L(cw + 8) + ',62 C' + L(cw + 12) + ',40 ' + L(10) + ',30 ' + R(20) + ',34 C' + R(cw + 14) + ',38 ' + R(cw + 6) + ',58 ' + R(cw - 4) + ',62 Q100,54 ' + L(cw + 8) + ',62Z', hc, 2.4) + S('M' + R(22) + ',34 l4,-6', INK, 2.4) + S('M' + L(cw) + ',58 Q100,50 ' + R(cw - 6) + ',58', d1, 2);
        break;
      case 'bucket':
        o = P('M' + L(cw - 2) + ',66 C' + L(cw - 4) + ',32 ' + L(16) + ',30 100,30 C' + R(16) + ',30 ' + R(cw - 4) + ',32 ' + R(cw - 2) + ',66Z', hc, 2.4) + P('M' + L(cw + 14) + ',78 Q' + L(cw + 6) + ',62 ' + L(cw - 2) + ',62 Q100,56 ' + R(cw - 2) + ',62 Q' + R(cw + 6) + ',62 ' + R(cw + 14) + ',78 Q100,66 ' + L(cw + 14) + ',78Z', d1, 2.4) + S('M' + L(cw - 3) + ',56 Q100,50 ' + R(cw - 3) + ',56', l1, 3);
        break;
      case 'flat':
        o = P('M' + L(cw + 6) + ',66 C' + L(cw + 8) + ',36 ' + L(14) + ',30 ' + R(10) + ',32 C' + R(cw + 10) + ',34 ' + R(cw + 12) + ',52 ' + R(cw + 6) + ',62 Q100,56 ' + L(cw + 6) + ',66Z', hc, 2.4) + P('M' + L(cw - 2) + ',62 Q100,54 ' + R(cw + 4) + ',60 Q' + R(cw) + ',72 ' + R(10) + ',72 Q' + L(20) + ',72 ' + L(cw - 2) + ',62Z', d1, 2.2) + C(R(8), 36, 2, d1, 1.2);
        break;
      case 'band':
        o = P('M' + L(cw + 2) + ',70 Q100,52 ' + R(cw + 2) + ',70 L' + R(cw + 3) + ',78 Q100,61 ' + L(cw + 3) + ',78Z', '#A63D40', 2.2) + S('M' + L(cw - 4) + ',70 Q100,57 ' + R(cw - 4) + ',70', '#E9E2D2', 1.4);
        break;
      case 'bandana':
        o = P('M' + L(cw + 4) + ',74 C' + L(cw + 5) + ',34 ' + L(18) + ',30 100,30 C' + R(18) + ',30 ' + R(cw + 5) + ',34 ' + R(cw + 4) + ',74 Q100,62 ' + L(cw + 4) + ',74Z', '#A63D40', 2.4) +
          P('M' + R(cw + 2) + ',70 l12,6 l-6,10 l-8,-8Z', '#8E3236', 2) + C(86, 46, 2, '#E9E2D2') + C(108, 40, 2, '#E9E2D2') + C(96, 58, 2, '#E9E2D2') + C(118, 56, 2, '#E9E2D2') + C(78, 62, 2, '#E9E2D2');
        break;
      case 'phones':
        o = S('M' + L(cw + 3) + ',96 C' + L(cw + 6) + ',34 ' + R(cw + 6) + ',34 ' + R(cw + 3) + ',96', INK, 7) + S('M' + L(cw + 3) + ',96 C' + L(cw + 6) + ',34 ' + R(cw + 6) + ',34 ' + R(cw + 3) + ',96', '#3B3A3F', 4) +
          mir(function (s) { return '<rect x="' + n(X(s, f.cw + 3) - 7) + '" y="90" width="14" height="24" rx="6" fill="' + hc + '" stroke="' + INK + '" stroke-width="2.2"/>'; });
        break;
      case 'scarf':
        o = P('M' + L(cw + 9) + ',150 C' + L(cw + 12) + ',54 ' + L(28) + ',34 100,34 C' + R(28) + ',34 ' + R(cw + 12) + ',54 ' + R(cw + 9) + ',150 L' + R(cw - 2) + ',140 C' + R(cw) + ',82 ' + R(cw - 8) + ',66 100,64 C' + L(cw - 8) + ',66 ' + L(cw) + ',82 ' + L(cw - 2) + ',140Z', hc, 2.4) +
          P('M' + L(cw - 2) + ',140 C' + L(f.jw - 4) + ',' + (f.hy + 10) + ' ' + R(f.jw - 4) + ',' + (f.hy + 10) + ' ' + R(cw - 2) + ',140 L' + R(cw + 9) + ',150 C' + R(cw + 4) + ',186 ' + L(cw + 4) + ',186 ' + L(cw + 9) + ',150Z', hc, 2.4) +
          S('M' + L(cw - 4) + ',80 C' + L(cw - 8) + ',66 ' + R(cw - 8) + ',66 ' + R(cw - 4) + ',80', l1, 2.4);
        break;
      case 'fedora':
        o = fedora(cw, '#3A3530');
        break;
    }
    return o;
  }
  function fedora(cw, col) {
    var d1 = shade(col, -0.35);
    return P('M' + L(cw + 22) + ',70 Q' + L(cw + 8) + ',58 100,60 Q' + R(cw + 8) + ',58 ' + R(cw + 22) + ',70 Q' + R(cw + 6) + ',78 100,74 Q' + L(cw + 6) + ',78 ' + L(cw + 22) + ',70Z', col, 2.4) +
      P('M' + L(cw - 4) + ',64 C' + L(cw - 2) + ',36 ' + L(22) + ',24 ' + L(6) + ',30 Q100,34 ' + R(6) + ',30 C' + R(22) + ',24 ' + R(cw - 2) + ',36 ' + R(cw - 4) + ',64 Q100,58 ' + L(cw - 4) + ',64Z', col, 2.4) +
      P('M' + L(cw - 3) + ',56 Q100,50 ' + R(cw - 3) + ',56 L' + R(cw - 4) + ',64 Q100,58 ' + L(cw - 4) + ',64Z', d1, 2) + S('M' + L(4) + ',32 Q100,40 ' + R(4) + ',32', d1, 1.6);
  }

  function glassesLayer(c, f) {
    var id = c.glasses, cw = f.cw, out = '', fr = INK;
    if (id === 'none') return '';
    var temple = S('M' + L(25) + ',101 L' + L(cw - 1) + ',100 M' + R(25) + ',101 L' + R(cw - 1) + ',100', fr, 2.2);
    var lens = 'fill="#E8F1F2" fill-opacity=".18"';
    switch (id) {
      case 'round': out = temple + mir(function (s) { return C(X(s, 15), EY, 9, '#E8F1F2', 2.4, ' fill-opacity=".18"'); }) + S('M94,103 Q100,99 106,103', fr, 2.2); break;
      case 'square': out = temple + mir(function (s) { return '<rect x="' + (X(s, 15) - 10) + '" y="' + (EY - 7.5) + '" width="20" height="15" rx="2.5" ' + lens + ' stroke="' + fr + '" stroke-width="2.4"/>'; }) + S('M95,102 H105', fr, 2.2); break;
      case 'thick': out = temple + mir(function (s) { return '<rect x="' + (X(s, 15) - 10.5) + '" y="' + (EY - 8) + '" width="21" height="16" rx="4" ' + lens + ' stroke="' + fr + '" stroke-width="4.2"/>'; }) + S('M95,102 H105', fr, 3.4); break;
      case 'cat': out = temple + mir(function (s) { var x = X(s, 15); return P('M' + (x - s * 10) + ',' + (EY - 4) + ' Q' + (x - s * 10) + ',' + (EY + 8) + ' ' + x + ',' + (EY + 7) + ' Q' + (x + s * 10) + ',' + (EY + 6) + ' ' + (x + s * 11) + ',' + (EY - 8) + ' Q' + x + ',' + (EY - 6) + ' ' + (x - s * 10) + ',' + (EY - 4) + 'Z', '#E8F1F2', 2.6, ' fill-opacity=".18"'); }) + S('M95,101 H105', fr, 2.2); break;
      case 'aviator': out = temple + mir(function (s) { var x = X(s, 15); return P('M' + (x - s * 10) + ',' + (EY - 6) + ' L' + (x + s * 10) + ',' + (EY - 6) + ' Q' + (x + s * 11) + ',' + (EY + 10) + ' ' + x + ',' + (EY + 9) + ' Q' + (x - s * 10) + ',' + (EY + 8) + ' ' + (x - s * 10) + ',' + (EY - 6) + 'Z', '#B9A27A', 2, ' fill-opacity=".35"'); }) + S('M94,98 H106 M95,102 Q100,99 105,102', fr, 1.8); break;
      case 'half': out = temple + mir(function (s) { var x = X(s, 15); return S('M' + (x - 10) + ',' + (EY - 3) + ' Q' + x + ',' + (EY - 8) + ' ' + (x + 10) + ',' + (EY - 3), fr, 3.4) + S('M' + (x - 10) + ',' + (EY - 3) + ' Q' + (x - 9) + ',' + (EY + 7) + ' ' + x + ',' + (EY + 7) + ' Q' + (x + 9) + ',' + (EY + 7) + ' ' + (x + 10) + ',' + (EY - 3), fr, 1, ' opacity=".55"'); }) + S('M95,101 H105', fr, 2.2); break;
      case 'shades': out = temple + mir(function (s) { var x = X(s, 15); return P('M' + (x - 11) + ',' + (EY - 6) + ' L' + (x + 11) + ',' + (EY - 6) + ' Q' + (x + 11) + ',' + (EY + 8) + ' ' + x + ',' + (EY + 8) + ' Q' + (x - 11) + ',' + (EY + 8) + ' ' + (x - 11) + ',' + (EY - 6) + 'Z', '#141416', 2.4) + S('M' + (x - 7) + ',' + (EY - 3) + ' l5,0', '#FFFFFF', 1.4, ' opacity=".5"'); }) + S('M94,99 H106', fr, 2.4); break;
      case 'monocle': out = C(R(15), EY, 9.5, '#E8F1F2', 2.6, ' fill-opacity=".2"') + S('M' + R(24) + ',' + (EY + 3) + ' C' + R(28) + ',' + (EY + 30) + ' ' + R(22) + ',' + (EY + 60) + ' ' + R(30) + ',' + (EY + 84), '#C6A15B', 1.4); break;
    }
    return out;
  }

  function accLayer(c, f, ty, which) {
    var id = c.acc, cw = f.cw, nw = ty.nw, out = '';
    if (which === 'face') {
      if (id === 'freckles') out = [[-24, 114], [-20, 118], [-27, 119], [-16, 115], [24, 114], [20, 118], [27, 119], [16, 115], [-4, 112], [4, 112]].map(function (p) { return C(100 + p[0], p[1], 1.1, shade(c.skin, -0.4)); }).join('');
      if (id === 'mole') out = C(R(20), 128, 1.8, '#3A2620');
      if (id === 'scar') out = S('M' + L(20) + ',86 L' + L(13) + ',98', '#FFFFFF', 3, ' opacity=".55"') + S('M' + L(20) + ',86 L' + L(13) + ',98', shade(c.skin, -0.35), 1.2);
      if (id === 'plaster') out = '<g transform="rotate(-20 ' + R(22) + ' 118)"><rect x="' + R(14) + '" y="114" width="16" height="7" rx="2" fill="#E8C9A0" stroke="' + INK + '" stroke-width="1.6"/><rect x="' + R(19.5) + '" y="115.5" width="5" height="4" fill="#D2AF84"/></g>';
      if (id === 'nose') out = C(R(5), 119.5, 3.2, 'none', 0, ' stroke="' + INK + '" stroke-width="3.2"') + C(R(5), 119.5, 3.2, 'none', 0, ' stroke="#E3C26A" stroke-width="1.8"');
      return out;
    }
    if (which === 'ear') {
      if (id === 'studs') out = mir(function (s) { return C(X(s, cw), 113, 2.8, '#E3C26A', 1.6); });
      if (id === 'hoops') out = mir(function (s) { return C(X(s, cw - 0.5), 119, 5, 'none', 0, ' stroke="#D9B54F" stroke-width="2.2"'); });
      if (id === 'pen') out = '<g transform="rotate(-62 ' + R(cw + 2) + ' 92)"><rect x="' + R(cw - 14) + '" y="89" width="32" height="5" rx="1.5" fill="#1F3A4D" stroke="' + INK + '" stroke-width="1.6"/><path d="M' + R(cw + 18) + ',89 l5,2.5 l-5,2.5Z" fill="#E9E2D2" stroke="' + INK + '" stroke-width="1.2"/></g>';
      return out;
    }
    // ant kūno
    if (id === 'chain') out = S('M' + L(nw + 2) + ',176 Q100,200 ' + R(nw + 2) + ',176', '#D9B54F', 2.2, ' stroke-dasharray="3 1.5"');
    if (id === 'pendant') out = S('M' + L(nw + 1) + ',175 Q100,196 ' + R(nw + 1) + ',175', '#C9C3B8', 1.4) + P('M100,193 l5,6 l-5,6 l-5,-6Z', '#5D8C91', 1.6);
    if (id === 'scarf') out = P('M' + L(nw + 10) + ',166 Q100,180 ' + R(nw + 10) + ',166 L' + R(nw + 12) + ',180 Q100,194 ' + L(nw + 12) + ',180Z', '#A63D40', 2.2) + P('M' + R(4) + ',184 L' + R(14) + ',184 L' + R(16) + ',220 L' + R(4) + ',220Z', '#A63D40', 2.2) + S('M' + R(6) + ',214 H' + R(15) + ' M' + R(6) + ',208 H' + R(15), '#E9E2D2', 1.6);
    if (id === 'neckphones') out = S('M' + L(nw + 14) + ',178 C' + L(nw + 12) + ',196 ' + R(nw + 12) + ',196 ' + R(nw + 14) + ',178', INK, 6) + S('M' + L(nw + 14) + ',178 C' + L(nw + 12) + ',196 ' + R(nw + 12) + ',196 ' + R(nw + 14) + ',178', '#3B3A3F', 3) + mir(function (s) { return '<rect x="' + (X(s, nw + 14) - 7) + '" y="170" width="14" height="18" rx="6" fill="#2B2D31" stroke="' + INK + '" stroke-width="2"/>'; });
    if (id === 'pin') out = C(R(ty.sw - 34), 198, 6, '#E3B04B', 1.8) + C(R(ty.sw - 34), 198, 2.5, '#A63D40');
    if (id === 'badge') out = badge(ty.sw);
    if (id === 'shield') out = P('M' + L(ty.sw - 34) + ',188 l11,4 v8 c0,7 -5,11 -11,13 c-6,-2 -11,-6 -11,-13 v-8Z', '#5D8C91', 2) + P('M' + L(ty.sw - 34) + ',192 l7,2.5 v5.5 c0,4.5 -3,7 -7,8.5Z', '#7FB7A4', 0) + S('M' + L(ty.sw - 29) + ',200 l4,4 l7,-8', '#F4EEE4', 2.2);
    return out;
  }
  function badge(sw) {
    var x = R(sw - 36);
    return S('M' + (x - 4) + ',178 L' + x + ',194 M' + (x + 4) + ',178 L' + x + ',194', '#A63D40', 2.2) + '<rect x="' + (x - 8) + '" y="192" width="16" height="22" rx="1.5" fill="#F4EEE4" stroke="' + INK + '" stroke-width="1.8"/>' +
      '<rect x="' + (x - 5) + '" y="196" width="10" height="7" fill="#5D8C91"/><path d="M' + (x - 5) + ',207 h10 M' + (x - 5) + ',210 h7" stroke="' + INK + '" stroke-width="1"/>';
  }

  function hoodBack(f) {
    var cw = f.cw;
    return P('M' + L(cw + 13) + ',156 C' + L(cw + 18) + ',60 ' + L(28) + ',32 100,32 C' + R(28) + ',32 ' + R(cw + 18) + ',60 ' + R(cw + 13) + ',156 Z', '#232022', 2.4);
  }
  function hoodFront(f) {
    var cw = f.cw;
    return P('M' + L(cw + 13) + ',156 C' + L(cw + 18) + ',60 ' + L(28) + ',32 100,32 C' + R(28) + ',32 ' + R(cw + 18) + ',60 ' + R(cw + 13) + ',156 L' + R(cw + 4) + ',150 C' + R(cw + 9) + ',70 ' + R(22) + ',42 100,42 C' + L(22) + ',42 ' + L(cw + 9) + ',70 ' + L(cw + 4) + ',150Z', '#2E2A2C', 2.4) +
      S('M' + R(cw + 6) + ',140 C' + R(cw + 11) + ',74 ' + R(22) + ',46 100,46', '#4A4547', 1.6);
  }

  function roleProps(c, ty, mode, tag, u) {
    var out = '';
    if (mode === 'scam') {
      // pirštinėta ranka su telefonu
      out += '<g transform="translate(150 168) rotate(12)">' + '<rect x="-12" y="-26" width="26" height="44" rx="4" fill="#111" stroke="' + INK + '" stroke-width="2.2"/><rect x="-9" y="-22" width="20" height="32" fill="#A63D40" opacity=".85"/><path d="M-5,-14 h12 M-5,-9 h9 M-5,-4 h11" stroke="#F3ECE3" stroke-width="1.4" opacity=".8"/>' +
        P('M-18,4 C-22,-6 -14,-12 -10,-4 L-10,-10 C-10,-16 -2,-16 -2,-10 L-2,14 C-2,26 -8,34 -18,34 C-26,34 -30,26 -30,18 C-30,10 -24,8 -18,4Z', '#1F1C1D', 2.2) + S('M-10,-2 V10 M-6,-6 V8', '#3A3537', 1.4) + '</g>';
      if (tag) out += '<rect x="0" y="206" width="200" height="18" fill="#141416" opacity=".88"/><text x="8" y="219" font-family="IBM Plex Mono,monospace" font-size="10" letter-spacing="1.5" fill="#E0796B">' + tag + '</text><circle cx="188" cy="215" r="3" fill="#E0796B"/>';
    }
    if (mode === 'det') {
      if (c.acc !== 'badge') out += badge(ty.sw);
      out += '<g transform="translate(46 176) rotate(-18)">' + C(0, -14, 14, '#E8F1F2', 3.4, ' fill-opacity=".25"') + C(0, -14, 14, 'none', 0, ' stroke="#C6A15B" stroke-width="2"') + S('M-6,-20 q4,-4 9,-3', '#FFFFFF', 1.6, ' opacity=".7"') +
        '<rect x="-3.5" y="0" width="7" height="22" rx="2" fill="#5E4F38" stroke="' + INK + '" stroke-width="2"/>' + P('M-12,14 C-14,6 -6,4 -4,10 L4,10 C8,10 10,16 6,18 L8,22 C10,28 4,34 -4,34 C-12,34 -16,26 -14,20Z', c.skin, 2.2) + '</g>';
      if (tag) out += '<rect x="0" y="206" width="200" height="18" fill="#0E171C" opacity=".88"/><text x="8" y="219" font-family="IBM Plex Mono,monospace" font-size="10" letter-spacing="1.5" fill="#C6A15B">' + tag + '</text><rect x="178" y="210" width="14" height="10" fill="none" stroke="#C6A15B" stroke-width="1.4"/>';
    }
    return out;
  }

  function helloHand(c) {
    return '<g class="av-hand"><g transform="translate(160 150)">' + P('M-8,40 L-6,6 C-12,0 -12,-10 -6,-12 L-6,-24 C-6,-30 0,-30 0,-24 L0,-30 C0,-36 6,-36 6,-30 L6,-26 C6,-32 12,-32 12,-26 L12,-16 C12,-22 18,-22 18,-16 L18,2 C18,14 12,20 6,22 L8,40Z', c.skin, 2.2) + '</g></g>';
  }

  /* =========================================================
     ATVAIZDAVIMAS
     ========================================================= */
  var uid = 0;
  AV.render = function (cfg, o) {
    o = o || {};
    var c = AV.sanitize(cfg, o.seed);
    var mode = o.mode || 'neutral', u = 'av' + (++uid) + '_';
    var f = item('face', c.face), ty = item('type', c.type), ex = item('expr', c.expr), hat = item('hat', c.hat);
    var skinD = shade(c.skin, -0.22);
    var hcl = hairColors(c), hair = item('hair', c.hair).f(f, hcl);
    var useHood = mode === 'scam' && c.hat === 'none';
    var detHat = mode === 'det' && c.hat === 'none';
    var clipY = detHat ? 60 : hat.clip;
    var vb = o.crop === 'head' ? '24 16 152 152' : (o.vb || '0 0 200 224');
    var defs = '<defs><clipPath id="' + u + 'f"><path d="' + facePath(f) + '"/></clipPath><clipPath id="' + u + 'low"><rect x="0" y="110" width="200" height="120"/></clipPath>' +
      '<clipPath id="' + u + 'tor"><path d="' + torso(ty.sw, ty.nw) + '"/></clipPath><clipPath id="' + u + 'all"><rect width="200" height="224"/></clipPath>' +
      (clipY ? '<clipPath id="' + u + 'hc"><rect x="0" y="' + Math.min(clipY, 224) + '" width="200" height="230"/></clipPath>' : '') + '</defs>';
    var hairWrap = function (s) { return clipY ? '<g clip-path="url(#' + u + 'hc)">' + s + '</g>' : s; };
    var s = '<svg class="avsvg" viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + (o.label || 'Personažas') + '"' + (o.cls ? '' : '') + '>' + defs + '<g clip-path="url(#' + u + 'all)">';
    s += '<g class="av-bg">' + bgLayer(c, u, mode, o.tag) + '</g>';
    s += '<g class="av-body">';
    if (useHood) s += hoodBack(f);
    s += hatLayer(c, f, 'back');
    if (hair.back && c.hat !== 'scarf') s += hairWrap(hair.back);
    s += neckLayer(c, ty, f, skinD);
    s += outfitLayer(c, ty, u);
    s += roleBody(c, ty, mode);
    if (hair.over && c.hat !== 'scarf' && mode === 'neutral') s += hair.over;
    s += accLayer(c, f, ty, 'body');
    s += '<g class="av-head">';
    s += earsLayer(c, f, skinD);
    s += accLayer(c, f, ty, 'ear');
    s += faceLayer(c, f, ty, u, skinD, mode);
    s += accLayer(c, f, ty, 'face');
    s += beardLayer(c, f, u, 'base');
    s += '<g class="av-blink">' + eyesLayer(c, ex, ty) + '</g>';
    s += browsLayer(c, ex, ty);
    s += mouthLayer(c, ex, ty);
    s += beardLayer(c, f, u, 'top');
    if (hair.front && c.hat !== 'scarf') s += hairWrap(hair.front);
    s += hatLayer(c, f, 'front');
    if (detHat) s += fedora(f.cw, '#3A3530');
    if (useHood) s += hoodFront(f);
    s += glassesLayer(c, f);
    if (c.acc === 'pen' && c.hat === 'scarf') s = s; // rašiklis po skara nematomas – paliekame
    s += '</g>';
    s += '</g>';
    s += roleProps(c, ty, mode, o.tag, u);
    if (o.hand) s += helloHand(c);
    s += '</g></svg>';
    return s;
  };

  // Bendri raštai (taškinis rastras, linijos, langeliai) – įdedami į puslapį vieną kartą.
  AV.defs = function () {
    if (document.getElementById('av-defs')) return;
    var d = document.createElement('div');
    d.innerHTML = '<svg id="av-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
      '<pattern id="avp-dots" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="1.6" cy="1.6" r=".75" fill="#1B1718"/></pattern>' +
      '<pattern id="avp-dots-l" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3" cy="3" r="1.4" fill="#00000038"/></pattern>' +
      '<pattern id="avp-dots-w" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3" cy="3" r="1.3" fill="#FFFFFF2e"/></pattern>' +
      '<pattern id="avp-lines-d" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="10" height="4" fill="#00000040"/></pattern>' +
      '<pattern id="avp-check" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#00000000"/><rect width="16" height="6" fill="#0000002e"/><rect width="6" height="16" fill="#0000002e"/><rect x="11" width="1.2" height="16" fill="#FFFFFF33"/></pattern>' +
      '</defs></svg>';
    document.body.appendChild(d.firstChild);
  };

  AV.SKIN = SKIN; AV.HAIRC = HAIRC; AV.OUTC = OUTC; AV.BGC = BGC;
  window.AV = AV;
})();
