-- =============================================================================
-- Major Cinema — โครงสร้างฐานข้อมูล (SQLite)
-- ระบบจองตั๋วภาพยนตร์ออนไลน์ (โปรเจคสาธิตเพื่อการศึกษา)
--
-- ไฟล์นี้ตรงกับที่เซิร์ฟเวอร์สร้างจริงใน server/db.js
-- ทดลองรันได้: เปิดไฟล์ data/cinema.db ด้วย SQLite แล้วรันทีละส่วน
-- หรือใช้คำสั่ง  sqlite3 test.db < database/schema.sql
--
-- สารบัญ
--   ส่วนที่ 1  สร้างตาราง (9 ตาราง)
--   ส่วนที่ 2  ข้อมูลตัวอย่าง
--   ส่วนที่ 3  คำสั่งที่ระบบใช้จริง
--   ส่วนที่ 4  คำสั่งสรุปรายงาน
-- =============================================================================

PRAGMA foreign_keys = ON;   -- เปิดการตรวจ Foreign Key (SQLite ปิดไว้เป็นค่าเริ่มต้น)


-- =============================================================================
-- ส่วนที่ 1  สร้างตาราง
-- =============================================================================

-- 1) users — บัญชีผู้ใช้
--    รหัสผ่านไม่ได้เก็บตรง ๆ: เก็บ salt (ค่าสุ่ม) + hash (ผลการเข้ารหัสแบบ scrypt)
CREATE TABLE IF NOT EXISTS users (
  email       TEXT PRIMARY KEY,                    -- อีเมล ใช้เป็นรหัสผู้ใช้ (ไม่ซ้ำ)
  name        TEXT NOT NULL,                       -- ชื่อที่แสดง
  salt        TEXT NOT NULL,                       -- ค่าสุ่มสำหรับเข้ารหัสรหัสผ่าน
  hash        TEXT NOT NULL,                       -- รหัสผ่านที่เข้ารหัสแล้ว
  role        TEXT NOT NULL DEFAULT 'customer',    -- customer = ลูกค้า, staff = พนักงาน
  created_at  TEXT NOT NULL                        -- วันเวลาที่สมัคร (ISO 8601)
);

-- 2) sessions — การล็อกอิน (token เก็บใน cookie ของเบราว์เซอร์)
--    ลบผู้ใช้ → session ของคนนั้นถูกลบตาม (ON DELETE CASCADE)
CREATE TABLE IF NOT EXISTS sessions (
  token       TEXT PRIMARY KEY,                    -- รหัสสุ่ม 64 ตัวอักษร
  email       TEXT NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  expires_at  INTEGER NOT NULL                     -- เวลาหมดอายุ (มิลลิวินาที)
);

-- 3) tickets — ตั๋วที่จองสำเร็จ
--    buyer_email = คนจ่ายเงิน, owner_email = คนใช้ตั๋ว (ต่างกันเมื่อซื้อให้เพื่อน)
CREATE TABLE IF NOT EXISTS tickets (
  booking_id   TEXT PRIMARY KEY,                   -- รหัสการจอง เช่น MJ-9QHMZ6
  buyer_email  TEXT NOT NULL,                      -- ผู้ซื้อ
  owner_email  TEXT NOT NULL,                      -- เจ้าของตั๋ว (คนที่สแกน QR เข้าโรงได้)
  seed         TEXT NOT NULL,                      -- รหัสรอบฉาย: หนัง-สาขา-วัน-เวลา
  movie_id     TEXT NOT NULL,                      -- รหัสหนัง เช่น ramayana
  branch_id    TEXT NOT NULL,                      -- รหัสสาขา เช่น b1
  show_at      TEXT NOT NULL,                      -- วันเวลาฉาย
  system       TEXT NOT NULL,                      -- ระบบฉาย: Normal / Screen X / IMAX / 4DX
  total_paid   INTEGER NOT NULL,                   -- ยอดที่จ่ายจริง (บาท)
  data         TEXT NOT NULL,                      -- รายละเอียดทั้งหมด (JSON): ที่นั่ง อาหาร ฯลฯ
  created_at   TEXT NOT NULL,                      -- เวลาที่จอง
  used_at      TEXT                                -- เวลาสแกนเข้าโรง (NULL = ยังไม่ได้ใช้)
);
CREATE INDEX IF NOT EXISTS idx_tickets_owner ON tickets(owner_email);   -- ค้นหา "ตั๋วของฉัน" ได้เร็ว
CREATE INDEX IF NOT EXISTS idx_tickets_buyer ON tickets(buyer_email);

