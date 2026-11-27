(function () {
  'use strict';
  var $ = ZS.$, T = ZS.T, esc = ZS.esc;
  ZS.renderChrome('home');

  /* demo card */
  var DEMO = { zh: '你今天想喝什麼？我請客！', en: 'What would you like to drink today? My treat!', th: 'วันนี้อยากดื่มอะไร ฉันเลี้ยงเอง!', src: '在咖啡店點飲料' };
  ZS.ready.then(function () {
    $('#demoSrc').textContent = DEMO.src;
    $('#demoZh').textContent = DEMO.zh;
    $('#demoPy').textContent = ZS.pinyinOf(DEMO.zh);
    $('#demoTr').textContent = ZS.lang === 'th' ? DEMO.th : DEMO.en;
  });
  var demoTimer = null;
  $('#demoPlay').onclick = function () {
    clearInterval(demoTimer); $('#demoTurn').textContent = '';
    ZS.speak(DEMO.zh, 0.9, function () {
      var s = 3.0;
      $('#demoTurn').textContent = T('speak_sec', { s: s.toFixed(1) });
      demoTimer = setInterval(function () {
        s -= 0.1;
        if (s <= 0) { clearInterval(demoTimer); $('#demoTurn').textContent = '✓'; return; }
        $('#demoTurn').textContent = T('speak_sec', { s: s.toFixed(1) });
      }, 100);
    });
  };
  var n = ZS.dailyCount();
  $('#goalN').textContent = n; $('#goalT').textContent = ZS.DAILY_GOAL;
  $('#goalBar').style.width = Math.min(100, n / ZS.DAILY_GOAL * 100) + '%';

  if (ZS.get('how_ok', false)) $('#how').classList.add('hidden');
  $('#howOk').onclick = function () { ZS.set('how_ok', true); $('#how').classList.add('hidden'); };

  /* filters */
  var state = { cat: 'all', lv: 'all', q: '' };
  var data = null;

  function catLabel(c) { return T('cat_' + c); }
  function renderFilters() {
    var all = data.all;
    var cats = ['all'].concat(ZS.CATS.filter(function (c) { return all.some(function (l) { return l.category === c; }); }));
    $('#fCat').innerHTML = cats.map(function (c) {
      var cnt = c === 'all' ? all.length : all.filter(function (l) { return l.category === c; }).length;
      return '<button class="chip ' + (state.cat === c ? 'on' : '') + '" data-cat="' + c + '">' + esc(c === 'all' ? T('all') : catLabel(c)) + '<span class="n">' + cnt + '</span></button>';
    }).join('');
    $('#fLv').innerHTML = ['all', 0, 1, 2, 3].map(function (v) {
      return '<button class="chip ' + (String(state.lv) === String(v) ? 'on' : '') + '" data-lv="' + v + '">' + esc(v === 'all' ? T('all') : T('lv_' + v)) + '</button>';
    }).join('');
  }
  $('#fCat').onclick = function (e) { var b = e.target.closest('[data-cat]'); if (!b) return; state.cat = b.dataset.cat; renderFilters(); renderList(); };
  $('#fLv').onclick = function (e) { var b = e.target.closest('[data-lv]'); if (!b) return; state.lv = b.dataset.lv; renderFilters(); renderList(); };
  $('#q').oninput = function () { state.q = this.value.trim().toLowerCase(); renderList(); };

  function match(l) {
    if (state.cat !== 'all' && l.category !== state.cat) return false;
    if (state.lv !== 'all' && String(l.level) !== String(state.lv)) return false;
    if (state.q) {
      var hay = [l.title, l.series, l.seriesSub, l.channel].concat((l.sentences || []).map(function (s) { return s.zh; })).join(' ').toLowerCase();
      if (hay.indexOf(state.q) < 0) return false;
    }
    return true;
  }

  function card(l) {
    var nS = (l.sentences || []).length;
    var done = (ZS.get('prog_' + l.id, []) || []).length;
    var plays = (ZS.get('plays', {}) || {})[l.id] || 0;
    var thumb = l.youtubeId
      ? '<img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + esc(l.youtubeId) + '/mqdefault.jpg">'
      : '<div class="tts">' + esc((l.sentences && l.sentences[0] ? Array.from(l.sentences[0].zh).slice(0, 2).join('') : '說')) + '</div>';
    return '<a class="card" href="lesson.html?id=' + encodeURIComponent(l.id) + '">' +
      '<div class="thumb">' + thumb + '<div class="meta"><span class="tag lv' + (l.level || 0) + '">' + esc(T('lv_' + (l.level || 0))) + '</span><span>' + nS + ' ' + esc(T('sentences')) + '</span>' + (l.youtubeId ? '' : '<span>🔊</span>') + '</div>' +
      '<div class="done"><i style="width:' + (nS ? Math.round(done / nS * 100) : 0) + '%"></i></div></div>' +
      '<div class="body"><h3>' + esc(l.title) + '</h3><div class="by">' + esc(l.channel || '') + (plays ? ' · ' + plays + ' ' + esc(T('practiced_n')) : '') + '</div></div></a>';
  }

  function groupHtml(key, items, sub) {
    var eps = [];
    items.forEach(function (l) { if (l.ep != null && eps.indexOf(l.ep) < 0) eps.push(l.ep); });
    var meta = (eps.length ? eps.length + ' ' + T('eps') + ' · ' : '') + items.length + ' ' + T('segs');
    var gid = 'g' + Math.abs(hash(key));
    var epHtml = eps.length > 1 ? '<div class="eps" data-g="' + gid + '"><button class="chip on" data-ep="all">' + esc(T('all')) + '</button>' +
      eps.map(function (e) { return '<button class="chip" data-ep="' + esc(e) + '">EP.' + esc(e) + '</button>'; }).join('') + '</div>' : '';
    var limit = 4;
    return '<section class="series" id="' + gid + '"><div class="series-h"><h2>' + esc(key) + '</h2>' + (sub ? '<span class="sub">' + esc(sub) + '</span>' : '') + '<span class="sub">' + esc(meta) + '</span></div>' + epHtml +
      '<div class="grid">' + items.map(function (l, i) { return card(l).replace('<a class="card"', '<a class="card' + (i >= limit ? ' extra hidden' : '') + '" data-ep="' + esc(l.ep == null ? '' : l.ep) + '"'); }).join('') + '</div>' +
      (items.length > limit ? '<button class="btn sm more" data-more="' + gid + '">▾ ' + esc(T('all')) + ' ' + items.length + '</button>' : '') + '</section>';
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }

  function groups(list) {
    var order = [], map = {};
    list.forEach(function (l) {
      var k = l.series || l.channel || l.title;
      if (!map[k]) { map[k] = { items: [], sub: l.seriesSub || '' }; order.push(k); }
      map[k].items.push(l);
    });
    return order.map(function (k) {
      map[k].items.sort(function (a, b) { return (a.ep || 0) - (b.ep || 0) || (a.part || 0) - (b.part || 0); });
      return groupHtml(k, map[k].items, map[k].sub);
    }).join('');
  }

  function renderList() {
    var mine = data.mine.filter(match), pub = data.pub.filter(match);
    $('#mine').innerHTML = mine.length ? '<section class="series"><div class="series-h"><h2>' + esc(T('my_lessons')) + '</h2></div><div class="grid">' + mine.map(card).join('') + '</div></section>' : '';
    $('#list').innerHTML = pub.length ? groups(pub) : (mine.length ? '' : '<div class="empty">' + esc(T('no_result')) + '</div>');
  }
  document.addEventListener('click', function (e) {
    var m = e.target.closest('[data-more]');
    if (m) { ZS.$$('#' + m.dataset.more + ' .extra').forEach(function (x) { x.classList.remove('hidden'); }); m.remove(); return; }
    var ep = e.target.closest('.eps [data-ep]');
    if (ep) {
      var g = ep.parentNode.dataset.g, v = ep.dataset.ep;
      ZS.$$('#' + g + ' .eps .chip').forEach(function (c) { c.classList.toggle('on', c === ep); });
      ZS.$$('#' + g + ' .card').forEach(function (c) { c.classList.toggle('hidden', v !== 'all' && c.dataset.ep !== v); });
      var mb = ZS.$('#' + g + ' [data-more]'); if (mb) mb.remove();
    }
  });

  ZS.loadLessons().then(function (d) { data = d; renderFilters(); renderList(); });
})();
