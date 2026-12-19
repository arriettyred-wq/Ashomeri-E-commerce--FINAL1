
/* =====================================================
   ASHOMERI - OFFICE & ART SUPPLIES STORE   (script.js)
   -----------------------------------------------------
   1. Store settings and products   8. Cart
   2. Colors and drawing            9. Product detail
   3. Storage and API (server side) 10. Checkout
   4. Business rules and checks    11. Account and orders
   5. Small helpers                12. Admin (store management)
   6. Header and fireflies         13. Bulk quote
   7. Shop panel                   14. Buttons, swipe, keyboard
                                   15. Lamp and pixel cat
   -----------------------------------------------------
   NOTE: this project has no server of its own. The browser's
   localStorage stands in for the database, and every rule a server
   must enforce (prices, stock, passwords, roles) lives in the API
   object in section 3 only, so it can move to a real backend without
   touching the screens. The FIRST account registered becomes the
   store owner (admin); every later account is a customer.
   ===================================================== */

/* ===== 1. STORE SETTINGS AND PRODUCTS ===== */
const STORE = 'Ashomeri';
const CUR = '₱';                 // currency symbol (pesos)
const LOW_STOCK = 10;            // this many or fewer = "Low stock"
const FREE_SHIP = 200000;        // free standard shipping from ₱2,000 (in centavos)
const STATUSES = ['Pending', 'Paid/Processing', 'Shipped', 'Delivered', 'Cancelled'];
const DELIVERY = {               // fee is in centavos
  standard: { label: 'Standard (3-5 days)', fee: 10000 },
  express:  { label: 'Express (1-2 days)',  fee: 25000 },
  pickup:   { label: 'Store pickup',        fee: 0 }
};
const PAYMENT = ['Cash on delivery', 'GCash', 'Credit/debit card'];
// We ship only to these places. Shoppers pick from the lists (no free typing).
// SAMPLE CHOICES: country -> city -> specific place. Edit or add to this list any time.
const PLACES = {
  'Japan': { 'Tokyo': ['Shibuya', 'Shinjuku', 'Akihabara'], 'Osaka': ['Namba', 'Umeda'] },
  'South Korea': { 'Seoul': ['Gangnam', 'Hongdae', 'Myeongdong'], 'Busan': ['Haeundae', 'Seomyeon'] },
  'France': { 'Paris': ['Le Marais', 'Montmartre', 'Latin Quarter'] },
  'Philippines': { 'Manila': ['Intramuros', 'Ermita', 'Malate'], 'Quezon City': ['Diliman', 'Cubao'], 'Makati': ['Poblacion', 'Ayala Avenue'], 'Cebu City': ['IT Park', 'Colon Street'], 'Davao City': ['Matina', 'Lanang'] }
};
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const citiesOf = c => has(PLACES, c) ? PLACES[c] : {};
const spotsOf = (c, t) => { const x = citiesOf(c); return has(x, t) ? x[t] : []; };
const placeLine = s => [s.place, s.city, s.country].filter(Boolean).join(', ');   // "Shibuya, Tokyo, Japan"
const DATA_VERSION = 2;          // raise this number when the starting catalog changes

/* Products: [ name, price in PESOS, stock, description, option label, [options] ]
   Admins can also add, edit and delete products inside the site. */
const C = [
  { name: 'Pens', code: 'PEN', text: 'Ballpoint, gel and rollerball pens', items: [
    ['Ballpoint Pen', 15, 120, 'Smooth-writing ballpoint pen with a comfortable grip.', 'Color', ['Blue', 'Black', 'Red']],
    ['Gel Pen', 25, 80, 'Quick-dry gel ink for crisp, vivid lines.', 'Color', ['Black', 'Blue', 'Red']],
    ['Rollerball Pen', 45, 60, 'Liquid-ink rollerball for effortless writing.', 'Color', ['Black', 'Blue']],
    ['Fountain Pen', 350, 8, 'Classic refillable fountain pen with a fine nib.', 'Ink', ['Blue', 'Black']],
    ['Sign Pen', 35, 150, 'Water-based sign pen with a felt tip for bold signatures.', 'Color', ['Black', 'Blue']],
    ['Correction Pen', 55, 40, 'Metal-tip correction pen for neat, precise fixes.']]},
  { name: 'Markers', code: 'MRK', text: 'Permanent, whiteboard and art markers', items: [
    ['Permanent Marker', 40, 90, 'Waterproof, fade-resistant ink for most surfaces.', 'Color', ['Black', 'Blue', 'Red']],
    ['Whiteboard Marker', 45, 70, 'Low-odor, easy-erase ink for whiteboards.', 'Color', ['Black', 'Blue', 'Red', 'Green']],
    ['Highlighter', 30, 100, 'Chisel-tip highlighter in bright, smear-resistant colors.', 'Color', ['Yellow', 'Pink', 'Green', 'Orange']],
    ['Art Marker', 85, 45, 'Dual-tip alcohol marker for sketching and illustration.', 'Color', ['Black', 'Blue', 'Red']],
    ['Paint Marker', 95, 0, 'Opaque paint marker for rock, wood, glass and canvas.', 'Color', ['White', 'Gold', 'Silver']],
    ['Fabric Marker', 75, 35, 'Permanent fabric marker that stays put after washing.', 'Color', ['Black', 'Blue', 'Red']]]},
  { name: 'Pencils', code: 'PCL', text: 'Wooden, mechanical and colored pencils', items: [
    ['Wooden Pencil', 12, 200, 'Classic wooden pencil with smooth, break-resistant lead.', 'Grade', ['HB', '2B', '4B']],
    ['Mechanical Pencil', 60, 75, 'Mechanical pencil with a cushioned grip and clip.', 'Lead size', ['0.5 mm', '0.7 mm']],
    ['Colored Pencil', 180, 50, 'Set of 24 richly pigmented colored pencils.'],
    ['Graphite Pencil', 95, 6, 'Artist graphite pencil for sketching and shading.', 'Grade', ['2B', '4B', '6B']],
    ['Charcoal Pencil', 70, 40, 'Soft charcoal pencil for bold, expressive drawing.'],
    ['Watercolor Pencil', 220, 25, 'Water-soluble pencils that blend like watercolor paint.']]},
  { name: 'Tools', code: 'TLS', text: 'Scissors, staplers, rulers and cutters', items: [
    ['Scissors', 85, 60, 'Stainless-steel scissors with soft-grip handles.', 'Size', ['Small', 'Large']],
    ['Stapler', 150, 45, 'Sturdy desktop stapler that handles up to 25 sheets.'],
    ['Hole Puncher', 175, 30, 'Two-hole puncher with a paper guide.'],
    ['Paper Cutter', 450, 9, 'A4 guillotine paper cutter with a safety guard.'],
    ['Ruler', 25, 140, 'Clear, shatter-resistant ruler with metric and inch scales.', 'Length', ['15 cm', '30 cm']],
    ['Eraser', 15, 180, 'Soft white eraser that lifts graphite cleanly.']]},
  { name: 'Paper', code: 'PPR', text: 'Bond, construction, graphing and colored paper', items: [
    ['Bond Paper', 280, 100, 'Ream of 500 sheets, 70 gsm, bright white.', 'Size', ['A4', 'Short', 'Long']],
    ['Construction Paper', 90, 80, 'Assorted-color construction paper, pack of 50.'],
    ['Manila Paper', 8, 300, 'Manila paper sheet for projects and posters.'],
    ['Graphing Paper', 60, 70, 'Pad of 50 graphing sheets with a clear grid.'],
    ['Tracing Paper', 120, 35, 'Translucent tracing paper, pack of 25.', 'Size', ['A4', 'A3']],
    ['Colored Paper', 220, 55, 'Ream of 100 sheets in assorted bright colors.', 'Size', ['A4', 'Short']]]},
  { name: 'Art Materials', code: 'ART', text: 'Paints, clay, brushes and pastels', items: [
    ['Watercolor Paint', 280, 40, 'Set of 24 vibrant watercolor pans with a brush.'],
    ['Acrylic Paint', 320, 38, 'Heavy-body acrylic paints, set of 12 tubes.'],
    ['Poster Paint', 150, 60, 'Washable poster paint, set of 12 bottles.'],
    ['Modeling Clay', 110, 70, 'Soft, non-toxic modeling clay in 12 colors.'],
    ['Paintbrush', 65, 85, 'Set of 6 round and flat paintbrushes.', 'Size', ['Small', 'Medium', 'Large']],
    ['Oil Pastels', 190, 5, 'Creamy oil pastels, set of 24 colors.']]}
];

// "Ballpoint Pen" -> "ballpoint-pen"  (used for the image file name)
const slug = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// turn the list above into product records (prices are stored in centavos)
const SEED = C.flatMap((c, ci) => c.items.map(([name, price, stock, desc, optLabel, opts = []], i) => {
  const sku = `${c.code}-${String(i + 1).padStart(3, '0')}`;
  return { id: sku, sku, name, cat: c.name, price: price * 100, stock, desc,
           optLabel: optLabel || '', opts, img: `images/${slug(name)}.jpg`,
           created: 1700000000000 + (ci * 10 + i) * 86400000 };
}));

