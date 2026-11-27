(function () {
  'use strict';
  var $ = ZS.$, $$ = ZS.$$, esc = ZS.esc;
  ZS.renderChrome('create');

  var src = 'yt', ytId = '', player = null, playerReady = false, rows = [], editId = null, poll = null;

  /* ---------- step 1: source ---------- */
  $('#srcSeg').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $$('#srcSeg button').forEach(function (x) { x.classList.toggle('on', x === b); });
    setSrc(b.dataset.v);
  };
  function setSrc(v) {
    src = v;
    $$('#srcSeg button').forEach(function (x) { x.classList.toggle('on', x.dataset.v === v); });
    $('#ytBox').classList.toggle('hidden', v !== 'yt');
    $('#ttsBox').classList.toggle('hidden', v !== 'tts');
    $('#syncBox').classList.toggle('hidden', v !== 'yt' || !ytId);
    $$('.tcol').forEach(function (x) { x.classList.toggle('hidden', v !== 'yt'); });
    drawTable();
  }
  $('#ytUrl').addEventListener('input', function () { loadVideo(ZS.ytId(this.value)); });
  function loadVideo(id) {
    if (!id) { $('#ytMsg').textContent = '找不到影片 ID，請貼完整的 YouTube 網址。'; $('#ytMsg').className = 'err'; return; }
    if (id === ytId) return;
    ytId = id; $('#ytMsg').textContent = '✓ 影片 ID：' + id; $('#ytMsg').className = 'ok';
    $('#player').classList.remove('hidden'); $('#syncBox').classList.remove('hidden');
    ZS.loadYT().then(function (YT) {
      if (player) { player.loadVideoById(id); player.pauseVideo(); return; }
      var host = document.createElement('div'); host.id = 'ytHost'; $('#player').appendChild(host);
      player = new YT.Player('ytHost', { videoId: id, playerVars: { rel: 0, playsinline: 1, modestbranding: 1 }, events: { onReady: function () { playerReady = true; } } });
    });
  }

  /* ---------- step 2: parse ---------- */
  $('#fileIn').onchange = function () {
    var f = this.files[0]; if (!f) return;
    var r = new FileReader(); r.onload = function () { $('#raw').value = r.result; $('#parseBtn').click(); }; r.readAsText(f);
  };
  function tsec(s) {
    s = s.trim().replace(',', '.');
    var p = s.split(':').map(Number);
    if (p.some(isNaN)) return null;
    return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? p[0] * 60 + p[1] : p[0];
  }
  function cleanTxt(t) { return t.replace(/<[^>]+>/g, '').replace(/\{[^}]*\}/g, '').replace(/[\[［(（](音樂|音乐|music|Music|掌聲|笑聲|applause)[\]］)）]/g, '').replace(/\s+/g, ' ').trim(); }
  function splitTr(t) {
    var p = t.split(/\s*[|｜]\s*/);
    return { zh: cleanTxt(p[0] || ''), en: (p[1] || '').trim(), th: (p[2] || '').trim() };
  }
  function parse(raw) {
    raw = raw.replace(/\r/g, '').replace(/^﻿/, '').replace(/^WEBVTT.*\n/, '');
    var out = [], kind = '';
    if (/-->/.test(raw)) {
      kind = 'SRT/VTT 字幕';
      raw.split(/\n\s*\n/).forEach(function (b) {
        var ls = b.split('\n').filter(function (l) { return l.trim(); });
        var ti = ls.findIndex(function (l) { return /-->/.test(l); }); if (ti < 0) return;
        var m = ls[ti].split('-->');
        var txt = ls.slice(ti + 1).join(' ');
        var o = splitTr(txt); if (!o.zh) return;
        o.t = tsec(m[0]); o.e = tsec(m[1].trim().split(' ')[0]); out.push(o);
      });
    } else {
      var ls = raw.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
      var timeRe = /^(\d{1,2}:)?\d{1,2}:\d{2}(\.\d+)?$/;
      var inline = /^((?:\d{1,2}:)?\d{1,2}:\d{2}(?:\.\d+)?)\s+(.+)$/;
      var timed = ls.filter(function (l) { return timeRe.test(l) || inline.test(l); }).length;
      if (timed >= Math.max(1, ls.length / 3)) {
        kind = 'YouTube 轉錄稿';
        var cur = null;
        ls.forEach(function (l) {
          var m;
          if (timeRe.test(l)) { cur = tsec(l); return; }
          if ((m = l.match(inline))) { var o = splitTr(m[2]); o.t = tsec(m[1]); if (o.zh) out.push(o); cur = null; return; }
          if (cur != null) { var o2 = splitTr(l); o2.t = cur; if (o2.zh) out.push(o2); cur = null; }
          else if (out.length) { out[out.length - 1].zh += splitTr(l).zh; }
        });
      } else {
        kind = '一行一句';
        ls.forEach(function (l) { var o = splitTr(l); if (o.zh) out.push(o); });
      }
    }
    if ($('#splitChk').checked) out = splitSentences(out);
    return { rows: out, kind: kind };
  }
  function splitSentences(list) {
    var res = [];
    list.forEach(function (o) {
      var parts = o.zh.match(/[^。！？!?；]+[。！？!?；」』”]*/g) || [o.zh];
      parts = parts.map(function (s) { return s.trim(); }).filter(Boolean);
      if (parts.length < 2) { res.push(o); return; }
      var total = parts.join('').length, acc = 0, dur = (o.e != null && o.t != null) ? o.e - o.t : null;
      parts.forEach(function (p, k) {
        var r = { zh: p, en: k === 0 ? o.en : '', th: k === 0 ? o.th : '' };
        if (o.t != null && dur != null) { r.t = o.t + dur * acc / total; acc += p.length; r.e = o.t + dur * acc / total; }
        else if (o.t != null && k === 0) r.t = o.t;
        res.push(r);
      });
    });
    return res;
  }
  $('#parseBtn').onclick = function () {
    var r = parse($('#raw').value);
    if (!r.rows.length) { $('#parseMsg').textContent = '沒有讀到句子，請檢查格式。'; $('#parseMsg').className = 'err'; return; }
    rows = r.rows;
    var hasTime = rows.some(function (x) { return x.t != null; });
    $('#parseMsg').textContent = '✓ 讀到 ' + rows.length + ' 句（' + r.kind + '）' + (src === 'yt' && !hasTime ? '，還沒有時間，請到第 3 步邊看邊按對時間。' : '');
    $('#parseMsg').className = 'ok';
    drawTable();
  };

  /* ---------- step 3: table ---------- */
  function fmt(v) { return v == null || isNaN(v) ? '' : (Math.round(v * 100) / 100).toFixed(2); }
  function drawTable() {
    var yt = src === 'yt';
    $('#ed tbody').innerHTML = rows.map(function (r, i) {
      return '<tr data-i="' + i + '"><td class="muted">' + (i + 1) + '</td>' +
        (yt ? '<td class="t"><input data-f="t" value="' + fmt(r.t) + '" inputmode="decimal"></td><td class="t"><input data-f="e" value="' + fmt(r.e) + '" inputmode="decimal" placeholder="自動"></td>' : '') +
        '<td class="zhc"><input data-f="zh" value="' + esc(r.zh) + '"></td><td><input data-f="en" value="' + esc(r.en || '') + '"></td><td><input data-f="th" value="' + esc(r.th || '') + '"></td>' +
        '<td style="white-space:nowrap"><button class="btn sm" data-play="' + i + '">▶</button> <button class="btn sm" data-del="' + i + '">🗑</button></td></tr>';
    }).join('');
    $('#edMsg').textContent = rows.length ? rows.length + ' 句。拼音會在練習頁自動產生。' : '還沒有句子。';
  }
  $('#ed').addEventListener('input', function (e) {
    var inp = e.target.closest('input[data-f]'); if (!inp) return;
    var i = +inp.closest('tr').dataset.i, f = inp.dataset.f;
    rows[i][f] = (f === 't' || f === 'e') ? (inp.value.trim() === '' ? null : (inp.value.indexOf(':') >= 0 ? tsec(inp.value) : parseFloat(inp.value))) : inp.value;
  });
  $('#ed').addEventListener('click', function (e) {
    var p = e.target.closest('[data-play]'), d = e.target.closest('[data-del]');
    if (d) { rows.splice(+d.dataset.del, 1); drawTable(); return; }
    if (p) testRow(+p.dataset.play);
  });
  $('#addRow').onclick = function () { rows.push({ zh: '', en: '', th: '', t: null, e: null }); drawTable(); var ins = $$('#ed tbody tr:last-child input[data-f="zh"]'); if (ins[0]) ins[0].focus(); };
  function testRow(i) {
    var r = rows[i]; if (!r) return;
    if (src === 'tts' || !player || !playerReady) { ZS.speak(r.zh, 0.9); return; }
    if (r.t == null) { ZS.speak(r.zh, 0.9); return; }
    var end = r.e != null ? r.e : (rows[i + 1] && rows[i + 1].t != null ? rows[i + 1].t : r.t + 4);
    player.seekTo(r.t, true); player.playVideo();
    clearInterval(poll); poll = setInterval(function () { if (player.getCurrentTime() >= end) { clearInterval(poll); player.pauseVideo(); } }, 50);
  }

  /* tap-to-sync */
  var syncing = false, syncPtr = 0;
  $('#syncStart').onclick = function () {
    if (!playerReady) { ZS.toast('影片還在載入，請稍等。'); return; }
    if (!rows.length) { ZS.toast('請先在第 2 步轉成句子表。'); return; }
    syncing = true; syncPtr = 0; clearInterval(poll);
    rows.forEach(function (r) { r.e = null; });
    player.seekTo(0, true); player.playVideo(); markSync();
  };
  $('#syncTap').onclick = tap;
  $('#syncStop').onclick = function () { syncing = false; if (player) player.pauseVideo(); markSync(); };
  function tap() {
    if (!syncing || !player) return;
    if (syncPtr >= rows.length) { syncing = false; player.pauseVideo(); ZS.toast('全部對好了！'); markSync(); return; }
    rows[syncPtr].t = Math.max(0, Math.round((player.getCurrentTime() - 0.3) * 100) / 100);
    syncPtr++; drawTable(); markSync();
    if (syncPtr >= rows.length) { setTimeout(function () { ZS.toast('最後一句對好了，播完按「停止」。'); }, 200); }
  }
  function markSync() {
    $$('#ed tbody tr').forEach(function (tr) { tr.classList.toggle('now', syncing && +tr.dataset.i === syncPtr); });
    var now = $('#ed tr.now'); if (now) now.scrollIntoView({ block: 'nearest' });
    $('#syncTap').classList.toggle('pri', syncing);
  }
  document.addEventListener('keydown', function (e) {
    if (syncing && e.code === 'Space' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); tap(); }
  });
  $$('[data-off]').forEach(function (b) {
    b.onclick = function () {
      var d = parseFloat(b.dataset.off);
      rows.forEach(function (r) { if (r.t != null) r.t = Math.max(0, Math.round((r.t + d) * 100) / 100); if (r.e != null) r.e = Math.max(0, Math.round((r.e + d) * 100) / 100); });
      drawTable(); ZS.toast('全部時間 ' + (d > 0 ? '+' : '') + d + ' 秒');
    };
  });

  /* ---------- step 4: save ---------- */
  function build() {
    var title = $('#mTitle').value.trim();
    var sents = rows.filter(function (r) { return r.zh && r.zh.trim(); }).map(function (r) {
      var o = { zh: r.zh.trim() };
      if (src === 'yt') { if (r.t != null) o.t = Math.round(r.t * 100) / 100; if (r.e != null) o.e = Math.round(r.e * 100) / 100; }
      if (r.en) o.en = r.en.trim(); if (r.th) o.th = r.th.trim();
      return o;
    });
    if (!title) return { err: '請填課程標題。' };
    if (!sents.length) return { err: '請先在第 2、3 步加入句子。' };
    if (src === 'yt') {
      if (!ytId) return { err: '請在第 1 步貼 YouTube 網址，或改選「沒有影片」。' };
      if (sents.some(function (s) { return s.t == null; })) return { err: '有句子還沒有開始時間，請在第 3 步補上（或用「邊看邊按」）。' };
      sents.sort(function (a, b) { return a.t - b.t; });
    }
    var L = { id: editId || ZS.uid(), title: title, level: +$('#mLevel').value, category: $('#mCat').value, sentences: sents };
    var v;
    if ((v = $('#mSeries').value.trim())) L.series = v;
    if ((v = $('#mSeriesSub').value.trim())) L.seriesSub = v;
    if ((v = $('#mEp').value)) L.ep = +v;
    if ((v = $('#mPart').value)) L.part = +v;
    if ((v = $('#mChannel').value.trim())) L.channel = v;
    if (src === 'yt') { L.youtubeId = ytId; L.start = Math.floor(sents[0].t); }
    if (curGlossary) L.glossary = curGlossary;
    return { lesson: L };
  }
  function msg(t, ok) { $('#saveMsg').textContent = t; $('#saveMsg').className = ok ? 'ok' : 'err'; }
  $('#saveBtn').onclick = function () {
    var r = build(); if (r.err) { msg(r.err); return; }
    ZS.saveMyLesson(r.lesson);
    location.href = 'lesson.html?id=' + encodeURIComponent(r.lesson.id);
  };
  $('#dlOne').onclick = function () {
    var r = build(); if (r.err) { msg(r.err); return; }
    ZS.download((r.lesson.title || 'lesson') + '.json', JSON.stringify(r.lesson, null, 2), 'application/json');
  };
  $('#dlFull').onclick = function () {
    var r = build(); if (r.err) { msg(r.err); return; }
    var L = r.lesson;
    if (/^my-/.test(L.id)) L.id = 'l-' + L.id.slice(3);
    fetch('data/lessons.json', { cache: 'no-cache' }).then(function (x) { return x.json(); }).catch(function () { return { lessons: [] }; }).then(function (d) {
      var list = (d.lessons || []).filter(function (l) { return l.id !== L.id && l.id !== editId; });
      list.push(L);
      ZS.download('lessons.json', JSON.stringify({ lessons: list }, null, 1), 'application/json');
      msg('✓ 已下載 lessons.json（共 ' + list.length + ' 課）。上傳到 GitHub 的 data/ 資料夾取代原檔。', true);
    });
  };
  $('#impIn').onchange = function () {
    var f = this.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var d = JSON.parse(rd.result);
        var list = d.lessons ? d.lessons : [d];
        if (list.length === 1) { fill(list[0]); msg('✓ 已載入，可以修改後存檔。', true); }
        else { list.forEach(function (l) { if (l.id && l.sentences) ZS.saveMyLesson(l); }); msg('✓ 已匯入 ' + list.length + ' 課到「我的課程」。', true); }
      } catch (e) { msg('讀不到這個 JSON 檔。'); }
    };
    rd.readAsText(f);
  };

  var curGlossary = null;
  function fill(L) {
    editId = L.id || null; curGlossary = L.glossary || null;
    $('#mTitle').value = L.title || ''; $('#mSeries').value = L.series || ''; $('#mSeriesSub').value = L.seriesSub || '';
    $('#mEp').value = L.ep || ''; $('#mPart').value = L.part || ''; $('#mChannel').value = L.channel || '';
    $('#mLevel').value = String(L.level || 0); $('#mCat').value = L.category || 'daily';
    rows = (L.sentences || []).map(function (s) { return { t: s.t, e: s.e, zh: s.zh, en: s.en || '', th: s.th || '' }; });
    if (L.youtubeId) { setSrc('yt'); $('#ytUrl').value = 'https://www.youtube.com/watch?v=' + L.youtubeId; loadVideo(L.youtubeId); }
    else setSrc('tts');
    drawTable();
  }

  var p = new URLSearchParams(location.search);
  if (p.get('edit')) {
    ZS.loadLessons().then(function (d) { var L = d.all.filter(function (l) { return l.id === p.get('edit'); })[0]; if (L) fill(L); });
  } else setSrc('yt');
})();
