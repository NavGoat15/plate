const $ = id => document.getElementById(id);
const KEY = 'plate.v2';
const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
const ICONS_FOOD = Object.fromEntries([['🥚', 'Egg'], ['🍞', 'Bread, white'], ['🫓', 'Pita'], ['🍗', 'Chicken breast, cooked'], ['🍚', 'Rice, cooked'], ['🍝', 'Pasta, cooked'],
  ['🥗', 'Israeli salad with oil'], ['🧀', 'Cottage cheese 2%'], ['🍌', 'Banana'], ['🍎', 'Apple'], ['☕', 'Coffee, black'], ['🍫', 'Milk chocolate'], ['🍳', 'Omelette'], ['🥑', 'Avocado'], ['🍅', 'Tomato'], ['🥒', 'Cucumber'], ['🍊', 'Orange'], ['🍉', 'Watermelon'], ['🍓', 'Strawberries'],
  ['🥛', 'Milk 3%'], ['🥣', 'Oats, dry'], ['🐟', 'Tuna in water'], ['🍣', 'Sushi roll, 8 pieces'], ['🍕', 'Pizza, one slice'], ['🌯', 'Shawarma in pita'], ['🧆', 'Falafel'], ['🍺', 'Beer'], ['🍷', 'Red wine']]
  .map(([icon, name]) => [name, icon]));
const ICONS = { Breakfast: '🌅', Lunch: '☀️', Dinner: '🌙', Snacks: '🍿' };
const t = (s, ...v) => (data.lang === 'he' && HE[s] || s).replace(/\{(\d)\}/g, (_, i) => v[i]);
const locale = () => data.lang === 'he' ? 'he-IL' : 'en-GB';
const MACROS = [['p', 'gp', 'Protein'], ['c', 'gc', 'Carbs'], ['f', 'gf', 'Fat']];

// A food is {n, k, p, c, f (per 100 g), u: [[unit, grams]], est?}
const food = ([n, k, p, c, f, u]) => ({ n, k, p, c, f, u });
const BASE = USDA.map(food);
// Dishes USDA doesn't have: one portion, estimated.
const DISHES = `Shakshuka (2 eggs)|300|15|12|21
Shawarma in pita|600|35|55|27
Falafel in pita|550|17|65|25
Sabich|600|18|60|32
Schnitzel, one piece|300|22|18|15
Jachnun|500|9|60|25
Bourekas|260|5|24|16
Israeli salad with oil|150|2|10|12
Challah, slice|110|3|19|2
White cheese 5%, 100 g|100|10|4|5
Protein yogurt, cup|130|20|9|1
Ptitim, cooked cup|220|6|40|4
Bamba, small bag|135|4|11|8
Bisli, small bag|230|4|27|11
Sushi roll, 8 pieces|300|10|55|4
Pizza, one slice|285|12|36|10
Shnitzel in pita|650|33|65|27
Kebab skewer|220|15|3|17
Chicken skewer|200|22|2|11
Couscous with vegetable soup|380|10|65|9
Chicken soup, bowl|120|9|8|5
Matbucha, 2 spoons|60|1|4|4
Eggplant salad, 2 spoons|110|1|4|10
Coleslaw, 2 spoons|80|1|5|6
Tahini sauce, 2 spoons|90|3|3|8
Toasted cheese sandwich|400|17|40|19
Tuna sandwich|380|22|40|14
Cheese sandwich|320|13|36|13
Rugelach|120|2|13|7
Malawach|450|8|48|25
Ziva|420|13|36|25
Burekitas, 4 small|280|6|24|18
Krembo|120|1|18|5
Milky pudding|190|5|24|8
Iced coffee|240|5|40|7
Cappuccino|80|5|7|4
Energy drink, can|110|0|27|0
Instant noodles, cup|320|7|45|13
Frozen pizza, half|550|23|65|22
Corn schnitzel|230|6|25|12`.split('\n').map(line => {
  const [n, ...v] = line.split('|'), [k, p, c, f] = v.map(Number);
  return { n, k, p, c, f, u: [['portion', 100]], est: 1 };
});

