(function () {
  'use strict';
  var $ = ZS.$, $$ = ZS.$$, T = ZS.T, esc = ZS.esc;
  ZS.renderChrome('stars');

  $('#tabs').onclick = function (e) {
    var b = e.target.closest('[data-tab]'); if (!b) return;
    $$('#tabs .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
    $('#tWords').classList.toggle('hidden', b.dataset.tab !== 'words');
    $('#tSents').classList.toggle('hidden', b.dataset.tab !== 'sents');
  };

  function draw() {
    var ws = ZS.words(), ss = ZS.sents();
    $('#nW').textContent = ws.length; $('#nS').textContent = ss.length;
    $('#revBtn').disabled = !ws.length; $('#csvBtn').disabled = !ws.length;
    $('#wlist').innerHTML = ws.length ? ws.map(function (w) {
      return '<div class="wcard"><div class="hw">' + esc(w.w) + '</div><div><div class="py">' + esc(w.py) + '</div><div class="df">' + esc(w.def || '') + '</div>' +
        (w.ex ? '<div class="ex">' + (w.lid ? '<a href="lesson.html?id=' + encodeURIComponent(w.lid) + '&s=' + (w.i || 0) + '">' + esc(w.ex) + '</a>' : esc(w.ex)) + '</div>' : '') + '</div>' +
        '<div class="acts"><button class="btn sm" data-say="' + esc(w.w) + '">🔊</button><button class="btn sm" data-rmw="' + esc(w.w) + '">' + esc(T('remove')) + '</button></div></div>';
    }).join('') : '<div class="empty">' + esc(T('empty_words')) + '</div>';
    $('#slist').innerHTML = ss.length ? ss.map(function (s, k) {
      return '<div class="wcard"><div><div style="font-family:var(--han);font-size:22px">' + esc(s.zh) + '</div><div class="py">' + esc(ZS.pinyinOf(s.zh)) + '</div><div class="df">' + esc(s.tr || '') + '</div><div class="ex muted">' + esc(s.title || '') + '</div></div>' +
        '<div class="acts"><a class="btn sm" href="lesson.html?id=' + encodeURIComponent(s.lid) + '&s=' + s.i + '">' + esc(T('go_sentence')) + '</a><a class="btn sm" href="lesson.html?id=' + encodeURIComponent(s.lid) + '&stars=1">★</a><button class="btn sm" data-rms="' + k + '">' + esc(T('remove')) + '</button></div></div>';
    }).join('') : '<div class="empty">' + esc(T('empty_sents')) + '</div>';
  }
  document.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-say]'))) ZS.speak(b.dataset.say, 0.8);
    else if ((b = e.target.closest('[data-rmw]'))) { ZS.removeWord(b.dataset.rmw); draw(); }
    else if ((b = e.target.closest('[data-rms]'))) { var a = ZS.sents(); a.splice(+b.dataset.rms, 1); ZS.set('sents', a); draw(); }
  });

  $('#csvBtn').onclick = function () {
    var q = function (v) { return '"' + String(v || '').replace(/"/g, '""') + '"'; };
    var lines = ['word,pinyin,meaning,example'].concat(ZS.words().map(function (w) { return [w.w, w.py, w.def, w.ex].map(q).join(','); }));
    ZS.download('my-chinese-words.csv', '﻿' + lines.join('\n'), 'text/csv;charset=utf-8');
  };

  /* flashcards: simple Leitner boxes — "not yet" goes back in the queue */
  var queue = [], cur = null, total = 0;
  $('#revBtn').onclick = function () {
    var ws = ZS.words();
    queue = ws.slice().sort(function (a, b) { return (a.box || 0) - (b.box || 0) || Math.random() - 0.5; }).slice(0, 20);
    total = queue.length; if (!total) return;
    $('#flash').classList.remove('hidden'); $('#wlist').classList.add('hidden'); next();
  };
  function next() {
    cur = queue.shift();
    if (!cur) { $('#fHw').textContent = '🎉'; $('#fProg').textContent = T('review_done'); $('#fAns').classList.add('hidden'); $('#fActs1').classList.add('hidden'); $('#fActs2').classList.add('hidden'); return; }
    $('#fProg').textContent = (total - queue.length) + ' / ' + total;
    $('#fHw').textContent = cur.w; $('#fPy').textContent = cur.py; $('#fDf').textContent = cur.def || ''; $('#fEx').textContent = cur.ex || '';
    $('#fAns').classList.add('hidden'); $('#fActs1').classList.remove('hidden'); $('#fActs2').classList.add('hidden');
  }
  $('#fSay').onclick = function () { if (cur) ZS.speak(cur.w, 0.8); };
  $('#fShow').onclick = function () { $('#fAns').classList.remove('hidden'); $('#fActs1').classList.add('hidden'); $('#fActs2').classList.remove('hidden'); if (cur) ZS.speak(cur.w, 0.8); };
  function grade(ok) {
    var ws = ZS.words(); ws.forEach(function (w) { if (w.w === cur.w) w.box = ok ? Math.min(5, (w.box || 0) + 1) : 0; }); ZS.set('words', ws);
    if (!ok) { queue.splice(Math.min(queue.length, 3), 0, cur); total = Math.max(total, total); }
    next();
  }
  $('#fYes').onclick = function () { grade(true); };
  $('#fNo').onclick = function () { grade(false); };
  $('#fEnd').onclick = function () { $('#flash').classList.add('hidden'); $('#wlist').classList.remove('hidden'); draw(); };

  ZS.ready.then(draw);
})();
