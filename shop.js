// Weekly shopping list and menu (תפריט). Uses app.js: $, el, t, data, findFood, scale, wheel.

// Ingredient: [pack name, grams of the food (as eaten) one pack gives, price in shekels, aisle, Hebrew pack name]
// Prices are rough typical Israeli supermarket prices, not live ones.
const PACKS = {
  'Egg': ['12 eggs', 600, 14, 'Dairy and eggs', '12 ביצים'],
  'Cottage cheese 2%': ['tub 250 g', 250, 6, 'Dairy and eggs', 'גביע 250 גרם'],
  'Greek yogurt 0%': ['cup 200 g', 200, 6, 'Dairy and eggs', 'גביע 200 גרם'],
  'Milk 3%': ['1 liter', 1000, 7, 'Dairy and eggs', 'ליטר'],
  'Cheddar': ['slices 200 g', 200, 14, 'Dairy and eggs', 'פרוסות 200 גרם'],
  'Chicken breast, cooked': ['raw 1 kg', 750, 38, 'Meat and fish', '1 ק״ג נא'],
  'Schnitzel, one piece': ['frozen 700 g', 700, 30, 'Meat and fish', 'קפוא 700 גרם'],
  'Ground beef, lean': ['raw 500 g', 375, 30, 'Meat and fish', '500 גרם נא'],
  'Salmon, cooked': ['raw 500 g', 400, 55, 'Meat and fish', '500 גרם נא'],
  'Tuna in water': ['4 cans', 450, 25, 'Meat and fish', '4 קופסאות'],
  'Tofu': ['block 300 g', 300, 14, 'Meat and fish', 'חבילה 300 גרם'],
  'Tomato': ['½ kg', 500, 5, 'Fruit and vegetables', 'חצי ק״ג'],
  'Cucumber': ['½ kg', 500, 4, 'Fruit and vegetables', 'חצי ק״ג'],
  'Onion': ['½ kg', 500, 3, 'Fruit and vegetables', 'חצי ק״ג'],
  'Red pepper': ['½ kg', 500, 7, 'Fruit and vegetables', 'חצי ק״ג'],
  'Carrot': ['½ kg', 500, 4, 'Fruit and vegetables', 'חצי ק״ג'],
  'Lettuce': ['1 head', 300, 8, 'Fruit and vegetables', 'ראש'],
  'Broccoli, cooked': ['frozen 800 g', 800, 18, 'Fruit and vegetables', 'קפוא 800 גרם'],
  'Potato, baked': ['½ kg', 500, 4, 'Fruit and vegetables', 'חצי ק״ג'],
  'Sweet potato, baked': ['½ kg', 425, 5, 'Fruit and vegetables', 'חצי ק״ג'],
  'Banana': ['½ kg', 350, 5, 'Fruit and vegetables', 'חצי ק״ג'],
  'Apple': ['½ kg', 450, 7, 'Fruit and vegetables', 'חצי ק״ג'],
  'Strawberries': ['box 500 g', 500, 18, 'Fruit and vegetables', 'סלסלה 500 גרם'],
  'Watermelon': ['half melon', 2000, 18, 'Fruit and vegetables', 'חצי אבטיח'],
  'Bread, whole wheat': ['loaf', 750, 13, 'Pantry', 'כיכר'],
  'Pita': ['10 pitas', 600, 12, 'Pantry', '10 פיתות'],
  'Oats, dry': ['bag 500 g', 500, 9, 'Pantry', 'שקית 500 גרם'],
  'Granola': ['box 500 g', 500, 22, 'Pantry', 'קופסה 500 גרם'],
  'Rice, cooked': ['dry 1 kg', 3000, 10, 'Pantry', '1 ק״ג יבש'],
  'Pasta, cooked': ['dry 500 g', 1200, 7, 'Pantry', '500 גרם יבש'],
  'Quinoa': ['dry 500 g', 1500, 18, 'Pantry', '500 גרם יבש'],
  'Lentils, cooked': ['dry 500 g', 1250, 10, 'Pantry', '500 גרם יבש'],
  'Chickpeas, cooked': ['can 400 g', 250, 6, 'Pantry', 'קופסה 400 גרם'],
  'Peanut butter': ['jar 350 g', 350, 16, 'Pantry', 'צנצנת 350 גרם'],
  'Hummus': ['tub 400 g', 400, 12, 'Pantry', 'קופסה 400 גרם'],
  'Tahini (raw)': ['jar 500 g', 500, 18, 'Pantry', 'צנצנת 500 גרם'],
  'Olive oil': ['bottle 750 ml', 690, 40, 'Pantry', 'בקבוק 750 מ״ל'],
  'Almonds': ['bag 200 g', 200, 18, 'Pantry', 'שקית 200 גרם'],
  'Dark chocolate 70%': ['bar 100 g', 100, 9, 'Pantry', 'טבלה 100 גרם'],
  'Coffee, black': ['coffee jar (about 100 cups)', 24000, 30, 'Drinks', 'צנצנת קפה (כ-100 כוסות)'],
  'Orange juice': ['1 liter', 1000, 12, 'Drinks', 'ליטר'],
  'Cola': ['bottle 1.5 l', 1500, 8, 'Drinks', 'בקבוק 1.5 ליטר'],
};