const ymd = d => d.toLocaleDateString('en-CA');
const shift = (day, by) => { const d = new Date(day + 'T12:00'); d.setDate(d.getDate() + by); return ymd(d); };
const nice = (day, opts) => new Date(day + 'T12:00').toLocaleDateString(locale(), opts);
const total = (list, key) => Math.round(list.reduce((s, i) => s + i[key], 0));
const scale = (f, grams) => ({
  k: Math.round(f.k * grams / 100),
  p: Math.round(f.p * grams) / 100, c: Math.round(f.c * grams) / 100, f: Math.round(f.f * grams) / 100,
});

const blank = () => ({ goal: 2000, gp: 100, gc: 250, gf: 65, days: {}, water: {}, weights: {}, wGoal: 0, foods: [], quick: [], me: {}, lang: 'en' });

// Saved text or a backup file -> data, or throws. Every number and name is checked.
function parse(text) {
  const s = JSON.parse(text), d = blank();
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  if (!obj(s) || !obj(s.days) || !Array.isArray(s.foods)) throw new Error('not a Plate backup');
  const num = v => Math.min(1e5, Math.max(0, Number(v) || 0));
  const name = v => String(v ?? '').slice(0, 200);
  const units = u => (Array.isArray(u) ? u : []).map(x => [name(x?.[0]), num(x?.[1])]).filter(x => x[0] && x[1]);
  const nutrients = x => ({ n: name(x?.n), k: num(x?.k), p: num(x?.p), c: num(x?.c), f: num(x?.f) });
  const isDay = k => /^\d{4}-\d\d-\d\d$/.test(k);
  for (const key of ['goal', 'gp', 'gc', 'gf', 'wGoal']) d[key] = num(s[key]) || d[key];
  for (const [day, list] of Object.entries(s.days)) if (isDay(day) && Array.isArray(list))
    d.days[day] = list.map(x => ({
      ...nutrients(x), meal: MEALS.includes(x?.meal) ? x.meal : 'Snacks',
      amount: num(x?.amount), unit: name(x?.unit), food: { ...nutrients(x?.food), u: units(x?.food?.u), est: x?.food?.est ? 1 : 0 },
    }));
  for (const key of ['water', 'weights'])
    for (const [day, v] of Object.entries(obj(s[key]) ? s[key] : {})) if (isDay(day) && num(v)) d[key][day] = num(v);
  const saved = list => (Array.isArray(list) ? list : []).map(x => ({ ...nutrients(x), u: units(x?.u), est: x?.est ? 1 : 0 }));
  d.foods = saved(s.foods);
  d.quick = saved(s.quick);
  for (const key of ['sex', 'age', 'height', 'act', 'pace']) if (s.me?.[key] != null) d.me[key] = name(s.me[key]);
  if (s.lang === 'he') d.lang = 'he';
  return d;
}

let data = blank();
const raw = localStorage.getItem(KEY);
if (raw) try { data = parse(raw); }
catch { localStorage.setItem(KEY + '.broken', raw); } // keep it, never silently lose history

let view = ymd(new Date()), lastToday = view, editing = -1, picked, pinning = false, removing = false;

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); }
  catch { alert(t('Could not save: phone storage is full or blocked.')); }
  draw();
  syncPush();
}

function el(tag, text = '', onclick, label) {
  const e = document.createElement(tag);
  e.textContent = text;
  if (onclick) e.onclick = onclick;
  if (label) e.setAttribute('aria-label', label);
  return e;
}

function row(left, right, onclick) {
  const li = el('li'), b = el('button', '', onclick);
  b.type = 'button'; b.className = 'pick';
  b.append(el('span', left), el('small', right));
  li.append(b);
  return li;
}

// ---- add food: either pins it to Quick add or asks how much ----
function openAdd(pin) {
  pinning = pin;
  $('find').value = ''; $('scanMsg').textContent = ''; $('more').open = false;
  $('addTitle').textContent = t(pin ? 'Add to Quick add' : 'Add food');
  drawFound();
  $('add').showModal();
}

function choose(f, last) {
  $('add').close();
  if (!pinning) return openSheet(f, last);
  if (!data.quick.some(x => x.n === f.n)) data.quick.push(f);
  save();
}

// Camera scanner. The library is only loaded the first time it is used.
let reader;
function stopScan() {
  reader?.reset();
  reader = null;
  $('cam').hidden = true;
}

