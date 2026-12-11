// โหลดค่าจากไฟล์ .env (ถ้ามี) แบบง่าย ๆ ไม่ต้องติดตั้งแพ็กเกจเพิ่ม
const fs = require('node:fs');
const path = require('node:path');
const file = path.join(__dirname, '..', '.env');
if (fs.existsSync(file)) {
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
