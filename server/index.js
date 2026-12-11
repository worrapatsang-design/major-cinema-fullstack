// =============================================================================
// Major Cinema — Back-end (Express + SQLite)
// เสิร์ฟหน้าเว็บจาก /public และให้บริการ REST API ที่ /api
// =============================================================================
require('./env');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const express = require('express');
const { db, transaction, DATA_DIR } = require('./db');
const C = require('./catalog');

const PORT = Number(process.env.PORT) || 3000;
const HOLD_MINUTES = 10;
const QR_WINDOW_MS = 30000;
const SESSION_DAYS = 7;
const STAFF_EMAILS = (process.env.STAFF_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

// ---------------------------------------------------------------------------
// ความลับสำหรับลงลายเซ็น QR — อยู่บนเซิร์ฟเวอร์เท่านั้น เบราว์เซอร์ไม่เคยเห็น
// ---------------------------------------------------------------------------
function loadSecret() {
  if (process.env.TICKET_SECRET) return process.env.TICKET_SECRET;
  const file = path.join(DATA_DIR, 'ticket-secret.key');
  if (!fs.existsSync(file)) fs.writeFileSync(file, crypto.randomBytes(32).toString('hex'));
  return fs.readFileSync(file, 'utf8').trim();
}
const TICKET_SECRET = loadSecret();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const nowISO = () => new Date().toISOString();
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const randomCode = (len) => Array.from(crypto.randomBytes(len), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const GMAIL_RE = /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?@gmail\.com$/i;

class HttpError extends Error {
  constructor(status, message, extra = {}) { super(message); this.status = status; this.extra = extra; }
}
const wrap = (fn) => (req, res, next) => {
  try {
    const out = fn(req, res, next);
    if (out && typeof out.catch === 'function') out.catch(next);
  } catch (e) { next(e); }
};

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
}
function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function parseCookies(header) {
  const out = {};
  String(header || '').split(';').forEach(p => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

function logActivity(email, type, detail) {
  db.prepare('INSERT INTO activity (email, type, detail, at) VALUES (?, ?, ?, ?)').run(email, type, detail, nowISO());
}

const publicUser = (u) => u && ({ email: u.email, name: u.name, role: u.role, createdAt: u.created_at });

// ---------------------------------------------------------------------------
// Real-time: Server-Sent Events — ทุกเบราว์เซอร์ที่เปิดเว็บจะได้รับการแจ้งเตือนทันที
// ---------------------------------------------------------------------------
const streams = new Set();
function broadcast(type, payload = {}) {
  const msg = `event: ${type}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of streams) res.write(msg);
}
setInterval(() => { for (const res of streams) res.write(': ping\n\n'); }, 25000).unref();

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '200kb' }));

// แนบผู้ใช้ปัจจุบันจาก cookie
app.use((req, res, next) => {
  const token = parseCookies(req.headers.cookie).sid;
  req.user = null;
  if (token) {
    const row = db.prepare(`SELECT u.* FROM sessions s JOIN users u ON u.email = s.email WHERE s.token = ? AND s.expires_at > ?`).get(token, Date.now());
    if (row) req.user = row;
  }
  // ผู้พักที่นั่ง = รหัสแท็บเบราว์เซอร์ (ส่งมาทาง header) จึงพักได้ก่อนล็อกอิน และไม่หลุดเมื่อล็อกอินระหว่างจอง
  const cid = String(req.headers['x-client-id'] || '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 40);
  req.holder = cid ? `c:${cid}` : (req.user ? `u:${req.user.email}` : null);
  next();
});

const requireAuth = (req, res, next) => (req.user ? next() : next(new HttpError(401, 'กรุณาเข้าสู่ระบบ')));
const isStaff = (u) => !!u && (u.role === 'staff' || STAFF_EMAILS.length === 0 || STAFF_EMAILS.includes(u.email));
const requireStaff = (req, res, next) => (isStaff(req.user) ? next() : next(new HttpError(403, 'สำหรับพนักงานเท่านั้น')));

function startSession(res, email) {
  const token = crypto.randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions (token, email, expires_at) VALUES (?, ?, ?)').run(token, email, Date.now() + SESSION_DAYS * 864e5);
  res.setHeader('Set-Cookie', `sid=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`);
}

// ---------------------------------------------------------------------------
// Health
// ---------------------------------------------------------------------------
app.get('/api/health', (req, res) => res.json({ ok: true, name: 'major-cinema-api', time: nowISO() }));

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
const loginFails = new Map(); // key -> { count, until }
function checkLock(key) {
  const f = loginFails.get(key);
  if (f && f.until > Date.now()) throw new HttpError(429, `ลองผิดหลายครั้งเกินไป กรุณารอ ${Math.ceil((f.until - Date.now()) / 1000)} วินาที`);
}
function noteFail(key) {
  const f = loginFails.get(key) || { count: 0, until: 0 };
  f.count++;
  if (f.count >= 5) { f.until = Date.now() + 30000; f.count = 0; }
  loginFails.set(key, f);
}

app.post('/api/auth/register', wrap((req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const name = String(req.body.name || '').trim().slice(0, 40);
  const password = String(req.body.password || '');
  if (!EMAIL_RE.test(email)) throw new HttpError(400, 'รูปแบบอีเมลไม่ถูกต้อง');
  if (name.length < 2) throw new HttpError(400, 'กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร');
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) throw new HttpError(400, 'รหัสผ่านต้องยาวอย่างน้อย 8 ตัว และมีทั้งตัวอักษรและตัวเลข');
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) throw new HttpError(409, 'อีเมลนี้มีบัญชีอยู่แล้ว กรุณาเข้าสู่ระบบ');
  const salt = crypto.randomBytes(16).toString('hex');
  db.prepare('INSERT INTO users (email, name, salt, hash, created_at) VALUES (?, ?, ?, ?, ?)').run(email, name, salt, hashPassword(password, salt), nowISO());
  logActivity(email, 'account', 'สมัครสมาชิก');
  startSession(res, email);
  const u = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  res.status(201).json({ user: publicUser(u), staff: isStaff(u) });
}));

app.post('/api/auth/login', wrap((req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const key = `${req.ip}|${email}`;
  checkLock(key);
  const u = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!u || !safeEqual(hashPassword(password, u.salt), u.hash)) {
    noteFail(key);
    throw new HttpError(401, 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
  }
  loginFails.delete(key);
  logActivity(email, 'account', 'เข้าสู่ระบบ');
  startSession(res, email);
  res.json({ user: publicUser(u), staff: isStaff(u) });
}));

app.post('/api/auth/logout', (req, res) => {
  const token = parseCookies(req.headers.cookie).sid;
  if (token) db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  res.setHeader('Set-Cookie', 'sid=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0');
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => res.json({ user: publicUser(req.user), staff: isStaff(req.user) }));

// ---------------------------------------------------------------------------
// Seats & holds
// ---------------------------------------------------------------------------
const SEED_RE = /^[a-z0-9-]+-b\d-day-\d{1,2}-\d{2}:\d{2}$/;
function cleanupHolds() { db.prepare('DELETE FROM seat_holds WHERE expires_at <= ?').run(Date.now()); }

function seatState(seed, holder) {
  const taken = db.prepare('SELECT seat_id FROM seats_taken WHERE seed = ?').all(seed).map(r => r.seat_id);
  const held = db.prepare('SELECT seat_id FROM seat_holds WHERE seed = ? AND expires_at > ? AND holder IS NOT ?').all(seed, Date.now(), holder).map(r => r.seat_id);
  const mine = holder ? db.prepare('SELECT seat_id, expires_at FROM seat_holds WHERE seed = ? AND expires_at > ? AND holder = ?').all(seed, Date.now(), holder) : [];
  return { taken, held, mine: mine.map(r => r.seat_id), holdExpiresAt: mine.length ? Math.min(...mine.map(r => r.expires_at)) : null };
}

// ดูสถานะหลายรอบพร้อมกัน (ใช้แสดง "เหลือกี่ที่" ในหน้ารอบฉาย)
app.post('/api/seats/query', wrap((req, res) => {
  const seeds = (Array.isArray(req.body.seeds) ? req.body.seeds : []).filter(s => SEED_RE.test(s)).slice(0, 200);
  cleanupHolds();
  const out = {};
  for (const seed of seeds) out[seed] = seatState(seed, req.holder);
  res.json({ seats: out });
}));

// พักที่นั่งไว้ 10 นาที (ส่งรายการที่นั่งทั้งหมดที่เลือกอยู่ — ส่งรายการว่าง = ปล่อยทั้งหมด)
app.post('/api/holds', wrap((req, res) => {
  if (!req.holder) throw new HttpError(400, 'missing client id');
  const seed = String(req.body.seed || '');
  if (!SEED_RE.test(seed)) throw new HttpError(400, 'รอบฉายไม่ถูกต้อง');
  const seats = [...new Set((req.body.seats || []).map(String))];
  if (seats.length > C.MAX_SEATS) throw new HttpError(400, `เลือกได้สูงสุด ${C.MAX_SEATS} ที่นั่ง`);
  if (seats.some(s => !C.SEAT_SET.has(s))) throw new HttpError(400, 'รหัสที่นั่งไม่ถูกต้อง');

  const result = transaction(() => {
    cleanupHolds();
    const base = C.baselineBooked(seed);
    const taken = new Set(db.prepare('SELECT seat_id FROM seats_taken WHERE seed = ?').all(seed).map(r => r.seat_id));
    const others = new Set(db.prepare('SELECT seat_id FROM seat_holds WHERE seed = ? AND holder != ?').all(seed, req.holder).map(r => r.seat_id));
    const conflicts = seats.filter(s => base.has(s) || taken.has(s) || others.has(s));
    const ok = seats.filter(s => !conflicts.includes(s));
    // นับเวลาพัก 10 นาทีใหม่ทุกครั้งที่ยืนยันรายการที่นั่ง (ตรงกับตัวนับเวลาบนหน้าเว็บ)
    const expires = Date.now() + HOLD_MINUTES * 60000;
    db.prepare('DELETE FROM seat_holds WHERE seed = ? AND holder = ?').run(seed, req.holder);
    const ins = db.prepare('INSERT INTO seat_holds (seed, seat_id, holder, expires_at) VALUES (?, ?, ?, ?)');
    ok.forEach(s => ins.run(seed, s, req.holder, expires));
    return { conflicts, held: ok, expiresAt: ok.length ? expires : null };
  });
  broadcast('seats', { seed });
  if (result.conflicts.length) return res.status(409).json({ error: `ที่นั่ง ${result.conflicts.join(', ')} ถูกจองไปแล้ว`, ...result });
  res.json(result);
}));

// ---------------------------------------------------------------------------
// Stock
// ---------------------------------------------------------------------------
function stockOf(branchId, day = dayKey()) {
  const rows = db.prepare('SELECT item_id, qty FROM stock WHERE day = ? AND branch_id = ?').all(day, branchId);
  const out = {};
  for (const id of Object.keys(C.CONCESSIONS)) out[id] = C.CONCESSIONS[id].stock;
  rows.forEach(r => { out[r.item_id] = r.qty; });
  return out;
}
function setStock(branchId, itemId, qty) {
  db.prepare(`INSERT INTO stock (day, branch_id, item_id, qty) VALUES (?, ?, ?, ?)
              ON CONFLICT(day, branch_id, item_id) DO UPDATE SET qty = excluded.qty`).run(dayKey(), branchId, itemId, Math.max(0, Math.round(qty)));
}

app.get('/api/stock', (req, res) => {
  const branches = {};
  C.BRANCHES.forEach(b => { branches[b] = stockOf(b); });
  res.json({ day: dayKey(), branches });
});

app.post('/api/stock/adjust', requireAuth, requireStaff, wrap((req, res) => {
  const { branchId, itemId, delta } = req.body;
  if (!C.BRANCHES.includes(branchId) || !C.CONCESSIONS[itemId]) throw new HttpError(400, 'ข้อมูลไม่ถูกต้อง');
  const init = C.CONCESSIONS[itemId].stock;
  const cur = stockOf(branchId)[itemId];
  const next = delta === 'full' ? init : Math.min(init * 2, cur + (Number(delta) || 0));
  setStock(branchId, itemId, next);
  logActivity(req.user.email, 'stock', `ปรับสต็อก ${branchId}/${itemId}: ${cur} → ${next}`);
  broadcast('stock', { branchId });
  res.json({ branchId, itemId, qty: Math.max(0, next) });
}));

// ---------------------------------------------------------------------------
// Bookings — ตรวจที่นั่ง สต็อก และคำนวณราคาใหม่บนเซิร์ฟเวอร์
// ---------------------------------------------------------------------------
app.post('/api/bookings', requireAuth, wrap((req, res) => {
  const b = req.body || {};
  const movieId = String(b.movieId || '');
  const branchId = String(b.branchId || '');
  const dateId = String(b.dateId || '');
  const dateIso = String(b.dateIso || '');
  const time = String(b.time || '');
  const system = String(b.system || 'Normal');
  const seatIds = [...new Set((b.seats || []).map(String))];
  const cart = b.cart && typeof b.cart === 'object' ? b.cart : {};

  if (!C.MOVIES[movieId]) throw new HttpError(400, 'ไม่พบภาพยนตร์');
  if (!C.BRANCHES.includes(branchId)) throw new HttpError(400, 'ไม่พบสาขา');
  if (!C.MOVIES[movieId].includes(system) || !(system in C.FORMAT_SURCHARGE)) throw new HttpError(400, 'ระบบฉายไม่ถูกต้อง');
  if (!/^day-\d{1,2}$/.test(dateId) || !/^\d{4}-\d{2}-\d{2}$/.test(dateIso) || !/^\d{2}:\d{2}$/.test(time)) throw new HttpError(400, 'วันหรือเวลาไม่ถูกต้อง');
  const showAt = new Date(`${dateIso}T${time}:00`);
  if (isNaN(showAt) || showAt.getTime() < Date.now() - 15 * 60000) throw new HttpError(400, 'รอบฉายนี้เริ่มไปแล้ว กรุณาเลือกรอบใหม่');
  if (showAt.getTime() > Date.now() + 70 * 864e5) throw new HttpError(400, 'ยังไม่เปิดจองรอบนี้');
  if (!seatIds.length || seatIds.length > C.MAX_SEATS) throw new HttpError(400, `เลือกที่นั่ง 1–${C.MAX_SEATS} ที่`);
  if (seatIds.some(s => !C.SEAT_SET.has(s))) throw new HttpError(400, 'รหัสที่นั่งไม่ถูกต้อง');

  const items = Object.entries(cart).filter(([, q]) => Number(q) > 0).map(([id, q]) => [id, Math.floor(Number(q))]);
  if (items.some(([id]) => !C.CONCESSIONS[id])) throw new HttpError(400, 'ไม่พบสินค้า');
  if (items.reduce((s, [, q]) => s + q, 0) > C.MAX_CONCESSION_ITEMS) throw new HttpError(400, `สั่งอาหารได้สูงสุด ${C.MAX_CONCESSION_ITEMS} ชิ้น`);

  let ownerEmail = req.user.email;
  const giftEmail = String(b.giftEmail || '').trim().toLowerCase();
  if (giftEmail) {
    if (!GMAIL_RE.test(giftEmail)) throw new HttpError(400, 'กรุณากรอก Gmail ของเพื่อนให้ถูกต้อง (@gmail.com)');
    if (giftEmail === req.user.email) throw new HttpError(400, 'ไม่สามารถซื้อตั๋วให้เพื่อนด้วยอีเมลของตัวเองได้');
    ownerEmail = giftEmail;
  }

  // ราคาจริง
  const seats = seatIds.map(id => C.seatInfo(id, system));
  const seatTotal = seats.reduce((s, x) => s + x.price, 0);
  const concessions = items.map(([id, qty]) => ({ id, name: C.CONCESSIONS[id].name, qty, subtotal: C.CONCESSIONS[id].price * qty }));
  const foodTotal = concessions.reduce((s, x) => s + x.subtotal, 0);
  const subtotal = seatTotal + foodTotal;
  // ส่วนลด (โค้ด สมาชิก คูปอง) คำนวณที่หน้าเว็บ — เซิร์ฟเวอร์ยอมรับยอดที่อยู่ระหว่าง 0 ถึงราคาเต็มเท่านั้น
  let totalPaid = Math.round(Number(b.totalPaid));
  if (!Number.isFinite(totalPaid)) totalPaid = subtotal;
  if (totalPaid < 0 || totalPaid > subtotal) throw new HttpError(400, 'ยอดชำระไม่ถูกต้อง กรุณาลองใหม่');

  const seed = `${movieId}-${branchId}-${dateId}-${time}`;
  const bookingId = 'MJ-' + randomCode(6);

  const ticket = transaction(() => {
    cleanupHolds();
    const base = C.baselineBooked(seed);
    const taken = new Set(db.prepare('SELECT seat_id FROM seats_taken WHERE seed = ?').all(seed).map(r => r.seat_id));
    const others = new Set(db.prepare('SELECT seat_id FROM seat_holds WHERE seed = ? AND holder != ?').all(seed, req.holder).map(r => r.seat_id));
    const conflicts = seatIds.filter(s => base.has(s) || taken.has(s) || others.has(s));
    if (conflicts.length) throw new HttpError(409, `ที่นั่ง ${conflicts.join(', ')} เพิ่งถูกจองไปแล้ว กรุณาเลือกที่นั่งใหม่`, { conflicts, code: 'SEAT_TAKEN' });

    const stock = stockOf(branchId);
    const short = items.filter(([id, q]) => q > stock[id]);
    if (short.length) throw new HttpError(409, 'สินค้าบางรายการหมดหรือเหลือไม่พอ กรุณาแก้ไขรายการอาหาร', { code: 'OUT_OF_STOCK', items: short.map(([id]) => id) });
    items.forEach(([id, q]) => setStock(branchId, id, stock[id] - q));

    const client = b.ticket && typeof b.ticket === 'object' ? b.ticket : {};
    const data = {
      ...client,
      bookingId,
      seats,
      concessions,
      totalPaid,
      subtotal,
      buyerEmail: req.user.email,
      buyerName: req.user.name,
      ownerEmail,
      giftMessage: giftEmail ? String(client.giftMessage || '').slice(0, 200) : '',
      showAt: `${dateIso}T${time}:00`,
      bookedAt: new Date().toLocaleString('th-TH'),
      createdAt: nowISO(),
      usedAt: null,
      server: true,
    };
    db.prepare(`INSERT INTO tickets (booking_id, buyer_email, owner_email, seed, movie_id, branch_id, show_at, system, total_paid, data, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(bookingId, req.user.email, ownerEmail, seed, movieId, branchId, data.showAt, system, totalPaid, JSON.stringify(data), data.createdAt);
    const ins = db.prepare('INSERT INTO seats_taken (seed, seat_id, booking_id) VALUES (?, ?, ?)');
    seatIds.forEach(s => ins.run(seed, s, bookingId));
    db.prepare('DELETE FROM seat_holds WHERE seed = ? AND holder = ?').run(seed, req.holder);
    logActivity(req.user.email, 'booking', `จองตั๋ว ${bookingId} (${movieId}) ที่นั่ง ${seatIds.join(', ')} · ${totalPaid} บาท${ownerEmail !== req.user.email ? ` ให้ ${ownerEmail}` : ''}`);
    if (ownerEmail !== req.user.email) logActivity(ownerEmail, 'booking', `ได้รับตั๋วของขวัญ ${bookingId} จาก ${req.user.email}`);
    return data;
  });

  broadcast('seats', { seed, seats: seatIds });
  if (items.length) broadcast('stock', { branchId });
  broadcast('tickets', { emails: [...new Set([req.user.email, ownerEmail])] });
  res.status(201).json({ ticket });
}));

