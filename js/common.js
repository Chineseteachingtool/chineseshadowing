/* 中文跟讀 Chinese Shadowing — shared helpers */
(function () {
  'use strict';
  var ZS = window.ZS = {};

  /* ---------- storage ---------- */
  ZS.get = function (k, d) {
    try { var v = localStorage.getItem('zs_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  };
  ZS.set = function (k, v) { try { localStorage.setItem('zs_' + k, JSON.stringify(v)); } catch (e) {} };

  ZS.$ = function (s, r) { return (r || document).querySelector(s); };
  ZS.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  ZS.esc = function (t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  ZS.uid = function () { return 'my-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  ZS.fmtTime = function (s) {
    if (s == null || isNaN(s)) return '';
    var m = Math.floor(s / 60), r = s - m * 60;
    return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1);
  };
  ZS.today = function () { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  /* ---------- i18n ---------- */
  var I18N = {
    zh: {
      brand: '中文跟讀', tagline: 'Chinese Shadowing', nav_lessons: '公開課程', nav_stars: '我的收藏', nav_create: '＋ 做一課',
      theme: '主題色', lang: '語言',
      hero_kicker: '每天 10 分鐘 · 跟著說中文', hero_h1a: '跟著影片', hero_h1b: '一句一句開口說',
      hero_p: '聽一句、停下來、換你說。可以放慢、看拼音、點詞看意思、聽發音，喜歡的單字和句子都能收藏起來複習。',
      start: '開始練習', make_own: '做自己的課', your_turn: '換你說', goal_today: '今天的目標',
      how_title: '怎麼練', how1t: '聽', how1: '一次只播一句，可以放慢', how2t: '跟著說', how2: '停下來換你說，可以錄音對比', how3t: '記單字', how3: '點詞看意思，收進生字本', got_it: '知道了',
      all: '全部', cat_drama: '影集', cat_song: '歌曲', cat_podcast: 'Podcast', cat_learning: '中文學習', cat_daily: '生活對話',
      lv_0: '入門', lv_1: '初級', lv_2: '中級', lv_3: '高級',
      sentences: '句', practiced_n: '次練習', eps: '集', segs: '段', my_lessons: '我的課程（只存在這台裝置）', no_result: '沒有符合的課程',
      search: '搜尋課程…', back_all: '← 全部課程', source: '來源', open_orig: '看原影片 ↗', voice_lesson: '語音朗讀課（瀏覽器發音）',
      press_play: '按播放開始', sentence_n: '第 {a} / {b} 句', listen_n: '聽 {a} / {b}', speak_sec: '換你說　{s} 秒', done_speak: '說完了 ✓',
      fav: '★ 收藏', practiced: '已練 {a} / {b} 句', show_py: '拼音', show_tr: '翻譯', tr_off: '不顯示', tr_en: 'English', tr_th: 'ไทย',
      mode_each: '逐句跟唸', mode_cont: '跟唱（連續播）', set_a: '設起點', set_b: '設終點', clear_loop: '取消循環',
      replay: '重聽這句（R）', prev: '上一句（←）', play: '播放（空白鍵）', next: '下一句（→）', fullscreen: '全螢幕（F）',
      settings: '播放設定', speed: '速度', repeat: '每句播幾次', wait: '換你說的時間', after: '說完後', after_next: '自動下一句', after_stop: '停在這句', loop_all: '整課循環', on: '開', off: '關',
      rec: '🎙 錄音', rec_stop: '■ 停止錄音', my_rec: '▶ 我的錄音', compare: '🔁 原音 → 我的', mic_err: '無法使用麥克風，請允許麥克風權限。',
      scramble: '重組句子', scramble_clear: '清空重排', scramble_ans: '看答案', scramble_ok: '答對了！🎉', scramble_try: '再試試看',
      layout: '版面', layout_std: '標準', layout_video: '只看影片', layout_list: '句子表在下面', export_notes: '匯出筆記', share: '分享', copied: '已複製連結',
      add_word: '＋ 收藏', added_word: '✓ 已收藏', listen: '🔊 聽發音', moedict: '萌典', no_def: '字典裡找不到這個詞，下面是每個字的意思：', loading: '載入中…', close: '關閉',
      tour1t: '點字幕裡的詞', tour1: '每個詞都能點：看拼音、英文意思、聽發音。覺得有用就按「＋ 收藏」。',
      tour2t: '一句一句練', tour2: '按播放會播一句，然後停下來倒數「換你說」。說完按「說完了 ✓」或等它自動到下一句。',
      tour3t: '快捷鍵', tour3: '空白鍵播放、R 重聽、← → 換句、F 全螢幕。可以在「播放設定」調速度和重複次數。',
      skip: '跳過', next_step: '下一步', finish: '完成', help: '？怎麼用', lesson_done: '這課練完了！🎉', again: '從頭再練一次', only_stars: '只練收藏的句子', stars_none: '這課還沒有收藏的句子',
      not_found: '找不到這一課。', del_lesson: '🗑 刪除這課', del_confirm_hint: '再按一次確定刪除', edit_lesson: '✏️ 編輯這課',
      stars_title: '我的收藏', stars_p: '跟讀時收藏的生字和句子都在這裡，只存在這台裝置的瀏覽器裡。', words: '生字', sents: '句子',
      review: '開始複習', show_ans: '看答案', not_yet: '還不熟', know: '記得', end_review: '結束複習', review_done: '複習完了！', empty_words: '還沒有收藏的生字。到課程裡點字幕的詞，按「＋ 收藏」。', empty_sents: '還沒有收藏的句子。', export_csv: '匯出 CSV', remove: '移除', go_sentence: '回到這句',
      footer1: '跟著影片，一句一句開口說。', footer2: '影片由 YouTube 播放，版權屬原頻道。詞典資料：CC-CEDICT（CC BY-SA 4.0）。拼音：pinyin-pro。'
    },
    en: {
      brand: 'Chinese Shadowing', tagline: '中文跟讀', nav_lessons: 'Lessons', nav_stars: 'My saved', nav_create: '+ Make a lesson',
      theme: 'Theme', lang: 'Language',
      hero_kicker: '10 minutes a day · speak Chinese', hero_h1a: 'Follow the video,', hero_h1b: 'say it one line at a time',
      hero_p: 'Listen to one line, pause, your turn. Slow it down, see pinyin, tap any word for its meaning and sound, and save words and lines to review.',
      start: 'Start practicing', make_own: 'Make your own', your_turn: 'Your turn', goal_today: "Today's goal",
      how_title: 'How it works', how1t: 'Listen', how1: 'One line at a time, slow it down if you like', how2t: 'Shadow', how2: 'It pauses for you to repeat — record and compare', how3t: 'Learn words', how3: 'Tap words for meaning and save them', got_it: 'Got it',
      all: 'All', cat_drama: 'Drama', cat_song: 'Songs', cat_podcast: 'Podcast', cat_learning: 'Learn Chinese', cat_daily: 'Everyday talk',
      lv_0: 'Novice', lv_1: 'Beginner', lv_2: 'Intermediate', lv_3: 'Advanced',
      sentences: 'lines', practiced_n: 'plays', eps: 'eps', segs: 'parts', my_lessons: 'My lessons (saved on this device)', no_result: 'No matching lessons',
      search: 'Search lessons…', back_all: '← All lessons', source: 'Source', open_orig: 'Original video ↗', voice_lesson: 'Voice lesson (browser speech)',
      press_play: 'Press play to start', sentence_n: 'Line {a} / {b}', listen_n: 'Listen {a} / {b}', speak_sec: 'Your turn  {s}s', done_speak: 'Done ✓',
      fav: '★ Saved', practiced: 'Practiced {a} / {b}', show_py: 'Pinyin', show_tr: 'Translation', tr_off: 'Off', tr_en: 'English', tr_th: 'ไทย',
      mode_each: 'Line by line', mode_cont: 'Continuous', set_a: 'Loop start', set_b: 'Loop end', clear_loop: 'Clear loop',
      replay: 'Replay (R)', prev: 'Previous (←)', play: 'Play (Space)', next: 'Next (→)', fullscreen: 'Fullscreen (F)',
      settings: 'Settings', speed: 'Speed', repeat: 'Plays per line', wait: 'Your-turn time', after: 'After speaking', after_next: 'Next line', after_stop: 'Stay', loop_all: 'Loop lesson', on: 'On', off: 'Off',
      rec: '🎙 Record', rec_stop: '■ Stop', my_rec: '▶ My recording', compare: '🔁 Original → mine', mic_err: 'Microphone unavailable. Please allow microphone access.',
      scramble: 'Rebuild the line', scramble_clear: 'Reset', scramble_ans: 'Show answer', scramble_ok: 'Correct! 🎉', scramble_try: 'Try again',
      layout: 'Layout', layout_std: 'Standard', layout_video: 'Video only', layout_list: 'List below', export_notes: 'Export notes', share: 'Share', copied: 'Link copied',
      add_word: '+ Save', added_word: '✓ Saved', listen: '🔊 Listen', moedict: 'MoeDict', no_def: 'Not in the dictionary. Meanings of each character:', loading: 'Loading…', close: 'Close',
      tour1t: 'Tap words in the subtitle', tour1: 'Every word is tappable: pinyin, English meaning and sound. Press "+ Save" to keep it.',
      tour2t: 'One line at a time', tour2: 'Play runs one line, then pauses with a "Your turn" countdown. Press "Done ✓" or wait for the next line.',
      tour3t: 'Shortcuts', tour3: 'Space play, R replay, ← → change line, F fullscreen. Change speed and repeats in Settings.',
      skip: 'Skip', next_step: 'Next', finish: 'Finish', help: '? Help', lesson_done: 'Lesson complete! 🎉', again: 'Practice again', only_stars: 'Only saved lines', stars_none: 'No saved lines in this lesson yet',
      not_found: 'Lesson not found.', del_lesson: '🗑 Delete lesson', del_confirm_hint: 'Press again to delete', edit_lesson: '✏️ Edit lesson',
      stars_title: 'My saved', stars_p: 'Words and lines you saved while practicing. Stored only in this browser.', words: 'Words', sents: 'Lines',
      review: 'Review', show_ans: 'Show answer', not_yet: 'Not yet', know: 'I know it', end_review: 'End review', review_done: 'Review finished!', empty_words: 'No saved words yet. Tap a word in a lesson and press "+ Save".', empty_sents: 'No saved lines yet.', export_csv: 'Export CSV', remove: 'Remove', go_sentence: 'Go to line',
      footer1: 'Follow the video and speak, one line at a time.', footer2: 'Videos play via YouTube; rights belong to their channels. Dictionary: CC-CEDICT (CC BY-SA 4.0). Pinyin: pinyin-pro.'
    },
    th: {
      brand: 'ฝึกพูดจีน', tagline: '中文跟讀', nav_lessons: 'บทเรียน', nav_stars: 'ที่บันทึกไว้', nav_create: '+ สร้างบทเรียน',
      theme: 'ธีมสี', lang: 'ภาษา',
      hero_kicker: 'วันละ 10 นาที · พูดภาษาจีนตาม', hero_h1a: 'ดูวิดีโอ', hero_h1b: 'แล้วพูดตามทีละประโยค',
      hero_p: 'ฟังหนึ่งประโยค หยุด แล้วถึงตาคุณพูด ปรับให้ช้าลงได้ ดูพินอิน แตะคำเพื่อดูความหมายและฟังเสียง และบันทึกคำศัพท์ไว้ทบทวน',
      start: 'เริ่มฝึก', make_own: 'สร้างบทเรียนเอง', your_turn: 'ถึงตาคุณ', goal_today: 'เป้าหมายวันนี้',
      how_title: 'ฝึกอย่างไร', how1t: 'ฟัง', how1: 'เล่นทีละประโยค ปรับให้ช้าลงได้', how2t: 'พูดตาม', how2: 'หยุดให้คุณพูด อัดเสียงเทียบได้', how3t: 'จำคำศัพท์', how3: 'แตะคำเพื่อดูความหมายแล้วบันทึกไว้', got_it: 'เข้าใจแล้ว',
      all: 'ทั้งหมด', cat_drama: 'ซีรีส์', cat_song: 'เพลง', cat_podcast: 'พอดแคสต์', cat_learning: 'เรียนภาษาจีน', cat_daily: 'บทสนทนาประจำวัน',
      lv_0: 'เริ่มต้น', lv_1: 'พื้นฐาน', lv_2: 'กลาง', lv_3: 'สูง',
      sentences: 'ประโยค', practiced_n: 'ครั้ง', eps: 'ตอน', segs: 'ช่วง', my_lessons: 'บทเรียนของฉัน (เก็บในเครื่องนี้)', no_result: 'ไม่พบบทเรียน',
      search: 'ค้นหาบทเรียน…', back_all: '← บทเรียนทั้งหมด', source: 'ที่มา', open_orig: 'ดูวิดีโอต้นฉบับ ↗', voice_lesson: 'บทเรียนเสียงอ่าน (เสียงเบราว์เซอร์)',
      press_play: 'กดเล่นเพื่อเริ่ม', sentence_n: 'ประโยค {a} / {b}', listen_n: 'ฟัง {a} / {b}', speak_sec: 'ถึงตาคุณ  {s} วิ', done_speak: 'พูดแล้ว ✓',
      fav: '★ บันทึก', practiced: 'ฝึกแล้ว {a} / {b}', show_py: 'พินอิน', show_tr: 'คำแปล', tr_off: 'ปิด', tr_en: 'English', tr_th: 'ไทย',
      mode_each: 'ทีละประโยค', mode_cont: 'เล่นต่อเนื่อง', set_a: 'จุดเริ่มวน', set_b: 'จุดจบวน', clear_loop: 'ยกเลิกวน',
      replay: 'ฟังซ้ำ (R)', prev: 'ก่อนหน้า (←)', play: 'เล่น (Space)', next: 'ถัดไป (→)', fullscreen: 'เต็มจอ (F)',
      settings: 'ตั้งค่า', speed: 'ความเร็ว', repeat: 'เล่นกี่ครั้งต่อประโยค', wait: 'เวลาพูดตาม', after: 'หลังพูดเสร็จ', after_next: 'ไปประโยคถัดไป', after_stop: 'อยู่ประโยคนี้', loop_all: 'วนทั้งบท', on: 'เปิด', off: 'ปิด',
      rec: '🎙 อัดเสียง', rec_stop: '■ หยุด', my_rec: '▶ เสียงของฉัน', compare: '🔁 ต้นฉบับ → ของฉัน', mic_err: 'ใช้ไมโครโฟนไม่ได้ กรุณาอนุญาตการใช้ไมโครโฟน',
      scramble: 'เรียงประโยค', scramble_clear: 'เริ่มใหม่', scramble_ans: 'ดูเฉลย', scramble_ok: 'ถูกต้อง! 🎉', scramble_try: 'ลองอีกครั้ง',
      layout: 'รูปแบบ', layout_std: 'มาตรฐาน', layout_video: 'ดูแค่วิดีโอ', layout_list: 'รายการด้านล่าง', export_notes: 'ส่งออกโน้ต', share: 'แชร์', copied: 'คัดลอกลิงก์แล้ว',
      add_word: '+ บันทึก', added_word: '✓ บันทึกแล้ว', listen: '🔊 ฟังเสียง', moedict: 'MoeDict', no_def: 'ไม่พบคำนี้ในพจนานุกรม ความหมายของแต่ละตัวอักษร:', loading: 'กำลังโหลด…', close: 'ปิด',
      tour1t: 'แตะคำในซับไตเติล', tour1: 'แตะได้ทุกคำ: ดูพินอิน ความหมายภาษาอังกฤษ และฟังเสียง กด "+ บันทึก" เพื่อเก็บไว้',
      tour2t: 'ฝึกทีละประโยค', tour2: 'กดเล่นจะเล่นหนึ่งประโยค แล้วหยุดนับถอยหลัง "ถึงตาคุณ" พูดเสร็จกด "พูดแล้ว ✓"',
      tour3t: 'ปุ่มลัด', tour3: 'Space เล่น, R ฟังซ้ำ, ← → เปลี่ยนประโยค, F เต็มจอ ปรับความเร็วได้ใน "ตั้งค่า"',
      skip: 'ข้าม', next_step: 'ถัดไป', finish: 'เสร็จ', help: '? วิธีใช้', lesson_done: 'ฝึกจบบทแล้ว! 🎉', again: 'ฝึกใหม่อีกครั้ง', only_stars: 'ฝึกเฉพาะที่บันทึก', stars_none: 'ยังไม่มีประโยคที่บันทึกในบทนี้',
      not_found: 'ไม่พบบทเรียนนี้', del_lesson: '🗑 ลบบทเรียน', del_confirm_hint: 'กดอีกครั้งเพื่อลบ', edit_lesson: '✏️ แก้ไขบทเรียน',
      stars_title: 'ที่บันทึกไว้', stars_p: 'คำศัพท์และประโยคที่บันทึกไว้ระหว่างฝึก เก็บไว้ในเบราว์เซอร์นี้เท่านั้น', words: 'คำศัพท์', sents: 'ประโยค',
      review: 'เริ่มทบทวน', show_ans: 'ดูคำตอบ', not_yet: 'ยังไม่คล่อง', know: 'จำได้', end_review: 'จบการทบทวน', review_done: 'ทบทวนเสร็จแล้ว!', empty_words: 'ยังไม่มีคำศัพท์ที่บันทึก แตะคำในบทเรียนแล้วกด "+ บันทึก"', empty_sents: 'ยังไม่มีประโยคที่บันทึก', export_csv: 'ส่งออก CSV', remove: 'ลบ', go_sentence: 'ไปที่ประโยค',
      footer1: 'ดูวิดีโอแล้วพูดตามทีละประโยค', footer2: 'วิดีโอเล่นผ่าน YouTube ลิขสิทธิ์เป็นของช่องต้นฉบับ พจนานุกรม: CC-CEDICT (CC BY-SA 4.0) พินอิน: pinyin-pro'
    }
  };
  ZS.lang = ZS.get('lang', (navigator.language || 'zh').slice(0, 2) === 'th' ? 'th' : ((navigator.language || '').slice(0, 2) === 'en' ? 'en' : 'zh'));
  if (!I18N[ZS.lang]) ZS.lang = 'zh';
  ZS.T = function (k, vars) {
    var s = (I18N[ZS.lang] && I18N[ZS.lang][k]) || I18N.zh[k] || k;
    if (vars) for (var v in vars) s = s.replace('{' + v + '}', vars[v]);
    return s;
  };
  ZS.applyI18n = function (root) {
    ZS.$$('[data-i]', root).forEach(function (el) { el.textContent = ZS.T(el.getAttribute('data-i')); });
    ZS.$$('[data-i-ph]', root).forEach(function (el) { el.placeholder = ZS.T(el.getAttribute('data-i-ph')); });
    ZS.$$('[data-i-title]', root).forEach(function (el) { el.title = ZS.T(el.getAttribute('data-i-title')); });
    document.documentElement.lang = ZS.lang === 'zh' ? 'zh-Hant' : ZS.lang;
  };

  /* ---------- themes ---------- */
  ZS.THEMES = [
    { k: 'blue', zh: '清爽藍', en: 'Sky', th: 'ฟ้า', c: '#2f7ae5', s: '#e8f1fd' },
    { k: 'teal', zh: '湖水青', en: 'Teal', th: 'เขียวน้ำทะเล', c: '#0f9b97', s: '#e2f5f4' },
    { k: 'green', zh: '森林綠', en: 'Forest', th: 'เขียว', c: '#2e8b57', s: '#e6f3eb' },
    { k: 'purple', zh: '薰衣紫', en: 'Lavender', th: 'ม่วง', c: '#7b5cd6', s: '#efeafb' },
    { k: 'pink', zh: '玫瑰粉', en: 'Rose', th: 'ชมพู', c: '#d94f86', s: '#fbe9f1' },
    { k: 'red', zh: '中國紅', en: 'Red', th: 'แดง', c: '#d23c32', s: '#fbe8e6' },
    { k: 'orange', zh: '橘子橘', en: 'Orange', th: 'ส้ม', c: '#e5761e', s: '#fdf0e4' },
    { k: 'yellow', zh: '芒果黃', en: 'Mango', th: 'เหลือง', c: '#c99200', s: '#fcf5dc' },
    { k: 'tea', zh: '奶茶米', en: 'Milk tea', th: 'ชานม', c: '#a0703f', s: '#f6eee4' },
    { k: 'gray', zh: '石墨灰', en: 'Graphite', th: 'เทา', c: '#4a5361', s: '#eceef1' }
  ];
  ZS.applyTheme = function (k) {
    var t = ZS.THEMES.filter(function (x) { return x.k === k; })[0] || ZS.THEMES[0];
    var r = document.documentElement.style;
    r.setProperty('--c', t.c); r.setProperty('--c-soft', t.s);
    ZS.set('theme', t.k);
  };
  ZS.applyTheme(ZS.get('theme', 'blue'));

  /* ---------- header & footer ---------- */
  ZS.renderChrome = function (active) {
    var h = ZS.$('#hdr');
    if (h) {
      var themeBtns = ZS.THEMES.map(function (t) {
        return '<button type="button" data-theme="' + t.k + '"><i style="background:' + t.c + '"></i>' + ZS.esc(t[ZS.lang] || t.zh) + '</button>';
      }).join('');
      h.innerHTML =
        '<div class="hdr-in">' +
        '<a class="logo" href="index.html"><span class="logo-mark">跟</span><span><b data-i="brand"></b><small data-i="tagline"></small></span></a>' +
        '<nav class="mainnav">' +
        '<a href="index.html" class="' + (active === 'home' ? 'on' : '') + '" data-i="nav_lessons"></a>' +
        '<a href="stars.html" class="' + (active === 'stars' ? 'on' : '') + '" data-i="nav_stars"></a>' +
        '<a href="create.html" class="nav-cta ' + (active === 'create' ? 'on' : '') + '" data-i="nav_create"></a>' +
        '</nav>' +
        '<div class="hdr-tools">' +
        '<div class="dd"><button type="button" class="dd-btn" data-dd="lang">文/A/ก ▾</button><div class="dd-menu" id="dd-lang">' +
        '<button type="button" data-lang="zh">中文</button><button type="button" data-lang="en">English</button><button type="button" data-lang="th">ไทย</button></div></div>' +
        '<div class="dd"><button type="button" class="dd-btn" data-dd="theme"><span data-i="theme"></span> ▾</button><div class="dd-menu dd-theme" id="dd-theme">' + themeBtns + '</div></div>' +
        '</div></div>';
      h.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.dd) { var m = ZS.$('#dd-' + b.dataset.dd); var open = m.classList.contains('open'); ZS.$$('.dd-menu.open').forEach(function (x) { x.classList.remove('open'); }); if (!open) m.classList.add('open'); return; }
        if (b.dataset.theme) { ZS.applyTheme(b.dataset.theme); ZS.$$('.dd-menu.open').forEach(function (x) { x.classList.remove('open'); }); return; }
        if (b.dataset.lang) { ZS.set('lang', b.dataset.lang); location.reload(); }
      });
      document.addEventListener('click', function (e) { if (!e.target.closest('.dd')) ZS.$$('.dd-menu.open').forEach(function (x) { x.classList.remove('open'); }); });
    }
    var f = ZS.$('#ftr');
    if (f) f.innerHTML = '<div class="ftr-in"><b data-i="brand"></b> · <span data-i="footer1"></span><br><small data-i="footer2"></small></div>';
    ZS.applyI18n();
  };

  /* ---------- toast ---------- */
  ZS.toast = function (msg) {
    var t = ZS.$('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 2200);
  };

  /* ---------- lessons ---------- */
  ZS.loadLessons = function () {
    return fetch('data/lessons.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).catch(function () { return { lessons: [] }; })
      .then(function (d) {
        var pub = (d.lessons || []).map(function (l) { l._public = true; return l; });
        var mine = ZS.get('my_lessons', []).map(function (l) { l._mine = true; return l; });
        return { pub: pub, mine: mine, all: mine.concat(pub) };
      });
  };
  ZS.saveMyLesson = function (lesson) {
    var mine = ZS.get('my_lessons', []).filter(function (l) { return l.id !== lesson.id; });
    var clean = JSON.parse(JSON.stringify(lesson)); delete clean._mine; delete clean._public;
    mine.unshift(clean); ZS.set('my_lessons', mine);
  };
  ZS.deleteMyLesson = function (id) { ZS.set('my_lessons', ZS.get('my_lessons', []).filter(function (l) { return l.id !== id; })); };
  ZS.LEVELS = ['lv_0', 'lv_1', 'lv_2', 'lv_3'];
  ZS.CATS = ['drama', 'song', 'podcast', 'learning', 'daily'];

  /* ---------- traditional → simplified (for pinyin accuracy) ---------- */
  var t2s = null;
  ZS.ready = fetch('data/t2s.json').then(function (r) { return r.json(); }).then(function (m) { t2s = m; }).catch(function () { t2s = {}; });
  ZS.toSimp = function (s) { return Array.from(s).map(function (c) { return (t2s && t2s[c]) || c; }).join(''); };

  /* ---------- segmentation + pinyin ---------- */
  var seg = null;
  try { seg = new Intl.Segmenter('zh', { granularity: 'word' }); } catch (e) { seg = null; }
  ZS.isHan = function (s) { return /[\u3400-\u9fff\uf900-\ufaff]/.test(s); };
  /* returns [{w, py, han}] — py is space-joined tone-mark pinyin for the word */
  ZS.analyze = function (text, fixedWords) {
    text = String(text || '');
    var chars = Array.from(text);
    var pys = [];
    if (window.pinyinPro) {
      try {
        var all = window.pinyinPro.pinyin(ZS.toSimp(text), { type: 'all' });
        var arr = Array.from(ZS.toSimp(text));
        // pinyin-pro returns one item per char
        if (all.length === arr.length) pys = all.map(function (o) { return o.isZh ? o.pinyin : ''; });
      } catch (e) {}
    }
    var parts = [];
    if (fixedWords && fixedWords.length) {
      parts = fixedWords.slice();
    } else if (seg) {
      for (var it = seg.segment(text)[Symbol.iterator](), r = it.next(); !r.done; r = it.next()) parts.push(r.value.segment);
    } else {
      parts = chars;
    }
    var out = [], ci = 0;
    parts.forEach(function (p) {
      var n = Array.from(p).length, py = [];
      for (var i = 0; i < n; i++) if (pys[ci + i]) py.push(pys[ci + i]);
      ci += n;
      if (/^\s+$/.test(p)) { out.push({ w: p, py: '', han: false, space: true }); return; }
      out.push({ w: p, py: py.join(' '), han: ZS.isHan(p) });
    });
    return out;
  };
  ZS.pinyinOf = function (text) {
    if (!window.pinyinPro) return '';
    try { return window.pinyinPro.pinyin(ZS.toSimp(text), { nonZh: 'consecutive' }); } catch (e) { return ''; }
  };

  /* ---------- dictionary (CC-CEDICT shards) ---------- */
  var shards = {};
  var TONES = { a: 'āáǎàa', e: 'ēéěèe', i: 'īíǐìi', o: 'ōóǒòo', u: 'ūúǔùu', 'ü': 'ǖǘǚǜü' };
  ZS.numToMark = function (py) {
    return py.split(' ').map(function (syl) {
      var m = syl.match(/^([a-zA-Zü:]+)([1-5])$/); if (!m) return syl.replace('u:', 'ü');
      var s = m[1].replace(/u:/g, 'ü').replace(/v/g, 'ü'), t = +m[2] - 1;
      if (t === 4) return s;
      var low = s.toLowerCase(), idx = -1;
      if (low.indexOf('a') >= 0) idx = low.indexOf('a');
      else if (low.indexOf('e') >= 0) idx = low.indexOf('e');
      else if (low.indexOf('ou') >= 0) idx = low.indexOf('o');
      else { for (var i = low.length - 1; i >= 0; i--) if ('aeiouü'.indexOf(low[i]) >= 0) { idx = i; break; } }
      if (idx < 0) return s;
      var ch = low[idx], rep = TONES[ch] ? TONES[ch][t] : ch;
      if (s[idx] !== low[idx]) rep = rep.toUpperCase();
      return s.slice(0, idx) + rep + s.slice(idx + 1);
    }).join(' ');
  };
  ZS.lookup = function (word) {
    var cp = word.codePointAt(0), n = cp % 128;
    var p = shards[n] || (shards[n] = fetch('data/dict/' + n + '.json').then(function (r) { return r.json(); }).catch(function () { return {}; }));
    return p.then(function (d) {
      var v = d[word]; if (!v) return null;
      return v.split('||').map(function (e) { var a = e.split('\t'); return { py: ZS.numToMark(a[0]), def: a[1] || '' }; });
    });
  };

  /* ---------- text-to-speech ---------- */
  var voice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices();
    var pref = ZS.get('voice', '');
    voice = vs.filter(function (v) { return v.name === pref; })[0] ||
      vs.filter(function (v) { return /zh[-_]TW/i.test(v.lang); })[0] ||
      vs.filter(function (v) { return /zh[-_]CN/i.test(v.lang); })[0] ||
      vs.filter(function (v) { return /^zh/i.test(v.lang) || /cmn/i.test(v.lang); })[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  ZS.zhVoices = function () { return window.speechSynthesis ? speechSynthesis.getVoices().filter(function (v) { return /^(zh|cmn|yue)/i.test(v.lang); }) : []; };
  ZS.setVoice = function (name) { ZS.set('voice', name); pickVoice(); };
  ZS.speak = function (text, rate, onend) {
    if (!window.speechSynthesis) { if (onend) setTimeout(onend, 600); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = voice ? voice.lang : 'zh-TW'; if (voice) u.voice = voice;
    u.rate = rate || 1;
    var done = false, guard = null;
    var fin = function () { if (done) return; done = true; clearTimeout(guard); if (onend) onend(); };
    u.onend = fin; u.onerror = fin;
    speechSynthesis.speak(u);
    // safety net: some browsers never fire onend (no voice installed, tab in background)
    guard = setTimeout(fin, (Array.from(text).length * 0.45 / (rate || 1) + 3) * 1000);
    return u;
  };
  ZS.stopSpeak = function () { if (window.speechSynthesis) speechSynthesis.cancel(); };

  /* ---------- saved words / sentences ---------- */
  ZS.words = function () { return ZS.get('words', []); };
  ZS.hasWord = function (w) { return ZS.words().some(function (x) { return x.w === w; }); };
  ZS.addWord = function (o) { var a = ZS.words().filter(function (x) { return x.w !== o.w; }); o.at = Date.now(); o.box = 0; a.unshift(o); ZS.set('words', a); };
  ZS.removeWord = function (w) { ZS.set('words', ZS.words().filter(function (x) { return x.w !== w; })); };
  ZS.sents = function () { return ZS.get('sents', []); };
  ZS.isStar = function (lid, i) { return ZS.sents().some(function (x) { return x.lid === lid && x.i === i; }); };
  ZS.toggleStar = function (o) {
    var a = ZS.sents(), has = a.some(function (x) { return x.lid === o.lid && x.i === o.i; });
    a = has ? a.filter(function (x) { return !(x.lid === o.lid && x.i === o.i); }) : [Object.assign({ at: Date.now() }, o)].concat(a);
    ZS.set('sents', a); return !has;
  };

  /* ---------- daily goal ---------- */
  ZS.bumpDaily = function () {
    var d = ZS.get('daily', {}); var k = ZS.today(); d = d.day === k ? d : { day: k, n: 0 }; d.n++; ZS.set('daily', d); return d.n;
  };
  ZS.dailyCount = function () { var d = ZS.get('daily', {}); return d.day === ZS.today() ? d.n : 0; };
  ZS.DAILY_GOAL = 20;

  /* ---------- YouTube ---------- */
  ZS.ytId = function (url) {
    url = String(url || '').trim();
    if (/^[\w-]{11}$/.test(url)) return url;
    var m = url.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
    return m ? m[1] : '';
  };
  var ytPromise = null;
  ZS.loadYT = function () {
    if (ytPromise) return ytPromise;
    ytPromise = new Promise(function (res) {
      if (window.YT && window.YT.Player) return res(window.YT);
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (prev) prev(); res(window.YT); };
      var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
    });
    return ytPromise;
  };

  ZS.download = function (name, text, type) {
    var b = new Blob([text], { type: type || 'text/plain;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
})();
