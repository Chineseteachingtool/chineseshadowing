(function () {
  'use strict';
  var $ = ZS.$, $$ = ZS.$$, T = ZS.T, esc = ZS.esc;
  ZS.renderChrome('lesson');

  var params = new URLSearchParams(location.search);
  var LID = params.get('id');
  var L = null, S = [], A = [];            // lesson, sentences, analyzed words per sentence
  var idx = 0;
  var cfg = Object.assign({ speed: 1, repeat: 1, wait: 1.5, after: 'next', loopAll: 0, mode: 'each', layout: 'std', py: true, tr: ZS.lang === 'th' ? 'th' : 'en' }, ZS.get('cfg', {}));
  function saveCfg() { ZS.set('cfg', cfg); }
  var loopA = null, loopB = null, onlyStars = params.get('stars') === '1';
  var phase = 'idle', repN = 0, playing = false, turnTimer = null, sessionDone = {};
  var engine = null;

  /* ---------------- engines ---------------- */
  function sentEnd(i) {
    var s = S[i]; if (s.e != null) return s.e;
    if (S[i + 1] && S[i + 1].t != null) return S[i + 1].t;
    return (s.t || 0) + 4;
  }

  function YTEngine(videoId) {
    var self = this, player = null, ready = false, poll = null, target = null, onDone = null, startedAt = 0;
    this.ready = new Promise(function (res) {
      ZS.loadYT().then(function (YT) {
        var host = document.createElement('div'); host.id = 'ytHost'; $('#player').appendChild(host);
        player = new YT.Player('ytHost', {
          videoId: videoId,
          playerVars: { controls: 1, disablekb: 1, fs: 0, rel: 0, playsinline: 1, modestbranding: 1, cc_load_policy: 0, iv_load_policy: 3, start: Math.floor(L.start || (S[0] && S[0].t) || 0) },
          events: { onReady: function () { ready = true; res(); } }
        });
      });
    });
    this.play = function (i, cb) {
      var s = S[i]; target = sentEnd(i); onDone = cb;
      player.setPlaybackRate(cfg.speed);
      player.seekTo(Math.max(0, (s.t || 0) - 0.05), true);
      player.playVideo(); startedAt = Date.now();
      clearInterval(poll);
      poll = setInterval(function () {
        var t = player.getCurrentTime();
        if (t >= target - 0.04) { clearInterval(poll); player.pauseVideo(); var f = onDone; onDone = null; if (f) f((Date.now() - startedAt) / 1000); }
      }, 40);
    };
    this.stop = function () { clearInterval(poll); onDone = null; if (ready) player.pauseVideo(); };
    this.duration = function (i) { return Math.max(0.6, sentEnd(i) - (S[i].t || 0)); };
    this.time = function () { return ready ? player.getCurrentTime() : 0; };
    this.isUserPlaying = function () { return ready && !onDone && player.getPlayerState && player.getPlayerState() === 1; };
  }

  function TTSEngine() {
    var lastDur = {}, onDone = null;
    this.ready = Promise.resolve();
    this.play = function (i, cb) {
      onDone = cb; var t0 = Date.now();
      ZS.speak(S[i].zh, 0.9 * cfg.speed, function () {
        var d = (Date.now() - t0) / 1000; lastDur[i] = d * cfg.speed;
        var f = onDone; onDone = null; if (f) f(d);
      });
    };
    this.stop = function () { onDone = null; ZS.stopSpeak(); };
    this.duration = function (i) { var est = Math.max(1.2, Array.from(S[i].zh).length * 0.28); return Math.max(lastDur[i] || 0, est * 0.7); };
    this.time = function () { return 0; };
    this.isUserPlaying = function () { return false; };
  }

  /* ---------------- render ---------------- */
  function trOf(s) {
    if (cfg.tr === 'off') return '';
    return s[cfg.tr] || s.en || s.th || '';
  }
  function allowed() {
    var list = S.map(function (_, i) { return i; });
    if (loopA != null && loopB != null) list = list.filter(function (i) { return i >= loopA && i <= loopB; });
    if (onlyStars) { var st = list.filter(function (i) { return ZS.isStar(LID, i); }); if (st.length) list = st; }
    return list;
  }
  function renderLine() {
    var s = S[idx]; if (!s) return;
    $('#line').innerHTML = A[idx].map(function (w, k) {
      if (w.space) return '<span style="width:8px"></span>';
      var cls = 'w' + (w.han ? ' han' : ' punct') + (w.han && ZS.hasWord(w.w) ? ' saved' : '');
      return '<button class="' + cls + '" data-k="' + k + '"' + (w.han ? '' : ' tabindex="-1"') + '><span class="p">' + esc(w.py) + '</span><span class="h">' + esc(w.w) + '</span></button>';
    }).join('');
    $('#cur').classList.toggle('nopy', !cfg.py);
    $('#tr').textContent = trOf(s);
    $('#pos').textContent = T('sentence_n', { a: idx + 1, b: S.length });
    $('#bStar').textContent = ZS.isStar(LID, idx) ? '★' : '☆';
    $$('.it').forEach(function (el) { el.classList.toggle('cur-it', +el.dataset.i === idx); });
    var cur = $('.it[data-i="' + idx + '"]');
    if (cur) { var list = $('#list'); var top = cur.offsetTop - list.offsetTop; if (top < list.scrollTop || top > list.scrollTop + list.clientHeight - 60) list.scrollTop = top - 80; }
    $('#bMine').disabled = !recs[idx]; $('#bCmp').disabled = !recs[idx];
    if (!$('#scrPanel').classList.contains('hidden')) buildScramble();
  }
  function renderList() {
    var prog = ZS.get('prog_' + LID, []);
    var st = 0;
    var filt = $('#listSeg .on') && $('#listSeg .on').dataset.v === 'star';
    $('#list').innerHTML = S.map(function (s, i) {
      var star = ZS.isStar(LID, i); if (star) st++;
      if (filt && !star) return '';
      var inloop = loopA != null && loopB != null && i >= loopA && i <= loopB;
      return '<div class="it' + (prog.indexOf(i) >= 0 ? ' done' : '') + (i === idx ? ' cur-it' : '') + (inloop ? ' inloop' : '') + '" data-i="' + i + '">' +
        '<span class="no">' + String(i + 1).padStart(2, '0') + '</span><span class="zh">' + esc(s.zh) + '</span>' +
        '<button class="st' + (star ? ' on' : '') + '" data-star="' + i + '">' + (star ? '★' : '☆') + '</button>' +
        '<span class="tr2">' + (s.t != null && L.youtubeId ? '<span class="tm">' + ZS.fmtTime(s.t) + '</span>　' : '') + esc(trOf(s)) + '</span></div>';
    }).join('') || '<div class="empty">' + esc(T('stars_none')) + '</div>';
    $('#cntAll').textContent = S.length; $('#cntStar').textContent = S.filter(function (_, i) { return ZS.isStar(LID, i); }).length;
    $('#prog').textContent = T('practiced', { a: prog.length, b: S.length });
  }
  function setPhase(p, txt) { phase = p; $('#phase').textContent = txt || ''; }

  /* ---------------- playback logic ---------------- */
  function stopAll() {
    playing = false; clearInterval(turnTimer); turnTimer = null;
    if (engine) engine.stop();
    $('#turnbox').classList.remove('on');
    $('#bPlay').textContent = '▶';
    setPhase('idle', T('press_play'));
    $('#rep').textContent = '';
  }
  function playCurrent() {
    playing = true; $('#bPlay').textContent = '⏸'; $('#donePanel').classList.add('hidden');
    clearInterval(turnTimer); $('#turnbox').classList.remove('on');
    var total = cfg.repeat || Infinity;
    $('#rep').textContent = T('listen_n', { a: repN + 1, b: total === Infinity ? '∞' : total });
    setPhase('listen', '🎧');
    var my = idx;
    engine.play(idx, function (elapsed) {
      if (!playing || my !== idx) return;
      if (cfg.mode === 'cont' || !cfg.wait) { afterTurn(); return; }
      startTurn(engine.duration(idx) / cfg.speed * cfg.wait + 0.8);
    });
  }
  function startTurn(sec) {
    setPhase('turn', '🗣 ' + T('your_turn'));
    $('#turnbox').classList.add('on');
    var left = sec;
    var upd = function () { $('#turnTxt').textContent = T('speak_sec', { s: Math.max(0, left).toFixed(1) }); $('#turnBar').style.width = Math.max(0, left / sec * 100) + '%'; };
    upd();
    clearInterval(turnTimer);
    turnTimer = setInterval(function () { left -= 0.1; upd(); if (left <= 0) { clearInterval(turnTimer); afterTurn(); } }, 100);
  }
  function afterTurn() {
    clearInterval(turnTimer); $('#turnbox').classList.remove('on');
    markDone(idx);
    repN++;
    var total = cfg.repeat || Infinity;
    if (repN < total) { playCurrent(); return; }
    repN = 0;
    if (cfg.after === 'stop') { stopAll(); return; }
    var nx = nextIndex(1);
    if (nx == null) { stopAll(); $('#donePanel').classList.remove('hidden'); ZS.toast(T('lesson_done')); return; }
    go(nx, true);
  }
  function nextIndex(dir) {
    var list = allowed(), p = list.indexOf(idx);
    if (p < 0) { // jump to nearest allowed
      var c = list.filter(function (i) { return dir > 0 ? i > idx : i < idx; });
      return c.length ? (dir > 0 ? c[0] : c[c.length - 1]) : (list[0] != null ? list[0] : null);
    }
    var n = p + dir;
    if (n >= list.length) return (cfg.loopAll || (loopA != null && loopB != null)) ? list[0] : null;
    if (n < 0) return list[list.length - 1];
    return list[n];
  }
  function go(i, autoplay) {
    if (i == null || !S[i]) return;
    var keep = playing && autoplay !== false;
    if (engine) engine.stop(); clearInterval(turnTimer); $('#turnbox').classList.remove('on');
    idx = i; repN = 0; renderLine();
    if (keep || autoplay === true) playCurrent(); else { playing = false; $('#bPlay').textContent = '▶'; setPhase('idle', T('press_play')); $('#rep').textContent = ''; }
  }
  function markDone(i) {
    var prog = ZS.get('prog_' + LID, []);
    if (prog.indexOf(i) < 0) { prog.push(i); ZS.set('prog_' + LID, prog); var el = $('.it[data-i="' + i + '"]'); if (el) el.classList.add('done'); }
    if (!sessionDone[i]) {
      sessionDone[i] = 1; ZS.bumpDaily();
      if (Object.keys(sessionDone).length === 1) { var pl = ZS.get('plays', {}); pl[LID] = (pl[LID] || 0) + 1; ZS.set('plays', pl); }
    }
    $('#prog').textContent = T('practiced', { a: prog.length, b: S.length });
  }

  /* ---------------- controls ---------------- */
  $('#bPlay').onclick = function () { if (playing) stopAll(); else { repN = 0; playCurrent(); } };
  $('#bReplay').onclick = function () { if (engine) engine.stop(); repN = 0; playCurrent(); };
  $('#bPrev').onclick = function () { go(nextIndex(-1), playing ? true : false); };
  $('#bNext').onclick = function () { go(nextIndex(1), playing ? true : false); };
  $('#doneBtn').onclick = function () { if (phase === 'turn') afterTurn(); };
  $('#bFs').onclick = toggleFs;
  function toggleFs() {
    var el = $('#mainCol');
    if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen();
  }
  $('#againBtn').onclick = function () { $('#donePanel').classList.add('hidden'); go(allowed()[0], true); };
  $('#bStar').onclick = function () { toggleStar(idx); };
  function toggleStar(i) {
    ZS.toggleStar({ lid: LID, i: i, zh: S[i].zh, tr: trOf(S[i]), title: L.title });
    renderList(); renderLine();
  }
  $('#list').onclick = function (e) {
    var st = e.target.closest('[data-star]'); if (st) { e.stopPropagation(); toggleStar(+st.dataset.star); return; }
    var it = e.target.closest('.it'); if (it) go(+it.dataset.i, true);
  };
  segInit('#listSeg', 'all', function () { renderList(); });
  segInit('#modeSeg', cfg.mode, function (v) { cfg.mode = v; saveCfg(); });
  segInit('#trSeg', cfg.tr, function (v) { cfg.tr = v; saveCfg(); renderLine(); renderList(); });
  segInit('#spdSeg', String(cfg.speed), function (v) { cfg.speed = +v; saveCfg(); });
  segInit('#repSeg', String(cfg.repeat), function (v) { cfg.repeat = +v; saveCfg(); });
  segInit('#waitSeg', String(cfg.wait), function (v) { cfg.wait = +v; saveCfg(); });
  segInit('#afterSeg', cfg.after, function (v) { cfg.after = v; saveCfg(); });
  segInit('#loopSeg', String(cfg.loopAll), function (v) { cfg.loopAll = +v; saveCfg(); });
  segInit('#layoutSeg', cfg.layout, function (v) { cfg.layout = v; saveCfg(); applyLayout(); });
  function applyLayout() { $('#stage').className = 'stage l-' + cfg.layout; }
  function segInit(sel, val, cb) {
    var root = $(sel);
    $$('button', root).forEach(function (b) { b.classList.toggle('on', (b.dataset.v || b.dataset.m || b.dataset.t || b.dataset.l) === String(val)); });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      $$('button', root).forEach(function (x) { x.classList.toggle('on', x === b); });
      cb(b.dataset.v || b.dataset.m || b.dataset.t || b.dataset.l);
    });
  }
  $('#pyChk').checked = cfg.py;
  $('#pyChk').onchange = function () { cfg.py = this.checked; saveCfg(); renderLine(); };
  $('#bSet').onclick = function () { $('#setPanel').classList.toggle('hidden'); };
  $('#bA').onclick = function () { loopA = idx; if (loopB != null && loopB < loopA) loopB = null; abUpd(); };
  $('#bB').onclick = function () { loopB = idx; if (loopA == null || loopA > loopB) loopA = Math.min(idx, loopA == null ? 0 : loopA); abUpd(); };
  $('#bAB').onclick = function () { loopA = loopB = null; abUpd(); };
  function abUpd() { $('#abTxt').textContent = loopA != null ? (loopA + 1) + ' → ' + (loopB != null ? loopB + 1 : '?') : ''; renderList(); }

  document.addEventListener('keydown', function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.code === 'Space') { e.preventDefault(); if (phase === 'turn') afterTurn(); else $('#bPlay').click(); }
    else if (e.key === 'r' || e.key === 'R') $('#bReplay').click();
    else if (e.key === 'ArrowRight') { e.preventDefault(); $('#bNext').click(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); $('#bPrev').click(); }
    else if (e.key === 'f' || e.key === 'F') toggleFs();
    else if (e.key === 'Escape') closePop();
  });

  /* ---------------- voice select (TTS) ---------------- */
  function fillVoices() {
    var vs = ZS.zhVoices(), sel = $('#voiceSel'), pref = ZS.get('voice', '');
    if (!vs.length) { $('#voiceRow').classList.add('hidden'); return; }
    $('#voiceRow').classList.remove('hidden');
    sel.innerHTML = vs.map(function (v) { return '<option value="' + esc(v.name) + '"' + (v.name === pref ? ' selected' : '') + '>' + esc(v.name + ' (' + v.lang + ')') + '</option>'; }).join('');
  }
  if (window.speechSynthesis) { fillVoices(); speechSynthesis.addEventListener('voiceschanged', fillVoices); }
  $('#voiceSel').onchange = function () { ZS.setVoice(this.value); };

  /* ---------------- recording ---------------- */
  var recs = {}, mediaRec = null, chunks = [];
  $('#bRec').onclick = function () {
    if (mediaRec && mediaRec.state === 'recording') { mediaRec.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { ZS.toast(T('mic_err')); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      chunks = []; var my = idx;
      mediaRec = new MediaRecorder(stream);
      mediaRec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
      mediaRec.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        if (recs[my]) URL.revokeObjectURL(recs[my]);
        recs[my] = URL.createObjectURL(new Blob(chunks, { type: mediaRec.mimeType || 'audio/webm' }));
        $('#bRec').textContent = T('rec'); $('#bRec').classList.remove('pri');
        if (my === idx) { $('#bMine').disabled = false; $('#bCmp').disabled = false; }
      };
      mediaRec.start();
      $('#bRec').textContent = T('rec_stop'); $('#bRec').classList.add('pri');
    }).catch(function () { ZS.toast(T('mic_err')); });
  };
  function playRec(i, cb) { var a = new Audio(recs[i]); a.onended = function () { if (cb) cb(); }; a.play(); }
  $('#bMine').onclick = function () { if (recs[idx]) playRec(idx); };
  $('#bCmp').onclick = function () {
    if (!recs[idx]) return;
    stopAll();
    var my = idx;
    engine.play(idx, function () { if (my === idx) setTimeout(function () { playRec(my); }, 300); });
  };

  /* ---------------- word popup ---------------- */
  var pop = null;
  function closePop() { if (pop) { pop.remove(); pop = null; } $$('.w.sel').forEach(function (x) { x.classList.remove('sel'); }); }
  $('#line').addEventListener('click', function (e) {
    var b = e.target.closest('.w.han'); if (!b) return;
    e.stopPropagation();
    closePop(); b.classList.add('sel');
    var w = A[idx][+b.dataset.k];
    openPop(w, b.getBoundingClientRect());
  });
  document.addEventListener('click', function (e) { if (pop && !e.target.closest('.pop')) closePop(); });
  function openPop(w, rect) {
    pop = document.createElement('div'); pop.className = 'pop';
    var gl = (L.glossary || {})[w.w];
    var glTxt = gl ? (typeof gl === 'string' ? gl : (gl[cfg.tr === 'th' ? 'th' : 'en'] || gl.en || gl.th || '')) : '';
    pop.innerHTML = '<button class="x" aria-label="close">×</button><div class="hw">' + esc(w.w) + '</div><div class="py">' + esc(w.py) + '</div>' +
      (glTxt ? '<div class="gl">' + esc(glTxt) + '</div>' : '') + '<div class="df" id="popDf">' + esc(T('loading')) + '</div>' +
      '<div class="acts"><button class="btn sm" id="popSay">' + esc(T('listen')) + '</button><button class="btn sm pri" id="popAdd"></button>' +
      '<a class="btn sm" target="_blank" rel="noopener" href="https://www.moedict.tw/' + encodeURIComponent(w.w) + '">' + esc(T('moedict')) + ' ↗</a></div>';
    document.body.appendChild(pop);
    var x = Math.min(window.innerWidth - pop.offsetWidth - 10, Math.max(10, rect.left + rect.width / 2 - pop.offsetWidth / 2));
    var y = rect.bottom + 8; if (y + pop.offsetHeight > window.innerHeight - 10) y = Math.max(10, rect.top - pop.offsetHeight - 8);
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
    var defs = [];
    var setAdd = function () { var has = ZS.hasWord(w.w); $('#popAdd').textContent = has ? T('added_word') : T('add_word'); $('#popAdd').classList.toggle('pri', !has); };
    setAdd();
    pop.querySelector('.x').onclick = closePop;
    $('#popSay').onclick = function () { ZS.speak(w.w, 0.8); };
    $('#popAdd').onclick = function () {
      if (ZS.hasWord(w.w)) ZS.removeWord(w.w);
      else ZS.addWord({ w: w.w, py: w.py, def: glTxt || (defs[0] ? defs[0].def : ''), ex: S[idx].zh, exTr: trOf(S[idx]), lid: LID, i: idx });
      setAdd(); renderLine();
    };
    ZS.lookup(w.w).then(function (r) {
      var df = $('#popDf'); if (!df) return;
      if (r) { defs = r; df.innerHTML = r.map(function (d) { return '<div><b>' + esc(d.py) + '</b>' + esc(d.def) + '</div>'; }).join(''); return; }
      var cs = Array.from(w.w).filter(ZS.isHan);
      Promise.all(cs.map(ZS.lookup)).then(function (rs) {
        var df2 = $('#popDf'); if (!df2) return;
        var html = rs.map(function (r2, k) { return r2 ? '<div><b>' + esc(cs[k]) + ' ' + esc(r2[0].py) + '</b>' + esc(r2[0].def) + '</div>' : ''; }).join('');
        if (rs[0]) defs = [{ def: rs.map(function (r2) { return r2 ? r2[0].def.split(';')[0] : ''; }).join(' + ') }];
        df2.innerHTML = html ? '<div class="muted">' + esc(T('no_def')) + '</div>' + html : (glTxt ? '' : '—');
      });
    });
  }

  /* ---------------- scramble ---------------- */
  var scr = { pool: [], ans: [], words: [] };
  $('#bScr').onclick = function () { $('#scrPanel').classList.toggle('hidden'); if (!$('#scrPanel').classList.contains('hidden')) buildScramble(); };
  function buildScramble() {
    scr.words = A[idx].filter(function (w) { return w.han; }).map(function (w) { return w.w; });
    scr.pool = scr.words.map(function (w, k) { return { w: w, k: k }; });
    for (var i = scr.pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = scr.pool[i]; scr.pool[i] = scr.pool[j]; scr.pool[j] = t; }
    if (scr.pool.length > 1 && scr.pool.every(function (p, k) { return p.k === k; })) scr.pool.reverse();
    scr.ans = []; drawScr(); $('#scrMsg').textContent = '';
  }
  function drawScr() {
    $('#scrAns').innerHTML = scr.ans.map(function (p, k) { return '<button data-a="' + k + '">' + esc(p.w) + '</button>'; }).join('');
    $('#scrPool').innerHTML = scr.pool.map(function (p, k) { return '<button data-p="' + k + '">' + esc(p.w) + '</button>'; }).join('');
    if (!scr.pool.length && scr.ans.length) {
      var ok = scr.ans.map(function (p) { return p.w; }).join('') === scr.words.join('');
      $('#scrMsg').textContent = ok ? T('scramble_ok') : T('scramble_try');
      $('#scrMsg').className = 'scr-msg ' + (ok ? 'ok' : 'err');
    } else $('#scrMsg').textContent = '';
  }
  $('#scrPool').onclick = function (e) { var b = e.target.closest('[data-p]'); if (!b) return; scr.ans.push(scr.pool.splice(+b.dataset.p, 1)[0]); drawScr(); };
  $('#scrAns').onclick = function (e) { var b = e.target.closest('[data-a]'); if (!b) return; scr.pool.push(scr.ans.splice(+b.dataset.a, 1)[0]); drawScr(); };
  $('#scrReset').onclick = buildScramble;
  $('#scrShow').onclick = function () { scr.ans = scr.words.map(function (w, k) { return { w: w, k: k }; }); scr.pool = []; drawScr(); };
  $('#scrNext').onclick = function () { go(nextIndex(1), false); };

  /* ---------------- export / share / tour ---------------- */
  $('#exportBtn').onclick = function () {
    var lines = ['# ' + L.title, ''];
    S.forEach(function (s, i) {
      lines.push((i + 1) + '. ' + s.zh); lines.push('   ' + ZS.pinyinOf(s.zh));
      if (s.en) lines.push('   ' + s.en); if (s.th) lines.push('   ' + s.th); lines.push('');
    });
    var ws = ZS.words().filter(function (w) { return w.lid === LID; });
    if (ws.length) { lines.push('## ' + T('words')); ws.forEach(function (w) { lines.push(w.w + '\t' + w.py + '\t' + (w.def || '')); }); }
    ZS.download((L.title || 'lesson') + '.txt', lines.join('\n'));
  };
  $('#shareBtn').onclick = function () {
    var url = location.href;
    if (navigator.share) navigator.share({ title: L.title, url: url }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { ZS.toast(T('copied')); });
  };
  var tourStep = 0;
  function tour() {
    var steps = [['tour1t', 'tour1'], ['tour2t', 'tour2'], ['tour3t', 'tour3']];
    var el = document.createElement('div'); el.className = 'tour';
    var draw = function () {
      var s = steps[tourStep];
      el.innerHTML = '<div class="box"><div class="muted">' + (tourStep + 1) + ' / ' + steps.length + '</div><h3>' + esc(T(s[0])) + '</h3><div>' + esc(T(s[1])) + '</div>' +
        '<div class="acts"><button class="btn sm" data-x>' + esc(T('skip')) + '</button><button class="btn sm pri" data-n>' + esc(T(tourStep === steps.length - 1 ? 'finish' : 'next_step')) + '</button></div></div>';
    };
    draw(); document.body.appendChild(el);
    el.onclick = function (e) {
      if (e.target.closest('[data-n]')) { tourStep++; if (tourStep >= steps.length) { el.remove(); ZS.set('tour_ok', 1); } else draw(); }
      else if (e.target.closest('[data-x]') || e.target === el) { el.remove(); ZS.set('tour_ok', 1); }
    };
  }
  $('#helpBtn').onclick = function () { tourStep = 0; tour(); };

  /* ---------------- sync highlight when the user drives the YouTube player ---------------- */
  setInterval(function () {
    if (!engine || !engine.isUserPlaying() || playing) return;
    var t = engine.time(), k = -1;
    for (var i = 0; i < S.length; i++) if (S[i].t != null && S[i].t <= t + 0.05) k = i;
    if (k >= 0 && k !== idx) { idx = k; renderLine(); }
  }, 250);

  /* ---------------- boot ---------------- */
  Promise.all([ZS.loadLessons(), ZS.ready]).then(function (r) {
    var d = r[0];
    L = d.all.filter(function (l) { return l.id === LID; })[0];
    if (!L) { $('#nf').classList.remove('hidden'); $('#stage').classList.add('hidden'); return; }
    S = (L.sentences || []).filter(function (s) { return s && s.zh; });
    A = S.map(function (s) { return ZS.analyze(s.zh, s.words); });
    document.title = L.title + '｜' + T('brand');
    $('#title').textContent = L.title;
    var info = ['<span class="tag lv' + (L.level || 0) + '">' + esc(T('lv_' + (L.level || 0))) + '</span>'];
    if (L.category) info.push(esc(T('cat_' + L.category)));
    if (L.channel) info.push(esc(L.channel));
    if (L.youtubeId) info.push('<a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=' + esc(L.youtubeId) + '&t=' + Math.floor(L.start || (S[0] && S[0].t) || 0) + 's">' + esc(T('open_orig')) + '</a>');
    else info.push(esc(T('voice_lesson')));
    $('#info').innerHTML = info.join('　·　');
    if (L._mine) {
      $('#editBtn').classList.remove('hidden'); $('#editBtn').href = 'create.html?edit=' + encodeURIComponent(L.id);
      var del = $('#delBtn'); del.classList.remove('hidden'); var armed = false;
      del.onclick = function () { if (!armed) { armed = true; del.textContent = T('del_confirm_hint'); setTimeout(function () { armed = false; del.textContent = T('del_lesson'); }, 3000); return; } ZS.deleteMyLesson(L.id); location.href = 'index.html'; };
    }
    applyLayout();
    if (L.youtubeId) { engine = new YTEngine(L.youtubeId); $('#voiceRow').classList.add('hidden'); }
    else {
      engine = new TTSEngine();
      $('#player').classList.add('tts');
      $('#player').innerHTML = '<div class="tts-in"><div class="tts-ic" id="ttsNow">🔊</div><div class="tts-label">' + esc(T('voice_lesson')) + '</div></div>';
      $('#setPanel').classList.add('hidden');
    }
    var start = parseInt(params.get('s'), 10);
    idx = (!isNaN(start) && S[start]) ? start : (onlyStars ? (allowed()[0] || 0) : 0);
    if (onlyStars) { $$('#listSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === 'star'); }); }
    renderList(); renderLine();
    if (!ZS.get('tour_ok', 0)) tour();
  });
})();
