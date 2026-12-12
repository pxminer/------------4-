// Lume Beauty Studio — script.js. Звичайний (не module) скрипт: працює і з Live Server, і при відкритті файлу з диска.
document.addEventListener('DOMContentLoaded', () => {
'use strict';
const W = window, G = W.gsap, ST = W.ScrollTrigger;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const root = document.documentElement;
const hdr = $('.hdr'), burger = $('.burger');
let lenis = null;

/* ---------- Плавний скрол (Lenis) ---------- */
if (G && ST) G.registerPlugin(ST);
if (W.Lenis && !reduce) {
  lenis = new W.Lenis({ duration: 1.1, easing: t => 1 - Math.pow(1 - t, 3) });
  if (G && ST) {
    lenis.on('scroll', ST.update);
    G.ticker.add(t => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
  } else {
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
}

/* ---------- Меню, навігація, кнопки запису ---------- */
const menu = open => {
  burger.setAttribute('aria-expanded', String(open));
  root.classList.toggle('menu-open', open);
  if (lenis) open ? lenis.stop() : lenis.start();
};
const goTo = id => {
  const el = id === '#top' ? null : $(id);
  if (id !== '#top' && !el) return false; // секції ще немає — нічого не ламаємо
  const smooth = reduce ? 'auto' : 'smooth';
  if (lenis) lenis.resize();
  if (lenis) lenis.scrollTo(el || 0, { offset: -hdr.offsetHeight });
  else if (el) el.scrollIntoView({ behavior: smooth });
  else scrollTo({ top: 0, behavior: smooth });
  return true;
};

// Єдиний делегований обробник: якорі + усі кнопки [data-book]
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  const href = a && a.getAttribute('href');
  // спочатку закриваємо меню: зупинений Lenis ігнорує scrollTo
  if (href && href.length > 1) { menu(false); if (goTo(href)) e.preventDefault(); }
  const b = e.target.closest('[data-book]');
  if (b) {
    e.preventDefault(); menu(false);
    // Етап 3: блок запису слухає цю подію; data-service / data-master підставляються сюди
    document.dispatchEvent(new CustomEvent('booking:open', { detail: { ...b.dataset } }));
    goTo('#booking');
  }
});
burger.addEventListener('click', () => menu(burger.getAttribute('aria-expanded') !== 'true'));
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
matchMedia('(min-width: 900px)').addEventListener('change', e => e.matches && menu(false));

const onScroll = () => hdr.classList.toggle('is-solid', scrollY > 24);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Motion ---------- */
if (G && !reduce) {
  G.defaults({ ease: 'power3.out', duration: 1 });

  // Лічильники
  $$('[data-count]').forEach(el => {
    const end = +el.dataset.count, sfx = el.dataset.suffix || '', o = { v: 0 };
    el.textContent = '0' + sfx;
    G.to(o, { v: end, duration: 2, delay: 1, onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString('uk-UA') + sfx) });
  });

  // Інтро hero: фото відкривається clip-path, текст з'являється каскадом
  const tl = G.timeline();
  tl.fromTo('.hero__media', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.4, clearProps: 'clipPath' })
    .from('.hero__media img', { scale: 1.15, duration: 1.8 }, 0)
    .from('.logo, .hdr__cta, .burger', { y: -20, opacity: 0, stagger: 0.08, clearProps: 'transform,opacity' }, 0)
    .from('.hero .tag, .hero h1, .hero__sub, .hero__cta .btn, .stats li', { y: 36, opacity: 0, stagger: 0.08, clearProps: 'transform,opacity' }, 0.3)
    .from('.strip', { y: 30, opacity: 0 }, 0.8)
    .from('.hero__badge', { scale: 0.6, opacity: 0, duration: 1.2 }, 1);
  setTimeout(() => tl.progress(1), 4000); // страховка: контент завжди видимий

  // Легкий parallax
  if (ST) {
    const sc = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    G.to('.hero__ghost', { y: 140, ease: 'none', scrollTrigger: sc });
    G.fromTo('.hero__media img', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: sc });
  }

  // Кастомний курсор (тільки десктоп; pointer-events: none)
  if (fine) {
    const c = $('.cur'), xTo = G.quickTo(c, 'x', { duration: 0.5 }), yTo = G.quickTo(c, 'y', { duration: 0.5 });
    addEventListener('pointermove', e => { c.classList.add('is-on'); xTo(e.clientX); yTo(e.clientY); });
    document.addEventListener('pointerover', e => {
      const link = !!e.target.closest('a, button, [data-book]');
      c.classList.toggle('is-link', link);
      G.to(c, { scale: link ? 1.9 : 1, duration: 0.4 });
    });
    root.addEventListener('mouseleave', () => c.classList.remove('is-on'));
  }
}

