// ฐานข้อมูล SQLite (ใช้ node:sqlite ที่มากับ Node.js 22.5+ ไม่ต้องติดตั้งเพิ่ม)
const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_FILE = process.env.DB_FILE || path.join(DATA_DIR, 'cinema.db');

const db = new DatabaseSync(DB_FILE);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    email       TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    salt        TEXT NOT NULL,
    hash        TEXT NOT NULL,
    role        TEXT NOT NULL DEFAULT 'customer',
    created_at  TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token       TEXT PRIMARY KEY,
    email       TEXT NOT NULL REFERENCES users(email) ON DELETE CASCADE,
    expires_at  INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS tickets (
    booking_id   TEXT PRIMARY KEY,
    buyer_email  TEXT NOT NULL,
    owner_email  TEXT NOT NULL,
    seed         TEXT NOT NULL,
    movie_id     TEXT NOT NULL,
    branch_id    TEXT NOT NULL,
    show_at      TEXT NOT NULL,
    system       TEXT NOT NULL,
    total_paid   INTEGER NOT NULL,
    data         TEXT NOT NULL,
    created_at   TEXT NOT NULL,
    used_at      TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_tickets_owner ON tickets(owner_email);
  CREATE INDEX IF NOT EXISTS idx_tickets_buyer ON tickets(buyer_email);

  CREATE TABLE IF NOT EXISTS seats_taken (
    seed        TEXT NOT NULL,
    seat_id     TEXT NOT NULL,
    booking_id  TEXT NOT NULL REFERENCES tickets(booking_id) ON DELETE CASCADE,
    PRIMARY KEY (seed, seat_id)
  );

  CREATE TABLE IF NOT EXISTS seat_holds (
    seed        TEXT NOT NULL,
    seat_id     TEXT NOT NULL,
    holder      TEXT NOT NULL,
    expires_at  INTEGER NOT NULL,
    PRIMARY KEY (seed, seat_id)
  );

  CREATE TABLE IF NOT EXISTS stock (
    day        TEXT NOT NULL,
    branch_id  TEXT NOT NULL,
    item_id    TEXT NOT NULL,
    qty        INTEGER NOT NULL,
    PRIMARY KEY (day, branch_id, item_id)
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id          TEXT PRIMARY KEY,
    movie_id    TEXT NOT NULL,
    email       TEXT NOT NULL,
    name        TEXT NOT NULL,
    feeling     TEXT NOT NULL,
    stars       INTEGER NOT NULL,
    text        TEXT NOT NULL,
    likes       TEXT NOT NULL DEFAULT '[]',
    verified    INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL,
    updated_at  TEXT,
    UNIQUE (movie_id, email)
  );

  CREATE TABLE IF NOT EXISTS scan_log (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id  TEXT,
    result      TEXT NOT NULL,
    message     TEXT NOT NULL,
    scanned_by  TEXT,
    at          TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS activity (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    email   TEXT NOT NULL,
    type    TEXT NOT NULL,
    detail  TEXT NOT NULL,
    at      TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_activity_email ON activity(email);
`);

// ทำหลายคำสั่งให้สำเร็จพร้อมกันหรือยกเลิกทั้งหมด
function transaction(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const out = fn();
    db.exec('COMMIT');
    return out;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

module.exports = { db, transaction, DATA_DIR, DB_FILE };