async function startScan() {
  if (reader) return stopScan();
  $('scanMsg').textContent = t('Point the camera at the barcode');
  try {
    if (!window.ZXing) await new Promise((done, fail) => document.head.append(Object.assign(el('script'), { src: 'zxing.js', onload: done, onerror: fail })));
    reader = new ZXing.BrowserMultiFormatReader();
    $('cam').hidden = false;
    await reader.decodeFromConstraints({ video: { facingMode: 'environment' } }, $('cam'), result => {
      const code = result?.getText();
      if (!reader || !/^\d{8,14}$/.test(code || '')) return;
      stopScan();
      $('code').value = code;
      $('scan').requestSubmit();
    });
    if (!$('add').open) stopScan(); // closed while the camera was starting
  } catch {
    stopScan();
    $('scanMsg').textContent = t('No camera access. Type the barcode number below.');
  }
}

// The last time this food was logged, so its amount is filled in again.
function lastOf(name) {
  for (const day of Object.keys(data.days).sort().reverse()) {
    const hit = data.days[day].findLast(i => i.food.n === name);
    if (hit) return hit;
  }
}

function drawTiles() {
  if (!data.quick.length) removing = false;
  $('editQuick').hidden = !data.quick.length;
  $('editQuick').textContent = t(removing ? 'Done' : 'Edit');
  const tiles = data.quick.map((f, i) => {
    const b = el('button', '', () => {
      if (!removing) { pinning = false; return openSheet(f, lastOf(f.n)); }
      data.quick.splice(i, 1);
      save();
    });
    b.type = 'button';
    b.append(el('span', removing ? '❌' : ICONS_FOOD[f.n] || '🍽️'), el('small', t(f.n)));
    return b;
  });
  const plus = el('button', '+', () => openAdd(true), t('Add to Quick add'));
  plus.type = 'button'; plus.className = 'plus';
  $('tiles').replaceChildren(...tiles, plus);
}

// The 7 days up to today, or up to an older day picked from History.
function drawDays() {
  const today = ymd(new Date()), end = week(today).includes(view) ? today : view;
  $('days').replaceChildren(...week(end).map(day => {
    const b = el('button', '', () => { view = day; draw(); }, nice(day, { weekday: 'long', day: 'numeric', month: 'long' }));
    b.type = 'button';
    b.className = (day === view ? 'on ' : '') + (data.days[day]?.length ? 'logged' : '');
    b.append(el('small', nice(day, { weekday: data.lang === 'he' ? 'narrow' : 'short' })), el('b', String(Number(day.slice(8)))));
    return b;
  }));
}

