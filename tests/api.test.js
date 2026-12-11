// ทดสอบ API อัตโนมัติ: npm test  (ใช้ฐานข้อมูลชั่วคราว ไม่กระทบข้อมูลจริง)
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'mc-test-'));
const app = require('../server/index.js');
const C = require('../server/catalog.js');
const SEED = 'ramayana-b1-day-0-23:59';
const FREE = C.ALL_SEAT_IDS.filter(id => /^[HGFE]/.test(id) && !C.baselineBooked(SEED).has(id)); // ที่นั่ง Normal ที่ยังว่าง
let server, base, cookie = '';

async function call(p, opts = {}) {
  const res = await fetch(base + p, {
    method: opts.method || (opts.body ? 'POST' : 'GET'),
    headers: { 'Content-Type': 'application/json', 'X-Client-Id': opts.cid || 'tab-a', Cookie: cookie },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const sc = res.headers.get('set-cookie');
  if (sc) cookie = sc.split(';')[0];
  return { status: res.status, body: await res.json() };
}

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const booking = (extra = {}) => ({ movieId: 'ramayana', branchId: 'b1', dateId: 'day-0', dateIso: today(), time: '23:59', system: 'IMAX', seats: [FREE[0], FREE[1]], cart: { c1: 1 }, totalPaid: 1090, ...extra });

before(() => new Promise(r => { server = app.listen(0, () => { base = `http://localhost:${server.address().port}/api`; r(); }); }));
after(() => server.close());

test('สมัครสมาชิกและล็อกอิน', async () => {
  const r = await call('/auth/register', { body: { email: 'a@test.local', name: 'Tester', password: 'abc12345' } });
  assert.strictEqual(r.status, 201);
  assert.match(cookie, /^sid=/);
  assert.strictEqual((await call('/auth/me')).body.user.email, 'a@test.local');
});

test('ไม่ยอมรับยอดชำระที่มากกว่าราคาจริง', async () => {
  assert.strictEqual((await call('/bookings', { body: booking({ totalPaid: 99999 }) })).status, 400);
});

test('ที่นั่งที่คนอื่นพักไว้ จองไม่ได้', async () => {
  const h = await call('/holds', { body: { seed: SEED, seats: [FREE[2]] }, cid: 'tab-b' });
  assert.strictEqual(h.status, 200);
  const r = await call('/bookings', { body: booking({ seats: [FREE[2]], cart: {}, totalPaid: 350 }) });
  assert.strictEqual(r.status, 409);
});

test('จองตั๋ว → QR สแกนได้ครั้งเดียว และ QR ปลอมถูกปฏิเสธ', async () => {
  const r = await call('/bookings', { body: booking() });
  assert.strictEqual(r.status, 201);
  const id = r.body.ticket.bookingId;
  assert.strictEqual((await call('/bookings', { body: booking({ seats: [FREE[0]], cart: {}, totalPaid: 350 }) })).status, 409);
  const { token } = (await call(`/tickets/${id}/qr`)).body;
  const forged = token.slice(0, -1) + (token.endsWith('0') ? '1' : '0');
  assert.strictEqual((await call('/scan', { body: { token: forged } })).body.reason, 'forged');
  assert.strictEqual((await call('/scan', { body: { token } })).body.ok, true);
  assert.strictEqual((await call('/scan', { body: { token } })).body.reason, 'used');
});

test('สต็อกลดลงหลังจอง', async () => {
  assert.strictEqual((await call('/stock')).body.branches.b1.c1, 39);
});