// Meal: photo | name | Hebrew | B/L/D/S | effort 0-2 | food:grams of one normal serving
const RECIPES = `omelette|Omelette with salad and bread|חביתה עם סלט ולחם|BD|1|Egg:100,Bread, whole wheat:60,Tomato:100,Cucumber:100,Olive oil:5
shakshuka|Shakshuka with bread|שקשוקה עם לחם|BD|2|Egg:100,Tomato:250,Onion:60,Red pepper:60,Olive oil:10,Bread, whole wheat:60
oatmeal|Oatmeal with banana|דייסת שיבולת שועל עם בננה|B|1|Oats, dry:50,Milk 3%:200,Banana:100
yogurt|Yogurt with granola and fruit|יוגורט עם גרנולה ופירות|BS|0|Greek yogurt 0%:200,Granola:40,Strawberries:100
toast|Cottage cheese on bread|לחם עם קוטג׳|BD|0|Bread, whole wheat:90,Cottage cheese 2%:150,Cucumber:100
eggs|Boiled eggs and pita|ביצים קשות ופיתה|B|1|Egg:100,Pita:60,Tomato:100,Tahini (raw):15
chicken|Chicken breast with rice|חזה עוף עם אורז|LD|2|Chicken breast, cooked:150,Rice, cooked:180,Cucumber:80,Tomato:80,Olive oil:8
schnitzel|Schnitzel and potatoes|שניצל ותפוחי אדמה|L|1|Schnitzel, one piece:140,Potato, baked:220,Cucumber:100
pasta|Pasta with tomato sauce|פסטה ברוטב עגבניות|LD|1|Pasta, cooked:220,Tomato:200,Onion:40,Olive oil:10,Cheddar:25
salmon|Salmon with sweet potato|סלמון עם בטטה|LD|2|Salmon, cooked:140,Sweet potato, baked:200,Broccoli, cooked:120,Olive oil:5
burger|Burger in pita|המבורגר בפיתה|LD|2|Ground beef, lean:120,Pita:60,Tomato:80,Lettuce:40,Onion:30
mujadara|Mujadara (rice and lentils)|מג׳דרה|LD|2|Lentils, cooked:150,Rice, cooked:150,Onion:80,Olive oil:12
stirfry|Tofu and vegetable stir fry|מוקפץ טופו וירקות|LD|2|Tofu:150,Rice, cooked:150,Red pepper:80,Carrot:60,Broccoli, cooked:100,Olive oil:10
chickensalad|Big chicken salad|סלט עוף גדול|LD|1|Chicken breast, cooked:140,Lettuce:80,Tomato:100,Cucumber:100,Olive oil:12,Pita:60
salad|Israeli salad with eggs and tahini|סלט ישראלי עם ביצים וטחינה|D|1|Cucumber:150,Tomato:150,Egg:100,Tahini (raw):20,Pita:60
tunasalad|Tuna salad with bread|סלט טונה עם לחם|LD|0|Tuna in water:112,Lettuce:60,Cucumber:100,Tomato:100,Olive oil:8,Bread, whole wheat:60
lentilsoup|Lentil soup with bread|מרק עדשים עם לחם|D|2|Lentils, cooked:220,Carrot:80,Onion:60,Olive oil:8,Bread, whole wheat:60
hummus|Hummus plate with pita|צלחת חומוס עם פיתה|LD|0|Hummus:120,Pita:60,Egg:50,Cucumber:100
quinoa|Quinoa salad|סלט קינואה|LD|1|Quinoa:180,Cucumber:100,Tomato:100,Red pepper:60,Olive oil:12,Chickpeas, cooked:60
banana|Banana|בננה|S|0|Banana:120
apple|Apple|תפוח|S|0|Apple:180
strawberries|Strawberries|תותים|S|0|Strawberries:200
watermelon|Watermelon|אבטיח|S|0|Watermelon:300
almonds|Almonds|שקדים|S|0|Almonds:25
chocolate|Dark chocolate|שוקולד מריר|S|0|Dark chocolate 70%:20
carrots|Carrots and hummus|גזר וחומוס|S|0|Carrot:150,Hummus:60
pbtoast|Peanut butter and banana toast|טוסט חמאת בוטנים ובננה|BS|0|Bread, whole wheat:60,Peanut butter:30,Banana:100
chickpea|Chickpea salad with pita|סלט גרגרי חומוס עם פיתה|LD|0|Chickpeas, cooked:180,Cucumber:100,Tomato:100,Tahini (raw):20,Pita:60`.split('\n').map(line => {
  const [id, name, he, meals, effort, list] = line.split('|');
  HE[name] = he;
  // food names contain ", " so entries are split on a comma with no space after it
  return { id, name, meals, effort: +effort, items: list.split(/,(?! )/).map(x => [x.slice(0, x.lastIndexOf(':')), +x.slice(x.lastIndexOf(':') + 1)]) };
});
const recipe = id => RECIPES.find(r => r.id === id);
const MEAT = ['Chicken breast, cooked', 'Schnitzel, one piece', 'Ground beef, lean'];
const FISH = ['Salmon, cooked', 'Tuna in water'];
const DAIRY = ['Cottage cheese 2%', 'Greek yogurt 0%', 'Milk 3%', 'Cheddar'];