// ---- search ----
// Lower case, without geresh and quote marks, so צ'יפס, צ׳יפס and ציפס all match.
const plain = s => s.toLowerCase().replace(/['"`\u05f3\u05f4\u2019]/g, '');
function search(q) {
  const words = plain(q).split(/\s+/).filter(Boolean);
  const hit = f => { const n = plain(`${f.n} ${HE[f.n] || ''} ${HE_WORDS[f.n] || ''}`); return words.every(w => n.includes(w) || n.includes(w.replace(/s$/, ''))); };
  const first = [...data.foods, ...BASE.slice(0, COMMON), ...DISHES].filter(hit);
  const rest = BASE.slice(COMMON).filter(hit).sort((a, b) =>
    b.n.toLowerCase().startsWith(words[0]) - a.n.toLowerCase().startsWith(words[0]) || a.n.length - b.n.length);
  const typed = words.join(' ');
  const rank = f => { const names = [f.n, HE[f.n] || ''].map(plain); return names.includes(typed) ? 0 : names.some(n => n.startsWith(typed)) ? 1 : 2; };
  return [...first.sort((a, b) => rank(a) - rank(b)), ...rest].slice(0, 20);
}

// Empty search: what you logged most recently.
function recent() {
  const seen = new Map();
  for (const day of Object.keys(data.days).sort().reverse())
    for (const i of data.days[day]) if (!seen.has(i.food.n)) seen.set(i.food.n, i);
  return [...seen.values()].slice(0, 5);
}

function drawFound() {
  const q = $('find').value.trim();
  if (!q) {
    $('found').replaceChildren(...recent().map(i => row('🕘 ' + t(i.food.n), `${i.amount} ${t(i.unit)}`, () => choose(i.food, i))));
    return;
  }
  const found = search(q);
  $('found').replaceChildren(...found.map(f => row(t(f.n) + (f.est ? ' ≈' : ''),
    f.est ? `${f.k} ${t('kcal')}` : f.u[0] ? `${scale(f, f.u[0][1]).k} / ${t(f.u[0][0])}` : `${f.k} / 100 ${t('grams')}`, () => choose(f))));
  if (!found.length) $('found').append(el('li', t('Not found. Try fewer words, or add it below.')));
}

// ---- add / edit sheet ----
const gramsPicked = () => {
  const amount = Number($('amount').value) || 0;
  return amount * Number($('unit').value);
};

function preview() {
  const v = scale(picked, gramsPicked());
  $('preview').textContent = t('{0} kcal · protein {1} · carbs {2} · fat {3} g', v.k, Math.round(v.p), Math.round(v.c), Math.round(v.f))
    + (picked.est ? ' ' + t('(estimate)') : '');
}

function openSheet(f, last, index = -1) {
  picked = f; editing = index;
  const units = [...f.u, ...(f.est ? [] : [['g', 1]])];
  $('unit').replaceChildren(...units.map(([name, grams]) => {
    const o = el('option', name === 'g' ? t('grams') : f.est ? t(name) : `${t(name)} (${grams} ${t('grams')})`);
    o.value = grams; o.dataset.name = name;
    return o;
  }));
  const at = last ? units.findIndex(u => u[0] === last.unit) : 0;
  $('unit').selectedIndex = Math.max(0, at);
  $('amount').value = last && at >= 0 ? last.amount : units[0][0] === 'g' ? 100 : 1;
  $('meal').value = index >= 0 ? last.meal : mealNow();
  $('sName').textContent = t(f.n);
  $('remove').hidden = index < 0;
  preview();
  $('sheet').showModal();
}

function commit() {
  const grams = gramsPicked();
  if (!grams) return;
  const item = {
    n: picked.n, ...scale(picked, grams), meal: $('meal').value,
    amount: Number($('amount').value), unit: $('unit').selectedOptions[0].dataset.name, food: picked,
  };
  const list = data.days[view] ||= [];
  if (editing >= 0) list[editing] = item; else list.push(item);
  $('find').value = '';
  save();
  if (editing < 0) celebrate();
}

// ---- coach and reminders ----
const mealNow = (hour = new Date().getHours()) => MEALS[hour >= 4 && hour < 11 ? 0 : hour >= 11 && hour < 16 ? 1 : hour >= 16 && hour < 22 ? 2 : 3];

// name, amount of the food's first unit
const IDEAS = {
  Breakfast: [['Omelette', 2], ['Greek yogurt 0%', 1], ['Oats, dry', .5], ['Cottage cheese 2%', 1], ['Bread, whole wheat', 2], ['Banana', 1], ['Shakshuka (2 eggs)', 1], ['Egg, hard boiled', 2]],
  Lunch: [['Chicken breast, cooked', 1], ['Rice, cooked', 1], ['Tuna in water', 1], ['Israeli salad with oil', 1], ['Salmon, cooked', 1], ['Pasta, cooked', 1], ['Shawarma in pita', 1], ['Lentils, cooked', 1]],
  Dinner: [['Omelette', 2], ['Chicken breast, cooked', 1], ['Israeli salad with oil', 1], ['Cottage cheese 2%', 1], ['Shakshuka (2 eggs)', 1], ['Salmon, cooked', 1], ['Sweet potato, baked', 1], ['Tuna in water', 1]],
  Snacks: [['Apple', 1], ['Cucumber', 1], ['Greek yogurt 0%', 1], ['Strawberries', 1], ['Banana', 1], ['Almonds', 20], ['Dark chocolate 70%', 2], ['Protein yogurt, cup', 1]],
};
const findFood = name => [...BASE.slice(0, COMMON), ...DISHES].find(f => f.n === name);

// Foods that suit the time of day and fit in what is left; most protein per calorie first.
function ideas(left, meal) {
  return IDEAS[meal].map(([name, amount]) => {
    const f = findFood(name), [unit] = f.u[0], v = scale(f, f.u[0][1] * amount);
    return { food: f, amount, unit, ...v }; // v.f is fat, so the food needs its own name
  }).filter(i => i.k <= left).sort((a, b) => b.p / b.k - a.p / a.k);
}

let page = 0;
function drawCoach(left) {
  const meal = mealNow(), all = ideas(left, meal);
  $('coachMsg').textContent = all.length ? t('Good for {0}. You have {1} kcal left.', t(meal), left)
    : t('You are at your limit for today. Water, tea or cucumber are fine.');
  $('more3').hidden = all.length <= 5;
  const start = all.length > 5 ? page * 5 % all.length : 0;
  $('ideas').replaceChildren(...[...all, ...all].slice(start, start + Math.min(5, all.length)).map(i =>
    row(`${ICONS_FOOD[i.food.n] || '🍽️'} ${t(i.food.n)} · ${i.amount} ${t(i.unit)}`, `${i.k} ${t('kcal')}`,
      () => openSheet(i.food, { amount: i.amount, unit: i.unit }))));
}

function reminders(today, hour) {
  const out = [], before = data.days[shift(today, -1)];
  if (!data.weights[today]) out.push(['⚖️', t("Add today's weight"), () => { tab('progress'); $('wIn').focus(); }]);
  if (!data.days[today]?.length && hour >= 11) out.push(['🍽️', t('No food logged yet today'), () => $('addBig').click()]);
  if (before && total(before, 'k') > data.goal) out.push(['🎯', t('Yesterday was {0} kcal over your goal. Fresh start today!', total(before, 'k') - data.goal)]);
  return out;
}

function drawAlerts() {
  $('alerts').replaceChildren(...(view === ymd(new Date()) ? reminders(view, new Date().getHours()) : []).map(([ico, text, act]) => {
    const b = el('button', `${ico} ${text}`, act);
    b.type = 'button';
    return b;
  }));
}

// ---- drawing ----
function streak() {
  let day = ymd(new Date()), n = 0;
  if (!data.days[day]?.length) day = shift(day, -1);
  while (data.days[day]?.length) { n++; day = shift(day, -1); }
  return n;
}

function week(end) { return [6, 5, 4, 3, 2, 1, 0].map(n => shift(end, -n)); }

function drawWeek() {
  const days = week(ymd(new Date())), kcal = days.map(d => total(data.days[d] || [], 'k'));
  const top = Math.max(data.goal, ...kcal), logged = kcal.filter(k => k);
  $('week').replaceChildren(...days.map((day, i) => {
    const name = nice(day, { weekday: 'short' });
    const b = el('button', '', () => go(day), `${name}: ${kcal[i]} ${t('kcal')}`);
    const bar = el('i');
    bar.style.height = kcal[i] / top * 80 + 'px';
    if (kcal[i] > data.goal) bar.style.background = 'var(--over)';
    b.append(bar, el('span', name));
    return b;
  }));
  $('avg').textContent = logged.length ? t('Average {0} kcal on logged days', Math.round(logged.reduce((s, k) => s + k) / logged.length)) : '';
}

function drawWeight() {
  const days = Object.keys(data.weights).sort(), values = days.map(d => data.weights[d]);
  const now = values.at(-1), goal = data.wGoal;
  if (!now) $('wNow').textContent = t('Save your weight to start the chart.');
  else {
    const change = Math.round((now - values[0]) * 10) / 10, togo = Math.round(Math.abs(now - goal) * 10) / 10;
    $('wNow').textContent = [t('Now {0} kg', now), values.length > 1 && t('{0} kg since start', `\u200e${change > 0 ? '+' : ''}${change}`),
      goal && (togo ? t('{0} kg to goal', togo) : t('goal reached 🎉'))].filter(Boolean).join(' · ');
  }
  const shown = values.slice(-60), all = goal ? [...shown, goal] : shown;
  const min = Math.min(...all) - 1, max = Math.max(...all) + 1;
  const x = i => shown.length > 1 ? 8 + i * 284 / (shown.length - 1) : 150;
  const y = v => 104 - (v - min) / (max - min) * 98;
  $('wChart').hidden = !shown.length;
  $('wChart').innerHTML = !shown.length ? '' : // numbers only
    (goal ? `<line x1="0" x2="300" y1="${y(goal)}" y2="${y(goal)}" stroke="currentColor" opacity=".4" stroke-dasharray="4"/>` : '')
    + `<polyline fill="none" stroke="#1f8a4c" stroke-width="3" points="${shown.map((v, i) => x(i) + ',' + y(v)).join(' ')}"/>`
    + shown.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="#1f8a4c"/>`).join('');
  $('wGoal').value = goal || '';
  const last7 = week(ymd(new Date())).map(d => total(data.days[d] || [], 'k')).filter(k => k);
  $('stats').replaceChildren(...[
    ['⚖️', now ? `${now}` : '–', 'Weight (kg)'],
    ['🎯', goal ? `${goal}` : '–', 'Goal weight (kg)'],
    ['🔥', String(streak()), 'Day streak'],
    ['🍽️', last7.length ? String(Math.round(last7.reduce((s, k) => s + k) / last7.length)) : '–', 'Daily average'],
  ].map(([ico, value, name]) => {
    const box = el('div');
    box.append(el('i', ico), el('b', value), el('span', t(name)));
    return box;
  }));
}

function draw() {
  document.documentElement.lang = data.lang;
  document.documentElement.dir = data.lang === 'he' ? 'rtl' : 'ltr';
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t ||= e.textContent);
  for (const e of document.querySelectorAll('input[placeholder], [aria-label]')) for (const a of ['placeholder', 'aria-label']) {
    if (!e.hasAttribute(a) || e.closest('#meals, #week, #macros')) continue;
    e.dataset[a[0]] ||= e.getAttribute(a);
    e.setAttribute(a, t(e.dataset[a[0]]));
  }
  for (const b of document.querySelectorAll('[data-lang]')) b.classList.toggle('go', b.dataset.lang === data.lang);
  drawTiles();
  const list = data.days[view] || [], eaten = total(list, 'k'), today = ymd(new Date()), n = streak();
  drawAlerts();
  drawCoach(Math.max(0, data.goal - total(data.days[today] || [], 'k')));
  $('cw').value = data.weights[Object.keys(data.weights).sort().at(-1)] || $('cw').value;
  drawDays();
  $('date').textContent = view === today ? t('Today') : nice(view, { weekday: 'short', day: 'numeric', month: 'short' });
  $('streak').textContent = n > 1 ? t('🔥 {0} days in a row', n) : '';
  $('left').textContent = Math.abs(data.goal - eaten);
  $('label').textContent = t(eaten > data.goal ? 'calories over' : 'calories left');
  $('ring').style.setProperty('--pct', Math.min(100, eaten / data.goal * 100) + '%');
  $('ring').style.setProperty('--c', eaten > data.goal ? 'var(--over)' : 'var(--a)');
  $('eaten').textContent = t('{0} of {1} kcal eaten', eaten, data.goal);
  $('macros').replaceChildren(...MACROS.map(([key, goal, name]) => {
    const box = el('div'), bar = el('progress', '', null, t(name)), now = total(list, key);
    bar.max = data[goal]; bar.value = now;
    box.className = key;
    box.append(el('b', t(name)), bar, el('div', t('{0} / {1} g', now, data[goal])));
    return box;
  }));

  const before = data.days[shift(view, -1)] || [];
  $('meals').replaceChildren(...MEALS.map(meal => {
    const items = list.map((item, i) => [item, i]).filter(([item]) => item.meal === meal);
    const old = before.filter(i => i.meal === meal);
    if (!items.length && !old.length) return '';
    const card = el('div'), ul = el('ul');
    card.className = 'card meal ' + meal;
    card.append(el('h2', `${ICONS[meal]} ${t(meal)}` + (items.length ? ` · ${total(items.map(x => x[0]), 'k')} ${t('kcal')}` : '')), ul);
    for (const [item, i] of items)
      ul.append(row(`${t(item.n)} · ${item.amount} ${t(item.unit)}`, String(item.k), () => openSheet(item.food, item, i)));
    if (!items.length) ul.append(row(t('↻ Same as the day before'), `${total(old, 'k')} ${t('kcal')}`, () => {
      (data.days[view] ||= []).push(...old.map(i => ({ ...i })));
      save();
    }));
    return card;
  }));

  const glasses = data.water[view] || 0;
  $('water').textContent = t('{0} of 8 glasses', glasses);
  $('drops').replaceChildren(...[1, 2, 3, 4, 5, 6, 7, 8].map(n => {
    const b = el('button', '💧', () => { data.water[view] = glasses === n ? n - 1 : n; save(); }, `${t('Water')} ${n}`);
    b.className = n <= glasses ? 'full' : '';
    return b;
  }));
  drawFound();
  drawWeek();
  drawWeight();
  $('history').replaceChildren(...Object.keys(data.days).sort().reverse().map(day =>
    row(nice(day, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }), `${total(data.days[day], 'k')} ${t('kcal')}`, () => go(day))));
  for (const key of ['goal', 'gp', 'gc', 'gf']) $(key).value = data[key];
}

// ---- goals (Mifflin-St Jeor) ----
function plan({ sex, age, height, weight, act, pace }) {
  const rest = 10 * weight + 6.25 * height - 5 * age + (sex === 'm' ? 5 : -161);
  const goal = Math.round(Math.max(sex === 'm' ? 1500 : 1200, rest * act + Number(pace)) / 10) * 10;
  const gp = Math.round(Math.min(weight * 1.6, goal * .35 / 4)), gf = Math.round(goal * .28 / 9);
  return { goal, gp, gf, gc: Math.round((goal - gp * 4 - gf * 9) / 4) };
}

// A little party when you log something.
function celebrate() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $('ring').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], 400);
  for (let i = 0; i < 14; i++) {
    const bit = el('i', ['🎉', '✨', '🥳', '⭐'][i % 4]);
    bit.className = 'bit';
    document.body.append(bit);
    bit.animate([{ transform: 'translate(0,0)', opacity: 1 },
      { transform: `translate(${(Math.random() - .5) * 320}px, ${-80 - Math.random() * 260}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }],
      { duration: 900, easing: 'ease-out' }).onfinish = () => bit.remove();
  }
}