/* ================= Етапи 2–4 ================= */
/* ---------- Дані (змінюйте тут) ---------- */
const CATS = ['Нігті', 'Брови й вії', 'Волосся', 'Макіяж'];
// c — категорія, d — хвилини, p — ціна «від» (₴), img — файл у /images (null = заглушка)
const SV = [
  { id: 'n1', c: 0, n: 'Манікюр з покриттям', d: 90, p: 750, img: 'service-1.jpg' },
  { id: 'n2', c: 0, n: 'Дизайн і френч', d: 120, p: 900, img: 'service-2.jpg' },
  { id: 'n3', c: 0, n: 'Педикюр класичний', d: 90, p: 850, img: 'service-3.jpg' },
  { id: 'n4', c: 0, n: 'Апаратний педикюр', d: 100, p: 1000, img: 'service-4.jpg' },
  { id: 'b1', c: 1, n: 'Ламінування брів', d: 60, p: 650, img: 'service-5.jpg' },
  { id: 'b2', c: 1, n: 'Пудрові брови', d: 150, p: 3500, img: 'service-6.jpg' },
  { id: 'b3', c: 1, n: 'Нарощування вій', d: 150, p: 1100, img: 'service-9.jpg' },
  { id: 'b4', c: 1, n: 'Ламінування вій', d: 90, p: 800, img: 'service-10.jpg' },
  { id: 'h1', c: 2, n: 'Вечірня зачіска', d: 90, p: 1200, img: 'service-7.jpg' },
  { id: 'h2', c: 2, n: 'Стрижка з укладкою', d: 75, p: 900, img: 'service-8.jpg', op: '50% 8%' }, // op ховає смугу на краю фото
  { id: 'h3', c: 2, n: 'Фарбування AirTouch', d: 240, p: 3200, img: 'hair-3.jpg' },
  { id: 'm1', c: 3, n: 'Вечірній макіяж', d: 75, p: 1300, img: 'service-11.jpg' },
  { id: 'm2', c: 3, n: 'Макіяж glam', d: 90, p: 1500, img: 'service-12.jpg' },
  { id: 'm3', c: 3, n: 'Образ під ключ', d: 150, p: 2300, img: 'makeup-3.jpg' },
];
const MS = [
  { id: 'a1', n: 'Софія Левчук', r: 'Брови й перманентний макіяж', e: '7 років', img: 'master-1.jpg', op: '50% 20%' },
  { id: 'a2', n: 'Ірина Мельник', r: 'Макіяж і стиль', e: '9 років', img: 'master-2.jpg', op: '50% 20%' },
  { id: 'a3', n: 'Аліна Коваль', r: 'Манікюр і педикюр', e: '6 років', img: 'master-3.jpg', op: '50% 35%' },
];
const WK = [
  ['service-2.jpg', 'Дизайн нігтів у ніжних відтінках'], ['service-5.jpg', 'Ламінування брів'],
  ['service-7.jpg', 'Вечірня зачіска'], ['service-9.jpg', 'Нарощування вій'],
  ['service-12.jpg', 'Макіяж glam'], ['service-4.jpg', 'Апаратний педикюр'],
];
const RV = [
  ['Олена К.', 'Манікюр з покриттям', 'Покриття тримається більше трьох тижнів, а в студії неймовірно затишно. Запис онлайн зайняв хвилину.'],
  ['Марія П.', 'Ламінування брів', 'Нарешті брови, які не треба щодня укладати. Софія підібрала форму ідеально.'],
  ['Дарина С.', 'Вечірня зачіска', 'Зачіска протрималась увесь вечір. Дуже уважні майстри й приємна атмосфера.'],
  ['Катерина Л.', 'Нарощування вій', 'Вії виглядають природно й легко. Прийду знову, вже записалась на наступний візит.'],
];