// type: pics = pick photos, one = wheel, many = tap any
const ASK = [
  { key: 'b1', type: 'pics', q: 'Which breakfast looks best?', from: ['omelette', 'shakshuka', 'oatmeal', 'yogurt'] },
  { key: 'b2', type: 'pics', q: 'And which of these mornings?', from: ['toast', 'eggs', 'shakshuka', 'yogurt'] },
  { key: 'l1', type: 'pics', q: 'What would you love for lunch?', from: ['chicken', 'schnitzel', 'pasta', 'burger'] },
  { key: 'l2', type: 'pics', q: 'More lunch: what looks good?', from: ['salmon', 'mujadara', 'stirfry', 'chickensalad'] },
  { key: 'd1', type: 'pics', q: 'What do you want for dinner?', from: ['salad', 'tunasalad', 'lentilsoup', 'hummus'] },
  { key: 'd2', type: 'pics', q: 'More dinner ideas', from: ['omelette', 'quinoa', 'pasta', 'toast'] },
  { key: 's1', type: 'pics', q: 'Pick your fruit', from: ['banana', 'apple', 'strawberries', 'watermelon'] },
  { key: 's2', type: 'pics', q: 'Pick your snacks', from: ['yogurt', 'almonds', 'chocolate', 'carrots'] },
  { key: 'best', type: 'pics', q: 'Which looks the very best?', from: ['shakshuka', 'schnitzel', 'salmon', 'burger'] },
  { key: 'budget', type: 'one', q: 'How much for food this week?', from: [150, 200, 250, 300, 350, 400, 500, 600, 800, 1000], label: v => `₪${v}`, start: 7 },
  { key: 'people', type: 'one', q: 'How many people?', from: [1, 2], label: v => v === 1 ? t('Just me') : t('Two of us'), start: 1 },
  { key: 'days', type: 'one', q: 'How many days will you eat at home?', from: [3, 4, 5, 6, 7], label: v => `${v} ${t('days')}`, start: 4 },
  { key: 'diet', type: 'one', q: 'What do you eat?', from: ['all', 'fish', 'veg'], label: v => t({ all: 'Everything', fish: 'No meat, fish is fine', veg: 'Vegetarian' }[v]) },
  { key: 'dairy', type: 'one', q: 'Dairy?', from: ['yes', 'no'], label: v => t(v === 'yes' ? 'Yes' : 'No dairy') },
  { key: 'effort', type: 'one', q: 'How much do you want to cook?', from: [1, 2], label: v => t(v === 1 ? 'Quick meals only' : "I'm happy to cook"), start: 1 },
  { key: 'breakfast', type: 'one', q: 'Do you eat breakfast?', from: ['yes', 'no'], label: v => t(v === 'yes' ? 'Yes' : 'No, I skip it') },
  { key: 'snacks', type: 'one', q: 'Snacks during the day?', from: ['yes', 'no'], label: v => t(v === 'yes' ? 'Yes' : 'No snacks') },
  { key: 'variety', type: 'one', q: 'Should I suggest new meals too?', from: [2, 3], label: v => t(v === 2 ? 'Yes, surprise me' : 'Mostly my picks') },
  { key: 'first', type: 'one', q: 'What matters most this week?', from: ['taste', 'protein', 'cheap'], label: v => t({ taste: 'Food I love', protein: 'Lots of protein', cheap: 'Saving money' }[v]) },
  { key: 'drinks', type: 'many', q: 'Which drinks should we buy?', from: ['Coffee, black', 'Milk 3%', 'Orange juice', 'Cola'] },
];