// ---- events ----
function tab(name) {
  draw(); // the time of day may have changed
  for (const main of document.querySelectorAll('main')) main.hidden = main.id !== name;
  for (const b of document.querySelectorAll('nav button'))
    b.dataset.tab === name ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  scrollTo(0, 0);
}
function go(day) { view = day; draw(); tab('today'); }

for (const b of document.querySelectorAll('nav button')) b.onclick = () => tab(b.dataset.tab);
$('addBig').onclick = () => { openAdd(false); $('find').focus(); };
$('more3').onclick = () => { page++; draw(); };
$('close').onclick = () => $('add').close();
$('scanBtn').onclick = startScan;
$('add').onclose = stopScan; // never leave the camera on
$('editQuick').onclick = () => { removing = !removing; draw(); };
$('find').oninput = drawFound;
$('meal').replaceChildren(...MEALS.map(m => Object.assign(el('option', m), { value: m })));
for (const o of $('meal').options) o.dataset.t = o.value;
for (const b of document.querySelectorAll('[data-lang]')) b.onclick = () => { data.lang = b.dataset.lang; $('scanMsg').textContent = $('calcMsg').textContent = ''; save(); drawPush(); };
$('amount').oninput = $('unit').onchange = preview;
$('pick').onsubmit = commit;
$('cancel').onclick = () => $('sheet').close();
$('remove').onclick = () => {
  data.days[view].splice(editing, 1);
  if (!data.days[view].length) delete data.days[view];
  $('sheet').close();
  save();
};

