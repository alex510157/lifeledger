/* LifeLedger 配色（電腦版 LifeLedger、月報、生活帳本、隨手記共用同一份；改這裡要同步到 程式\app\palette.js）
 * 選項：自動（跟電腦／手機的深淺色：淺色＝粉彩、深色＝夜間）、粉彩、薄荷、海洋、拿鐵、夜間
 * 用法：
 *   載入前可設 window.LL_KIND = 'app'（隨手記，預設）| 'report'（月報、生活帳本）| 'none'（只算顏色，不改頁面，電腦版用）
 *           window.LL_LANG = 'zh' | 'en'
 *   網址 ?theme=auto|pastel|mint|ocean|latte|night 會先用（電腦版打開時會帶上）；選過記在這台裝置（localStorage ll-palette）
 *   LLPalette.bind(按鈕)：按了打開配色選單（每個地方長得一樣）
 *   放在別的視窗裡（電腦版的月報／隨手記頁）時，選了會告訴外面的視窗，外面換了也會傳進來，兩邊一起換 */
(function () {
  // bg, surface, surface2, ink, ink2, ink3, rule, hero, hero2, accent, bar, gold, info, dark（跟 LifeLedger.pyw 的 PALETTE 同一份）
  var P = {
    pastel: ['#FFF9F3', '#FFFFFF', '#FFF3EA', '#3D3A4B', '#5E5A6E', '#8A8597', '#F0E2D8', '#D9708F', '#8E8BD8', '#D45C7A', '#FF8FA3', '#E3A04A', '#FFF1E6', 0],
    mint: ['#F3FBF7', '#FFFFFF', '#EAF7F0', '#24423A', '#4A665D', '#6E8A81', '#D3EBDF', '#1F8F6A', '#3A8FC0', '#1F9A72', '#34B98A', '#D49B3A', '#E6F5EE', 0],
    ocean: ['#F3F7FF', '#FFFFFF', '#EAF1FD', '#22324A', '#4A5B76', '#6B7C96', '#D6E2F5', '#2C5FC4', '#2B9BD1', '#2F6AD8', '#4A86F0', '#D9A440', '#E6EEFB', 0],
    latte: ['#FBF6F0', '#FFFFFF', '#F5EDE3', '#4A3B30', '#6B5848', '#937F70', '#E8D9C8', '#8C5A35', '#B98457', '#A86B3E', '#C58A5C', '#C9963F', '#F4EADF', 0],
    night: ['#1E2030', '#262838', '#2C2F44', '#ECEAF5', '#C3C0D6', '#A6A3BA', '#3A3C52', '#3A3F80', '#6E4E9C', '#A79BFF', '#8C7CF0', '#E0BE7A', '#2A2C40', 1]
  };
  var ORDER = ['auto', 'pastel', 'mint', 'ocean', 'latte', 'night'];
  var TXT = {
    zh: { auto: '🌗 自動（跟系統）', pastel: '🍑 粉彩甜心', mint: '🌿 薄荷清新', ocean: '🌊 海洋微風', latte: '☕ 拿鐵奶茶', night: '🌙 夜間',
      title: '配色', note: '月報、生活帳本、隨手記會一起換', now: '現在：', light: '淺色', dark: '深色', btn: '換配色' },
    en: { auto: '🌗 Auto (match system)', pastel: '🍑 Pastel', mint: '🌿 Mint', ocean: '🌊 Ocean', latte: '☕ Latte', night: '🌙 Night',
      title: 'Colors', note: 'Reports and the phone ledger change too', now: 'Now: ', light: 'light', dark: 'dark', btn: 'Change colors' }
  };
  var KIND = window.LL_KIND || 'app';
  var LS = (function () { try { return window.localStorage; } catch (e) { return null; } })();
  var MQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var EMBED = (function () { try { return window.parent && window.parent !== window; } catch (e) { return true; } })();
  var subs = [];
  function L() { return TXT[window.LL_LANG === 'en' ? 'en' : 'zh']; }
  function norm(m) {   // 舊的「原本（深藍）」、default、空白都當成自動
    return ORDER.indexOf(m) >= 0 ? m : 'auto';
  }
  function resolve(m) { m = norm(m); return m === 'auto' ? (MQ && MQ.matches ? 'night' : 'pastel') : m; }
  function load() {
    var q = null;
    try { q = new URLSearchParams(location.search).get('theme'); } catch (e) {}
    if (q !== null) { q = norm(q); save(q); return q; }
    return norm(LS ? LS.getItem('ll-palette') : '');
  }
  function save(m) {
    if (!LS) return;
    try { LS.setItem('ll-palette', norm(m)); LS.removeItem('ll-theme'); } catch (e) {}
  }
  // 隨手記（index.html）用的變數
  function cssApp(p) {
    var v = P[p]; if (!v) return '';
    return ':root[data-palette="' + p + '"]{--bg:' + v[0] + ';--surface:' + v[1] + ';--surface2:' + v[2] + ';--line:' + v[6] + ';--ink:' + v[3] + ';--ink2:' + v[4] + ';--muted:' + v[5] +
      ';--navy:' + v[7] + ';--navy2:' + v[8] + ';--on-navy:#FFFFFF;--on-navy2:rgba(255,255,255,.8);--gold:' + v[11] + ';--gold-ink:' + (v[13] ? v[11] : v[9]) +
      ';--chip:' + v[2] + ';--focus:' + v[9] + ';color-scheme:' + (v[13] ? 'dark' : 'light') + '}' +
      ':root[data-palette="' + p + '"] .bnav button[aria-current="page"]{color:' + v[9] + '}' +
      ':root[data-palette="' + p + '"] input[type=checkbox],:root[data-palette="' + p + '"] input[type=radio]{accent-color:' + v[9] + '}';
  }
  // 月報、生活帳本用的變數：跟電腦版 LifeLedger 給月報加的一樣
  function cssReport(p) {
    var v = P[p]; if (!v) return '';
    return ':root:root,:root:root[data-theme]{--bg:' + v[0] + ';--surface:' + v[1] + ';--surface-2:' + v[2] + ';--ink:' + v[3] + ';--ink-2:' + v[4] + ';--ink-3:' + v[5] +
      ';--rule:' + v[6] + ';--rule-2:' + v[6] + ';--track:' + v[2] + ';--hero:' + v[7] + ';--hero-2:' + v[8] + ';--hero-ink:#FFFFFF;--hero-ink-2:rgba(255,255,255,.78);--accent:' + v[9] +
      ';--bar:' + v[10] + ';--heat:' + v[9] + ';--gold:' + v[11] + ';--info-bg:' + v[12] + ';color-scheme:' + (v[13] ? 'dark' : 'light') + '}';
  }
  var mode = load(), cur = resolve(mode);
  function paint() {
    cur = resolve(mode);
    var v = P[cur], H = document.documentElement;
    if (KIND !== 'none') {
      H.setAttribute('data-palette', cur);
      H.setAttribute('data-theme', v[13] ? 'dark' : 'light');
      var id = KIND === 'report' ? 'll-theme' : 'll-palette', st = document.getElementById(id);
      if (!st) { st = document.createElement('style'); st.id = id; (document.head || H).appendChild(st); }
      st.textContent = KIND === 'report' ? cssReport(cur) : cssApp(cur);
    }
    var mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.setAttribute('content', v[7]);
    if (window.LLPalette) { window.LLPalette.mode = mode; window.LLPalette.current = cur; }
    for (var i = 0; i < subs.length; i++) { try { subs[i](mode, cur); } catch (e) {} }
    if (pop && !pop.hidden) render();
  }
  // 換配色：from＝'user'（自己選的，記下來、告訴外面的視窗）| 'parent'（外面的視窗傳進來）| 'quiet'
  function apply(m, from) {
    mode = norm(m); if (from !== 'quiet') save(mode);
    paint();
    if (from === 'user' && EMBED) { try { window.parent.postMessage({ llTheme: mode }, '*'); } catch (e) {} }
  }
  if (MQ) {
    var onMq = function () { if (mode === 'auto') paint(); };
    if (MQ.addEventListener) MQ.addEventListener('change', onMq); else if (MQ.addListener) MQ.addListener(onMq);
  }
  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || typeof d.llTheme !== 'string' || !EMBED || e.source !== window.parent) return;
    if (norm(d.llTheme) !== mode) apply(d.llTheme, 'parent');
  });

  // ---- 配色選單（電腦版、月報、生活帳本、隨手記都長這樣） ----
  var pop = null, popBtn = null;
  function css() {
    if (document.getElementById('llp-css')) return;
    var s = document.createElement('style'); s.id = 'llp-css';
    s.textContent = '.llp{position:fixed;z-index:2147483000;width:250px;max-width:calc(100vw - 16px);box-sizing:border-box;background:var(--llp-bg);color:var(--llp-ink);border:1px solid var(--llp-rule);border-radius:14px;' +
      'box-shadow:0 14px 38px rgba(0,0,0,.22);padding:10px;font:14px/1.35 "Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;text-align:left;animation:llp-in .14s ease-out}' +
      '@keyframes llp-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}' +
      '.llp[hidden]{display:none}.llp .llp-t{font-weight:700;font-size:14px;padding:2px 6px 0}.llp .llp-n{font-size:12px;color:var(--llp-ink2);padding:2px 6px 6px}' +
      '.llp button{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;padding:7px 8px;border-radius:10px;cursor:pointer;font-size:14px;color:var(--llp-ink)}' +
      '.llp button:hover,.llp button:focus-visible{background:var(--llp-chip)}.llp button:focus-visible{outline:2px solid var(--llp-acc);outline-offset:-2px}' +
      '.llp button[aria-checked="true"]{background:var(--llp-chip);font-weight:700}.llp button[aria-checked="true"]::after{content:"✓";margin-left:auto;color:var(--llp-acc);font-weight:700}' +
      '.llp .llp-sw{width:24px;height:24px;border-radius:50%;flex:none;box-shadow:inset 0 0 0 2px rgba(255,255,255,.6),0 0 0 1px var(--llp-rule)}' +
      '.llp .llp-now{font-size:12px;color:var(--llp-ink2);padding:6px 8px 2px;border-top:1px solid var(--llp-rule);margin-top:4px}';
    (document.head || document.documentElement).appendChild(s);
  }
  function swatch(k) {
    if (k === 'auto') return 'linear-gradient(135deg,' + P.pastel[7] + ' 0 50%,' + P.night[7] + ' 50% 100%)';
    return 'linear-gradient(135deg,' + P[k][7] + ' 0 50%,' + P[k][8] + ' 50% 100%)';
  }
  function place() {
    if (!pop || !popBtn) return;
    var r = popBtn.getBoundingClientRect(), w = pop.offsetWidth || 250, x = Math.min(window.innerWidth - w - 8, Math.max(8, r.right - w));
    var y = r.bottom + 8; if (y + pop.offsetHeight > window.innerHeight - 8) y = Math.max(8, r.top - pop.offsetHeight - 8);
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  function render() {
    var t = L(), v = P[cur];
    pop.style.cssText = '--llp-bg:' + v[1] + ';--llp-ink:' + v[3] + ';--llp-ink2:' + v[5] + ';--llp-rule:' + v[6] + ';--llp-chip:' + v[2] + ';--llp-acc:' + v[9] + ';' + (pop.style.left ? 'left:' + pop.style.left + ';top:' + pop.style.top : '');
    pop.textContent = '';
    var h = document.createElement('div'); h.className = 'llp-t'; h.textContent = t.title; pop.appendChild(h);
    var n = document.createElement('div'); n.className = 'llp-n'; n.textContent = t.note; pop.appendChild(n);
    ORDER.forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitemradio'); b.dataset.k = k; b.setAttribute('aria-checked', String(mode === k));
      var s = document.createElement('span'); s.className = 'llp-sw'; s.style.background = swatch(k);
      var x = document.createElement('span'); x.textContent = t[k].replace(/^\S+\s/, '');   // 選單上已經有色塊，名字前的表情符號拿掉
      b.append(s, x); b.addEventListener('click', function () { apply(k, 'user'); });
      pop.appendChild(b);
    });
    if (mode === 'auto') { var w = document.createElement('div'); w.className = 'llp-now'; w.textContent = t.now + t[cur].replace(/^\S+\s/, '') + '（' + (v[13] ? t.dark : t.light) + '）'; pop.appendChild(w); }
  }
  function close() {
    if (!pop || pop.hidden) return;
    pop.hidden = true; if (popBtn) popBtn.setAttribute('aria-expanded', 'false');
  }
  function open(btn, kb) {
    css();
    if (!pop) {
      pop = document.createElement('div'); pop.className = 'llp'; pop.hidden = true; pop.setAttribute('role', 'menu'); document.body.appendChild(pop);
      document.addEventListener('pointerdown', function (e) { if (pop && !pop.hidden && !pop.contains(e.target) && !(popBtn && popBtn.contains(e.target))) close(); }, true);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop && !pop.hidden) { close(); if (popBtn) popBtn.focus(); } });
      window.addEventListener('resize', close); window.addEventListener('blur', close);
    }
    popBtn = btn; pop.setAttribute('aria-label', L().title); render(); pop.hidden = false; place(); btn.setAttribute('aria-expanded', 'true');
    if (kb) { var c = pop.querySelector('button[aria-checked="true"]'); if (c) c.focus({ preventScroll: true }); }   // 用鍵盤打開才把焦點放進選單
  }
  function bind(btn) {
    if (!btn || btn.dataset.llp) return; btn.dataset.llp = '1';
    btn.setAttribute('aria-haspopup', 'menu'); btn.setAttribute('aria-expanded', 'false');
    if (!btn.title) btn.title = L().btn;
    btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (pop && !pop.hidden && popBtn === btn) close(); else open(btn, e.detail === 0); });
  }

  window.LLPalette = {
    order: ORDER, mode: mode, current: cur, kind: KIND,
    icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4c0-4.5-4-8.2-9-8.2z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10.5" cy="7.3" r="1.2" fill="currentColor"/><circle cx="15" cy="7.6" r="1.2" fill="currentColor"/></svg>',   // 配色按鈕的圖示（每個地方都用這個）
    names: function () { var t = L(), o = {}; ORDER.forEach(function (k) { o[k] = t[k]; }); return o; },
    list: (function () { var t = TXT.zh, o = {}; ORDER.forEach(function (k) { o[k] = t[k]; }); return o; })(),
    resolve: resolve, apply: apply, bind: bind, close: close, cssApp: cssApp, cssReport: cssReport,
    on: function (fn) { subs.push(fn); },
    navy: function () { return P[cur][7]; },
    dark: function () { return !!P[cur][13]; },
    swatch: function (k) { return k === 'auto' ? [P.pastel[7], P.night[7], P.pastel[0]] : P[k] ? [P[k][7], P[k][8], P[k][0]] : [P.pastel[7], P.pastel[8], P.pastel[0]]; }
  };
  paint();
  if (EMBED) { try { window.parent.postMessage({ llThemeReady: true, llThemeMode: mode }, '*'); } catch (e) {} }
})();