// ---- the plan ----
const SHARE = { B: .25, L: .35, D: .3, S: .1 };
const nutrition = (items, factor) => items.reduce((sum, [name, grams]) => {
  const v = scale(findFood(name), grams * factor);
  return { k: sum.k + v.k, p: sum.p + v.p };
}, { k: 0, p: 0 });
const price = items => items.reduce((sum, [name, grams]) => sum + grams / PACKS[name][1] * PACKS[name][2], 0);

function allowed(r, a) {
  const has = list => r.items.some(([name]) => list.includes(name));
  return r.effort <= a.effort && !(a.diet !== 'all' && has(MEAT)) && !(a.diet === 'veg' && has(FISH)) && !(a.dairy === 'no' && has(DAIRY));
}

function buildPlan(a, goal) {
  const liked = {};
  for (const q of ASK) if (q.type === 'pics') for (const id of a[q.key] || []) liked[id] = (liked[id] || 0) + (q.key === 'best' ? 2 : 1);
  const meals = ['B', 'L', 'D', 'S'].filter(m => !(m === 'B' && a.breakfast === 'no') && !(m === 'S' && a.snacks === 'no'));
  const share = meals.reduce((s, m) => s + SHARE[m], 0); // skipped meals give their calories to the others
  const eachProtein = r => { const n = nutrition(r.items, 1); return n.p / n.k; };
  const menu = meals.map(meal => {
    const target = goal * SHARE[meal] / share;
    const ranked = RECIPES.filter(r => r.meals.includes(meal) && allowed(r, a)).sort((x, y) =>
      (liked[y.id] || 0) - (liked[x.id] || 0)
      || (a.first === 'protein' ? eachProtein(y) - eachProtein(x) : price(x.items) - price(y.items)));
    // always three options: up to `variety` of your picks, the rest are recommendations
    const mine = ranked.filter(r => liked[r.id]);
    if (a.first === 'cheap') mine.sort((x, y) => price(x.items) - price(y.items));
    const options = mine.slice(0, a.variety === 2 ? 2 : 3);
    const others = ranked.filter(r => !liked[r.id]).sort((x, y) => a.first === 'cheap' ? price(x.items) - price(y.items) : eachProtein(y) - eachProtein(x));
    for (const r of [...others, ...mine]) if (options.length < 3 && !options.includes(r)) options.push(r);
    const portion = r => {
      const factor = Math.min(1.8, Math.max(.5, target / nutrition(r.items, 1).k));
      const items = r.items.map(([name, grams]) => [name, Math.round(grams * factor / 5) * 5 || 5]);
      return { id: r.id, name: r.name, mine: !!liked[r.id], items, ...nutrition(items, 1) };
    };
    return { meal, options: options.map(portion), spare: ranked.filter(r => !options.includes(r)).map(portion) };
  }).filter(m => m.options.length);

  const shopping = () => {
    const need = {};
    const servings = a.days * a.people;
    for (const { options } of menu) options.forEach((option, i) => {
      // the week's servings of this meal are shared out between its options
      const count = Math.floor(servings / options.length) + (i < servings % options.length ? 1 : 0);
      for (const [name, grams] of option.items) need[name] = (need[name] || 0) + grams * count;
    });
    for (const name of a.drinks || []) need[name] = (need[name] || 0) + ({ 'Coffee, black': 240, 'Milk 3%': 100, 'Orange juice': 200, 'Cola': 250 }[name]) * a.days * a.people;
    const list = Object.entries(need).map(([name, grams]) => {
      const [pack, size, cost, aisle, he] = PACKS[name], packs = Math.ceil(grams / size);
      return { name, pack, he, aisle, packs, cost: packs * cost };
    });
    return { list, total: list.reduce((s, i) => s + i.cost, 0) };
  };

  // Over budget: swap dear meals for cheaper ones, keeping three of each. Recommendations go first;
  // your picks only if that isn't enough, and each meal keeps at least one of them.
  let result = shopping(), trimmed = false;
  for (const picksToo of [false, true]) while (result.total > a.budget) {
    // try every swap and weigh the whole basket: packs are bought whole, so a cheaper dish can cost more
    let best = null;
    for (const m of menu) m.options.forEach((old, at) => {
      if (old.mine && !(picksToo && m.options.filter(o => o.mine).length > 1)) return;
      for (const next of m.spare) {
        m.options[at] = next;
        const total = shopping().total;
        if (total < (best ? best.total : result.total)) best = { m, at, next, total };
        m.options[at] = old;
      }
    });
    if (!best) break;
    best.m.options[best.at] = best.next;
    best.m.spare.splice(best.m.spare.indexOf(best.next), 1);
    result = shopping(); trimmed = true;
  }
  return { menu, ...result, trimmed };
}