$('own').onsubmit = e => {
  e.preventDefault();
  const v = id => Math.max(0, Number($(id).value) || 0);
  const f = { n: $('oName').value.trim(), k: v('oK'), p: v('oP'), c: v('oC'), f: v('oF'), u: [['portion', 100]], est: 1 };
  if (!f.n) return;
  data.foods = [f, ...data.foods.filter(x => x.n !== f.n)];
  e.target.reset(); $('more').open = false;
  save();
  choose(f);
};

$('scan').onsubmit = async e => {
  e.preventDefault();
  const code = $('code').value.trim();
  if (!/^\d{8,14}$/.test(code)) return;
  $('scanMsg').textContent = t('Looking it up…');
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,nutriments,serving_quantity`);
    const p = (await r.json()).product, v = p?.nutriments, k = v?.['energy-kcal_100g'];
    if (k == null) throw 0;
    const num = x => Math.max(0, Number(x) || 0), serving = num(p.serving_quantity);
    const f = {
      n: [p.product_name, p.brands].filter(Boolean).join(', ').slice(0, 100) || 'Product ' + code,
      k: num(k), p: num(v.proteins_100g), c: num(v.carbohydrates_100g), f: num(v.fat_100g),
      u: serving ? [['serving', serving]] : [],
    };
    data.foods = [f, ...data.foods.filter(x => x.n !== f.n)];
    e.target.reset(); $('scanMsg').textContent = '';
    save();
    choose(f);
  } catch { $('scanMsg').textContent = t('Not found, or no internet. Add it as your own food.'); }
};

const water = by => { data.water[view] = Math.max(0, (data.water[view] || 0) + by); save(); };
$('wPlus').onclick = () => water(1);
$('wMinus').onclick = () => water(-1);

$('weigh').onsubmit = e => {
  e.preventDefault();
  data.weights[ymd(new Date())] = Number($('wIn').value);
  e.target.reset();
  save();
};
$('wGoal').onchange = e => {
  const v = Number(e.target.value);
  if (!e.target.value || (v >= 30 && v <= 300)) data.wGoal = v;
  save();
};
for (const key of ['goal', 'gp', 'gc', 'gf']) $(key).onchange = e => {
  const v = Math.round(Number(e.target.value)), t = e.target;
  if (v >= Number(t.min) && v <= Number(t.max)) data[key] = v;
  save();
};
$('calc').onsubmit = e => {
  e.preventDefault();
  const me = { sex: $('sex').value, age: $('age').value, height: $('height').value, act: $('act').value, pace: $('pace').value };
  const weight = Number($('cw').value);
  Object.assign(data, plan({ ...me, weight }), { me });
  data.weights[ymd(new Date())] = weight;
  save();
  $('calcMsg').textContent = t('Done: {0} kcal a day. A guide, not medical advice.', data.goal);
};

$('export').onclick = async () => {
  const file = new File([JSON.stringify(data)], `plate-backup-${ymd(new Date())}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(() => {});
  const a = Object.assign(el('a'), { href: URL.createObjectURL(file), download: file.name });
  a.click();
};
$('import').onchange = async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const next = parse(await file.text());
    if (!confirm(t('Replace everything on this phone with the backup?'))) return;
    data = next; save();
  } catch { alert(t('That file is not a Plate backup.')); }
};

