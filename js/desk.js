// 들판 바탕화면 포트폴리오 — 폴더를 누르면 바탕화면 위에 창이 열림
// 글·이미지는 전부 js/data.js (원래 사이트 iamjihyun-portfolio에서 복사해 옴)
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mobile = () => matchMedia('(max-width: 700px)').matches;

/* ---------- 작품 정보 모으기 ---------- */
const AWARD = {};
BIO.awards.forEach(a => { if (a.link && !AWARD[a.link]) AWARD[a.link] = a.prize; });
const ITEM = {};
const WORKS = [];
CATEGORY_ORDER.forEach(c => CATEGORIES[c].items.forEach(it => {
  if (!it.id || !PROJECTS[it.id] || PROJECTS[it.id].hidden || ITEM[it.id]) return;
  ITEM[it.id] = { ...it, cat: c };
  WORKS.push(it.id);
}));
const yearOf = id => {
  const s = `${(ITEM[id] && ITEM[id].date) || ''} ${(PROJECTS[id] && PROJECTS[id].headline) || ''}`;
  const m = s.match(/20\d\d(-[12])?/);
  return m ? m[0] : '';
};
const thumbOf = id => ITEM[id] ? ITEM[id].thumb : (PROJECTS[id].hero || PROJECTS[id].poster);