// ---------------------------------------------------------------------------
// Tickets & secure QR
// ---------------------------------------------------------------------------
function rowToTicket(r) {
  const t = JSON.parse(r.data);
  t.usedAt = r.used_at || null;
  return t;
}

app.get('/api/tickets/mine', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM tickets WHERE owner_email = ? OR buyer_email = ? ORDER BY created_at DESC').all(req.user.email, req.user.email);
  res.json({ tickets: rows.map(rowToTicket) });
});

const ownerTag = (email) => crypto.createHash('sha256').update('owner:' + email).digest('hex').slice(0, 8);
const qrSig = (payload) => crypto.createHmac('sha256', TICKET_SECRET).update(payload).digest('hex').slice(0, 16);
const currentWindow = () => Math.floor(Date.now() / QR_WINDOW_MS);

// QR ขอได้เฉพาะเจ้าของตั๋ว และเปลี่ยนทุก 30 วินาที
app.get('/api/tickets/:id/qr', requireAuth, (req, res, next) => {
  const r = db.prepare('SELECT * FROM tickets WHERE booking_id = ?').get(req.params.id);
  if (!r) return next(new HttpError(404, 'ไม่พบตั๋ว'));
  if (r.owner_email !== req.user.email) return next(new HttpError(403, 'QR แสดงได้เฉพาะเจ้าของตั๋ว'));
  if (r.used_at) return next(new HttpError(410, 'ตั๋วนี้ใช้งานแล้ว'));
  const win = currentWindow();
  const payload = `${r.booking_id}.${ownerTag(r.owner_email)}.${win}`;
  res.json({ token: `MCT1.${payload}.${qrSig(payload)}`, window: win, expiresAt: (win + 1) * QR_WINDOW_MS });
});

