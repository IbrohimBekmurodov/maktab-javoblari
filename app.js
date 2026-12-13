/* Maktab Javoblari - small hash-router SPA. No frameworks, no ads. */
(function () {
  'use strict';

  var DATA = window.__DATA__ || { generated: '', grades: [], cats: [], assessments: [] };

  var app = document.getElementById('app');
  var CAT = new Map();
  var ASSESS = new Map();
  var QINDEX = new Map();

  (DATA.cats || []).forEach(function (c) {
    CAT.set(ckey(c.type, c.id), c);
    (c.assessments || []).forEach(function (a) {
      (a.questions || []).forEach(function (q, i) {
        QINDEX.set(ckey(c.type, q.id), { cat: c, exam: a, q: q, index: i });
      });
    });
  });

  (DATA.assessments || []).forEach(function (a) {
    ASSESS.set(ckey(a.type, a.id), a);
  });

  var ICONS = {
    'Matematika': '\u2797',
    'Ingliz tili': '\uD83C\uDDEC\uD83C\uDDE7',
    'Rus tili': '\uD83C\uDDF7\uD83C\uDDFA',
    'Nemis tili': '\uD83C\uDDE9\uD83C\uDDEA',
    'Fransuz tili': '\uD83C\uDDEB\uD83C\uDDF7',
    'Ona tili': '\uD83D\uDCD6',
    'Adabiyot': '\uD83D\uDCDA',
    'Biologiya': '\uD83E\uDDEC',
    'Geografiya': '\uD83C\uDF0D',
    'Tarix': '\uD83C\uDFDB\uFE0F',
    'Fizika': '\u269B\uFE0F',
    'Kimyo': '\uD83E\uDDEA',
    'Informatika': '\uD83D\uDCBB',
    'Tabiiy fanlar': '\uD83C\uDF31',
    'Tarbiya': '\uD83E\uDD1D',
    'Musiqa': '\uD83C\uDFB5',
    'Tasviriy san`at': '\uD83C\uDFA8',
    'Texnologiya': '\uD83D\uDD27',
    'Jismoniy tarbiya': '\u26BD',
    'Chizmachilik': '\uD83D\uDCD0'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function typeLabel(t) { return t === 'bsb' ? 'BSB' : 'CHSB'; }
  function qLabel(q) { return q ? q + '-chorak' : 'chorak noma\'lum'; }
  function ckey(type, id) { return String(type) + ':' + Number(id); }
  function catById(type, id) { return CAT.get(ckey(type, id)); }
  function isBuilt(type, id) {
    var c = CAT.get(ckey(type, id));
    return !!(c && c.assessments && c.assessments.length);
  }

  function currentYear() {
    var d = new Date();
    var y = d.getMonth() + 1 >= 9 ? d.getFullYear() : d.getFullYear() - 1;
    return y + '-' + (y + 1);
  }

  function isNew(a) {
    if (!a.added) return false;
    var d = new Date(a.added + 'T00:00:00');
    if (isNaN(d.getTime())) return false;
    return (Date.now() - d.getTime()) < 10 * 86400000;
  }

  function stats() {
    var a = 0, q = 0, subs = new Set();
    (DATA.cats || []).forEach(function (c) {
      a += c.assessments.length;
      subs.add(c.grade + '|' + c.subject);
      c.assessments.forEach(function (x) { q += x.questions.length; });
    });
    return { assessments: a, questions: q, subjects: subs.size };
  }

  function gradeHas(g) {
    return g.subjects.some(function (s) {
      return (s.cats.chsb && isBuilt('chsb', s.cats.chsb)) || (s.cats.bsb && isBuilt('bsb', s.cats.bsb));
    });
  }

  function crumbs(items) {
    var all = [['Bosh sahifa', '#/']].concat(items);
    return '<div class="breadcrumbs">' + all.map(function (it, i) {
      var sep = i ? '<span class="sep">/</span>' : '';
      return sep + (it[1] ? '<a href="' + it[1] + '">' + esc(it[0]) + '</a>' : '<span>' + esc(it[0]) + '</span>');
    }).join('') + '</div>';
  }

  function pill(text, cls) {
    return '<span class="pill ' + (cls || '') + '">' + esc(text) + '</span>';
  }

  function media(src, alt) {
    return '<figure class="media"><img data-zoom src="' + esc(src) + '" alt="' + esc(alt || 'Rasm') + '" loading="lazy"></figure>';
  }

  function notFound() {
    return '<div class="wrap page-head">' +
      '<div class="empty"><b>Sahifa topilmadi</b>Havola eskirgan yoki ma\'lumot hali yuklanmagan bo\'lishi mumkin.' +
      '<p><a class="btn" href="#/">Bosh sahifaga qaytish</a></p></div></div>';
  }

  /* ---------------- cards ---------------- */

  function examCard(a, cat) {
    var grade = cat ? cat.grade : a.grade;
    var subject = cat ? cat.subject : a.subject;
    var atype = a.type || (cat && cat.type) || 'chsb';
    var num = a.n ? esc(a.n) : typeLabel(atype);
    var text = (a.title + ' ' + a.code + ' ' + (a.variant || '') + ' ' + subject + ' ' + grade).toLowerCase();

    return '<a class="exam-card q' + (a.q || 0) + '" href="#/a/' + atype + '/' + a.id + '" title="' + esc(a.title) + '"' +
      ' data-card data-q="' + (a.q || 0) + '" data-year="' + esc(a.year) + '" data-text="' + esc(text) + '">' +
      '<span class="exam-num"><b>' + num + '</b><span>' + typeLabel(atype) + '</span></span>' +
      '<span class="exam-body">' +
      '<span class="exam-title">' + esc(a.code) + (a.demo ? ' <span class="tag-demo">demo</span>' : '') +
      (isNew(a) ? ' <span class="tag-new">yangi</span>' : '') + '</span>' +
      '<span class="exam-meta">' +
      '<span>' + esc(grade) + '-sinf</span>' +
      '<span>' + esc(subject) + '</span>' +
      '<span>' + esc(a.year) + '</span>' +
      (a.variant ? '<span>' + esc(a.variant) + '</span>' : '') +
      (a.mode ? '<span>' + esc(a.mode) + '</span>' : '') +
      (a.smena ? '<span>' + esc(a.smena) + '</span>' : '') +
      '</span></span>' +
      '<span class="exam-side">' +
      '<span class="qbadge q' + (a.q || 0) + '">' + esc(qLabel(a.q)) + '</span>' +
      '<span class="exam-count">' + (a.questions ? a.questions.length : a.count || 0) + ' savol</span>' +
      '</span></a>';
  }

  function subjectCard(s, grade) {
    var actions = '';
    var builtAny = false;
    ['chsb', 'bsb'].forEach(function (t) {
      var id = s.cats[t];
      if (!id) return;
      if (isBuilt(t, id)) {
        builtAny = true;
        actions += '<a class="btn btn-sm btn-' + t + '" href="#/s/' + t + '/' + id + '">' + typeLabel(t) + '</a>';
      }
    });

    var count = 0;
    ['chsb', 'bsb'].forEach(function (t) {
      var c = isBuilt(t, s.cats[t]) ? catById(t, s.cats[t]) : null;
      if (c) count += c.assessments.length;
    });

    var inner = '<span class="subject-icon" aria-hidden="true">' + (ICONS[s.name] || '\uD83D\uDCD8') + '</span>' +
      '<span class="subject-body"><span class="subject-name">' + esc(s.name) + '</span>' +
      '<span class="subject-sub">' + (builtAny ? count + ' ta variant' : 'hali yig\'ilmagan') + '</span></span>' +
      '<span class="subject-actions">' + actions + '</span>';

    if (!builtAny) {
      return '<div class="card subject-card is-empty">' + inner + '</div>';
    }
    return '<div class="card subject-card">' + inner + '</div>';
  }

  /* ---------------- views ---------------- */

  function viewHome() {
    var st = stats();
    var cy = currentYear();
    var latest = (DATA.assessments || []).slice().sort(function (a, b) {
      var ad = a.added || '', bd = b.added || '';
      if (ad !== bd) { return ad < bd ? 1 : -1; }
      return b.id - a.id;
    }).slice(0, 6);

    var chips = DATA.grades.map(function (g) {
      return gradeHas(g)
        ? '<a class="grade-chip" href="#/g/' + g.grade + '">' + g.grade + '-sinf</a>'
        : '<span class="grade-chip is-disabled" title="Hali yig\'ilmagan">' + g.grade + '-sinf</span>';
    }).join('');

    var latestHtml = latest.length
      ? '<div class="exam-list">' + latest.map(function (a) { return examCard(a, null); }).join('') + '</div>'
      : '<div class="empty"><b>Hali ma\'lumot yo\'q</b>Build skriptini ishga tushiring.</div>';

    return '<section class="hero"><div class="wrap">' +
      '<span class="eyebrow">Reklamasiz \u00b7 Bepul \u00b7 Yangi variantlar avtomatik</span>' +
      '<h1>BSB va CHSB javoblari \u2014 <em>chiroyli va toza</em></h1>' +
      '<p>Maktabdagi nazorat ishlarining savollari va yechimlari. Ortiqcha reklama, chiroyli dizayn va barcha variantlar bir joyda. Har bir variant nomi va choragi bo\'yicha avtomatik ranglanadi.</p>' +
      '<div class="grade-row">' + chips + '</div>' +
      '<div class="searchbox">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.2-3.2"></path></svg>' +
      '<input type="search" autocomplete="off" placeholder="Variant qidirish: 4-BSB, 2-chorak, Matematika..." data-global-search aria-label="Qidirish">' +
      '<div class="search-results" data-search-results></div>' +
      '</div>' +
      '</div></section>' +
      '<div class="wrap">' +
      '<div class="stats">' +
      '<div class="stat"><b>' + st.assessments + '</b><span>ta variant</span></div>' +
      '<div class="stat"><b>' + st.questions + '</b><span>ta savol va yechim</span></div>' +
      '<div class="stat"><b>' + st.subjects + '</b><span>ta fan \u00b7 ' + cy + '</span></div>' +
      '</div>' +

      '<section class="section"><div class="section-head"><div><h2>Sinflar</h2><p>O\'z sinfingizni tanlang</p></div></div>' +
      '<div class="grid grade-grid">' + DATA.grades.map(function (g) {
        if (!gradeHas(g)) {
          return '<div class="card grade-card" style="opacity:.55"><b>' + g.grade + '</b><span>hali yig\'ilmagan</span></div>';
        }
        return '<a class="card grade-card" href="#/g/' + g.grade + '"><b>' + g.grade + '</b><span>' + g.subjects.length + ' ta fan</span></a>';
      }).join('') + '</div></section>' +

      '<section class="section"><div class="section-head"><div><h2>Yangi qo\'shilganlar</h2><p>Manba saytda yangi chiqqan variantlar avtomatik shu yerda paydo bo\'ladi</p></div></div>' +
      latestHtml + '</section>' +

      '<section class="section"><div class="section-head"><div><h2>Qanday ishlaydi?</h2><p>Uch qadamda kerakli yechimni toping</p></div></div>' +
      '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">' +
      '<div class="card" style="padding:18px"><b>1. Sinfni tanlang</b><p class="muted">5-dan 11-sinfgacha. Har bir sinf uchun fanlar ro\'yxati bor.</p></div>' +
      '<div class="card" style="padding:18px"><b>2. Variantni toping</b><p class="muted">Fan, chorak va variant raqami bo\'yicha filtrlang. Ranglar chorakni bildiradi.</p></div>' +
      '<div class="card" style="padding:18px"><b>3. Yechimni ko\'ring</b><p class="muted">Savol rasmini kattalashtiring, yechimni esa faqat o\'zingiz urinib ko\'rgandan keyin oching.</p></div>' +
      '</div></section>' +

      '<div class="notice"><div><strong>Eslatma:</strong> bu mustaqil, reklamasiz ko\'rinish. Materiallar test-uz.ru saytidan olinadi; mualliflik huquqi manba saytga tegishli.</div></div>' +
      '</div>';
  }

  function viewGrade(grade) {
    var gd = null;
    (DATA.grades || []).forEach(function (g) { if (g.grade === grade) gd = g; });
    if (!gd) return notFound();

    var sections = '<section class="section"><div class="section-head"><div><h2>Fanlar</h2>' +
      '<p>' + gd.subjects.length + ' ta fan \u00b7 kerakli nazorat turini tanlang</p></div></div>' +
      '<div class="grid subject-grid">' + gd.subjects.map(function (s) { return subjectCard(s, grade); }).join('') + '</div></section>';

    return '<div class="wrap page-head fade">' +
      crumbs([['Sinflar', '#/'], [grade + '-sinf', null]]) +
      '<h1>' + grade + '-sinf</h1>' +
      '<p class="lead">Fan va nazorat turini tanlang. ' + typeLabel('chsb') + ' \u2014 chorak yakuni, ' + typeLabel('bsb') + ' \u2014 bo\'lim yakuni.</p>' +
      '</div>' +
      '<div class="wrap">' + sections +
      '<div class="notice"><div>Kerakli fan yo\'qmi? Build skriptida <b>-Subjects</b> ro\'yxatiga qo\'shib qayta yig\'ish kifoya.</div></div>' +
      '</div>';
  }

  function viewType(type) {
    type = type === 'bsb' ? 'bsb' : 'chsb';
    var cats = (DATA.cats || []).filter(function (c) { return c.type === type; });
    var byGrade = {};
    cats.forEach(function (c) {
      (byGrade[c.grade] = byGrade[c.grade] || []).push(c);
    });

    var html = Object.keys(byGrade).sort(function (a, b) { return a - b; }).map(function (g) {
      var list = byGrade[g].sort(function (a, b) { return a.subject.localeCompare(b.subject); });
      return '<section class="section"><div class="section-head"><div><h2>' + g + '-sinf</h2>' +
        '<p>' + list.length + ' ta fan</p></div></div>' +
        '<div class="grid subject-grid">' + list.map(function (c) {
          return '<a class="card subject-card" href="#/s/' + c.type + '/' + c.id + '">' +
            '<span class="subject-icon">' + (ICONS[c.subject] || '\uD83D\uDCD8') + '</span>' +
            '<span class="subject-body"><span class="subject-name">' + esc(c.subject) + '</span>' +
            '<span class="subject-sub">' + c.assessments.length + ' ta variant</span></span>' +
            '<span class="subject-actions"><span class="btn btn-sm btn-' + type + '">' + typeLabel(type) + '</span></span></a>';
        }).join('') + '</div></section>';
    }).join('');

    return '<div class="wrap page-head fade">' + crumbs([[typeLabel(type), null]]) +
      '<h1>' + typeLabel(type) + ' javoblari</h1>' +
      '<p class="lead">' + (type === 'chsb' ? 'Chorak yakuniy nazorat ishlari' : 'Bo\'lim yakuniy nazorat ishlari') + ' \u2014 savollar va yechimlar.</p></div>' +
      '<div class="wrap">' + (html || '<div class="empty"><b>Hali ma\'lumot yo\'q</b></div>') + '</div>';
  }

  function findCat(grade, subject, type) {
    var found = null;
    (DATA.cats || []).forEach(function (c) {
      if (c.grade === grade && c.subject === subject && c.type === type) found = c;
    });
    return found;
  }

  function viewSubject(type, catId) {
    var cat = catById(type, catId);
    if (!cat) return notFound();

    var years = [];
    cat.assessments.forEach(function (a) { if (years.indexOf(a.year) < 0) years.push(a.year); });
    years.sort().reverse();
    var cy = currentYear();

    var groups = years.map(function (y) {
      var items = cat.assessments.filter(function (a) { return a.year === y; })
        .sort(function (a, b) { return b.id - a.id; });
      return '<section class="year-group" data-year-group>' +
        '<h3>' + esc(y) + (y === cy ? ' \u00b7 joriy o\'quv yili' : '') + '</h3>' +
        '<div class="exam-list">' + items.map(function (a) { return examCard(a, cat); }).join('') + '</div>' +
        '</section>';
    }).join('');

    var switchHtml = '<div class="type-switch">' + ['chsb', 'bsb'].map(function (t) {
      var other = findCat(cat.grade, cat.subject, t);
      if (t === cat.type) return '<a class="is-active" href="#/s/' + cat.type + '/' + cat.id + '">' + typeLabel(t) + '</a>';
      return other
        ? '<a href="#/s/' + other.type + '/' + other.id + '">' + typeLabel(t) + '</a>'
        : '<span style="padding:7px 13px;opacity:.4;font-weight:700;font-size:13px">' + typeLabel(t) + '</span>';
    }).join('') + '</div>';

    var yearSelect = years.length > 1
      ? '<select class="year-select" data-year-filter><option value="all">Barcha yillar</option>' +
      years.map(function (y) { return '<option value="' + esc(y) + '">' + esc(y) + '</option>'; }).join('') + '</select>'
      : '';

    return '<div class="wrap page-head fade">' +
      crumbs([[(cat.grade) + '-sinf', '#/g/' + cat.grade], [cat.subject, null], [typeLabel(cat.type), null]]) +
      switchHtml +
      '<h1>' + esc(cat.subject) + ' \u2014 ' + typeLabel(cat.type) + '</h1>' +
      '<p class="lead">' + cat.grade + '-sinf \u00b7 ' + cat.assessments.length + ' ta variant \u00b7 savollar va yechimlar</p>' +
      '<div class="head-chips">' +
      pill(cat.grade + '-sinf') + pill(typeLabel(cat.type), 'type-' + cat.type) + pill(cy + ' o\'quv yili') +
      '</div></div>' +

      '<div class="wrap">' +
      '<div class="toolbar">' +
      '<div class="search-mini"><input type="search" data-search placeholder="Variant raqami yoki nomi..." aria-label="Variant qidirish"></div>' +
      '<div class="chips" data-quarter-filter>' +
      '<button class="chip is-active" type="button" data-q="all">Barchasi</button>' +
      [1, 2, 3, 4].map(function (q) { return '<button class="chip" type="button" data-q="' + q + '">' + q + '-chorak</button>'; }).join('') +
      '</div>' + yearSelect + '</div>' +
      groups +
      '<div class="empty" data-empty hidden><b>Hech narsa topilmadi</b>Boshqa chorak yoki so\'z bilan urinib ko\'ring.</div>' +
      '<div class="notice"><div>Ranglar chorakni bildiradi: <b style="color:#2563eb">1</b>, <b style="color:#059669">2</b>, <b style="color:#d97706">3</b>, <b style="color:#7c3aed">4</b>. Nomi va raqami manbadan avtomatik olinadi.</div></div>' +
      '</div>';
  }

  function viewExam(type, examId) {
    var exam = ASSESS.get(ckey(type, examId));
    if (!exam) return notFound();
    var cat = CAT.get(ckey(exam.type, exam.catId));
    var full = cat.assessments.filter(function (a) { return a.id === exam.id; })[0] || exam;

    var tiles = full.questions.slice().sort(function (a, b) { return a.n - b.n; }).map(function (q) {
      return '<a class="qtile' + (q.hasSolution ? ' has-sol' : '') + '" href="#/q/' + cat.type + '/' + q.id + '" title="' + (q.hasSolution ? 'Yechim bor' : 'Yechim yo\'q') + '">' + q.n + '</a>';
    }).join('');

    return '<div class="wrap task-wrap fade">' +
      crumbs([[(cat.grade) + '-sinf', '#/g/' + cat.grade], [cat.subject, '#/s/' + cat.type + '/' + cat.id], [exam.code, null]]) +
      '<div class="page-head" style="padding-top:0">' +
      '<h1>' + esc(exam.title) + '</h1>' +
      '<div class="head-chips">' +
      pill(exam.code, 'type-' + cat.type) + pill(qLabel(exam.q), 'qbadge q' + (exam.q || 0)) +
      pill(exam.year) + (exam.demo ? '<span class="tag-demo">demo</span>' : '') +
      (exam.variant ? pill(exam.variant) : '') + (exam.mode ? pill(exam.mode) : '') +
      '</div></div>' +
      '<div class="section-head" style="margin-top:22px"><div><h2>Savollar</h2><p>' + full.questions.length + ' ta savol \u00b7 yechimi borlari yashil nuqta bilan</p></div></div>' +
      '<div class="qgrid">' + tiles + '</div>' +
      '<div class="legend"><span><i></i> yechim mavjud</span><span>Raqamni bosing \u2192 savol va yechim ochiladi</span></div>' +
      '<div class="notice"><div>Manba: <a href="' + esc(exam.sourceUrl) + '" target="_blank" rel="noopener">test-uz.ru</a>. Savol raqamlari va yechimlar manbadan avtomatik olinadi.</div></div>' +
      '</div>';
  }

  function viewQuestion(type, qid) {
    var rec = QINDEX.get(ckey(type, qid));
    if (!rec) return notFound();
    var q = rec.q, exam = rec.exam, cat = rec.cat;
    var prev = rec.index > 0 ? exam.questions[rec.index - 1] : null;
    var next = rec.index < exam.questions.length - 1 ? exam.questions[rec.index + 1] : null;

    NAV = { prev: prev, next: next, type: cat.type };

    var qHtml = q.questionHtml ? '<div class="task-body">' + q.questionHtml + '</div>' : '';
    var qImgs = (q.questionImages || []).map(function (src, i) { return media(src, 'Savol rasmi ' + (i + 1)); }).join('');
    var solImgs = (q.solutionImages || []).map(function (src, i) { return media(src, 'Yechim ' + (i + 1)); }).join('');
    var solHtml = q.solutionHtml ? '<div class="task-body">' + q.solutionHtml + '</div>' : '';

    var solution = q.hasSolution
      ? '<article class="task-card solution is-locked" data-solution>' +
        '<div class="task-label">Yechim</div>' +
        '<div class="solution-media">' + solHtml + solImgs + '</div>' +
        '<div class="solution-lock"><div class="lock-inner">' +
        '<p>Avval o\'zingiz urinib ko\'ring</p>' +
        '<button class="btn" type="button" data-reveal>Yechimni ko\'rsatish</button>' +
        '</div></div></article>'
      : '<article class="task-card"><div class="task-label">Yechim</div>' +
        '<div class="solution-empty">Yechim hali qo\'shilmagan. Keyinroq qayta tekshirib ko\'ring.</div></article>';

    return '<div class="wrap task-wrap fade">' +
      crumbs([[(cat.grade) + '-sinf', '#/g/' + cat.grade], [cat.subject, '#/s/' + cat.type + '/' + cat.id], [exam.code, '#/a/' + cat.type + '/' + exam.id], [q.n + '-savol', null]]) +
      '<div class="task-bar">' +
      (prev ? '<a class="btn" href="#/q/' + cat.type + '/' + prev.id + '">\u2190 ' + prev.n + '-savol</a>' : '<span class="btn is-disabled">\u2190 oldingi</span>') +
      '<a class="btn" href="#/a/' + cat.type + '/' + exam.id + '">Barcha savollar</a>' +
      '<span class="spacer"></span>' +
      (next ? '<a class="btn" href="#/q/' + cat.type + '/' + next.id + '">' + next.n + '-savol \u2192</a>' : '<span class="btn is-disabled">keyingi \u2192</span>') +
      '</div>' +
      '<div class="page-head" style="padding:0 0 16px">' +
      '<h1>' + q.n + '-savol</h1>' +
      '<p class="lead">' + esc(exam.title) + '</p>' +
      '<div class="head-chips">' + pill(exam.code, 'type-' + cat.type) + pill(qLabel(exam.q), 'qbadge q' + (exam.q || 0)) + pill(exam.year) + '</div>' +
      '</div>' +
      '<article class="task-card"><div class="task-label">Savol</div>' + qHtml + qImgs + '</article>' +
      solution +
      '<p class="muted" style="font-size:12px;margin-top:18px">Manba: <a href="' + esc(q.sourceUrl) + '" target="_blank" rel="noopener">test-uz.ru</a> \u00b7 Savol raqami: ' + q.n + '</p>' +
      '</div>';
  }

  /* ---------------- routing ---------------- */

  var NAV = null;

  function parseHash() {
    var raw = (location.hash || '').replace(/^#\/?/, '');
    var p = raw.split('/').filter(Boolean);
    if (!p.length) return { view: 'home' };
    if (p[0] === 'g') return { view: 'grade', grade: Number(p[1]) };
    if (p[0] === 'type') return { view: 'type', type: p[1] };
    // eski havolalar: #/s/14 -> chsb; yangi: #/s/chsb/14
    function typed(view, numKey) {
      var t = p.length > 2 ? p[1] : 'chsb';
      var id = p.length > 2 ? p[2] : p[1];
      var o = { view: view, type: t };
      o[numKey] = Number(id);
      return o;
    }
    if (p[0] === 's') return typed('subject', 'catId');
    if (p[0] === 'a') return typed('exam', 'examId');
    if (p[0] === 'q') return typed('question', 'qId');
    return { view: 'notfound' };
  }

  function setActive(active) {
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === active);
    });
  }

  function render() {
    var r = parseHash();
    NAV = null;
    var html = '';
    var title = 'Maktab Javoblari \u2014 BSB va CHSB';
    var active = 'home';

    if (r.view === 'home') {
      html = viewHome();
    } else if (r.view === 'grade') {
      html = viewGrade(r.grade);
      title = r.grade + '-sinf \u2014 Maktab Javoblari';
    } else if (r.view === 'subject') {
      var c = catById(r.type, r.catId);
      html = viewSubject(r.type, r.catId);
      if (c) { title = c.subject + ' \u2014 ' + typeLabel(c.type); active = c.type; }
    } else if (r.view === 'exam') {
      var a = ASSESS.get(ckey(r.type, r.examId));
      html = viewExam(r.type, r.examId);
      if (a) {
        var ac = CAT.get(ckey(a.type, a.catId));
        title = a.code + ' \u2014 ' + a.subject;
        active = ac ? ac.type : 'home';
      }
    } else if (r.view === 'question') {
      var rec = QINDEX.get(ckey(r.type, r.qId));
      html = viewQuestion(r.type, r.qId);
      if (rec) {
        title = rec.q.n + '-savol \u2014 ' + rec.exam.code;
        active = rec.cat.type;
      }
    } else if (r.view === 'type') {
      html = viewType(r.type);
      active = r.type === 'bsb' ? 'bsb' : 'chsb';
      title = (r.type === 'bsb' ? 'BSB' : 'CHSB') + ' javoblari \u2014 Maktab Javoblari';
    } else {
      html = notFound();
    }

    app.innerHTML = html;
    document.title = title;
    setActive(active);

    if (r.view === 'home') initGlobalSearch();
    if (r.view === 'subject') initFilters();
    if (r.view === 'question') initQuestion();
    window.scrollTo(0, 0);
  }

  /* ---------------- interactions ---------------- */

  function initGlobalSearch() {
    var input = document.querySelector('[data-global-search]');
    var box = document.querySelector('[data-search-results]');
    if (!input || !box) return;

    input.addEventListener('input', function () {
      var term = input.value.trim().toLowerCase();
      if (!term) { box.innerHTML = ''; return; }
      var hits = (DATA.assessments || []).filter(function (a) {
        return (a.code + ' ' + a.title + ' ' + a.subject + ' ' + a.grade + ' ' + a.year).toLowerCase().indexOf(term) >= 0;
      }).slice(0, 10);

      box.innerHTML = hits.length ? hits.map(function (a) {
        return '<a class="search-hit" href="#/a/' + a.type + '/' + a.id + '">' +
          '<b>' + esc(a.code) + '</b>' +
          '<span>' + esc(a.subject) + ' \u00b7 ' + esc(a.grade) + '-sinf</span>' +
          '<small>' + esc(qLabel(a.q)) + ' \u00b7 ' + esc(a.year) + '</small></a>';
      }).join('') : '<div class="search-hit"><span>Hech narsa topilmadi</span></div>';
    });
  }

  function initFilters() {
    var search = document.querySelector('[data-search]');
    var yearSel = document.querySelector('[data-year-filter]');
    var chips = Array.prototype.slice.call(document.querySelectorAll('[data-quarter-filter] [data-q]'));
    var empty = document.querySelector('[data-empty]');
    if (!search) return;
    var quarter = 'all';

    function apply() {
      var term = search.value.trim().toLowerCase();
      var visible = 0;
      document.querySelectorAll('[data-card]').forEach(function (card) {
        var okQ = quarter === 'all' || card.getAttribute('data-q') === quarter;
        var okY = !yearSel || yearSel.value === 'all' || card.getAttribute('data-year') === yearSel.value;
        var okT = !term || (card.getAttribute('data-text') || '').indexOf(term) >= 0;
        var show = okQ && okY && okT;
        card.hidden = !show;
        if (show) visible++;
      });
      document.querySelectorAll('[data-year-group]').forEach(function (g) {
        g.hidden = !g.querySelector('[data-card]:not([hidden])');
      });
      if (empty) empty.hidden = visible > 0;
    }

    search.addEventListener('input', apply);
    if (yearSel) yearSel.addEventListener('change', apply);
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('is-active'); });
        chip.classList.add('is-active');
        quarter = chip.getAttribute('data-q');
        apply();
      });
    });
    apply();
  }

  function initQuestion() {
    /* reveal + zoom are handled by the global click listener */
  }

  var lb = document.getElementById('lightbox');
  var lbImg = lb ? lb.querySelector('img') : null;

  function openLightbox(src, alt) {
    if (!lb || !lbImg) return;
    lbImg.src = src;
    lbImg.alt = alt || '';
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove('open');
    if (lbImg) lbImg.removeAttribute('src');
    document.body.style.overflow = '';
  }

  document.addEventListener('click', function (e) {
    var zoom = e.target.closest('[data-zoom]');
    if (zoom) { openLightbox(zoom.getAttribute('src'), zoom.getAttribute('alt')); return; }

    if (e.target.closest('.lightbox-close') || e.target === lb) { closeLightbox(); return; }

    var reveal = e.target.closest('[data-reveal]');
    if (reveal) {
      var box = reveal.closest('.solution');
      if (box) {
        box.classList.remove('is-locked');
        var lock = box.querySelector('.solution-lock');
        if (lock) lock.remove();
      }
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
    if (!NAV) return;
    var tag = (e.target && e.target.tagName) || '';
    if (/INPUT|SELECT|TEXTAREA/i.test(tag)) return;
    if (e.key === 'ArrowLeft' && NAV.prev) location.hash = '#/q/' + NAV.type + '/' + NAV.prev.id;
    if (e.key === 'ArrowRight' && NAV.next) location.hash = '#/q/' + NAV.type + '/' + NAV.next.id;
  });

  /* theme */
  var tbtn = document.querySelector('[data-theme-toggle]');
  function paintTheme() {
    if (tbtn) tbtn.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? '\u2600\uFE0F' : '\uD83C\uDF19';
  }
  if (tbtn) {
    paintTheme();
    tbtn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) { }
      paintTheme();
    });
  }

  var bd = document.querySelector('[data-build-date]');
  if (bd) {
    if (DATA.generated) {
      var d = new Date(DATA.generated);
      bd.textContent = isNaN(d.getTime()) ? DATA.generated : d.toLocaleString('uz-UZ', {
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
      });
    } else {
      bd.textContent = '\u2014';
    }
  }

  /* yangi build chiqqanini kuzatish: version.js kichik fayl, har 2 daqiqada tekshiriladi */
  var LOADED_VERSION = window.__VERSION__ || '';
  var updateShown = false;
  function showUpdateBanner() {
    if (updateShown) return;
    updateShown = true;
    var b = document.createElement('div');
    b.className = 'update-bar';
    b.innerHTML = '<span>Yangi materiallar qo\'shildi.</span><button type="button" class="btn btn-sm">Yangilash</button>';
    b.querySelector('button').addEventListener('click', function () { location.reload(); });
    document.body.appendChild(b);
  }
  if (LOADED_VERSION) {
    setInterval(function () {
      var s = document.createElement('script');
      s.src = 'version.js?t=' + Date.now();
      s.onload = function () {
        if (window.__VERSION__ && window.__VERSION__ !== LOADED_VERSION) showUpdateBanner();
        if (s.parentNode) s.parentNode.removeChild(s);
      };
      s.onerror = function () { if (s.parentNode) s.parentNode.removeChild(s); };
      document.body.appendChild(s);
    }, 120000);
  }

  window.addEventListener('hashchange', render);
  render();
})();