// 본문 [ Tools ] 아래 줄에서 도구 이름만 뽑기 ('• Adobe Photoshop (설명)' → 'Adobe Photoshop')
function toolsOf(id) {
  const b = PROJECTS[id].body || [];
  const i = b.findIndex(x => x[0] === 'sub' && /Tools/i.test(x[1]));
  const n = i >= 0 && b.slice(i + 1).find(x => x[0] === 'p');
  return n ? n[1].split('\n').map(l => l.replace(/^[•\s]+/, '').replace(/\s*\(.*$/, '').trim()).filter(Boolean) : [];
}
function roleOf(id) {
  const b = PROJECTS[id].body || [];
  const i = b.findIndex(x => x[0] === 'sub' && /Role/i.test(x[1]));
  const n = i >= 0 && b.slice(i + 1).find(x => x[0] === 'p');
  if (!n) return '';
  let r = n[1].split('\n')[0].split(/\s[가-힣]/)[0].replace(/^(Solo|Team) Project\s*[—-]\s*/i, '').trim();
  return r.length > 60 ? r.slice(0, 58) + '…' : r;
}
// 많이 쓴 도구 순위 (About Me의 my skills)
const AI_RE = /gemini|claude|chatgpt|gpt|midjourney|firefly|nano ?banana|suno|runway|copilot|stable ?diffusion|sora|kling|higgsfield/i;
const TOOL_COUNT = (() => {
  const c = {};
  WORKS.forEach(id => new Set(toolsOf(id).map(t => t.replace(/^Adobe\s+/i, '').replace(/\s*[:：].*$/, ''))).forEach(t => { if (t.length < 26) c[t] = (c[t] || 0) + 1; }));
  if (!c['After Effects']) c['After Effects'] = 3;              // 애프터 이펙트는 꼭 보이게
  const all = Object.entries(c).sort((a, b) => b[1] - a[1]);
  const tools = all.filter(([t]) => !AI_RE.test(t)), ai = all.filter(([t]) => AI_RE.test(t));
  const keep = tools.slice(0, 7);
  if (!keep.some(([t]) => t === 'After Effects')) keep[keep.length - 1] = ['After Effects', c['After Effects']];
  return [...keep, ...ai.slice(0, 3)].map(([t, n]) => [t, n, AI_RE.test(t)]);
})();

/* ---------- 아이콘 ---------- */
let gid = 0;
// 옛날 윈도우 느낌 노란 폴더 (번들번들 그라데이션)
const folderSVG = () => {
  const a = `fb${++gid}`, b = `ff${gid}`, c = `fg${gid}`;
  return `<svg viewBox="0 0 64 56" aria-hidden="true"><defs>
  <linearGradient id="${a}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7d36b"/><stop offset="1" stop-color="#d99a1e"/></linearGradient>
  <linearGradient id="${b}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fff3bf"/><stop offset=".45" stop-color="#ffd85c"/><stop offset="1" stop-color="#eba92a"/></linearGradient>
  <linearGradient id="${c}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <path d="M4 9a3 3 0 0 1 3-3h16l5 5h29a3 3 0 0 1 3 3v34a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="url(#${a})" stroke="#a8700c" stroke-width="1.2"/>
  <rect x="10" y="13" width="44" height="30" rx="1" fill="#fff" stroke="#c9c9c9"/>
  <path d="M14 19h30M14 24h26M14 29h32" stroke="#9db4d8" stroke-width="1.6"/>
  <path d="M2 22a3 3 0 0 1 3-3h54a3 3 0 0 1 3 3l-3 26a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="url(#${b})" stroke="#b67c10" stroke-width="1.2"/>
  <path d="M6 22.5h52l-1 7H7z" fill="url(#${c})"/></svg>`;
};
const mailSVG = () => `<svg viewBox="0 0 64 56" aria-hidden="true">
  <rect x="4" y="10" width="56" height="38" rx="3" fill="#fdfdf6" stroke="#8a8f9c" stroke-width="1.4"/>
  <path d="M5 12l27 20 27-20" fill="#e9ecf2" stroke="#8a8f9c" stroke-width="1.4" stroke-linejoin="round"/>
  <circle cx="50" cy="40" r="9" fill="#3aa13a" stroke="#1f6b1f"/><path d="M45.5 40h9M50 35.5v9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const ICON = {
  msg: '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="1.5" fill="#fff8d8" stroke="#6b5310" stroke-width="1.2"/><path d="M2.6 5.8 12 13l9.4-7.2" fill="none" stroke="#b8860b" stroke-width="1.4"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  folder: '<svg viewBox="0 0 24 24"><path d="M2 6a1.5 1.5 0 0 1 1.5-1.5h6l2 2h9A1.5 1.5 0 0 1 22 8v11a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 19z" fill="#e0a526" stroke="#9a6a0a" stroke-width=".8"/><path d="M1.5 10.5A1.2 1.2 0 0 1 2.7 9.3h18.6a1.2 1.2 0 0 1 1.2 1.3l-1 8.6a1.4 1.4 0 0 1-1.4 1.3H3.9a1.4 1.4 0 0 1-1.4-1.3z" fill="#ffd862" stroke="#b47c10" stroke-width=".8"/><path d="M3 10.6h18" stroke="#fff6c8" stroke-width="1.2"/></svg>',
  globe: '<svg viewBox="0 0 24 24"><defs><radialGradient id="glb" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#bfe6ff"/><stop offset=".5" stop-color="#2f8ee8"/><stop offset="1" stop-color="#0b3f9e"/></radialGradient></defs><circle cx="12" cy="12" r="10" fill="url(#glb)" stroke="#0a3580" stroke-width=".8"/><path d="M6.5 6.5c2 .2 3 1.4 2.4 2.7-.5 1.1-2.2.8-2.4 2.2-.2 1.3 1.4 1.8 1.2 3.4-.1 1-1 1.6-1.8 1.6C4.6 15 3.6 12 4.2 9.6c.4-1.6 1.2-2.6 2.3-3.1zM13.5 4.3c1.6.3 2.2 1.3 1.6 2.2-.6.8-.1 1.6 1 1.8 1.4.2 2.2 1.3 1.6 2.7-.6 1.5-2.2 1.2-2.7 2.6-.4 1.2.6 2.3-.2 3.6-.7 1.1-2 1-2.3-.3-.4-1.6.4-2.8-.6-3.7-1-.9-2.4-.4-2.6-1.8-.2-1.2 1.2-1.8 1.6-3 .5-1.4.3-2.6 2.6-2.1z" fill="#4fc43a" stroke="#1f7a14" stroke-width=".5"/><ellipse cx="9" cy="7" rx="4" ry="2.2" fill="#fff" opacity=".35"/></svg>',
  wifi: '<svg viewBox="0 0 24 24"><rect x="1.5" y="3" width="11" height="8.5" fill="#d8e4f8" stroke="#33415c"/><rect x="3" y="4.5" width="8" height="5.5" fill="#2b6fe0"/><rect x="11.5" y="10" width="11" height="8.5" fill="#d8e4f8" stroke="#33415c"/><rect x="13" y="11.5" width="8" height="5.5" fill="#2b6fe0"/><path d="M5 11.5v3M3 14.5h4M15 18.5v2.5M13 21h4" stroke="#33415c" stroke-width="1.4"/></svg>',
  sound: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round"><path d="M3 9h4l5-4v14l-5-4H3z" fill="#f2c94c" stroke="#6b5310" stroke-width="1.2" stroke-linejoin="round"/><path class="w" d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" stroke="#fff" stroke-width="1.8"/><path class="x" d="M15.5 9l5 6M20.5 9l-5 6" stroke="#e8381c" stroke-width="2.6"/></svg>',
  battery: '<svg viewBox="0 0 30 16"><rect x="1" y="2" width="25" height="12" rx="1" fill="#e9eef6" stroke="#33415c" stroke-width="1.2"/><rect x="26" y="5.5" width="2.5" height="5" fill="#33415c"/><rect x="3" y="4" width="13" height="8" fill="#3fbf2a"/></svg>',
  min: '<svg viewBox="0 0 12 12"><path d="M2 6h8" stroke="currentColor" stroke-width="1.6"/></svg>',
  max: '<svg viewBox="0 0 12 12"><rect x="2" y="2" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
  close: '<svg viewBox="0 0 12 12"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" stroke-width="1.6"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5 12 13l8.5-6.5"/></svg>',
};

/* ---------- 바탕화면 폴더 ---------- */
// x, y = 화면 기준 % (컴퓨터). 휴대폰은 css에서 자리를 따로 잡음
const DESK = [
  { key: 'about', label: 'About Me', x: 8, y: 14 },
  { key: 'projects', label: 'Projects', x: 10, y: 36 },
  { key: 'awards', label: 'Awards', x: 7, y: 58 },
  { key: 'archive', label: 'Archive', x: 87, y: 24 },
  { key: 'contact', label: 'Contact', x: 88, y: 47 },
];

/* ---------- 창 관리 ---------- */
const WIN = {};       // key → { el, btn }
let zTop = 10, cascade = 0;

function openWin(key, opts = {}) {
  const def = opts.def || VIEWS[key] || (key.startsWith('p:') ? projectView(key.slice(2)) : null);
  if (!def) return;
  let w = WIN[key];
  if (!w) {
    const el = document.createElement('section');
    el.className = `win win-${def.kind || key}`;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', def.title);
    el.innerHTML = `
      <header class="win-bar">
        <span class="win-ic">${def.icon || ICON.folder}</span>
        <h2 class="win-title">${esc(def.title)}</h2>
        <span class="win-btns">
          <button type="button" class="b-min" aria-label="최소화">${ICON.min}</button>
          <button type="button" class="b-max" aria-label="최대화">${ICON.max}</button>
          <button type="button" class="b-close" aria-label="닫기">${ICON.close}</button>
        </span>
      </header>
      <div class="win-body"></div>`;
    const desk = $('#desk').getBoundingClientRect();
    // 큰 창: 화면 가로 2/3, 세로는 작업 표시줄 위까지 거의 꽉 (메일 창만 작게)
    const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar')) || 40;
    const big = def.kind !== 'contact';
    const W = big ? Math.min(Math.max(desk.width * 0.66, Math.min(def.w || 820, 900)), desk.width - 40) : Math.min(def.w || 620, desk.width - 40);
    const H = big ? Math.max(360, (desk.height - bar) * 0.88) : Math.min(def.h || 600, desk.height - bar - 60);
    const step = (cascade++ % 6) * 24;
    el.style.width = `${W}px`; el.style.height = `${H}px`;
    el.style.left = `${Math.max(10, (desk.width - W) / 2 + step)}px`;
    el.style.top = `${Math.max(8, Math.min((desk.height - bar - H) / 2 + step, desk.height - bar - H - 6))}px`;
    $('#windows').append(el);
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'tb-win';
    btn.innerHTML = `<span>${esc(def.short || def.title)}</span>`;
    btn.addEventListener('click', () => {
      if (w.el.hidden) restore(key);
      else if (w.el.classList.contains('top')) minimize(key);
      else focusWin(key);
    });
    $('#tasks').append(btn);
    w = WIN[key] = { el, btn };
    $('.b-close', el).addEventListener('click', () => closeWin(key));
    $('.b-min', el).addEventListener('click', () => minimize(key));
    $('.b-max', el).addEventListener('click', () => el.classList.toggle('max'));
    $('.win-bar', el).addEventListener('dblclick', e => { if (!e.target.closest('button')) el.classList.toggle('max'); });
    el.addEventListener('pointerdown', () => focusWin(key), true);
    dragWin(el);
    def.render($('.win-body', el), key);
    el.classList.add('opening');
    setTimeout(() => el.classList.remove('opening'), 260);
  }
  restore(key);
  setStart(false);
}
function focusWin(key) {
  const w = WIN[key]; if (!w) return;
  Object.values(WIN).forEach(o => { o.el.classList.remove('top'); o.btn.classList.remove('on'); });
  w.el.style.zIndex = ++zTop;
  w.el.classList.add('top'); w.btn.classList.add('on');
  const h = `#${key.replace(':', '/')}`;
  if (location.hash !== h) history.replaceState(null, '', h);
}
function restore(key) { WIN[key].el.hidden = false; focusWin(key); }
function minimize(key) {
  const w = WIN[key]; w.el.hidden = true; w.el.classList.remove('top'); w.btn.classList.remove('on');
  focusTopmost();
}
function closeWin(key) {
  const w = WIN[key]; if (!w) return;
  w.el.remove(); w.btn.remove(); delete WIN[key];
  focusTopmost();
}
function focusTopmost() {
  const open = Object.entries(WIN).filter(([, o]) => !o.el.hidden).sort((a, b) => b[1].el.style.zIndex - a[1].el.style.zIndex);
  if (open.length) focusWin(open[0][0]);
  else history.replaceState(null, '', location.pathname + location.search);
}

