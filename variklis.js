/* =========================================================
   „Apgavystė ar tiesa?“ – žaidimo variklis.
   Tas pats kodas veikia ir naršyklėje (peržiūros režimas), ir Google Apps Script serveryje (Code.gs).
   Jei keisi šį failą, tą patį turinį įklijuok ir į Code.gs apačią.
   ========================================================= */
function apgEngine(store, cfg) {
  var GR = cfg.grace || 4;
  function num(v, d) { return v === undefined || v === null || v === '' || isNaN(Number(v)) ? d : Number(v); }
  // Taškai: detektyvas +100 už teisingą išvadą; apgavikas +200, jei apgavo; tikros žinutės autorius +100, jei patikėjo, −30, jei palaikė apgavyste.
  var PA = num(cfg.pointsSpot, 100), PF = num(cfg.pointsFool, 200), PW = num(cfg.pointsWrite, 0);
  var PR = num(cfg.pointsReal, 100), PX = num(cfg.penaltyReal, 30);

  function J(t) { if (!t) return null; try { return JSON.parse(t); } catch (e) { return null; } }
  function code4() { return String(Math.floor(1000 + Math.random() * 9000)); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clip(v, n) { return String(v == null ? '' : v).replace(/\r/g, '').slice(0, n); }
  function empty(v) { return v === '' || v === null || v === undefined; }
  function checkPin(pin) { if (String(pin) !== String(cfg.pin)) throw new Error('Neteisingas PIN kodas.'); }

  function st() {
    var p = store.getProps();
    if (!p.code || !p.gameId) {
      // Pirmą kartą žaidimą sukuriame su užraktu, kad kelios vienu metu atėjusios užklausos nesukurtų skirtingų kodų.
      p = store.lock(function () {
        var q = store.getProps();
        if (q.code && q.gameId) return q;
        q = { code: code4(), gameId: store.uuid(), round: '', assigned: '', finished: '', played: '[]', pc: '0', av: '0' };
        store.setProps(q);
        return q;
      });
    }
    var r = J(p.round);
    return { code: p.code, gameId: p.gameId, round: r, assigned: !!(r && p.assigned === String(r.n)),
             finished: p.finished === '1', played: J(p.played) || [], pc: Number(p.pc || 0), av: Number(p.av || 0), now: store.now(), grace: GR };
  }

  function phase(s) {
    var r = s.round;
    if (s.finished) return 'end';
    if (!r) return 'lobby';
    if (s.now < r.writeEnd) return 'write';
    if (!s.assigned) return 'wait';
    if (s.now < r.guessEnd) return 'guess';
    return 'review';
  }

  /* ---------- vaidmenys: pusė rašo tikras žinutes, pusė – apgaulingas ----------
     Raundo objekte r.real – tikrų žinučių autorių id. Senuose raunduose (be r.mix) visi rašo apgaulingas. */
  function hashOf(t) { var h = 7; t = String(t); for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 1000003; return h; }
  function roleOf(r, id) {
    if (!r || !r.mix) return 'scam';
    if ((r.real || []).indexOf(id) >= 0) return 'real';
    if ((r.scam || []).indexOf(id) >= 0) return 'scam';
    return hashOf(id + ':' + r.n) % 2 ? 'real' : 'scam'; // prisijungė jau prasidėjus raundui
  }
  function splitRoles(gid, n) {
    var counts = J(store.getProps().rc) || {};
    var ps = shuffle(store.players(gid).slice());
    // pirmiausia tikras žinutes rašo tie, kurie jas rašė rečiau
    ps.sort(function (a, b) { return (counts[a.id] || 0) - (counts[b.id] || 0); });
    // Kai žaidėjų nelyginis skaičius, papildoma vieta tenka pakaitomis tai apgavikams, tai tikriems siuntėjams,
    // todėl vaidmenys keičiasi ir žaidžiant vienam (1 raundas – apgavikas, 2 – tikras siuntėjas ir t. t.).
    var half = n % 2 ? Math.floor(ps.length / 2) : Math.ceil(ps.length / 2), real = [], scam = [];
    ps.forEach(function (p, i) { if (i < half) { real.push(p.id); counts[p.id] = (counts[p.id] || 0) + 1; } else scam.push(p.id); });
    return { real: real, scam: scam, rc: JSON.stringify(counts) };
  }

  function maybeAssign(s) {
    if (!s.round || s.assigned || s.finished || s.now < s.round.writeEnd + GR * 1000) return s;
    store.lock(function () {
      var s2 = st();
      if (s2.assigned || !s2.round) return;
      assign(s2);
      store.setProps({ assigned: String(s2.round.n) });
    });
    return st();
  }

  // Kiekvienas žaidėjas gauna vieną kito žaidėjo apgaulingą ir vieną kito žaidėjo tikrą žinutę.
  // Jei tinkamos klasės draugo žinutės nėra, naudojamas paruoštas situacijos pavyzdys.
  function assign(s) {
    var r = s.round, gid = s.gameId;
    var players = shuffle(store.players(gid).slice());
    var ok = shuffle(store.msgs(gid).filter(function (m) {
      return Number(m.n) === r.n && !m.rejected && String(m.text || '').trim();
    }));
    var pools = { scam: { list: [], j: 0 }, real: { list: [], j: 0 } };
    ok.forEach(function (m) { pools[roleOf(r, m.authorId)].list.push(m); });
    function take(pool, pid) {
      var L = pool.list;
      for (var k = 0; k < L.length; k++) {
        var c = L[(pool.j + k) % L.length];
        if (c.authorId !== pid) { pool.j = pool.j + k + 1; return c; }
      }
      return null;
    }
    var rows = [];
    players.forEach(function (p) {
      var a = take(pools.scam, p.id), l = take(pools.real, p.id);
      rows.push({ gid: gid, n: r.n, sit: r.sit, rid: p.id, receiver: p.name,
        aid: a ? a.authorId : 'sistema', author: a ? a.author : 'Sistema',
        sys: a ? '' : Math.floor(Math.random() * (cfg.sysVariants || 1)),
        legit: l ? '' : Math.floor(Math.random() * (cfg.legitVariants || 2)),
        order: Math.random() < 0.5 ? 0 : 1, pick: '', correct: '', time: '',
        lid: l ? l.authorId : '', lauthor: l ? l.author : '' });
    });
    if (rows.length) store.addGuesses(rows);
  }

  function findMsg(msgs, n, aid) {
    for (var i = 0; i < msgs.length; i++) if (Number(msgs[i].n) === n && msgs[i].authorId === aid) return msgs[i];
    return null;
  }
  function legitOf(g, msgs) {
    if (g.lid) {
      var m = findMsg(msgs, Number(g.n), g.lid);
      if (m && !m.rejected) return { obj: { sender: m.sender, subject: m.subject, text: m.text, link: m.link }, real: m };
    }
    return { obj: { legit: Number(g.legit) || 0 }, real: null };
  }
  function tactics(m) { return String(m && m.tactics || '').split(',').filter(String); }

  function scamOf(g, msgs) {
    if (g.aid === 'sistema') return { obj: { sys: Number(g.sys) || 0 }, real: null };
    var m = findMsg(msgs, Number(g.n), g.aid);
    if (!m || m.rejected) return { obj: { sys: 0 }, real: null };
    return { obj: { sender: m.sender, subject: m.subject, text: m.text, link: m.link }, real: m };
  }

  function scores(gid, players, msgs, gs) {
    var by = {}, list = [];
    players.forEach(function (p) { by[p.id] = { id: p.id, name: p.name, score: 0, correct: 0, answered: 0, got: 0, fooled: 0, written: 0, trusted: 0, doubted: 0 }; list.push(by[p.id]); });
    var rej = {};
    msgs.forEach(function (m) {
      if (m.rejected) { rej[m.n + '|' + m.authorId] = 1; return; }
      if (String(m.text || '').trim() && by[m.authorId]) by[m.authorId].written++;
    });
    gs.forEach(function (g) {
      var r = by[g.rid];
      if (r) { r.got++; if (!empty(g.pick)) { r.answered++; if (g.correct === 'TAIP') r.correct++; } }
      var a = by[g.aid];
      if (a && g.correct === 'NE' && !rej[g.n + '|' + g.aid]) a.fooled++;
      var l = g.lid ? by[g.lid] : null;
      if (l && !empty(g.pick) && !rej[g.n + '|' + g.lid]) { if (g.correct === 'TAIP') l.trusted++; else l.doubted++; }
    });
    list.forEach(function (x) { x.score = x.correct * PA + x.fooled * PF + x.written * PW + x.trusted * PR - x.doubted * PX; });
    list.sort(function (a, b) { return b.score - a.score || b.correct - a.correct || String(a.name).localeCompare(String(b.name)); });
    var rank = 0, prev = null;
    list.forEach(function (x, i) { if (x.score !== prev) { rank = i + 1; prev = x.score; } x.rank = rank; });
    return list;
  }

  function api_getState() {
    var s = maybeAssign(st());
    s.phase = phase(s);
    return s;
  }

  function api_join(code, name) {
    var s = st();
    if (String(code || '').trim() !== s.code) return { error: 'Neteisingas žaidimo kodas.' };
    name = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 30);
    if (!name) return { error: 'Įrašyk savo vardą.' };
    return store.lock(function () {
      var ps = store.players(s.gameId);
      for (var i = 0; i < ps.length; i++) {
        if (String(ps[i].name).toLowerCase() === name.toLowerCase()) return { id: ps[i].id, name: ps[i].name, gameId: s.gameId, back: true };
      }
      var id = store.uuid();
      store.addPlayer({ id: id, name: name, joined: new Date(s.now), gid: s.gameId });
      store.setProps({ pc: String(ps.length + 1) });
      return { id: id, name: name, gameId: s.gameId };
    });
  }

  function player(gid, id) {
    var ps = store.players(gid);
    for (var i = 0; i < ps.length; i++) if (ps[i].id === id) return ps[i];
    return null;
  }

  function api_submit(id, n, m) {
    var s = st(), r = s.round;
    n = Number(n); m = m || {};
    if (s.finished || !r || r.n !== n) return { error: 'Ši situacija jau baigėsi.' };
    if (s.now > r.writeEnd + GR * 1000 - 300) return { error: 'Laikas baigėsi, todėl žinutė nebepriimta.' };
    var p = player(s.gameId, id);
    if (!p) return { error: 'Žaidėjas nerastas. Prisijunk iš naujo.' };
    var tac = (Array.isArray(m.tactics) ? m.tactics : []).map(function (t) { return clip(t, 20).replace(/[^a-z_]/g, ''); }).filter(String).slice(0, 14).join(',');
    if (roleOf(r, id) === 'real') tac = ''; // tikros žinutės manipuliacijos būdų neturi
    store.lock(function () {
      var old = findMsg(store.msgs(s.gameId), n, id);
      store.upsertMsg({ gid: s.gameId, n: n, sit: r.sit, authorId: id, author: p.name,
        sender: clip(m.sender, 60), subject: clip(m.subject, 120), text: clip(m.text, 800), link: clip(m.link, 120),
        tactics: tac, rejected: old ? !!old.rejected : false, time: new Date(s.now) });
    });
    return { ok: true };
  }

  function api_round(id, n) {
    var s = maybeAssign(st()), gid = s.gameId;
    n = Number(n);
    var players = store.players(gid), msgs = store.msgs(gid), gs = store.guesses(gid);
    var cur = s.round && s.round.n === n && !s.finished;
    var over = !cur || s.now >= s.round.guessEnd;
    var out = { n: n, phase: phase(s), over: over, pts: { spot: PA, fool: PF, real: PR, pen: PX, write: PW } };
    if (cur) out.role = roleOf(s.round, id);
    var mine = findMsg(msgs, n, id);
    if (mine) out.mine = { sender: mine.sender, subject: mine.subject, text: mine.text, link: mine.link, tactics: tactics(mine), rejected: !!mine.rejected };
    var g = null;
    for (var i = 0; i < gs.length; i++) if (Number(gs[i].n) === n && gs[i].rid === id) { g = gs[i]; break; }
    if (g) {
      var sc = scamOf(g, msgs), lg = legitOf(g, msgs);
      out.sit = Number(g.sit);
      out.pair = Number(g.order) === 0 ? [sc.obj, lg.obj] : [lg.obj, sc.obj];
      if (!empty(g.pick) || over) {
        out.result = { pick: empty(g.pick) ? null : Number(g.pick), scamPos: Number(g.order) === 0 ? 0 : 1,
          correct: g.correct === 'TAIP', author: sc.real ? sc.real.author : null, tactics: sc.real ? tactics(sc.real) : null,
          sysTactics: sc.real ? null : true, rauthor: lg.real ? lg.real.author : null };
      }
    }
    if (over) {
      out.mineRes = gs.filter(function (x) { return Number(x.n) === n && (x.aid === id || x.lid === id); })
        .map(function (x) { return { receiver: x.receiver, answered: !empty(x.pick), kind: x.aid === id ? 'scam' : 'real',
          fooled: x.aid === id && x.correct === 'NE', trusted: x.lid === id && x.correct === 'TAIP', doubted: x.lid === id && x.correct === 'NE' }; });
      if (mine) out.mine.kind = out.mineRes.length ? out.mineRes[0].kind : (cur ? roleOf(s.round, id) : null);
    }
    var list = scores(gid, players, msgs, gs);
    out.top = list.slice(0, 10).map(function (x) { return { name: x.name, score: x.score, rank: x.rank }; });
    out.me = list.filter(function (x) { return x.id === id; })[0] || null;
    out.count = list.length;
    return out;
  }

  function api_guess(id, n, pick) {
    var s = maybeAssign(st()), r = s.round;
    n = Number(n);
    if (!r || r.n !== n || s.finished) return { error: 'Ši situacija jau baigėsi.' };
    if (!s.assigned) return { error: 'Žinutės dar keliauja. Pabandyk po kelių sekundžių.' };
    if (s.now > r.guessEnd + 5000) return { error: 'Laikas atsakyti baigėsi.' };
    var res = store.lock(function () {
      var gs = store.guesses(s.gameId), g = null;
      for (var i = 0; i < gs.length; i++) if (Number(gs[i].n) === n && gs[i].rid === id) { g = gs[i]; break; }
      if (!g) return { error: 'Šioje situacijoje tau žinučių nebuvo.' };
      if (empty(g.pick)) {
        g.pick = Number(pick) === 1 ? 1 : 0;
        g.correct = g.pick === (Number(g.order) === 0 ? 0 : 1) ? 'TAIP' : 'NE';
        g.time = new Date(s.now);
        store.setGuess(g);
      }
      return null;
    });
    return res || api_round(id, n);
  }


  /* ---------- personažai ir laukiamasis ----------
     Personažas – mažas JSON objektas su elementų identifikatoriais ir spalvomis (žr. avatarai.js).
     Serveris jo nepiešia, tik patikrina, kad tai paprastas objektas, ir saugo lape „Personažai“. */
  function cleanAvatar(raw) {
    var o = raw;
    if (typeof o === 'string') { if (o.length > 1200) return null; try { o = JSON.parse(o); } catch (e) { return null; } }
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    var out = {}, k = 0;
    for (var key in o) {
      if (!o.hasOwnProperty(key) || k > 30) continue;
      if (!/^[a-zA-Z]{1,8}$/.test(key)) continue;
      var v = o[key];
      if (typeof v === 'number' && isFinite(v)) v = Math.round(v);
      else if (typeof v === 'string' && /^(#[0-9A-Fa-f]{6}|[a-z0-9]{1,12})$/.test(v)) v = v;
      else continue;
      out[key] = v; k++;
    }
    return JSON.stringify(out);
  }
  function avatarsOf(gid) { return store.avatars ? store.avatars(gid) : []; }
  function bump() { var p = store.getProps(); store.setProps({ av: String(Number(p.av || 0) + 1) }); }
  function rosterOf(gid) {
    var ps = store.players(gid), av = avatarsOf(gid), by = {}, seen = store.seen ? store.seen(gid) : {};
    av.forEach(function (a) { by[a.id] = a; });
    return ps.map(function (p) {
      var a = by[p.id];
      return { id: p.id, name: p.name, av: a && a.avatar ? String(a.avatar) : '', ready: !!(a && (a.ready === true || a.ready === 'TAIP')), seen: seen[p.id] || 0 };
    });
  }
  // Laukiamojo būsena. Jei ver nepasikeitė, žaidėjų sąrašo nesiunčiame (taupome srautą, kai prisijungę 30+ mokinių).
  function api_lobby(id, ver) {
    var s = maybeAssign(st());
    s.phase = phase(s);
    if (id && store.touch) store.touch(s.gameId, id);
    var key = s.av + ':' + s.pc;
    var out = { state: s, ver: key };
    if (String(ver || '') !== key) {
      out.players = store.cached ? store.cached('ros:' + s.gameId + ':' + key, function () { return rosterOf(s.gameId); }) : rosterOf(s.gameId);
    }
    return out;
  }
  function api_saveAvatar(id, raw, ready) {
    var s = st();
    var p = player(s.gameId, id);
    if (!p) return { error: 'Žaidėjas nerastas. Prisijunk iš naujo.' };
    var js = raw === null || raw === undefined ? null : cleanAvatar(raw);
    if (raw !== null && raw !== undefined && !js) return { error: 'Netinkamas personažo formatas.' };
    store.lock(function () {
      var cur = null, all = avatarsOf(s.gameId);
      for (var i = 0; i < all.length; i++) if (all[i].id === id) { cur = all[i]; break; }
      var row = cur || { gid: s.gameId, id: id, name: p.name, avatar: '', ready: false };
      if (js) row.avatar = js;
      if (ready === true || ready === false) row.ready = ready;
      row.name = p.name; row.time = new Date(store.now());
      store.setAvatar(row);
      bump();
    });
    return { ok: true };
  }

  /* ---------- mokytojas ---------- */
  function api_teacher(pin) {
    checkPin(pin);
    var s = maybeAssign(st()), gid = s.gameId;
    s.phase = phase(s);
    var players = store.players(gid), msgs = store.msgs(gid), gs = store.guesses(gid);
    var list = scores(gid, players, msgs, gs);
    var out = { state: s, players: list, short: cfg.short || '', roster: store.avatars ? rosterOf(gid) : null, pts: { spot: PA, fool: PF, real: PR, pen: PX, write: PW } };
    if (s.round) {
      var n = s.round.n;
      var rg = gs.filter(function (g) { return Number(g.n) === n; });
      out.cur = {
        subs: msgs.filter(function (m) { return Number(m.n) === n; }).map(function (m) {
          return { aid: m.authorId, author: m.author, sender: m.sender, subject: m.subject, text: m.text, link: m.link, tactics: tactics(m), rejected: !!m.rejected,
            kind: roleOf(s.round, m.authorId),
            fooled: rg.filter(function (g) { return g.aid === m.authorId && g.correct === 'NE'; }).map(function (g) { return g.receiver; }),
            spotted: rg.filter(function (g) { return g.aid === m.authorId && g.correct === 'TAIP'; }).map(function (g) { return g.receiver; }),
            trusted: rg.filter(function (g) { return g.lid === m.authorId && g.correct === 'TAIP'; }).map(function (g) { return g.receiver; }),
            doubted: rg.filter(function (g) { return g.lid === m.authorId && g.correct === 'NE'; }).map(function (g) { return g.receiver; }) };
        }),
        roles: players.map(function (p) { return { id: p.id, name: p.name, role: roleOf(s.round, p.id) }; }),
        assigned: rg.length,
        answered: rg.filter(function (g) { return !empty(g.pick); }).length,
        correct: rg.filter(function (g) { return g.correct === 'TAIP'; }).length,
        waiting: rg.filter(function (g) { return empty(g.pick); }).map(function (g) { return g.receiver; })
      };
    }
    var hist = {};
    gs.forEach(function (g) {
      var h = hist[g.n] || (hist[g.n] = { n: Number(g.n), sit: Number(g.sit), total: 0, answered: 0, correct: 0 });
      h.total++; if (!empty(g.pick)) h.answered++; if (g.correct === 'TAIP') h.correct++;
    });
    out.hist = Object.keys(hist).map(function (k) { return hist[k]; }).sort(function (a, b) { return a.n - b.n; });
    return out;
  }

  function api_startRound(pin, sit, wsec, gsec) {
    checkPin(pin);
    store.lock(function () {
      var s = st(), now = store.now();
      var ws = Math.max(30, Math.min(900, Number(wsec) || cfg.writeSec || 180));
      var gsS = Math.max(20, Math.min(600, Number(gsec) || cfg.guessSec || 60));
      var n = (s.round ? s.round.n : 0) + 1;
      sit = Math.max(0, Math.min((cfg.sitCount || 10) - 1, Number(sit) || 0));
      var roles = splitRoles(s.gameId, n);
      var r = { n: n, sit: sit, start: now, writeSec: ws, guessSec: gsS, writeEnd: now + ws * 1000, guessEnd: now + (ws + GR + gsS) * 1000,
                mix: 1, real: roles.real, scam: roles.scam };
      var played = s.played.slice(); played.push(sit);
      store.setProps({ round: JSON.stringify(r), assigned: '', finished: '', played: JSON.stringify(played), rc: roles.rc });
    });
    return api_teacher(pin);
  }

  function api_endWriting(pin) {
    checkPin(pin);
    store.lock(function () {
      var s = st(), r = s.round, now = store.now();
      // 5 s atsarga, kad mokinių naršyklės spėtų išsiųsti paskutinius pakeitimus
      if (!r || s.finished || now + 5000 >= r.writeEnd) return;
      r.writeEnd = now + 5000; r.guessEnd = r.writeEnd + (GR + r.guessSec) * 1000;
      store.setProps({ round: JSON.stringify(r) });
    });
    return api_teacher(pin);
  }

  function api_endGuessing(pin) {
    checkPin(pin);
    store.lock(function () {
      var s = st(), r = s.round, now = store.now();
      if (!r || !s.assigned || now >= r.guessEnd) return;
      r.guessEnd = now;
      store.setProps({ round: JSON.stringify(r) });
    });
    return api_teacher(pin);
  }

  function api_reject(pin, n, aid, flag) {
    checkPin(pin);
    store.lock(function () {
      var s = st(), m = findMsg(store.msgs(s.gameId), Number(n), aid);
      if (m) { m.rejected = !!flag; store.upsertMsg(m); }
    });
    return api_teacher(pin);
  }

  function api_finish(pin) {
    checkPin(pin);
    store.lock(function () {
      var s = st(), r = s.round, now = store.now(), p = { finished: '1' };
      if (r && now < r.guessEnd) { r.guessEnd = now; if (now < r.writeEnd) r.writeEnd = now; p.round = JSON.stringify(r); }
      store.setProps(p);
    });
    return api_teacher(pin);
  }

  function api_newGame(pin) {
    checkPin(pin);
    store.lock(function () {
      store.setProps({ code: code4(), gameId: store.uuid(), round: '', assigned: '', finished: '', played: '[]', pc: '0', av: '0', rc: '{}' });
    });
    return api_teacher(pin);
  }

  return { getState: api_getState, join: api_join, submit: api_submit, round: api_round, guess: api_guess,
    teacher: api_teacher, startRound: api_startRound, endWriting: api_endWriting, endGuessing: api_endGuessing,
    reject: api_reject, finish: api_finish, newGame: api_newGame, lobby: api_lobby, saveAvatar: api_saveAvatar };
}
if (typeof module !== 'undefined') module.exports = apgEngine;
