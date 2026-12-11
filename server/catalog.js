// ข้อมูลอ้างอิงฝั่งเซิร์ฟเวอร์ — ต้องตรงกับฝั่งหน้าเว็บ (public/index.html)
// ใช้ตรวจสอบและคำนวณราคาใหม่ทุกครั้ง ไม่เชื่อราคาที่ส่งมาจากเบราว์เซอร์

const MOVIES = {
  'ramayana': ['IMAX', '4DX', 'Screen X', 'Normal'],
  'tootsie-doomsday': ['Normal'],
  'godzilla-minus-zero': ['IMAX', '4DX', 'Screen X', 'Normal'],
  'the-mage': ['Normal'],
  'tee-yod-saming': ['IMAX', '4DX', 'Normal'],
  'the-cat-in-the-hat': ['4DX', 'Normal'],
  'how-to-rob-a-bank': ['IMAX', 'Screen X', 'Normal'],
  'ebenezer': ['Screen X', 'Normal'],
  'victorian-psycho': ['Normal'],
  'paper-tiger': ['Normal'],
  'hunger-games-sunrise': ['IMAX', '4DX', 'Screen X', 'Normal'],
  'cliff-booth': ['IMAX'],
  'hexed': ['4DX', 'Normal'],
  'focker-in-law': ['Normal'],
  'violent-night-2': ['4DX', 'Normal'],
  'avengers-doomsday': ['IMAX', '4DX', 'Screen X', 'Normal'],
  'dune-part-three': ['IMAX', 'Normal'],
};

const BRANCHES = ['b1', 'b2', 'b3', 'b4', 'b5'];

const FORMAT_SURCHARGE = { 'Normal': 0, 'Screen X': 80, 'IMAX': 130, '4DX': 180 };

// ราคาอาหาร (บาท) และสต็อกเริ่มต้นต่อสาขาต่อวัน
const CONCESSIONS = {
  c1: { name: 'Super Size Gold Bucket Set', price: 390, stock: 40 },
  c2: { name: 'Dune Sandworm Limited Bucket', price: 550, stock: 12 },
  c3: { name: 'Couple Sweet Combo', price: 290, stock: 50 },
  c4: { name: 'Solo Snack Box', price: 180, stock: 60 },
  c5: { name: 'น้ำอัดลมขนาดใหญ่พิเศษ (Soft Drink 44 oz.)', price: 95, stock: 120 },
  c6: { name: 'น้ำแร่ธรรมชาติ (Mineral Water 500 ml.)', price: 45, stock: 150 },
};
const MAX_CONCESSION_ITEMS = 10;
const MAX_SEATS = 8;

const NORMAL_ROWS = ['H', 'G', 'F', 'E'];
const HONEYMOON_ROWS = ['D', 'C', 'B'];
const ALL_ROWS = ['H', 'G', 'F', 'E', 'D', 'C', 'B'];
const VIP_SEATS = ['A1-A2', 'A3-A4', 'A5-A6'];
const ALL_SEAT_IDS = [...ALL_ROWS.flatMap(r => Array.from({ length: 12 }, (_, i) => `${r}${i + 1}`)), ...VIP_SEATS];
const SEAT_SET = new Set(ALL_SEAT_IDS);

// ราคาที่นั่งตามแถว + ค่าระบบฉาย
function seatInfo(seatId, system) {
  const sc = FORMAT_SURCHARGE[system] || 0;
  if (VIP_SEATS.includes(seatId)) return { id: seatId, type: 'Opera VIP (คู่)', price: 900 + sc * 2 };
  const row = seatId[0];
  if (NORMAL_ROWS.includes(row)) return { id: seatId, type: 'Normal', price: 220 + sc };
  if (HONEYMOON_ROWS.includes(row)) return { id: seatId, type: 'Honeymoon', price: 260 + sc };
  return null;
}

// ที่นั่งที่ "ขายไปแล้วก่อนเปิดระบบ" — สูตรเดียวกับ generateBookedSeats() ในหน้าเว็บทุกตัวอักษร
function baselineBooked(seedStr) {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = ((hash << 5) - hash) + seedStr.charCodeAt(i);
    hash |= 0;
  }
  const booked = new Set();
  ALL_ROWS.forEach((r, rIdx) => {
    for (let c = 1; c <= 12; c++) {
      const val = Math.abs((hash + rIdx * 17 + c * 31) % 100);
      if (val < 28) booked.add(`${r}${c}`);
    }
  });
  if (Math.abs(hash % 3) === 0) booked.add('A1-A2');
  return booked;
}

const PROMO_CODES = ['MAJOR100', 'VIP50', 'POP20', 'STUDENT50'];

module.exports = {
  MOVIES, BRANCHES, FORMAT_SURCHARGE, CONCESSIONS, MAX_CONCESSION_ITEMS, MAX_SEATS,
  ALL_SEAT_IDS, SEAT_SET, seatInfo, baselineBooked, PROMO_CODES,
};