// 제목 줄을 잡고 끌기 (휴대폰에선 창이 화면을 꽉 채워서 끌지 않음)
function dragWin(el) {
  const bar = $('.win-bar', el);
  bar.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('button') || mobile() || el.classList.contains('max')) return;
    const sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop;
    const desk = $('#desk').getBoundingClientRect();
    bar.setPointerCapture(e.pointerId);
    el.classList.add('moving');
    const move = ev => {
      el.style.left = `${Math.min(desk.width - 80, Math.max(80 - el.offsetWidth, ox + ev.clientX - sx))}px`;
      el.style.top = `${Math.min(desk.height - 120, Math.max(0, oy + ev.clientY - sy))}px`;
    };
    const up = () => { el.classList.remove('moving'); bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up); };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', up);
    bar.addEventListener('pointercancel', up);
  });
}

/* ---------- 창 내용 ---------- */
const cardHTML = id => {
  const it = ITEM[id];
  return `<button type="button" class="file" data-open="p:${id}">
    <span class="f-thumb"><img src="${img(it.thumb)}" alt="" loading="lazy">${AWARD[id] ? `<em>${esc(AWARD[id])}</em>` : ''}</span>
    <span class="f-name">${esc(it.title)}</span>
    <span class="f-meta">${esc([yearOf(id), CATEGORIES[it.cat].back].filter(Boolean).join(' · '))}</span>
  </button>`;
};

const VIEWS = {
  about: {
    title: 'About Me', w: 900, h: 640,
    render(body) {
      body.innerHTML = `
      <div class="about">
        <div class="ab-hero">
          <div class="ab-photo ab-me" role="button" tabindex="0" aria-label="프로필 그림 바꾸기" onclick="this.classList.toggle('flip')"><span class="me-mv"><img src="images/me-book-1.webp" alt="책을 머리에 쓴 프로필 그림"><img src="images/me-book-2.webp" alt=""></span></div>
          <div class="ab-hi">
            <h3 class="script">hi, i'm jihyun!</h3>
            <p class="ab-roles">DESIGNER · PLANNER · CREATOR</p>
            <p class="ab-copy"><b>What if, I make it.</b><br>상상을 결과물로 완성하는 디자이너 이지현입니다.</p>
            <div class="ab-stats">
              <span><b>${WORKS.length}</b>작품</span>
              <span><b>${BIO.awards.length}</b>수상</span>
              <span><b>${BIO.exhibitions.length}</b>전시</span>
            </div>
          </div>
        </div>
        <div class="ab-grid">
          <section class="card sky">
            <h4 class="script">my skills</h4>
            <ul class="bars">${TOOL_COUNT.map(([t, n, ai], i) => { const lv = n >= 10 ? 5 : n >= 6 ? 4 : 3; const gap = ai && !(TOOL_COUNT[i - 1] || [])[2] ? ' class="ai-first"' : ''; return `<li${gap}><span>${esc(t)}</span><i style="--v:${lv / 5}"></i><b>${lv === 5 ? 'MAX' : `Lv.${lv}`}</b></li>`; }).join('')}</ul>
            <h5>Certification</h5>
            <ul class="dots">${BIO.certifications.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
          </section>
          <section class="card lime">
            <h4 class="script">my experience</h4>
            ${BIO.experience.map(e => `<button type="button" class="row" data-open="p:${e.link}"><b>${esc(e.title)}</b><span>${esc(e.date)}</span></button>`).join('')}
            <h4 class="script" style="margin-top:22px">my awards</h4>
            ${BIO.awards.map(a => {
              const ok = a.link && PROJECTS[a.link];
              return `<${ok ? `button type="button" data-open="p:${a.link}"` : 'div'} class="row award-row${a.prize === '최우수상' ? ' gold' : ''}"><em>${esc(a.prize)}</em><b>${esc(ok ? PROJECTS[a.link].title : a.title)}</b><span>${esc(a.title)} · ${esc(a.year)}</span></${ok ? 'button' : 'div'}>`;
            }).join('')}
          </section>
        </div>
      </div>`;
    },
  },

  projects: {
    title: 'Projects', w: 980, h: 660,
    render(body) {
      const tabs = [['all', 'All'], ...['awards', 'design', 'interactive', 'experience'].map(c => [c, CATEGORIES[c].back])];
      body.innerHTML = `
      <div class="explorer">
        <aside class="ex-side">${tabs.map(([k, t], i) => `<button type="button" data-tab="${k}" class="${i ? '' : 'on'}">${ICON.folder}<span>${t}</span></button>`).join('')}
          <button type="button" data-open="archive">${ICON.folder}<span>Archive</span></button>
        </aside>
        <div class="ex-main">
          <div class="ex-path"><span>C:</span>›<span>Projects</span>›<b class="ex-here">All</b><small class="ex-count"></small></div>
          <div class="ex-grid"></div>
        </div>
      </div>`;
      const show = k => {
        const ids = k === 'all' ? WORKS : WORKS.filter(id => ITEM[id].cat === k);
        $('.ex-grid', body).innerHTML = ids.map(cardHTML).join('');
        $('.ex-here', body).textContent = k === 'all' ? 'All' : CATEGORIES[k].back;
        $('.ex-count', body).textContent = `${ids.length}개 항목`;
        $$('.ex-side [data-tab]', body).forEach(b => b.classList.toggle('on', b.dataset.tab === k));
        $('.ex-grid', body).scrollTop = 0;
      };
      body.addEventListener('click', e => { const t = e.target.closest('[data-tab]'); if (t) show(t.dataset.tab); });
      show('all');
    },
  },

  awards: {
    title: 'Awards', w: 860, h: 620,
    render(body) {
      body.innerHTML = `
      <div class="awards">
        <h3 class="script">my awards</h3>
        <p class="sub">지금까지 받은 상이에요 ♪ 누르면 작품이 열려요</p>
        <div class="aw-list">${BIO.awards.map(a => `
          <button type="button" class="aw ${a.prize === '최우수상' ? 'gold' : a.prize === '우수상' ? 'silver' : a.prize === '장려상' ? 'bronze' : ''}" ${a.link && PROJECTS[a.link] ? `data-open="p:${a.link}"` : ''}>
            ${a.link && PROJECTS[a.link] ? `<img src="${img(thumbOf(a.link))}" alt="" loading="lazy">` : '<span class="ph"></span>'}
            <span class="aw-txt"><em>${esc(a.prize)}</em><b>${esc(a.link && PROJECTS[a.link] ? PROJECTS[a.link].title : a.title)}</b><span>${esc(a.title)} · ${esc(a.year)}</span></span>
          </button>`).join('')}
        </div>
      </div>`;
    },
  },

  archive: {
    title: 'Archive', w: 900, h: 620,
    render(body) {
      const items = CATEGORIES.archive.items;
      body.innerHTML = `
      <div class="archive">
        <h3 class="script">little things</h3>
        <p class="sub">작은 작업 모음 ♪ 누르면 크게 넘겨 볼 수 있어요</p>
        <div class="ar-grid">${items.map((it, i) => `
          <button type="button" class="ar" data-ar="${i}">
            <span class="f-thumb"><img src="${img(it.thumb || it.images[0])}" alt="" loading="lazy">${it.images.length > 1 ? `<em>📷 ${it.images.length}</em>` : ''}</span>
            <span class="f-name">${esc(it.title)}</span><span class="f-meta">${esc(it.meta)}</span>
          </button>`).join('')}</div>
      </div>`;
      body.addEventListener('click', e => {
        const t = e.target.closest('[data-ar]'); if (!t) return;
        const it = items[t.dataset.ar];
        openWin(`ar:${t.dataset.ar}`, { def: viewerView(it) });
      });
    },
  },

  contact: {
    title: 'New Message', short: 'Contact', w: 620, h: 600, icon: ICON.mail, kind: 'contact',
    render(body) {
      body.innerHTML = `
      <form class="mail" novalidate>
        <div class="m-row"><span>To</span><b>${esc(SITE.email)}</b></div>
        <label class="m-row"><span>From</span><input name="name" placeholder="이름" required autocomplete="name"></label>
        <label class="m-row"><span>Email</span><input name="email" type="email" placeholder="답장 받을 이메일" required autocomplete="email"></label>
        <label class="m-row"><span>Subject</span><input name="subject" placeholder="제목"></label>
        <textarea name="message" placeholder="메시지를 적어 주세요" aria-label="메시지"></textarea>
        <div class="m-foot">
          <button type="submit" class="send">Send</button>
          <a href="${SITE.instagram}" target="_blank" rel="noopener">Instagram ↗</a>
          <p class="m-note" aria-live="polite"></p>
        </div>
      </form>`;
      bindMail($('form', body));
    },
  },
};