/* ---------- Рендер ---------- */
const money = n => n.toLocaleString('uk-UA') + ' ₴';
const card = s => `<button type="button" class="card" data-book data-service="${s.id}"><span class="card__ph photo fill">${s.img ? `<img src="images/${s.img}" width="600" height="720" loading="lazy" alt=""${s.op ? ` style="object-position:${s.op}"` : ''}>` : '<span class="ph" aria-hidden="true">L</span>'}</span><span class="card__t">${s.n}</span><span class="card__m">${s.d} хв · <b>від ${money(s.p)}</b></span></button>`;
$('.tabs').innerHTML = CATS.map((c, i) => `<button class="tab" role="tab" id="tab${i}" aria-selected="${!i}" aria-controls="pn${i}" tabindex="${i ? -1 : 0}" data-cat="${i}">${c}</button>`).join('');
$('#panels').innerHTML = CATS.map((c, i) => `<div class="panel${i ? '' : ' on'}" id="pn${i}" role="tabpanel" aria-labelledby="tab${i}"><div class="cards">${SV.filter(s => s.c === i).map(card).join('')}</div></div>`).join('');
$('#works-grid').innerHTML = WK.map((w, i) => `<button class="work photo fill" type="button" data-i="${i}" aria-label="Відкрити фото: ${w[1]}"><img src="images/${w[0]}" width="600" height="720" loading="lazy" alt="${w[1]}"></button>`).join('');
$('#masters-grid').innerHTML = MS.map(m => `<article class="master"><div class="master__ph photo fill"><img src="images/${m.img}" width="600" height="750" loading="lazy" alt="${m.n}, ${m.r}" style="object-position:${m.op}"></div><h3>${m.n}</h3><p>${m.r} · стаж ${m.e}</p><button class="btn btn--dark" type="button" data-book data-master="${m.id}">Записатися до майстра</button></article>`).join('');
$('#rv').innerHTML = RV.map(r => `<article><span class="st" aria-label="5 з 5">★★★★★</span><blockquote>${r[2]}</blockquote><b>${r[0]}</b><span>${r[1]}</span></article>`).join('');
$('#route').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('вул. Квіткова, 12, Вінниця');

/* ---------- Вкладки послуг ---------- */
const tabs = $$('.tab'), pns = $$('.panel');
const pick = i => {
  tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(j === i)); t.tabIndex = j === i ? 0 : -1; });
  pns.forEach((p, j) => p.classList.toggle('on', j === i));
};
$('.tabs').addEventListener('click', e => { const t = e.target.closest('.tab'); if (t) pick(+t.dataset.cat); });
$('.tabs').addEventListener('keydown', e => {
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (!d) return;
  const j = (tabs.findIndex(t => t.tabIndex === 0) + d + tabs.length) % tabs.length;
  pick(j); tabs[j].focus();
});

/* ---------- Lightbox ---------- */
const lb = document.createElement('div');
lb.className = 'lb'; lb.hidden = true;
lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Перегляд фото');
lb.innerHTML = '<button class="lb__x" type="button" aria-label="Закрити">✕</button><button class="lb__p" type="button" aria-label="Попереднє фото">‹</button><img alt="" width="600" height="720"><button class="lb__n" type="button" aria-label="Наступне фото">›</button>';
document.body.append(lb);
const lbImg = $('img', lb);
let li = 0, lastF = null;
const showLb = i => { li = (i + WK.length) % WK.length; lbImg.classList.add('is-loading'); lbImg.onload = lbImg.onerror = () => lbImg.classList.remove('is-loading'); lbImg.src = 'images/' + WK[li][0]; lbImg.alt = WK[li][1]; };
const openLb = i => { lastF = document.activeElement; showLb(i); lb.hidden = false; if (lenis) lenis.stop(); $('.lb__x', lb).focus(); };
const closeLb = () => { lb.hidden = true; if (lenis) lenis.start(); if (lastF) lastF.focus(); };
$('#works-grid').addEventListener('click', e => { const b = e.target.closest('.work'); if (b) openLb(+b.dataset.i); });
lb.addEventListener('click', e => {
  if (e.target === lb || e.target.closest('.lb__x')) closeLb();
  else if (e.target.closest('.lb__p')) showLb(li - 1);
  else if (e.target.closest('.lb__n')) showLb(li + 1);
});
addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') closeLb();
  if (e.key === 'ArrowLeft') showLb(li - 1);
  if (e.key === 'ArrowRight') showLb(li + 1);
});