// App left open over midnight: move to the new day.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopScan();
  const now = ymd(new Date());
  if (!document.hidden && now === lastToday) draw(); // time of day may have changed
  if (!document.hidden && now !== lastToday) { if (view === lastToday) view = now; lastToday = now; draw(); }
});

for (const [key, value] of Object.entries(data.me)) $(key).value = value;
draw();
tab('today');
navigator.storage?.persist?.();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');

// Open /#selftest to check the logic. Does not touch saved data.
if (location.hash === '#selftest') {
  const egg = search('egg')[0];
  const man = plan({ sex: 'm', age: 25, height: 180, weight: 80, act: 1.375, pace: -500 });
  const back = parse(JSON.stringify({ days: { '2026-01-02': [{ n: 'x', k: '5', meal: 'nope' }], bad: [] }, foods: [] }));
  let rejected = false;
  try { parse('[]'); } catch { rejected = true; }
  const ok = egg.n === 'Egg' && scale(egg, 100).k === egg.k && egg.u[0][1] === 50
    && search('chicken breast')[0].n.startsWith('Chicken breast')
    && man.goal === 1980 && man.gp * 4 + man.gc * 4 + man.gf * 9 - man.goal < 5
    && back.days['2026-01-02'][0].k === 5 && back.days['2026-01-02'][0].meal === 'Snacks' && !back.days.bad && rejected
    && search('ביצה')[0].n === 'Egg' && search('מקושקשת')[0].n === 'Scrambled eggs' && search("צ'יפס").some(f => f.n === 'French fries')
    && [...BASE.slice(0, COMMON), ...DISHES].every(f => HE[f.n] && f.u.every(([u]) => HE[u]))
    && parse(JSON.stringify({ days: {}, foods: [], quick: [{ n: 'Egg', k: 143 }] })).quick[0].n === 'Egg'
    && Object.keys(ICONS_FOOD).every(n => [...BASE.slice(0, COMMON), ...DISHES].some(f => f.n === n))
    && mealNow(8) === 'Breakfast' && mealNow(2) === 'Snacks'
    && Object.entries(IDEAS).every(([m, l]) => l.every(([n]) => findFood(n)?.u[0]) && ideas(1e4, m).length === l.length)
    && ideas(0, 'Lunch').length === 0 && ideas(200, 'Snacks').every(i => i.k <= 200)
    && week('2026-03-02')[0] === '2026-02-24';
  document.title = ok ? 'SELFTEST OK' : `SELFTEST FAIL ${egg.n} ${man.goal}`;
}