// 작품 창
const BRIEF_OK = () => false;   // 슬라이드 형식은 쓰지 않음 (모든 작품 같은 형식)
// 새 설명(NOTE)이 있으면: 옛 글은 빼고 그림만 남김. 그림 바로 위 제목은 [ ] 떼고 남김
const MEDIA = ['img', 'imgs', 'slides', 'cap'];
function mediaOnly(body) {
  return body.filter((b, i) => {
    if (MEDIA.includes(b[0])) return true;
    if (b[0] === 'h' || b[0] === 'sub') { const n = body[i + 1]; return n && MEDIA.includes(n[0]); }
    return false;
  }).map(b => (b[0] === 'h' || b[0] === 'sub') ? ['h', b[1].replace(/[\[\]※<>]/g, '').replace(/\s+/g, ' ').trim()] : b).map(b => b[0] === 'h' && HNAME[b[1]] ? ['h', HNAME[b[1]]] : b);
}
const HNAME = { 'Card Deck Design': '카드 모아 보기', 'Graphic Design': '로고와 글자', 'Character Design & 2D Illustrator': '캐릭터와 소품 그림', 'Character Design': '캐릭터 그림',
  'Character Goods': '굿즈로 만들면', 'Story Pages': '동화책 속 장면', 'Characters': '등장인물', 'Five Trials': '다섯 번의 재판', 'World': '세계 구조', 'Webtoon': '웹툰 한 컷',
  'Storyboard': '스토리보드', 'Poster': '포스터', 'Logo & Symbol': '로고와 점', 'Brand Book': '브랜드북', 'Process': '만드는 과정', 'Lighting': '조명 바꿔 보기', 'Exercises': '연습 모델링', 'Game': '게임 화면' };
const ROWNAME = { YEAR: '만든 날짜', ROLE: '맡은 일', TOOLS: '사용 프로그램', AWARD: '수상' };
function noteHTML(N) {
  const li = a => a.map(x => `<li>${esc(x)}</li>`).join('');
  return `<section class="note">
    <p class="nt-hi">${esc(N.hi)}</p>
    <div class="nt-box"><h5><i>♪</i>어떤 작품일까~?</h5><p>${esc(N.story)}</p></div>
    <div class="nt-box"><h5><i>★</i>내가 한 일~</h5><ul>${li(N.did)}</ul></div>
    ${N.pts && N.pts.length ? `<div class="nt-box pts"><h5><i>✔</i>여기를 봐 주세요~!</h5><ul>${li(N.pts)}</ul></div>` : ''}
  </section>`;
}