/* ===== 2. COLORS AND DRAWING ===== */
// sky for each category: top, middle, bottom
const SKY = [['#a9cdf0', '#f6d9d6', '#ffe3b8'], ['#f3b6c8', '#ffd3c2', '#fff0cf'], ['#b9b4e8', '#eec5df', '#ffd9c4'], ['#a8ddd6', '#e2f1dc', '#fff1c9'], ['#8f9fd6', '#c9b6e2', '#f7c6cf'], ['#ffc4a3', '#ffdcb5', '#fdf0d5']];
// header buttons: fill, edge, text shadow
const BTN = [['#f7c3d3', '#dc8fab', '#b25a7c'], ['#bfe5d2', '#8cc4ab', '#4f8e74'], ['#c3dcf2', '#8fb9d8', '#537fa3'], ['#dcc3e0', '#b596bd', '#806289'], ['#f6e39b', '#dcc255', '#9c8422'], ['#ffd0b0', '#eea47a', '#b56b40']];
// pen holder drawing (one tool per category)
const ART = [
  '<path fill="#31479a" d="M37 55h16v130H37z"/><path fill="#d9d9e4" d="M37 55l8-24 8 24z"/><path fill="#e8636f" d="M35 92h20v14H35z"/>',
  '<path fill="#2b2533" d="M79 52l16-12v22H79z"/><path fill="#e8708a" d="M74 60h26v125H74z"/><path fill="#fff" d="M74 82h26v32H74z"/>',
  '<path fill="#f0a830" d="M121 62h16v125h-16z"/><path fill="#f2d3a4" d="M121 62l8-22 8 22z"/><path fill="#2b2533" d="M126 48l3-8 3 8z"/>',
  '<path stroke="#aab2bc" stroke-width="7" d="M160 35l20 90M182 35l-20 90"/><g fill="none" stroke="#1f6b47" stroke-width="6"><ellipse cx="160" cy="132" rx="9" ry="17"/><ellipse cx="182" cy="132" rx="9" ry="17"/></g>',
  '<path fill="#fbf7ee" d="M196 45h34v140h-34z"/><path fill="#6b4c9a" d="M196 45h8v140h-8z"/><path stroke="#8d8798" stroke-width="2" d="M209 62h15M209 76h15M209 90h15"/>',
  '<path fill="#b9793f" d="M250 80h10v105h-10z"/><path fill="#cfd3da" d="M246 64h18v22h-18z"/><path fill="#d6456a" d="M246 64q-3-20 9-40 14 22 9 40z"/>'
];

/* ===== 3. STORAGE AND THE API (server side) =====
   DATA SCHEMAS (document style, saved in localStorage as ash_<name>)
   users       { id, name, salt, hash, role: 'admin' | 'customer', ship: { name, phone, email, address } }
   categories  { id, name, description }
   products    { id, sku, name, cat, price (centavos), stock, desc, optLabel, opts[], img, created }
   carts       { <userId | 'guest'>: [ { pid, variant, qty } ] }
   orders      { id, token, userId, date, status, ship{}, delivery, payment, items[], t{} }
   line items  { pid, sku, title, variant, unit (centavos), qty }  <- copied into order.items at purchase time
   quotes      { id, userId, date, name, company, email, need } */