/* ---------- Слайдер до/після (миша + дотик + клавіатура) ---------- */
const ba = $('#ba'), baH = $('.ba__h', ba);
const setBa = p => { p = Math.max(0, Math.min(100, p)); ba.style.setProperty('--p', p + '%'); baH.setAttribute('aria-valuenow', String(Math.round(p))); };
const baMove = e => { const r = ba.getBoundingClientRect(); setBa(((e.clientX - r.left) / r.width) * 100); };
const baEnd = () => { ba.onpointermove = null; };
ba.addEventListener('pointerdown', e => { ba.setPointerCapture(e.pointerId); baMove(e); ba.onpointermove = baMove; });
ba.addEventListener('pointerup', baEnd); ba.addEventListener('pointercancel', baEnd);
baH.addEventListener('keydown', e => {
  const v = +baH.getAttribute('aria-valuenow');
  if (e.key === 'ArrowLeft') setBa(v - 5);
  if (e.key === 'ArrowRight') setBa(v + 5);
});

/* ---------- Відгуки ---------- */
const rvEl = $('#rv');
$$('.rv__b').forEach(b => b.addEventListener('click', () =>
  rvEl.scrollBy({ left: +b.dataset.d * (rvEl.firstElementChild.offsetWidth + 14), behavior: reduce ? 'auto' : 'smooth' })));