// ---- screen ----
const SHOP_KEY = 'plate.shop';
let shop = { answers: {}, step: 0, done: false, view: 'list', have: {} };
try {
  const saved = JSON.parse(localStorage.getItem(SHOP_KEY));
  if (saved && typeof saved.answers === 'object') shop = { ...shop, ...saved };
} catch { /* a broken saved quiz just starts again */ }

function shopSave() {
  try { localStorage.setItem(SHOP_KEY, JSON.stringify(shop)); } catch { /* still works, just not remembered */ }
  drawShop();
}

const btn = (cls, text, act) => { const b = el('button', text, act); b.type = 'button'; b.className = cls; return b; };
const div = (cls, ...kids) => { const d = el('div'); d.className = cls; d.append(...kids); return d; };
const photo = id => Object.assign(document.createElement('img'), { src: `img/${id}.jpg`, alt: '', loading: 'lazy' });

function drawQuestion() {
  const q = ASK[shop.step], out = [];
  const bar = Object.assign(el('progress'), { max: ASK.length, value: shop.step + 1 });
  out.push(div('sub', t('Question {0} of {1}', shop.step + 1, ASK.length)), bar, el('h2', t(q.q)));
  if (q.type === 'one') {
    const pick = el('select', '', null, t(q.q));
    const from = q.key === 'budget' && shop.answers.budget && !q.from.includes(shop.answers.budget) ? [...q.from, shop.answers.budget].sort((a, b) => a - b) : q.from;
    pick.append(...from.map(v => el('option', q.label(v))));
    const at = from.indexOf(shop.answers[q.key]);
    pick.selectedIndex = at >= 0 ? at : q.start || 0;
    shop.answers[q.key] = from[pick.selectedIndex];
    pick.onchange = () => { shop.answers[q.key] = from[pick.selectedIndex]; };
    const holder = div('', pick);
    out.push(holder);
    wheel(pick);
  } else {
    const chosen = shop.answers[q.key] ||= [];
    out.push(div('sub', t('Tap all you want. None is fine too.')));
    out.push(div('photos', ...q.from.map(v => {
      const b = btn(chosen.includes(v) ? 'on' : '', '', () => {
        chosen.includes(v) ? chosen.splice(chosen.indexOf(v), 1) : chosen.push(v);
        b.classList.toggle('on'); b.setAttribute('aria-pressed', chosen.includes(v));
      });
      b.setAttribute('aria-pressed', chosen.includes(v));
      if (q.type === 'pics') b.append(photo(v), el('span', t(recipe(v).name)));
      else b.append(el('span', t(v)));
      return b;
    })));
  }
  out.push(div('row',
    btn('grow', t('Back'), () => { if (!shop.step) return tab('coach'); shop.step--; shopSave(); scrollTo(0, 0); }),
    btn('go grow', t(shop.step === ASK.length - 1 ? 'Make my list' : 'Next'), () => {
      if (shop.step === ASK.length - 1) { shop.done = true; shop.have = {}; } else shop.step++;
      shopSave(); scrollTo(0, 0);
    })));
  return out;
}

