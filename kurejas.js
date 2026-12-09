/* =========================================================
   „Apgavystė ar tiesa?“ – personažo redaktorius (Character Creator) ir laukiamojo komponentai.
   Priklauso nuo avatarai.js (window.AV).
   Kurejas.box(cfg, opts)            – personažo atvaizdas HTML apvalkale (animacijos, apkarpymas)
   Kurejas.mount(el, opts)           – interaktyvus redaktorius
   Kurejas.board(el, players, meId)  – bendra žaidėjų erdvė (atnaujinama be animacijų perkrovimo)
   Kurejas.morph(el, cfg, mode, tag) – vaidmens transformacijos animacija
   ========================================================= */
(function () {
  var K = {};
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ICONS = {
    dice: '<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5"/>',
    save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
    check: '<path d="M4.5 12.5l5 5L19.5 7"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4.5-7 8-7s7 2 8 7"/>',
    mask: '<path d="M3 8c3-2 15-2 18 0 0 6-3 9-6 9-1.5 0-2-2-3-2s-1.5 2-3 2c-3 0-6-3-6-9z"/><path d="M7.5 11h2.5M14 11h2.5"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M20 20l-5-5"/>',
    cloud: '<path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 18z"/>',
    off: '<path d="M7 18h10a4 4 0 0 0 1-7.9M5.5 11.5A3.5 3.5 0 0 0 7 18M3 3l18 18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  function ic(n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>'; }
  K.ic = ic;

  var animN = 0;
  // Personažo atvaizdas su apvalkalu
  K.box = function (cfg, o) {
    o = o || {};
    var cls = 'avw ' + (o.cls || '') + (o.anim && !REDUCED ? ' anim' : '') + (o.hello ? ' hello' : '');
    var d = o.anim ? ' style="--d:-' + ((animN++ * 1.37) % 5).toFixed(2) + 's"' : '';
    return '<div class="' + cls + '"' + d + (o.id ? ' data-av="' + esc(o.id) + '"' : '') + '>' + AV.render(cfg, { mode: o.mode, crop: o.crop, vb: o.vb, tag: o.tag, seed: o.seed, hand: o.hello, label: o.label ? esc(o.label) : '' }) + '</div>';
  };
  K.mini = function (cfg, o) { o = o || {}; return K.box(cfg, { crop: 'head', cls: 'av-mini ' + (o.size || '') + ' ' + (o.round ? 'round' : 'sq'), mode: o.mode, seed: o.seed, label: o.label }); };

  // Vaidmens transformacija: naujas atvaizdas „nuskenuojamas“ ant esamo
  K.morph = function (wrap, cfg, mode, tag, done) {
    if (!wrap) return;
    var html = AV.render(cfg, { mode: mode, tag: tag });
    if (REDUCED) { wrap.innerHTML = html; if (done) done(); return; }
    var nx = document.createElement('div');
    nx.className = 'av-next'; nx.innerHTML = html;
    wrap.appendChild(nx);
    setTimeout(function () {
      wrap.innerHTML = html;
      wrap.classList.remove('flash'); void wrap.offsetWidth; wrap.classList.add('flash');
      if (done) done();
    }, 780);
  };

  /* ---------- bendra žaidėjų erdvė ---------- */
  // players: [{id, name, cfg, ready}] ; atnaujina tik pasikeitusias korteles
  K.board = function (el, players, meId, opts) {
    opts = opts || {};
    if (!el) return;
    el.classList.toggle('lite', players.length > 16);
    var known = {};
    Array.prototype.forEach.call(el.querySelectorAll('.pcard[data-id]'), function (c) { known[c.dataset.id] = c; });
    var first = !el.dataset.init; el.dataset.init = '1';
    var frag = [];
    players.forEach(function (p) {
      var sig = JSON.stringify(p.cfg) + '|' + (p.ready ? 1 : 0) + '|' + p.name;
      var c = known[p.id];
      if (c && c.dataset.sig === sig) { frag.push(c); delete known[p.id]; return; }
      var isNew = !c && !first;
      var wasReady = c && c.dataset.ready === '1';
      if (!c) { c = document.createElement('div'); c.className = 'pcard'; c.dataset.id = p.id; }
      else delete known[p.id];
      c.dataset.sig = sig; c.dataset.ready = p.ready ? '1' : '0';
      c.classList.toggle('me', p.id === meId);
      c.setAttribute('role', 'listitem');
      c.setAttribute('aria-label', p.name + (p.ready ? ', pasiruošė' : ', ruošiasi'));
      c.innerHTML = K.box(p.cfg, { anim: true, hello: isNew, seed: p.id, label: 'Žaidėjo ' + p.name + ' personažas' }) +
        '<div class="nm">' + esc(p.name) + (p.id === meId ? ' <span class="mono" style="font-size:11px;font-weight:400">(tu)</span>' : '') + '</div>' +
        '<div class="rd ' + (p.ready ? 'ok' : '') + '">' + (p.ready ? ic('check') + ' Pasiruošė' : ic('clock') + ' Ruošiasi…') + '</div>' +
        (p.ready ? '<span class="stamp ok' + (!wasReady && !first ? ' pop' : '') + '">Pasiruošė</span>' : '');
      if (p.ready && !wasReady && !first) { var w = c.querySelector('.avw'); if (w) w.classList.add('nod'); }
      if (isNew) { (function (card) { setTimeout(function () { var hw = card.querySelector('.avw.hello'); if (hw) { hw.classList.remove('hello'); var hand = hw.querySelector('.av-hand'); if (hand) hand.remove(); } }, 2600); })(c); }
      frag.push(c);
    });
    Object.keys(known).forEach(function (k) { known[k].remove(); });
    // tvarka: pagal sąrašą
    frag.forEach(function (c) { el.appendChild(c); });
    var emp = el.querySelector('.pcard.empty');
    if (!players.length || opts.waitingNote) {
      if (!emp) { emp = document.createElement('div'); emp.className = 'pcard empty'; }
      emp.innerHTML = opts.waitingNote || 'Laukiama kitų detektyvų…';
      el.appendChild(emp);
    } else if (emp) emp.remove();
  };

  /* ---------- redaktorius ---------- */
  K.mount = function (el, o) {
    var cfg = AV.sanitize(o.cfg, o.seed), initial = AV.sanitize(o.initial || o.cfg, o.seed);
    var hist = [], cat = o.cat || 'type', mode = 'neutral', unl = o.unlocked || {};
    var self = {};
    function cur(k) { return AV.item(k, cfg[k]); }
    function label(c) { var it = cur(c.k); return c.k.length && it ? it.t : ''; }
    function lockedTip(it) { var L = AV.LOCKS[it.lock]; return L ? L.t + ' – atrakinsi: ' + L.how.toLowerCase() + '.' : ''; }

    el.innerHTML = '<div class="cc" role="region" aria-label="Personažo kūrimas">' +
      '<div class="cc-cats" role="tablist" aria-label="Kategorijos"></div>' +
      '<div class="cc-prev"><div class="idc"><div class="idc-h"><span>' + esc(o.title || 'Tyrėjo kortelė') + '</span><span>' + esc(o.idNo || '') + '</span></div>' +
      '<div class="cc-big"></div><div class="idc-n">' + esc(o.name || '') + '</div><div class="idc-r"><span class="cc-modeT">Vaidmuo: neutralus</span><span>' + esc(o.dateT || '') + '</span></div><span class="cc-rst"></span></div>' +
      '<div class="cc-modes" role="group" aria-label="Peržiūros režimas">' +
      '<button type="button" data-m="neutral" aria-pressed="true">' + ic('user') + ' Neutralus</button>' +
      '<button type="button" data-m="scam" aria-pressed="false">' + ic('mask') + ' Apgavikas</button>' +
      '<button type="button" data-m="det" aria-pressed="false">' + ic('search') + ' Detektyvas</button></div></div>' +
      '<div class="cc-opts" role="tabpanel"></div>' +
      '<div class="cc-bar">' +
      '<button type="button" class="btn sm" data-a="rand">' + ic('dice') + ' Atsitiktinis personažas</button>' +
      '<button type="button" class="btn sm" data-a="undo">' + ic('undo') + ' Atšaukti</button>' +
      '<button type="button" class="btn sm" data-a="reset">' + ic('reset') + ' Pradinė išvaizda</button>' +
      '<span class="st" aria-live="polite"></span><span class="spacer"></span>' +
      '<button type="button" class="btn" data-a="save">' + ic('save') + ' Išsaugoti</button>' +
      (o.onReady ? '<button type="button" class="btn pri ready" data-a="ready" aria-pressed="false">' + ic('check') + ' Esu pasiruošęs(-usi)</button>' : '') +
      '</div></div>' + (o.note ? '<p class="cc-note">' + o.note + '</p>' : '');
    var $ = function (s) { return el.querySelector(s); };
    var cats = $('.cc-cats'), opts = $('.cc-opts'), big = $('.cc-big');

    function paintCats() {
      cats.innerHTML = AV.CATS.map(function (c, i) {
        var it = cur(c.k);
        return '<button type="button" class="cc-cat" role="tab" id="cct-' + c.k + '" aria-controls="cc-opts" aria-selected="' + (c.k === cat) + '" tabindex="' + (c.k === cat ? 0 : -1) + '" data-k="' + c.k + '">' +
          (c.color ? '<i class="dot" style="background:' + cfg[c.k] + '"></i>' : '<span class="no">' + (i < 9 ? '0' : '') + (i + 1) + '</span>') + '<span><span>' + esc(c.t) + '</span><span class="cur">' + esc(it.t) + '</span></span></button>';
      }).join('');
      Array.prototype.forEach.call(cats.querySelectorAll('.cc-cat'), function (b) {
        b.onclick = function () { cat = b.dataset.k; paintCats(); paintOpts(); opts.scrollTop = 0; if (window.innerWidth < 960) { var y = opts.getBoundingClientRect().top + window.scrollY - 48 - prevEl.offsetHeight - cats.offsetHeight - 4; if (window.scrollY > y) window.scrollTo(0, y); } };
        b.onkeydown = function (e) {
          var ks = AV.CATS.map(function (c) { return c.k; }), i = ks.indexOf(cat);
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') i = (i + 1) % ks.length; else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') i = (i - 1 + ks.length) % ks.length; else return;
          e.preventDefault(); cat = ks[i]; paintCats(); paintOpts(); var nb = cats.querySelector('[data-k="' + cat + '"]'); if (nb) { nb.focus(); nb.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
        };
      });
    }
    function paintOpts() {
      var c = AV.cat(cat), html = '';
      html += '<div class="cc-oh"><h3>' + esc(c.t) + '</h3><span class="mono small muted">' + c.items.length + '</span><button type="button" class="btn sm ghost" data-a="randcat" title="Atsitiktinis šios kategorijos elementas">' + ic('dice') + '<span class="sr">Atsitiktinis šios kategorijos elementas</span></button></div>';
      if (c.color) {
        html += '<div class="cc-sw">' + c.items.map(function (it) {
          return '<button type="button" data-v="' + it.id + '" aria-pressed="' + (cfg[cat] === it.id) + '" aria-label="' + esc(it.t) + '"><i style="background:' + it.color + '"></i>' + esc(it.t) + '</button>';
        }).join('') + '</div>';
      } else {
        html += '<div class="cc-grid">' + c.items.map(function (it) {
          var locked = it.lock && !unl[it.lock], t = Object.assign({}, cfg); t[cat] = it.id;
          return '<button type="button" class="cc-it ' + (locked ? 'locked' : '') + '" data-v="' + it.id + '" aria-pressed="' + (cfg[cat] === it.id) + '" ' + (locked ? 'disabled aria-disabled="true" title="' + esc(lockedTip(it)) + '"' : 'title="' + esc(it.t) + '"') + '>' +
            '<div class="avw">' + AV.render(t, { vb: c.zoom, label: '' }) + '</div>' + (locked ? '<span class="lk">' + ic('lock') + '</span>' : '') +
            '<span class="lbl">' + esc(it.t) + (locked ? '<br><span style="font-size:10px">Atrakinama</span>' : '') + '</span></button>';
        }).join('') + '</div>';
        var lk = c.items.filter(function (it) { return it.lock; });
        if (lk.length) html += '<p class="small muted" style="margin:12px 0 0">' + ic('lock') + ' Papildomi elementai atrakinami už pasiekimus žaidime: ' + lk.map(function (it) { return '<b>' + esc(it.t) + '</b> (' + esc(AV.LOCKS[it.lock].how.toLowerCase()) + ')'; }).join('; ') + '. Tai tik išvaizda, taškų neduoda.</p>';
      }
      opts.innerHTML = html;
      opts.id = 'cc-opts';
      opts.setAttribute('aria-labelledby', 'cct-' + cat);
      Array.prototype.forEach.call(opts.querySelectorAll('[data-v]'), function (b) { b.onclick = function () { set(cat, b.dataset.v); }; });
      opts.querySelector('[data-a=randcat]').onclick = function () {
        var v, tries = 0; do { v = AV.randomPick(cat, Math.random() + ':' + tries, unl); tries++; } while (v === cfg[cat] && tries < 12);
        set(cat, v);
      };
    }
    function paintPrev() {
      big.innerHTML = K.box(cfg, { anim: true, mode: mode, tag: mode === 'scam' ? (o.opTag || 'OP-0000') : mode === 'det' ? (o.detTag || 'TYR-0000') : '', label: 'Tavo personažas' });
      $('.cc-modeT').textContent = 'Vaidmuo: ' + { neutral: 'neutralus', scam: 'apgavikas', det: 'detektyvas' }[mode];
    }
    function set(k, v, noHist) {
      if (cfg[k] === v) return;
      if (!noHist) { hist.push(Object.assign({}, cfg)); if (hist.length > 60) hist.shift(); }
      cfg[k] = v;
      changed();
    }
    function changed(full) {
      paintPrev();
      if (full) paintCats(); else {
        var b = cats.querySelector('[data-k="' + cat + '"]');
        if (b) { var cu = b.querySelector('.cur'); if (cu) cu.textContent = cur(cat).t; var dt = b.querySelector('.dot'); if (dt) dt.style.background = cfg[cat]; }
      }
      Array.prototype.forEach.call(opts.querySelectorAll('[data-v]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === cfg[cat])); });
      if (full) paintOpts();
      else if (!AV.cat(cat).color) {
        // miniatiūros rodo tavo personažą, todėl atnaujinamos, kai keičiasi kitos kategorijos
      }
      $('[data-a=undo]').disabled = !hist.length;
      if (o.onChange) o.onChange(Object.assign({}, cfg));
    }
    Array.prototype.forEach.call(el.querySelectorAll('.cc-modes button'), function (b) {
      b.onclick = function () {
        var m = b.dataset.m; if (m === mode) return;
        mode = m;
        Array.prototype.forEach.call(el.querySelectorAll('.cc-modes button'), function (x) { x.setAttribute('aria-pressed', String(x.dataset.m === mode)); });
        var w = big.querySelector('.avw');
        $('.cc-modeT').textContent = 'Vaidmuo: ' + { neutral: 'neutralus', scam: 'apgavikas', det: 'detektyvas' }[mode];
        K.morph(w, cfg, mode, mode === 'scam' ? (o.opTag || 'OP-0000') : mode === 'det' ? (o.detTag || 'TYR-0000') : '');
      };
    });
    $('[data-a=rand]').onclick = function () { hist.push(Object.assign({}, cfg)); cfg = AV.random(undefined, unl); changed(true); };
    $('[data-a=undo]').onclick = function () { if (!hist.length) return; cfg = hist.pop(); changed(true); };
    $('[data-a=reset]').onclick = function () { if (AV.equal(cfg, initial)) return; hist.push(Object.assign({}, cfg)); cfg = Object.assign({}, initial); changed(true); };
    $('[data-a=save]').onclick = function () { if (o.onSave) o.onSave(Object.assign({}, cfg)); };
    var rb = $('[data-a=ready]');
    if (rb) rb.onclick = function () { var on = rb.getAttribute('aria-pressed') !== 'true'; self.setReady(on); o.onReady(on, Object.assign({}, cfg)); };

    self.setReady = function (on) {
      if (!rb) return;
      rb.setAttribute('aria-pressed', String(!!on));
      rb.innerHTML = ic('check') + (on ? ' Pasiruošta (atšaukti)' : ' Esu pasiruošęs(-usi)');
      var st = $('.cc-rst'); st.innerHTML = on ? '<span class="stamp ok pop">Pasiruošta</span>' : '';
    };
    self.status = function (html) { $('.cc-bar .st').innerHTML = html; };
    self.get = function () { return Object.assign({}, cfg); };
    self.setUnlocked = function (u) { unl = u || {}; paintOpts(); };
    self.refreshThumbs = function () { paintOpts(); };
    // miniatiūros atnaujinamos po trumpos pauzės, kad greiti paspaudimai nestabdytų
    var thumbT = null;
    var origChange = o.onChange;
    o.onChange = function (c) { clearTimeout(thumbT); thumbT = setTimeout(function () { if (!AV.cat(cat).color) { var sc = opts.scrollTop; paintOpts(); opts.scrollTop = sc; } }, 260); if (origChange) origChange(c); };
    paintCats(); paintOpts(); paintPrev();
    // telefone kategorijų juosta prilimpa po peržiūra
    var prevEl = $('.cc-prev');
    function ph() { el.style.setProperty('--prevh', (window.innerWidth < 960 ? prevEl.offsetHeight : 0) + 'px'); }
    ph(); if (window.ResizeObserver) new ResizeObserver(ph).observe(prevEl); else window.addEventListener('resize', ph);
    $('[data-a=undo]').disabled = true;
    if (o.ready) self.setReady(true);
    return self;
  };

  window.Kurejas = K;
})();
