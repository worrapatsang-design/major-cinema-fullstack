# ฐานข้อมูล Major Cinema

ฐานข้อมูล **SQLite** มี 9 ตาราง ไฟล์จริงอยู่ที่ `data/cinema.db` (เซิร์ฟเวอร์สร้างให้อัตโนมัติจาก `server/db.js`)

- [`schema.sql`](schema.sql) — คำสั่งสร้างตารางทั้งหมด + ข้อมูลตัวอย่าง + คำสั่งที่ระบบใช้จริง + คำสั่งสรุปรายงาน

## ER Diagram

```mermaid
erDiagram
    users ||--o{ sessions : "ล็อกอิน"
    users ||--o{ tickets : "ซื้อ (buyer_email)"
    users ||--o{ tickets : "เป็นเจ้าของ (owner_email)"
    tickets ||--|{ seats_taken : "จองที่นั่ง"
    tickets ||--o{ scan_log : "ถูกสแกน"
    users ||--o{ reviews : "เขียนรีวิว"
    users ||--o{ activity : "ทำรายการ"

    users {
        TEXT email PK
        TEXT name
        TEXT salt
        TEXT hash
        TEXT role
        TEXT created_at
    }
    sessions {
        TEXT token PK
        TEXT email FK
        INTEGER expires_at
    }
    tickets {
        TEXT booking_id PK
        TEXT buyer_email FK
        TEXT owner_email FK
        TEXT seed
        TEXT movie_id
        TEXT branch_id
        TEXT show_at
        TEXT system
        INTEGER total_paid
        TEXT data
        TEXT created_at
        TEXT used_at
    }
    seats_taken {
        TEXT seed PK
        TEXT seat_id PK
        TEXT booking_id FK
    }
    seat_holds {
        TEXT seed PK
        TEXT seat_id PK
        TEXT holder
        INTEGER expires_at
    }
    stock {
        TEXT day PK
        TEXT branch_id PK
        TEXT item_id PK
        INTEGER qty
    }
    reviews {
        TEXT id PK
        TEXT movie_id
        TEXT email FK
        TEXT name
        TEXT feeling
        INTEGER stars
        TEXT text
        TEXT likes
        INTEGER verified
        TEXT created_at
        TEXT updated_at
    }
    scan_log {
        INTEGER id PK
        TEXT booking_id FK
        TEXT result
        TEXT message
        TEXT scanned_by
        TEXT at
    }
    activity {
        INTEGER id PK
        TEXT email FK
        TEXT type
        TEXT detail
        TEXT at
    }
```

> แผนภาพนี้แสดงผลอัตโนมัติบน GitHub ใน VS Code ติดตั้งส่วนขยาย "Markdown Preview Mermaid Support" แล้วกด `Ctrl+Shift+V`

**อ่านสัญลักษณ์:** `||--o{` = หนึ่งต่อหลาย (มีได้ 0 แถวขึ้นไป) · `||--|{` = หนึ่งต่อหลาย (ต้องมีอย่างน้อย 1 แถว) · `PK` = Primary Key · `FK` = Foreign Key

## ตารางทั้งหมด

| ตาราง | เก็บอะไร | Primary Key | ความสัมพันธ์ |
|---|---|---|---|
| `users` | บัญชีผู้ใช้ (รหัสผ่านเข้ารหัสแบบ scrypt) | `email` | — |
| `sessions` | การล็อกอิน (token ใน cookie) | `token` | `email` → `users` (บังคับด้วย FK, ลบผู้ใช้แล้ว session ถูกลบตาม) |
| `tickets` | ตั๋วที่จองสำเร็จ | `booking_id` | `buyer_email`, `owner_email` → `users` |
| `seats_taken` | ที่นั่งที่ขายแล้ว | `(seed, seat_id)` | `booking_id` → `tickets` (บังคับด้วย FK) |
| `seat_holds` | ที่นั่งที่พักไว้ 10 นาที | `(seed, seat_id)` | — (ข้อมูลชั่วคราว) |
| `stock` | สต็อกอาหารต่อวัน ต่อสาขา | `(day, branch_id, item_id)` | — |
| `reviews` | รีวิวหนัง | `id` (+ `UNIQUE(movie_id, email)`) | `email` → `users` |
| `scan_log` | ประวัติการสแกนตั๋ว | `id` | `booking_id` → `tickets` |
| `activity` | ประวัติการทำรายการ | `id` | `email` → `users` |

หมายเหตุ: `owner_email` ไม่ได้บังคับด้วย Foreign Key เพราะซื้อตั๋วให้เพื่อนที่ยังไม่ได้สมัครสมาชิกได้ (เพื่อนสมัครทีหลังด้วย Gmail นั้นก็เห็นตั๋ว)

## จุดออกแบบที่สำคัญ

1. **ที่นั่งไม่ขายซ้ำ** — `seats_taken` ใช้ `PRIMARY KEY (seed, seat_id)` ฐานข้อมูลเองไม่ยอมให้ที่นั่งเดียวกันในรอบเดียวกันมี 2 แถว
2. **จองแบบ Transaction** — บันทึกตั๋ว + ล็อกที่นั่ง + ตัดสต็อก อยู่ใน `BEGIN ... COMMIT` ถ้าขั้นไหนผิดพลาดจะ `ROLLBACK` ทั้งหมด ไม่มีกรณีจ่ายเงินแล้วไม่ได้ที่นั่ง
3. **รีวิวคนละครั้ง** — `UNIQUE (movie_id, email)` กัน 1 คนรีวิวหนังเรื่องเดียวซ้ำหลายครั้ง
4. **รหัสผ่านปลอดภัย** — เก็บแค่ `salt` + `hash` ไม่มีรหัสผ่านจริงในฐานข้อมูล
5. **กัน SQL Injection** — ทุกคำสั่งในโค้ดส่งค่าผ่าน `?` (prepared statement) ไม่ต่อข้อความ SQL เอง
6. **Index** — `idx_tickets_owner`, `idx_tickets_buyer`, `idx_activity_email` ทำให้ค้น "ตั๋วของฉัน" และประวัติได้เร็ว