function projectView(id) {
  const p = PROJECTS[id];
  if (!p) return null;
  return {
    title: p.title, short: p.title, w: BRIEF_OK(id) ? 1180 : 900, h: BRIEF_OK(id) ? 760 : 680, kind: BRIEF_OK(id) ? 'case' : 'project',
    icon: `<img src="${img(thumbOf(id))}" alt="">`,
    render(body) {
      const media = p.loop
        ? `<video class="hero hero-loop" src="${p.loop}" poster="${p.hero ? img(p.hero) : ''}" autoplay muted loop playsinline preload="auto"></video>`
        : p.video
        ? `<video class="hero" src="${p.video}" poster="${p.poster ? img(p.poster) : ''}" controls playsinline preload="metadata"></video>`
        : p.heroes ? sliderHTML(p.heroes, p.heroRatio, p.heroBg, p.title)
        : p.hero ? `<img class="hero" src="${img(p.hero)}" alt="${esc(p.title)}">` : '';
      const N = typeof NOTE !== 'undefined' && NOTE[id];
      const blocks = (N ? noteHTML(N) : '') + (N ? mediaOnly(p.body || []) : (p.body || [])).map(([type, val, w, bg]) => {
        switch (type) {
          case 'h': return `<h4 class="h">${esc(val)}</h4>`;
          case 'sub': return `<p class="sub">${esc(val)}</p>`;
          case 'p': return `<p>${esc(val)}</p>`;
          case 'img': return `<img class="img" src="${img(val)}" alt="" loading="lazy" ${w ? `style="width:${w}px"` : ''}>`;
          case 'slides': return sliderHTML(val, w, bg);
          case 'imgs': return `<div class="imgs">${val.map(s => `<img src="${img(s)}" alt="" loading="lazy"${w ? ` style="height:${w}px"` : ''}>`).join('')}</div>`;
          case 'cap': return `<p class="cap">${esc(val)}</p>`;
          default: return '';
        }
      }).join('');
      const links = (p.links || []).map(([label, href]) => {
        const m = href.match(/project\.html\?p=([\w-]+)/);
        if (m) return `<button type="button" data-open="p:${m[1]}">${esc(label)}</button>`;
        return `<a href="${href}" target="_blank" rel="noopener">${esc(label)} ↗</a>`;
      }).join('');
      const tools = toolsOf(id), role = roleOf(id);
      const rows = [['YEAR', yearOf(id)], ['ROLE', role], ['TOOLS', tools.join(', ')], ['AWARD', AWARD[id] || '']].filter(r => r[1]);
      // 같은 칸 안에서 이전/다음
      const cat = CATEGORIES[p.cat];
      const order = cat.items.map(it => it.id).filter(x => x && PROJECTS[x] && !PROJECTS[x].hidden);
      const i = order.indexOf(id);
      const prev = i > 0 ? order[i - 1] : null, next = i >= 0 && i < order.length - 1 ? order[i + 1] : null;
      const row = (dir, x) => `<button type="button" data-open="p:${x}"><span>${dir}</span><b>${esc(PROJECTS[x].title)}</b></button>`;
      const pager = p.returnTo ? `<nav class="pager">${row('◀ 돌아가기', p.returnTo)}</nav>`
        : `<nav class="pager">${next ? row('▲ 다음 작품', next) : ''}${prev ? row('▼ 이전 작품', prev) : ''}</nav>`;
      const B = BRIEF_OK(id) && BRIEF[id];
      if (B) {
        // 슬라이드 형식: 한 장에 한 가지만 크게 (참고: 캔바식 포트폴리오 슬라이드)
        const [name, sub] = p.title.split(/\s+—\s+/);
        const THEMES = ['yellow', 'blue', 'lime', 'white'];
        const pics = g => (g.imgs || [g.img]).map(x => `<img src="${img(x)}" alt="${esc(g.t)}" loading="lazy">`).join('');
        const meta = [['연도', yearOf(id)], ['형태', B.kind === 'Team' ? '팀 프로젝트' : '개인 프로젝트'], ['역할', B.role || role], ['도구', tools.join(', ')]].filter(r => r[1]);
        const cover = B.gallery[0];
        const slides = [];
        slides.push(`<section class="slide s-cover t-blue">
            <div class="s-media"><div class="polaroid">${pics(cover)}</div></div>
            <div class="s-text">
              ${AWARD[id] ? `<span class="sticker">${esc(AWARD[id])}</span>` : ''}
              <p class="s-tag">${esc(CATEGORIES[p.cat].back)} · ${esc(yearOf(id))}</p>
              <h3 class="s-name">${esc(name)}</h3>
              ${sub ? `<p class="s-en">${esc(B.en || sub)}</p>` : ''}
              <p class="s-line">${esc(B.line)}</p>
            </div>
          </section>`);
        slides.push(`<section class="slide s-did t-lime">
            <div class="s-head"><p class="s-en">what i did</p><p class="s-intro">${esc(B.intro)}</p></div>
            <ol class="did-cards">${B.did.map((d, i) => `<li><b>${String(i + 1).padStart(2, '0')}</b><span>${esc(d)}</span></li>`).join('')}</ol>
            <dl class="s-meta">${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
          </section>`);
        B.gallery.slice(1).forEach((g, i) => {
          const theme = THEMES[i % THEMES.length];
          const media = g.colors
            ? `<div class="swatches">${g.colors.map(([n, c]) => `<span style="--c:${c}"><i></i><b>${esc(n)}</b><small>${c}</small></span>`).join('')}</div>`
            : `<div class="frame n${(g.imgs || [1]).length}${g.crop ? ' crop' : ''}"${g.bg ? ` style="--bg:${g.bg}"` : ''}>${pics(g)}</div>`;
          slides.push(`<section class="slide s-pic t-${theme}">
              <div class="s-media">${media}</div>
              <div class="s-text">
                ${g.en ? `<p class="s-en">${esc(g.en)}</p>` : ''}
                <h4 class="s-title">${esc(g.t)}</h4>
                ${g.d ? `<p class="s-desc">${esc(g.d)}</p>` : ''}
              </div>
            </section>`);
        });
        slides.push(`<section class="slide s-end t-blue">
            <p class="s-en big">thank you!</p>
            <p class="s-line">${esc(name)}${sub ? ` · ${esc(sub)}` : ''}</p>
            ${links ? `<div class="links">${links}</div>` : ''}
            <div class="s-endbtns">
              <button type="button" class="dk-more">자세한 설명 보기</button>
              ${prev ? `<button type="button" data-open="p:${prev}">‹ 이전 작품</button>` : ''}
              ${next ? `<button type="button" data-open="p:${next}">다음 작품 ›</button>` : ''}
            </div>
          </section>`);
        body.innerHTML = `
        <div class="deck">
          <div class="dk-stage"><div class="dk-track">${slides.join('')}</div>
            <button type="button" class="dk-arrow prev" aria-label="이전 장">‹</button>
            <button type="button" class="dk-arrow next" aria-label="다음 장">›</button>
          </div>
          <nav class="dk-bar">${slides.map((_, i) => `<button type="button" data-go="${i}" aria-label="${i + 1}번째 장">${i + 1}</button>`).join('')}<span class="dk-count"></span></nav>
          <div class="dk-detail" hidden>
            <button type="button" class="dk-close" aria-label="닫기">×</button>
            <div class="proj">${p.headline ? `<h3 class="headline">${esc(p.headline)}</h3>` : ''}${blocks}</div>
          </div>
        </div>`;
        bindDeck(body);
        $$('.hero-wrap', body).forEach(bindSlider);
        return;
      }
      body.innerHTML = `
      <article class="proj">
        ${media}
        ${rows.length > 1 ? `<dl class="summary">${rows.map(([k, v]) => `<div${k === 'AWARD' ? ' class="is-aw"' : ''}><dt>${ROWNAME[k] || k}</dt><dd>${k === 'AWARD' ? `~${esc(v)}~<i>♥</i>` : esc(v)}</dd></div>`).join('')}</dl>` : ''}
        <h3 class="headline">${esc(p.headline || '')}</h3>
        ${blocks}
        ${links ? `<div class="links">${links}</div>` : ''}
        ${pager}
      </article>`;
      $$('.hero-wrap', body).forEach(bindSlider);
    },
  };
}

