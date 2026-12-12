(function() {
  'use strict';

  var STORAGE_KEY = 'amittech_completed';
  var LAST_VISITED_KEY = 'amittech_last_visited';
  var VISITED_COURSES_KEY = 'amittech_visited_courses';
  var DISMISSED_KEY = 'amittech_resume_dismissed';

  var COURSE_NAMES = {
    'תכנות-בסיסי': 'תכנות בסיסי',
    'פיתוח-עם-AI': 'פיתוח עם AI',
    'צד-שרת': 'פיתוח צד שרת',
    'צד-לקוח': 'פיתוח צד לקוח',
    'ארכיטקטורת-תוכנה': 'ארכיטקטורת תוכנה',
    'ווינדוס-בסיסי': 'ווינדוס בסיסי',
    'לינוקס-בסיסי': 'לינוקס בסיסי',
    'רשתות': 'רשתות',
    'מחקר-אתרים': 'מחקר אתרים',
    'בודק-חדירות': 'בדיקת חדירות',
    'מחקר-אתרים-מתקדם': 'מחקר אתרים מתקדם',
    'ליבת-המחשב': 'ליבת המחשב',
    'פיתוח-מערכות-ווינדוס': 'פיתוח מערכות ווינדוס',
    'פיתוח-מערכות-לינוקס': 'פיתוח מערכות לינוקס',
    'מחקר-חולשות': 'מחקר חולשות',
    'תכנות-GPU': 'תכנות GPU ו-CUDA'
  };

  // --- Storage ---
  function getCompleted() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }
    catch(e) { return {}; }
  }

  function saveCompleted(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
    catch(e) {}
  }

  function getLastVisited() {
    try {
      var raw = localStorage.getItem(LAST_VISITED_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.url || !parsed.courseSlug) return null;
      return parsed;
    } catch(e) { return null; }
  }

  function getVisitedCourses() {
    try { return JSON.parse(localStorage.getItem(VISITED_COURSES_KEY) || '{}'); }
    catch(e) { return {}; }
  }

  function safeDecode(s) {
    try { return decodeURIComponent(s || ''); }
    catch(e) { return s || ''; }
  }

  // --- Path helpers ---
  function norm(p) { return (p || '').replace(/\/$/, '') || '/'; }
  function curPath() { return norm(window.location.pathname); }

  function pathParts(p) {
    var arr = norm(p).split('/').filter(Boolean);
    if (arr[0] === 'amittech') arr.shift();
    return arr;
  }

  function isMaterial(p) { return pathParts(p).length >= 2; }
  // Blog posts and archives sit two or more levels deep like lessons do, but
  // they are not part of any course: there is nothing to mark complete and no
  // lesson before or after them, so both nav buttons would always be dead.
  function isBlog(p) { return getCourseDecoded(p) === 'blog'; }
  function isCourseIndex() { return pathParts(curPath()).length === 1; }
  function getCourse(p) { return pathParts(p)[0] || ''; }
  function getCourseDecoded(p) { return safeDecode(getCourse(p)); }
  function getSection(p) { var pp = pathParts(p); return pp.length >= 2 ? pp[0] + '/' + pp[1] : ''; }

  function slugFromHref(href) {
    var clean = safeDecode(href || '').replace(/^[./]+/, '').replace(/\/+$/, '');
    return clean.split('/')[0] || '';
  }

  function countCompletedByCourse(completed) {
    var counts = {};
    Object.keys(completed).forEach(function(k) {
      if (!completed[k]) return;
      var slug = getCourseDecoded(k);
      if (!slug || slug === 'blog') return;
      counts[slug] = (counts[slug] || 0) + 1;
    });
    return counts;
  }

  function extractLessonTitle() {
    var h1 = document.querySelector('.md-content__inner h1');
    if (h1) {
      var clone = h1.cloneNode(true);
      clone.querySelectorAll('.headerlink').forEach(function(el) { el.remove(); });
      var txt = (clone.textContent || '').trim();
      if (txt) return txt;
    }
    var dt = (document.title || '').split(' - ')[0].trim();
    return dt || safeDecode(pathParts(curPath()).slice(-1)[0] || '');
  }

  // --- Last-Visited Tracking ---
  function trackLastVisited() {
    var path = curPath();
    if (!isMaterial(path) || isBlog(path)) return;

    var slug = getCourseDecoded(path);
    if (!slug) return;
    var courseName = COURSE_NAMES[slug] || slug.replace(/-/g, ' ');
    var entry = {
      url: window.location.pathname,
      title: extractLessonTitle(),
      courseSlug: slug,
      courseName: courseName,
      timestamp: Date.now()
    };

    try {
      localStorage.setItem(LAST_VISITED_KEY, JSON.stringify(entry));
      var visited = getVisitedCourses();
      visited[slug] = true;
      localStorage.setItem(VISITED_COURSES_KEY, JSON.stringify(visited));
    } catch(e) {}
  }

  // --- Collect material pages from sidebar nav, filtered to current course ---
  function navPages() {
    var crs = getCourse(curPath());
    var pages = [], seen = {};
    document.querySelectorAll('.md-sidebar--primary a.md-nav__link[href]').forEach(function(a) {
      var href = a.getAttribute('href');
      if (!href || href[0] === '#' || /^https?:/.test(href)) return;
      try {
        var p = norm(new URL(href, location.href).pathname);
        if (isMaterial(p) && getCourse(p) === crs && !seen[p]) { seen[p] = 1; pages.push(p); }
      } catch(e) {}
    });
    return pages;
  }

  // --- Complete Button ---
  function addButton() {
    if (!isMaterial(curPath()) || isBlog(curPath()) || document.querySelector('.complete-btn-container')) return;

    var path = curPath();
    var done = !!getCompleted()[path];
    var pages = navPages();
    var idx = pages.indexOf(path);
    var prevPage = idx > 0 ? pages[idx - 1] : null;
    var nextPage = idx >= 0 && idx < pages.length - 1 ? pages[idx + 1] : null;

    var wrap = document.createElement('div');
    wrap.className = 'complete-btn-container';

    // Previous button (appears on the right in RTL)
    var prevBtn = document.createElement('a');
    prevBtn.className = 'nav-btn' + (prevPage ? '' : ' nav-btn-disabled');
    prevBtn.dir = 'rtl';
    // Arrow first so the RTL flex row puts it on the outer right edge, pointing
    // right - the direction you travel to go back when the page reads RTL.
    prevBtn.innerHTML = '<span class="nav-btn-arrow">\u2192</span>' +
      '<span class="nav-btn-label">\u05d4\u05e7\u05d5\u05d3\u05dd</span>';
    if (prevPage) prevBtn.href = prevPage;

    var btn = document.createElement('button');
    btn.className = 'complete-btn' + (done ? ' completed' : '');
    btn.dir = 'rtl';
    setLabel(btn, done);

    btn.onclick = function() {
      var c = getCompleted(), d = !c[path];
      if (d) c[path] = true; else delete c[path];
      saveCompleted(c);
      btn.className = 'complete-btn' + (d ? ' completed' : '');
      setLabel(btn, d);
      refreshProgress();
      markNav();
      if (d) checkCelebrate(c);
    };

    // Next button (appears on the left in RTL)
    var nextBtn = document.createElement('a');
    nextBtn.className = 'nav-btn' + (nextPage ? '' : ' nav-btn-disabled');
    nextBtn.dir = 'rtl';
    // Arrow last so it lands on the outer left edge, pointing left - forward.
    nextBtn.innerHTML = '<span class="nav-btn-label">\u05d4\u05d1\u05d0</span>' +
      '<span class="nav-btn-arrow">\u2190</span>';
    if (nextPage) nextBtn.href = nextPage;

    wrap.appendChild(prevBtn);
    wrap.appendChild(btn);
    wrap.appendChild(nextBtn);
    var el = document.querySelector('.md-content__inner');
    if (el) el.appendChild(wrap);
  }

  function setLabel(btn, done) {
    if (done) {
      btn.innerHTML = '<span class="complete-check">\u2713</span> \u05d4\u05d5\u05e9\u05dc\u05dd';
    } else {
      btn.textContent = '\u05e1\u05de\u05df \u05db\u05d4\u05d5\u05e9\u05dc\u05dd';
    }
  }

  // --- Course Progress Bar ---
  function addProgressBar() {
    if (!isCourseIndex() || document.querySelector('.course-progress')) return;

    var pages = navPages();
    if (pages.length === 0) return;

    var el = document.createElement('div');
    el.className = 'course-progress';
    el.dir = 'rtl';
    el.innerHTML =
      '<div class="course-progress-header">' +
        '<span class="course-progress-text"></span>' +
        '<span class="course-progress-pct"></span>' +
      '</div>' +
      '<div class="course-progress-track"><div class="course-progress-fill"></div></div>';

    var content = document.querySelector('.md-content__inner');
    if (content) {
      var h1 = content.querySelector('h1');
      var target = h1 ? h1.nextSibling : content.firstChild;
      content.insertBefore(el, target);
    }

    refreshProgress();
  }

  function refreshProgress() {
    var el = document.querySelector('.course-progress');
    if (!el) return;

    var pages = navPages();
    var completed = getCompleted();
    var done = pages.filter(function(p) { return !!completed[p]; }).length;
    var total = pages.length;
    var pct = total > 0 ? Math.round(done / total * 100) : 0;

    el.querySelector('.course-progress-text').textContent = done + ' / ' + total;
    el.querySelector('.course-progress-pct').textContent = pct + '%';
    el.querySelector('.course-progress-fill').style.width = pct + '%';
  }

  var COURSE_TOTALS = {
    'תכנות-בסיסי': 188,
    'פיתוח-עם-AI': 46,
    'צד-שרת': 39,
    'צד-לקוח': 307,
    'ארכיטקטורת-תוכנה': 39,
    'ווינדוס-בסיסי': 47,
    'לינוקס-בסיסי': 41,
    'רשתות': 89,
    'מחקר-אתרים': 67,
    'בודק-חדירות': 55,
    'מחקר-אתרים-מתקדם': 110,
    'ליבת-המחשב': 260,
    'פיתוח-מערכות-ווינדוס': 467,
    'פיתוח-מערכות-לינוקס': 460,
    'מחקר-חולשות': 111,
    'תכנות-GPU': 116
  };

  // --- Homepage & Hub Pages: Course Totals Map ---
  function collectCourseTotals() {
    var totals = Object.assign({}, COURSE_TOTALS);
    document.querySelectorAll('.course-card[href]').forEach(function(card) {
      var slug = slugFromHref(card.getAttribute('href'));
      var n = parseInt(card.getAttribute('data-lessons'), 10);
      if (slug && n > 0) totals[slug] = n;
    });
    return totals;
  }

  // --- Homepage: Continue Learning Banner ---
  function renderResumeBanner(completed, completedByCourse, totals) {
    var host = document.getElementById('continue-learning-banner');
    if (!host || host.getAttribute('data-rendered') === '1') return;

    var last = getLastVisited();
    if (!last) {
      // Backwards-compatible fallback for learners who only have amittech_completed
      var keys = Object.keys(completed).filter(function(k) {
        return !!completed[k] && getCourseDecoded(k) !== 'blog';
      });
      if (keys.length === 0) return;
      var latestKey = keys[keys.length - 1];
      var fallbackSlug = getCourseDecoded(latestKey);
      if (!fallbackSlug) return;
      last = {
        url: latestKey,
        title: safeDecode(pathParts(latestKey).slice(-1)[0] || '').replace(/-/g, ' '),
        courseSlug: fallbackSlug,
        courseName: COURSE_NAMES[fallbackSlug] || fallbackSlug.replace(/-/g, ' '),
        timestamp: 0
      };
    }

    try {
      var dismissed = localStorage.getItem(DISMISSED_KEY);
      if (dismissed && dismissed === String(last.timestamp || last.url)) return;
    } catch(e) {}

    var done = completedByCourse[last.courseSlug] || 0;
    var total = totals[last.courseSlug] || 0;
    var pct = total > 0 ? Math.min(100, Math.round(done / total * 100)) : 0;

    var card = document.createElement('div');
    card.className = 'resume-banner-card';

    var info = document.createElement('div');
    info.className = 'resume-banner-info';

    var meta = document.createElement('div');
    meta.className = 'resume-banner-meta';

    var eyebrow = document.createElement('span');
    eyebrow.className = 'resume-banner-eyebrow';
    eyebrow.textContent = '\u05d4\u05de\u05e9\u05da \u05de\u05d4\u05de\u05e7\u05d5\u05dd \u05e9\u05d1\u05d5 \u05e2\u05e6\u05e8\u05ea';

    var courseBadge = document.createElement('span');
    courseBadge.className = 'resume-banner-course';
    courseBadge.textContent = last.courseName || COURSE_NAMES[last.courseSlug] || last.courseSlug;

    meta.appendChild(eyebrow);
    meta.appendChild(courseBadge);

    var titleEl = document.createElement('div');
    titleEl.className = 'resume-banner-title';
    titleEl.textContent = last.title || last.courseName;

    var progWrap = document.createElement('div');
    progWrap.className = 'resume-banner-progress';

    var progText = document.createElement('span');
    progText.className = 'resume-banner-progress-text';
    if (total > 0) {
      progText.textContent = done + ' / ' + total + ' \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u05d4\u05d5\u05e9\u05dc\u05de\u05d5 (' + pct + '%)';
    } else if (done > 0) {
      progText.textContent = done + ' \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u05d4\u05d5\u05e9\u05dc\u05de\u05d5';
    } else {
      progText.textContent = '\u05d4\u05e9\u05d9\u05e2\u05d5\u05e8 \u05d4\u05d0\u05d7\u05e8\u05d5\u05df \u05e9\u05d1\u05d5 \u05d1\u05d9\u05e7\u05e8\u05ea';
    }

    var track = document.createElement('div');
    track.className = 'resume-progress-track';
    var fill = document.createElement('div');
    fill.className = 'resume-progress-fill';
    fill.style.width = (total > 0 ? Math.max(pct, done > 0 ? 4 : 0) : (done > 0 ? 15 : 0)) + '%';
    track.appendChild(fill);

    progWrap.appendChild(progText);
    progWrap.appendChild(track);

    info.appendChild(meta);
    info.appendChild(titleEl);
    info.appendChild(progWrap);

    var actions = document.createElement('div');
    actions.className = 'resume-banner-actions';

    var cta = document.createElement('a');
    cta.className = 'resume-cta';
    cta.href = last.url;
    var ctaLabel = document.createElement('span');
    ctaLabel.textContent = '\u05dc\u05d4\u05de\u05e9\u05da \u05d4\u05e9\u05d9\u05e2\u05d5\u05e8';
    var ctaArrow = document.createElement('span');
    ctaArrow.className = 'resume-cta-arrow';
    ctaArrow.setAttribute('aria-hidden', 'true');
    ctaArrow.textContent = '\u2190';
    cta.appendChild(ctaLabel);
    cta.appendChild(ctaArrow);

    var dismissBtn = document.createElement('button');
    dismissBtn.type = 'button';
    dismissBtn.className = 'resume-dismiss';
    dismissBtn.setAttribute('aria-label', '\u05d4\u05e1\u05ea\u05e8');
    dismissBtn.setAttribute('title', '\u05d4\u05e1\u05ea\u05e8');
    dismissBtn.textContent = '\u00d7';
    dismissBtn.onclick = function() {
      try { localStorage.setItem(DISMISSED_KEY, String(last.timestamp || last.url)); }
      catch(e) {}
      host.hidden = true;
      host.classList.remove('is-visible');
    };

    actions.appendChild(cta);
    actions.appendChild(dismissBtn);

    card.appendChild(info);
    card.appendChild(actions);

    host.textContent = '';
    host.appendChild(card);
    host.hidden = false;
    host.setAttribute('data-rendered', '1');
    requestAnimationFrame(function() { host.classList.add('is-visible'); });
  }

  // --- Homepage: Course Card Progress Bars ---
  function renderCourseCardProgress(completedByCourse, visitedCourses, lastVisited) {
    document.querySelectorAll('.course-card[href]').forEach(function(card) {
      if (card.querySelector('.course-card-progress')) return;
      var slug = slugFromHref(card.getAttribute('href'));
      if (!slug) return;

      var done = completedByCourse[slug] || 0;
      var visited = !!visitedCourses[slug] || (lastVisited && lastVisited.courseSlug === slug);
      var total = parseInt(card.getAttribute('data-lessons'), 10) || 0;

      if (done === 0 && !visited) return;
      if (done === 0 && total === 0) return;

      var pct = total > 0 ? Math.min(100, Math.round(done / total * 100)) : 0;
      var isComplete = total > 0 && done >= total;

      var wrap = document.createElement('div');
      wrap.className = 'course-card-progress';

      var row = document.createElement('div');
      row.className = 'course-card-progress-meta';

      var label = document.createElement('span');
      label.className = 'course-card-progress-label';
      if (total > 0) {
        label.textContent = done + ' / ' + total + ' \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u05d4\u05d5\u05e9\u05dc\u05de\u05d5';
      } else {
        label.textContent = done + ' \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u05d4\u05d5\u05e9\u05dc\u05de\u05d5';
      }
      row.appendChild(label);

      if (total > 0) {
        var pctEl = document.createElement('span');
        pctEl.className = 'course-card-progress-pct';
        pctEl.textContent = pct + '%';
        row.appendChild(pctEl);
      }

      var track = document.createElement('div');
      track.className = 'course-card-progress-track';
      var fill = document.createElement('div');
      fill.className = 'course-card-progress-fill';
      fill.style.width = (total > 0 ? Math.max(pct, done > 0 ? 4 : 3) : 15) + '%';
      track.appendChild(fill);

      wrap.appendChild(row);
      wrap.appendChild(track);

      var body = card.querySelector('.course-card-body') || card;
      body.appendChild(wrap);
      if (isComplete) card.classList.add('course-card--completed');
    });
  }

  // --- Homepage: Roadmap Step Progress Highlighting ---
  function decorateRoadmaps(completedByCourse, visitedCourses, lastVisited, totals) {
    document.querySelectorAll('.roadmap-card').forEach(function(card) {
      var steps = card.querySelectorAll('a.roadmap-step[href]');
      if (!steps.length) return;

      var doneCount = 0;
      var activeCount = 0;

      steps.forEach(function(step) {
        var slug = slugFromHref(step.getAttribute('href'));
        if (!slug) return;
        var done = completedByCourse[slug] || 0;
        var total = totals[slug] || 0;
        var visited = !!visitedCourses[slug] || (lastVisited && lastVisited.courseSlug === slug);

        if (total > 0 && done >= total) {
          doneCount++;
          step.classList.add('roadmap-step--done');
          step.title = done + ' / ' + total + ' \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u05d4\u05d5\u05e9\u05dc\u05de\u05d5';
          if (!step.querySelector('.roadmap-step-status')) {
            var chk = document.createElement('span');
            chk.className = 'roadmap-step-status';
            chk.setAttribute('aria-hidden', 'true');
            chk.textContent = '\u2713';
            step.appendChild(chk);
          }
        } else if (done > 0 || visited) {
          activeCount++;
          step.classList.add('roadmap-step--progress');
          var pct = total > 0 ? Math.min(100, Math.round(done / total * 100)) : 0;
          step.title = total > 0
            ? (done + ' / ' + total + ' \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u05d4\u05d5\u05e9\u05dc\u05de\u05d5')
            : (done + ' \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u05d4\u05d5\u05e9\u05dc\u05de\u05d5');
          if (!step.querySelector('.roadmap-step-status')) {
            var badge = document.createElement('span');
            badge.className = 'roadmap-step-status';
            badge.textContent = total > 0 && done > 0 ? (pct + '%') : '\u2022';
            step.appendChild(badge);
          }
        }
      });

      var pill = card.querySelector('.roadmap-progress-pill');
      if (pill && (doneCount > 0 || activeCount > 0)) {
        if (doneCount > 0) {
          pill.textContent = doneCount + ' / ' + steps.length + ' \u05d4\u05d5\u05e9\u05dc\u05de\u05d5';
        } else {
          pill.textContent = '\u05d1\u05ea\u05d4\u05dc\u05d9\u05da';
        }
        pill.hidden = false;
      }
    });
  }

  function initHomepage() {
    var hasResume = !!document.getElementById('continue-learning-banner');
    var hasCards = !!document.querySelector('.course-card[href]');
    var hasRoadmaps = !!document.querySelector('.roadmap-card');
    if (!hasResume && !hasCards && !hasRoadmaps) return;
    var completed = getCompleted();
    var completedByCourse = countCompletedByCourse(completed);
    var visitedCourses = getVisitedCourses();
    var lastVisited = getLastVisited();
    var totals = collectCourseTotals();

    if (hasResume) renderResumeBanner(completed, completedByCourse, totals);
    if (hasCards) renderCourseCardProgress(completedByCourse, visitedCourses, lastVisited);
    if (hasRoadmaps) decorateRoadmaps(completedByCourse, visitedCourses, lastVisited, totals);
  }

  // --- Nav Checkmarks ---
  function markNav() {
    var completed = getCompleted();

    // Mark individual material links
    document.querySelectorAll('.md-sidebar--primary a.md-nav__link[href]').forEach(function(a) {
      var href = a.getAttribute('href');
      if (!href || href[0] === '#' || /^https?:/.test(href)) return;
      try {
        var p = norm(new URL(href, location.href).pathname);
        a.classList.toggle('nav-completed', !!completed[p]);
      } catch(e) {}
    });

    // Mark parent items (topics/sections) when all children are completed
    var nestedItems = document.querySelectorAll('.md-sidebar--primary .md-nav__item--nested');
    nestedItems.forEach(function(item) {
      var childLinks = item.querySelectorAll('a.md-nav__link[href]');
      var pages = [];
      childLinks.forEach(function(a) {
        var href = a.getAttribute('href');
        if (!href || href[0] === '#' || /^https?:/.test(href)) return;
        try {
          var p = norm(new URL(href, location.href).pathname);
          if (isMaterial(p)) pages.push(p);
        } catch(e) {}
      });
      if (pages.length === 0) return;
      var allDone = pages.every(function(p) { return !!completed[p]; });
      var label = item.querySelector(':scope > .md-nav__link') || item.querySelector(':scope > label.md-nav__link');
      if (label) label.classList.toggle('nav-section-completed', allDone);
    });
  }

  // --- Celebration ---
  function checkCelebrate(completed) {
    var p = curPath(), all = navPages();
    var sec = getSection(p), crs = getCourse(p);

    var sp = all.filter(function(x) { return getSection(x) === sec; });
    var cp = all.filter(function(x) { return getCourse(x) === crs; });

    var courseOk = cp.length > 0 && cp.every(function(x) { return !!completed[x]; });
    var secOk = sp.length > 0 && sp.every(function(x) { return !!completed[x]; });

    if (courseOk) fire('course');
    else if (secOk) fire('section');
  }

  /* Confetti only ever fires on course pages (isInCourse() gates every
     caller of fire()), so the library is loaded on demand here instead of
     as a global <script> - that was shipping ~11KB plus a third-party CDN
     request to every page on the site, including the 1000+ that can never
     trigger it. */
  function withConfetti(run) {
    if (typeof confetti === 'function') { run(); return; }
    var script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js';
    script.onload = run;
    document.head.appendChild(script);
  }

  function fire(level) {
    withConfetti(function() {
      if (level === 'course') {
        var end = Date.now() + 5000;
        (function f() {
          confetti({ particleCount: 7, angle: 60, spread: 80, origin: { x: 0, y: 0.7 } });
          confetti({ particleCount: 7, angle: 120, spread: 80, origin: { x: 1, y: 0.7 } });
          if (Date.now() < end) requestAnimationFrame(f);
        })();
        toast('\u05db\u05dc \u05d4\u05db\u05d1\u05d5\u05d3! \u05e1\u05d9\u05d9\u05de\u05ea \u05d0\u05ea \u05d4\u05e7\u05d5\u05e8\u05e1!');
      } else {
        confetti({ particleCount: 150, spread: 100, origin: { y: 0.7 } });
        toast('\u05db\u05dc \u05d4\u05db\u05d1\u05d5\u05d3! \u05e1\u05d9\u05d9\u05de\u05ea \u05d0\u05ea \u05d4\u05e4\u05e8\u05e7!');
      }
    });
  }

  function toast(text) {
    var el = document.createElement('div');
    el.className = 'celebrate-toast';
    el.dir = 'rtl';
    el.textContent = text;
    document.body.appendChild(el);
    requestAnimationFrame(function() { el.classList.add('show'); });
    setTimeout(function() {
      el.classList.remove('show');
      setTimeout(function() { el.remove(); }, 500);
    }, 3500);
  }

  // --- Init ---
  function init() {
    trackLastVisited();
    addButton();
    addProgressBar();
    markNav();
    initHomepage();
  }

  if (typeof document$ !== 'undefined' && document$ && typeof document$.subscribe === 'function') {
    document$.subscribe(init);
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