-- 4) seats_taken — ที่นั่งที่ขายแล้ว
--    PRIMARY KEY (seed, seat_id) = ที่นั่งเดียวกันในรอบเดียวกัน มีได้แถวเดียว → ขายซ้ำไม่ได้
CREATE TABLE IF NOT EXISTS seats_taken (
  seed        TEXT NOT NULL,                       -- รอบฉาย
  seat_id     TEXT NOT NULL,                       -- ที่นั่ง เช่น H1, A1-A2
  booking_id  TEXT NOT NULL REFERENCES tickets(booking_id) ON DELETE CASCADE,
  PRIMARY KEY (seed, seat_id)
);

-- 5) seat_holds — ที่นั่งที่ลูกค้ากำลังเลือก (พักไว้ 10 นาที ระหว่างชำระเงิน)
CREATE TABLE IF NOT EXISTS seat_holds (
  seed        TEXT NOT NULL,
  seat_id     TEXT NOT NULL,
  holder      TEXT NOT NULL,                       -- ใครพักไว้ (รหัสแท็บเบราว์เซอร์)
  expires_at  INTEGER NOT NULL,                    -- หมดเวลาพัก (มิลลิวินาที)
  PRIMARY KEY (seed, seat_id)
);

-- 6) stock — สต็อกป๊อปคอร์นและเครื่องดื่ม แยกตามวันและสาขา
--    ไม่มีแถวของวันนี้ = ใช้ค่าเริ่มต้น (เติมใหม่ทุกวันอัตโนมัติ)
CREATE TABLE IF NOT EXISTS stock (
  day        TEXT NOT NULL,                        -- วันที่ เช่น 2026-12-11
  branch_id  TEXT NOT NULL,                        -- สาขา
  item_id    TEXT NOT NULL,                        -- สินค้า c1–c6
  qty        INTEGER NOT NULL,                     -- จำนวนคงเหลือ
  PRIMARY KEY (day, branch_id, item_id)
);

-- 7) reviews — รีวิวและความรู้สึกต่อหนัง
--    UNIQUE (movie_id, email) = 1 คน รีวิวหนัง 1 เรื่องได้ครั้งเดียว (แก้ไขได้)
CREATE TABLE IF NOT EXISTS reviews (
  id          TEXT PRIMARY KEY,
  movie_id    TEXT NOT NULL,
  email       TEXT NOT NULL,                       -- ผู้เขียน
  name        TEXT NOT NULL,
  feeling     TEXT NOT NULL,                       -- อีโมจิความรู้สึก
  stars       INTEGER NOT NULL,                    -- คะแนน 1–5
  text        TEXT NOT NULL,
  likes       TEXT NOT NULL DEFAULT '[]',          -- อีเมลคนที่กด "มีประโยชน์" (JSON)
  verified    INTEGER NOT NULL DEFAULT 0,          -- 1 = มีตั๋วหนังเรื่องนี้จริง
  created_at  TEXT NOT NULL,
  updated_at  TEXT,
  UNIQUE (movie_id, email)
);

-- 8) scan_log — ประวัติการสแกนตั๋วหน้าโรง (ทั้งผ่านและไม่ผ่าน)
CREATE TABLE IF NOT EXISTS scan_log (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id  TEXT,                                -- NULL ถ้า QR อ่านไม่ได้หรือปลอม
  result      TEXT NOT NULL,                       -- ok / forged / expired / used / ...
  message     TEXT NOT NULL,
  scanned_by  TEXT,                                -- อีเมลพนักงานที่สแกน
  at          TEXT NOT NULL
);