// 슬라이드 넘기기: 화살표 버튼 · 아래 번호 · 키보드 ← → · 손가락으로 밀기
function bindDeck(body) {
  const deck = $('.deck', body), track = $('.dk-track', deck), slides = $$('.slide', track);
  const dots = $$('[data-go]', deck), count = $('.dk-count', deck), detail = $('.dk-detail', deck);
  let cur = 0;
  const go = i => {
    cur = Math.max(0, Math.min(slides.length - 1, i));
    track.style.transform = `translateX(${-cur * 100}%)`;
    dots.forEach((d, j) => d.classList.toggle('on', j === cur));
    count.textContent = `${cur + 1} / ${slides.length}`;
    $('.dk-arrow.prev', deck).disabled = cur === 0;
    $('.dk-arrow.next', deck).disabled = cur === slides.length - 1;
  };
  deck._go = d => go(cur + d);
  $('.dk-arrow.prev', deck).addEventListener('click', () => go(cur - 1));
  $('.dk-arrow.next', deck).addEventListener('click', () => go(cur + 1));
  dots.forEach(d => d.addEventListener('click', () => go(+d.dataset.go)));
  $('.dk-more', deck).addEventListener('click', () => { detail.hidden = false; detail.scrollTop = 0; });
  $('.dk-close', deck).addEventListener('click', () => { detail.hidden = true; });
  let x0 = null;
  track.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); x0 = null; });
  go(0);
}
document.addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  if (e.target.closest && e.target.closest('input, textarea')) return;
  const deck = document.querySelector('.win.top .deck');
  if (!deck || !$('.dk-detail', deck).hidden) return;
  e.preventDefault();
  deck._go(e.key === 'ArrowRight' ? 1 : -1);
});

// 아카이브 사진 보기 창
function viewerView(it) {
  return {
    title: it.title, short: it.title, w: 760, h: 700, kind: 'viewer',
    render(body) {
      body.innerHTML = `
      <div class="viewer">
        <div class="v-stage"><img alt=""><button type="button" class="v-btn prev" aria-label="이전">‹</button><button type="button" class="v-btn next" aria-label="다음">›</button></div>
        <div class="v-cap"><b>${esc(it.title)}</b><span class="v-count"></span><p>${esc(it.meta)}</p><p>${esc(it.note || '')}</p></div>
      </div>`;
      let cur = 0;
      const pic = $('img', body), many = it.images.length > 1;
      $$('.v-btn', body).forEach(b => { b.hidden = !many; });
      const show = i => { cur = (i + it.images.length) % it.images.length; pic.src = img(it.images[cur]); $('.v-count', body).textContent = many ? `${cur + 1} / ${it.images.length}` : ''; };
      $('.prev', body).addEventListener('click', () => show(cur - 1));
      $('.next', body).addEventListener('click', () => show(cur + 1));
      let x0 = null;
      pic.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
      pic.addEventListener('touchend', e => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) show(cur + (d < 0 ? 1 : -1)); x0 = null; });
      show(0);
    },
  };
}

// 여러 장 슬라이드
function sliderHTML(list, ratio, bg, alt) {
  if (list.length === 1) return `<img class="img" src="${img(list[0])}" alt="${esc(alt || '')}">`;
  // 다른 작품 그림처럼 높이 560px 안으로 (세로로 긴 포스터가 너무 커지지 않게)
  const [ra, rb] = String(ratio || '1 / 1.414').split('/').map(Number);
  return `
    <div class="hero-wrap">
      <div class="hero-stage" style="max-width:${Math.round(560 * ra / rb)}px;margin:0 auto">
        <div class="hero-slider" style="aspect-ratio:${ratio || '1 / 1.414'}${bg ? `;background:${bg}` : ''}">
          ${list.map((h, i) => `<img src="${img(h)}" alt="${esc(alt || '')} ${i + 1}" loading="${i ? 'lazy' : 'eager'}" style="transform:translateX(${i ? 100 : 0}%)">`).join('')}
        </div>
      </div>
      <div class="hs-nav">
        <button type="button" class="hs-btn prev" aria-label="이전 이미지">◀</button>
        <p class="hs-count">1 / ${list.length}</p>
        <button type="button" class="hs-btn next" aria-label="다음 이미지">▶</button>
      </div>
    </div>`;
}
function bindSlider(wrap) {
  const box = $('.hero-slider', wrap), imgs = $$('img', box), count = $('.hs-count', wrap);
  let cur = 0;
  const go = dir => {
    const out = imgs[cur];
    cur = (cur + dir + imgs.length) % imgs.length;
    const inc = imgs[cur];
    inc.style.transition = 'none';
    inc.style.transform = `translateX(${dir > 0 ? 100 : -100}%)`;
    inc.getBoundingClientRect();
    inc.style.transition = '';
    inc.style.transform = 'translateX(0)';
    out.style.transform = `translateX(${dir > 0 ? -100 : 100}%)`;
    count.textContent = `${cur + 1} / ${imgs.length}`;
  };
  $('.hs-btn.prev', wrap).addEventListener('click', () => go(-1));
  $('.hs-btn.next', wrap).addEventListener('click', () => go(1));
  let x0 = null;
  box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); x0 = null; });
}