function scanResult(res, staffEmail, out) {
  db.prepare('INSERT INTO scan_log (booking_id, result, message, scanned_by, at) VALUES (?, ?, ?, ?, ?)')
    .run(out.ticket ? out.ticket.bookingId : null, out.ok ? 'ok' : out.reason, out.msg || 'ผ่าน', staffEmail, nowISO());
  res.json(out);
}

app.post('/api/scan', requireAuth, requireStaff, wrap((req, res) => {
  const token = String(req.body.token || '').trim();
  const parts = token.split('.');
  if (parts.length !== 5 || parts[0] !== 'MCT1') return scanResult(res, req.user.email, { ok: false, reason: 'invalid', msg: 'QR นี้ไม่ใช่ E-Ticket ของระบบ' });
  const [, bookingId, owner, winStr, sig] = parts;
  const win = Number(winStr);
  if (!Number.isInteger(win) || !safeEqual(qrSig(`${bookingId}.${owner}.${win}`), sig)) {
    return scanResult(res, req.user.email, { ok: false, reason: 'forged', msg: 'ลายเซ็นดิจิทัลไม่ถูกต้อง — QR ถูกแก้ไขหรือปลอมแปลง' });
  }
  const nowWin = currentWindow();
  if (win > nowWin + 1) return scanResult(res, req.user.email, { ok: false, reason: 'invalid', msg: 'เวลาใน QR ไม่ถูกต้อง' });
  if (nowWin - win > 1) {
    const mins = Math.max(1, Math.round(((nowWin - win) * QR_WINDOW_MS) / 60000));
    return scanResult(res, req.user.email, { ok: false, reason: 'expired', msg: `QR หมดอายุแล้ว (สร้างเมื่อประมาณ ${mins} นาทีก่อน) — น่าจะเป็นภาพแคปหน้าจอหรือภาพที่ส่งต่อมา ให้ลูกค้าเปิด QR สดจากบัญชีของตัวเอง` });
  }

  const out = transaction(() => {
    const r = db.prepare('SELECT * FROM tickets WHERE booking_id = ?').get(bookingId);
    if (!r) return { ok: false, reason: 'notfound', msg: `ไม่พบตั๋วรหัส ${bookingId} ในระบบ` };
    const ticket = rowToTicket(r);
    if (ownerTag(r.owner_email) !== owner) return { ok: false, reason: 'owner', msg: 'QR ไม่ตรงกับเจ้าของตั๋ว — อาจมีการโอนตั๋วโดยไม่ได้รับอนุญาต', ticket };
    if (r.used_at) return { ok: false, reason: 'used', msg: `ตั๋วนี้ถูกสแกนใช้แล้วเมื่อ ${new Date(r.used_at).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} — ห้ามเข้าซ้ำ`, ticket };
    const start = new Date(r.show_at).getTime();
    const durMin = parseInt(ticket.movie && ticket.movie.duration, 10) || 150;
    if (Date.now() > start + durMin * 60000) return { ok: false, reason: 'past', msg: 'รอบฉายของตั๋วนี้จบไปแล้ว', ticket };
    let warning = '';
    if (start - Date.now() > 30 * 60000) warning = `หมายเหตุ: ยังไม่ถึงเวลาเข้าโรงตามปกติ (ฉาย ${ticket.showtime ? ticket.showtime.time : ''} น.)`;
    const usedAt = nowISO();
    db.prepare('UPDATE tickets SET used_at = ? WHERE booking_id = ?').run(usedAt, bookingId);
    logActivity(r.owner_email, 'booking', `สแกนตั๋ว ${bookingId} เข้าชม`);
    ticket.usedAt = usedAt;
    ticket.usedBy = 'staff-gate';
    return { ok: true, ticket, warning };
  });
  if (out.ok) broadcast('tickets', { emails: [out.ticket.ownerEmail, out.ticket.buyerEmail] });
  scanResult(res, req.user.email, out);
}));