function budgetBox() {
  const set = v => { shop.answers.budget = Math.min(10000, Math.max(50, Math.round(v) || 50)); shopSave(); };
  const input = Object.assign(el('input'), { type: 'number', inputMode: 'numeric', value: shop.answers.budget });
  input.setAttribute('aria-label', t('Weekly budget in shekels'));
  input.onfocus = () => input.select();
  input.onchange = () => set(+input.value || shop.answers.budget); // left empty: keep the old one
  const less = btn('', '−', () => set(shop.answers.budget - 50)), more = btn('', '+', () => set(shop.answers.budget + 50));
  less.setAttribute('aria-label', t('Less')); more.setAttribute('aria-label', t('More'));
  return div('card', div('sub', t('Weekly budget (₪)')), div('stepper', less, input, more));
}

function drawResult() {
  const plan = buildPlan(shop.answers, data.goal), out = [];
  out.push(div('switch', ...[['list', 'Shopping list'], ['menu', 'Menu']].map(([view, label]) =>
    btn(shop.view === view ? 'on' : '', t(label), () => { shop.view = view; shopSave(); }))));

  out.push(budgetBox());

  if (shop.view === 'list') {
    const over = plan.total > shop.answers.budget;
    out.push(div('total' + (over ? ' over' : ''), el('b', `₪${plan.total}`), el('span', t('estimated total'))));
    if (plan.trimmed) out.push(div('sub', t('I swapped some pricier meals for cheaper ones to get closer to your budget.')));
    if (over) out.push(div('sub', t('Still over budget, even with cheaper meals. Try fewer days or a bigger budget.')));
    for (const aisle of ['Fruit and vegetables', 'Meat and fish', 'Dairy and eggs', 'Pantry', 'Drinks']) {
      const items = plan.list.filter(i => i.aisle === aisle);
      if (!items.length) continue;
      const ul = el('ul');
      for (const i of items) {
        const li = el('li'), label = el('label'), box = Object.assign(el('input'), { type: 'checkbox', checked: !!shop.have[i.name] });
        box.onchange = () => { shop.have[i.name] = box.checked; shopSave(); };
        label.append(box, el('span', `${t(i.name)} · ${i.packs} × ${data.lang === 'he' ? i.he : i.pack}`), el('small', `₪${i.cost}`));
        li.append(label); ul.append(li);
      }
      out.push(div('card', el('h2', t(aisle)), ul));
    }
    out.push(div('sub', t('Prices are my rough estimates, not real store prices. Salt and spices are not listed.')));
  } else {
    out.push(div('sub', t('Sized for your goal of {0} kcal a day. Choose one option for each meal.', data.goal)));
    const names = { B: 'Breakfast', L: 'Lunch', D: 'Dinner', S: 'Snacks' };
    for (const { meal, options } of plan.menu) {
      out.push(el('h2', t(names[meal])));
      options.forEach((o, n) => {
        const ul = el('ul');
        for (const [name, grams] of o.items) ul.append(el('li', `${t(name)} · ${grams} ${t('g')}`));
        const add = btn('wide', t('I ate this'), () => {
          const day = ymd(new Date()), list = data.days[day] ||= [];
          for (const [name, grams] of o.items) {
            const f = findFood(name);
            list.push({ n: f.n, ...scale(f, grams), meal: names[meal], amount: grams, unit: 'g', food: f });
          }
          save(); celebrate();
        });
        out.push(div('card option', photo(o.id), div('tag' + (o.mine ? ' mine' : ''), el('b', t('Option {0}', n + 1)), el('span', t(o.mine ? '❤️ You picked this' : '⭐ Recommended for you'))), el('h2', t(o.name)),
          div('sub', `${o.k} ${t('kcal')} · ${Math.round(o.p)} ${t('g protein')}`), ul, add));
      });
    }
  }
  out.push(div('row',
    btn('grow', t('Change answers'), () => { shop.done = false; shop.step = 0; shopSave(); scrollTo(0, 0); }),
    btn('grow', t('Back'), () => tab('coach'))));
  const credit = el('a', t('Photo credits'));
  credit.href = 'img/credits.txt';
  out.push(div('sub', credit));
  return out;
}