// 메일 창: Web3Forms로 보내면 SITE.email로 바로 도착
function bindMail(form) {
  const note = $('.m-note', form), btn = $('.send', form);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email)) { note.textContent = '이름과 이메일을 정확히 입력해 주세요.'; return; }
    btn.disabled = true; note.textContent = '보내는 중...';
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: SITE.formKey,
          subject: `[Portfolio] ${f.subject.trim() || `${f.name.trim()}님의 메시지`}`,
          from_name: 'jihyun desktop portfolio',
          name: f.name.trim(), email: f.email, message: f.message || '(메시지 없음)',
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      form.reset(); note.textContent = '메시지를 보냈어요. 감사합니다!';
    } catch {
      note.innerHTML = `보내지 못했어요. <a href="mailto:${SITE.email}">${SITE.email}</a>로 직접 보내 주세요.`;
    } finally { btn.disabled = false; }
  });
}

/* ---------- 바탕화면 그리기 ---------- */
function setStart(open) {
  const s = $('#start'), b = $('.tb-menu');
  if (!s || !b) return;
  s.hidden = !open; b.setAttribute('aria-expanded', open);
  if (open) $('#results').hidden = true;
}

const FEATURED = [['diinye', '디인예_브랜드.jpg'], ['dah', 'DAH_포스터.jpg'], ['geumsaek', '금색서정.jpg'], ['i-like', 'I_LIKE.mp4']];

// 2000년대 광고 팝업들: 들어올 때마다 하나씩 뜸
const ADS = [
  { id: 'diinye', head: '★ 축하합니다!! ★', blink: '♥ 최우수상 수상작 ♥', tag: 'NEW!', sub: '따끈따끈한 신작 등장', go: '★ 보러 가기 ★' },
  { id: 'psyche', head: '♬ 무료 폰트 배포중 ♬', blink: '★ 쾨니히 폰트 ★', tag: 'FREE!', sub: '필기체 · 인쇄체 2종', go: '▼ 폰트 다운받기 ▼', href: 'https://ixoxiartison.wixsite.com/koenig-typeface-kr', theme: 'blue' },
];
function showAd(n = 0, opts = {}) {
  const a = ADS[n], p = a && PROJECTS[a.id]; if (!p) return;
  const old = document.querySelector(`.ad-pop.ad-${n}`); if (old) old.parentNode.removeChild(old);
  const el = document.createElement('section');
  el.className = `ad-pop ad-${n}${a.theme ? ` ad-${a.theme}` : ''}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', a.head);
  el.innerHTML = `
    <header><span>${esc(a.head)}</span><button type="button" class="ad-x" aria-label="닫기">${ICON.close}</button></header>
    <div class="ad-body">
      <p class="ad-blink">${esc(a.blink)}</p>
      <img src="${img(thumbOf(a.id))}" alt="">
      <p class="ad-new"><b>${esc(a.tag)}</b> ${esc(a.sub)}</p>
      <p class="ad-t">${esc(p.title)}</p>
      ${a.href ? `<a class="ad-go" href="${a.href}" target="_blank" rel="noopener">${esc(a.go)}</a>` : `<button type="button" class="ad-go">${esc(a.go)}</button>`}
    </div>`;
  $('#desk').append(el);
  const close = () => { el.classList.add('bye'); setTimeout(() => el.remove(), 250); };
  const open = () => { close(); openWin(`p:${a.id}`); };
  $('.ad-x', el).addEventListener('click', close);
  $('img', el).addEventListener('click', open);
  if (!a.href) $('.ad-go', el).addEventListener('click', open);
  if (ADS[n + 1] && !opts.all) setTimeout(() => showAd(n + 1, opts), 2500);
}

function build() {
  $('#year').textContent = SITE.year;
  $('#year2').textContent = SITE.year; $('#year2').dataset.t = SITE.year;

  // About Me는 폴더 대신 프로필 그림 (마우스를 대면 책이 들썩)
  const meIcon = `<span class="me-ic"><img class="me-a" src="images/me-book-1.webp" alt=""><img class="me-b" src="images/me-book-2.webp" alt=""></span>`;
  $('#icons').innerHTML = DESK.map((f, i) => `
    <button type="button" class="dfolder${f.key === 'about' ? ' is-me' : ''}" data-open="${f.key}" style="left:14px;top:${46 + i * 96}px">
      <span class="ic">${f.key === 'about' ? meIcon : f.key === 'contact' ? mailSVG() : folderSVG()}</span><span class="lb">${esc(f.label)}</span>
    </button>`).join('');

  // 대표작: 바탕화면에 사진 파일처럼
  $('#desk').insertAdjacentHTML('beforeend', `<div class="dfiles">${FEATURED.filter(([id]) => PROJECTS[id]).map(([id, name], i) => `
    <button type="button" class="dfile" data-open="p:${id}" >
      <span class="df-pic"><img src="${img(thumbOf(id))}" alt=""></span><span class="lb">${esc(name)}</span>
    </button>`).join('')}</div>`);

  // 2026에 뿌려질 반짝이 가루
  const bw3 = $('.desk-title .bw3');
  if (bw3) bw3.insertAdjacentHTML('beforeend', Array.from({ length: 34 }, (_, i) => {
    const star = i % 4 === 0, c = ['#fff6a8', '#ffd23a', '#ffffff', '#ffb3e6', '#bfe6ff'][i % 5];
    return `<i class="glit${star ? ' st' : ''}" style="--x:${(Math.random() * 30 - 25).toFixed(1)}%;--y:${(Math.random() * 100 - 5).toFixed(1)}%;--s:${star ? 10 + Math.random() * 14 : 3 + Math.random() * 6}px;--c:${c};--d:${(1.7 + Math.random() * 1.0).toFixed(2)}s;--dx:${(110 + Math.random() * 60).toFixed(0)}%;--dy:${(Math.random() * 40 - 20).toFixed(0)}px">${star ? '✦' : ''}</i>`;
  }).join(''));

  // 2000년대 광고 팝업 (한 번 닫으면 그 방문 동안은 다시 안 뜸)
  setTimeout(() => showAd(0), 4500);

  $('#start').innerHTML = `
    <b>${esc(SITE.name)}</b>
    ${DESK.map(f => `<button type="button" data-open="${f.key}">${ICON.folder}${esc(f.label)}</button>`).join('')}
    <hr>
    <a href="${SITE.instagram}" target="_blank" rel="noopener">${ICON.globe}Instagram ↗</a>`;

  $('#taskbar').innerHTML = `
    <button class="tb tb-menu" type="button" aria-label="시작 메뉴" aria-expanded="false" aria-controls="start"><i class="st-ball" aria-hidden="true"></i><span>start</span></button>
    <label class="tb-search">${ICON.search}<input type="search" placeholder="작품 검색" aria-label="작품 검색" autocomplete="off">${ICON.mic}</label>
    <button class="tb tb-pin" type="button" data-open="projects" aria-label="Projects 열기">${folderSVG()}</button>
    <a class="tb tb-pin" href="${SITE.instagram}" target="_blank" rel="noopener" aria-label="인스타그램">${ICON.globe}</a>
    <div class="tasks" id="tasks"></div>
    <span class="tb-right">
      <span class="tb tb-wifi" aria-hidden="true">${ICON.wifi}</span>
      <button class="tb tb-msg" type="button" aria-label="알림 팝업 다시 보기" title="새 메시지 2개">${ICON.msg}<i class="msg-n">2</i></button>
      <button class="tb tb-sound" type="button" aria-label="배경음악 재생" aria-pressed="false">${ICON.sound}</button>
      <span class="tb tb-bat" aria-hidden="true">${ICON.battery}</span>
      <time class="tb-clock"><b></b><span></span></time>
    </span>`;

  // data-open이 붙은 건 전부 창 열기 (폴더·메뉴·카드·링크)
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open]');
    if (t && !t.classList.contains('was-dragged')) { e.preventDefault(); openWin(t.dataset.open); }
    if (t) t.classList.remove('was-dragged');
    if (!e.target.closest('#start, .tb-menu')) setStart(false);
    if (!e.target.closest('.results, .tb-search')) $('#results').hidden = true;
  });
  $('.tb-menu').addEventListener('click', () => setStart($('#start').hidden));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!$('#start').hidden || !$('#results').hidden) { setStart(false); $('#results').hidden = true; return; }
    const top = Object.entries(WIN).find(([, o]) => o.el.classList.contains('top'));
    if (top && !e.target.closest('input, textarea')) closeWin(top[0]);
  });

  bindFolders();
  bindClock();
  bindSearch();
  bindMusic();
  // 작업 표시줄 메시지 아이콘: 누르면 팝업 둘 다 다시 뜸
  $('.tb-msg').addEventListener('click', () => { ADS.forEach((_, i) => setTimeout(() => showAd(i, { all: true }), i * 250)); $('.tb-msg').classList.add('read'); });

  // 주소 끝 #about, #p/dah 처럼 오면 그 창을 열어 둠
  const h = decodeURIComponent(location.hash.slice(1)).replace('/', ':');
  if (h && (VIEWS[h] || (h.startsWith('p:') && PROJECTS[h.slice(2)]))) openWin(h);
}

// 폴더는 떠 있고, 컴퓨터에선 끌어서 옮길 수 있음
function bindFolders() {
  $$('.dfolder').forEach(f => {
    let sx, sy, ox, oy, moved = false, id = null;
    f.addEventListener('pointerdown', e => {
      if (e.button || e.pointerType === 'touch' || mobile()) return;
      id = e.pointerId; moved = false; sx = e.clientX; sy = e.clientY; ox = f.offsetLeft; oy = f.offsetTop;
      f.setPointerCapture(id);
    });
    f.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      moved = true; f.classList.add('drag');
      const r = $('#desk').getBoundingClientRect();
      f.style.left = `${Math.max(0, Math.min(r.width - f.offsetWidth, ox + dx)) / r.width * 100}%`;
      f.style.top = `${Math.max(0, Math.min(r.height - f.offsetHeight - 80, oy + dy)) / r.height * 100}%`;
    });
    const end = e => { if (e.pointerId !== id) return; id = null; f.classList.remove('drag'); if (moved) f.classList.add('was-dragged'); };
    f.addEventListener('pointerup', end); f.addEventListener('pointercancel', end);
  });
}

function bindClock() {
  const c = $('.tb-clock');
  const tick = () => {
    const d = new Date();
    c.dateTime = d.toISOString();
    c.firstElementChild.textContent = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    c.lastElementChild.textContent = `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  };
  tick(); setInterval(tick, 10000);
}

