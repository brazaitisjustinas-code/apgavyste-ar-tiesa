/* =========================================================
   „Apgavystė ar tiesa?“ – 10 situacijų iliustracijos (originalios SVG).
   Spalvos imamos iš CSS kintamųjų (--i0 … --i5), todėl ta pati iliustracija
   apgaviko režime atrodo bordo tonais, o detektyvo režime – mėlynai gintariniais.
   k0 fonas · k1 giliausias šešėlis · k2 vidutinis tonas · k3 šviesus popierius
   k4 pagrindinis akcentas · k5 šilta šviesa
   Bendri raštai (#apg-ht taškinis rastras, #apg-bl žaliuzių šviesa) aprašyti index.html.
   ========================================================= */
(function () {
  var W = 'viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" role="img"';
  function svg(label, body) {
    return '<svg class="ill-svg" ' + W + ' aria-label="' + label + '"><rect class="k0" width="320" height="180"/>' + body +
      '<rect width="320" height="180" fill="url(#apg-ht)" opacity=".35"/></svg>';
  }
  // žaliuzių šviesos pluoštas
  function shaft(points, op) { return '<polygon points="' + points + '" fill="url(#apg-bl)" opacity="' + (op || 1) + '"/>'; }

  window.ILLUS = [
    /* 1 – banko SMS naktį */
    svg('Telefonas ant stalo naktį, ekrane pranešimas su spyna, šalia banko kortelė',
      '<rect class="k1" y="118" width="320" height="62"/>' +
      shaft('0,0 130,0 300,180 120,180', .9) +
      '<rect class="k2" y="118" width="320" height="3"/>' +
      '<polygon class="k1" points="168,150 262,136 276,170 182,180" opacity=".7"/>' +
      '<g transform="rotate(-9 200 140)"><rect class="k1" x="150" y="106" width="98" height="52" rx="6"/>' +
      '<rect class="k3" x="155" y="110" width="88" height="44" rx="3"/>' +
      '<rect class="k4" x="160" y="115" width="78" height="12" rx="2"/>' +
      '<rect class="k1" x="166" y="133" width="44" height="3"/><rect class="k1" x="166" y="140" width="58" height="3" opacity=".6"/>' +
      '<g transform="translate(224 130)"><rect class="k1" x="-6" y="2" width="12" height="10" rx="1"/><path class="k1s" d="M-3.5 2v-3a3.5 3.5 0 0 1 7 0v3" fill="none" stroke-width="2"/></g></g>' +
      '<g transform="rotate(14 80 148)"><rect class="k2" x="40" y="128" width="76" height="46" rx="4"/><rect class="k1" x="40" y="138" width="76" height="8"/><rect class="k5" x="50" y="152" width="14" height="10" rx="2"/><rect class="k3" x="72" y="160" width="34" height="3" opacity=".5"/></g>' +
      '<rect class="k4" x="0" y="0" width="320" height="2" opacity=".6"/>'),

    /* 2 – siunta prie durų */
    svg('Siuntos dėžė prie durų po gatvės žibintu, rankoje telefonas',
      '<rect class="k2" x="22" y="12" width="96" height="140"/><rect class="k1" x="30" y="20" width="80" height="132"/>' +
      '<circle class="k5" cx="98" cy="88" r="3"/>' +
      '<polygon class="k5" points="250,0 270,0 330,180 150,180" opacity=".14"/>' +
      '<rect class="k1" y="150" width="320" height="30"/>' +
      '<polygon class="k1" points="150,150 240,150 300,178 170,178" opacity=".8"/>' +
      '<polygon class="k5" points="140,96 196,82 236,96 180,112"/>' +
      '<polygon class="k4" points="140,96 180,112 180,154 140,138"/>' +
      '<polygon class="k2" points="180,112 236,96 236,138 180,154"/>' +
      '<polygon class="k3" points="164,90 172,88 212,102 204,104" opacity=".55"/>' +
      '<g transform="skewY(-16) translate(0 54)"><rect class="k3" x="190" y="113" width="34" height="20"/><g class="k1"><rect x="194" y="117" width="2" height="12"/><rect x="198" y="117" width="1" height="12"/><rect x="201" y="117" width="3" height="12"/><rect x="206" y="117" width="1" height="12"/><rect x="209" y="117" width="2" height="12"/><rect x="213" y="117" width="1" height="12"/><rect x="216" y="117" width="3" height="12"/></g></g>' +
      '<g transform="rotate(-12 280 150)"><rect class="k1" x="256" y="104" width="40" height="76" rx="6"/><rect class="k3" x="260" y="110" width="32" height="56" rx="2"/><path class="k4" d="M276 122a7 7 0 0 1 7 7c0 6-7 13-7 13s-7-7-7-13a7 7 0 0 1 7-7z"/><circle class="k3" cx="276" cy="129" r="2.5"/></g>'),

    /* 3 – investicijos */
    svg('Naktinis miestas lange, ant sienos šviečia kylanti kainų kreivė, šalia monetų stulpelis',
      '<rect class="k2" x="0" y="0" width="320" height="120"/>' +
      '<g class="k1"><rect x="8" y="60" width="26" height="60"/><rect x="38" y="40" width="20" height="80"/><rect x="62" y="72" width="30" height="48"/><rect x="96" y="28" width="18" height="92"/><rect x="118" y="56" width="28" height="64"/><rect x="150" y="80" width="22" height="40"/></g>' +
      '<g class="k5" opacity=".7"><rect x="42" y="48" width="3" height="3"/><rect x="50" y="62" width="3" height="3"/><rect x="100" y="40" width="3" height="3"/><rect x="106" y="70" width="3" height="3"/><rect x="124" y="66" width="3" height="3"/><rect x="70" y="84" width="3" height="3"/></g>' +
      '<rect class="k1" x="0" y="0" width="180" height="6"/><rect class="k1" x="88" y="0" width="5" height="120"/><rect class="k1" x="176" y="0" width="6" height="180"/>' +
      '<rect class="k0" x="182" y="0" width="138" height="180"/>' +
      '<g transform="translate(192 22)"><rect class="k1" width="118" height="82" opacity=".6"/>' +
      '<g class="k3" opacity=".25"><rect y="20" width="118" height="1"/><rect y="40" width="118" height="1"/><rect y="60" width="118" height="1"/></g>' +
      '<rect class="k2" x="10" y="44" width="6" height="22"/><rect class="k2" x="26" y="50" width="6" height="16"/><rect class="k4" x="42" y="34" width="6" height="26"/><rect class="k4" x="58" y="38" width="6" height="18"/><rect class="k4" x="74" y="22" width="6" height="24"/><rect class="k4" x="90" y="14" width="6" height="18"/>' +
      '<polyline class="k5s" points="4,66 20,58 36,62 52,40 68,44 84,26 100,18 114,6" fill="none" stroke-width="3"/><polygon class="k5" points="114,0 118,10 108,8"/></g>' +
      '<rect class="k1" x="182" y="128" width="138" height="52"/>' +
      '<g transform="translate(230 112)"><ellipse class="k1" cx="16" cy="44" rx="30" ry="6" opacity=".7"/>' +
      '<g class="k5"><rect x="0" y="34" width="32" height="8" rx="4"/><rect x="2" y="26" width="32" height="8" rx="4"/><rect x="-1" y="18" width="32" height="8" rx="4"/><rect x="1" y="10" width="32" height="8" rx="4"/></g>' +
      '<g class="k1" opacity=".35"><rect x="0" y="40" width="32" height="2"/><rect x="2" y="32" width="32" height="2"/><rect x="-1" y="24" width="32" height="2"/><rect x="1" y="16" width="32" height="2"/></g>' +
      '<ellipse class="k3" cx="17" cy="11" rx="16" ry="3" opacity=".8"/></g>' +
      shaft('182,0 260,0 320,90 320,180 250,180', .6)),

    /* 4 – draugo žinutė */
    svg('Siluetas prie lango per lietų, veidą apšviečia telefono ekranas su pokalbiu',
      '<rect class="k2" x="0" y="0" width="200" height="180"/>' +
      '<g class="k3" opacity=".22"><rect x="18" y="10" width="1.5" height="40"/><rect x="44" y="50" width="1.5" height="30"/><rect x="70" y="4" width="1.5" height="52"/><rect x="96" y="70" width="1.5" height="36"/><rect x="122" y="20" width="1.5" height="44"/><rect x="150" y="90" width="1.5" height="30"/><rect x="176" y="30" width="1.5" height="50"/><rect x="30" y="110" width="1.5" height="40"/><rect x="84" y="130" width="1.5" height="34"/><rect x="138" y="140" width="1.5" height="30"/></g>' +
      '<rect class="k1" x="96" y="0" width="6" height="180"/><rect class="k1" x="0" y="86" width="200" height="6"/><rect class="k1" x="196" y="0" width="10" height="180"/>' +
      '<path class="k1" d="M236 180c-4-30 2-52 20-62-12-8-18-22-16-38 2-22 20-36 40-34 22 2 36 22 34 44v90z"/>' +
      '<path class="k5" d="M241 74c2-10 10-20 20-24-6 8-8 18-6 28z" opacity=".55"/>' +
      '<g transform="rotate(-6 214 128)"><rect class="k1" x="190" y="96" width="44" height="78" rx="6"/><rect class="k3" x="194" y="102" width="36" height="60" rx="2"/>' +
      '<rect class="k2" x="198" y="108" width="22" height="9" rx="4"/><rect class="k4" x="204" y="122" width="22" height="9" rx="4"/><rect class="k2" x="198" y="136" width="18" height="9" rx="4"/>' +
      '<g class="k1"><circle cx="203" cy="152" r="1.6"/><circle cx="208" cy="152" r="1.6"/><circle cx="213" cy="152" r="1.6"/></g></g>' +
      '<polygon class="k5" points="194,104 140,40 120,180 190,170" opacity=".08"/>'),

    /* 5 – Vinted */
    svg('Sportbatis dėžėje su kainos etikete, už jo nešiojamasis kompiuteris su pokalbiu',
      '<rect class="k1" y="130" width="320" height="50"/>' +
      '<g transform="translate(176 26)"><rect class="k2" width="120" height="78" rx="4"/><rect class="k3" x="6" y="6" width="108" height="64" rx="2"/>' +
      '<rect class="k2" x="14" y="14" width="24" height="24"/><rect class="k1" x="44" y="16" width="50" height="4"/><rect class="k1" x="44" y="24" width="30" height="4" opacity=".5"/>' +
      '<rect class="k4" x="54" y="44" width="52" height="10" rx="5"/><rect class="k2" x="14" y="56" width="40" height="10" rx="5"/>' +
      '<polygon class="k2" points="-10,78 130,78 136,90 -16,90"/></g>' +
      shaft('0,0 90,0 230,180 110,180', .7) +
      '<polygon class="k2" points="34,118 150,118 160,160 24,160"/>' +
      '<polygon class="k1" points="40,118 144,118 140,126 44,126" opacity=".6"/>' +
      '<path class="k3" d="M48 116c4-20 18-30 30-30 8 0 12 6 18 12 10 4 26 4 36 8 10 4 12 10 10 14z"/>' +
      '<path class="k4" d="M48 116h94c2 4 0 8-4 8H52c-4 0-6-4-4-8z"/>' +
      '<g class="k2s" fill="none" stroke-width="2"><path d="M80 92l8 10"/><path d="M90 92l6 10"/><path d="M100 96l4 8"/></g>' +
      '<path class="k5s" d="M150 120q14-30 26-34" fill="none" stroke-width="1.5"/>' +
      '<g transform="rotate(18 186 92)"><polygon class="k5" points="176,80 204,80 210,92 204,104 176,104"/><circle class="k1" cx="204" cy="92" r="2.5"/><rect class="k1" x="181" y="88" width="16" height="3"/><rect class="k1" x="181" y="94" width="10" height="3" opacity=".6"/></g>'),

    /* 6 – darbas internetu */
    svg('Stalo lempos šviesa ant nešiojamojo kompiuterio su atvertu laišku ir kavos puodelio',
      '<rect class="k1" y="128" width="320" height="52"/>' +
      '<polygon class="k5" points="76,40 96,40 190,150 -10,150" opacity=".13"/>' +
      '<path class="k2" d="M60 128v-56l20-40h8l-18 42v54z"/><path class="k4" d="M70 20h30l10 22H62z"/><rect class="k2" x="44" y="124" width="44" height="6"/>' +
      '<g transform="translate(130 46)"><rect class="k2" width="128" height="80" rx="4"/><rect class="k3" x="6" y="6" width="116" height="66" rx="2"/>' +
      '<rect class="k1" x="6" y="6" width="116" height="10" opacity=".85"/><circle class="k4" cx="13" cy="11" r="2"/>' +
      '<g transform="translate(40 26)"><rect class="k5" width="48" height="32"/><polyline class="k1s" points="0,0 24,18 48,0" fill="none" stroke-width="2"/></g>' +
      '<polygon class="k2" points="-12,80 140,80 148,94 -20,94"/></g>' +
      '<g transform="translate(278 102)"><rect class="k3" width="22" height="26" rx="2"/><path class="k3s" d="M22 6h4a6 6 0 0 1 0 12h-4" fill="none" stroke-width="3"/><rect class="k4" x="0" y="8" width="22" height="4"/>' +
      '<path class="k3s" d="M6 -6c-3-4 3-6 0-12M14 -6c-3-4 3-6 0-12" fill="none" stroke-width="1.5" opacity=".5"/></g>' +
      '<g transform="rotate(-8 30 150)"><rect class="k5" x="16" y="138" width="34" height="30"/><rect class="k1" x="21" y="146" width="22" height="2.5" opacity=".6"/><rect class="k1" x="21" y="153" width="16" height="2.5" opacity=".6"/></g>'),

    /* 7 – konkursas */
    svg('Dovanų dėžė prožektoriaus šviesoje, aplink krenta konfeti, fone telefonas',
      '<polygon class="k5" points="140,0 180,0 250,170 70,170" opacity=".16"/>' +
      '<ellipse class="k1" cx="160" cy="166" rx="110" ry="14"/>' +
      '<g transform="rotate(10 268 76)"><rect class="k1" x="244" y="30" width="48" height="92" rx="7"/><rect class="k2" x="249" y="38" width="38" height="70" rx="2"/><circle class="k4" cx="268" cy="62" r="11"/><rect class="k3" x="256" y="82" width="24" height="3" opacity=".6"/><rect class="k3" x="260" y="89" width="16" height="3" opacity=".4"/></g>' +
      '<rect class="k4" x="116" y="96" width="88" height="66"/><rect class="k1" x="116" y="96" width="88" height="66" opacity=".25" transform="translate(60 0) scale(.5 1)"/>' +
      '<rect class="k2" x="108" y="82" width="104" height="20"/><rect class="k5" x="152" y="82" width="16" height="80"/>' +
      '<path class="k5" d="M160 82c-18-26-42-18-34-4 6 8 22 6 34 4zM160 82c18-26 42-18 34-4-6 8-22 6-34 4z"/>' +
      '<g class="k3"><rect x="60" y="30" width="6" height="3" transform="rotate(30 63 31)"/><rect x="92" y="58" width="6" height="3" transform="rotate(-20 95 59)"/><rect x="220" y="44" width="6" height="3" transform="rotate(50 223 45)"/><rect x="40" y="96" width="6" height="3"/></g>' +
      '<g class="k5"><rect x="80" y="18" width="5" height="5" transform="rotate(20 82 20)"/><rect x="210" y="120" width="5" height="5" transform="rotate(40 212 122)"/><rect x="230" y="14" width="5" height="5"/></g>' +
      '<g class="k4"><rect x="120" y="22" width="4" height="7" transform="rotate(-30 122 25)"/><rect x="58" y="128" width="4" height="7" transform="rotate(15 60 131)"/><rect x="196" y="64" width="4" height="7"/></g>'),

    /* 8 – koncerto bilietai */
    svg('Arenos scenos šviesų pluoštai virš minios, pirmame plane bilietas',
      '<polygon class="k5" points="70,0 84,0 150,150 40,150" opacity=".14"/><polygon class="k4" points="160,0 172,0 230,150 120,150" opacity=".2"/><polygon class="k5" points="250,0 262,0 300,150 200,150" opacity=".14"/>' +
      '<rect class="k2" x="0" y="96" width="320" height="6"/>' +
      '<g class="k1"><circle cx="14" cy="140" r="14"/><circle cx="44" cy="134" r="13"/><circle cx="74" cy="142" r="14"/><circle cx="104" cy="136" r="13"/><circle cx="136" cy="144" r="14"/><circle cx="168" cy="134" r="13"/><circle cx="198" cy="142" r="14"/><circle cx="230" cy="136" r="13"/><circle cx="262" cy="144" r="14"/><circle cx="292" cy="136" r="13"/><circle cx="318" cy="142" r="12"/><rect y="146" width="320" height="34"/></g>' +
      '<path class="k1" d="M104 136l-8-30 6-2 10 30z"/>' +
      '<g transform="rotate(-10 190 150)"><rect class="k3" x="120" y="122" width="150" height="54" rx="3"/><rect class="k4" x="120" y="122" width="34" height="54" rx="3"/>' +
      '<g class="k0"><circle cx="154" cy="126" r="3"/><circle cx="154" cy="136" r="3"/><circle cx="154" cy="146" r="3"/><circle cx="154" cy="156" r="3"/><circle cx="154" cy="166" r="3"/><circle cx="154" cy="175" r="3"/></g>' +
      '<rect class="k1" x="166" y="132" width="70" height="7"/><rect class="k1" x="166" y="145" width="44" height="4" opacity=".55"/>' +
      '<g class="k1"><rect x="166" y="158" width="2" height="12"/><rect x="170" y="158" width="1" height="12"/><rect x="173" y="158" width="3" height="12"/><rect x="178" y="158" width="1" height="12"/><rect x="181" y="158" width="2" height="12"/><rect x="186" y="158" width="1" height="12"/><rect x="189" y="158" width="3" height="12"/><rect x="194" y="158" width="2" height="12"/></g>' +
      '<rect class="k5" x="242" y="156" width="20" height="14"/></g>'),

    /* 9 – parama */
    svg('Aukų stiklainis su monetomis ir širdies etikete žvakės šviesoje',
      '<rect class="k1" y="132" width="320" height="48"/>' +
      '<circle class="k5" cx="226" cy="90" r="46" opacity=".12"/><circle class="k5" cx="226" cy="90" r="24" opacity=".15"/>' +
      '<rect class="k3" x="218" y="98" width="16" height="38"/><path class="k5" d="M226 70c6 8 8 14 4 20a5 5 0 0 1-8 0c-4-6-2-12 4-20z"/><rect class="k1" x="225" y="92" width="2" height="6"/>' +
      '<path class="k2" d="M96 54h68v10c10 6 14 16 14 28v40c0 4-4 8-8 8H90c-4 0-8-4-8-8V92c0-12 4-22 14-28z" opacity=".9"/>' +
      '<path class="k3s" d="M96 54h68v10c10 6 14 16 14 28v40c0 4-4 8-8 8H90c-4 0-8-4-8-8V92c0-12 4-22 14-28z" fill="none" stroke-width="2" opacity=".5"/>' +
      '<rect class="k1" x="104" y="48" width="52" height="8" rx="2"/><rect class="k3" x="122" y="50" width="16" height="3"/>' +
      '<g class="k5"><ellipse cx="108" cy="132" rx="12" ry="4"/><ellipse cx="132" cy="134" rx="12" ry="4"/><ellipse cx="156" cy="132" rx="12" ry="4"/><ellipse cx="120" cy="127" rx="12" ry="4"/><ellipse cx="146" cy="126" rx="12" ry="4"/><ellipse cx="134" cy="120" rx="12" ry="4"/></g>' +
      '<rect class="k3" x="100" y="80" width="60" height="30"/><path class="k4" d="M130 104c-10-6-14-11-14-15a6 6 0 0 1 14-2 6 6 0 0 1 14 2c0 4-4 9-14 15z"/>' +
      shaft('0,0 60,0 150,180 40,180', .5)),

    /* 10 – kvietimas į bendruomenę */
    svg('Telefonas, iš kurio šakojasi ryšiai į vis daugiau žmonių siluetų',
      '<g class="k2s" fill="none" stroke-width="1.5"><path d="M160 62L96 100M160 62L224 100M96 100L56 144M96 100L126 144M224 100L194 144M224 100L264 144M56 144L36 176M56 144L76 176M126 144L116 176M126 144L146 176M194 144L184 176M194 144L204 176M264 144L254 176M264 144L284 176"/></g>' +
      '<g class="k4"><circle cx="96" cy="100" r="9"/><circle cx="224" cy="100" r="9"/></g>' +
      '<g class="k2"><circle cx="56" cy="144" r="7"/><circle cx="126" cy="144" r="7"/><circle cx="194" cy="144" r="7"/><circle cx="264" cy="144" r="7"/></g>' +
      '<g class="k1"><circle cx="36" cy="176" r="5"/><circle cx="76" cy="176" r="5"/><circle cx="116" cy="176" r="5"/><circle cx="146" cy="176" r="5"/><circle cx="184" cy="176" r="5"/><circle cx="204" cy="176" r="5"/><circle cx="254" cy="176" r="5"/><circle cx="284" cy="176" r="5"/></g>' +
      '<g class="k3" opacity=".6"><circle cx="96" cy="97" r="3"/><circle cx="224" cy="97" r="3"/></g>' +
      '<polygon class="k5" points="150,0 170,0 200,70 120,70" opacity=".12"/>' +
      '<rect class="k1" x="140" y="16" width="40" height="64" rx="6"/><rect class="k3" x="144" y="22" width="32" height="46" rx="2"/>' +
      '<circle class="k4" cx="160" cy="38" r="8"/><rect class="k1" x="150" y="52" width="20" height="3"/><rect class="k1" x="153" y="58" width="14" height="3" opacity=".5"/>' +
      '<g class="k5"><circle cx="40" cy="40" r="5"/><circle cx="276" cy="30" r="4"/><circle cx="292" cy="62" r="3"/><circle cx="24" cy="74" r="3"/></g>')
  ];
})();