function drawShop() {
  if ($('shop').hidden) return;
  $('shopBody').replaceChildren(...(shop.done ? drawResult() : [div('card', ...drawQuestion())]));
}

$('openShop').onclick = () => { tab('shop'); drawShop(); };

// Open /#selftest to check the plan builder.
if (location.hash === '#selftest') try {
  const answers = { effort: 2, diet: 'veg', dairy: 'yes', days: 7, people: 2, budget: 2000, variety: 3, breakfast: 'yes', snacks: 'yes', first: 'taste', b1: ['shakshuka'], best: ['shakshuka'], drinks: ['Cola'] };
  const plan = buildPlan(answers, 2000), tight = buildPlan({ ...answers, budget: 150 }, 2000);
  const ok = RECIPES.every(r => r.items.every(([n]) => findFood(n) && PACKS[n]))
    && plan.menu.length === 4 && plan.menu.every(m => m.options.length === 3) && plan.menu[0].options[0].id === 'shakshuka'
    && !plan.list.some(i => MEAT.concat(FISH).includes(i.name)) && plan.total > 0
    && tight.total < plan.total && buildPlan({ ...answers, budget: 600 }, 2000).total >= tight.total && tight.menu.every(m => m.options.length === 3)
    && ['all', 'fish', 'veg'].every(diet => ['yes', 'no'].every(dairy => [1, 2].every(effort => buildPlan({ ...answers, diet, dairy, effort }, 2000).menu.every(m => m.options.length === 3))));
  if (!ok) document.title = 'SELFTEST FAIL shop';
} catch (e) {
  document.title = 'SELFTEST FAIL shop: ' + e.message;
}