function bindSearch() {
  const input = $('.tb-search input'), results = $('#results');
  const find = q => {
    q = q.trim().toLowerCase();
    return q ? WORKS.filter(id => `${ITEM[id].title} ${PROJECTS[id].title} ${PROJECTS[id].headline || ''} ${toolsOf(id).join(' ')}`.toLowerCase().includes(q)).slice(0, 7) : [];
  };
  input.addEventListener('input', () => {
    const q = input.value.trim(), hits = find(q);
    setStart(false);
    results.hidden = !q;
    results.innerHTML = hits.length
      ? hits.map(id => `<button type="button" data-open="p:${id}"><img src="${img(ITEM[id].thumb)}" alt=""><span>${esc(ITEM[id].title)}<small>${esc(yearOf(id))}</small></span></button>`).join('')
      : `<p>“${esc(q)}” 작품이 없어요</p>`;
  });
  input.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const b = $('[data-open]', results);
    if (b) { openWin(b.dataset.open); results.hidden = true; input.blur(); }
  });
}

// 배경음악: 스피커를 누르면 재생 (브라우저가 자동 재생을 막음)
function bindMusic() {
  // 기본은 켜짐. 브라우저가 자동 재생을 막으면 첫 클릭·터치·키 입력 때 바로 시작
  const btn = $('.tb-sound');
  const audio = new Audio('audio/meadow.mp3');
  audio.loop = true; audio.volume = 0.45; audio.preload = 'auto';
  let want = true;
  const ui = on => { btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on); btn.setAttribute('aria-label', on ? '배경음악 정지' : '배경음악 재생'); };
  const tryPlay = () => { if (want && audio.paused) audio.play().catch(() => {}); };
  audio.addEventListener('play', () => ui(true));
  audio.addEventListener('pause', () => ui(false));
  ui(true); tryPlay();
  const kick = e => {
    if (e.target.closest && e.target.closest('.tb-sound')) return;
    tryPlay();
    if (!audio.paused || !want) ['pointerdown', 'keydown', 'touchstart'].forEach(t => removeEventListener(t, kick, true));
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach(t => addEventListener(t, kick, true));
  btn.addEventListener('click', () => {
    if (audio.paused) { want = true; audio.play().catch(() => ui(false)); }
    else { want = false; audio.pause(); }
  });
}

build();