const DB = {
  get: (k, d) => { try { const v = localStorage.getItem('ash_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: (k, v) => { try { localStorage.setItem('ash_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const lag = () => new Promise(r => setTimeout(r, 180));           // pretend network delay
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clean = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);   // sanitize input

// passwords are salted + hashed (SHA-256) and never stored as plain text
async function hash(pw, salt) {
  const text = salt + pw;
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381; for (const ch of text) h = (h * 33 ^ ch.charCodeAt(0)) >>> 0;   // fallback for old browsers
  return 'f' + h.toString(16);
}

const API = {
  // first run creates an empty store; a newer DATA_VERSION only refreshes the catalog
  async init() {
    const ver = DB.get('seeded', 0);
    if (ver >= DATA_VERSION) return;
    DB.set('categories', C.map(c => ({ id: c.code, name: c.name, description: c.text })));
    DB.set('products', SEED);
    if (!ver) { DB.set('users', []); DB.set('orders', []); DB.set('quotes', []); }
    else {                                                // older data: drop the old built-in admin, keep real accounts
      const users = DB.get('users', []).filter(u => u.id !== 'u-admin');
      if (users.length && !users.some(u => u.role === 'admin')) users[0].role = 'admin';
      DB.set('users', users);
      if (!DB.get('quotes')) DB.set('quotes', []);
    }
    DB.set('seeded', DATA_VERSION);
  },
  _me() { const id = DB.get('session'); return DB.get('users', []).find(u => u.id === id) || null; },
  _pub: u => u && { id: u.id, name: u.name, role: u.role, ship: u.ship || {} },
  _admin() { const u = API._me(); if (!u || u.role !== 'admin') throw new Error('Only the store admin can do that.'); return u; },

  // ----- accounts -----
  async me() { return API._pub(API._me()); },
  async register(f) {
    await lag();
    const bad = firstError(f, { name: ['req', 'uname'], password: ['pw'] });
    if (bad) throw new Error(bad);
    const users = DB.get('users', []), name = clean(f.name, 40);
    if (users.some(u => u.name.toLowerCase() === name.toLowerCase())) throw new Error('That name is already taken. Please choose another or sign in.');
    const salt = uid();
    const u = { id: uid(), name, salt, hash: await hash(f.password, salt), role: users.length ? 'customer' : 'admin', ship: {} };   // first account = store owner
    users.push(u); DB.set('users', users); DB.set('session', u.id);
    return API._pub(u);
  },
  async login(name, pw) {
    await lag();
    const u = DB.get('users', []).find(x => x.name.toLowerCase() === clean(name, 40).toLowerCase());
    if (!u || u.hash !== await hash(pw, u.salt)) throw new Error('Wrong name or password.');
    DB.set('session', u.id);
    return API._pub(u);
  },
  async logout() { DB.set('session', null); },
  async saveShipping(f) {
    await lag();
    const users = DB.get('users', []), u = users.find(x => x.id === DB.get('session'));
    if (!u) throw new Error('Please sign in first.');
    const bad = firstError(f, { name: ['req'], phone: ['phone'], email: ['email'], country: ['country'], city: ['city'], place: ['place'], tin: ['tin'] });
    if (bad) throw new Error(bad);
    u.ship = { name: clean(f.name, 60), phone: clean(f.phone, 20), email: clean(f.email, 80), country: f.country, city: f.city, place: f.place, address: placeLine(f), company: clean(f.company, 80), tin: clean(f.tin, 20) };
    DB.set('users', users);
    return API._pub(u);
  },

  // ----- products -----
  async products() { await lag(); return DB.get('products', []); },
  async saveProduct(f) {
    await lag(); API._admin();
    const bad = firstError(f, { name: ['req'], price: ['money'], stock: ['int0'] });
    if (bad) throw new Error(bad);
    const cat = DB.get('categories', []).find(c => c.name === f.cat);
    if (!cat) throw new Error('Choose a category.');
    const opts = [...new Set(String(f.opts || '').split(',').map(s => clean(s, 30)).filter(Boolean))].slice(0, 10);
    const data = { name: clean(f.name, 80), cat: cat.name, price: Math.round(Number(f.price) * 100), stock: parseInt(f.stock, 10),
                   desc: clean(f.desc, 400), img: clean(f.img, 200) || `images/${slug(f.name)}.jpg`, opts, optLabel: opts.length ? (clean(f.optLabel, 30) || 'Option') : '' };
    const list = DB.get('products', []);
    if (f.id) {
      const p = list.find(x => x.id === f.id);
      if (!p) throw new Error('Product not found.');
      Object.assign(p, data);
    } else {
      const top = Math.max(0, ...list.filter(p => p.sku.startsWith(cat.id + '-')).map(p => parseInt(p.sku.split('-')[1], 10) || 0));
      const sku = `${cat.id}-${String(top + 1).padStart(3, '0')}`;
      list.push({ id: sku, sku, created: Date.now(), ...data });
    }
    DB.set('products', list);
  },
  async deleteProduct(id) {
    await lag(); API._admin();
    DB.set('products', DB.get('products', []).filter(p => p.id !== id));
  },

  // ----- bulk quotes -----
  async submitQuote(q) {
    await lag();
    const bad = firstError(q, { name: ['req'], company: ['req'], email: ['email'], need: ['req'] });
    if (bad) throw new Error(bad);
    const list = DB.get('quotes', []), me = API._me();
    const r = { id: 'QT-' + Math.random().toString(36).slice(2, 7).toUpperCase(), userId: me ? me.id : null, date: new Date().toISOString(),
                name: clean(q.name, 60), company: clean(q.company, 80), email: clean(q.email, 80), need: clean(q.need, 500) };
    list.push(r); DB.set('quotes', list);
    return r;
  },
  async quotes() { await lag(); API._admin(); return DB.get('quotes', []).sort((a, b) => b.date.localeCompare(a.date)); },

  // ----- orders -----
  async placeOrder(req) {
    await lag();
    const me = API._me();
    if (!me) throw new Error('Please sign in to place an order.');
    const old = DB.get('orders', []).find(o => o.token && o.token === req.token);
    if (old) return old;                                              // same checkout sent twice = same order
    const bad = firstError(req.ship, { name: ['req'], phone: ['phone'], email: ['email'], country: ['country'], city: ['city'], place: ['place'], tin: ['tin'] });
    if (bad) throw new Error(bad);
    if (!DELIVERY[req.delivery]) throw new Error('Choose a delivery method.');
    if (!PAYMENT.includes(req.payment)) throw new Error('Choose a payment method.');
    if (!req.lines.length) throw new Error('Your cart is empty.');

    const products = DB.get('products', []), need = {};
    req.lines.forEach(l => { need[l.pid] = (need[l.pid] || 0) + Math.floor(Number(l.qty)); });
    for (const id in need) {                                          // check EVERYTHING before changing anything
      const p = products.find(x => x.id === id);
      if (!p) throw new Error('An item in your cart is no longer sold.');
      if (!(need[id] >= 1)) throw new Error('Invalid quantity.');
      if (need[id] > p.stock) throw new Error(`Only ${p.stock} of "${p.name}" left in stock.`);
    }
    // prices always come from the stored product, never from the browser
    const items = req.lines.map(l => {
      const p = products.find(x => x.id === l.pid), v = p.opts.includes(l.variant) ? l.variant : (p.opts[0] || '');
      return { pid: p.id, sku: p.sku, title: p.name, variant: v ? `${p.optLabel}: ${v}` : '', unit: p.price, qty: Math.floor(Number(l.qty)) };
    });
    for (const id in need) products.find(x => x.id === id).stock -= need[id];   // deduct stock
    DB.set('products', products);

    const orders = DB.get('orders', []);
    let id; do { id = `ASH-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`; } while (orders.some(o => o.id === id));
    const o = { id, token: req.token, userId: me.id, date: new Date().toISOString(),
                status: req.payment === PAYMENT[0] ? 'Pending' : 'Paid/Processing',
                ship: { name: clean(req.ship.name, 60), phone: clean(req.ship.phone, 20), email: clean(req.ship.email, 80), country: req.ship.country, city: req.ship.city, place: req.ship.place, address: placeLine(req.ship),
                        company: clean(req.ship.company, 80), tin: clean(req.ship.tin, 20) },
                delivery: req.delivery, payment: req.payment, items,
                t: totals(items, req.delivery) };
    orders.push(o); DB.set('orders', orders);
    return o;
  },
  async orders(all) {
    await lag();
    const me = API._me(); if (!me) throw new Error('Please sign in to see orders.');
    const list = DB.get('orders', []).filter(o => me.role === 'admin' && all ? true : o.userId === me.id);
    return list.sort((a, b) => b.date.localeCompare(a.date));
  },
  async order(id) {
    const o = (await API.orders(API._me()?.role === 'admin')).find(x => x.id === id);
    if (!o) throw new Error('Order not found.');
    return o;
  },
  _restock(o) {                                                       // give stock back when an order is cancelled
    const products = DB.get('products', []);
    o.items.forEach(i => { const p = products.find(x => x.id === i.pid); if (p) p.stock += i.qty; });
    DB.set('products', products);
  },
  async cancelOrder(id) {
    await lag();
    const me = API._me(), orders = DB.get('orders', []), o = orders.find(x => x.id === id);
    if (!me || !o || (o.userId !== me.id && me.role !== 'admin')) throw new Error('Order not found.');
    if (o.status !== 'Pending') throw new Error('Only pending orders can be cancelled.');
    o.status = 'Cancelled'; API._restock(o); DB.set('orders', orders);
  },
  async setStatus(id, status) {
    await lag(); API._admin();
    if (!STATUSES.includes(status)) throw new Error('Unknown status.');
    const orders = DB.get('orders', []), o = orders.find(x => x.id === id);
    if (!o) throw new Error('Order not found.');
    if (o.status === 'Cancelled') throw new Error('A cancelled order cannot be changed.');
    if (status === 'Cancelled') API._restock(o);
    o.status = status; DB.set('orders', orders);
  }
};

/* ===== 4. BUSINESS RULES AND CHECKS ===== */
const rate = q => q >= 50 ? .85 : q >= 10 ? .92 : 1;                  // bulk discount: 8% on 10+, 15% on 50+
function lineTotal(unit, qty) { const gross = unit * qty, net = Math.round(gross * rate(qty)); return { gross, net, off: gross - net }; }
function totals(lines, delivery) {                                    // lines: [{unit, qty}], money in centavos
  let sub = 0, off = 0;
  lines.forEach(l => { const t = lineTotal(l.unit, l.qty); sub += t.gross; off += t.off; });
  const after = sub - off;
  const ship = !lines.length ? 0 : (delivery === 'standard' && after >= FREE_SHIP ? 0 : DELIVERY[delivery].fee);
  const total = after + ship;
  return { count: lines.reduce((s, l) => s + l.qty, 0), sub, off, ship, total, vat: Math.round(total * 12 / 112) };
}

// each rule returns an error message, or '' when the value is fine
const RULES = {
  req:   v => String(v).trim() ? '' : 'This field is required.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim()) ? '' : 'Enter a valid email, like name@email.com.',
  phone: v => /^(\+63|0)9\d{9}$/.test(String(v).replace(/[\s-]/g, '')) ? '' : 'Enter a mobile number like 0917 123 4567.',
  tin:   v => !String(v).trim() || /^\d{3}[- ]?\d{3}[- ]?\d{3}([- ]?\d{3,5})?$/.test(String(v).trim()) ? '' : 'Enter a valid TIN, like 123-456-789-000.',
  uname: v => String(v).trim().length >= 2 ? '' : 'Enter at least 2 characters.',
  pw:    v => /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(String(v)) ? '' : 'Use at least 8 characters with a letter and a number.',
  country: v => has(PLACES, v) ? '' : 'Please choose a country from the list.',
  city:  (v, f) => has(citiesOf(fv(f, 'country')), v) ? '' : 'Please choose a city from the list.',
  place: (v, f) => spotsOf(fv(f, 'country'), fv(f, 'city')).includes(v) ? '' : 'Please choose a specific place from the list.',
  addr:  v => String(v).trim().length >= 10 ? '' : 'Enter your complete address (at least 10 characters).',
  money: v => String(v).trim() !== '' && isFinite(Number(v)) && Number(v) >= 0 && Number(v) <= 1000000 ? '' : 'Enter a price of 0 or more.',
  int0:  v => /^\d{1,6}$/.test(String(v).trim()) ? '' : 'Enter a whole number of 0 or more.',
  same:  (v, f) => v === f.elements.password.value ? '' : 'Passwords do not match.'
};
const fv = (f, k) => String((f.elements ? f.elements[k].value : f[k]) ?? '');   // read a field from a form or from plain values
const firstError = (vals, spec) => {                                  // used by the "server"
  for (const k in spec) for (const r of spec[k]) { const m = RULES[r](String(vals[k] ?? ''), vals); if (m) return m; }
  return '';
};
function validateForm(form, spec) {                                   // used on screen, shows inline messages
  let first = null;
  for (const k in spec) {
    const el = form.elements[k]; let m = '';
    for (const r of spec[k]) { m = RULES[r](el.value, form); if (m) break; }
    el.setAttribute('aria-invalid', m ? 'true' : 'false');
    const out = document.getElementById('e-' + k); if (out) out.textContent = m;
    if (m && !first) first = el;
  }
  if (first) first.focus();
  return !first;
}

/* ===== 5. SMALL HELPERS ===== */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const peso = c => CUR + (c / 100).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const when = d => new Date(d).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' });
const chip = s => `<span class="chip s-${esc(s.replace('/', '-'))}">${esc(s)}</span>`;
const stockOf = p => p.stock < 1 ? { cls: 'st-out', txt: 'Out of stock' }
  : p.stock <= LOW_STOCK ? { cls: 'st-low', txt: `Low stock · ${p.stock} left` } : { cls: 'st-in', txt: 'In stock' };
const vtext = (p, v) => v ? `${p.optLabel}: ${v}` : '';
const imgTag = (p, alt) => p.img ? `<img src="${esc(p.img)}" alt="${esc(alt)}" onerror="this.remove()">` : '';
function toast(m) {
  const t = $('#toast'); t.textContent = m; t.classList.add('show');
  clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove('show'), 2800);
}
const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M4 4l16 16"/></svg>';
// one labeled input with a place for its error message (password inputs get a show/hide eye button)
const field = (label, name, val = '', o = {}) => `<label for="f-${name}">${label}</label>${o.area
  ? `<textarea id="f-${name}" name="${name}" rows="3" aria-describedby="e-${name}" autocomplete="${o.ac || 'off'}">${esc(val)}</textarea>`
  : o.type === 'password'
  ? `<span class="pw"><input id="f-${name}" name="${name}" type="password" aria-describedby="e-${name}" autocomplete="${o.ac || 'off'}"><button type="button" class="eye" data-act="eye" aria-label="Show password" aria-pressed="false">${EYE}</button></span>`
  : `<input id="f-${name}" name="${name}" type="${o.type || 'text'}" value="${esc(val)}" ${o.attr || ''} aria-describedby="e-${name}" autocomplete="${o.ac || 'off'}">`}<p class="err" id="e-${name}" role="alert"></p>`;
// shipping place: three dropdowns (country > city > specific place), nothing can be typed
const optList = (list, sel, ph) => `<option value="">${ph}</option>` + list.map(v => `<option ${v === sel ? 'selected' : ''}>${esc(v)}</option>`).join('');
function placePicker(s = {}) {
  const sel = (id, label, html, ph) => `<label for="f-${id}">${label}</label><select id="f-${id}" name="${id}" aria-describedby="e-${id}">${html}</select><p class="err" id="e-${id}" role="alert"></p>`;
  return `<fieldset><legend>Ship to (choose from the list)</legend>
    ${sel('country', 'Country', optList(Object.keys(PLACES), s.country, 'Select country'))}
    ${sel('city', 'City', optList(Object.keys(citiesOf(s.country)), s.city, 'Select city'))}
    ${sel('place', 'Specific place', optList(spotsOf(s.country, s.city), s.place, 'Select specific place'))}
    <small>We currently ship only to Japan, South Korea, Paris (France) and the Philippines.</small></fieldset>`;
}
// when the country or city changes, refill the lists below it
function refillPlaces(f, level) {
  const c = f.elements.country.value;
  if (level === 'country') f.elements.city.innerHTML = optList(Object.keys(citiesOf(c)), '', 'Select city');
  f.elements.place.innerHTML = optList(spotsOf(c, f.elements.city.value), '', 'Select specific place');
}
// runs a form action once at a time (blocks double clicks)
async function submitOnce(form, fn) {
  if (form.dataset.busy) return;
  form.dataset.busy = 1;
  const btn = form.querySelector('[type=submit]'), label = btn && btn.textContent;
  if (btn) { btn.disabled = true; btn.textContent = 'Please wait…'; }
  try { await fn(); }
  catch (e) { const box = form.querySelector('.alert'); if (box) box.textContent = e.message; else toast(e.message); }
  finally { delete form.dataset.busy; if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = label; } }
}

/* ===== 6. HEADER AND FIREFLIES ===== */
$('#holder').innerHTML = `<svg viewBox="0 0 220 250" role="group" aria-label="Pen holder">${ART.map((a, i) => `<g class="tool" data-i="${i}" tabindex="0" role="button" aria-label="${C[i].name}"><g transform="translate(${-10 - 12 * i} 0)"><rect x="${30 + i * 42}" y="25" width="30" height="120" fill="transparent"/>${a}</g></g>`).join('')}
<rect x="10" y="132" width="200" height="108" rx="24" fill="#fff4e4"/>
<rect x="10" y="150" width="200" height="10" fill="#f7c3d3"/>
<text x="110" y="205" text-anchor="middle" font-size="30" font-weight="600" fill="#4a3b4f">${STORE}</text></svg>`;
$('nav').innerHTML = C.map((c, i) => `<button class="px" data-i="${i}" style="--f:${BTN[i][0]};--e:${BTN[i][1]};--d:${BTN[i][2]}">${c.name}</button>`).join('');
$('#flies').innerHTML = Array.from({ length: 22 }, () => `<i style="left:${Math.random() * 92 + 4}%;top:${Math.random() * 70 + 22}%;animation-delay:-${Math.random() * 5}s"></i>`).join('');

/* ===== 7. SHOP PANEL ===== */
let n = -1;                          // chosen category (-1 = none yet)
let all = false;                     // true = search every category
let P = [], loaded = false, failed = false;   // products from the "server"
let ME = null;                       // signed-in user
let x0 = null;
const F = { q: '', sort: 'default', avail: 'any', price: 'any' };   // search, sort and filters
const setSky = i => ['--a', '--b', '--c'].forEach((v, j) => $('#stage').style.setProperty(v, SKY[i][j]));
const prod = id => P.find(p => p.id === id);

async function loadProducts() {
  try { P = await API.products(); loaded = true; failed = false; }
  catch (e) { if (!loaded) failed = true; }
}

// raise the chosen tool and update the title
function mark() {
  document.querySelectorAll('.tool').forEach((t, j) => t.classList.toggle('up', j == n));
  document.querySelectorAll('nav button').forEach((b, j) => b.setAttribute('aria-current', j == n));
  $('h1').textContent = n < 0 ? 'Pick a tool' : C[n].name;
  $('.title p').textContent = n < 0 ? 'Office supplies stationery. Tap a tool to start.' : C[n].text;
}

// open one category (dir 1 = slide in from the right, -1 = from the left)
function pick(i, dir = 1) {
  n = (i + C.length) % C.length; all = false; mark(); setSky(n);
  const sel = (a, b) => a === b ? 'selected' : '';
  $('#panel').innerHTML = `<div class="head">
    <button class="grab" data-act="grab" aria-label="Expand or shrink panel"></button>
    <div><span class="ttl"><button class="pill" data-act="prev" aria-label="Previous category">◀</button><h2 id="ptitle">${C[n].name}</h2><button class="pill" data-act="next" aria-label="Next category">▶</button></span>
    <button class="pill" data-act="close">Close</button></div>
    <label class="sr" for="q">Search products</label>
    <input id="q" type="search" placeholder="Search products…" value="${esc(F.q)}" autocomplete="off"></div>
  <details class="filters"><summary>Filter &amp; sort</summary><div class="grid">
    <div><label for="cat">Category</label><select id="cat"><option value="all">All categories</option>${C.map((c, j) => `<option value="${j}" ${sel(j, n)}>${c.name}</option>`).join('')}</select></div>
    <div><label for="sort">Sort by</label><select id="sort">
      <option value="default">Featured</option><option value="low" ${sel(F.sort, 'low')}>Price: low to high</option>
      <option value="high" ${sel(F.sort, 'high')}>Price: high to low</option><option value="new" ${sel(F.sort, 'new')}>Newest</option>
      <option value="name" ${sel(F.sort, 'name')}>Name A-Z</option></select></div>
    <div><label for="avail">Availability</label><select id="avail"><option value="any">All items</option><option value="in" ${sel(F.avail, 'in')}>In stock only</option></select></div>
    <div><label for="price">Price</label><select id="price"><option value="any">Any price</option>
      <option value="u50" ${sel(F.price, 'u50')}>Under ${CUR}50</option><option value="m" ${sel(F.price, 'm')}>${CUR}50 - ${CUR}200</option>
      <option value="o200" ${sel(F.price, 'o200')}>Over ${CUR}200</option></select></div>
  </div></details>
  <p id="count" aria-live="polite"></p>
  <p>Scroll up for more. Save 8% on 10+, 15% on 50+ of one item.</p>
  <div class="cards ${dir > 0 ? 'in-r' : 'in-l'}" id="cards"></div>`;
  closeDrawer(); $('#sheet').scrollTop = 0; $('#sheet').classList.add('open'); $('#stage').classList.add('shopping');
  renderCards();
}
function shut() { $('#sheet').classList.remove('open'); $('#stage').classList.remove('shopping'); n = -1; all = false; mark(); }

// products that pass the search, filters and sort
function visible() {
  const q = F.q.toLowerCase();
  const L = P.filter(p => (all || p.cat === C[n].name)
    && (!q || [p.name, p.sku, p.desc, p.cat, ...p.opts].join(' ').toLowerCase().includes(q))
    && (F.avail !== 'in' || p.stock > 0)
    && (F.price === 'any' || (F.price === 'u50' ? p.price < 5000 : F.price === 'm' ? p.price >= 5000 && p.price <= 20000 : p.price > 20000)));
  const by = { low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, new: (a, b) => b.created - a.created, name: (a, b) => a.name.localeCompare(b.name) }[F.sort];
  return by ? L.sort(by) : L;
}
const card = p => {
  const s = stockOf(p), out = p.stock < 1, opt = p.opts.length > 0;
  return `<article class="card">
    <button class="pic" data-act="detail" data-id="${esc(p.id)}" data-ini="${esc(p.name[0])}" aria-label="View details: ${esc(p.name)}">${imgTag(p, p.name + ', ' + p.cat)}</button>
    <span class="tag ${s.cls}">${s.txt}</span>
    <button class="name" data-act="detail" data-id="${esc(p.id)}">${esc(p.name)}</button>
    <small class="cat">${esc(p.cat)} · ${esc(p.sku)}</small>
    <p class="price">${peso(p.price)}</p>
    ${out ? '' : `<div class="step"><button class="pill" data-act="dec" aria-label="Fewer">−</button><span aria-live="polite">1</span><button class="pill" data-act="inc" data-max="${p.stock}" aria-label="More">+</button></div>`}
    <button class="pill add" data-act="${opt ? 'detail' : 'add'}" data-id="${esc(p.id)}" ${out ? 'disabled' : ''}>${out ? 'Out of stock' : opt ? 'Choose options' : 'Add to cart'}</button></article>`;
};
function renderCards() {
  const box = $('#cards'), info = $('#count'); if (!box) return;
  if (!loaded) {
    box.innerHTML = failed ? '<div class="state">We could not load the products.<br><button class="pill main" data-act="retry">Try again</button></div>' : '<div class="state load">Loading products…</div>';
    info.textContent = ''; return;
  }
  const list = visible();
  info.textContent = `${list.length} product${list.length == 1 ? '' : 's'}${F.q ? ` for "${F.q}"` : ''}`;
  box.innerHTML = !P.length ? '<div class="state">No products are available yet.</div>'
    : !list.length ? '<div class="state">No products match your search or filters.<br><button class="pill main" data-act="clearf">Clear search and filters</button></div>'
    : list.map(card).join('');
}

// clicks, typing and filter changes inside the panel
$('#panel').addEventListener('input', e => { if (e.target.id === 'q') { F.q = e.target.value.trim(); renderCards(); } });
$('#panel').addEventListener('change', e => {
  const id = e.target.id, v = e.target.value;
  if (id === 'cat') { if (v === 'all') { all = true; $('#ptitle').textContent = 'All products'; renderCards(); } else pick(+v); return; }
  if (id in F) { F[id] = v; renderCards(); }
});

/* ===== 8. CART ===== */
const cartKey = () => ME ? ME.id : 'guest';
let cart = [];                       // [{ pid, variant, qty }], saved per shopper in the "carts" collection
const saveCart = () => { DB.set('carts', { ...DB.get('carts', {}), [cartKey()]: cart }); count(); };
// load the saved cart of whoever is shopping; on sign-in the guest cart is merged into their own
function loadCart(merge) {
  const saved = DB.get('carts', {}), guest = saved.guest || [];
  cart = saved[cartKey()] || [];
  if (merge) {
    guest.forEach(g => { const l = cart.find(c => c.pid === g.pid && c.variant === g.variant); l ? l.qty += g.qty : cart.push({ ...g }); });
    delete saved.guest; DB.set('carts', saved);
  }
  syncCart(); saveCart();
}
function count() {
  const c = cart.reduce((s, l) => s + l.qty, 0), b = $('#cartCount');
  b.textContent = c; b.hidden = !c;
  $('#cartBtn').setAttribute('aria-label', `Cart, ${c} item${c == 1 ? '' : 's'}`);
}
// keeps the cart valid when stock or products change; returns messages for the shopper
function syncCart() {
  const notes = [], used = {};
  if (!loaded) return notes;
  cart = cart.filter(c => { const p = prod(c.pid); if (!p || p.stock < 1) { notes.push(`${p ? p.name : 'An item'} is no longer available and was removed.`); return false; } return true; });
  cart.forEach(c => {
    const p = prod(c.pid); if (!p.opts.includes(c.variant)) c.variant = p.opts[0] || '';
    const room = p.stock - (used[p.id] || 0);
    if (c.qty > room) { notes.push(`"${p.name}" was limited to ${p.stock} (stock limit).`); c.qty = room; }
    used[p.id] = (used[p.id] || 0) + c.qty;
  });
  cart = cart.filter(c => c.qty > 0); saveCart();
  return notes;
}
const cartLines = () => cart.map(c => ({ ...c, p: prod(c.pid), unit: prod(c.pid)?.price || 0 })).filter(l => l.p);

function addToCart(pid, variant, qty) {
  const p = prod(pid); if (!p) return false;
  if (p.stock < 1) { toast(`${p.name} is out of stock.`); return false; }
  variant = p.opts.includes(variant) ? variant : (p.opts[0] || '');
  const have = cart.filter(c => c.pid === pid).reduce((s, c) => s + c.qty, 0), room = p.stock - have;
  if (room < 1) { toast(`All ${p.stock} available ${p.name} are already in your cart.`); return false; }
  const add = Math.min(qty, room), line = cart.find(c => c.pid === pid && c.variant === variant);
  line ? line.qty += add : cart.push({ pid, variant, qty: add });
  saveCart();
  toast(add < qty ? `Only ${p.stock} in stock. Added ${add}.` : `Added ${add} × ${p.name}.`);
  return true;
}
function setQty(pid, variant, q) {
  const p = prod(pid), line = cart.find(c => c.pid === pid && c.variant === variant); if (!p || !line) return;
  q = Math.floor(Number(q)); if (!(q >= 1)) q = 1;
  const others = cart.filter(c => c.pid === pid && c !== line).reduce((s, c) => s + c.qty, 0), max = p.stock - others;
  if (q > max) { q = max; toast(`Only ${p.stock} in stock. Quantity limited.`); }
  if (q < 1) cart = cart.filter(c => c !== line); else line.qty = q;
  saveCart();
}

// the totals box (cart, checkout and receipts all use it)
function totalsBox(t, note = '') {
  return `<div class="totals" aria-live="polite">
    <div><span>Items (${t.count})</span><span>${peso(t.sub)}</span></div>
    ${t.off ? `<div><span>Bulk discount</span><span>−${peso(t.off)}</span></div>` : ''}
    <div><span>${note || 'Shipping'}</span><span>${t.ship ? peso(t.ship) : 'FREE'}</span></div>
    <div class="grand"><span>Total</span><span>${peso(t.total)}</span></div>
    <small>Includes ${peso(t.vat)} VAT (12%)</small></div>`;
}
const sumHtml = (L, d) => totalsBox(totals(L, d), d === 'standard' && L.length ? 'Estimated shipping' : 'Shipping');

// the cart screen
let view = '';
function show(html, name) {
  $('#body').innerHTML = html; openDrawer();
  if (name !== view) { view = name; const h = $('#body h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
}
const openDrawer = () => $('aside').classList.add('open');
const closeDrawer = () => { $('aside').classList.remove('open'); view = ''; };

function cartView(extra = []) {
  const notes = [...syncCart(), ...extra], L = cartLines();
  let h = '<h2>Your cart</h2>' + notes.map(m => `<p class="alert hint">${esc(m)}</p>`).join('');
  if (!L.length) h += '<div class="state">Your cart is empty.<br><button class="pill main" data-act="browse">Browse products</button></div>';
  else h += `<ul class="list">${L.map(l => {
    const d = `data-pid="${esc(l.pid)}" data-v="${esc(l.variant)}"`, t = lineTotal(l.unit, l.qty);
    return `<li class="item"><div><b>${esc(l.p.name)}</b><small>${esc(vtext(l.p, l.variant))}${l.variant ? ' · ' : ''}${peso(l.unit)} each</small>
      ${l.qty >= l.p.stock ? `<small>Maximum stock reached (${l.p.stock})</small>` : ''}</div>
      <button class="pill danger" data-act="remove" ${d} aria-label="Remove ${esc(l.p.name)}">Remove</button>
      <div class="qty"><button class="pill" data-act="cdec" ${d} aria-label="Fewer ${esc(l.p.name)}">−</button>
        <input type="number" min="1" max="${l.p.stock}" value="${l.qty}" data-act="cqty" ${d} aria-label="Quantity of ${esc(l.p.name)}">
        <button class="pill" data-act="cinc" ${d} aria-label="More ${esc(l.p.name)}">+</button></div>
      <b>${peso(t.net)}</b></li>`; }).join('')}</ul>
    ${sumHtml(L, 'standard')}
    <small>Free standard shipping on orders over ${peso(FREE_SHIP)}. Final shipping is set at checkout.</small>
    <button class="pill main wide" data-act="checkout">Checkout</button>
    <button class="pill wide" data-act="quote">Get a bulk quote</button>
    <button class="pill danger wide" data-act="clear">Clear cart</button>`;
  show(h, 'cart');
}

/* ===== 9. PRODUCT DETAIL ===== */
function detailView(id) {
  const p = prod(id); if (!p) return toast('That product is no longer available.');
  const s = stockOf(p), out = p.stock < 1;
  show(`<h2>${esc(p.name)}</h2>
    <div class="hero">${imgTag(p, p.name + ', ' + p.cat)}</div>
    <span class="tag ${s.cls}">${s.txt}</span>
    <p class="price"><b>${peso(p.price)}</b> each</p>
    <p>${esc(p.desc)}</p>
    <small>SKU: ${esc(p.sku)} · Category: ${esc(p.cat)}</small>
    <p>${out ? 'No stock remaining.' : `${p.stock} remaining in stock.`}</p>
    <form id="f-add" novalidate><input type="hidden" name="pid" value="${esc(p.id)}">
      ${p.opts.length ? `<label for="f-variant">${esc(p.optLabel)}</label><select id="f-variant" name="variant">${p.opts.map(o => `<option>${esc(o)}</option>`).join('')}</select>` : ''}
      <label for="f-qty">Quantity</label>
      <input id="f-qty" name="qty" type="number" min="1" max="${p.stock}" value="1" ${out ? 'disabled' : ''} aria-describedby="e-qty">
      <p class="err" id="e-qty" role="alert"></p><p class="alert" role="alert"></p>
      <button type="submit" class="pill main wide" ${out ? 'disabled' : ''}>${out ? 'Out of stock' : 'Add to cart'}</button>
    </form>
    <small>Save 8% on 10+, 15% on 50+ of one item.</small>`, 'detail:' + id);
}

/* ===== 10. CHECKOUT ===== */
let CK = {};
function startCheckout() {
  if (!cart.length) return cartView();
  if (!ME) { ACC.next = 'checkout'; ACC.tab = 'login'; return accountView('Please sign in or create an account to check out.'); }
  CK = { step: 1, ship: { name: ME.name, phone: '', email: '', address: '', company: '', tin: '', ...ME.ship }, delivery: 'standard', payment: PAYMENT[0], busy: false, token: uid(), err: '' };
  shipView();
}
function shipView() {
  const s = CK.ship;
  show(`<h2>Checkout</h2><p>Step 1 of 2 · Delivery details</p>
    <div id="sum">${sumHtml(cartLines(), CK.delivery)}</div>
    <form id="f-ship" novalidate>
      ${field('Recipient name', 'name', s.name, { ac: 'name' })}
      ${field('Mobile number', 'phone', s.phone, { type: 'tel', ac: 'tel', attr: 'placeholder="0917 123 4567"' })}
      ${field('Email', 'email', s.email, { type: 'email', ac: 'email' })}
      ${placePicker(s)}
      ${field('Company name (optional, for business orders)', 'company', s.company || '', { ac: 'organization' })}
      ${field('TIN (optional, shown on your receipt)', 'tin', s.tin || '', { attr: 'inputmode="numeric" placeholder="123-456-789-000"' })}
      <fieldset><legend>Delivery method</legend>${Object.entries(DELIVERY).map(([k, d]) =>
        `<label class="choice"><input type="radio" name="delivery" value="${k}" ${CK.delivery === k ? 'checked' : ''}><span>${d.label}</span><b>${d.fee ? peso(d.fee) : 'Free'}</b></label>`).join('')}</fieldset>
      <label class="check"><input type="checkbox" name="save" checked> Save these details to my account</label>
      <p class="alert" role="alert"></p>
      <button type="submit" class="pill main wide">Continue to review</button>
      <button type="button" class="pill wide" data-act="cart">Back to cart</button>
    </form>`, 'ship');
}
function reviewView() {
  const L = cartLines(), s = CK.ship;
  show(`<h2>Review &amp; pay</h2><p>Step 2 of 2 · Check your order</p>
    <p class="alert" role="alert">${esc(CK.err)}</p>
    <h3>Deliver to</h3>
    <p>${esc(s.name)} · ${esc(s.phone)}<br>${esc(s.email)}<br>${esc(s.address)}</p>
    ${bizLine(s)}
    <p>${DELIVERY[CK.delivery].label}</p>
    <button class="pill" data-act="editship">Edit details</button>
    <h3>Items</h3>
    <ul class="list">${L.map(l => `<li class="item"><div><b>${esc(l.p.name)}</b><small>${esc(vtext(l.p, l.variant))}${l.variant ? ' · ' : ''}${l.qty} × ${peso(l.unit)}</small></div><b>${peso(lineTotal(l.unit, l.qty).net)}</b></li>`).join('')}</ul>
    ${sumHtml(L, CK.delivery)}
    <fieldset><legend>Payment method</legend>${PAYMENT.map(m =>
      `<label class="choice"><input type="radio" name="payment" value="${esc(m)}" ${CK.payment === m ? 'checked' : ''}><span>${esc(m)}</span></label>`).join('')}</fieldset>
    <button class="pill main wide" id="place" data-act="place">${payLabel()}</button>
    <button class="pill wide" data-act="editship">Back</button>`, 'review');
}
const payLabel = () => CK.payment === PAYMENT[0] ? 'Place order' : `Pay ${peso(totals(cartLines(), CK.delivery).total)} and place order`;
async function placeOrder() {
  if (CK.busy) return;                                // double-submit protection
  CK.busy = true; CK.err = '';
  const b = $('#place'); if (b) { b.disabled = true; b.textContent = 'Placing order…'; }
  try {
    const o = await API.placeOrder({ token: CK.token, ship: CK.ship, delivery: CK.delivery, payment: CK.payment, lines: cart.map(({ pid, variant, qty }) => ({ pid, variant, qty })) });
    cart = []; saveCart(); await loadProducts(); renderCards(); CK.busy = false;
    confirmView(o);
  } catch (e) {
    CK.busy = false; CK.err = e.message;
    await loadProducts(); const notes = syncCart(); renderCards();
    notes.length || !cart.length ? cartView([e.message]) : reviewView();
  }
}
function confirmView(o) {
  show(`<h2>Order confirmed</h2>
    <p class="alert hint">Thank you! Your order reference is <b>${esc(o.id)}</b>.</p>
    ${receipt(o)}
    <div class="noprint"><button class="pill main wide" data-act="print">Print receipt</button>
    <button class="pill wide" data-act="orders">View my orders</button>
    <button class="pill wide" data-act="browse">Continue shopping</button></div>`, 'confirm');
}
// business orders show the company and TIN
const bizLine = s => s.company ? `<p><b>Business order</b> · ${esc(s.company)}${s.tin ? `<br>TIN: ${esc(s.tin)}` : ''}</p>` : '';
function receipt(o) {
  const s = o.ship;
  return `<section class="receipt" aria-label="Receipt"><h3>${STORE} · Receipt</h3>
    <p>Order <b>${esc(o.id)}</b><br>${when(o.date)}<br>${chip(o.status)}</p>
    <p>${esc(s.name)} · ${esc(s.phone)}<br>${esc(s.email)}<br>${esc(s.address)}</p>
    ${bizLine(s)}
    <p>${DELIVERY[o.delivery].label} · ${esc(o.payment)}</p>
    <ul class="list">${o.items.map(i => `<li class="item"><div><b>${esc(i.title)}</b><small>${esc(i.variant)}${i.variant ? ' · ' : ''}${i.qty} × ${peso(i.unit)} · ${esc(i.sku)}</small></div><b>${peso(lineTotal(i.unit, i.qty).net)}</b></li>`).join('')}</ul>
    ${totalsBox(o.t)}</section>`;
}

/* ===== 11. ACCOUNT AND ORDERS ===== */
const ACC = { tab: 'login', next: null };
function updateAccount() { $('#accountLabel').textContent = ME ? ME.name.split(' ')[0].slice(0, 8) : 'Account'; }
function accountView(msg = '') {
  if (ME) return profileView();
  const login = ACC.tab === 'login';
  show(`<h2>Account</h2>${msg ? `<p class="alert hint">${esc(msg)}</p>` : ''}
    <div class="tabs" role="group" aria-label="Sign in or register">
      <button class="pill" data-act="tab" data-tab="login" aria-pressed="${login}">Sign in</button>
      <button class="pill" data-act="tab" data-tab="register" aria-pressed="${!login}">Create account</button></div>
    ${login ? `<form id="f-login" novalidate>
        ${field('Name', 'name', '', { ac: 'username' })}
        ${field('Password', 'password', '', { type: 'password', ac: 'current-password' })}
        <p class="alert" role="alert"></p><button type="submit" class="pill main wide">Sign in</button></form>`
      : `<form id="f-register" novalidate>
        ${field('Name (you will use it to sign in)', 'name', '', { ac: 'username' })}
        ${field('Password (8+ characters, with a letter and a number)', 'password', '', { type: 'password', ac: 'new-password' })}
        ${field('Confirm password', 'confirm', '', { type: 'password', ac: 'new-password' })}
        <p class="alert" role="alert"></p><button type="submit" class="pill main wide">Create account</button></form>`}`, 'account:' + ACC.tab);
}
function afterSignIn() {
  updateAccount(); loadCart(true);
  if (ACC.next === 'checkout') { ACC.next = null; startCheckout(); } else profileView();
}
function profileView() {
  const s = ME.ship || {};
  show(`<h2>My account</h2>
    <p><b>${esc(ME.name)}</b> ${ME.role === 'admin' ? '<span class="chip">Store owner</span>' : ''}</p>
    <h3>Saved shipping details</h3>
    <form id="f-addr" novalidate>
      ${field('Recipient name', 'name', s.name || ME.name, { ac: 'name' })}
      ${field('Mobile number', 'phone', s.phone || '', { type: 'tel', ac: 'tel', attr: 'placeholder="0917 123 4567"' })}
      ${field('Email', 'email', s.email || '', { type: 'email', ac: 'email' })}
      ${placePicker(s)}
      ${field('Company name (optional)', 'company', s.company || '', { ac: 'organization' })}
      ${field('TIN (optional)', 'tin', s.tin || '', { attr: 'inputmode="numeric" placeholder="123-456-789-000"' })}
      <p class="alert" role="alert"></p><button type="submit" class="pill wide">Save details</button></form>
    <button class="pill main wide" data-act="orders">My orders</button>
    ${ME.role === 'admin' ? '<button class="pill wide" data-act="admin">Store management</button>' : ''}
    <button class="pill danger wide" data-act="logout">Sign out</button>`, 'profile');
}
const errView = (e, retry) => show(`<h2>Something went wrong</h2><p class="alert">${esc(e.message)}</p><button class="pill main" data-act="${retry}">Try again</button>`, 'error');
async function ordersView() {
  if (!ME) return accountView('Please sign in to see your orders.');
  show('<h2>My orders</h2><div class="state load">Loading orders…</div>', 'orders');
  try {
    const L = await API.orders();
    show(`<h2>My orders</h2>${L.length ? `<ul class="list">${L.map(o => `<li class="item"><div><b>${esc(o.id)}</b><small>${when(o.date)}</small>${chip(o.status)}</div><b>${peso(o.t.total)}</b>
      <button class="pill" data-act="odetail" data-id="${esc(o.id)}">View details</button></li>`).join('')}</ul>`
      : '<div class="state">You have no orders yet.<br><button class="pill main" data-act="browse">Start shopping</button></div>'}
      <button class="pill wide" data-act="account">Back to account</button>`, 'orders');
  } catch (e) { errView(e, 'orders'); }
}
async function orderDetail(id) {
  try {
    const o = await API.order(id);
    show(`<h2>Order details</h2>${receipt(o)}<div class="noprint">
      <button class="pill main wide" data-act="print">Print receipt</button>
      ${o.status === 'Pending' ? `<button class="pill danger wide" data-act="cancel" data-id="${esc(o.id)}">Cancel order</button>` : ''}
      <button class="pill wide" data-act="${ME && ME.role === 'admin' && ADM.from ? 'admin' : 'orders'}">Back</button></div>`, 'order:' + id);
  } catch (e) { errView(e, 'orders'); }
}

/* ===== 12. ADMIN (STORE MANAGEMENT) ===== */
const ADM = { tab: 'products', from: false };
const isAdmin = () => ME && ME.role === 'admin';
function adminTabs() {
  return `<h2>Store management</h2><div class="tabs" role="group" aria-label="Admin sections">
    <button class="pill" data-act="atab" data-tab="products" aria-pressed="${ADM.tab === 'products'}">Products</button>
    <button class="pill" data-act="atab" data-tab="orders" aria-pressed="${ADM.tab === 'orders'}">Orders</button>
    <button class="pill" data-act="atab" data-tab="quotes" aria-pressed="${ADM.tab === 'quotes'}">Quotes</button></div>`;
}
async function adminView(tab = ADM.tab) {
  if (!isAdmin()) return accountView('Store management is for the admin only.');
  ADM.tab = tab; ADM.from = true;
  if (tab === 'quotes') {
    show(adminTabs() + '<div class="state load">Loading quotes…</div>', 'admin');
    try {
      const L = await API.quotes();
      show(adminTabs() + (L.length ? `<ul class="list">${L.map(q => `<li class="item"><div><b>${esc(q.id)}</b> · ${esc(q.company)}<small>${esc(q.name)} · ${esc(q.email)} · ${when(q.date)}</small><small>${esc(q.need)}</small></div></li>`).join('')}</ul>`
        : '<div class="state">No quote requests yet.</div>'), 'admin');
    } catch (e) { errView(e, 'admin'); }
    return;
  }
  if (tab === 'orders') {
    show(adminTabs() + '<div class="state load">Loading orders…</div>', 'admin');
    try {
      const L = await API.orders(true);
      show(adminTabs() + (L.length ? `<ul class="list">${L.map(o => `<li class="item"><div><b>${esc(o.id)}</b><small>${esc(o.ship.name)}${o.ship.company ? ' · ' + esc(o.ship.company) : ''} · ${when(o.date)}</small><small>${o.t.count} item(s) · ${peso(o.t.total)}</small></div>
        <button class="pill" data-act="odetail" data-id="${esc(o.id)}">View</button>
        <div><label class="sr" for="st-${esc(o.id)}">Status of ${esc(o.id)}</label>
        <select id="st-${esc(o.id)}" data-act="ostatus" data-id="${esc(o.id)}" ${o.status === 'Cancelled' ? 'disabled' : ''}>${STATUSES.map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select></div></li>`).join('')}</ul>`
        : '<div class="state">No orders yet.</div>'), 'admin');
    } catch (e) { errView(e, 'admin'); }
    return;
  }
  show(adminTabs() + `<button class="pill main wide" data-act="padd">+ Add product</button>
    ${P.length ? `<ul class="list">${P.map(p => { const s = stockOf(p); return `<li class="item"><div><b>${esc(p.name)}</b><small>${esc(p.sku)} · ${esc(p.cat)} · ${peso(p.price)}</small><span class="tag ${s.cls}">${s.txt}</span></div>
      <div><button class="pill" data-act="pedit" data-id="${esc(p.id)}" aria-label="Edit ${esc(p.name)}">Edit</button>
      <button class="pill danger" data-act="pdel" data-id="${esc(p.id)}" aria-label="Delete ${esc(p.name)}">Delete</button></div></li>`; }).join('')}</ul>`
      : '<div class="state">The catalog is empty. Add your first product.</div>'}`, 'admin');
}
function productForm(id) {
  if (!isAdmin()) return adminView();
  const p = id ? prod(id) : { name: '', cat: C[0].name, price: 0, stock: 0, desc: '', img: '', optLabel: '', opts: [] };
  show(`<h2>${id ? 'Edit product' : 'Add product'}</h2>
    <form id="f-prod" novalidate><input type="hidden" name="id" value="${esc(id || '')}">
      ${field('Product name', 'name', p.name)}
      <label for="f-cat">Category</label><select id="f-cat" name="cat">${C.map(c => `<option ${c.name === p.cat ? 'selected' : ''}>${c.name}</option>`).join('')}</select>
      ${field(`Price (${CUR})`, 'price', (p.price / 100).toFixed(2), { type: 'number', attr: 'min="0" step="0.01"' })}
      ${field('Stock quantity', 'stock', p.stock, { type: 'number', attr: 'min="0" step="1"' })}
      ${field('Description', 'desc', p.desc, { area: true })}
      ${field('Image path (example: images/ballpoint-pen.jpg)', 'img', p.img)}
      ${field('Option name (example: Color)', 'optLabel', p.optLabel)}
      ${field('Options, separated by commas', 'opts', p.opts.join(', '))}
      <p class="alert" role="alert"></p>
      <button type="submit" class="pill main wide">Save product</button>
      <button type="button" class="pill wide" data-act="admin">Cancel</button></form>`, 'pform');
}

/* ===== 13. BULK QUOTE ===== */
function quote(done) {
  if (done) return show(`<h2>Quote requested</h2><p class="alert hint">Thank you! Your reference is <b>${esc(done.id)}</b>. Our team will contact you at ${esc(done.email)}.</p>
    <button class="pill main wide" data-act="browse">Continue shopping</button>`, 'quote-done');
  const need = cartLines().map(l => `${l.qty} × ${l.p.name}`).join(', ');
  show(`<h2>Business quote</h2><p>Buying in bulk? Tell us what you need and we will prepare a quote.</p>
    <form id="f-quote" novalidate>
      ${field('Your name', 'name', ME ? ME.name : '', { ac: 'name' })}
      ${field('Company name', 'company', '', { ac: 'organization' })}
      ${field('Work email', 'email', (ME && ME.ship && ME.ship.email) || '', { type: 'email', ac: 'email' })}
      ${field('What do you need, and how many?', 'need', need, { area: true })}
      <p class="alert" role="alert"></p><button type="submit" class="pill main wide">Request quote</button></form>`, 'quote');
}

/* ===== 14. BUTTONS, SWIPE AND KEYBOARD ===== */
// scene arrows / swipe: just slide to the next tool (title, raised tool and sky change).
// The products only show when the shopper taps a tool or "Shop now". While the shop panel is open, they change its category.
function glide(i, dir = 1) {
  n = (i + C.length) % C.length; all = false; mark(); setSky(n);
  const t = $('.title'); t.classList.remove('in-r', 'in-l'); void t.offsetWidth; t.classList.add(dir > 0 ? 'in-r' : 'in-l');
}
const sheetOpen = () => $('#sheet').classList.contains('open');
const next = () => sheetOpen() ? pick(n + 1, 1) : glide(n + 1, 1);
const back = () => sheetOpen() ? pick(n < 0 ? C.length - 1 : n - 1, -1) : glide(n < 0 ? C.length - 1 : n - 1, -1);
const afterStockChange = async () => { await loadProducts(); renderCards(); };

// every button with a data-act attribute runs one of these
const ACT = {
  // shop panel
  grab() { const s = $('#sheet'); s.scrollTo({ top: s.scrollTop > 20 ? 0 : $('#panel').offsetTop, behavior: 'smooth' }); },
  prev: back, next, close: shut,
  retry: async () => { failed = false; renderCards(); await loadProducts(); syncCart(); renderCards(); },
  clearf() { Object.assign(F, { q: '', sort: 'default', avail: 'any', price: 'any' }); all = false; pick(n); },
  detail: b => detailView(b.dataset.id),
  dec(b) { const s = b.nextElementSibling; s.textContent = Math.max(1, +s.textContent - 1); },
  inc(b) { const s = b.previousElementSibling, max = +b.dataset.max; if (+s.textContent >= max) return toast(`Only ${max} in stock.`); s.textContent = +s.textContent + 1; },
  add(b) {
    const q = +b.closest('.card').querySelector('.step span').textContent;
    if (addToCart(b.dataset.id, '', q)) { b.textContent = 'Added'; setTimeout(() => { if (b.isConnected) b.textContent = 'Add to cart'; }, 900); }
  },
  // drawer
  browse() { closeDrawer(); pick(Math.max(n, 0)); },
  cart: () => cartView(),
  remove(b) { cart = cart.filter(c => !(c.pid === b.dataset.pid && c.variant === b.dataset.v)); saveCart(); cartView(); },
  cdec(b) { const l = cart.find(c => c.pid === b.dataset.pid && c.variant === b.dataset.v); if (l) { setQty(l.pid, l.variant, l.qty - 1); cartView(); } },
  cinc(b) { const l = cart.find(c => c.pid === b.dataset.pid && c.variant === b.dataset.v); if (l) { setQty(l.pid, l.variant, l.qty + 1); cartView(); } },
  clear() { if (confirm('Remove everything from your cart?')) { cart = []; saveCart(); cartView(); } },
  quote: () => quote(),
  eye(b) {                                              // show / hide the password
    const i = b.previousElementSibling, show = i.type === 'password';
    i.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', show); b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  },
  checkout: startCheckout,
  editship: shipView,
  place: placeOrder,
  print: () => window.print(),
  // account and orders
  account: () => accountView(),
  tab(b) { ACC.tab = b.dataset.tab; accountView(); },
  async logout() { await API.logout(); ME = null; ADM.from = false; updateAccount(); loadCart(); toast('You are signed out.'); accountView(); },
  orders: ordersView,
  odetail: b => orderDetail(b.dataset.id),
  async cancel(b) {
    if (!confirm('Cancel this order? The items will go back to stock.')) return;
    try { await API.cancelOrder(b.dataset.id); toast('Order cancelled.'); await afterStockChange(); orderDetail(b.dataset.id); } catch (e) { toast(e.message); }
  },
  // admin
  admin: () => adminView(),
  atab(b) { adminView(b.dataset.tab); },
  padd: () => productForm(),
  pedit: b => productForm(b.dataset.id),
  async pdel(b) {
    const p = prod(b.dataset.id); if (!p || !confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try { await API.deleteProduct(p.id); await afterStockChange(); syncCart(); toast('Product deleted.'); adminView('products'); } catch (e) { toast(e.message); }
  }
};
const onAct = e => { const b = e.target.closest('[data-act]'); if (b && ACT[b.dataset.act] && b.tagName === 'BUTTON') ACT[b.dataset.act](b); };
$('#panel').addEventListener('click', onAct);
$('#body').addEventListener('click', onAct);

// number box in the cart, delivery / payment choices, admin order status
$('#body').addEventListener('change', async e => {
  const t = e.target, d = t.dataset;
  if (t.name === 'country' || t.name === 'city') return refillPlaces(t.form, t.name);
  if (d.act === 'cqty') { setQty(d.pid, d.v, t.value); cartView(); }
  else if (t.name === 'delivery') { CK.delivery = t.value; if ($('#sum')) $('#sum').innerHTML = sumHtml(cartLines(), CK.delivery); }
  else if (t.name === 'payment') { CK.payment = t.value; const b = $('#place'); if (b) b.textContent = payLabel(); }
  else if (d.act === 'ostatus') {
    if (t.value === 'Cancelled' && !confirm('Cancel this order? The items will go back to stock.')) return adminView('orders');
    try { await API.setStatus(d.id, t.value); toast('Order status updated.'); await afterStockChange(); } catch (err) { toast(err.message); }
    adminView('orders');
  }
});
// forms
const val = (f, k) => f.elements[k].value.trim();
const FORMS = {
  async 'f-add'(f) {
    const p = prod(f.elements.pid.value);
    if (!p) throw new Error('That product is no longer available.');
    const q = f.elements.qty.value, bad = RULES.int0(q) || (+q < 1 ? 'Quantity must be at least 1.' : +q > p.stock ? `Only ${p.stock} in stock.` : '');
    f.elements.qty.setAttribute('aria-invalid', bad ? 'true' : 'false'); $('#e-qty').textContent = bad;
    if (bad) return f.elements.qty.focus();
    addToCart(p.id, f.elements.variant ? f.elements.variant.value : '', +q); detailView(p.id);
  },
  async 'f-login'(f) {
    if (!validateForm(f, { name: ['req'], password: ['req'] })) return;
    ME = await API.login(val(f, 'name'), f.elements.password.value);
    toast(`Welcome back, ${ME.name.split(' ')[0]}!`); afterSignIn();
  },
  async 'f-register'(f) {
    if (!validateForm(f, { name: ['req', 'uname'], password: ['pw'], confirm: ['same'] })) return;
    ME = await API.register({ name: val(f, 'name'), password: f.elements.password.value });
    toast(ME.role === 'admin' ? 'Account created. You are the store owner: Store management is in your account.' : 'Account created. Welcome!'); afterSignIn();
  },
  async 'f-addr'(f) {
    if (!validateForm(f, { name: ['req'], phone: ['phone'], email: ['email'], country: ['country'], city: ['city'], place: ['place'], tin: ['tin'] })) return;
    ME = await API.saveShipping({ name: val(f, 'name'), phone: val(f, 'phone'), email: val(f, 'email'), country: val(f, 'country'), city: val(f, 'city'), place: val(f, 'place'), company: val(f, 'company'), tin: val(f, 'tin') });
    toast('Shipping details saved.');
  },
  async 'f-quote'(f) {
    if (!validateForm(f, { name: ['req'], company: ['req'], email: ['email'], need: ['req'] })) return;
    quote(await API.submitQuote({ name: val(f, 'name'), company: val(f, 'company'), email: val(f, 'email'), need: val(f, 'need') }));
  },
  async 'f-ship'(f) {
    if (!validateForm(f, { name: ['req'], phone: ['phone'], email: ['email'], country: ['country'], city: ['city'], place: ['place'], tin: ['tin'] })) return;
    const g = { country: val(f, 'country'), city: val(f, 'city'), place: val(f, 'place') };
    CK.ship = { name: val(f, 'name'), phone: val(f, 'phone'), email: val(f, 'email'), ...g, address: placeLine(g), company: val(f, 'company'), tin: val(f, 'tin') };
    CK.delivery = f.elements.delivery.value;
    if (f.elements.save.checked) { try { ME = await API.saveShipping(CK.ship); } catch (e) { /* saving is optional */ } }
    reviewView();
  },
  async 'f-prod'(f) {
    if (!validateForm(f, { name: ['req'], price: ['money'], stock: ['int0'] })) return;
    await API.saveProduct({ id: f.elements.id.value, name: val(f, 'name'), cat: f.elements.cat.value, price: val(f, 'price'), stock: val(f, 'stock'), desc: val(f, 'desc'), img: val(f, 'img'), optLabel: val(f, 'optLabel'), opts: val(f, 'opts') });
    await afterStockChange(); syncCart(); toast('Product saved.'); adminView('products');
  }
};
$('#body').addEventListener('submit', e => { e.preventDefault(); const f = e.target, h = FORMS[f.id]; if (h) submitOnce(f, () => h(f)); });

// scene buttons
$('#holder').onclick = e => { const t = e.target.closest('.tool'); if (t) pick(+t.dataset.i); };
$('nav').onclick = e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i, +b.dataset.i >= n ? 1 : -1); };
$('#prev').onclick = back;
$('#next').onclick = next;
$('#shop').onclick = () => pick(Math.max(n, 0));
$('#cartBtn').onclick = () => cartView();
$('#accountBtn').onclick = () => accountView();
$('#quote').onclick = () => quote();
$('#close').onclick = closeDrawer;

// swipe left / right on the scene or on the open panel to slide to another category
$('#stage').onpointerdown = e => x0 = e.clientX;
$('#stage').onpointerup = e => { if (x0 !== null && Math.abs(e.clientX - x0) > 60) e.clientX < x0 ? next() : back(); x0 = null; };
let t0 = null;
$('#panel').addEventListener('touchstart', e => { t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
$('#panel').addEventListener('touchend', e => {
  if (!t0) return;
  const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]; t0 = null;
  if (Math.abs(dx) > 80 && Math.abs(dy) < 40 && !e.target.closest('input,select,textarea')) dx < 0 ? next() : back();
}, { passive: true });

onkeydown = e => {
  const tag = e.target.tagName;
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
  if (e.key === 'Escape') { if ($('aside').classList.contains('open')) closeDrawer(); else shut(); return; }
  if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !$('aside').classList.contains('open')) { e.key === 'ArrowRight' ? next() : back(); return; }
  const t = e.target.closest('.tool');
  if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(+t.dataset.i); }
};

/* ===== 15. LAMP AND PIXEL CAT ===== */
// tap the lamp to turn the light off and on (the room gets darker when it is off)
$('#lampBtn').onclick = e => {
  const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
  e.currentTarget.setAttribute('aria-pressed', on);
  $('#stage').classList.toggle('night', !on);
};
// the cat wanders along the table: it walks, rests for a moment and sometimes turns around
(function catWalk() {
  const cat = $('#cat'), table = $('.table'), sprite = cat.firstElementChild;
  let x = Math.random() * 200, dir = 1, mode = 'rest', until = 0, last = 0;
  const set = m => { mode = m; cat.className = 'pcat ' + m; };
  function frame(t) {
    const dt = Math.min(50, t - last) / 1000; last = t;
    const max = Math.max(0, table.clientWidth - cat.offsetWidth);
    if (t > until) {
      if (mode === 'walk' && Math.random() < .5) { set('rest'); until = t + 1500 + Math.random() * 2500; }
      else { set('walk'); if (Math.random() < .3) dir = -dir; until = t + 2500 + Math.random() * 4000; }
    }
    if (mode === 'walk') { x += dir * 28 * dt; if (x <= 0) { x = 0; dir = 1; } else if (x >= max) { x = max; dir = -1; } }
    x = Math.min(x, max);
    cat.style.transform = `translateX(${x.toFixed(1)}px)`;
    sprite.style.scale = dir < 0 ? '-1 1' : '';
    requestAnimationFrame(frame);
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) cat.style.transform = 'translateX(40px)';   // no walking for people who turned motion off
  else requestAnimationFrame(frame);
})();

/* ===== START ===== */
(async function init() {
  mark(); setSky(0); count(); updateAccount();
  if (!DB.set('probe', 1)) toast('Your browser is blocking storage, so the shop cannot save anything.');
  try { await API.init(); ME = await API.me(); updateAccount(); } catch (e) { /* the shop still opens */ }
  await loadProducts(); loadCart(); renderCards();
})();