-- 9) activity — ประวัติการทำรายการของผู้ใช้
CREATE TABLE IF NOT EXISTS activity (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  email   TEXT NOT NULL,
  type    TEXT NOT NULL,                           -- account / booking / stock / ...
  detail  TEXT NOT NULL,
  at      TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_activity_email ON activity(email);


-- =============================================================================
-- ส่วนที่ 2  ข้อมูลตัวอย่าง (สำหรับทดลอง — ระบบจริงไม่ได้ใส่ข้อมูลเหล่านี้)
-- =============================================================================

INSERT INTO users (email, name, salt, hash, role, created_at) VALUES
  ('somchai@test.local', 'สมชาย', 'a1b2c3', 'hash-ตัวอย่าง-1', 'customer', '2026-12-01T10:00:00Z'),
  ('suda@test.local',    'สุดา',   'd4e5f6', 'hash-ตัวอย่าง-2', 'customer', '2026-12-02T11:30:00Z'),
  ('staff@test.local',   'พนักงานหน้าโรง', 'g7h8i9', 'hash-ตัวอย่าง-3', 'staff', '2026-12-01T08:00:00Z');

-- สมชายจองตั๋ว 2 ที่นั่ง ดู RAMAYANA ระบบ IMAX
INSERT INTO tickets (booking_id, buyer_email, owner_email, seed, movie_id, branch_id, show_at, system, total_paid, data, created_at) VALUES
  ('MJ-DEMO01', 'somchai@test.local', 'somchai@test.local', 'ramayana-b1-day-0-19:30',
   'ramayana', 'b1', '2026-12-11T19:30:00', 'IMAX', 700, '{"seats":["H5","H6"]}', '2026-12-11T09:00:00Z');
INSERT INTO seats_taken (seed, seat_id, booking_id) VALUES
  ('ramayana-b1-day-0-19:30', 'H5', 'MJ-DEMO01'),
  ('ramayana-b1-day-0-19:30', 'H6', 'MJ-DEMO01');

-- สมชายซื้อตั๋วให้สุดา (ตั๋วของขวัญ: buyer ≠ owner)
INSERT INTO tickets (booking_id, buyer_email, owner_email, seed, movie_id, branch_id, show_at, system, total_paid, data, created_at) VALUES
  ('MJ-DEMO02', 'somchai@test.local', 'suda@test.local', 'the-mage-b2-day-1-20:00',
   'the-mage', 'b2', '2026-12-12T20:00:00', 'Normal', 220, '{"seats":["E3"]}', '2026-12-11T09:15:00Z');
INSERT INTO seats_taken (seed, seat_id, booking_id) VALUES
  ('the-mage-b2-day-1-20:00', 'E3', 'MJ-DEMO02');

INSERT INTO reviews (id, movie_id, email, name, feeling, stars, text, verified, created_at) VALUES
  ('RV000001', 'ramayana', 'somchai@test.local', 'สมชาย', 'wow', 5, 'ภาพอลังการมาก ดู IMAX คุ้ม', 1, '2026-12-11T22:00:00Z');

INSERT INTO stock (day, branch_id, item_id, qty) VALUES
  ('2026-12-11', 'b1', 'c1', 38),
  ('2026-12-11', 'b1', 'c5', 115);


-- =============================================================================
-- ส่วนที่ 3  คำสั่งที่ระบบใช้จริง (อยู่ใน server/index.js)
-- ในโค้ดจริงค่าที่รับจากผู้ใช้จะส่งผ่าน ? เสมอ (กัน SQL Injection)
-- ที่นี่ใส่ค่าตัวอย่างแทน ? เพื่อให้รันดูผลได้ทันที
-- =============================================================================

-- 3.1 สมัครสมาชิก: เช็กอีเมลซ้ำ แล้วเพิ่มผู้ใช้
--     โค้ดจริง: SELECT 1 FROM users WHERE email = ?
SELECT 1 FROM users WHERE email = 'new@test.local';

-- 3.2 ล็อกอิน: ดึง salt + hash มาเทียบกับรหัสที่พิมพ์ (เทียบในโค้ด ไม่ได้เทียบใน SQL)
SELECT email, name, salt, hash FROM users WHERE email = 'somchai@test.local';

-- 3.3 เช็กว่าล็อกอินอยู่ไหม (ทุกคำขอ): หา session ที่ยังไม่หมดอายุ แล้ว JOIN เอาข้อมูลผู้ใช้
SELECT u.email, u.name, u.role
FROM sessions s
JOIN users u ON u.email = s.email
WHERE s.token = 'token-ตัวอย่าง' AND s.expires_at > 1765400000000;

-- 3.4 ดูที่นั่งที่ขายแล้วในรอบฉาย (ใช้วาดผังที่นั่ง)
SELECT seat_id FROM seats_taken WHERE seed = 'ramayana-b1-day-0-19:30';

-- 3.5 จองตั๋ว — ทำเป็น transaction: ทุกคำสั่งสำเร็จพร้อมกัน หรือยกเลิกทั้งหมด
BEGIN;
  -- ก) ตรวจว่าที่นั่งยังว่าง (ถ้าเจอแถว = ถูกจองแล้ว → ROLLBACK)
  SELECT seat_id FROM seats_taken
  WHERE seed = 'ramayana-b1-day-0-19:30' AND seat_id IN ('G7', 'G8');
  -- ข) บันทึกตั๋ว
  INSERT INTO tickets (booking_id, buyer_email, owner_email, seed, movie_id, branch_id, show_at, system, total_paid, data, created_at)
  VALUES ('MJ-DEMO03', 'suda@test.local', 'suda@test.local', 'ramayana-b1-day-0-19:30',
          'ramayana', 'b1', '2026-12-11T19:30:00', 'IMAX', 795, '{"seats":["G7","G8"],"food":{"c5":1}}', '2026-12-11T10:00:00Z');
  -- ค) ล็อกที่นั่ง (ถ้ามีคนจองตัดหน้า PRIMARY KEY จะ error และทั้งหมดถูกยกเลิก)
  INSERT INTO seats_taken (seed, seat_id, booking_id) VALUES
    ('ramayana-b1-day-0-19:30', 'G7', 'MJ-DEMO03'),
    ('ramayana-b1-day-0-19:30', 'G8', 'MJ-DEMO03');
  -- ง) ตัดสต็อกน้ำอัดลม 1 แก้ว (เพิ่มแถวใหม่ หรือแก้แถวเดิมถ้ามีแล้ว)
  INSERT INTO stock (day, branch_id, item_id, qty) VALUES ('2026-12-11', 'b1', 'c5', 114)
  ON CONFLICT (day, branch_id, item_id) DO UPDATE SET qty = excluded.qty;
  -- จ) ปล่อยที่นั่งที่พักไว้
  DELETE FROM seat_holds WHERE seed = 'ramayana-b1-day-0-19:30' AND holder = 'c:แท็บของสุดา';