app.get('/api/scan/log', requireAuth, requireStaff, (req, res) => {
  res.json({ log: db.prepare('SELECT * FROM scan_log ORDER BY id DESC LIMIT 50').all() });
});

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------
function rowToReview(r) {
  return { id: r.id, email: r.email, name: r.name, feeling: r.feeling, stars: r.stars, text: r.text, likes: JSON.parse(r.likes), verified: !!r.verified, createdAt: r.created_at, updatedAt: r.updated_at || undefined };
}

app.get('/api/reviews', (req, res) => {
  const out = {};
  db.prepare('SELECT * FROM reviews ORDER BY created_at DESC').all().forEach(r => { (out[r.movie_id] = out[r.movie_id] || []).push(rowToReview(r)); });
  res.json({ reviews: out });
});

app.put('/api/reviews/:movieId', requireAuth, wrap((req, res) => {
  const movieId = req.params.movieId;
  if (!C.MOVIES[movieId]) throw new HttpError(404, 'ไม่พบภาพยนตร์');
  const feeling = String(req.body.feeling || '');
  const stars = Math.round(Number(req.body.stars));
  const text = String(req.body.text || '').trim().slice(0, 500);
  if (!feeling || feeling.length > 20) throw new HttpError(400, 'เลือกอีโมจิที่ตรงกับความรู้สึกของคุณ');
  if (!(stars >= 1 && stars <= 5)) throw new HttpError(400, 'ให้คะแนนดาวก่อนส่งรีวิว');
  if (text.length < 5) throw new HttpError(400, 'เขียนความรู้สึกอย่างน้อย 5 ตัวอักษร');
  const verified = db.prepare('SELECT 1 FROM tickets WHERE movie_id = ? AND owner_email = ? LIMIT 1').get(movieId, req.user.email) ? 1 : 0;
  const existing = db.prepare('SELECT * FROM reviews WHERE movie_id = ? AND email = ?').get(movieId, req.user.email);
  if (existing) {
    db.prepare('UPDATE reviews SET feeling = ?, stars = ?, text = ?, verified = ?, updated_at = ? WHERE id = ?').run(feeling, stars, text, verified, nowISO(), existing.id);
  } else {
    db.prepare('INSERT INTO reviews (id, movie_id, email, name, feeling, stars, text, verified, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(randomCode(8), movieId, req.user.email, req.user.name, feeling, stars, text, verified, nowISO());
  }
  broadcast('reviews', { movieId });
  res.json({ review: rowToReview(db.prepare('SELECT * FROM reviews WHERE movie_id = ? AND email = ?').get(movieId, req.user.email)) });
}));

app.delete('/api/reviews/:movieId', requireAuth, (req, res) => {
  db.prepare('DELETE FROM reviews WHERE movie_id = ? AND email = ?').run(req.params.movieId, req.user.email);
  broadcast('reviews', { movieId: req.params.movieId });
  res.json({ ok: true });
});

app.post('/api/reviews/:movieId/:id/like', requireAuth, wrap((req, res) => {
  const r = db.prepare('SELECT * FROM reviews WHERE id = ? AND movie_id = ?').get(req.params.id, req.params.movieId);
  if (!r) throw new HttpError(404, 'ไม่พบรีวิว');
  if (r.email === req.user.email) throw new HttpError(400, 'ไม่สามารถกดถูกใจรีวิวของตัวเองได้');
  let likes = JSON.parse(r.likes);
  likes = likes.includes(req.user.email) ? likes.filter(e => e !== req.user.email) : [...likes, req.user.email];
  db.prepare('UPDATE reviews SET likes = ? WHERE id = ?').run(JSON.stringify(likes), r.id);
  broadcast('reviews', { movieId: req.params.movieId });
  res.json({ likes });
}));

// ---------------------------------------------------------------------------
// Activity (ประวัติฝั่งเซิร์ฟเวอร์)
// ---------------------------------------------------------------------------
app.get('/api/activity', requireAuth, (req, res) => {
  res.json({ activity: db.prepare('SELECT type, detail, at FROM activity WHERE email = ? ORDER BY id DESC LIMIT 100').all(req.user.email) });
});

// ---------------------------------------------------------------------------
// Real-time stream
// ---------------------------------------------------------------------------
app.get('/api/stream', (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  res.write('retry: 3000\n\n');
  streams.add(res);
  req.on('close', () => streams.delete(res));
});

// ---------------------------------------------------------------------------
// Static front-end
// ---------------------------------------------------------------------------
app.use('/api', (req, res, next) => next(new HttpError(404, 'ไม่พบ API นี้')));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

// Errors
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message, ...err.extra });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'ข้อมูลที่ส่งมาไม่ถูกต้อง' });
  console.error(err);
  res.status(500).json({ error: 'เกิดข้อผิดพลาดในเซิร์ฟเวอร์' });
});

// ล้างข้อมูลหมดอายุทุก 5 นาที
setInterval(() => {
  cleanupHolds();
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());
}, 5 * 60000).unref();

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n  🎬 Major Cinema พร้อมใช้งานที่  http://localhost:${PORT}\n`);
  });
}

module.exports = app;