/* ---------- Онлайн-запис ---------- */
const KEY = 'lume-booking', bk = $('#bk');
let memory = null; // запасна копія, якщо localStorage недоступний
const load = () => {
  let v = memory;
  try { v = JSON.parse(localStorage.getItem(KEY)) || memory; } catch { /* storage недоступний або запис пошкоджений */ }
  return v && /^\d{4}-\d\d-\d\d$/.test(v.date) && v.time ? v : null;
};
const save = v => { memory = v; try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch { /* storage недоступний */ } };
const blank = () => ({ service: '', master: '', date: '', time: '', name: '', phone: '' });
const STEPS = ['Послуга', 'Майстер', 'Дата', 'Контакти'];
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
const TIMES = Array.from({ length: 20 }, (_, i) => `${10 + (i >> 1)}:${i % 2 ? '30' : '00'}`);
const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const busy = (k, t) => {
  if (hash(k + t) % 100 < 38) return true; // «зайняті» слоти (демо)
  if (k !== dkey(new Date())) return false;
  const [h, m] = t.split(':'), n = new Date();
  return +h * 60 + +m <= n.getHours() * 60 + n.getMinutes() + 30;
};
const svc = id => SV.find(s => s.id === id), mst = id => MS.find(m => m.id === id);
const CLOSE = 20 * 60; // зачиняємось о 20:00
// година недоступна, якщо зайнята, минула або послуга не встигне завершитися до закриття
const blocked = (k, t) => {
  const [h, m] = t.split(':');
  return busy(k, t) || +h * 60 + +m + ((svc(st.service) || {}).d || 0) > CLOSE;
};
const dayFull = k => TIMES.every(t => blocked(k, t));
const okPhone = v => { const n = v.replace(/\D/g, '').length; return /^\+?[\d\s()-]+$/.test(v.trim()) && n >= 10 && n <= 12; };
const mname = id => (id === 'any' ? 'Будь-який майстер' : (mst(id) || {}).n || '—');
const fmtDate = k => { const [y, m, d] = k.split('-'); return new Date(y, m - 1, d).toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' }); };

let st = blank(), step = 0, view = load() ? 'saved' : 'flow', fresh = false, hint = '';

const stepBody = () => {
  if (step === 0) return CATS.map((c, i) => `<p class="bk__g">${c}</p>` + SV.filter(s => s.c === i).map(s =>
    `<button type="button" class="opt" aria-pressed="${st.service === s.id}" data-k="service" data-v="${s.id}"><span>${s.n}</span><span>${s.d} хв · від ${money(s.p)}</span></button>`).join('')).join('');
  if (step === 1) return [{ id: 'any', n: 'Будь-який майстер', r: 'Підберемо вільного' }, ...MS].map(m =>
    `<button type="button" class="opt" aria-pressed="${st.master === m.id}" data-k="master" data-v="${m.id}"><span>${m.n}</span><span>${m.r}</span></button>`).join('');
  if (step === 2) return `<div class="chips">${days.map(d => `<button type="button" class="chip chip--d" aria-pressed="${st.date === dkey(d)}" data-k="date" data-v="${dkey(d)}"${dayFull(dkey(d)) ? ' disabled' : ''}>${d.toLocaleDateString('uk-UA', { weekday: 'short' })}<b>${d.getDate()}</b></button>`).join('')}</div>
    <p class="bk__g">Час</p><div class="chips chips--t">${TIMES.map(t => `<button type="button" class="chip" aria-pressed="${st.time === t}" data-k="time" data-v="${t}"${!st.date || blocked(st.date, t) ? ' disabled' : ''}>${t}</button>`).join('')}</div>
    <p class="bk__sum">${st.date ? 'Закреслені години зайняті або послуга не встигне завершитися до 20:00.' : 'Спочатку оберіть дату.'}</p>`;
  return '<label class="fld">Ім’я<input id="f-name" type="text" autocomplete="off" maxlength="60"></label><label class="fld">Телефон<input id="f-phone" type="tel" inputmode="tel" autocomplete="off" maxlength="20" placeholder="+380"></label>';
};

const drawSaved = () => {
  const b = load();
  if (!b) { view = 'flow'; return draw(); }
  bk.innerHTML = `<div class="bk__ok"><svg class="ok" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26"/><path d="M16 29l8 8 16-17"/></svg><h3>${fresh ? 'Запис підтверджено' : 'Ваш запис'}</h3>
    <dl class="bk__dl"><div><dt>Послуга</dt><dd data-f="s"></dd></div><div><dt>Майстер</dt><dd data-f="m"></dd></div><div><dt>Дата й час</dt><dd data-f="d"></dd></div><div><dt>Контакти</dt><dd data-f="c"></dd></div></dl>
    <div class="bk__nav"><button class="btn btn--rose" type="button" data-a="cancel">Скасувати запис</button><button class="btn btn--dark" type="button" data-a="new">Новий запис</button></div></div>`;
  const put = (k, v) => { $(`[data-f="${k}"]`, bk).textContent = v; };
  put('s', (svc(b.service) || {}).n || '—'); put('m', mname(b.master));
  put('d', `${fmtDate(b.date)}, ${b.time}`); put('c', `${b.name} · ${b.phone}`);
  fresh = false;
};

function draw(anim) {
  if (view === 'saved') { drawSaved(); } else {
    const sum = step ? `<p class="bk__sum">${[svc(st.service) && svc(st.service).n, st.master && mname(st.master), st.date && fmtDate(st.date) + (st.time ? ', ' + st.time : '')].filter(Boolean).join(' · ')}</p>` : '';
    bk.innerHTML = `<div><ol class="steps" aria-label="Кроки запису">${STEPS.map((s, i) => `<li class="${i < step ? 'done' : ''}"${i === step ? ' aria-current="step"' : ''}><b>${i + 1}</b>${s}</li>`).join('')}</ol><div class="bk__bar" style="--w:${(step + 1) * 25}%"><i></i></div></div>${sum}<div class="bk__body">${stepBody()}</div><p class="bk__hint" role="status">${hint}</p><div class="bk__nav">${step ? '<button class="btn btn--rose" type="button" data-a="back">Назад</button>' : '<span></span>'}<button class="btn btn--dark" type="button" data-a="next">${step === 3 ? 'Записатися' : 'Далі'}</button></div>`;
    const n = $('#f-name', bk), p = $('#f-phone', bk);
    if (n) n.value = st.name;
    if (p) p.value = st.phone;
  }
  bk.classList.toggle('bk--in', !!anim);
}

const problem = () => [
  !st.service && 'Оберіть послугу, щоб продовжити.',
  !st.master && 'Оберіть майстра або «Будь-який майстер».',
  (!st.date || !st.time || blocked(st.date, st.time)) && (st.date ? 'Оберіть вільний час.' : 'Оберіть дату й вільний час.'),
  st.name.trim().length < 2 ? 'Вкажіть ім’я (мінімум 2 літери).' : !okPhone(st.phone) && 'Вкажіть телефон: від 10 до 12 цифр.',
][step];

// якщо блок став нижчим і «поїхав» угору — повертаємо його в кадр
const keepInView = () => {
  if (bk.getBoundingClientRect().top >= hdr.offsetHeight) return;
  if (lenis) { lenis.resize(); lenis.scrollTo(bk, { offset: -hdr.offsetHeight - 8, immediate: true }); }
  else bk.scrollIntoView();
};

const act = a => {
  if (a === 'back') { step = Math.max(0, step - 1); hint = ''; draw(true); }
  else if (a === 'next') {
    const p = problem();
    if (p) { hint = p; draw(); return; }
    hint = '';
    if (step < 3) { step++; draw(true); }
    else if (blocked(st.date, st.time)) { step = 2; st.time = ''; hint = 'Цей час уже недоступний. Оберіть інший.'; draw(true); }
    else { save({ ...st, name: st.name.trim(), phone: st.phone.trim() }); view = 'saved'; fresh = true; draw(true); }
  } else if (a === 'new') { st = blank(); step = 0; view = 'flow'; hint = ''; draw(true); }
  else if (a === 'cancel') { save(null); st = blank(); step = 0; view = 'flow'; hint = 'Запис скасовано. Можна створити новий.'; draw(true); }
  keepInView();
};

bk.addEventListener('click', e => {
  const o = e.target.closest('[data-k]'), a = e.target.closest('[data-a]');
  if (o && !o.disabled) {
    const { k, v } = o.dataset;
    st[k] = v; if (k === 'date') st.time = ''; hint = '';
    // нова послуга може бути довшою: скидаємо годину, яка більше не підходить
    if (k === 'service' && st.date && st.time && blocked(st.date, st.time)) st.time = '';
    draw();
    const again = $(`[data-k="${k}"][data-v="${v}"]`, bk);
    if (again) again.focus({ preventScroll: true });
  } else if (a) act(a.dataset.a);
});
bk.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); act('next'); } });
bk.addEventListener('input', e => {
  if (e.target.id === 'f-name') st.name = e.target.value;
  if (e.target.id === 'f-phone') st.phone = e.target.value;
});