COMMIT;

-- 3.6 ตั๋วของฉัน: ตั๋วที่เป็นเจ้าของ + ตั๋วที่ซื้อให้คนอื่น
SELECT booking_id, movie_id, show_at, owner_email, total_paid, used_at
FROM tickets
WHERE owner_email = 'somchai@test.local' OR buyer_email = 'somchai@test.local'
ORDER BY created_at DESC;

-- 3.7 สแกน QR เข้าโรง: ทำเครื่องหมายว่าใช้แล้ว (เฉพาะตั๋วที่ยังไม่เคยใช้)
UPDATE tickets SET used_at = '2026-12-11T19:10:00Z'
WHERE booking_id = 'MJ-DEMO01' AND used_at IS NULL;

INSERT INTO scan_log (booking_id, result, message, scanned_by, at)
VALUES ('MJ-DEMO01', 'ok', 'ผ่าน', 'staff@test.local', '2026-12-11T19:10:00Z');

-- 3.8 ล้างที่นั่งที่พักไว้แต่หมดเวลาแล้ว (ระบบรันอัตโนมัติ)
DELETE FROM seat_holds WHERE expires_at <= 1765400000000;

-- 3.9 รีวิวหนัง: เขียนรีวิวเป็นคนที่ซื้อตั๋วจริงไหม → ใช้ติดป้าย "ซื้อตั๋วแล้ว"
SELECT 1 FROM tickets WHERE movie_id = 'ramayana' AND owner_email = 'somchai@test.local' LIMIT 1;


-- =============================================================================
-- ส่วนที่ 4  คำสั่งสรุปรายงาน (ตัวอย่างการใช้ GROUP BY / JOIN / AVG)
-- =============================================================================

-- 4.1 ยอดขายและจำนวนตั๋วของหนังแต่ละเรื่อง
SELECT movie_id,
       COUNT(*)        AS tickets_sold,
       SUM(total_paid) AS revenue_baht
FROM tickets
GROUP BY movie_id
ORDER BY revenue_baht DESC;

-- 4.2 จำนวนที่นั่งที่ขายได้ในแต่ละรอบฉาย
SELECT seed, COUNT(*) AS seats_sold
FROM seats_taken
GROUP BY seed
ORDER BY seats_sold DESC;

-- 4.3 คะแนนรีวิวเฉลี่ยของหนังแต่ละเรื่อง
SELECT movie_id,
       ROUND(AVG(stars), 1) AS avg_stars,
       COUNT(*)             AS review_count
FROM reviews
GROUP BY movie_id;

-- 4.4 ตั๋วของขวัญ: ใครซื้อให้ใคร (JOIN ตาราง users 2 ครั้ง)
SELECT t.booking_id,
       b.name AS buyer,
       o.name AS owner
FROM tickets t
JOIN users b ON b.email = t.buyer_email
JOIN users o ON o.email = t.owner_email
WHERE t.buyer_email <> t.owner_email;

-- 4.5 ตั๋วที่ยังไม่ได้ใช้ และตั๋วที่สแกนเข้าโรงแล้ว
SELECT CASE WHEN used_at IS NULL THEN 'ยังไม่ใช้' ELSE 'ใช้แล้ว' END AS status,
       COUNT(*) AS total
FROM tickets
GROUP BY status;
