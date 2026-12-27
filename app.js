/* حروفي — منطق الموقع */
(function () {
  'use strict';

  var AR = window.AR_LETTERS || [];
  var EN = window.EN_LETTERS || [];
  var app = document.getElementById('app');

  /* ---------- speech ---------- */
  var synth = window.speechSynthesis || null;
  var voices = [];
  function refreshVoices() {
    try { voices = synth ? (synth.getVoices() || []) : []; } catch (e) { voices = []; }
  }
  if (synth) {
    refreshVoices();
    try { synth.onvoiceschanged = refreshVoices; } catch (e) {}
    if (typeof synth.addEventListener === 'function') {
      try { synth.addEventListener('voiceschanged', refreshVoices); } catch (e) {}
    }
  }
  function norm(l) { return String(l || '').toLowerCase().replace(/_/g, '-'); }
  function pickVoice(lang) {
    if (!voices.length) refreshVoices();
    var target = norm(lang), base = target.split('-')[0];
    var v = null, i;
    for (i = 0; i < voices.length; i++) { if (norm(voices[i].lang) === target) { v = voices[i]; break; } }
    if (!v) { for (i = 0; i < voices.length; i++) { if (norm(voices[i].lang).split('-')[0] === base) { v = voices[i]; break; } } }
    return v;
  }
  function hasVoice(lang) { return !!pickVoice(lang); }
  function speak(text, lang, rate) {
    if (!synth) return false;
    try {
      synth.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      var v = pickVoice(lang);
      if (v) u.voice = v;
      u.rate = rate || 0.85;
      u.pitch = 1.05;
      u.volume = 1;
      synth.speak(u);
      return true;
    } catch (e) { return false; }
  }
  function voiceNote(lang) {
    if (!synth) return '<div class="note">المتصفح ده مش بيدعم النطق الصوتي.</div>';
    if (!hasVoice(lang)) {
      return '<div class="note">مفيش صوت ' + (lang.indexOf('ar') === 0 ? 'عربي' : 'إنجليزي') + ' متسطّب على الجهاز ده. لو مسمعتش حاجة، جرّب من متصفح تاني أو من إعدادات الجهاز.</div>';
    }
    return '';
  }

  /* ---------- helpers ---------- */
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function shuffle(a) {
    var r = a.slice(), i, j, t;
    for (i = r.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = r[i]; r[i] = r[j]; r[j] = t; }
    return r;
  }
  function setHTML(node, html) { node.innerHTML = html; }

  /* ---------- home ---------- */
  function renderHome() {
    setHTML(app,
      '<section class="hero">' +
        '<h1>حروفي 📚</h1>' +
        '<p>اتعلّم الحروف العربية والإنجليزية بالصوت والشكل واللعبة</p>' +
      '</section>' +
      '<section class="home-grid">' +
        '<a class="big-card card-ar" href="#/ar"><span class="ico">أ</span><span class="txt"><strong>الحروف العربية</strong><span>٢٨ حرف · بأشكالها وصوتها</span></span></a>' +
        '<a class="big-card card-en" href="#/en" dir="ltr"><span class="ico">A</span><span class="txt"><strong>English Letters</strong><span>26 letters · sound &amp; words</span></span></a>' +
        '<a class="big-card card-game" href="#/game"><span class="ico">🎯</span><span class="txt"><strong>اللعبة</strong><span>اسمع الحرف واختار الصح · اجمع النجوم</span></span></a>' +
      '</section>');
  }

  /* ---------- arabic grid ---------- */
  function renderArGrid() {
    var cards = AR.map(function (x, i) {
      return '<a class="lcard c' + (i % 5) + '" href="#/ar/' + encodeURIComponent(x.l) + '">' +
        '<span class="g">' + esc(x.l) + '</span>' +
        '<span class="n">' + esc(x.name) + '</span></a>';
    }).join('');
    setHTML(app,
      '<div class="sec-head"><h2>الحروف العربية</h2><span class="hint">٢٨ حرف · اضغط على أي حرف</span></div>' +
      '<div class="grid">' + cards + '</div>');
  }

  /* ---------- arabic letter ---------- */
  function renderArLetter(letter) {
    var idx = -1, i;
    for (i = 0; i < AR.length; i++) { if (AR[i].l === letter) { idx = i; break; } }
    if (idx < 0) { location.hash = '#/ar'; return; }
    var x = AR[idx];
    var prev = AR[(idx - 1 + AR.length) % AR.length];
    var next = AR[(idx + 1) % AR.length];
    var labels = ['في الأول', 'في الوسط', 'في الآخر', 'لوحده'];
    var cells = '';
    // forms order in data: [isolated, initial, medial, final]
    var forms = x.forms;
    var pairs = [[forms[1], 'في الأول'], [forms[2], 'في الوسط'], [forms[3], 'في الآخر'], [forms[0], 'لوحده']];
    pairs.forEach(function (p) {
      cells += '<div class="form-cell"><div class="fg">' + esc(p[0]) + '</div><div class="fl">' + p[1] + '</div></div>';
    });
    setHTML(app,
      '<div class="detail">' +
        '<div class="detail-top">' +
          '<div class="huge">' + esc(x.l) + '</div>' +
          '<div class="name">' + esc(x.name) + '</div>' +
        '</div>' +
        '<div class="btn-row">' +
          '<button class="btn say" data-say="' + esc(x.name) + '" data-lang="ar-SA">🔊 اسم الحرف</button>' +
          '<button class="btn play" data-say="' + esc(x.word) + '" data-lang="ar-SA">🔊 الكلمة</button>' +
        '</div>' +
        voiceNote('ar-SA') +
        '<div class="forms"><h3>أشكال الحرف</h3><div class="forms-grid">' + cells + '</div></div>' +
        '<div class="example">' +
          '<div class="em">' + x.emoji + '</div>' +
          '<div class="w">' + esc(x.word) + '</div>' +
          '<div class="wl">كلمة تبدأ بحرف ' + esc(x.name) + '</div>' +
        '</div>' +
        '<div class="pager">' +
          '<a class="btn ghost" href="#/ar/' + encodeURIComponent(prev.l) + '">→ السابق</a>' +
          '<a class="btn ghost" href="#/ar">كل الحروف</a>' +
          '<a class="btn ghost" href="#/ar/' + encodeURIComponent(next.l) + '">التالي ←</a>' +
        '</div>' +
      '</div>');
  }

  /* ---------- english grid ---------- */
  function renderEnGrid() {
    var cards = EN.map(function (x, i) {
      return '<a class="lcard c' + (i % 5) + '" href="#/en/' + x.l + '" dir="ltr">' +
        '<span class="g">' + x.l + x.l.toLowerCase() + '</span>' +
        '<span class="n">' + esc(x.word) + '</span></a>';
    }).join('');
    setHTML(app,
      '<div class="sec-head" dir="ltr"><h2>English Letters</h2><span class="hint">A–Z · tap a letter</span></div>' +
      '<div class="grid">' + cards + '</div>');
  }

  /* ---------- english letter ---------- */
  function renderEnLetter(letter) {
    letter = String(letter || '').toUpperCase();
    var idx = -1, i;
    for (i = 0; i < EN.length; i++) { if (EN[i].l === letter) { idx = i; break; } }
    if (idx < 0) { location.hash = '#/en'; return; }
    var x = EN[idx];
    var prev = EN[(idx - 1 + EN.length) % EN.length];
    var next = EN[(idx + 1) % EN.length];
    setHTML(app,
      '<div class="detail" dir="ltr">' +
        '<div class="detail-top">' +
          '<div class="huge" dir="ltr">' + x.l + ' ' + x.l.toLowerCase() + '</div>' +
          '<div class="name" dir="ltr">' + x.l + '</div>' +
        '</div>' +
        '<div class="btn-row">' +
          '<button class="btn say" data-say="' + x.l + '" data-lang="en-US">🔊 Letter</button>' +
          '<button class="btn play" data-say="' + esc(x.word) + '" data-lang="en-US">🔊 Word</button>' +
        '</div>' +
        voiceNote('en-US') +
        '<div class="example">' +
          '<div class="em">' + x.emoji + '</div>' +
          '<div class="w">' + esc(x.word) + '</div>' +
          '<div class="wl">' + x.l + ' is for ' + esc(x.word) + '</div>' +
        '</div>' +
        '<div class="pager" dir="ltr">' +
          '<a class="btn ghost" href="#/en/' + prev.l + '">← ' + prev.l + '</a>' +
          '<a class="btn ghost" href="#/en">All letters</a>' +
          '<a class="btn ghost" href="#/en/' + next.l + '">' + next.l + ' →</a>' +
        '</div>' +
      '</div>');
  }

  /* ---------- game ---------- */
  var G = { lang: 'ar', round: 0, total: 10, stars: 0, correct: null, options: [], locked: false, pool: [] };

  function renderGameMenu() {
    setHTML(app,
      '<div class="game-wrap">' +
        '<div class="game-head"><h2 style="margin:0">🎯 اللعبة</h2></div>' +
        '<p style="color:var(--ink-soft);font-weight:700;margin-top:4px">اسمع الحرف واختار الشكل الصح من ٤ اختيارات. كل إجابة صح = نجمة ⭐</p>' +
        '<div class="home-grid" style="margin-top:14px">' +
          '<a class="big-card card-ar" href="#/game/ar"><span class="ico">أ</span><span class="txt"><strong>لعبة عربي</strong><span>٢٨ حرف</span></span></a>' +
          '<a class="big-card card-en" href="#/game/en" dir="ltr"><span class="ico">A</span><span class="txt"><strong>English game</strong><span>A–Z</span></span></a>' +
        '</div>' +
      '</div>');
  }

  function startGame(lang) {
    G = { lang: lang, round: 0, total: 10, stars: 0, correct: null, options: [], locked: false, pool: [] };
    var src = lang === 'ar' ? AR : EN;
    G.pool = shuffle(src.map(function (x) { return x.l; }));
    nextRound();
  }

  function nextRound() {
    if (G.round >= G.total) { renderGameResult(); return; }
    G.round++;
    G.locked = false;
    var src = G.lang === 'ar' ? AR : EN;
    var pick = G.pool[(G.round - 1) % G.pool.length];
    var others = shuffle(src.map(function (x) { return x.l; }).filter(function (l) { return l !== pick; })).slice(0, 3);
    G.correct = pick;
    G.options = shuffle(others.concat([pick]));

    var optsHtml = G.options.map(function (l, i) {
      return '<button class="opt c' + (i % 5) + '" data-opt="' + esc(l) + '"' + (G.lang === 'en' ? ' dir="ltr"' : '') + '>' + esc(l) + '</button>';
    }).join('');

    var prompt = G.lang === 'ar' ? 'اسمع الحرف واختار الصح' : 'Listen and pick the letter';
    setHTML(app,
      '<div class="game-wrap">' +
        '<div class="game-head">' +
          '<a class="btn ghost" href="#/game" style="min-height:44px;padding:10px 16px;font-size:16px">رجوع</a>' +
          '<div class="score">⭐ ' + G.stars + ' &nbsp;·&nbsp; ' + G.round + '/' + G.total + '</div>' +
        '</div>' +
        '<div class="q">' +
          '<p>' + prompt + '</p>' +
          '<button class="speaker" id="playBtn" aria-label="اسمع الحرف">🔊</button>' +
        '</div>' +
        '<div class="options">' + optsHtml + '</div>' +
        '<div class="feedback" id="fb"></div>' +
      '</div>');

    // audio: attempt to speak (may be blocked before a user gesture; the button always works)
    setTimeout(function () { playCurrent(); }, 120);
  }

  function playCurrent() {
    if (!G.correct) return;
    if (G.lang === 'ar') {
      var item = AR.filter(function (x) { return x.l === G.correct; })[0];
      speak(item ? item.name : G.correct, 'ar-SA', 0.8);
    } else {
      speak(G.correct, 'en-US', 0.75);
    }
  }

  function answer(choice, btn) {
    if (G.locked) return;
    G.locked = true;
    var fb = document.getElementById('fb');
    var btns = app.querySelectorAll('.opt');
    var i;
    if (choice === G.correct) {
      G.stars++;
      btn.classList.add('correct');
      if (fb) fb.innerHTML = 'برافو! ⭐ ' + ['ممتاز!', 'عظيم!', 'صح كده!', 'شاطر!', 'جامد!'][Math.floor(Math.random() * 5)];
      speak(G.lang === 'ar' ? 'برافو' : 'Great job', G.lang === 'ar' ? 'ar-SA' : 'en-US', 1);
      setTimeout(function () { nextRound(); }, 950);
    } else {
      btn.classList.add('wrong');
      for (i = 0; i < btns.length; i++) {
        if (btns[i].getAttribute('data-opt') === G.correct) { btns[i].classList.add('correct'); }
      }
      if (fb) fb.innerHTML = 'الصح هو ' + esc(G.correct) + ' — حاول تاني 💪';
      setTimeout(function () { nextRound(); }, 1500);
    }
  }

  function renderGameResult() {
    var stars = '';
    var n = Math.max(1, Math.round((G.stars / G.total) * 3));
    for (var i = 0; i < 3; i++) { stars += i < n ? '⭐' : '☆'; }
    setHTML(app,
      '<div class="game-wrap result">' +
        '<h2>خلصت اللعبة! 🎉</h2>' +
        '<div class="stars">' + stars + '</div>' +
        '<p style="font-size:clamp(20px,5vw,26px);font-weight:900">جبت ' + G.stars + ' من ' + G.total + '</p>' +
        '<div class="btn-row">' +
          '<button class="btn play" id="again">العب تاني 🔁</button>' +
          '<a class="btn ghost" href="#/game">اختيار لعبة تانية</a>' +
        '</div>' +
      '</div>');
    var again = document.getElementById('again');
    if (again) again.addEventListener('click', function () { startGame(G.lang); });
  }

  /* ---------- routing ---------- */
  function route() {
    var h = decodeURIComponent((location.hash || '').replace(/^#/, '')) || '/';
    var parts = h.split('/').filter(function (p) { return p !== ''; });
    window.scrollTo(0, 0);
    if (parts.length === 0) { renderHome(); return; }
    if (parts[0] === 'ar') {
      if (parts[1]) renderArLetter(parts[1]); else renderArGrid();
      return;
    }
    if (parts[0] === 'en') {
      if (parts[1]) renderEnLetter(parts[1]); else renderEnGrid();
      return;
    }
    if (parts[0] === 'game') {
      if (parts[1] === 'ar' || parts[1] === 'en') startGame(parts[1]); else renderGameMenu();
      return;
    }
    renderHome();
  }

  /* ---------- global handlers ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var sayBtn = t.closest ? t.closest('[data-say]') : null;
    if (sayBtn) {
      e.preventDefault();
      speak(sayBtn.getAttribute('data-say'), sayBtn.getAttribute('data-lang') || 'ar-SA', 0.8);
      return;
    }
    var playBtn = t.closest ? t.closest('#playBtn') : null;
    if (playBtn) { e.preventDefault(); playCurrent(); return; }
    var opt = t.closest ? t.closest('[data-opt]') : null;
    if (opt) { e.preventDefault(); answer(opt.getAttribute('data-opt'), opt); return; }
  });

  window.addEventListener('hashchange', route);
  route();
})();