// Усі кнопки [data-book] приходять сюди з єдиного делегованого обробника
document.addEventListener('booking:open', e => {
  const d = e.detail || {};
  if (d.service || d.master) {
    st = { ...blank(), service: d.service || '', master: d.master || '' };
    step = d.service ? (d.master ? 2 : 1) : 0;
    view = 'flow'; hint = ''; draw(true);
  } else if (load()) { view = 'saved'; draw(true); }
});
draw();

/* ---------- Reveal: усе видиме за замовчуванням, анімація лише поверх ---------- */
if ('IntersectionObserver' in W && !reduce) {
  const io = new IntersectionObserver(list => {
    let n = 0;
    list.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.style.animationDelay = Math.min(n++, 3) * 70 + 'ms';
      e.target.classList.add('is-in');
    });
  });
  $$('[data-rv], .card, .master, .rv, .ba, .bk, .work, .master__ph').forEach(el => io.observe(el));
}

/* ---------- ScrollTrigger: перерахунок після фото, шрифтів і зміни висоти ---------- */
let rt;
const refresh = () => { clearTimeout(rt); rt = setTimeout(() => { if (lenis) lenis.resize(); if (ST) ST.refresh(); }, 200); };
addEventListener('load', () => { rvEl.scrollLeft = 0; $('.tabs').scrollLeft = 0; refresh(); });
if (document.fonts) document.fonts.ready.then(refresh);
if ('ResizeObserver' in W) new ResizeObserver(refresh).observe($('#main'));

/* ---------- Плавна поява фото ---------- */
$$('main img').forEach(img => {
  if (img.complete) return;
  img.classList.add('is-loading');
  const done = () => { img.classList.remove('is-loading'); refresh(); };
  img.addEventListener('load', done, { once: true });
  img.addEventListener('error', done, { once: true });
});

/* ---------- Parallax фонових слів ---------- */
if (G && ST && !reduce) {
  $$('.sec[data-ghost]').forEach(s => G.fromTo(s, { '--gy': '-50px' }, { '--gy': '60px', ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true } }));
}
});
