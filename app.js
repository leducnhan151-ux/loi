/* Lối – logic và lưu trữ. Dữ liệu riêng của từng người: data/users/<id>/profile (+ months/<yyyy-mm>). */
(function () {
  'use strict';

  // ================= tiện ích ngày giờ (giờ máy, không dùng UTC) =================
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var isoOf = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var parseIso = function (s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var addDays = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  var mondayOf = function (d) { return addDays(d, -((d.getDay() + 6) % 7)); };
  var wdOf = function (d) { return (d.getDay() + 6) % 7; };
  var hm = function () { var d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  var dm = function (d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1); };
  var vnDate = function (iso) { return iso ? iso.split('-').reverse().join('/') : ''; };
  var range = function (start, n) { var a = []; for (var i = 0; i < n; i++) a.push(addDays(start, i)); return a; };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var fmt = function (n) { return Number(n).toLocaleString('vi-VN'); };
  var vn1 = function (n) { return n.toFixed(1).replace('.', ','); };
  var b1 = function (n) { return Number(n).toFixed(1); };
  var DSHORT = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  var DFULL = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
  var SKILLS = ['Nghe', 'Đọc', 'Viết', 'Nói', 'Từ vựng'];
  var PAL = [['#3A6FC4', '#234E91', '#DFE8F7'], ['#BE5220', '#9A3F15', '#F8E3D7'], ['#26795A', '#1D5E42', '#DDEFE6'], ['#B04E9A', '#7E3170', '#F3E0EE'], ['#237777', '#1C6262', '#D9EEEE'], ['#94680F', '#7F5A0E', '#F6ECD3']];
  var BORDER = '#7F8A80';

  // ================= dữ liệu mặc định (chỉ nằm trong bộ nhớ cho tới lần sửa đầu tiên) =================
  function defaultProfile() {
    return {
      v: 1, n: 1,
      vision: 'Sống chậm, khỏe và sâu sắc hơn; đủ tiếng Anh để làm việc với thế giới; chia sẻ điều mình biết cho người đi sau.',
      goals: [
        { id: 'eng', core: 1, name: 'IELTS 7.0', short: 'IELTS', kind: 'num', unit: 'buổi', base: 0, target: 200, step: 1, color: 0, why: 'Đủ tiếng Anh để làm việc với những người giỏi trên khắp thế giới.', deadline: '', tag: 'Trọng tâm' },
        { id: 'run', core: 1, name: 'Chạy sáng đều đặn 150 buổi', short: 'Chạy bộ', kind: 'num', unit: 'buổi', base: 0, target: 150, step: 1, color: 1, why: 'Đủ khỏe để đi xa hơn, cả trên đường chạy lẫn trong công việc.', deadline: '2027-12-31', tag: 'Thói quen' },
        { id: 'read', name: 'Đọc 6.000 trang sách', short: 'Đọc sách', kind: 'num', unit: 'trang', base: 0, target: 6000, step: 20, color: 2, weekTarget: 5, why: 'Để nghĩ sâu hơn và sống chậm lại giữa nhịp sống nhanh.', deadline: '2027-12-31', tag: 'Thói quen' },
        { id: 'blog', name: 'Ra mắt blog cá nhân', short: 'Blog', kind: 'mile', unit: 'trạm', target: 5, mileDone: 0, color: 3, weekTarget: 2, why: 'Chia sẻ kinh nghiệm nghề thiết kế để truyền cảm hứng cho người trẻ.', deadline: '2027-06-30', tag: 'Dự án', steps: ['Chọn tên và tên miền', 'Thiết kế giao diện blog', 'Viết 3 bài đầu tiên', 'Ra mắt công khai', 'Có 100 người đọc đều đặn'] }
      ],
      subs: [
        { id: 's1', parent: 'eng', tier: 'month', name: 'Xong chặng 1 Nền tảng', measure: 'done', doneIn: {} },
        { id: 's2', parent: 'eng', tier: 'week', name: 'Học 5/6 tối, ưu tiên kỹ năng yếu nhất', measure: 'done', doneIn: {} },
        { id: 's3', parent: 'run', tier: 'month', name: 'Chạy sáng', measure: 'count', target: 16, unit: 'buổi', doneIn: {} },
        { id: 's4', parent: 'run', tier: 'week', name: '4 sáng ngày thường + 1 buổi dài', measure: 'done', doneIn: {} },
        { id: 's5', parent: 'read', tier: 'month', name: 'Đọc sách', measure: 'count', target: 400, unit: 'trang', doneIn: {} },
        { id: 's6', parent: 'read', tier: 'week', name: '20 trang mỗi tối', measure: 'done', doneIn: {} },
        { id: 's7', parent: 'blog', tier: 'month', name: 'Viết xong 3 bài đầu tiên', measure: 'done', doneIn: {} }
      ],
      ielts: {
        exam: '', goal: 7,
        bands: { 'Nghe': { now: null, target: 7.5 }, 'Đọc': { now: null, target: 7.5 }, 'Viết': { now: null, target: 6.5 }, 'Nói': { now: null, target: 6.5 } },
        mocks: [],
        plan: [
          { skill: 'Nghe', task: '1 đề Listening Section 3–4, nghe lại đoạn sai', min: 45 },
          { skill: 'Đọc', task: '1 bài Reading Passage, chữa lỗi và ghi từ mới', min: 45 },
          { skill: 'Viết', task: 'Writing Task 1: 20 phút viết, 20 phút tự sửa', min: 45 },
          { skill: 'Nói', task: 'Ghi âm Speaking Part 2, nghe lại và sửa 3 lỗi', min: 30 },
          { skill: 'Từ vựng', task: 'Ôn 30 từ học thuật theo chủ đề và collocation', min: 30 },
          { skill: 'Viết', task: 'Writing Task 2 trọn vẹn trong 40 phút', min: 60 },
          { skill: 'Nghỉ', task: 'Nghỉ học, sáng nay dành cho nhìn lại tuần', min: 0 }
        ],
        errors: []
      },
      plans: {}, monthNotes: {},
      saved: { q2: true, q26: true, q32: true }, myQuotes: []
    };
  }
  var EMPTY_DAY = Object.freeze({});
  var planDefault = function () { return { runs: 4, ie: 5, focus: '', picks: [], done: {}, notes: ['', '', ''] }; };

  // ================= kho dữ liệu =================
  var P = defaultProfile();     // hồ sơ đang dùng
  var M = {};                   // { 'yyyy-mm': { days: { 'dd': DayRec } } }
  var S = { mode: 'loading', profileOk: false, monthsOk: false, timedOut: false, err: null, everSaved: false };
  var db = null, uid = null, profRef = null, monthsCol = null, LS = null;
  var W = {};                   // hàng đợi ghi theo từng tài liệu
  var app = null;

  function canWrite() { return S.mode === 'local' || ((S.mode === 'db' || S.mode === 'sb') && S.profileOk && S.monthsOk); }
  var writeDoc = null;   // (key, data) -> Promise, do kho đang dùng đặt
  function pending(key) { var w = W[key]; return !!(w && (w.timer || w.inflight || w.dirty)); }
  function anyPending() { for (var k in W) if (pending(k)) return true; return false; }

  function persistLocal() {
    if (!LS) return;
    try { LS.setItem('loi.v1', JSON.stringify({ P: P, M: M })); } catch (e) { /* hết chỗ hoặc bị chặn */ }
  }
  function markDirty(key) {
    if (S.mode === 'local') { persistLocal(); return; }
    var w = W[key] || (W[key] = {});
    w.dirty = true;
    clearTimeout(w.timer);
    w.timer = setTimeout(function () { w.timer = null; flush(key); }, 700);
  }
  function flush(key) {
    var w = W[key];
    if (!w || !w.dirty) return;
    if (w.inflight) return;
    if (w.timer) { clearTimeout(w.timer); w.timer = null; }
    w.dirty = false; w.inflight = true;
    var data = key === 'profile' ? P : M[key];
    writeDoc(key, clone(data)).then(function () {
      S.err = null; S.everSaved = true; w.retry = 0;
    }, function (e) {
      var code = (e && e.code) || 'unavailable';
      S.err = code;
      if ((code === 'unavailable' || code === 'resource_exhausted') && (w.retry || 0) < 3) {
        w.retry = (w.retry || 0) + 1; w.dirty = true;
        w.timer = setTimeout(function () { w.timer = null; flush(key); }, 1500 * w.retry + Math.random() * 1000);
      }
    }).then(function () {
      w.inflight = false;
      if (w.dirty && !w.timer) flush(key);
      if (app) app.onChange();
    });
    if (app) app.onChange();
  }
  function flushAll() { for (var k in W) if (W[k].dirty) flush(k); }

  // mọi thay đổi dữ liệu đi qua 2 hàm này
  function editP(fn) {
    if (!canWrite()) { toastWait(); return; }
    var np = clone(P); fn(np); P = np; markDirty('profile'); app.onChange();
  }
  function editDay(iso, fn) {
    if (!canWrite()) { toastWait(); return; }
    var ym = iso.slice(0, 7), dd = iso.slice(8);
    var doc = clone(M[ym] || { days: {} });
    if (!doc.days) doc.days = {};
    var rec = doc.days[dd] || {};
    fn(rec);
    doc.days[dd] = rec;
    M[ym] = doc; markDirty(ym); app.onChange();
  }
  function dayRec(iso) { var m = M[iso.slice(0, 7)]; return (m && m.days && m.days[iso.slice(8)]) || EMPTY_DAY; }

  function sanitizeProfile(d) {
    var base = defaultProfile();
    var out = Object.assign({}, base, clone(d));
    out.ielts = Object.assign({}, base.ielts, out.ielts || {});
    if (!Array.isArray(out.ielts.plan) || out.ielts.plan.length !== 7) out.ielts.plan = base.ielts.plan;
    if (!Array.isArray(out.goals) || !out.goals.length) out.goals = base.goals;
    ['eng', 'run'].forEach(function (id) { if (!out.goals.some(function (g) { return g.id === id; })) out.goals.unshift(base.goals.find(function (g) { return g.id === id; })); });
    ['subs', 'myQuotes'].forEach(function (k) { if (!Array.isArray(out[k])) out[k] = []; });
    ['plans', 'monthNotes', 'saved'].forEach(function (k) { if (!out[k] || typeof out[k] !== 'object') out[k] = {}; });
    return out;
  }

  function startLocal(reason) {
    S.mode = 'local'; S.localReason = reason;
    try { LS = window.localStorage; var raw = LS && LS.getItem('loi.v1'); if (raw) { var o = JSON.parse(raw); P = sanitizeProfile(o.P || {}); M = o.M || {}; } } catch (e) { LS = null; }
    if (app) app.onChange();
  }

  function startDb() {
    var loadTimer = setTimeout(function () { S.timedOut = true; if (app) app.onChange(); }, 10000);
    var check = function () { if (S.profileOk && S.monthsOk) { clearTimeout(loadTimer); S.timedOut = false; } if (app) app.onChange(); };
    profRef = db.doc('data/users/' + uid + '/profile');
    monthsCol = profRef.collection('months');
    writeDoc = function (key, d) { return (key === 'profile' ? profRef : monthsCol.doc(key)).set(d); };
    profRef.onSnapshot(function (snap) {
      if (!pending('profile')) { if (snap.exists) P = sanitizeProfile(snap.data()); }
      if (!snap.metadata.fromCache) S.profileOk = true;
      check();
    }, function (e) { S.err = (e && e.code) || 'unavailable'; S.dead = true; clearTimeout(loadTimer); if (app) app.onChange(); });
    monthsCol.onSnapshot(function (qs) {
      var next = {};
      qs.docs.forEach(function (d) { next[d.id] = pending(d.id) ? M[d.id] : clone(d.data() || {}); });
      Object.keys(M).forEach(function (k) { if (pending(k)) next[k] = M[k]; });
      M = next;
      if (!qs.metadata.fromCache) S.monthsOk = true;
      check();
    }, function (e) { S.err = (e && e.code) || 'unavailable'; S.dead = true; clearTimeout(loadTimer); if (app) app.onChange(); });
  }

  // ---------- Supabase (bản web riêng) ----------
  var sb = null, sbUser = null, sbLastLoad = 0;
  function sbLoad() {
    var uidNow = sbUser && sbUser.id;
    sbLastLoad = Date.now();
    return sb.from('loi_docs').select('key,data').then(function (res) {
      if (res.error) throw res.error;
      if (!sbUser || sbUser.id !== uidNow) return;
      res.data.forEach(function (r) {
        if (pending(r.key)) return;
        if (r.key === 'profile') P = sanitizeProfile(r.data || {}); else M[r.key] = r.data || { days: {} };
      });
      S.profileOk = true; S.monthsOk = true; S.timedOut = false; S.loadFailed = false;
      if (S.err === 'load') S.err = null;
      app.onChange();
    });
  }
  function sbSession(session) {
    var u = (session && session.user) || null;
    if (u && sbUser && u.id === sbUser.id) return;
    if (!u && !sbUser && U.auth.need) return;
    sbUser = u;
    P = defaultProfile(); M = {}; W = {};
    S.profileOk = false; S.monthsOk = false; S.err = null; S.everSaved = false; S.timedOut = false;
    if (!u) { U.auth = Object.assign({}, U.auth, { need: true, busy: false }); app.onChange(); return; }
    U.auth = { need: false, email: u.email || '', sent: false, busy: false, err: '' };
    var t = setTimeout(function () { S.timedOut = true; app.onChange(); }, 10000);
    app.onChange();
    sbLoad().then(function () { clearTimeout(t); }, function () { clearTimeout(t); S.timedOut = true; S.loadFailed = true; app.onChange(); });
  }
  function bootSupabase(cfg) {
    S.mode = 'sb';
    sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' } });
    writeDoc = function (key, d) {
      return sb.from('loi_docs').upsert({ user_id: sbUser.id, key: key, data: d, updated_at: new Date().toISOString() }, { onConflict: 'user_id,key' }).then(function (r) {
        if (r.error) throw { code: /^(4|PGRST)/.test(String(r.error.code || '')) && !/JWT|auth/i.test(r.error.message || '') ? 'invalid_argument' : 'unavailable', message: r.error.message };
      });
    };
    sb.auth.onAuthStateChange(function (ev, session) { setTimeout(function () { sbSession(session); }, 0); });
    sb.auth.getSession().then(function (r) { sbSession(r.data && r.data.session); });
    window.addEventListener('focus', function () {
      if (sbUser && !anyPending() && Date.now() - sbLastLoad > 20000) sbLoad().catch(function () { /* thử lại lần sau */ });
    });
  }
  function sendLink() {
    var email = (U.auth.email || '').trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || U.auth.busy) return;
    U.auth = Object.assign({}, U.auth, { busy: true, err: '' }); app.onChange();
    sb.auth.signInWithOtp({ email: email, options: { emailRedirectTo: location.origin + location.pathname } }).then(function (r) {
      if (r.error) U.auth = Object.assign({}, U.auth, { busy: false, err: /rate|seconds/i.test(r.error.message || '') ? 'Gửi hơi nhiều lần. Đợi ít phút rồi thử lại.' : 'Chưa gửi được link: ' + r.error.message });
      else U.auth = Object.assign({}, U.auth, { busy: false, sent: true });
      app.onChange();
    }, function () { U.auth = Object.assign({}, U.auth, { busy: false, err: 'Không kết nối được. Kiểm tra mạng rồi thử lại.' }); app.onChange(); });
  }
  function signOut() {
    flushAll();
    var go = function () { sb.auth.signOut().then(function () { sbSession(null); }); };
    if (anyPending()) setTimeout(go, 1500); else go();
  }

  // ================= Bản đồ sống (nhúng mau/?live=1 vào màn Bản đồ) =================
  var MAPDATA = null, MAPACT = null, mapFrame = null, mapSig = '', mapSelf = false, mapReady = false;
  function sigOf(d) { return d ? JSON.stringify(d) : ''; }
  function placeMap() {
    if (!mapFrame) return;
    var side = document.querySelector('.side'), r = side && side.getBoundingClientRect();
    var left = r && r.width && r.right > 0 ? Math.round(r.right) : 0;
    mapFrame.style.left = left + 'px'; mapFrame.style.width = (innerWidth - left) + 'px';
  }
  function loadMap(noIntro) {
    mapReady = false; mapSig = sigOf(MAPDATA);
    mapFrame.dataset.noIntro = noIntro ? '1' : '';
    mapFrame.src = 'mau/?live=1&t=' + Date.now();
  }
  function sendMapData() {
    if (!mapFrame || !mapFrame.contentWindow || !MAPDATA) return;
    var payload = JSON.parse(JSON.stringify(MAPDATA)); payload.noIntro = mapFrame.dataset.noIntro === '1';
    mapFrame.contentWindow.postMessage({ src: 'labanapp', type: 'data', payload: payload }, location.origin);
    mapReady = true;
  }
  function syncMap() {
    var on = U.screen === 'goals' && canWrite() && !!MAPDATA;
    document.documentElement.classList.toggle('mapOn', on);
    if (!on) { if (mapFrame) mapFrame.style.display = 'none'; return; }
    if (!mapFrame) {
      mapFrame = document.createElement('iframe');
      mapFrame.title = 'Bản đồ sống';
      mapFrame.setAttribute('allow', 'autoplay');
      mapFrame.style.cssText = 'position:fixed;top:0;left:252px;width:calc(100vw - 252px);height:100vh;border:0;z-index:12;background:#F3EFE5';
      document.body.appendChild(mapFrame);
      addEventListener('resize', placeMap);
      loadMap(false);
    } else if (mapFrame.style.display === 'none') {
      mapFrame.style.display = 'block';
      // dữ liệu đổi khi đang ở màn khác: dựng lại bản đồ (không chạy lại đoạn mở đầu)
      if (sigOf(MAPDATA) !== mapSig) loadMap(true);
    } else if (sigOf(MAPDATA) !== mapSig) {
      // thay đổi do chính bản đồ gây ra thì bản đồ đã tự cập nhật; thay đổi khác (thêm/sửa mục tiêu…) thì dựng lại
      if (mapSelf) mapSig = sigOf(MAPDATA); else if (mapReady) loadMap(true);
    }
    mapSelf = false;
    mapFrame.style.display = 'block';
    placeMap();
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || e.data.src !== 'labanmap' || !mapFrame || e.source !== mapFrame.contentWindow) return;
    var m = e.data, now = new Date(), tIso = isoOf(now), wd = wdOf(now), PLAN = P.ielts.plan;
    if (m.type === 'ready') { sendMapData(); return; }
    if (m.type === 'run' || m.type === 'ie') {
      if (!canWrite()) { toastWait(); return; }
      mapSelf = true;
      if (m.type === 'run') editDay(tIso, function (r) { if (m.on) { r.run = { t: hm() }; delete r.runRest; } else { delete r.run; delete r.runRest; } });
      else editDay(tIso, function (r) { if (m.on) { r.ie = { min: m.min || PLAN[wd].min || 45, t: hm(), skill: PLAN[wd].min ? PLAN[wd].skill : 'Tự chọn' }; delete r.ieRest; } else { delete r.ie; delete r.ieRest; } });
      return;
    }
    if (m.type === 'detail') { set(m.id === 'eng' ? { screen: 'ielts' } : { screen: 'detail', goalId: m.id }); return; }
    if (m.type === 'edit' && MAPACT) { MAPACT.edit(m.id); return; }
    if (m.type === 'add' && MAPACT) { MAPACT.add(); return; }
  });


  // ---------- hộp thoại: đưa con trỏ vào trong, giữ Tab bên trong, Esc để đóng, đóng xong trả con trỏ về chỗ cũ ----------
  var dlgOpen = false, dlgOpener = null, lastFocus = null;
  var FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  function curDialog() { return document.querySelector('[role="dialog"][aria-modal="true"]'); }
  document.addEventListener('focusin', function (e) { if (!e.target.closest || !e.target.closest('[role="dialog"]')) lastFocus = e.target; });
  function manageDialog() {
    var d = curDialog();
    if (d && !dlgOpen) {
      dlgOpen = true; dlgOpener = lastFocus;
      setTimeout(function () {
        var dd = curDialog(); if (!dd || dd.contains(document.activeElement)) return;
        var f = dd.querySelector('input:not([type=hidden]):not([disabled]), textarea') || dd.querySelector(FOCUSABLE);
        if (f) f.focus();
      }, 40);
    } else if (!d && dlgOpen) {
      dlgOpen = false;
      var o = dlgOpener; dlgOpener = null;
      var sig = o ? o.tagName + '|' + (o.textContent || '').trim() + '|' + (o.getAttribute('aria-label') || '') : '';
      setTimeout(function () {
        var t = o && document.contains(o) ? o : null;
        // nút mở có thể đã được vẽ lại (vd. nút Ghi nhanh ẩn khi hộp thoại mở): tìm lại nút giống hệt
        if (!t && sig) t = [].find.call(document.querySelectorAll('button, a, input'), function (x) { return x.tagName + '|' + (x.textContent || '').trim() + '|' + (x.getAttribute('aria-label') || '') === sig; }) || null;
        if (!t) t = document.getElementById('noi-dung');
        if (t) t.focus();
      }, 30);
    }
  }
  document.addEventListener('keydown', function (e) {
    var d = curDialog(); if (!d) return;
    if (e.key === 'Escape') { var c = d.querySelector('button[aria-label="Đóng"]'); if (c) { e.preventDefault(); c.click(); } return; }
    if (e.key !== 'Tab') return;
    var list = [].filter.call(d.querySelectorAll(FOCUSABLE), function (x) { return x.offsetParent !== null; });
    if (!list.length) return;
    var first = list[0], last = list[list.length - 1];
    if (!d.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  function boot() {
    var cfg = window.LOI_CONFIG;
    if (cfg && cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase) { bootSupabase(cfg); return; }
    if (!window.claude || typeof window.claude.use !== 'function') { startLocal('none'); return; }
    S.mode = 'loading';
    Promise.all([window.claude.use('db'), window.claude.use('user')]).then(function (r) {
      db = r[0];
      var user = r[1];
      if (!db || !user) { startLocal('nodb'); return null; }
      return Promise.resolve(user.id()).then(function (id) {
        if (!id) { startLocal('noid'); return; }
        uid = id; S.mode = 'db'; startDb();
      });
    }).catch(function () { startLocal('nodb'); });
  }
  window.addEventListener('pagehide', flushAll);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flushAll(); });

  // ================= kho câu nói =================
  var QROWS = [
    ['q1', 'kien', 'ok', 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', 'Ta là những gì ta làm lặp đi lặp lại. Vậy nên sự xuất sắc không phải một hành động, mà là một thói quen.', 'Will Durant', 'Sách The Story of Philosophy (1926), tóm lược tư tưởng của Aristotle. Hay bị ghi nhầm là lời của chính Aristotle.', 'habit', 'thói quen'],
    ['q2', 'kien', 'ok', 'You do not rise to the level of your goals. You fall to the level of your systems.', 'Bạn không vươn lên ngang tầm mục tiêu. Bạn chỉ đứng ở đúng tầm của hệ thống thói quen mình có.', 'James Clear', 'Sách Atomic Habits (2018).', 'systems', 'hệ thống, cách làm hằng ngày'],
    ['q3', 'kien', 'ok', 'Every action you take is a vote for the type of person you wish to become.', 'Mỗi việc bạn làm là một lá phiếu cho con người mà bạn muốn trở thành.', 'James Clear', 'Sách Atomic Habits (2018).', 'vote', 'lá phiếu; bỏ phiếu'],
    ['q4', 'kien', 'dg', 'Fall seven times, stand up eight.', 'Ngã bảy lần, đứng dậy tám lần.', 'Tục ngữ Nhật Bản', 'Nana korobi ya oki (七転び八起き).', 'stand up', 'đứng dậy'],
    ['q5', 'kien', 'gan', 'It does not matter how slowly you go as long as you do not stop.', 'Đi chậm cũng không sao, miễn là đừng dừng lại.', 'Khổng Tử', 'Không có trong Luận Ngữ. Gần với tục ngữ Trung Hoa “không sợ chậm, chỉ sợ đứng yên”.', 'slowly', 'một cách chậm rãi'],
    ['q6', 'kien', 'ok', 'Perseverance is not a long race; it is many short races one after another.', 'Kiên trì không phải một cuộc đua dài, mà là nhiều cuộc đua ngắn nối tiếp nhau.', 'Walter Elliott', 'Linh mục người Mỹ, sách The Spiritual Life (1918), theo Wikiquote.', 'perseverance', 'sự bền bỉ, kiên trì'],
    ['q7', 'kien', 'gan', 'Success is the sum of small efforts, repeated day in and day out.', 'Thành công là tổng của những nỗ lực nhỏ, lặp lại ngày qua ngày.', 'Robert Collier', 'Chính sách của Collier ghi đây là thơ của Florence Taylor (theo nhà nghiên cứu Barry Popik).', 'efforts', 'những nỗ lực'],
    ['q8', 'kien', 'gan', 'Motivation is what gets you started. Habit is what keeps you going.', 'Động lực giúp bạn bắt đầu. Thói quen giúp bạn đi tiếp.', 'Jim Ryun', 'Cũng hay được gán cho Jim Rohn. Chưa tìm thấy nơi xuất hiện đầu tiên.', 'motivation', 'động lực'],
    ['q9', 'kien', 'dg', 'Keep grinding an iron bar, and one day it becomes a needle.', 'Có công mài sắt, có ngày nên kim.', 'Tục ngữ Việt Nam', 'Câu tiếng Anh là bản dịch nghĩa.', 'grinding', 'mài, mài giũa'],
    ['q10', 'kien', 'dg', 'Little by little, the ant fills its nest.', 'Kiến tha lâu cũng đầy tổ.', 'Tục ngữ Việt Nam', 'Câu tiếng Anh là bản dịch nghĩa.', 'Little by little', 'từng chút một'],
    ['q11', 'kien', 'dg', 'All beginnings are hard.', 'Vạn sự khởi đầu nan.', 'Thành ngữ Hán Việt', 'Câu tiếng Anh là bản dịch nghĩa.', 'beginnings', 'những sự khởi đầu'],
    ['q12', 'kien', 'gan', 'It always seems impossible until it’s done.', 'Mọi việc luôn có vẻ bất khả thi, cho tới khi nó được làm xong.', 'Nelson Mandela', 'Quỹ Nelson Mandela không có ghi nhận câu này. Quote Investigator tìm thấy dạng gần giống từ năm 1965.', 'impossible', 'bất khả thi'],
    ['q13', 'kien', 'gan', 'Whether you think you can, or you think you can’t, you’re right.', 'Dù bạn nghĩ mình làm được hay không làm được, bạn đều đúng.', 'Henry Ford', 'Quote Investigator: bản in sớm nhất gán cho Ford là năm 1947, sau khi ông mất.', 'Whether', 'dù… hay…'],
    ['q14', 'kien', 'ok', 'A journey of a thousand miles begins with a single step.', 'Hành trình vạn dặm bắt đầu từ một bước chân.', 'Lão Tử', 'Đạo Đức Kinh, chương 64 (theo bản dịch phổ biến).', 'journey', 'hành trình'],
    ['q15', 'kien', 'ok', 'Nothing is too hard; only fear a heart that is not steadfast.', 'Không có việc gì khó, chỉ sợ lòng không bền. Đào núi và lấp biển, quyết chí ắt làm nên.', 'Hồ Chí Minh', 'Bài thơ tặng thanh niên xung phong (1951). Câu tiếng Anh là bản dịch nghĩa hai câu đầu.', 'steadfast', 'bền lòng, kiên định'],
    ['q16', 'kien', 'ok', 'The road is hard not because of rivers and mountains, but because the heart fears them.', 'Đường đi khó, không khó vì ngăn sông cách núi, mà khó vì lòng người ngại núi e sông.', 'Nguyễn Bá Học', 'Nhà văn đầu thế kỷ XX. Câu tiếng Anh là bản dịch nghĩa.', 'fears', 'e sợ'],
    ['q17', 'hoc', 'ok', 'The limits of my language mean the limits of my world.', 'Giới hạn ngôn ngữ của tôi là giới hạn thế giới của tôi.', 'Ludwig Wittgenstein', 'Tractatus Logico-Philosophicus (1921), mệnh đề 5.6.', 'limits', 'giới hạn'],
    ['q18', 'hoc', 'gan', 'If you talk to a man in a language he understands, that goes to his head. If you talk to him in his language, that goes to his heart.', 'Nói bằng ngôn ngữ người ta hiểu, lời ấy đi vào đầu. Nói bằng chính tiếng mẹ đẻ của họ, lời ấy đi vào tim.', 'Nelson Mandela', 'Chưa tìm thấy bài phát biểu gốc. Bản in sớm nhất tìm được là một cuốn sách năm 1996.', 'heart', 'trái tim'],
    ['q19', 'hoc', 'gan', 'Live as if you were to die tomorrow. Learn as if you were to live forever.', 'Hãy sống như thể ngày mai bạn sẽ chết. Hãy học như thể bạn sẽ sống mãi mãi.', 'Mahatma Gandhi', 'Chưa tìm thấy trong các bài viết của Gandhi. Ý tương tự đã có từ trước thời ông.', 'forever', 'mãi mãi'],
    ['q20', 'hoc', 'gan', 'An investment in knowledge pays the best interest.', 'Đầu tư vào tri thức luôn sinh lời cao nhất.', 'Benjamin Franklin', 'Không có trong các tác phẩm của Franklin. Ý gần giống xuất hiện trên báo Mỹ năm 1852.', 'interest', 'tiền lãi (cũng có nghĩa là sự quan tâm)'],
    ['q21', 'hoc', 'ok', 'Learn, learn more, learn forever.', 'Học, học nữa, học mãi.', 'V. I. Lenin', 'Câu quen thuộc ở Việt Nam, rút gọn từ ý trong bài “Thà ít mà tốt” (1923).', 'Learn', 'học'],
    ['q22', 'hoc', 'dg', 'Travel for a day, and you gain a basket of wisdom.', 'Đi một ngày đàng, học một sàng khôn.', 'Tục ngữ Việt Nam', 'Câu tiếng Anh là bản dịch nghĩa.', 'wisdom', 'sự khôn ngoan'],
    ['q23', 'hoc', 'dg', 'Learning from a teacher is no match for learning from friends.', 'Học thầy không tày học bạn.', 'Tục ngữ Việt Nam', 'Câu tiếng Anh là bản dịch nghĩa.', 'no match for', 'không sánh bằng'],
    ['q24', 'hoc', 'ok', 'In learning you will teach, and in teaching you will learn.', 'Trong khi học, bạn sẽ dạy; và trong khi dạy, bạn sẽ học.', 'Phil Collins', 'Bài hát “Son of Man” trong phim Tarzan (1999).', 'teach', 'dạy'],
    ['q25', 'chay', 'ok', 'Pain is inevitable. Suffering is optional.', 'Đau là điều không tránh khỏi. Khổ thì tùy bạn chọn.', 'Haruki Murakami', 'Murakami nhắc lại câu thần chú của một vận động viên, trong sách “Tôi nói gì khi nói về chạy bộ” (2007).', 'inevitable', 'không thể tránh khỏi'],
    ['q26', 'chay', 'ok', 'The miracle isn’t that I finished. The miracle is that I had the courage to start.', 'Phép màu không phải là tôi đã về đích. Phép màu là tôi đã đủ can đảm để bắt đầu.', 'John Bingham', 'Vận động viên marathon, cây bút lâu năm của tạp chí Runner’s World.', 'courage', 'lòng can đảm'],
    ['q27', 'chay', 'ok', 'Run when you can, walk if you have to, crawl if you must; just never give up.', 'Chạy khi còn chạy được, đi bộ khi cần, bò nếu buộc phải bò, chỉ đừng bao giờ bỏ cuộc.', 'Dean Karnazes', 'Sách Ultramarathon Man (2006).', 'crawl', 'bò'],
    ['q28', 'chay', 'gan', 'If you want to win something, run 100 meters. If you want to experience something, run a marathon.', 'Muốn chiến thắng, hãy chạy 100 mét. Muốn trải nghiệm, hãy chạy marathon.', 'Emil Zátopek', 'Được trích rất rộng rãi nhưng chưa tìm thấy nguồn gốc. Bản “run a mile” là biến thể về sau.', 'experience', 'trải nghiệm'],
    ['q29', 'chay', 'ok', 'Take care of your body. It’s the only place you have to live.', 'Hãy chăm sóc cơ thể. Đó là nơi duy nhất bạn có để sống.', 'Jim Rohn', 'In trong The Treasury of Quotes (1994), theo nhà nghiên cứu Barry Popik.', 'Take care of', 'chăm sóc'],
    ['q30', 'chay', 'ok', 'Every healthy citizen makes the whole nation healthy.', 'Mỗi một người dân yếu ớt tức là cả nước yếu ớt, mỗi một người dân mạnh khỏe tức là cả nước mạnh khỏe.', 'Hồ Chí Minh', 'Lời kêu gọi toàn dân tập thể dục (1946). Câu tiếng Anh là bản dịch nghĩa.', 'healthy', 'khỏe mạnh'],
    ['q31', 'chay', 'dg', 'Slow and steady wins the race.', 'Chậm mà chắc.', 'Tục ngữ', 'Tiếng Anh có câu tương đương, từ truyện ngụ ngôn Rùa và Thỏ.', 'steady', 'đều đặn, vững vàng'],
    ['q32', 'cham', 'ok', 'Almost everything will work again if you unplug it for a few minutes, including you.', 'Hầu như mọi thứ sẽ chạy lại nếu bạn rút điện vài phút, kể cả chính bạn.', 'Anne Lamott', 'Bài nói TED (2017).', 'unplug', 'rút phích cắm, ngắt kết nối'],
    ['q33', 'cham', 'ok', 'Rest is not idleness, and to lie sometimes on the grass under trees on a summer’s day … is by no means a waste of time.', 'Nghỉ ngơi không phải lười biếng. Thỉnh thoảng nằm trên cỏ dưới tán cây một ngày hè… chẳng hề phí thời gian.', 'John Lubbock', 'Sách The Use of Life (1894).', 'idleness', 'sự lười nhác, nhàn rỗi'],
    ['q34', 'cham', 'gan', 'Nature does not hurry, yet everything is accomplished.', 'Thiên nhiên chẳng bao giờ vội, vậy mà mọi thứ vẫn hoàn thành.', 'Lão Tử', 'Là cách diễn đạt hiện đại, không thấy nguyên văn trong Đạo Đức Kinh.', 'hurry', 'vội vàng'],
    ['q35', 'cham', 'ok', 'Walk as if you are kissing the Earth with your feet.', 'Hãy bước đi như thể bàn chân bạn đang hôn lên mặt đất.', 'Thiền sư Thích Nhất Hạnh', 'Lời dạy về thiền hành.', 'kissing', 'đang hôn'],
    ['q36', 'cham', 'gan', 'Happiness is not something ready made. It comes from your own actions.', 'Hạnh phúc không phải thứ làm sẵn. Nó đến từ chính hành động của bạn.', 'Đức Đạt-lai Lạt-ma', 'Chưa tìm thấy trong sách hay bài nói của ngài.', 'ready made', 'làm sẵn, có sẵn'],
    ['q37', 'cham', 'dg', 'When you eat a fruit, remember who planted the tree.', 'Ăn quả nhớ kẻ trồng cây.', 'Tục ngữ Việt Nam', 'Câu tiếng Anh là bản dịch nghĩa.', 'planted', 'đã trồng'],
    ['q38', 'sang', 'ok', 'Design is not just what it looks like and feels like. Design is how it works.', 'Thiết kế không chỉ là trông thế nào, cảm thấy ra sao. Thiết kế là nó vận hành thế nào.', 'Steve Jobs', 'Phỏng vấn trên The New York Times Magazine (2003).', 'how it works', 'cách nó vận hành'],
    ['q39', 'sang', 'ok', 'Good design is as little design as possible.', 'Thiết kế tốt là thiết kế càng ít càng tốt.', 'Dieter Rams', 'Nguyên tắc thứ 10 trong “10 nguyên tắc của thiết kế tốt”.', 'little', 'ít'],
    ['q40', 'sang', 'ok', 'The best way to predict the future is to invent it.', 'Cách tốt nhất để đoán trước tương lai là tự tạo ra nó.', 'Alan Kay', 'Nói tại Xerox PARC (1971).', 'predict', 'dự đoán'],
    ['q41', 'sang', 'ok', 'Done is better than perfect.', 'Xong còn hơn hoàn hảo.', 'Khẩu hiệu ở văn phòng Facebook', 'Được Sheryl Sandberg nhắc lại trong sách Lean In (2013).', 'perfect', 'hoàn hảo'],
    ['q42', 'sang', 'ok', 'Have no fear of perfection — you’ll never reach it.', 'Đừng sợ sự hoàn hảo, bạn sẽ chẳng bao giờ chạm tới nó đâu.', 'Salvador Dalí', 'Tự truyện The Secret Life of Salvador Dalí (1948), theo Creative Bloq.', 'perfection', 'sự hoàn hảo'],
    ['q43', 'sang', 'dg', 'One tree alone can’t make a mountain; three trees together make a high hill.', 'Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.', 'Ca dao Việt Nam', 'Câu tiếng Anh là bản dịch nghĩa.', 'together', 'cùng nhau']
  ];
  var QUOTES = QROWS.map(function (r) { return { id: r[0], c: r[1], st: r[2], en: r[3], vi: r[4], by: r[5], note: r[6], w: r[7], wv: r[8] }; });

  // ================= trạng thái giao diện (không lưu) =================
  var U = {
    screen: 'today', goalId: 'read', chainId: 'eng', tier: 2, reviewTab: 'week', revOff: 0,
    open: false, draft: null, ge: null, iem: null, newTask: '', ieMin: 0, visionDraft: null,
    auth: { need: false, email: '', sent: false, busy: false, err: '' },
    qShift: 0, qFilter: 'all', qDraft: { en: '', vi: '', by: '', w: '', c: 'kien' }, cel: null, celN: 0, planSaved: false
  };
  function set(patch) { Object.assign(U, patch); app.onChange(); }
  function toastWait() { cheer({ color: '#8A948E', title: 'Đang tải dữ liệu…', extra: 'Đợi vài giây rồi thử lại nhé.', quiet: true }); }
  function cheer(c) {
    var n = (U.celN || 0) + 1;
    var PH = [['Well done!', 'Làm tốt lắm'], ['Keep going!', 'Cứ thế tiến lên'], ['Nice work!', 'Đẹp lắm'], ['One step closer!', 'Gần đích thêm một bước'], ['You did it!', 'Bạn làm được rồi']];
    var p = c.quiet ? ['', ''] : PH[n % PH.length];
    U.celN = n; U.cel = Object.assign({ n: n, en: p[0], vi: p[1], extra: '' }, c);
    setTimeout(function () { if (U.cel && U.cel.n === n) { U.cel = null; app.onChange(); } }, 2800);
    app.onChange();
  }

  function goalById(id) { return P.goals.find(function (g) { return g.id === id; }); }
  function suggest(text) {
    var t = (text || '').toLowerCase();
    if (!t.trim()) return null;
    var has = function (id) { return !!goalById(id); };
    if (has('blog') && /blog|bài viết|tên miền/.test(t)) return 'blog';
    if (/ielts|tiếng anh|english|từ mới|từ vựng|podcast|speaking|writing|listening|reading|luyện nói|luyện nghe/.test(t)) return 'eng';
    if (has('read') && /đọc|sách|trang|chương/.test(t)) return 'read';
    if (/chạy/.test(t)) return 'run';
    var hit = P.goals.find(function (g) { return !g.core && g.short && g.short.length >= 3 && t.indexOf(g.short.toLowerCase()) >= 0; });
    return hit ? hit.id : null;
  }

  // ---------- đóng góp từ nhật ký ----------
  // mỗi phần tử: { iso, t, text, goalId, amount, src }
  function contribsOf(iso, rec, plan) {
    var out = [];
    if (rec.run) out.push({ iso: iso, t: runT(rec.run.t), text: wdOf(parseIso(iso)) === 5 ? 'Chạy dài cuối tuần' : 'Chạy bộ buổi sáng', goalId: 'run', amount: 1, src: 'run' });
    if (rec.ie) out.push({ iso: iso, t: rec.ie.t || '', text: 'IELTS · ' + (rec.ie.skill || plan[wdOf(parseIso(iso))].skill) + ' · ' + rec.ie.min + ' phút', goalId: 'eng', amount: 1, src: 'ie' });
    (rec.tasks || []).forEach(function (x) { if (x.done && x.goalId) out.push({ iso: iso, t: x.doneAt || '', text: x.text, goalId: x.goalId, amount: x.amount || 0, src: 'task' }); });
    (rec.entries || []).forEach(function (x) { if (x.goalId) out.push({ iso: iso, t: x.t || '', text: x.text, goalId: x.goalId, amount: x.amount || 0, src: 'entry' }); });
    return out;
  }
  function allDays() {
    var list = [];
    Object.keys(M).forEach(function (ym) {
      var days = (M[ym] && M[ym].days) || {};
      Object.keys(days).forEach(function (dd) { list.push(ym + '-' + dd); });
    });
    return list.sort();
  }
  // tiến độ đóng góp vào goal: mục tiêu cốt lõi chỉ tính từ dấu tích; mục tiêu đếm khác tính theo số lượng
  function gain(g, c) {
    if (g.kind !== 'num') return 0;
    if (g.id === 'eng') return c.src === 'ie' ? 1 : 0;
    if (g.id === 'run') return c.src === 'run' ? 1 : 0;
    return c.amount || 0;
  }
  function logsOf(rec) {
    var n = 0;
    if (rec.run) n++;
    if (rec.ie) n++;
    (rec.tasks || []).forEach(function (x) { if (x.done) n++; });
    n += (rec.entries || []).length;
    return n;
  }
  function energyOf(rec) {
    if (rec.energy) return rec.energy;
    var m = (rec.entries || []).filter(function (e) { return e.mood; }).map(function (e) { return e.mood; });
    return m.length ? m.reduce(function (a, b) { return a + b; }, 0) / m.length : 0;
  }
  // Chạy bộ luôn là buổi sáng: nếu tích muộn thì không lấy giờ tích làm giờ chạy
  function runT(t) { return t && t < '12:00' ? t : '06:30'; }
  function slotOf(t) {
    if (!t) return -1;
    var h = +t.slice(0, 2);
    return h < 8 ? 0 : h < 11 ? 1 : h < 14 ? 2 : h < 18 ? 3 : 4;
  }

  // ================= renderVals =================
  function renderVals() {
    var go = function (screen, extra) { return function () { set(Object.assign({ screen: screen }, extra || {})); try { window.scrollTo(0, 0); } catch (e) { /* */ } }; };
    var nowD = new Date();
    var today = new Date(nowD.getFullYear(), nowD.getMonth(), nowD.getDate());
    var todayIso = isoOf(today);
    var wd = wdOf(today);
    var isWeekend = wd >= 5;
    var mon = mondayOf(today);
    var monIso = isoOf(mon);
    var weekDates = range(mon, 7);
    var thisMonthKey = todayIso.slice(0, 7);
    var IE = P.ielts;
    var PLAN = IE.plan;
    var plan = Object.assign(planDefault(), P.plans[monIso] || {});
    var rec = dayRec(todayIso);
    var days = allDays();
    var recs = {};
    days.forEach(function (iso) { recs[iso] = dayRec(iso); });
    var contribs = [];
    days.forEach(function (iso) { contribs = contribs.concat(contribsOf(iso, recs[iso], PLAN)); });
    var cmap = {};
    contribs.forEach(function (c) { (cmap[c.goalId] = cmap[c.goalId] || []).push(c); });

    // ---------- mục tiêu ----------
    var GOALS = P.goals.map(function (g0) {
      var c = PAL[g0.color] || PAL[0];
      var g = Object.assign({}, g0, { color: c[0], ink: c[1], soft: c[2], ci: g0.color });
      if (g.id === 'eng') g.deadline = IE.exam || '';
      return g;
    });
    var byId = {};
    GOALS.forEach(function (g) { byId[g.id] = g; });
    var weekIsos = weekDates.map(isoOf);
    var goals = GOALS.map(function (g) {
      var mine = cmap[g.id] || [];
      var cur = g.kind === 'done' ? (g.doneFlag ? 1 : 0) : g.kind === 'mile' ? (g.mileDone || 0) : (g.base || 0) + mine.reduce(function (a, c) { return a + gain(g, c); }, 0);
      var target = g.kind === 'done' ? 1 : Math.max(1, g.target || 1);
      var weekTarget = g.id === 'eng' ? plan.ie : g.id === 'run' ? plan.runs + 1 : (g.weekTarget || 3);
      var weekN = mine.filter(function (c) { return weekIsos.indexOf(c.iso) >= 0; }).length;
      var week = Math.min(weekTarget, weekN);
      var pct = Math.min(100, Math.round((cur / target) * 100));
      var dots = [];
      for (var i = 0; i < weekTarget; i++) dots.push({ bg: i < week ? g.color : '#D5D9CF' });
      var left = Math.max(0, target - cur);
      return Object.assign({}, g, {
        cur: cur, target: target, steps: g.steps, week: week, weekTarget: weekTarget, pct: pct, pctLabel: pct + '%', dash: pct + ' 100', dots: dots,
        weekLabel: weekTarget ? week + '/' + weekTarget : '—',
        progress: g.kind === 'done' ? (cur ? 'Đã xong' : 'Chưa xong') : g.kind === 'mile' ? cur + ' / ' + target + ' trạm dừng chân' : fmt(cur) + ' / ' + fmt(target) + ' ' + g.unit,
        remain: left === 0 ? 'Bạn đã tới đỉnh. Chúc mừng!' : g.kind === 'done' ? 'Chưa xong' : (g.kind === 'mile' ? 'Còn ' + left + ' trạm nữa là tới đỉnh' : 'Còn ' + fmt(left) + ' ' + g.unit + ' nữa là tới đỉnh'),
        open: g.id === 'eng' ? go('ielts') : go('detail', { goalId: g.id })
      });
    });
    var gv = {};
    goals.forEach(function (g) { gv[g.id] = g; });
    var eng = gv.eng;

    // ---------- thẻ núi riêng ở Hôm nay (mọi núi trừ IELTS và Chạy bộ) ----------
    var todayGoals = goals.filter(function (g) { return g.id !== 'eng' && g.id !== 'run'; }).map(function (g) {
      var isNum = g.kind === 'num', step = isNum ? (g.step || 1) : 0, paceNote = '';
      if (isNum) {
        // số trung bình mỗi lần = phần còn lại ÷ (số tuần còn lại × nhịp mỗi tuần)
        var endIso = g.deadline && g.deadline > todayIso ? g.deadline : isoOf(addDays(today, 365));
        var weeksLeft = Math.max(1, (parseIso(endIso) - today) / (7 * 864e5));
        var perWeek = g.weekTarget || 3, remain = Math.max(0, g.target - g.cur);
        if (remain > 0) {
          step = Math.max(1, Math.ceil(remain / (weeksLeft * perWeek)));
          paceNote = 'Trung bình ' + fmt(step) + ' ' + g.unit + '/lần · ' + perWeek + ' lần/tuần · tới ' + vnDate(endIso) + (g.deadline ? '' : ' (chưa đặt hạn: tính 1 năm)');
        }
      }
      var quick = (rec.entries || []).filter(function (x) { return x.goalId === g.id && x.quick; });
      var todayAmt = quick.reduce(function (a, x) { return a + (x.amount || 0); }, 0);
      var logged = quick.length > 0;
      var addLabel = isNum ? 'Ghi +' + fmt(step) + ' ' + g.unit : 'Ghi đã làm hôm nay';
      return {
        id: g.id, name: g.short || g.name, color: g.color, ink: g.ink, soft: g.soft,
        week: g.weekLabel, progress: g.progress, pctLabel: g.pctLabel, bar: Math.max(2, g.pct) + '%',
        pending: !logged, logged: logged,
        addLabel: addLabel,
        doneLabel: isNum ? '✓ Đã ghi +' + fmt(todayAmt) + ' ' + g.unit : '✓ Đã làm hôm nay',
        paceNote: paceNote, hasPace: !!paceNote, isNum: isNum, amtOpen: U.amtOpen === g.id, amtId: 'amt-' + g.id, amtDefault: String(step || 1), unit: g.unit || '',
        openAmt: function () { set({ amtOpen: g.id }); setTimeout(function () { var el = document.getElementById('amt-' + g.id); if (el) { el.focus(); el.select(); } }, 30); },
        closeAmt: function () { set({ amtOpen: '' }); },
        saveAmt: function () {
          var el = document.getElementById('amt-' + g.id), v = el ? parseFloat(String(el.value).replace(',', '.')) : NaN;
          if (!(v > 0)) { if (el) el.focus(); return; }
          U.amtOpen = ''; logQuick(v);
        },
        add: function () { logQuick(step); },
        undo: function () { editDay(todayIso, function (r) { var k = -1; (r.entries || []).forEach(function (x, i) { if (x.goalId === g.id && x.quick) k = i; }); if (k >= 0) r.entries = r.entries.filter(function (x, i) { return i !== k; }); }); },
        note: function () { openCapture(g.id)(); },
        open: g.open
      };
      function logQuick(amt) {
          var id = 'q' + Date.now().toString(36);
          editDay(todayIso, function (r) { r.entries = (r.entries || []).concat([{ id: id, t: hm(), text: (g.short || g.name) + (isNum ? ' · +' + fmt(amt) + ' ' + g.unit : ' · đã làm'), goalId: g.id, amount: isNum ? amt : 0, quick: true }]); });
          cheer({ color: g.color, title: 'Thêm một bước ' + (g.short || g.name), extra: g.weekTarget ? 'Tuần này ' + Math.min(g.weekTarget, g.week + 1) + '/' + g.weekTarget + '.' : '' });
      }
    });

    // ---------- dữ liệu cho Bản đồ sống (màn Bản đồ) ----------
    MAPDATA = {
      vision: P.vision || '',
      ieMin: PLAN[wd].min || 45,
      days: range(addDays(today, -41), 42).map(function (d) {
        var iso = isoOf(d), r = dayRec(iso), note = '';
        (r.entries || []).some(function (e) { if (e.text) { note = e.text; return true; } return false; });
        return { iso: iso, run: !!r.run, ie: !!r.ie, min: r.ie ? (r.ie.min || 0) : 0, note: note };
      }),
      goals: goals.map(function (g) {
        var mine = (cmap[g.id] || []).map(function (c) { return c.iso; }).sort();
        var startIso = mine[0] && mine[0] < todayIso ? mine[0] : todayIso; // chưa có ghi chép: bắt đầu từ hôm nay, không bị tính là chậm
        var endIso = g.deadline && g.deadline > isoOf(addDays(parseIso(startIso), 30)) ? g.deadline : isoOf(addDays(today, 365));
        return {
          id: g.id, name: g.name, short: g.short || g.name, color: g.color, cur: g.cur, target: g.target,
          unit: g.kind === 'mile' ? 'trạm' : g.kind === 'done' ? 'lần' : (g.unit || ''), why: g.why || '',
          startIso: startIso, endIso: endIso, doneIso: mine.length ? mine[mine.length - 1] : todayIso
        };
      })
    };
    var stones = contribs.filter(function (c) { return c.iso === todayIso; }).length;

    // ---------- chạy & IELTS hôm nay ----------
    var run = rec.run, rested = !!rec.runRest;
    var weekRecs = weekIsos.map(function (iso) { return dayRec(iso); });
    var runsWeekday = weekRecs.slice(0, 5).filter(function (r) { return r.run; }).length;
    var runsWeek = weekRecs.filter(function (r) { return r.run; }).length;
    var logRun = function () {
      editDay(todayIso, function (r) { r.run = { t: hm() }; delete r.runRest; });
      var n = weekIsos.map(function (iso) { return dayRec(iso); }).filter(function (r) { return r.run; }).length;
      cheer({ color: '#D9622B', title: 'Đã chạy! +1 viên đá', extra: 'Buổi thứ ' + n + ' tuần này.' });
    };
    var restRun = function () { editDay(todayIso, function (r) { r.runRest = true; }); };
    var undoRun = function () { editDay(todayIso, function (r) { delete r.run; delete r.runRest; }); };
    var todayPlan = PLAN[wd];
    var ie = rec.ie, ieRested = !!rec.ieRest;
    var isRestPlan = !todayPlan.min;
    var curMin = U.ieMin || todayPlan.min || 45;
    var camp = Math.max(1, Math.round(eng.target / 4));
    var logIelts = function () {
      var min = U.ieMin || PLAN[wd].min || 45;
      editDay(todayIso, function (r) { r.ie = { min: min, t: hm(), skill: PLAN[wd].min ? PLAN[wd].skill : 'Tự chọn' }; delete r.ieRest; });
      U.ieMin = 0;
      var c1 = eng.cur + 1;
      var nextC = [1, 2, 3, 4].map(function (k) { return camp * k; }).find(function (x) { return x > c1; });
      cheer({ color: '#3A6FC4', title: 'Xong buổi học ' + (PLAN[wd].min ? PLAN[wd].skill : 'IELTS'), extra: c1 >= eng.target ? 'Bạn đã lên tới đỉnh!' : 'Còn ' + (nextC - c1) + ' buổi tới ' + (nextC >= eng.target ? 'đỉnh' : 'Trại ' + Math.round(nextC / camp)) + '.' });
    };
    var restIelts = function () { editDay(todayIso, function (r) { r.ieRest = true; }); };
    var undoIelts = function () { editDay(todayIso, function (r) { delete r.ie; delete r.ieRest; }); };
    var minOpts = [30, 45, 60].map(function (v) { return { label: v + ' phút', pressed: curMin === v, bg: curMin === v ? '#FFFFFF' : 'transparent', fg: curMin === v ? '#1B355E' : '#E2E9F5', pick: function () { set({ ieMin: v }); } }; });
    var ieltsWeek = weekRecs.filter(function (r) { return r.ie; }).length;

    var strip = weekDates.map(function (d, i) {
      var r = weekRecs[i], pl = PLAN[i];
      return {
        short: DSHORT[i], headBg: i === wd ? '#E8A86B' : (i >= 5 ? '#F6E7C8' : 'transparent'),
        runTitle: DFULL[i] + ': ' + (r.run ? 'đã chạy' : (r.runRest ? 'nghỉ chạy' : 'chưa ghi')),
        ieTitle: DFULL[i] + ' · ' + pl.skill + ': ' + (r.ie ? 'đã học ' + r.ie.min + ' phút' : (pl.min ? 'chưa học' : 'ngày nghỉ học')),
        colBg: i === wd ? '#FCE6CF' : (i >= 5 ? '#F7F1E3' : 'transparent'), headFg: i === wd ? '#9A3F15' : '#3F4A45',
        runFill: r.run ? 'linear-gradient(135deg, #F08A4B, #D9622B)' : 'transparent', runLine: r.run ? '#D9622B' : '#AEB6AA', runStyle: r.run ? 'solid' : 'dashed', runCheck: r.run ? '#FFFFFF' : 'none',
        ieFill: r.ie ? 'linear-gradient(135deg, #5B8DDB, #3A6FC4)' : 'transparent', ieLine: r.ie ? '#3A6FC4' : (pl.min ? '#AEB6AA' : '#E3E1D8'), ieStyle: r.ie ? 'solid' : (pl.min ? 'dashed' : 'dotted'), ieCheck: r.ie ? '#FFFFFF' : 'none'
      };
    });

    // ---------- việc hôm nay ----------
    var dayTasks = rec.tasks || [];
    var todayTasks = dayTasks.map(function (t) {
      var g = byId[t.goalId];
      return {
        text: t.text, done: !!t.done, hasGoal: !!g,
        chip: g ? g.short + (g.kind === 'num' && !g.core && t.amount ? ' · ' + fmt(t.amount) + ' ' + g.unit : '') : '',
        chipBg: g ? g.soft : '#E6E8E2', chipFg: g ? g.ink : '#3F4A45',
        boxBorder: t.done ? '#1F3A32' : BORDER, boxBg: t.done ? '#1F3A32' : '#FFFFFF',
        deco: t.done ? 'line-through' : 'none', fg: t.done ? '#56625C' : '#1F2B27',
        toggle: function () {
          var wasDone = !!t.done;
          editDay(todayIso, function (r) { r.tasks = (r.tasks || []).map(function (x) { return x.id === t.id ? Object.assign({}, x, { done: !x.done, doneAt: x.done ? '' : hm() }) : x; }); });
          if (wasDone || !canWrite()) return;
          var shortText = t.text.length > 42 ? t.text.slice(0, 40) + '…' : t.text;
          cheer({ color: g ? g.color : '#2F8A63', title: 'Gạch xong: ' + shortText, extra: g ? '+1 bước ' + g.short + '.' : '' });
        }
      };
    });
    var ntGoal = byId[suggest(U.newTask)];
    var addTask = function () {
      var text = (U.newTask || '').trim();
      if (!text) return;
      var gid = suggest(text), g = byId[gid];
      var id = 't' + Date.now().toString(36);
      editDay(todayIso, function (r) { r.tasks = (r.tasks || []).concat([{ id: id, text: text, goalId: gid, amount: g && g.kind === 'num' && !g.core ? (g.step || 1) : 0, done: false }]); });
      if (canWrite()) set({ newTask: '' });
    };

    // ---------- cuối tuần ----------
    var tl = (rec.entries || []).map(function (e) { return Object.assign({}, e); });
    if (run) tl.push({ t: runT(run.t), timeLabel: 'Sáng', text: wd === 5 ? 'Chạy dài cuối tuần' : 'Chạy bộ buổi sáng', goalId: 'run', amount: 0, mood: 0, core: 1 });
    if (ie) tl.push({ t: ie.t, timeLabel: 'Tối', text: 'IELTS · ' + (ie.skill || todayPlan.skill) + ' · ' + ie.min + ' phút', goalId: 'eng', amount: 0, mood: 0, core: 1 });
    var timeline = tl.sort(function (a, b) { return (a.t || '') < (b.t || '') ? -1 : 1; }).map(function (e) {
      var g = byId[e.goalId];
      return {
        time: e.timeLabel || e.t, text: e.text, dot: g ? g.color : '#8A948E', chipBg: g ? g.soft : '#E6E8E2', chipFg: g ? g.ink : '#3F4A45',
        chip: g ? g.short + (g.kind === 'num' && !g.core && e.amount ? ' · +' + fmt(e.amount) + ' ' + g.unit : ' · 1 bước') : 'Hoạt động tự do',
        hasMood: !!e.mood, mood: 'Năng lượng ' + e.mood + '/5'
      };
    });
    var planChecks = plan.picks.map(function (p) {
      var dn = !!plan.done[p];
      return {
        text: p, done: dn, boxBorder: dn ? '#1F3A32' : BORDER, boxBg: dn ? '#1F3A32' : '#FFFFFF', deco: dn ? 'line-through' : 'none',
        toggle: function () { editP(function (np) { var pl = np.plans[monIso] = Object.assign(planDefault(), np.plans[monIso] || {}); pl.done = Object.assign({}, pl.done); pl.done[p] = !pl.done[p]; }); }
      };
    });
    var en = rec.energy || 0;

    // ---------- điều hướng ----------
    var NAV_IC = { today: 'M9 5.6a3.4 3.4 0 1 1 0 6.8a3.4 3.4 0 1 1 0-6.8M9 1.6v1.5M9 14.9v1.5M1.6 9h1.5M14.9 9h1.5M3.8 3.8l1 1M13.2 13.2l1 1M3.8 14.2l1-1M13.2 4.8l1-1', ielts: 'M2 3.6c2.4-1 4.8-1 7 .9c2.2-1.9 4.6-1.9 7-.9v10.8c-2.4-1-4.8-1-7 .9c-2.2-1.9-4.6-1.9-7-.9zM9 4.5v10.8', goals: 'M1.5 15.2L6.6 6.2l3 5.1l2.2-3.1l4.7 7zM6.6 6.2V2.4l2.6.9l-2.6.9', quotes: 'M3.2 9.8c0-2.9 1.4-4.8 3.8-5.8M3.2 9.8h3.3v3.8H3.2zM10.4 9.8c0-2.9 1.4-4.8 3.8-5.8M10.4 9.8h3.3v3.8h-3.3z', review: 'M2.5 4h13v11.5h-13zM2.5 7.5h13M6 2v3.4M12 2v3.4M5.5 10.6h2M10.5 10.6h2M5.5 13.1h2' };
    var navDef = [['today', 'Hôm nay', '#E8A86B', '', '', 'Hôm nay'], ['ielts', eng.name, '#8FB3EA', 'Trọng tâm', '#8FB3EA', 'IELTS'], ['goals', 'Bản đồ 4 tầng', '#7FB59E', '', '', 'Bản đồ'], ['quotes', 'Sổ câu nói', '#F3D9A8', '', '', 'Câu nói'], ['review', wd === 6 ? 'Nhìn lại' : 'Nhìn lại tuần & tháng', '#C5D2CB', wd === 6 ? 'Đến giờ' : '', '#E8A86B', 'Nhìn lại']];
    var nav = navDef.map(function (n) {
      var active = U.screen === n[0] || (n[0] === 'goals' && U.screen === 'detail');
      var badge = n[0] === 'review' && U.screen === 'review' ? '' : n[3];
      return { label: n[1], short: n[5], icon: NAV_IC[n[0]], dot: n[2], hasBadge: !!badge, badge: badge, badgeBg: n[4], current: active ? 'page' : 'false', go: n[0] === 'review' ? go('review', { revOff: 0 }) : go(n[0]) };
    });

    // ---------- IELTS ----------
    var STAGES = [
      { n: 1, name: 'Nền tảng', focus: 'Ngữ pháp chắc, 1.000 từ học thuật, quen 4 dạng bài.' },
      { n: 2, name: 'Tăng tốc Viết & Nói', focus: '2 bài viết mỗi tuần có chữa; ghi âm nói mỗi tuần.' },
      { n: 3, name: 'Luyện đề', focus: 'Mỗi tuần 1 đề đầy đủ, ôn theo sổ lỗi sai.' },
      { n: 4, name: 'Về đích', focus: 'Giữ nhịp, thi thử 2 lần, ngủ đủ trước ngày thi.' }
    ];
    var curStage = Math.min(4, 1 + Math.floor(eng.cur / camp));
    var stages = STAGES.map(function (st) {
      var cs = st.n === curStage, past = st.n < curStage;
      return Object.assign({}, st, { state: cs ? 'Đang đi' : past ? 'Đã qua' : 'Sắp tới', bg: cs ? '#2D4D80' : 'transparent', border: cs ? '#8FB3EA' : '#3A5684', tagFg: cs ? '#C9DBF6' : '#AFC0DB' });
    });
    var bandKeys = ['Nghe', 'Đọc', 'Viết', 'Nói'];
    var hasBands = bandKeys.some(function (k) { return IE.bands[k] && IE.bands[k].now != null; });
    var bands = bandKeys.map(function (k) {
      var b = IE.bands[k] || {}, nowV = b.now, tg = b.target != null ? b.target : IE.goal;
      var has = nowV != null;
      return { skill: k, now: has ? b1(nowV) : '—', target: b1(tg), nowW: has ? Math.max(0, ((nowV - 4) / 5) * 100) + '%' : '0%', targetX: Math.max(0, ((tg - 4) / 5) * 100) + '%', gapLabel: has ? (tg - nowV > 0 ? '+' + b1(tg - nowV) : 'Đạt') : '', title: k + ': ' + (has ? 'hiện tại ' + b1(nowV) + ', ' : '') + 'cần ' + b1(tg) };
    });
    var mocksSorted = (IE.mocks || []).slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    var lastMock = mocksSorted[mocksSorted.length - 1];
    var bandAvg = hasBands ? (function () { var v = bandKeys.map(function (k) { return IE.bands[k] && IE.bands[k].now; }).filter(function (x) { return x != null; }); return Math.round((v.reduce(function (a, b) { return a + b; }, 0) / v.length) * 2) / 2; })() : null;
    var examDays = IE.exam ? Math.round((parseIso(IE.exam) - today) / 86400000) : null;
    var ieView = {
      goal: b1(IE.goal || 7), estimate: lastMock ? b1(lastMock.v) : bandAvg != null ? b1(bandAvg) : '—',
      examLabel: IE.exam ? 'Thi ' + vnDate(IE.exam) + (examDays > 0 ? ' · còn ' + examDays + ' ngày' : examDays === 0 ? ' · hôm nay' : '') : 'Chưa đặt ngày thi',
      hasBands: hasBands, noBands: !hasBands
    };
    // biểu đồ thi thử
    var shown = mocksSorted.slice(-6);
    var goalB = IE.goal || 7;
    var lo = Math.floor(Math.min.apply(null, shown.map(function (m) { return m.v; }).concat([goalB - 1.5])) * 2) / 2 - 0.5;
    var hi = Math.max.apply(null, shown.map(function (m) { return m.v; }).concat([goalB])) + 0.5;
    var my = function (v) { return Math.round((150 - ((v - lo) / (hi - lo)) * 130) * 10) / 10; };
    var mx = function (i) { return shown.length === 1 ? 215 : Math.round(70 + (i * 290) / (shown.length - 1)); };
    var dots = shown.map(function (m, i) { return { x: mx(i), y: my(m.v), ly: my(m.v) - 12, v: b1(m.v), d: dm(parseIso(m.d)), title: vnDate(m.d) + ': ' + b1(m.v) }; });
    var mock = {
      has: shown.length > 0, empty: shown.length === 0, dots: dots, pts: dots.map(function (p) { return p.x + ',' + p.y; }).join(' '),
      goalY: my(goalB), goalTextY: my(goalB) - 6, minLabel: b1(lo),
      aria: 'Điểm thi thử: ' + shown.map(function (m) { return vnDate(m.d) + ' ' + b1(m.v); }).join(', ') + '. Đích ' + b1(goalB) + '.'
    };
    var schedule = PLAN.map(function (p, i) {
      var r = weekRecs[i];
      var status = 'Sắp tới', stBg = '#E6E8E2', stFg = '#3F4A45';
      if (r.ie) { status = '✓ ' + r.ie.min + ' phút'; stBg = '#3A6FC4'; stFg = '#FFFFFF'; }
      else if (!p.min) { status = 'Nghỉ'; stBg = 'transparent'; stFg = '#56625C'; }
      else if (r.ieRest) { status = 'Nghỉ'; }
      else if (i < wd) { status = 'Bỏ lỡ'; stBg = '#F8E3D7'; stFg = '#9A3F15'; }
      else if (i === wd) { status = 'Tối nay'; stBg = '#DFE8F7'; stFg = '#234E91'; }
      return { short: DSHORT[i], skill: p.skill, task: p.task, minLabel: p.min ? p.min + ' phút' : '—', status: status, stBg: stBg, stFg: stFg, rowBg: i === wd ? '#EEF3FB' : 'transparent' };
    });
    var smTot = {};
    SKILLS.forEach(function (k) { smTot[k] = 0; });
    range(addDays(today, -27), 28).forEach(function (d) { var r = dayRec(isoOf(d)); if (r.ie && smTot[r.ie.skill] != null) smTot[r.ie.skill] += r.ie.min || 0; });
    var smMax = Math.max.apply(null, SKILLS.map(function (k) { return smTot[k]; }).concat([1]));
    var weakest = hasBands ? bandKeys.filter(function (k) { return IE.bands[k] && IE.bands[k].now != null; }).sort(function (a, b) { return IE.bands[a].now - IE.bands[b].now; })[0] : null;
    var skillMins = SKILLS.map(function (k) { return { skill: k, min: smTot[k], w: (smTot[k] / smMax) * 72 + '%', bg: k === weakest ? '#D9622B' : '#3A6FC4', title: k + ': ' + smTot[k] + ' phút trong 4 tuần' }; });
    var skillMinsEmpty = SKILLS.every(function (k) { return !smTot[k]; });
    var errList = (IE.errors || []).map(function (e) { return { skill: e.skill, text: e.text }; });

    // IELTS: hộp sửa
    var I = U.iem;
    var iemSet = function (patch) { set({ iem: Object.assign({}, U.iem, patch) }); };
    var iemOpen = function (kind) {
      return function () {
        set({ iem: { kind: kind, exam: IE.exam || '', goal: String(IE.goal || 7), bands: clone(IE.bands), mocks: clone(IE.mocks || []), mDate: todayIso, mVal: '', plan: clone(PLAN), errors: clone(IE.errors || []), eSkill: weakest || 'Viết', eText: '' } });
      };
    };
    var num = function (v) { var x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : Math.max(0, Math.min(9, Math.round(x * 2) / 2)); };
    var iemView = I ? {
      title: { exam: 'Ngày thi & band mục tiêu', bands: 'Band 4 kỹ năng', mocks: 'Điểm thi thử', plan: 'Lịch học buổi tối', errors: 'Sổ lỗi hay gặp' }[I.kind],
      isExam: I.kind === 'exam', isBands: I.kind === 'bands', isMocks: I.kind === 'mocks', isPlan: I.kind === 'plan', isErrors: I.kind === 'errors',
      exam: I.exam, goal: I.goal, mDate: I.mDate, mVal: I.mVal, eText: I.eText,
      cantAddMock: !(I.mDate && num(I.mVal) != null), cantAddErr: !(I.eText || '').trim(),
      bands: bandKeys.map(function (k) {
        var b = I.bands[k] || {};
        var upd = function (field) { return function (ev) { var nb = clone(U.iem.bands); nb[k] = Object.assign({}, nb[k] || {}); nb[k][field] = ev.target.value; iemSet({ bands: nb }); }; };
        return { skill: k, now: b.now == null ? '' : String(b.now), target: b.target == null ? '' : String(b.target), onNow: upd('now'), onTarget: upd('target') };
      }),
      mocks: (I.mocks || []).slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }).map(function (m) {
        return { d: vnDate(m.d), v: b1(m.v), del: function () { iemSet({ mocks: U.iem.mocks.filter(function (x) { return x !== m; }) }); } };
      }),
      plan: I.plan.map(function (p, i) {
        var upd = function (field) { return function (ev) { var np = clone(U.iem.plan); np[i][field] = field === 'min' ? ev.target.value : ev.target.value; iemSet({ plan: np }); }; };
        return { day: DSHORT[i], skill: p.skill, task: p.task, min: String(p.min), onSkill: upd('skill'), onTask: upd('task'), onMin: upd('min') };
      }),
      errors: (I.errors || []).map(function (e) { return { skill: e.skill, text: e.text, del: function () { iemSet({ errors: U.iem.errors.filter(function (x) { return x !== e; }) }); } }; }),
      eSkills: SKILLS.map(function (k) { var on = I.eSkill === k; return { label: k, pressed: on, border: on ? '#234E91' : '#C9CFC3', bg: on ? '#DFE8F7' : '#FFFFFF', fg: on ? '#234E91' : '#3F4A45', pick: function () { iemSet({ eSkill: k }); } }; })
    } : {};
    var iemSave = function () {
      var x = U.iem;
      if (!x) return;
      editP(function (np) {
        var t = np.ielts;
        if (x.kind === 'exam') { t.exam = x.exam || ''; var gb = num(x.goal); if (gb) t.goal = gb; }
        if (x.kind === 'bands') { bandKeys.forEach(function (k) { var b = x.bands[k] || {}; t.bands[k] = { now: num(b.now), target: num(b.target) != null ? num(b.target) : t.goal }; }); }
        if (x.kind === 'mocks') t.mocks = x.mocks;
        if (x.kind === 'plan') t.plan = x.plan.map(function (p) { return { skill: (p.skill || '').trim() || 'Tự chọn', task: (p.task || '').trim(), min: Math.max(0, parseInt(p.min, 10) || 0) }; });
        if (x.kind === 'errors') t.errors = x.errors;
      });
      if (canWrite()) set({ iem: null });
    };

    // ---------- bản đồ 4 tầng ----------
    var cg = gv[U.chainId] || eng;
    var periodOf = function (tier) { return tier === 'week' ? monIso : thisMonthKey; };
    var inPeriod = function (tier, iso) { return tier === 'week' ? weekIsos.indexOf(iso) >= 0 : iso.slice(0, 7) === thisMonthKey; };
    var subCur = function (u) {
      var g = byId[u.parent];
      if (!g) return 0;
      var mine = (cmap[g.id] || []).filter(function (c) { return inPeriod(u.tier, c.iso); });
      return g.kind === 'num' ? mine.reduce(function (a, c) { return a + gain(g, c); }, 0) : mine.length;
    };
    var cToday = '', cStatus = '', cDone = false;
    var todaysFor = function (id) { return contribs.some(function (c) { return c.iso === todayIso && c.goalId === id; }); };
    if (cg.id === 'eng') { cToday = isRestPlan ? 'Tối nay nghỉ học theo lịch' : 'Tối nay: ' + todayPlan.skill + ' · ' + todayPlan.task; cDone = !!ie; cStatus = ie ? 'Đã xong' : (isRestPlan || ieRested ? 'Nghỉ' : 'Chưa làm'); }
    else if (cg.id === 'run') { cToday = wd === 6 ? 'Hôm nay nghỉ chạy' : (wd === 5 ? 'Sáng: chạy dài cuối tuần' : 'Sáng: chạy bộ'); cDone = !!run; cStatus = run ? 'Đã xong' : (rested || wd === 6 ? 'Nghỉ' : 'Chưa làm'); }
    else {
      var tk = dayTasks.find(function (t) { return t.goalId === cg.id; });
      cToday = tk ? tk.text : 'Chưa có việc cho hôm nay';
      cDone = todaysFor(cg.id); cStatus = cDone ? 'Đã xong' : (tk ? 'Chưa làm' : 'Để dành');
    }
    var chain = { short: cg.short, color: cg.color, ink: cg.ink, soft: cg.soft, today: cToday, status: cStatus, stBg: cDone ? cg.ink : '#E6E8E2', stFg: cDone ? '#FFFFFF' : '#3F4A45', action: cg.id === 'eng' ? go('ielts') : go('today'), actionLabel: cg.id === 'eng' ? 'Mở IELTS' : 'Mở Hôm nay' };

    // ---------- sửa mục tiêu ----------
    var G = U.ge;
    var geSetter = function (patch) { set({ ge: Object.assign({}, U.ge, patch) }); };
    var openNewGoal = function (tier) { return function () { set({ ge: { mode: 'new', id: null, week: '3', name: '', tier: tier, parent: cg.id, date: '', measure: tier === 'year' ? 'count' : 'done', target: '', unit: '', base: '', why: '', color: (P.goals.length) % PAL.length } }); }; };
    var openEditGoal = function (id) {
      return function () {
        var g = byId[id];
        set({ ge: { mode: 'edit', id: id, week: String(g.weekTarget || 3), name: g.name, tier: 'year', parent: '', date: g.deadline || '', measure: g.kind === 'done' ? 'done' : 'count', target: g.kind === 'num' ? String(g.target) : '', unit: g.unit || '', base: g.kind === 'num' ? String(g.base || 0) : '', why: g.why || '', color: g.ci || 0, mile: g.kind === 'mile', core: !!g.core } });
      };
    };
    MAPACT = { add: openNewGoal('year'), edit: function (id) { if (byId[id]) openEditGoal(id)(); } };
    var openEditSub = function (id) {
      return function () {
        var x = P.subs.find(function (u) { return u.id === id; });
        set({ ge: { mode: 'edit', id: id, name: x.name, tier: x.tier, parent: x.parent, date: x.date || '', measure: x.measure, target: x.measure === 'count' ? String(x.target) : '', unit: x.unit || '', why: '', color: 0 } });
      };
    };
    var toggleSub = function (id) {
      return function () {
        editP(function (np) {
          np.subs = np.subs.map(function (u) {
            if (u.id !== id) return u;
            var k = periodOf(u.tier), di = Object.assign({}, u.doneIn || {});
            if (di[k]) delete di[k]; else di[k] = true;
            return Object.assign({}, u, { doneIn: di });
          });
        });
      };
    };
    var geVal = function (k) { return function (ev) { var o = {}; o[k] = ev.target.value; geSetter(o); }; };
    var geSave = function () {
      var e = U.ge;
      var name = (e.name || '').trim();
      if (!name) return;
      var count = e.measure === 'count';
      var target = Math.max(1, parseInt(e.target, 10) || 1);
      var nid = 'g' + Date.now().toString(36);
      var newChain = null;
      editP(function (np) {
        if (e.tier === 'year') {
          var fields = { name: name, short: name.length <= 16 ? name : name.slice(0, 15).trim() + '…', why: (e.why || '').trim(), color: e.color };
          if (!e.mile) {
            Object.assign(fields, count
              ? { kind: 'num', target: target, unit: (e.unit || '').trim() || 'lần', base: Math.max(0, parseFloat(e.base) || 0), step: 1 }
              : { kind: 'done', target: 1, unit: '' });
          }
          if (e.id !== 'eng' && e.id !== 'run') fields.weekTarget = Math.max(1, Math.min(14, parseInt(e.week, 10) || 3));
          if (e.id === 'eng') np.ielts.exam = e.date || ''; else fields.deadline = e.date || '';
          if (e.mode === 'new') {
            np.goals.push(Object.assign({ id: nid, weekTarget: 0, tag: 'Của bạn', doneFlag: false }, fields));
            newChain = nid;
          } else {
            np.goals = np.goals.map(function (g) {
              if (g.id !== e.id) return g;
              var o = Object.assign({}, g, fields);
              if (g.short && g.name === name) o.short = g.short;
              return o;
            });
          }
        } else {
          var item = { parent: e.parent, tier: e.tier, name: name, measure: e.measure, target: count ? target : 0, unit: count ? ((e.unit || '').trim() || 'lần') : '', date: e.date || '' };
          if (e.mode === 'new') { np.subs.push(Object.assign({ id: 's' + nid, doneIn: {} }, item)); newChain = e.parent; }
          else np.subs = np.subs.map(function (u) { return u.id === e.id ? Object.assign({}, u, item) : u; });
        }
      });
      if (canWrite()) set(newChain ? { ge: null, chainId: newChain } : { ge: null });
    };
    var geDelete = function () {
      var e = U.ge;
      editP(function (np) {
        if (e.tier === 'year') { np.goals = np.goals.filter(function (g) { return g.id !== e.id || g.core; }); np.subs = np.subs.filter(function (u) { return u.parent !== e.id; }); }
        else np.subs = np.subs.filter(function (u) { return u.id !== e.id; });
      });
      if (canWrite()) set({ ge: null, chainId: U.chainId === e.id ? 'eng' : U.chainId, screen: U.screen === 'detail' && U.goalId === e.id ? 'goals' : U.screen });
    };
    var subView = function (tierKey) {
      return P.subs.filter(function (u) { return u.parent === cg.id && u.tier === tierKey; }).map(function (u) {
        var count = u.measure === 'count';
        var cur = count ? subCur(u) : 0;
        var done = count ? cur >= (u.target || 1) : !!(u.doneIn || {})[periodOf(u.tier)];
        var pct = count ? Math.min(100, Math.round((cur / (u.target || 1)) * 100)) : 0;
        return {
          name: u.name, isCount: count, isDone: !count, done: done, prog: count ? fmt(cur) + ' / ' + fmt(u.target) + ' ' + u.unit : '', w: pct + '%',
          due: u.date ? 'Hạn ' + vnDate(u.date).slice(0, 5) : '', hasDue: !!u.date,
          boxBg: done ? cg.color : '#FFFFFF', boxBorder: done ? cg.color : BORDER, tick: done ? 'visible' : 'hidden', strike: done && !count ? 'line-through' : 'none', fg: done && !count ? '#56625C' : '#1F2B27',
          toggle: toggleSub(u.id), edit: openEditSub(u.id), checkAria: (done ? 'Bỏ đánh dấu: ' : 'Đánh dấu xong: ') + u.name, editAria: 'Sửa: ' + u.name
        };
      });
    };
    var subMonth = subView('month'), subWeek = subView('week');
    var geTier = G ? G.tier : 'year';
    var geColor = G && G.tier === 'year' ? PAL[G.color] || PAL[0] : [cg.color, cg.ink, cg.soft];
    var gx = G ? {
      title: G.mode === 'new' ? 'Thêm mục tiêu' : 'Sửa mục tiêu', name: G.name, date: G.date, target: G.target, unit: G.unit, why: G.why, base: G.base,
      showTier: G.mode === 'new', showParent: G.tier !== 'year', isYear: G.tier === 'year', showMeasure: !G.mile, isCount: G.measure === 'count',
      showBase: G.tier === 'year' && G.measure === 'count', baseLabel: 'Đã có từ trước' + ((G.unit || '').trim() ? ' (' + G.unit.trim() + ')' : ''),
      week: G.week || '3', showWeek: G.tier === 'year' && G.id !== 'eng' && G.id !== 'run', canDelete: G.mode === 'edit' && !G.core, cantSave: !(G.name && G.name.trim()), accent: geColor[0], accentInk: geColor[1]
    } : { title: '', week: '', showWeek: false, name: '', date: '', target: '', unit: '', why: '', base: '', showTier: false, showParent: false, isYear: false, showMeasure: false, isCount: false, showBase: false, baseLabel: '', canDelete: false, cantSave: true, accent: '#1F3A32', accentInk: '#1F3A32' };
    var segBtn = function (on) { return { bg: on ? '#1F3A32' : '#FFFFFF', fg: on ? '#FFFFFF' : '#1F2B27', border: on ? '#1F3A32' : '#C9CFC3', pressed: on }; };
    var geTierOpts = [['year', 'Năm'], ['month', 'Tháng'], ['week', 'Tuần']].map(function (o) { return Object.assign(segBtn(geTier === o[0]), { label: o[1], pick: function () { geSetter({ tier: o[0] }); } }); });
    var geParentOpts = GOALS.map(function (g) { var on = G && G.parent === g.id; return { label: g.short, pressed: !!on, bg: on ? g.soft : '#FFFFFF', fg: on ? g.ink : '#3F4A45', border: on ? g.color : '#C9CFC3', pick: function () { geSetter({ parent: g.id }); } }; });
    var measureDefs = G && G.core ? [['count', 'Đếm số lượng']] : [['done', 'Xong / chưa xong'], ['count', 'Đếm số lượng']];
    var geMeasureOpts = measureDefs.map(function (o) { return Object.assign(segBtn(G && G.measure === o[0]), { label: o[1], pick: function () { geSetter({ measure: o[0] }); } }); });
    var geColorOpts = PAL.map(function (c, i) { var on = G && G.color === i; return { bg: c[0], ring: on ? c[1] : 'transparent', pressed: !!on, label: 'Màu ' + (i + 1), pick: function () { geSetter({ color: i }); } }; });
    var chainGoals = goals.map(function (g) {
      var on = g.id === cg.id;
      return { name: g.name, pctLabel: g.pctLabel, tag: g.tag, color: g.color, ink: g.ink, pressed: on, border: on ? g.color : '#D5D9CF', bg: on ? g.soft : '#FFFFFF', pick: function () { set({ chainId: g.id }); }, edit: openEditGoal(g.id), editAria: 'Sửa mục tiêu ' + g.name };
    });
    var chainPick = goals.map(function (g) {
      var on = g.id === cg.id;
      return { label: g.short, pressed: on, border: on ? g.color : '#C9CFC3', bg: on ? g.soft : '#FFFFFF', fg: on ? g.ink : '#3F4A45', pick: function () { set({ chainId: g.id }); } };
    });
    var TIERS = [[1, 'Tầm nhìn', 500, 52, 0, 150], [2, 'Mục tiêu năm', 420, 215, 150, 120], [3, 'Tháng & tuần', 520, 340, 270, 120], [4, 'Hôm nay', 310, 470, 390, 130]];
    var tierN = U.tier || 2;
    var tiers = TIERS.map(function (t) {
      var on = t[0] === tierN;
      return { n: t[0], name: t[1], x: (t[2] / 800) * 100 + '%', y: (t[3] / 520) * 100 + '%', pressed: on, ping: on ? 'ping' : '', dotBg: on ? cg.color : '#FFFFFF', dotFg: on ? '#FFFFFF' : '#1F2B27', pillBg: on ? '#1F2B27' : 'rgba(255, 255, 255, 0.94)', pillFg: on ? '#FFFFFF' : '#1F2B27', pick: function () { set({ tier: t[0] }); } };
    });
    var tierRow = TIERS[tierN - 1];

    // ---------- chi tiết mục tiêu ----------
    var dg0 = gv[U.goalId] && U.goalId !== 'eng' ? gv[U.goalId] : goals.find(function (g) { return g.id !== 'eng'; }) || eng;
    var dg = Object.assign({}, dg0, {
      deadlineLabel: dg0.deadline ? 'Hạn: ' + vnDate(dg0.deadline) : 'Chưa đặt hạn chót',
      isDoneKind: dg0.kind === 'done', doneBg: dg0.cur ? dg0.color : '#FFFFFF', doneFg: dg0.cur ? '#FFFFFF' : dg0.ink, doneBtn: dg0.cur ? '✓ Đã xong' : 'Đánh dấu đã xong',
      toggleDone: function () { editP(function (np) { np.goals = np.goals.map(function (g) { return g.id === dg0.id ? Object.assign({}, g, { doneFlag: !g.doneFlag }) : g; }); }); },
      edit: openEditGoal(dg0.id)
    });
    var setMile = function (i) {
      return function () {
        editP(function (np) { np.goals = np.goals.map(function (g) { if (g.id !== dg0.id) return g; var cur = g.mileDone || 0; return Object.assign({}, g, { mileDone: i < cur ? i : i + 1 }); }); });
      };
    };
    var milestones = (dg.kind === 'done' ? [{ t: 'Hoàn thành', done: dg.cur >= 1, fixed: true }] : dg.kind === 'mile'
      ? (dg.steps || []).map(function (t, i) { return { t: t, done: i < dg.cur, toggle: setMile(i), fixed: false }; })
      : [25, 50, 75, 100].map(function (p) { return { t: p + '% · ' + fmt(Math.round((dg.target * p) / 100)) + ' ' + dg.unit, done: dg.cur >= (dg.target * p) / 100, fixed: true }; })
    ).map(function (m) { return Object.assign(m, { bg: m.done ? dg.color : '#FFFFFF', border: m.done ? dg.color : BORDER, fg: m.done ? '#1F2B27' : '#56625C', aria: (m.done ? 'Bỏ đánh dấu: ' : 'Đánh dấu xong: ') + m.t }); });
    var recent = (cmap[dg.id] || []).slice().sort(function (a, b) { return a.iso + a.t < b.iso + b.t ? 1 : -1; }).slice(0, 8).map(function (c) {
      var d = parseIso(c.iso);
      return { when: DSHORT[wdOf(d)] + ' ' + dm(d), text: c.text, amount: dg.kind === 'num' && !dg.core && c.amount ? '+' + fmt(c.amount) + ' ' + dg.unit : '1 bước' };
    });

    // ---------- nhìn lại ----------
    var isMonth = U.reviewTab === 'month';
    var SEQ = ['#E1E4DB', '#C7E0D1', '#93C4A8', '#5FA582', '#277A56', '#1D5E42'];
    var seqFg = function (v) { return v >= 4 ? '#FFFFFF' : '#1F2B27'; };
    var lvl = function (v, max) { return v <= 0 ? 0 : Math.max(1, Math.min(5, Math.ceil((v / Math.max(1, max)) * 5))); };
    var off = U.revOff || 0;
    var rStart, rDates;
    if (isMonth) { rStart = new Date(today.getFullYear(), today.getMonth() - off, 1); rDates = range(rStart, new Date(rStart.getFullYear(), rStart.getMonth() + 1, 0).getDate()); }
    else { rStart = addDays(mon, -7 * off); rDates = range(rStart, 7); }
    var rIsos = rDates.map(isoOf);
    var upTo = function (isos) { return isos.filter(function (iso) { return iso <= todayIso; }); };
    var stat = function (isos) {
      var s = { runs: 0, ie: 0, ieMin: 0, tasks: 0, tasksDone: 0, logs: 0, logDays: 0, energy: [] };
      isos.forEach(function (iso) {
        var r = dayRec(iso);
        if (r.run) s.runs++;
        if (r.ie) { s.ie++; s.ieMin += r.ie.min || 0; }
        (r.tasks || []).forEach(function (t) { s.tasks++; if (t.done) s.tasksDone++; });
        var l = logsOf(r); s.logs += l; if (l) s.logDays++;
        var e = energyOf(r); if (e) s.energy.push(e);
      });
      return s;
    };
    var avg = function (a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; };
    var cur = stat(rIsos);
    var prevIsos = isMonth ? range(new Date(rStart.getFullYear(), rStart.getMonth() - 1, 1), new Date(rStart.getFullYear(), rStart.getMonth(), 0).getDate()).map(isoOf) : range(addDays(rStart, -7), 7).map(isoOf);
    var prev = stat(prevIsos);
    var cmp = function (a, b, unit) { var d = a - b; return d > 0 ? '▲ ' + d + ' ' + unit + ' so với ' + (isMonth ? 'tháng' : 'tuần') + ' trước' : d < 0 ? '▼ ' + (-d) + ' ' + unit + ' so với ' + (isMonth ? 'tháng' : 'tuần') + ' trước' : 'bằng ' + (isMonth ? 'tháng' : 'tuần') + ' trước'; };
    var plannedIe = PLAN.filter(function (p) { return p.min > 0; }).length;
    var revEmpty = cur.logs === 0;
    var hrs = function (m) { return String(Math.round((m / 60) * 10) / 10).replace('.', ','); };
    var mocksIn = (IE.mocks || []).filter(function (m) { return rIsos.indexOf(m.d) >= 0; });
    var elapsed = upTo(rIsos).length;
    var kpis = isMonth ? [
      { label: 'Học IELTS', value: cur.ie + ' tối', sub: cur.ieMin ? 'khoảng ' + hrs(cur.ieMin) + ' giờ' + (mocksIn.length ? ' · thi thử ' + b1(mocksIn[mocksIn.length - 1].v) : '') : 'chưa có buổi nào' },
      { label: 'Chạy bộ', value: cur.runs + ' buổi', sub: cmp(cur.runs, prev.runs, 'buổi') },
      { label: 'Ngày có ghi chép', value: cur.logDays + '/' + (elapsed || rIsos.length), sub: elapsed < rIsos.length ? 'tính tới hôm nay' : 'cả tháng' },
      { label: 'Việc hoàn thành', value: cur.tasksDone + '/' + cur.tasks, sub: cur.tasks ? Math.round((cur.tasksDone / cur.tasks) * 100) + '% số việc đã đặt ra' : 'chưa có việc nào' }
    ] : [
      { label: 'Học IELTS', value: cur.ie + '/' + plannedIe + ' tối', sub: cur.ieMin ? cur.ieMin + ' phút' : 'chưa có buổi nào' },
      { label: 'Chạy bộ', value: cur.runs + ' buổi', sub: cmp(cur.runs, prev.runs, 'buổi') },
      { label: 'Việc hoàn thành', value: cur.tasksDone + '/' + cur.tasks, sub: cur.tasks ? Math.round((cur.tasksDone / cur.tasks) * 100) + '%' : 'chưa có việc nào' },
      { label: 'Năng lượng trung bình', value: cur.energy.length ? vn1(avg(cur.energy)) + '/5' : '—', sub: cur.energy.length ? cur.energy.length + ' ngày có ghi' : 'chưa ghi năng lượng' }
    ];
    // lưới mục tiêu × ngày (tuần)
    var dayCount = function (iso, gid) { return (cmap[gid] || []).filter(function (c) { return c.iso === iso; }).length; };
    var heatMax = 1;
    GOALS.forEach(function (g) { rIsos.forEach(function (iso) { heatMax = Math.max(heatMax, dayCount(iso, g.id)); }); });
    var weekCols = isMonth ? [] : rIsos;
    var heat = GOALS.map(function (g) {
      return { short: g.short, color: g.color, cells: weekCols.map(function (iso, i) { var v = dayCount(iso, g.id), L = lvl(v, heatMax); return { bg: SEQ[L], fg: seqFg(L), label: v ? String(v) : '', title: g.short + ' · ' + DFULL[i] + ': ' + v + ' bước' }; }) };
    });
    var splitMax = 1;
    var splitRaw = GOALS.map(function (g) {
      var wdv = 0, wev = 0;
      rIsos.forEach(function (iso) { var v = dayCount(iso, g.id); if (wdOf(parseIso(iso)) >= 5) wev += v; else wdv += v; });
      splitMax = Math.max(splitMax, wdv, wev);
      return { g: g, wd: wdv, we: wev };
    });
    var split = splitRaw.map(function (x) { return { short: x.g.short, wd: x.wd, we: x.we, wdW: Math.max(2, (x.wd / splitMax) * 85) + '%', weW: Math.max(2, (x.we / splitMax) * 85) + '%', wdTitle: x.g.short + ' · ngày thường: ' + x.wd + ' bước', weTitle: x.g.short + ' · cuối tuần: ' + x.we + ' bước' }; });
    var SL = ['Sáng sớm', 'Buổi sáng', 'Trưa', 'Chiều', 'Tối'];
    var slotGrid = SL.map(function () { return [0, 0, 0, 0, 0, 0, 0]; });
    weekCols.forEach(function (iso, i) {
      var r = dayRec(iso), ts = [];
      if (r.run) ts.push(runT(r.run.t));
      if (r.ie) ts.push(r.ie.t);
      (r.tasks || []).forEach(function (t) { if (t.done) ts.push(t.doneAt); });
      (r.entries || []).forEach(function (e) { ts.push(e.t); });
      ts.forEach(function (t) { var s = slotOf(t); if (s >= 0) slotGrid[s][i]++; });
    });
    var slotMax = Math.max.apply(null, [1].concat(slotGrid.map(function (r) { return Math.max.apply(null, r); })));
    var slotRows = SL.map(function (label, si) { return { label: label, cells: slotGrid[si].map(function (v, i) { var L = lvl(v, slotMax); return { bg: SEQ[L], fg: seqFg(L), label: v ? String(v) : '', title: label + ' · ' + DFULL[i] + ': ' + v + ' lần ghi' }; }) }; });
    var energyWeek = weekCols.map(function (iso, i) {
      var r = dayRec(iso), v = energyOf(r), ran = !!r.run;
      return { v: v ? vn1(v).replace(',0', '') : '–', short: DSHORT[i], h: v ? v * 22 + 'px' : '4px', bg: v ? (ran ? '#D9622B' : '#9AA59F') : '#D5D9CF', runMark: ran ? 'chạy' : '', title: DFULL[i] + ': ' + (v ? 'năng lượng ' + vn1(v) + '/5' : 'chưa ghi năng lượng') + (ran ? ', có chạy sáng' : '') };
    });
    var daysHead = DSHORT.map(function (s, i) { return { short: s, headBg: i >= 5 ? '#F6E7C8' : 'transparent' }; });
    // lịch tháng
    var calendar = [];
    var calMax = 1;
    if (isMonth) {
      rIsos.forEach(function (iso) { calMax = Math.max(calMax, logsOf(dayRec(iso))); });
      for (var b = 0; b < wdOf(rStart); b++) calendar.push({ day: '', label: '', bg: 'transparent', fg: '#1F2B27', vis: 'hidden', title: '' });
      rIsos.forEach(function (iso) {
        var v = logsOf(dayRec(iso)), L = lvl(v, calMax), fut = iso > todayIso;
        calendar.push({ day: String(+iso.slice(8)), label: v ? String(v) : '', bg: fut ? '#F3F1EA' : SEQ[L], fg: fut ? '#8A948E' : seqFg(L), vis: 'visible', title: vnDate(iso) + ': ' + (fut ? 'chưa tới' : v + ' lần ghi') });
      });
    }
    // giờ học IELTS 8 tuần
    var endDay = isMonth ? (rDates[rDates.length - 1] < today ? rDates[rDates.length - 1] : today) : addDays(rStart, 6);
    var endMon = mondayOf(endDay);
    var TR = [];
    for (var w = 7; w >= 0; w--) {
      var ws = addDays(endMon, -7 * w);
      var mins = range(ws, 7).reduce(function (a, d) { var r = dayRec(isoOf(d)); return a + (r.ie ? r.ie.min || 0 : 0); }, 0);
      TR.push([dm(ws).replace(/^0/, '').replace('/0', '/'), mins / 60]);
    }
    var tMax = Math.max(2, Math.ceil(Math.max.apply(null, TR.map(function (t) { return t[1]; }))));
    var tAvg = avg(TR.map(function (t) { return t[1]; }));
    var trMaxV = Math.max.apply(null, TR.map(function (t) { return t[1]; }));
    var hv = function (h) { return String(Math.round(h * 100) / 100).replace('.', ','); };
    var trend = TR.map(function (t, i) { return { label: t[0], val: hv(t[1]), h: (t[1] / tMax) * 82 + '%', labelVis: t[1] && (i === TR.length - 1 || t[1] === trMaxV) ? 'visible' : 'hidden', title: 'Tuần ' + t[0] + ': ' + hv(t[1]) + ' giờ' }; });
    var trendEmpty = trMaxV === 0;
    // mục tiêu trong tháng (chỉ mục tiêu đếm được)
    var mFirst = rIsos[0], mLast = rIsos[rIsos.length - 1];
    var monthGoals = goals.filter(function (g) { return g.kind === 'num'; }).map(function (g) {
      var before = (g.base || 0), during = 0;
      (cmap[g.id] || []).forEach(function (c) { var v = gain(g, c); if (c.iso < mFirst) before += v; else if (c.iso <= mLast) during += v; });
      var sP = Math.min(100, Math.round((before / g.target) * 100)), eP = Math.min(100, Math.round(((before + during) / g.target) * 100));
      return { short: g.short, color: g.color, soft: g.soft, startW: sP + '%', gainW: (eP - sP) + '%', endLabel: eP + '%', gainLabel: '+' + fmt(during) + ' ' + g.unit, title: g.short + ': ' + sP + '% → ' + eP + '% (+' + fmt(during) + ' ' + g.unit + ')' };
    });
    // nhận xét
    var insights = [];
    var doneDays = upTo(rIsos);
    if (!isMonth) {
      var ranE = [], noE = [];
      doneDays.forEach(function (iso) { var r = dayRec(iso), e = energyOf(r); if (!e) return; (r.run ? ranE : noE).push(e); });
      if (ranE.length >= 2 && noE.length >= 2) insights.push({ tag: 'Chạy sáng & năng lượng', text: 'Ngày có chạy sáng, năng lượng trung bình ' + vn1(avg(ranE)) + '/5, so với ' + vn1(avg(noE)) + '/5 ở ngày không chạy.' });
      var missed = doneDays.filter(function (iso) { var i = wdOf(parseIso(iso)), r = dayRec(iso); return PLAN[i].min > 0 && !r.ie && !r.ieRest && iso < todayIso; });
      if (missed.length) insights.push({ tag: 'IELTS bị lỡ', text: 'Lỡ ' + missed.map(function (iso) { var i = wdOf(parseIso(iso)); return DSHORT[i] + ' (' + PLAN[i].skill + ')'; }).join(', ') + '.' + (weakest && missed.some(function (iso) { return PLAN[wdOf(parseIso(iso))].skill === weakest; }) ? ' ' + weakest + ' đang thấp nhất, nên học bù trước.' : '') });
      else if (cur.ie >= 2) insights.push({ tag: 'IELTS đủ nhịp', text: 'Không lỡ buổi nào theo lịch, tổng ' + cur.ieMin + ' phút.' });
    } else {
      var weeksIn = Math.max(1, Math.ceil(doneDays.length / 7));
      if (cur.ieMin) insights.push({ tag: 'Giờ học IELTS', text: 'Trung bình ' + hrs(cur.ieMin / weeksIn) + ' giờ mỗi tuần trong tháng này.' });
      var emptyBy = [0, 0, 0, 0, 0, 0, 0];
      doneDays.forEach(function (iso) { if (!logsOf(dayRec(iso))) emptyBy[wdOf(parseIso(iso))]++; });
      var maxE = Math.max.apply(null, emptyBy);
      if (cur.logs && maxE >= 2) insights.push({ tag: 'Điểm cần để ý', text: DFULL[emptyBy.indexOf(maxE)] + ' hay bị trống nhất (' + maxE + ' lần). Ngày đó nên chọn việc nhỏ, 30 phút.' });
    }
    var weLogs = 0;
    rIsos.forEach(function (iso) { if (wdOf(parseIso(iso)) >= 5) weLogs += logsOf(dayRec(iso)); });
    if (cur.logs >= 5) insights.push({ tag: 'Cuối tuần gánh ' + Math.round((weLogs / cur.logs) * 100) + '%', text: 'Thứ Bảy và Chủ nhật chiếm ' + Math.round((weLogs / cur.logs) * 100) + '% số lần ghi trong ' + (isMonth ? 'tháng' : 'tuần') + '.' });
    var topG = splitRaw.slice().sort(function (a, b) { return (b.wd + b.we) - (a.wd + a.we); })[0];
    if (insights.length < 3 && topG && topG.wd + topG.we >= 2) insights.push({ tag: 'Đi xa nhất: ' + topG.g.short, text: (topG.wd + topG.we) + ' bước, nhiều nhất trong các mục tiêu.' });
    insights = insights.slice(0, 3);

    // kế hoạch tuần tới (chỉ khi xem tuần hiện tại)
    var nextMon = addDays(mon, 7), nextMonIso = isoOf(nextMon);
    var np0 = Object.assign(planDefault(), P.plans[nextMonIso] || {});
    var editNext = function (fn) { editP(function (p) { var pl = p.plans[nextMonIso] = Object.assign(planDefault(), p.plans[nextMonIso] || {}); fn(pl); }); U.planSaved = false; };
    var OPTIONS = ['Viết 1 bài blog', 'Chạy dài cuối tuần', 'Đọc 100 trang', 'Thi thử IELTS đầy đủ', 'Gặp bạn bè, gia đình', 'Nghỉ ngơi, không màn hình'];
    var planOptions = OPTIONS.map(function (o) {
      var on = np0.picks.indexOf(o) >= 0;
      return {
        label: o, on: on, border: on ? '#1F3A32' : '#D9C39A', bg: on ? '#1F3A32' : '#FFFDF8', fg: on ? '#FFFFFF' : '#2B2113',
        toggle: function () { editNext(function (pl) { if (pl.picks.indexOf(o) >= 0) pl.picks = pl.picks.filter(function (x) { return x !== o; }); else if (pl.picks.length < 3) pl.picks = pl.picks.concat([o]); }); }
      };
    });
    var focusOpts = SKILLS.map(function (f) { var on = np0.focus === f; return { label: f, on: on, border: on ? '#234E91' : '#D9C39A', bg: on ? '#234E91' : '#FFFDF8', fg: on ? '#FFFFFF' : '#2B2113', pick: function () { editNext(function (pl) { pl.focus = f; }); } }; });
    var planNote = function (i) { return function (ev) { var v = ev.target.value; editNext(function (pl) { pl.notes = (pl.notes || ['', '', '']).slice(); pl.notes[i] = v; }); }; };
    var mKey = rIsos[0].slice(0, 7);
    var mNotes = P.monthNotes[mKey] || ['', '', ''];
    var monthNote = function (i) { return function (ev) { var v = ev.target.value; editP(function (p) { var a = (p.monthNotes[mKey] || ['', '', '']).slice(); a[i] = v; p.monthNotes[mKey] = a; }); }; };
    var nextMonthD = new Date(rStart.getFullYear(), rStart.getMonth() + 1, 1);
    var reviewTabs = [['week', 'Tuần'], ['month', 'Tháng']].map(function (t) { var on = U.reviewTab === t[0]; return { label: t[1], pressed: on, bg: on ? '#1F3A32' : 'transparent', fg: on ? '#FFFFFF' : '#1F2B27', pick: function () { set({ reviewTab: t[0], revOff: 0 }); } }; });
    var wkEnd = addDays(rStart, 6);
    var reviewTitle = isMonth ? 'Nhìn lại tháng ' + (rStart.getMonth() + 1) : (off === 0 ? 'Nhìn lại tuần này' : off === 1 ? 'Nhìn lại tuần trước' : 'Nhìn lại tuần');
    var reviewSub = isMonth ? 'Tháng ' + (rStart.getMonth() + 1) + '/' + rStart.getFullYear() + ' · 1 – ' + rDates.length + '/' + (rStart.getMonth() + 1)
      : (rStart.getMonth() === wkEnd.getMonth() ? rStart.getDate() : dm(rStart)) + ' – ' + dm(wkEnd) + '/' + wkEnd.getFullYear();
    var nextEnd = addDays(nextMon, 6);

    // ---------- ghi nhanh ----------
    var openCapture = function (gid) { return function () { var g = byId[gid]; set({ open: true, draft: { text: '', goalId: gid || null, touched: !!gid, auto: false, amount: g && g.kind === 'num' && !g.core ? String(g.step || 1) : '', mood: 4 } }); }; };
    var d = U.draft || { text: '', goalId: null, amount: '', mood: 4, auto: false };
    var dGoal = byId[d.goalId];
    var chips = GOALS.map(function (g) { return { id: g.id, label: g.short, color: g.color, ink: g.ink, soft: g.soft, g: g }; })
      .concat([{ id: null, label: 'Không gắn mục tiêu', color: '#56625C', ink: '#3F4A45', soft: '#E6E8E2', g: null }])
      .map(function (c) {
        var on = d.goalId === c.id;
        return { label: c.label, pressed: on, border: on ? c.color : '#C9CFC3', bg: on ? c.soft : '#FFFFFF', fg: on ? c.ink : '#3F4A45', pick: function () { set({ draft: Object.assign({}, U.draft, { goalId: c.id, touched: true, auto: false, amount: c.g && c.g.kind === 'num' && !c.g.core ? String(c.g.step || 1) : '' }) }); } };
      });
    var moodOpts = [1, 2, 3, 4, 5].map(function (v) { return { v: v, pressed: d.mood === v, bg: d.mood === v ? '#1F3A32' : '#FFFFFF', fg: d.mood === v ? '#FFFFFF' : '#1F2B27', pick: function () { set({ draft: Object.assign({}, U.draft, { mood: v }) }); } }; });
    var onText = function (ev) {
      var text = ev.target.value;
      var nd = Object.assign({}, U.draft, { text: text });
      if (!nd.touched) { var sug = suggest(text), g = byId[sug]; nd.goalId = sug; nd.auto = !!sug; nd.amount = g && g.kind === 'num' && !g.core ? String(g.step || 1) : ''; }
      set({ draft: nd });
    };
    var save = function () {
      var dr = U.draft;
      if (!dr || !dr.text.trim()) return;
      var g = byId[dr.goalId];
      var amt = g && g.kind === 'num' && !g.core ? Math.max(0, parseFloat(dr.amount) || 0) : 0;
      var id = 'e' + Date.now().toString(36);
      editDay(todayIso, function (r) { r.entries = (r.entries || []).concat([{ id: id, t: hm(), text: dr.text.trim(), goalId: dr.goalId || null, amount: amt, mood: dr.mood }]); });
      if (!canWrite()) return;
      U.open = false; U.draft = null;
      cheer({ color: g ? g.color : '#E8A86B', title: 'Đã lát viên đá này', extra: g ? '+1 bước ' + g.short + '.' : '' });
    };

    // ---------- bầu trời theo giờ ----------
    var hr = nowD.getHours();
    var phase = hr >= 5 && hr < 10 ? 'dawn' : hr >= 10 && hr < 16 ? 'day' : hr >= 16 && hr < 19 ? 'dusk' : 'night';
    var SKY = {
      dawn: { name: 'Bình minh', top: '#A9C9E8', bot: '#F9D9B9', sun: '#F6A96B', sunX: 690, sunY: 62, sunR: 30, far: '#B3C0CF', mid: '#86A196', near: '#4F7466', ink: '#1F2B27', sub: '#33403A', scrim: 'rgba(255, 250, 242, 0.72)', starOp: 0, cloudOp: 0.9, bird: 'rgba(31, 43, 39, 0.45)', cloud: '#FFFFFF', line: '#5C7D71', accent: '#9A3F15', dark: false },
      day: { name: 'Ban ngày', top: '#5E9BD6', bot: '#CFE5F4', sun: '#FFE08A', sunX: 900, sunY: 70, sunR: 34, far: '#A3BCCB', mid: '#6E968A', near: '#3F6E5E', ink: '#1F2B27', sub: '#33403A', scrim: 'rgba(255, 252, 246, 0.7)', starOp: 0, cloudOp: 1, bird: 'rgba(31, 43, 39, 0.45)', cloud: '#FFFFFF', line: '#5C7D71', accent: '#9A3F15', dark: false },
      dusk: { name: 'Hoàng hôn', top: '#2F3560', bot: '#EE9A64', sun: '#F27C4A', sunX: 980, sunY: 215, sunR: 34, far: '#6E6286', mid: '#4A4866', near: '#2B3445', ink: '#FFF8EE', sub: '#F6E4D6', scrim: 'rgba(28, 26, 52, 0.62)', bird: 'rgba(40, 30, 50, 0.55)', starOp: 0.35, cloudOp: 0.55, cloud: '#F7C7A6', line: '#F1DCCB', accent: '#FFC48A', dark: true },
      night: { name: 'Đêm', top: '#0C1830', bot: '#2A4370', sun: '#F3EBD3', sunX: 960, sunY: 80, sunR: 26, far: '#2C4060', mid: '#1E3049', near: '#142234', ink: '#F2F5FA', sub: '#C9D6EA', scrim: 'rgba(8, 16, 32, 0.45)', bird: 'rgba(0, 0, 0, 0)', starOp: 1, cloudOp: 0.25, cloud: '#8FA3C7', line: '#8FA3C7', accent: '#E8A86B', dark: true }
    }[phase];
    var greet = hr < 5 ? 'Khuya rồi' : hr < 11 ? 'Chào buổi sáng' : hr < 14 ? 'Chào buổi trưa' : hr < 19 ? 'Chào buổi chiều' : 'Chào buổi tối';
    var skillTonight = isRestPlan ? 'nghỉ học' : todayPlan.skill + ' ' + (todayPlan.min || 45) + ' phút';
    var hint;
    if (hr < 5) hint = 'Khuya rồi, đi ngủ thôi.';
    else if (!isWeekend) {
      if (phase === 'dawn') hint = run ? 'Đã chạy. Ban ngày cứ để trống.' : 'Giờ chạy bộ.';
      else if (phase === 'night') hint = ie ? 'Học xong rồi. Ngủ sớm nhé.' : 'Tối nay: ' + skillTonight + '.';
      else hint = 'Tối nay: ' + skillTonight + '.';
    } else {
      if (phase === 'dawn') hint = wd === 6 ? 'Sáng Chủ nhật: nhìn lại tuần.' : 'Sáng thong thả, chạy dài nhé.';
      else if (phase === 'day') hint = 'Ghi lại vài dòng nhé.';
      else if (phase === 'dusk') hint = 'Chậm lại một chút.';
      else hint = 'Khép ngày bằng một dòng.';
    }
    var sky = Object.assign({}, SKY, {
      greet: greet, hint: hint, hourLabel: hm(),
      mode: isWeekend ? 'Chế độ cuối tuần' : 'Chế độ ngày thường',
      modeBg: isWeekend ? '#E8A86B' : (SKY.dark ? '#F3F5F1' : '#1F3A32'), modeFg: isWeekend || SKY.dark ? '#1F2B27' : '#F3F5F1'
    });
    var setEnergy = function (v) { return function () { editDay(todayIso, function (r) { r.energy = r.energy === v ? 0 : v; }); }; };
    var skyEnergy = [1, 2, 3, 4, 5].map(function (v) { return { v: v, pressed: en === v, border: en === v ? '#E8A86B' : '#D5D9CF', bg: en === v ? '#E8A86B' : 'transparent', fg: '#1F2B27', pick: setEnergy(v) }; });
    var heroRun = run ? { label: '✓ Đã chạy', act: null, off: true, bg: '#D9622B', fg: '#FFFFFF' }
      : rested ? { label: 'Nghỉ chạy hôm nay', act: null, off: true, bg: 'rgba(255,255,255,0.7)', fg: '#3F4A45' }
        : { label: 'Đã chạy sáng nay ✓', act: logRun, off: false, bg: '#FFFFFF', fg: '#9A3F15' };
    var heroIe = ie ? { label: '✓ Đã học ' + ie.min + ' phút', act: null, off: true, bg: '#3A6FC4', fg: '#FFFFFF' }
      : (isRestPlan || ieRested) ? { label: 'Tối nay nghỉ học', act: null, off: true, bg: 'rgba(255,255,255,0.7)', fg: '#3F4A45' }
        : { label: 'Học xong ' + todayPlan.skill + ' ✓', act: logIelts, off: false, bg: '#FFFFFF', fg: '#234E91' };

    var modePill = isWeekend ? { bg: '#E8A86B', fg: '#1F2B27' } : { bg: '#1F3A32', fg: '#F3F5F1' };

    // ---------- câu nói ----------
    var CATS = {
      kien: { label: 'Kiên trì & thói quen', color: '#1F3A32', soft: '#E1E4DB', ink: '#1F3A32' },
      hoc: { label: 'Học tập', color: '#3A6FC4', soft: '#DFE8F7', ink: '#234E91' },
      chay: { label: 'Chạy bộ & sức khỏe', color: '#D9622B', soft: '#F8E3D7', ink: '#9A3F15' },
      cham: { label: 'Sống chậm & nghỉ ngơi', color: '#2F8A63', soft: '#DDEFE6', ink: '#1D5E42' },
      sang: { label: 'Sáng tạo & chia sẻ', color: '#B04E9A', soft: '#F3E0EE', ink: '#7E3170' }
    };
    var ST = { ok: ['Có nguồn', '#DDEFE6', '#1D5E42'], gan: ['Chưa rõ nguồn gốc', '#F8E3D7', '#9A3F15'], dg: ['Dân gian', '#F6E7C8', '#7A4A12'], mine: ['Câu của bạn', '#F3E0EE', '#7E3170'] };
    var allQ = QUOTES.concat(P.myQuotes || []);
    var qv = function (q) {
      var at = q.w ? q.en.toLowerCase().indexOf(q.w.toLowerCase()) : -1;
      var cat = CATS[q.c] || CATS.kien, st = ST[q.st] || ST.ok, saved = !!P.saved[q.id];
      return {
        id: q.id, hasWord: at >= 0, pre: at >= 0 ? q.en.slice(0, at) : q.en, word: at >= 0 ? q.en.substr(at, q.w.length) : '', post: at >= 0 ? q.en.slice(at + q.w.length) : '', wv: q.wv || '',
        vi: q.vi, byLine: q.by, noSrc: q.st === 'gan', note: q.note || '',
        s_hoc: q.c === 'hoc', s_kien: q.c === 'kien' || !CATS[q.c], s_chay: q.c === 'chay', s_cham: q.c === 'cham', s_sang: q.c === 'sang',
        catLabel: cat.label, catColor: cat.color, catSoft: cat.soft, catInk: cat.ink, stLabel: st[0], stBg: st[1], stFg: st[2],
        saved: saved, heartFill: saved ? '#E0604D' : 'none', heartBg: saved ? '#FBE4DF' : 'rgba(255, 253, 246, 0.92)', saveLabel: saved ? 'Đã lưu' : 'Lưu',
        saveAria: saved ? 'Bỏ lưu câu này' : 'Lưu câu này vào Sổ câu nói',
        toggleSave: function () { editP(function (p) { if (p.saved[q.id]) delete p.saved[q.id]; else p.saved[q.id] = true; }); }
      };
    };
    var slot = Math.floor(hr / 4);
    var SLOT_CAT = ['cham', 'chay', 'kien', 'sang', 'hoc', 'hoc'];
    var pool = allQ.filter(function (q) { return q.c === SLOT_CAT[slot]; });
    var doy = Math.round((today - new Date(today.getFullYear(), 0, 1)) / 86400000);
    var tq = qv(pool[(doy * 3 + slot * 7 + U.qShift) % pool.length]);
    var qFilterDef = [['all', 'Tất cả', allQ.length]].concat(Object.keys(CATS).map(function (k) { return [k, CATS[k].label, allQ.filter(function (q) { return q.c === k; }).length]; }))
      .concat([['saved', '♥ Đã lưu', allQ.filter(function (q) { return P.saved[q.id]; }).length], ['mine', 'Câu của tôi', (P.myQuotes || []).length]]);
    var qFilters = qFilterDef.map(function (f) { var on = U.qFilter === f[0]; return { label: f[1], count: String(f[2]), pressed: on, border: on ? '#1F3A32' : '#C9CFC3', bg: on ? '#1F3A32' : '#FFFFFF', fg: on ? '#FFFFFF' : '#1F2B27', pick: function () { set({ qFilter: f[0] }); } }; });
    var qList = allQ.filter(function (q) { return U.qFilter === 'all' || q.c === U.qFilter || (U.qFilter === 'saved' && P.saved[q.id]) || (U.qFilter === 'mine' && q.st === 'mine'); }).map(qv);
    var qCatPick = Object.keys(CATS).map(function (k) { var on = U.qDraft.c === k; return { label: CATS[k].label, pressed: on, border: on ? CATS[k].color : '#D9C39A', bg: on ? CATS[k].soft : '#FFFFFF', fg: on ? CATS[k].ink : '#2B2113', pick: function () { set({ qDraft: Object.assign({}, U.qDraft, { c: k }) }); } }; });
    var qIn = function (field) { return function (ev) { var nd = Object.assign({}, U.qDraft); nd[field] = ev.target.value; set({ qDraft: nd }); }; };
    var addQuote = function () {
      var dq = U.qDraft;
      if (!(dq.en || '').trim() || !(dq.vi || '').trim()) return;
      var id = 'm' + Date.now().toString(36);
      editP(function (p) { p.myQuotes = (p.myQuotes || []).concat([{ id: id, c: dq.c, st: 'mine', en: dq.en.trim(), vi: dq.vi.trim(), by: (dq.by || '').trim() || 'Bạn', note: 'Câu bạn tự thêm vào sổ.', w: (dq.w || '').trim(), wv: '' }]); p.saved[id] = true; });
      if (!canWrite()) return;
      U.qDraft = { en: '', vi: '', by: '', w: '', c: dq.c }; U.qFilter = 'mine';
      cheer({ color: '#B04E9A', title: 'Đã thêm vào sổ', extra: '' });
    };

    // ---------- người leo núi IELTS ----------
    var WP = [[70, 305], [220, 265], [330, 265], [450, 200], [560, 215], [660, 150], [760, 160], [850, 95], [930, 40]];
    var SEG = WP.slice(1).map(function (p, i) { return Math.hypot(p[0] - WP[i][0], p[1] - WP[i][1]); });
    var TOTAL = SEG.reduce(function (a, b) { return a + b; }, 0);
    var frac = Math.min(1, eng.cur / eng.target);
    var rest = frac * TOTAL, k = 0;
    while (k < SEG.length - 1 && rest > SEG[k]) { rest -= SEG[k]; k++; }
    var rr = Math.min(1, rest / SEG[k]);
    var cx = WP[k][0] + (WP[k + 1][0] - WP[k][0]) * rr, cy = WP[k][1] + (WP[k + 1][1] - WP[k][1]) * rr;
    var donePts = WP.slice(0, k + 1).concat([[cx, cy]]).map(function (p) { return Math.round(p[0] * 10) / 10 + ',' + Math.round(p[1] * 10) / 10; }).join(' ');
    var nextCamp = [1, 2, 3, 4].map(function (x) { return x === 4 ? eng.target : camp * x; }).find(function (c) { return c > eng.cur; }) || eng.target;
    var campName = nextCamp >= eng.target ? 'đỉnh' : 'Trại ' + Math.round(nextCamp / camp);
    var climb = {
      x: Math.round(cx * 10) / 10, y: Math.round(cy * 10) / 10, donePts: donePts,
      bx: Math.round(Math.max(10, Math.min(800, cx - 95))), by: Math.round(cy - 82),
      bubble: 'Bạn ở đây · buổi ' + eng.cur + '/' + eng.target,
      label: eng.cur >= eng.target ? 'Bạn đã lên tới đỉnh!' : 'Còn ' + (nextCamp - eng.cur) + ' buổi nữa tới ' + campName,
      aria: 'Bản đồ leo núi IELTS: đã học ' + eng.cur + ' trên ' + eng.target + ' buổi, tức ' + eng.pctLabel + '. Còn ' + Math.max(0, nextCamp - eng.cur) + ' buổi tới ' + campName + '.',
      doneLabel: eng.cur + ' buổi (' + eng.pctLabel + ')', leftLabel: Math.max(0, eng.target - eng.cur) + ' buổi',
      c1: 'Trại 1 · ' + camp + ' buổi', c2: 'Trại 2 · ' + camp * 2 + ' buổi', c3: 'Trại 3 · ' + camp * 3 + ' buổi', top: 'Đỉnh · IELTS ' + b1(IE.goal || 7)
    };

    // ---------- huy hiệu ----------
    var IC = {
      steps: 'M8 3.5c1.9 0 3 2 3 4.6S10 12.5 8 12.5 5 10.7 5 8.1 6.1 3.5 8 3.5zM6 15h4M16 9.5c1.9 0 3 2 3 4.6S18 18.5 16 18.5s-3-1.8-3-4.4 1.1-4.6 3-4.6zM14 21h4',
      wave: 'M2 12h4l2.5-6 4 12 2.5-6H22',
      book: 'M3 5.5h6.5a2.5 2.5 0 0 1 2.5 2.5v11a2 2 0 0 0-2-2H3zM21 5.5h-6.5A2.5 2.5 0 0 0 12 8v11a2 2 0 0 1 2-2h7z',
      peak: 'M2.5 20l6.5-11 4 6 2.5-3.5L21.5 20zM12 3v6M12 3l5 1.8L12 6.6',
      pen: 'M4 20l4.2-1 10.6-10.6a2.1 2.1 0 0 0-3-3L5.2 16zM14.3 6.9l3 3',
      star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z'
    };
    var stampOf = function (iso) { return iso ? iso.slice(8) + '·' + iso.slice(5, 7) + '·' + iso.slice(2, 4) : 'ĐÃ ĐẠT'; };
    var crossDate = function (gid, thr) {
      var g = byId[gid]; if (!g) return null;
      var tot = g.base || 0;
      if (tot >= thr) return '';
      var list = (cmap[gid] || []).slice().sort(function (a, b) { return a.iso < b.iso ? -1 : 1; });
      for (var i = 0; i < list.length; i++) { tot += gain(g, list[i]); if (tot >= thr) return list[i].iso; }
      return null;
    };
    var B = [];
    var runN = gv.run ? gv.run.cur : 0;
    var r100 = crossDate('run', 100);
    B.push({ name: '100 buổi chạy', icon: IC.steps, earned: r100 !== null, stamp: stampOf(r100), color: '#9A3F15', soft: '#F8E3D7', sub: r100 !== null ? 'Đóng dấu ' + (r100 ? vnDate(r100) : '') : 'Buổi ' + runN + '/100', p: Math.min(1, runN / 100), bar: '#D9622B', rot: '-8deg' });
    var streak = 0, streakEnd = null;
    for (var wk = 1; wk <= 4; wk++) {
      var wsI = range(addDays(mon, -7 * wk), 7).map(isoOf), st0 = stat(wsI);
      if (st0.runs >= 5 && st0.ie >= 4) { streak++; if (!streakEnd) streakEnd = wsI[6]; } else break;
    }
    B.push({ name: '4 tuần giữ nhịp', icon: IC.wave, earned: streak >= 4, stamp: stampOf(streakEnd), color: '#1F3A32', soft: '#E1E4DB', sub: streak >= 4 ? 'Chạy và học đủ nhịp 4 tuần liền' : streak + '/4 tuần đủ nhịp (≥5 chạy, ≥4 học)', p: streak / 4, bar: '#2F8A63', rot: '6deg' });
    if (gv.read && gv.read.kind === 'num') {
      var rd = crossDate('read', 1000);
      B.push({ name: 'Mọt sách 1.000 trang', icon: IC.book, earned: rd !== null, stamp: stampOf(rd), color: '#1D5E42', soft: '#DDEFE6', sub: rd !== null ? 'Đóng dấu ' + (rd ? vnDate(rd) : '') : fmt(gv.read.cur) + '/1.000 trang', p: Math.min(1, gv.read.cur / 1000), bar: '#2F8A63', rot: '-4deg' });
    }
    var c1d = crossDate('eng', camp);
    B.push({ name: 'Trại 1 IELTS', icon: IC.peak, earned: c1d !== null, stamp: c1d !== null ? stampOf(c1d) : '', color: '#234E91', soft: '#DFE8F7', sub: c1d !== null ? 'Xong ' + camp + ' buổi đầu tiên' : 'Buổi ' + eng.cur + '/' + camp + ' · còn ' + (camp - eng.cur) + ' buổi', p: Math.min(1, eng.cur / camp), bar: '#3A6FC4', rot: '5deg' });
    if (gv.blog && gv.blog.kind === 'mile') {
      var bl = gv.blog, need = Math.min(4, bl.target);
      B.push({ name: 'Ra mắt blog', icon: IC.pen, earned: bl.cur >= need, stamp: 'RA MẮT', color: '#7E3170', soft: '#F3E0EE', sub: 'Trạm ' + Math.min(bl.cur, need) + '/' + need + (bl.cur >= need ? '' : ' · còn ' + (need - bl.cur) + ' trạm'), p: Math.min(1, bl.cur / need), bar: '#B04E9A', rot: '-3deg' });
    }
    var hiMock = mocksSorted.find(function (m) { return m.v >= 6.5; });
    B.push({ name: 'Thi thử 6.5', icon: IC.star, earned: !!hiMock, stamp: hiMock ? stampOf(hiMock.d) : '', color: '#234E91', soft: '#DFE8F7', sub: hiMock ? 'Đạt ' + b1(hiMock.v) + ' ngày ' + vnDate(hiMock.d) : (lastMock ? 'Gần nhất ' + b1(lastMock.v) : 'Chưa thi thử lần nào'), p: lastMock ? Math.min(1, Math.max(0, (lastMock.v - 4) / 2.5)) : 0, bar: '#3A6FC4', rot: '4deg' });
    var badges = B.map(function (b) {
      return {
        name: b.name, icon: b.icon, stamp: b.earned ? b.stamp : 'ĐANG ĐI', sub: b.sub, locked: !b.earned,
        ring: b.earned ? b.color : '#AEB6AA', ink: b.earned ? b.color : '#56625C', bg: b.earned ? b.soft : '#EDEFE8', rot: b.earned ? b.rot : '0deg',
        pW: Math.round((b.p || 0) * 100) + '%', bar: b.bar || '#AEB6AA',
        title: b.name + (b.earned ? ': đã đạt' : ': đang tiến tới, ' + Math.round((b.p || 0) * 100) + '%')
      };
    });

    // ---------- pháo giấy ----------
    var CC = [(U.cel && U.cel.color) || '#E8A86B', '#E8A86B', '#8FB3EA', '#2F8A63', '#B04E9A', '#F3D9A8'];
    var confetti = [];
    if (U.cel && !U.cel.quiet) for (var ci = 0; ci < 18; ci++) confetti.push({ x: ((ci * 37 + 7) % 96) + '%', w: (ci % 3 ? 8 : 10) + 'px', h: (ci % 2 ? 12 : 8) + 'px', r: ci % 4 === 0 ? '50%' : '2px', c: CC[ci % CC.length], d: ((ci % 6) * 0.07).toFixed(2) + 's' });

    // ---------- trạng thái lưu ----------
    var sync;
    if (S.mode === 'local') {
      sync = { label: LS ? 'Lưu tạm trên trình duyệt này' : 'Chưa lưu được', dot: '#E8A86B', title: 'Chưa kết nối được kho dữ liệu.', banner: true, bannerBg: '#F6E7C8', bannerFg: '#5A3D0C', bannerText: LS ? 'Chưa kết nối được kho dữ liệu. Dữ liệu đang lưu tạm trên trình duyệt này.' : 'Chưa kết nối được kho dữ liệu. Thay đổi sẽ mất khi đóng trang.' };
    } else if (S.dead || (S.err && S.err !== 'unavailable' && S.err !== 'resource_exhausted')) {
      sync = { label: 'Lỗi lưu dữ liệu', dot: '#E0604D', title: 'Mã lỗi: ' + S.err, banner: true, bannerBg: '#FBE4DF', bannerFg: '#8E2F22', bannerText: S.err === 'quota_exceeded' ? 'Kho dữ liệu đã đầy, thay đổi mới chưa lưu được.' : 'Mất kết nối tới kho dữ liệu. Tải lại trang để thử lại; thay đổi gần nhất có thể chưa được lưu.' };
    } else if (!canWrite()) {
      sync = { label: S.timedOut ? 'Chưa tải được dữ liệu…' : 'Đang tải dữ liệu…', dot: '#8FA3C7', title: '', banner: S.timedOut, bannerBg: '#E6E8E2', bannerFg: '#1F2B27', bannerText: 'Chưa tải được dữ liệu của bạn, La Bàn vẫn đang thử. Tạm thời chưa sửa được gì.' };
    } else if (anyPending()) {
      sync = { label: 'Đang lưu…', dot: '#E8A86B', title: '', banner: false };
    } else {
      sync = { label: S.everSaved ? 'Đã lưu' : 'Đã đồng bộ', dot: '#7FB59E', title: S.mode === 'sb' ? 'Đồng bộ qua tài khoản ' + U.auth.email : 'Dữ liệu riêng của bạn, lưu trên Claude.', banner: false };
    }

    return {
      isToday: U.screen === 'today', isQuotes: U.screen === 'quotes',
      tiers: tiers, tier: { n: tierN, name: tierRow[1], by: tierRow[4], bh: tierRow[5] }, isT1: tierN === 1, isT2: tierN === 2, isT3: tierN === 3, isT4: tierN === 4, tierTop: tierN === 1, tierBottom: tierN === 4,
      tierUp: function () { set({ tier: Math.max(1, (U.tier || 2) - 1) }); }, tierDown: function () { set({ tier: Math.min(4, (U.tier || 2) + 1) }); },
      auth: U.auth, authCan: S.mode === 'sb' && !!sbUser, authCantSend: !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((U.auth.email || '').trim()) || U.auth.busy,
      authBtn: U.auth.busy ? 'Đang gửi…' : U.auth.sent ? 'Gửi lại link' : 'Gửi link đăng nhập', authHasErr: !!U.auth.err,
      onAuthEmail: function (ev) { U.auth = Object.assign({}, U.auth, { email: ev.target.value, err: '' }); app.onChange(); }, sendLink: sendLink, signOut: signOut,
      showFab: !U.open && !U.ge && !U.iem && U.screen !== 'goals', sync: sync, modePill: modePill, calmOn: document.documentElement.classList.contains('calm'), calmTrack: document.documentElement.classList.contains('calm') ? '#E8A86B' : 'rgba(255, 255, 255, 0.25)', calmKnob: document.documentElement.classList.contains('calm') ? '12px' : '0px',
      calmBg: document.documentElement.classList.contains('calm') ? 'rgba(232, 168, 107, 0.28)' : 'rgba(255, 255, 255, 0.06)',
      motionAsk: (function () { try { return !localStorage.getItem('loi.motion') && !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } })() && !U.motionAsked,
      keepMotion: function () { try { localStorage.setItem('loi.motion', 'full'); } catch (e) {} set({ motionAsked: true }); },
      calmMotion: function () { try { localStorage.setItem('loi.motion', 'calm'); } catch (e) {} location.reload(); },
      toggleCalm: function () { var on = !document.documentElement.classList.contains('calm'); try { localStorage.setItem('loi.motion', on ? 'calm' : 'full'); } catch (e) {} location.reload(); }, todayGoals: todayGoals, hasTodayGoals: todayGoals.length > 0, heroRun: heroRun, heroIe: heroIe,
      sky: sky, tq: tq, nextQuote: function () { set({ qShift: U.qShift + 1 }); }, toQuotes: go('quotes'),
      climb: climb, badges: badges,
      qCount: allQ.length, qFilters: qFilters, qList: qList, qEmpty: qList.length === 0, qd: U.qDraft, qCatPick: qCatPick,
      onQEn: qIn('en'), onQVi: qIn('vi'), onQBy: qIn('by'), onQW: qIn('w'), addQuote: addQuote, cantAddQ: !((U.qDraft.en || '').trim() && (U.qDraft.vi || '').trim()),
      hasCel: !!U.cel, cel: U.cel || { color: '#E8A86B', title: '', en: '', vi: '', extra: '' }, confetti: confetti, closeCel: function () { set({ cel: null }); },
      isWeekdayToday: U.screen === 'today' && !isWeekend, isWeekendToday: U.screen === 'today' && isWeekend, isSunday: wd === 6,
      isIelts: U.screen === 'ielts', isGoals: U.screen === 'goals', isDetail: U.screen === 'detail', isReview: U.screen === 'review',
      nav: nav, dayLabel: DFULL[wd] + ', ' + vnDate(todayIso), dayShortLabel: DFULL[wd] + ' ' + dm(today), stones: stones,
      runPending: !run && !rested, runDone: !!run, runRested: rested && !run,
      weRunTitle: wd === 5 ? 'Sáng nay · Chạy dài' : 'Sáng nay · Chạy bộ', runsWeek: weekRecs.filter(function (r) { return r.run; }).length, runsWeekGoal: plan.runs + 1,
      runDoneLabel: run ? 'Đã chạy hôm nay' : '', logRun: logRun, restRun: restRun, undoRun: undoRun, runsWeekday: runsWeekday, planRuns: plan.runs,
      todayPlan: todayPlan, ieltsPending: !ie && !ieRested && !isRestPlan, ieltsDone: !!ie, ieltsRested: ieRested && !ie,
      ieltsDoneLabel: ie ? 'Đã học ' + (ie.skill || todayPlan.skill) + ' ' + ie.min + ' phút' : '', ieltsMinLabel: (todayPlan.min || 45) + ' phút',
      logIelts: logIelts, restIelts: restIelts, undoIelts: undoIelts, minOpts: minOpts, ieltsWeek: ieltsWeek, ieltsTarget: plan.ie,
      todayTasks: todayTasks, tasksDone: dayTasks.filter(function (t) { return t.done; }).length, tasksTotal: dayTasks.length,
      newTask: U.newTask, onNewTask: function (ev) { set({ newTask: ev.target.value }); }, addTask: addTask, cantAddTask: !(U.newTask || '').trim(),
      newTaskHasGoal: !!ntGoal, newTaskGoal: ntGoal ? ntGoal.short : '', newTaskChipBg: ntGoal ? ntGoal.soft : '#E6E8E2', newTaskChipFg: ntGoal ? ntGoal.ink : '#3F4A45',
      eveningText: rec.note || '', onEvening: function (ev) { var v = ev.target.value; editDay(todayIso, function (r) { r.note = v; }); },
      strip: strip, planList: plan.picks.length ? plan.picks : ['Chưa chọn: sáng Chủ nhật hãy chọn tối đa 3 việc'],
      goals: goals, timeline: timeline, planChecks: planChecks, planChecksEmpty: !planChecks.length, energyOpts: skyEnergy,
      toReviewWeek: function () { set({ screen: 'review', reviewTab: 'week', revOff: 0 }); }, toGoals: go('goals'),
      eng: eng, ie: ieView, mock: mock, stages: stages, bands: bands, schedule: schedule, skillMins: skillMinsEmpty ? [] : skillMins, skillMinsEmpty: skillMinsEmpty, errList: errList, errEmpty: !errList.length, openEng: openCapture('eng'),
      ieEditExam: iemOpen('exam'), ieEditBands: iemOpen('bands'), ieEditMocks: iemOpen('mocks'), ieEditPlan: iemOpen('plan'), ieEditErrors: iemOpen('errors'),
      iemOpen: !!I, iem: iemView, iemClose: function () { set({ iem: null }); }, iemSave: iemSave,
      iemExam: function (ev) { iemSet({ exam: ev.target.value }); }, iemGoal: function (ev) { iemSet({ goal: ev.target.value }); },
      iemMDate: function (ev) { iemSet({ mDate: ev.target.value }); }, iemMVal: function (ev) { iemSet({ mVal: ev.target.value }); },
      iemAddMock: function () { var v = num(U.iem.mVal); if (!U.iem.mDate || v == null) return; iemSet({ mocks: U.iem.mocks.filter(function (m) { return m.d !== U.iem.mDate; }).concat([{ d: U.iem.mDate, v: v }]), mVal: '' }); },
      iemEText: function (ev) { iemSet({ eText: ev.target.value }); },
      iemAddErr: function () { var t = (U.iem.eText || '').trim(); if (!t) return; iemSet({ errors: U.iem.errors.concat([{ id: 'x' + Date.now().toString(36), skill: U.iem.eSkill, text: t }]), eText: '' }); },
      chain: chain, chainGoals: chainGoals, chainPick: chainPick, mapMonthLabel: 'Tháng ' + (today.getMonth() + 1), mapWeekLabel: 'Tuần ' + (mon.getMonth() === weekDates[6].getMonth() ? mon.getDate() : dm(mon)) + ' – ' + dm(weekDates[6]),
      vision: P.vision, visionEditing: U.visionDraft !== null, visionView: U.visionDraft === null, visionDraft: U.visionDraft || '',
      editVision: function () { set({ visionDraft: P.vision }); }, onVision: function (ev) { set({ visionDraft: ev.target.value }); },
      saveVision: function () { var v = (U.visionDraft || '').trim(); if (v && v !== P.vision) editP(function (p) { p.vision = v; }); if (canWrite() || !v || v === P.vision) set({ visionDraft: null }); }, cancelVision: function () { set({ visionDraft: null }); },
      subMonth: subMonth, subWeek: subWeek, monthEmpty: !subMonth.length, weekEmpty: !subWeek.length,
      addYear: openNewGoal('year'), addMonth: openNewGoal('month'), addWeek: openNewGoal('week'),
      geOpen: !!G, gx: gx, geTierOpts: geTierOpts, geParentOpts: geParentOpts, geMeasureOpts: geMeasureOpts, geColorOpts: geColorOpts,
      geName: geVal('name'), geDate: geVal('date'), geTarget: geVal('target'), geUnit: geVal('unit'), geWhy: geVal('why'), geWeek: geVal('week'), geBase: geVal('base'),
      geClose: function () { set({ ge: null }); }, geSave: geSave, geDelete: geDelete,
      dg: dg, milestones: milestones, recent: recent, recentEmpty: !recent.length,
      reviewTabs: reviewTabs, isWeekTab: !isMonth, isMonthTab: isMonth, revPrev: function () { set({ revOff: off + 1 }); }, revNext: function () { set({ revOff: Math.max(0, off - 1) }); }, revAtNow: off === 0,
      reviewTitle: reviewTitle, reviewSub: reviewSub, revEmpty: revEmpty, revHas: !revEmpty,
      kpis: kpis, insights: insights, insightsEmpty: !insights.length, days: daysHead, heat: heat, split: split, slotRows: slotRows, energyWeek: energyWeek,
      calendar: calendar, monthName: 'tháng ' + (rStart.getMonth() + 1), trend: trend, trendEmpty: trendEmpty, trendAvgPos: ((tAvg / tMax) * 82) + '%', trendAvgVis: trendEmpty ? 'hidden' : 'visible', monthGoals: monthGoals,
      showPlan: !isMonth && off === 0, planNextLabel: (nextMon.getMonth() === nextEnd.getMonth() ? nextMon.getDate() : dm(nextMon)) + ' – ' + dm(nextEnd),
      planOptions: planOptions, focusOpts: focusOpts, planCount: np0.picks.length, planSaved: U.planSaved,
      planNote0: (np0.notes || [])[0] || '', planNote1: (np0.notes || [])[1] || '', planNote2: (np0.notes || [])[2] || '',
      onPlanNote0: planNote(0), onPlanNote1: planNote(1), onPlanNote2: planNote(2),
      monthNextLabel: 'Tháng ' + (nextMonthD.getMonth() + 1), monthNote0: mNotes[0] || '', monthNote1: mNotes[1] || '', monthNote2: mNotes[2] || '',
      onMonthNote0: monthNote(0), onMonthNote1: monthNote(1), onMonthNote2: monthNote(2),
      runsDown: function () { editNext(function (pl) { pl.runs = Math.max(1, pl.runs - 1); }); }, runsUp: function () { editNext(function (pl) { pl.runs = Math.min(5, pl.runs + 1); }); },
      ieDown: function () { editNext(function (pl) { pl.ie = Math.max(1, pl.ie - 1); }); }, ieUp: function () { editNext(function (pl) { pl.ie = Math.min(7, pl.ie + 1); }); },
      savePlan: function () { if (!canWrite()) { toastWait(); return; } if (!P.plans[nextMonIso]) editNext(function () { /* lưu mặc định */ }); flushAll(); set({ planSaved: true }); },
      openBlank: openCapture(null), openDetail: openCapture(dg.id),
      open: U.open, close: function () { set({ open: false, draft: null }); },
      draftText: d.text, draftAuto: !!d.auto, draftAmount: d.amount,
      showAmount: !!(dGoal && dGoal.kind === 'num' && !dGoal.core), amountLabel: dGoal ? 'Số ' + dGoal.unit : 'Số lượng', chips: chips, moodOpts: moodOpts,
      onText: onText, onAmount: function (ev) { set({ draft: Object.assign({}, U.draft, { amount: ev.target.value }) }); }, save: save, cantSave: !(d.text && d.text.trim())
    };
  }

  // ================= khởi động =================
  app = { renderVals: renderVals, afterRender: function () { if (window.LoiFX) window.LoiFX.afterRender(); syncMap(); manageDialog(); } };
  var tpl = document.getElementById('tpl');
  window.LoiRuntime.mount(document.getElementById('app'), tpl, app);
  boot();
  setInterval(function () { app.onChange(); }, 30000);
  window.__loi = { get P() { return P; }, get M() { return M; }, S: S, U: U, W: W, app: app };
})();
