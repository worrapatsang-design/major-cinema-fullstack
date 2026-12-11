/* ==========================================================================
   features.js — ระบบเสริมของเว็บไซต์ (โหลดต่อจากสคริปต์หลักใน index.html)
   1. ผู้กำกับและนักแสดง (ข้อมูลจาก TMDB)
   2. คูปองอาหารจากการดูโฆษณาตามรอบเวลา
   3. ระบบบัญชีผู้ใช้ (สมัคร / เข้าสู่ระบบ / ออกจากระบบ)
   4. รีวิวความรู้สึกของผู้ชม + ความคิดเห็นต่อบริการ
   5. สต็อกป๊อปคอร์นและเครื่องดื่ม (แยกสาขา รีเซ็ตทุกวัน)
   6. ซื้อตั๋วให้เพื่อนด้วย Gmail
   7. E-Ticket กันโกง: QR เปลี่ยนทุก 30 วินาที + ลายเซ็นดิจิทัล + สแกนได้ครั้งเดียว
   ข้อมูลทั้งหมดเก็บใน localStorage ของเบราว์เซอร์ (เว็บไซต์สาธิต ไม่มีเซิร์ฟเวอร์)
   ========================================================================== */

// --------------------------------------------------------------------------
// UTILITIES
// --------------------------------------------------------------------------
const LS = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage เต็มหรือถูกปิด */ }
  }
};
const escapeHTML = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toHex = (buf) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
function fnvHex(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16).padStart(8, '0');
}
const randomCode = (len = 6) => Array.from({ length: len }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
const dayKeyOf = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const thaiDateTime = (iso) => new Date(iso).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// --------------------------------------------------------------------------
// 1. CAST & CREW (TMDB)
// --------------------------------------------------------------------------
const TMDB_PROFILE = (file) => `https://image.tmdb.org/t/p/w185/${file}`;
const CREDITS = {
  'ramayana': { directors: ['Nitesh Tiwari'], cast: [['Ranbir Kapoor', 'Prince Rama / Parashurama', 'ymYNHV9luwgyrw17NXHqbOWTQkg.jpg'], ['Yash', "Dashanan 'Ravana'", 'es8St0vl9otL1XAAZJKYmNpL3Wy.jpg'], ['Sai Pallavi', 'Sita', 'qAPdGKUIUEzLibdgVCey7oKvvME.jpg'], ['Ravi Dubey', 'Lakshmana', 'dUhZ0E8nchBkjYV0okWfj4BLxy2.jpg'], ['Arun Govil', 'King Dashrath', 'xgefRNWurCiwyLSlpnDGgfMIF7H.jpg'], ['Shobana', 'Kaikesi', 't6niRFC3xCV6hJSuyC9ACWLSVXu.jpg']] },
  'tootsie-doomsday': { directors: ['Likit Ruangnong'], cast: [['Denkhun Ngamnet', 'Totsapol', '1jgd3u4386xkbsV3iiRnk47f8zv.jpg'], ['Apaporn Nakornsawan', '', 'ydT1VS15GyIu0fAxFr0WJsncytn.jpg'], ['Phutharit Prombandal', 'Somsak', '10Yk8WpgqKMVG9YizwlINinLw3P.jpg'], ['Nichapa Sinjan', 'Saengdao', null], ['Souksavanh Lokhavant', '', null], ['Jitchareeya Boontam', 'Monrudee', null]] },
  'godzilla-minus-zero': { directors: ['Takashi Yamazaki'], cast: [['Ryunosuke Kamiki', 'Kōichi Shikishima', 'ut7ewXjdgUmgkhJ1EtbOo9tbc7s.jpg'], ['Minami Hamabe', 'Noriko Shikishima', 'eQN8N2chINckvQDiNqzDXI0v9vN.jpg'], ['Hidetaka Yoshioka', 'Kenji Noda', 'xWNS6qStVthhWoxmKDfNS729BjJ.jpg'], ['Min Tanaka', 'Kanji Murakami', 'bXmBnejA48Da7LzLdJqTKSVPCwd.jpg'], ['Masami Nagasawa', 'Makoto Aoyama', 'yvHhfDOral1DeyBRSzpxsoHz60t.jpg'], ['Yuki Yamada', 'Shiro Mizushima', '1oRe8UYddBYzyqAjlSwMTIFgg4K.jpg']] },
  'the-mage': { directors: ['Danny Pang Phat', 'Oxide Pang Chun'], cast: [['Josie Ho', '', 'v835PjfpHAId1suZ1LNRj2Cr5fJ.jpg'], ['Carlos Chan Ka-lok', '', 'uCocD9qqMME6ADzKmfaHU6m2eV8.jpg'], ['German Cheung Man-kit', '', 'yq29KpKUQUyyTYaz8JRxyoBKn5O.jpg'], ['Sabrina Ng', '', 'rdlZGUGQ9p3qnyNZD4BFfmSkde2.jpg'], ['Kathy Tong Yee', '', '56SgrLFYEeLa13WApmj9NsbaCpt.jpg'], ['Iman Taheri', '', 'qyTwetMzOzV8Z50Qm3iKZyoYjZ8.jpg']] },
  'tee-yod-saming': { directors: ['Thanadet Pradit', 'Narit Yuvaboon', 'Chalit Krileadmongkon'], cast: [['Nadech Kugimiya', 'Yak', 'w58HrktpHZ7UVGY5SKoJxFkitCy.jpg'], ['Maylada Susri', 'Nampetch', '8yABH08obOp9A2QOKXm1AQEXGcy.jpg'], ['Ongart Cheamcharoenpornkul', 'Sergeant Paphan', 'i3e4IuDngcByoViRZ8HMwNMNdRw.jpg'], ['Sahajak Boonthanakit', 'Major Rit', 'a36MI02S0f11bJZjBoxkZTsUDAK.jpg'], ['Pavarit Mongkolpisit', 'Hunter Chat', 'rtBiRIUekkuYxh4hph2jXb18gM9.jpg'], ['Dan Chupong', 'Lt. Thap', 'hl3Xhzbf5Vpxfx9bcdDPsdlXmWB.jpg']] },
  'the-cat-in-the-hat': { directors: ['Erica Rivinoja', 'Alessandro Carloni'], cast: [['Bill Hader', 'The Cat in the Hat (voice)', 'qyT50vQ9PQIEctE1IxDTEsBKstU.jpg'], ['Xochitl Gomez', 'Gabby (voice)', 'q39DOx44YHrGF1h88R9HxRNZS3.jpg'], ['Tiago Martinez', 'Sebastian (voice)', 'hqbi17NIqvNmBhI2KiazHtdpS8j.jpg'], ['Matt Berry', 'Waffles (voice)', '1UCAuXgzQfeANlLnZFVSuq0OFhR.jpg'], ['Quinta Brunson', 'Sherrie from HR (voice)', '1oEdBc88XAN3Z9n2pdNvH1XIT71.jpg'], ['Bowen Yang', 'Gary (voice)', 'qzjyaEe7jjLaKSmzQ2dmtcjyCpe.jpg']] },
  'how-to-rob-a-bank': { directors: ['David Leitch'], cast: [['Nicholas Hoult', 'Ryan', 'pXm8GWTm9eIA8pUGOjvmYjlxamu.jpg'], ['Zoë Kravitz', 'Reagan Gardner', 'n0mhAgmY6eJQmA7kaugsTZEJgHo.jpg'], ['Pete Davidson', 'Vince', 'f3kubnZu3KgMniExcq9nJy8RwjW.jpg'], ['John C. Reilly', 'Agent West', 'iDQ8w4qcxU3le5ZWoCKpHs1QNok.jpg'], ['Anna Sawai', 'Emi', '6uFaCOupDTPRnTiedveTUvjOikC.jpg'], ['Rhenzy Feliz', 'Hugo', 'b2Ba7MLybozIRdvZquimRGOHE0V.jpg']] },
  'ebenezer': { directors: ['Ti West'], cast: [['Johnny Depp', 'Ebenezer Scrooge', 'k2xt6EUxQDwYRKIyI4IBdZxfs8n.jpg'], ['Rupert Grint', 'Bob Cratchit', 'hYSX3RIxe2nA6A9EBfEDYZ36mYF.jpg'], ['Daisy Ridley', 'Clara', '9XO1HIKhefHCn7t1D568XcAlHyS.jpg'], ['Ian McKellen', 'Jacob Marley', '5cnnnpnJG6TiYUSS7qgJheUZgnv.jpg'], ['Andrea Riseborough', 'Ghost of Christmas Past', '9f975GWIWksWQrSgKaaBQlxBKoh.jpg'], ['Sam Claflin', 'Fred', 'e5CU4tjCNZFfm7ITmZfzjZse2Bb.jpg']] },
  'victorian-psycho': { directors: ['Zachary Wigon'], cast: [['Maika Monroe', 'Winifred Notty', 'xyWS5RyykP68FyXF8EOhrVxifyx.jpg'], ['Thomasin McKenzie', 'Miss Lamb', 'WOpnEFG5Q8LWxP81MtUrskmVox.jpg'], ['Ruth Wilson', 'Mrs. Pounds', 'fdFVatb9pt5dfT9tDK8tikKWafS.jpg'], ['Jason Isaacs', 'Mr. Pounds', 's6XRFjqUsrDJfDQuXPOoExAYPmb.jpg'], ['Evie Templeton', 'Drusilla Pounds', '1JV3FEULVnROl4APfkUprqTrFF6.jpg'], ['Jacobi Jupe', 'Andrew Pounds', 'wVpax8MOwdelnQILiDNoDkTzebU.jpg']] },
  'paper-tiger': { directors: ['James Gray'], cast: [['Adam Driver', 'Gary Pearl', 'b5w381C8Z33D1iF30KT4k8tJNsk.jpg'], ['Miles Teller', 'Irwin Pearl', 'kDf3sW3USjEBDQ3Ua7lbwOfwty6.jpg'], ['Scarlett Johansson', 'Hester Pearl', '2I2xAQmL87k5YswCnc4vHjpXxE0.jpg'], ['Gavin Goudey', 'Scott Pearl', 'bMLs3rapyMb6QRfSQmONbxOBBoQ.jpg'], ['Roman Engel', 'Benjamin Pearl', 'yPIBt7b3AyE8N2pBpUeomvolBfh.jpg'], ['Cindy Katz', 'Iris Belfer', '2REv1EmoHzoJDNY9PlWnfOq5Ej4.jpg']] },
  'hunger-games-sunrise': { directors: ['Francis Lawrence'], cast: [['Joseph Zada', 'Haymitch Abernathy', '7CUBF2zZpk9iFetHPfGFj9kOIx2.jpg'], ['Jesse Plemons', 'Plutarch Heavensbee', 'v6WBJbm02mfzLhs8zeUzFRDtoly.jpg'], ['Ralph Fiennes', 'President Snow', 'tJr9GcmGNHhLVVEH3i7QYbj6hBi.jpg'], ['Glenn Close', 'Drusilla Sickle', '4VHZ1GfLwN7MUgApy0LCBzdDF9L.jpg'], ['Mckenna Grace', 'Maysilee / Merrilee Donner', 'sK0CVa56IIpFhCDrcXSTqPWxNbx.jpg'], ['Whitney Peak', 'Lenore Dove', '2TuyybZPFBJzIV4ctUzxo4w3O0X.jpg']] },
  'cliff-booth': { directors: ['David Fincher'], cast: [['Brad Pitt', 'Cliff Booth', 'ajNaPmXVVMJFg9GWmu6MJzTaXdV.jpg'], ['Elizabeth Debicki', 'Karen Crosby', 'sJxj44aKdY0pjSIgnxBgMWLrQmw.jpg'], ['Scott Caan', 'Charlie Peters', 'hX5X4K7BfzOOGcxiNQ24EpPZrfC.jpg'], ['Yahya Abdul-Mateen II', "Roderick 'Hot Rod' Harrison", '38D1WYFVUlcuaVvMbyFvctrDlDR.jpg'], ['Carla Gugino', 'Toni Peters', 'dAqGOsHSzlP6RhaUURX2NrwITaq.jpg'], ['Peter Weller', 'Gus Booth', 'mVRJX38zabRadVPJe0XOTObVzhp.jpg']] },
  'hexed': { directors: ['Jason Hand', 'Fawn Veerasunthorn'], cast: [['Hailee Steinfeld', 'Billie Doe (voice)', 'dxSDWkiVaC6JYjrV3XRAZI7HOSS.jpg'], ['Rashida Jones', 'Alice Doe (voice)', 'cgWGm9eYCretBWeljPVtpRV7n6V.jpg'], ['Jodie Foster', 'Queen Celeste (voice)', '5emVgsLFlU6SmeBIFsF2Y7aqwtG.jpg'], ['Walton Goggins', 'Beef Roger Crummchuk (voice)', '5lcVMJbWrNDFiWa1WxK4oR8zwev.jpg'], ['Tracey Ullman', 'Ms. Quill (voice)', 'cmug3uUXKBo9fhCcJk3pkgt1nvM.jpg'], ['Stephen Fry', 'Elias Quire (voice)', 'dH7GuUZ8QPM9RN99ak9KKOkSkdS.jpg']] },
  'focker-in-law': { directors: ['John Hamburg'], cast: [['Ben Stiller', 'Greg Focker', 'scgpxhI05JpdNXXfmpK6z0rPOWN.jpg'], ['Robert De Niro', 'Jack Byrnes', 'cT8htcckIuyI1Lqwt1CvD02ynTh.jpg'], ['Ariana Grande', 'Olivia Jones', 'd4HtCXm58GuqVJVGgDKFn0dEj8M.jpg'], ['Skyler Gisondo', 'Henry Focker', '4oywya1Roukq6FJFuWjU5z61WUg.jpg'], ['Owen Wilson', 'Kevin Rawley', '5A46lNOwmpX77jAdhyKxU7e2Hub.jpg'], ['Blythe Danner', 'Dina Byrnes', '5fJM6RZXYKAd0ayRwB7osEAQ8YR.jpg']] },
  'violent-night-2': { directors: ['Tommy Wirkola'], cast: [['David Harbour', 'Santa Claus', 'qMFtMWlYVtFVyBoBhX5IoA5sN5a.jpg'], ['Kristen Bell', 'Mrs. Claus', 'rP74dJXl7EjinGM0shQtUOlH5s2.jpg'], ['Daniela Melchior', '', 'wsKvisvBIGEgFvdxNHu9vRo6NKF.jpg'], ['Jared Harris', 'Mason', 'r9nIq0jPz1oBm4WwtlZhqlsX8p0.jpg'], ['Joe Pantoliano', '', '3OHUI3nX4SYGGItDk3xqeIvWtIf.jpg'], ['Maxwell Jacob Friedman', '', 'aeSCM8zH8ga8Wu7lPNTxur6FEZw.jpg']] },
  'avengers-doomsday': { directors: ['Joe Russo', 'Anthony Russo'], cast: [['Robert Downey Jr.', 'Victor von Doom / Doctor Doom', '5qHNjhtjMD4YWH3UP0rm4tKwxCL.jpg'], ['Chris Evans', 'Steve Rogers', '3bOGNsHlrswhyW79uvIHH1V43JI.jpg'], ['Chris Hemsworth', 'Thor', 'piQGdoIQOF3C1EI5cbYZLAW1gfj.jpg'], ['Pedro Pascal', 'Reed Richards / Mister Fantastic', 'oKcMbVn0NJTNzQt0ClKKvVXkm60.jpg'], ['Paul Rudd', 'Scott Lang / Ant-Man', '6jtwNOLKy0LdsRAKwZqgYMAfd5n.jpg'], ['Anthony Mackie', 'Sam Wilson / Captain America', 'vecvTm7SimizluJkyIwBxeLbvRm.jpg']] },
  'dune-part-three': { directors: ['Denis Villeneuve'], cast: [['Timothée Chalamet', 'Paul Atreides', 'dFxpwRpmzpVfP1zjluH68DeQhyj.jpg'], ['Zendaya', 'Chani', '1qup8tSt95HLbcy2c2xrx4iJNxv.jpg'], ['Jason Momoa', 'Hayt', '3troAR6QbSb6nUFMDu61YCCWLKa.jpg'], ['Florence Pugh', 'Princess Irulan', 'qqDsryavx9rwSMhDAxW6OC7oNQg.jpg'], ['Rebecca Ferguson', 'Lady Jessica', 'lJloTOheuQSirSLXNA3JHsrMNfH.jpg'], ['Isaach de Bankolé', 'Farok', 'aGjABQBgTA3tduuh54hzWx0aQ44.jpg']] }
};

function avatarLetter(name) {
  // ข้ามสระนำหน้าภาษาไทย (เ แ โ ใ ไ) เพื่อให้ตัวอักษรในวงกลมอ่านง่าย
  const s = String(name || '').trim().replace(/^[เแโใไ]/, '');
  return (s[0] || '?').toUpperCase();
}

function initialsOf(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

function castSectionHTML(m) {
  const c = CREDITS[m.id];
  if (!c) return '';
  const person = (name, role, file, isDirector) => `
    <div class="w-28 sm:w-32 shrink-0 text-center group">
      <div class="relative w-24 h-24 sm:w-28 sm:h-28 mx-auto rounded-full overflow-hidden border-2 ${isDirector ? 'border-[#D4AF37]' : 'border-white/10 group-hover:border-[#D4AF37]/60'} transition-colors bg-gradient-to-br from-[#2a2a2a] to-[#111]">
        ${file
          ? `<img src="${TMDB_PROFILE(file)}" alt="${escapeHTML(name)}" loading="lazy" class="w-full h-full object-cover" />`
          : `<div class="w-full h-full flex items-center justify-center text-xl font-black text-[#D4AF37]">${isDirector ? '<i data-lucide="clapperboard" class="w-8 h-8"></i>' : escapeHTML(initialsOf(name))}</div>`}
        ${isDirector ? '<span class="absolute bottom-0 inset-x-0 bg-[#D4AF37] text-black text-[9px] font-black py-0.5">DIRECTOR</span>' : ''}
      </div>
      <p class="mt-2 text-xs sm:text-sm font-bold text-white leading-tight line-clamp-2">${escapeHTML(name)}</p>
      <p class="text-[11px] text-neutral-400 leading-tight line-clamp-2 mt-0.5">${escapeHTML(isDirector ? 'ผู้กำกับ' : (role || 'นักแสดง'))}</p>
    </div>`;
  return `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 mt-12">
      <div class="flex items-end justify-between gap-4 border-b border-white/10 pb-3 mb-5">
        <h2 class="text-lg sm:text-2xl font-black text-white">ผู้กำกับและนักแสดง <span class="text-xs font-normal text-[#D4AF37] ml-1">CAST & CREW</span></h2>
        <span class="text-[11px] text-neutral-500">ข้อมูลจาก TMDB</span>
      </div>
      <div class="flex gap-3 sm:gap-4 overflow-x-auto pb-3">
        ${c.directors.map(d => person(d, '', null, true)).join('')}
        ${c.cast.map(([n, r, f]) => person(n, r, f, false)).join('')}
      </div>
    </section>`;
}

// --------------------------------------------------------------------------
// 3. AUTH — สมัครสมาชิก / เข้าสู่ระบบ
// รหัสผ่านเก็บเป็นค่า hash (PBKDF2-SHA256 100,000 รอบ + salt) ไม่เก็บรหัสจริง
// --------------------------------------------------------------------------
const USERS_KEY = 'mc_users_v1';
const AUTH_KEY = 'mc_auth_session_v1';
let authMode = 'login';
let authPendingPage = null;
let authMessage = '';
let authFailCount = 0;
let authLockedUntil = 0;

const getUsers = () => LS.get(USERS_KEY, {});
function currentUser() {
  const s = LS.get(AUTH_KEY, null);
  if (!s || !s.email) return null;
  return getUsers()[s.email] || null;
}

async function hashPassword(password, salt) {
  if (window.crypto && crypto.subtle) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' }, key, 256);
    return toHex(bits);
  }
  // สำรองเมื่อเปิดไฟล์แบบ file:// (เบราว์เซอร์ไม่เปิด WebCrypto)
  let s = `${salt}:${password}`;
  for (let i = 0; i < 3000; i++) s = fnvHex(s + i) + s.slice(0, 64);
  return 'fb' + fnvHex(s);
}

function injectFeatureModals() {
  document.body.insertAdjacentHTML('beforeend', `
    <div id="auth-modal" class="hidden fixed inset-0 z-[70] items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/80 backdrop-blur-sm" onclick="closeAuth()"></div>
      <div id="auth-modal-content" role="dialog" aria-modal="true" aria-label="เข้าสู่ระบบ" class="relative w-full max-w-md max-h-[92vh] overflow-y-auto bg-[#121212] border border-white/10 rounded-3xl shadow-2xl animate-view"></div>
    </div>
    <div id="ad-modal" class="hidden fixed inset-0 z-[80] items-center justify-center p-4 bg-black/90">
      <div id="ad-modal-content" role="dialog" aria-modal="true" aria-label="โฆษณา" class="relative w-full max-w-2xl"></div>
    </div>
    <div id="feedback-modal" class="hidden fixed inset-0 z-[70] items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/80 backdrop-blur-sm" onclick="closeServiceFeedback()"></div>
      <div id="feedback-modal-content" role="dialog" aria-modal="true" aria-label="ความคิดเห็นต่อบริการ" class="relative w-full max-w-md max-h-[92vh] overflow-y-auto bg-[#121212] border border-white/10 rounded-3xl shadow-2xl animate-view"></div>
    </div>`);
}

function showModal(id) { const m = document.getElementById(id); m.classList.remove('hidden'); m.classList.add('flex'); }
function hideModal(id) { const m = document.getElementById(id); if (m) { m.classList.add('hidden'); m.classList.remove('flex'); } }

function openAuth(mode = 'login', message = '', pendingPage = null) {
  authMode = mode;
  authMessage = message;
  authPendingPage = pendingPage;
  renderAuthModal();
  showModal('auth-modal');
  setTimeout(() => document.querySelector('#auth-modal input')?.focus(), 50);
}
function closeAuth() { hideModal('auth-modal'); authPendingPage = null; }
function switchAuthMode(mode) { authMode = mode; authMessage = ''; renderAuthModal(); }
function togglePasswordVisibility(id) { const el = document.getElementById(id); if (el) el.type = el.type === 'password' ? 'text' : 'password'; }

function renderAuthModal() {
  const isReg = authMode === 'register';
  const field = (id, label, type, placeholder, autocomplete, withEye) => `
    <label class="block">
      <span class="text-xs text-neutral-400 mb-1 block">${label}</span>
      <div class="relative">
        <input id="${id}" type="${type}" placeholder="${placeholder}" autocomplete="${autocomplete}" class="w-full bg-[#1A1A1A] text-white text-sm px-4 py-3 ${withEye ? 'pr-11' : ''} rounded-xl border border-white/10 focus:border-[#D4AF37] focus:outline-none" />
        ${withEye ? `<button type="button" onclick="togglePasswordVisibility('${id}')" aria-label="แสดง/ซ่อนรหัสผ่าน" class="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"><i data-lucide="eye" class="w-4 h-4"></i></button>` : ''}
      </div>
    </label>`;
  document.getElementById('auth-modal-content').innerHTML = `
    <button onclick="closeAuth()" aria-label="ปิด" class="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 text-white flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
    <div class="p-6 sm:p-8">
      <div class="w-12 h-12 rounded-2xl bg-gold-gradient flex items-center justify-center mb-4"><i data-lucide="user" class="w-6 h-6 text-black"></i></div>
      <h2 class="text-2xl font-black text-white">${isReg ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ'}</h2>
      <p class="text-sm text-neutral-400 mt-1">${isReg ? 'สร้างบัญชีเพื่อจองตั๋ว รับคูปอง และรีวิวภาพยนตร์' : 'ยินดีต้อนรับกลับ! เข้าสู่ระบบเพื่อจองตั๋วและดู E-Ticket'}</p>
      ${authMessage ? `<div class="mt-4 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2">${escapeHTML(authMessage)}</div>` : ''}
      <div class="grid grid-cols-2 gap-1 mt-5 p-1 rounded-xl bg-black/50 border border-white/10 text-sm font-semibold">
        <button type="button" onclick="switchAuthMode('login')" class="py-2 rounded-lg ${!isReg ? 'bg-[#D4AF37] text-black' : 'text-neutral-400'}">เข้าสู่ระบบ</button>
        <button type="button" onclick="switchAuthMode('register')" class="py-2 rounded-lg ${isReg ? 'bg-[#D4AF37] text-black' : 'text-neutral-400'}">สมัครสมาชิก</button>
      </div>
      <form onsubmit="event.preventDefault(); submitAuth();" class="space-y-3 mt-5" novalidate>
        ${isReg ? field('auth-name', 'ชื่อที่แสดง', 'text', 'เช่น สมชาย ใจดี', 'name', false) : ''}
        ${field('auth-email', 'อีเมล', 'email', 'you@gmail.com', 'email', false)}
        ${field('auth-password', 'รหัสผ่าน', 'password', isReg ? 'อย่างน้อย 8 ตัว มีตัวอักษรและตัวเลข' : 'รหัสผ่านของคุณ', isReg ? 'new-password' : 'current-password', true)}
        ${isReg ? field('auth-password2', 'ยืนยันรหัสผ่าน', 'password', 'พิมพ์รหัสผ่านอีกครั้ง', 'new-password', true) : ''}
        <p id="auth-error" class="hidden text-xs text-[#ff6b6b]"></p>
        <button id="auth-submit" type="submit" class="w-full py-3 rounded-xl bg-gold-gradient text-black font-extrabold text-sm hover:brightness-110 transition-all">${isReg ? 'สร้างบัญชี' : 'เข้าสู่ระบบ'}</button>
      </form>
      <p class="mt-4 text-[11px] text-neutral-500 text-center">เว็บไซต์สาธิต — บัญชีถูกเก็บในเบราว์เซอร์นี้เท่านั้น รหัสผ่านถูกเข้ารหัสแบบ hash ก่อนบันทึก</p>
    </div>`;
  lucide.createIcons();
}

function authError(msg) {
  const el = document.getElementById('auth-error');
  if (el) { el.textContent = msg; el.classList.remove('hidden'); }
}

async function submitAuth() {
  if (Date.now() < authLockedUntil) {
    authError(`ลองผิดหลายครั้งเกินไป กรุณารอ ${Math.ceil((authLockedUntil - Date.now()) / 1000)} วินาที`);
    return;
  }
  const isReg = authMode === 'register';
  const email = (document.getElementById('auth-email').value || '').trim().toLowerCase();
  const password = document.getElementById('auth-password').value || '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return authError('รูปแบบอีเมลไม่ถูกต้อง');

  const btn = document.getElementById('auth-submit');
  const users = getUsers();

  if (isReg) {
    const name = (document.getElementById('auth-name').value || '').trim();
    const password2 = document.getElementById('auth-password2').value || '';
    if (name.length < 2) return authError('กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร');
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return authError('รหัสผ่านต้องยาวอย่างน้อย 8 ตัว และมีทั้งตัวอักษรและตัวเลข');
    if (password !== password2) return authError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
    if (users[email]) return authError('อีเมลนี้มีบัญชีอยู่แล้ว กรุณาเข้าสู่ระบบ');
    btn.disabled = true; btn.textContent = 'กำลังสร้างบัญชี...';
    const salt = randomCode(16);
    users[email] = { email, name: name.slice(0, 40), salt, hash: await hashPassword(password, salt), createdAt: new Date().toISOString() };
    LS.set(USERS_KEY, users);
    finishLogin(email, `สมัครสมาชิกสำเร็จ ยินดีต้อนรับคุณ${name}`);
    return;
  }

  const u = users[email];
  btn.disabled = true; btn.textContent = 'กำลังตรวจสอบ...';
  const ok = u && (await hashPassword(password, u.salt)) === u.hash;
  if (!ok) {
    authFailCount++;
    if (authFailCount >= 5) { authLockedUntil = Date.now() + 30000; authFailCount = 0; }
    btn.disabled = false; btn.textContent = 'เข้าสู่ระบบ';
    return authError('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
  }
  authFailCount = 0;
  finishLogin(email, `ยินดีต้อนรับกลับ คุณ${u.name}`);
}

function finishLogin(email, msg) {
  LS.set(AUTH_KEY, { email, at: new Date().toISOString() });
  const next = authPendingPage;
  hideModal('auth-modal');
  authPendingPage = null;
  showToast(msg);
  if (next) navigateTo(next); else renderApp();
}

function logout() {
  localStorage.removeItem(AUTH_KEY);
  closeUserMenu();
  showToast('ออกจากระบบแล้ว');
  if (['profile', 'concessions', 'checkout', 'my_tickets'].includes(state.currentPage)) navigateTo('home');
  else renderApp();
}

function loginRequiredHTML(title, desc) {
  return `
    <div class="pb-20 max-w-xl mx-auto px-4 sm:px-6 pt-16 animate-view text-center space-y-4">
      <div class="w-16 h-16 mx-auto rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center"><i data-lucide="lock" class="w-7 h-7 text-[#D4AF37]"></i></div>
      <h1 class="text-2xl font-black text-white">${title}</h1>
      <p class="text-sm text-neutral-400">${desc}</p>
      <div class="flex justify-center gap-3 pt-2">
        <button onclick="openAuth('login', '', state.currentPage)" class="px-6 py-3 rounded-xl bg-gold-gradient text-black font-extrabold text-sm">เข้าสู่ระบบ</button>
        <button onclick="openAuth('register', '', state.currentPage)" class="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm">สมัครสมาชิก</button>
      </div>
    </div>`;
}

// ปุ่มบัญชีผู้ใช้บนแถบด้านบน
function updateAuthSlot() {
  const slot = document.getElementById('auth-slot');
  if (!slot) return;
  const u = currentUser();
  if (!u) {
    slot.innerHTML = `
      <button onclick="openAuth('login')" class="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-semibold bg-gold-gradient text-black hover:brightness-110 transition-all" aria-label="เข้าสู่ระบบ">
        <i data-lucide="log-in" class="w-4 h-4"></i><span class="hidden sm:inline">เข้าสู่ระบบ</span>
      </button>`;
  } else {
    const coupons = activeCoupons(u.email).length;
    slot.innerHTML = `
      <div class="relative">
        <button onclick="toggleUserMenu(event)" class="flex items-center gap-2 pl-1 pr-2 sm:pr-3 py-1 rounded-full border border-white/15 bg-white/5 hover:border-[#D4AF37]/60 transition-colors" aria-label="เมนูบัญชี">
          <span class="w-8 h-8 rounded-full bg-gold-gradient text-black font-black text-sm flex items-center justify-center">${escapeHTML(avatarLetter(u.name))}</span>
          <span class="hidden lg:inline text-sm font-semibold text-white max-w-[90px] truncate">${escapeHTML(u.name)}</span>
          ${coupons ? `<span class="hidden sm:inline text-[10px] px-1.5 rounded-full bg-[#E50914] text-white font-bold">${coupons}</span>` : ''}
        </button>
        <div id="user-menu" class="hidden absolute right-0 mt-2 w-60 rounded-2xl border border-white/10 bg-[#141414] shadow-2xl overflow-hidden z-50">
          <div class="px-4 py-3 border-b border-white/10">
            <p class="text-sm font-bold text-white truncate">${escapeHTML(u.name)}</p>
            <p class="text-xs text-neutral-400 truncate">${escapeHTML(u.email)}</p>
          </div>
          ${[['profile', 'user', 'บัญชีของฉัน'], ['my_tickets', 'ticket', 'ตั๋วของฉัน'], ['rewards', 'gift', `คูปองอาหาร${coupons ? ` (${coupons})` : ''}`], ['favorites', 'heart', 'รายการที่ถูกใจ']]
            .map(([p, icon, label]) => `<button onclick="closeUserMenu(); navigateTo('${p}')" class="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-200 hover:bg-white/5"><i data-lucide="${icon}" class="w-4 h-4 text-[#D4AF37]"></i>${label}</button>`).join('')}
          <button onclick="logout()" class="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#ff6b6b] hover:bg-white/5 border-t border-white/10"><i data-lucide="log-out" class="w-4 h-4"></i>ออกจากระบบ</button>
        </div>
      </div>`;
  }
  lucide.createIcons();
}
function toggleUserMenu(e) {
  e.stopPropagation();
  document.getElementById('user-menu')?.classList.toggle('hidden');
}
function closeUserMenu() { document.getElementById('user-menu')?.classList.add('hidden'); }
document.addEventListener('click', e => { if (!e.target.closest('#auth-slot')) closeUserMenu(); });

// ตั๋วที่บัญชีนี้เห็นได้: ตั๋วของตัวเอง + ตั๋วที่ซื้อให้เพื่อน (+ ตั๋วเก่าก่อนมีระบบบัญชี)
function visibleTickets() {
  const u = currentUser();
  if (!u) return [];
  return state.myTickets.filter(t => !t.ownerEmail || t.ownerEmail === u.email || t.buyerEmail === u.email);
}
function persistTickets() {
  try { localStorage.setItem('major_modern_tickets', JSON.stringify(state.myTickets)); } catch (e) { /* ignore */ }
}

// --------------------------------------------------------------------------
// 7. SECURE E-TICKET — QR เปลี่ยนทุก 30 วินาที, ลงลายเซ็น HMAC, ผูกกับเจ้าของ, สแกนได้ครั้งเดียว
// หมายเหตุ: ในระบบจริง secret ต้องอยู่ที่เซิร์ฟเวอร์ ที่นี่อยู่ในโค้ดเพราะเป็นเว็บไซต์สาธิต
// --------------------------------------------------------------------------
const TICKET_SECRET = 'mc-demo-ticket-secret-2026';
const QR_WINDOW_MS = 30000;
let hmacKeyPromise = null;

async function hmacHex(message) {
  if (window.crypto && crypto.subtle) {
    const enc = new TextEncoder();
    hmacKeyPromise = hmacKeyPromise || crypto.subtle.importKey('raw', enc.encode(TICKET_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const key = await hmacKeyPromise;
    return toHex(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
  }
  return fnvHex(TICKET_SECRET + message) + fnvHex(message + TICKET_SECRET);
}
const ownerTag = (email) => fnvHex('owner:' + (email || 'legacy'));
const currentWindow = () => Math.floor(Date.now() / QR_WINDOW_MS);

async function makeTicketToken(ticket, win = currentWindow()) {
  const payload = `${ticket.bookingId}.${ownerTag(ticket.ownerEmail)}.${win}`;
  const sig = (await hmacHex(payload)).slice(0, 16);
  return `MCT1.${payload}.${sig}`;
}

function qrImageHTML(text, size) {
  if (typeof qrcode !== 'function') {
    return `<div class="p-3 bg-white rounded-xl text-[10px] font-mono text-black break-all" style="width:${size}px">${escapeHTML(text)}</div>`;
  }
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  return `<img src="${qr.createDataURL(6, 2)}" alt="QR Code E-Ticket" width="${size}" height="${size}" style="image-rendering:pixelated" class="rounded-lg bg-white" />`;
}

// เติม QR ให้ทุกช่อง [data-secure-qr] — เรียกทุกวินาที
async function refreshSecureQRs() {
  const els = document.querySelectorAll('[data-secure-qr]');
  if (!els.length) return;
  const u = currentUser();
  const win = currentWindow();
  const secsLeft = Math.ceil((QR_WINDOW_MS - (Date.now() % QR_WINDOW_MS)) / 1000);
  for (const el of els) {
    const t = state.myTickets.find(x => x.bookingId === el.dataset.secureQr);
    const size = Number(el.dataset.size) || 180;
    if (!t) { el.innerHTML = ''; continue; }

    let mode = 'show';
    if (t.usedAt) mode = 'used';
    else if (!u) mode = 'login';
    else if (t.ownerEmail && t.ownerEmail !== u.email) mode = 'notOwner';

    if (mode !== 'show') {
      if (el.dataset.mode === mode) continue;
      el.dataset.mode = mode; el.dataset.win = '';
      el.innerHTML = mode === 'used'
        ? `<div class="mx-auto flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-neutral-600 text-neutral-400 p-4" style="width:${size + 24}px;height:${size + 24}px">
             <i data-lucide="badge-check" class="w-10 h-10 text-emerald-400"></i>
             <p class="mt-2 font-black text-white">ใช้งานแล้ว</p>
             <p class="text-[11px]">สแกนเข้าโรงเมื่อ ${escapeHTML(thaiDateTime(t.usedAt))}</p>
           </div>`
        : `<div class="mx-auto flex flex-col items-center justify-center rounded-2xl bg-black/40 border border-white/10 p-4 text-center" style="width:${size + 24}px;min-height:${size + 24}px">
             <i data-lucide="lock" class="w-9 h-9 text-[#D4AF37]"></i>
             <p class="mt-2 text-sm font-bold text-white">${mode === 'login' ? 'เข้าสู่ระบบเพื่อแสดง QR' : 'QR แสดงได้เฉพาะเจ้าของตั๋ว'}</p>
             <p class="text-[11px] text-neutral-400 mt-1">${mode === 'login' ? 'ป้องกันการนำตั๋วไปใช้แทน' : `ตั๋วนี้เป็นของ ${escapeHTML(t.ownerEmail)} เจ้าของต้องเข้าสู่ระบบด้วยบัญชีนี้จึงจะเห็น QR`}</p>
             ${mode === 'login' ? `<button onclick="openAuth('login')" class="mt-3 px-4 py-2 rounded-lg bg-gold-gradient text-black text-xs font-bold">เข้าสู่ระบบ</button>` : ''}
           </div>`;
      lucide.createIcons();
      continue;
    }

    if (el.dataset.mode !== 'show' || el.dataset.win !== String(win)) {
      el.dataset.mode = 'show';
      el.dataset.win = String(win);
      const token = await makeTicketToken(t, win);
      el.innerHTML = `
        <div class="relative inline-block p-3 bg-white rounded-2xl overflow-hidden">
          ${qrImageHTML(token, size)}
          <span class="qr-scan-line"></span>
        </div>
        <div class="mt-2 flex items-center justify-center gap-2 text-[11px] text-neutral-300">
          <span class="relative flex h-2 w-2"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span></span>
          <span>QR ปลอดภัย · เปลี่ยนใหม่ใน <b data-qr-secs class="text-[#D4AF37] tabular-nums">${secsLeft}</b> วิ</span>
        </div>
        <p data-qr-clock class="text-[11px] font-mono text-neutral-500 mt-0.5"></p>`;
      el.dataset.token = token;
    }
    el.querySelectorAll('[data-qr-secs]').forEach(s => { s.textContent = secsLeft; });
    el.querySelectorAll('[data-qr-clock]').forEach(s => { s.textContent = `เวลาปัจจุบัน ${new Date().toLocaleTimeString('th-TH')} · ภาพแคปหน้าจอใช้ไม่ได้`; });
  }
}

async function verifyTicketToken(raw) {
  const token = String(raw || '').trim();
  const parts = token.split('.');
  if (parts.length !== 5 || parts[0] !== 'MCT1') return { ok: false, reason: 'invalid', msg: 'QR นี้ไม่ใช่ E-Ticket ของระบบ' };
  const [, bookingId, owner, winStr, sig] = parts;
  const win = Number(winStr);
  const expected = (await hmacHex(`${bookingId}.${owner}.${win}`)).slice(0, 16);
  if (!Number.isFinite(win) || expected !== sig) return { ok: false, reason: 'forged', msg: 'ลายเซ็นดิจิทัลไม่ถูกต้อง — QR ถูกแก้ไขหรือปลอมแปลง' };

  const nowWin = currentWindow();
  if (win > nowWin + 1) return { ok: false, reason: 'invalid', msg: 'เวลาใน QR ไม่ถูกต้อง' };
  if (nowWin - win > 1) {
    const mins = Math.max(1, Math.round(((nowWin - win) * QR_WINDOW_MS) / 60000));
    return { ok: false, reason: 'expired', msg: `QR หมดอายุแล้ว (สร้างเมื่อประมาณ ${mins} นาทีก่อน) — น่าจะเป็นภาพแคปหน้าจอหรือภาพที่ส่งต่อมา ให้ลูกค้าเปิด QR สดจากบัญชีของตัวเอง` };
  }

  // โหลดข้อมูลล่าสุดก่อนตรวจ (เผื่อแท็บอื่นเพิ่งสแกน)
  state.myTickets = LS.get('major_modern_tickets', state.myTickets);
  const ticket = state.myTickets.find(t => t.bookingId === bookingId);
  if (!ticket) return { ok: false, reason: 'notfound', msg: `ไม่พบตั๋วรหัส ${bookingId} ในระบบ` };
  if (ownerTag(ticket.ownerEmail) !== owner) return { ok: false, reason: 'owner', msg: 'QR ไม่ตรงกับเจ้าของตั๋ว — อาจมีการโอนตั๋วโดยไม่ได้รับอนุญาต', ticket };
  if (ticket.usedAt) return { ok: false, reason: 'used', msg: `ตั๋วนี้ถูกสแกนใช้แล้วเมื่อ ${thaiDateTime(ticket.usedAt)} — ห้ามเข้าซ้ำ`, ticket };

  const tt = typeof ticketTimes === 'function' ? ticketTimes(ticket) : null;
  if (tt && Date.now() > tt.end) return { ok: false, reason: 'past', msg: 'รอบฉายของตั๋วนี้จบไปแล้ว', ticket };
  let warning = '';
  if (tt && tt.start - Date.now() > 30 * 60000) warning = `หมายเหตุ: ยังไม่ถึงเวลาเข้าโรงตามปกติ (ฉาย ${ticket.showtime.time} น.)`;

  ticket.usedAt = new Date().toISOString();
  ticket.usedBy = 'staff-gate';
  persistTickets();
  return { ok: true, ticket, warning };
}

// --------------------------------------------------------------------------
// STAFF SCANNER PAGE
// --------------------------------------------------------------------------
const SCAN_LOG_KEY = 'mc_scan_log_v1';
let scannerStream = null;
let scannerRAF = null;
let lastScanToken = '';

function renderScannerPage() {
  const log = LS.get(SCAN_LOG_KEY, []);
  const myTicketOptions = state.myTickets.filter(t => !t.usedAt);
  return `
    <div class="pb-20 max-w-5xl mx-auto px-4 sm:px-6 pt-6 animate-view">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 class="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5"><i data-lucide="scan-line" class="w-7 h-7 text-[#D4AF37]"></i>จุดตรวจตั๋ว</h1>
          <p class="text-xs sm:text-sm text-neutral-400">สำหรับพนักงานหน้าโรง — สแกน E-Ticket เพื่อตรวจสอบและบันทึกการเข้าชม</p>
        </div>
        <span class="text-[11px] px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">โหมดสาธิต</span>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        ${[['refresh-cw', 'QR เปลี่ยนทุก 30 วิ', 'ภาพแคปหน้าจอหมดอายุเอง'], ['shield-check', 'ลายเซ็นดิจิทัล', 'แก้ไขหรือปลอม QR ไม่ได้'], ['user-check', 'ผูกกับเจ้าของ', 'แสดง QR ได้เฉพาะบัญชีเจ้าของ'], ['ban', 'สแกนได้ครั้งเดียว', 'สแกนซ้ำจะถูกปฏิเสธ']]
          .map(([i, t, d]) => `<div class="bg-[#121212] border border-white/10 rounded-2xl p-4"><i data-lucide="${i}" class="w-5 h-5 text-[#D4AF37]"></i><p class="mt-2 text-sm font-bold text-white">${t}</p><p class="text-[11px] text-neutral-400">${d}</p></div>`).join('')}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div class="bg-[#121212] border border-white/10 rounded-2xl p-5 space-y-4">
          <h2 class="font-bold text-white flex items-center gap-2"><i data-lucide="camera" class="w-5 h-5 text-[#D4AF37]"></i>สแกนด้วยกล้อง</h2>
          <div class="relative aspect-square max-w-sm mx-auto rounded-2xl overflow-hidden bg-black border border-white/10">
            <video id="scanner-video" class="w-full h-full object-cover" playsinline muted></video>
            <div class="absolute inset-8 border-2 border-[#D4AF37]/70 rounded-2xl pointer-events-none"></div>
            <p id="scanner-hint" class="absolute inset-x-0 bottom-3 text-center text-xs text-neutral-300">กด “เปิดกล้อง” แล้วหันกล้องไปที่ QR</p>
          </div>
          <canvas id="scanner-canvas" class="hidden"></canvas>
          <div class="flex gap-2">
            <button onclick="startScanner()" class="flex-1 py-2.5 rounded-xl bg-gold-gradient text-black font-bold text-sm">เปิดกล้อง</button>
            <button onclick="stopScanner()" class="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm">ปิดกล้อง</button>
          </div>
          <label class="block text-xs text-neutral-400">หรืออัปโหลดรูป QR
            <input type="file" accept="image/*" onchange="scanImageFile(this.files[0])" class="mt-1 block w-full text-xs text-neutral-300 file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-white/10 file:text-white" />
          </label>
        </div>

        <div class="space-y-5">
          <div id="scan-result" class="bg-[#121212] border border-white/10 rounded-2xl p-6 text-center min-h-[180px] flex flex-col items-center justify-center">
            <i data-lucide="qr-code" class="w-10 h-10 text-neutral-600"></i>
            <p class="mt-2 text-sm text-neutral-400">ผลการตรวจจะแสดงที่นี่</p>
          </div>

          <div class="bg-[#121212] border border-white/10 rounded-2xl p-5 space-y-3">
            <h2 class="font-bold text-white text-sm">ทดสอบระบบบนเครื่องเดียว</h2>
            <p class="text-[11px] text-neutral-400">เลือกตั๋วจากเครื่องนี้เพื่อจำลองการสแกน QR สด หรือ QR เก่า (เหมือนลูกค้าส่งภาพแคปหน้าจอมาให้เพื่อน)</p>
            <select id="scan-test-ticket" class="custom-select w-full bg-[#1A1A1A] text-white text-sm pl-3 pr-8 py-2.5 rounded-xl border border-white/10 appearance-none">
              ${myTicketOptions.length ? myTicketOptions.map(t => `<option value="${t.bookingId}">${escapeHTML(t.bookingId)} · ${escapeHTML(t.movie.title)} · ${escapeHTML(t.showtime.time)} น.</option>`).join('') : '<option value="">ยังไม่มีตั๋วที่ยังไม่ได้ใช้</option>'}
            </select>
            <div class="grid grid-cols-2 gap-2">
              <button onclick="simulateScan(false)" ${myTicketOptions.length ? '' : 'disabled'} class="py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold disabled:opacity-40">สแกน QR สด</button>
              <button onclick="simulateScan(true)" ${myTicketOptions.length ? '' : 'disabled'} class="py-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-bold disabled:opacity-40">สแกนภาพแคป (5 นาทีก่อน)</button>
            </div>
            <div class="flex gap-2">
              <input id="scan-manual" placeholder="หรือวางรหัส QR (MCT1....)" class="flex-1 bg-[#1A1A1A] text-white text-xs px-3 py-2.5 rounded-xl border border-white/10 font-mono" />
              <button onclick="handleScannedToken(document.getElementById('scan-manual').value)" class="px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold">ตรวจ</button>
            </div>
          </div>
        </div>
      </div>

      <div class="mt-6 bg-[#121212] border border-white/10 rounded-2xl p-5">
        <h2 class="font-bold text-white text-sm mb-3">ประวัติการสแกนล่าสุด</h2>
        <div id="scan-log" class="space-y-2 text-xs">${scanLogHTML(log)}</div>
      </div>
    </div>`;
}

function scanLogHTML(log) {
  if (!log.length) return '<p class="text-neutral-500">ยังไม่มีการสแกน</p>';
  return log.slice(0, 15).map(l => `
    <div class="flex items-center justify-between gap-3 px-3 py-2 rounded-lg ${l.ok ? 'bg-emerald-500/10' : 'bg-red-500/10'}">
      <span class="${l.ok ? 'text-emerald-300' : 'text-red-300'} font-semibold">${l.ok ? '✓ ผ่าน' : '✕ ไม่ผ่าน'}</span>
      <span class="flex-1 text-neutral-300 truncate">${escapeHTML(l.label)}</span>
      <span class="text-neutral-500 font-mono">${escapeHTML(new Date(l.at).toLocaleTimeString('th-TH'))}</span>
    </div>`).join('');
}

async function handleScannedToken(token) {
  if (!token) return;
  const res = await verifyTicketToken(token);
  const box = document.getElementById('scan-result');
  const t = res.ticket;
  if (box) {
    box.className = `rounded-2xl p-6 text-center min-h-[180px] flex flex-col items-center justify-center border-2 ${res.ok ? 'bg-emerald-500/10 border-emerald-500' : 'bg-red-500/10 border-red-500'}`;
    box.innerHTML = `
      <i data-lucide="${res.ok ? 'circle-check' : 'circle-x'}" class="w-14 h-14 ${res.ok ? 'text-emerald-400' : 'text-red-400'}"></i>
      <p class="mt-2 text-xl font-black ${res.ok ? 'text-emerald-300' : 'text-red-300'}">${res.ok ? 'อนุญาตให้เข้าชม' : 'ไม่อนุญาตให้เข้า'}</p>
      <p class="text-sm text-neutral-200 mt-1">${escapeHTML(res.ok ? 'ตั๋วถูกต้อง บันทึกการใช้งานแล้ว' : res.msg)}</p>
      ${t ? `<div class="mt-3 text-xs text-neutral-300 space-y-0.5">
        <p><b class="text-white">${escapeHTML(t.movie.title)}</b></p>
        <p>${escapeHTML(t.branch.name)} · ${escapeHTML(t.showtime.theater)} · ${escapeHTML(t.date.fullDate)} ${escapeHTML(t.showtime.time)} น.</p>
        <p>ที่นั่ง <b class="text-[#D4AF37]">${escapeHTML(t.seats.map(s => s.id).join(', '))}</b> · เจ้าของ ${escapeHTML(t.ownerEmail || '-')}</p>
      </div>` : ''}
      ${res.warning ? `<p class="mt-2 text-[11px] text-amber-300">${escapeHTML(res.warning)}</p>` : ''}`;
    lucide.createIcons();
  }
  const log = LS.get(SCAN_LOG_KEY, []);
  log.unshift({ ok: res.ok, label: `${t ? t.bookingId + ' · ' : ''}${res.ok ? 'เข้าชมแล้ว' : res.msg}`, at: new Date().toISOString() });
  LS.set(SCAN_LOG_KEY, log.slice(0, 50));
  const logEl = document.getElementById('scan-log');
  if (logEl) logEl.innerHTML = scanLogHTML(log);
  if (navigator.vibrate) navigator.vibrate(res.ok ? 80 : [60, 60, 60]);
}

async function simulateScan(old) {
  const id = document.getElementById('scan-test-ticket')?.value;
  const t = state.myTickets.find(x => x.bookingId === id);
  if (!t) return;
  const token = await makeTicketToken(t, currentWindow() - (old ? 10 : 0));
  handleScannedToken(token);
}

async function startScanner() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('เบราว์เซอร์นี้ไม่รองรับกล้อง (ต้องเปิดผ่าน https หรือ localhost)');
    return;
  }
  if (typeof jsQR !== 'function') { showToast('โหลดตัวอ่าน QR ไม่สำเร็จ กรุณาเชื่อมต่ออินเทอร์เน็ต'); return; }
  try {
    scannerStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    const video = document.getElementById('scanner-video');
    video.srcObject = scannerStream;
    await video.play();
    document.getElementById('scanner-hint').textContent = 'กำลังค้นหา QR...';
    const canvas = document.getElementById('scanner-canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const tick = () => {
      if (!scannerStream) return;
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth; canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
        if (code && code.data && code.data !== lastScanToken) {
          lastScanToken = code.data;
          handleScannedToken(code.data);
          setTimeout(() => { lastScanToken = ''; }, 4000);
        }
      }
      scannerRAF = requestAnimationFrame(tick);
    };
    tick();
  } catch (e) {
    showToast('ไม่สามารถเปิดกล้องได้ กรุณาอนุญาตการใช้กล้อง');
  }
}

function stopScanner() {
  if (scannerRAF) cancelAnimationFrame(scannerRAF);
  scannerRAF = null;
  if (scannerStream) scannerStream.getTracks().forEach(t => t.stop());
  scannerStream = null;
  const hint = document.getElementById('scanner-hint');
  if (hint) hint.textContent = 'กล้องปิดอยู่';
}

function scanImageFile(file) {
  if (!file) return;
  if (typeof jsQR !== 'function') { showToast('โหลดตัวอ่าน QR ไม่สำเร็จ'); return; }
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(data.data, data.width, data.height);
    if (code) handleScannedToken(code.data);
    else showToast('ไม่พบ QR Code ในรูปนี้');
    URL.revokeObjectURL(img.src);
  };
  img.src = URL.createObjectURL(file);
}

// --------------------------------------------------------------------------
// 6. GIFT TICKET — ซื้อตั๋วให้เพื่อน (ต้องใช้ Gmail)
// --------------------------------------------------------------------------
const GMAIL_RE = /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?@gmail\.com$/i;
function giftState() {
  state.gift = state.gift || { enabled: false, email: '', message: '' };
  return state.gift;
}
function toggleGift(on) { giftState().enabled = !!on; renderApp(); }
function setGiftEmail(v) {
  const g = giftState();
  g.email = String(v || '').trim().toLowerCase();
  const hint = document.getElementById('gift-email-hint');
  if (!hint) return;
  const u = currentUser();
  if (!g.email) { hint.textContent = ''; return; }
  if (!GMAIL_RE.test(g.email)) { hint.className = 'text-[11px] text-[#ff6b6b] mt-1'; hint.textContent = 'ต้องเป็นอีเมล @gmail.com เท่านั้น'; }
  else if (u && g.email === u.email) { hint.className = 'text-[11px] text-[#ff6b6b] mt-1'; hint.textContent = 'นี่คืออีเมลของคุณเอง กรุณาใส่ Gmail ของเพื่อน'; }
  else { hint.className = 'text-[11px] text-emerald-400 mt-1'; hint.textContent = `✓ ตั๋วและ QR จะไปอยู่ในบัญชี ${g.email}`; }
}
function setGiftMessage(v) { giftState().message = String(v || '').slice(0, 200); }

function giftSectionHTML() {
  const g = giftState();
  return `
    <div class="pt-4 border-t border-white/10">
      <label class="flex items-center justify-between gap-3 cursor-pointer">
        <span class="flex items-center gap-2 text-sm font-bold text-white"><i data-lucide="gift" class="w-4 h-4 text-[#D4AF37]"></i>ซื้อตั๋วให้เพื่อน</span>
        <span class="relative">
          <input type="checkbox" class="peer sr-only" ${g.enabled ? 'checked' : ''} onchange="toggleGift(this.checked)" />
          <span class="block w-11 h-6 rounded-full bg-neutral-700 peer-checked:bg-[#D4AF37] transition-colors"></span>
          <span class="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform peer-checked:translate-x-5"></span>
        </span>
      </label>
      ${g.enabled ? `
        <div class="mt-3 space-y-2">
          <input type="email" value="${escapeHTML(g.email)}" onchange="setGiftEmail(this.value)" onblur="setGiftEmail(this.value)" placeholder="Gmail ของเพื่อน เช่น friend@gmail.com" class="w-full bg-[#1A1A1A] text-white text-sm px-4 py-2.5 rounded-xl border border-white/10 focus:border-[#D4AF37] focus:outline-none" />
          <p id="gift-email-hint" class="text-[11px] text-neutral-500 mt-1">เพื่อนต้องเข้าสู่ระบบด้วย Gmail นี้จึงจะเห็นตั๋วและ QR (คุณจะไม่เห็น QR เพื่อกันการใช้ตั๋วซ้ำ)</p>
          <textarea rows="2" maxlength="200" onchange="setGiftMessage(this.value)" placeholder="ข้อความถึงเพื่อน (ไม่บังคับ)" class="w-full bg-[#1A1A1A] text-white text-sm px-4 py-2.5 rounded-xl border border-white/10 focus:border-[#D4AF37] focus:outline-none resize-none">${escapeHTML(g.message)}</textarea>
        </div>` : ''}
    </div>`;
}

// เรียกจาก handleConfirmPayment ก่อนชำระเงิน
function beforePayment() {
  const u = currentUser();
  if (!u) { openAuth('login', 'กรุณาเข้าสู่ระบบก่อนชำระเงิน', 'checkout'); return false; }
  const g = giftState();
  if (g.enabled) {
    const typed = document.querySelector('input[onchange^="setGiftEmail"]');
    if (typed) setGiftEmail(typed.value);
    if (!GMAIL_RE.test(g.email)) { showToast('กรุณากรอก Gmail ของเพื่อนให้ถูกต้อง (@gmail.com)'); return false; }
    if (g.email === u.email) { showToast('ไม่สามารถซื้อตั๋วให้เพื่อนด้วยอีเมลของตัวเองได้'); return false; }
  }
  // สต็อกอาหารอาจหมดระหว่างรอชำระ
  for (const [id, qty] of Object.entries(state.cartConcessions)) {
    if (qty > getStockLeft(id)) { showToast('สินค้าบางรายการหมดหรือเหลือไม่พอ กรุณาแก้ไขรายการอาหาร'); navigateTo('concessions'); return false; }
  }
  return true;
}

function decorateTicket(ticket) {
  const u = currentUser();
  const g = giftState();
  ticket.buyerEmail = u ? u.email : null;
  ticket.buyerName = u ? u.name : null;
  ticket.ownerEmail = g.enabled ? g.email : (u ? u.email : null);
  ticket.giftMessage = g.enabled ? g.message : '';
  ticket.couponCode = findActiveCoupon(state.promoCode) ? state.promoCode : null;
}

function afterPayment(ticket) {
  deductStock(state.cartConcessions, state.selectedBranch.id);
  if (ticket.couponCode) markCouponUsed(ticket.couponCode, ticket.bookingId);
  state.gift = { enabled: false, email: '', message: '' };
}

function successExtrasHTML(t) {
  const u = currentUser();
  let gift = '';
  if (t.ownerEmail && t.buyerEmail && t.ownerEmail !== t.buyerEmail) {
    const body = `สวัสดี!\n\n${t.buyerName || 'เพื่อนของคุณ'} ซื้อตั๋วภาพยนตร์ให้คุณ\n\nเรื่อง: ${t.movie.title}\nสาขา: ${t.branch.name}\nวันที่: ${t.date.fullDate} เวลา ${t.showtime.time} น.\nที่นั่ง: ${t.seats.map(s => s.id).join(', ')}\nรหัสการจอง: ${t.bookingId}\n${t.giftMessage ? `\nข้อความ: ${t.giftMessage}\n` : ''}\nเข้าสู่ระบบด้วย Gmail นี้ (${t.ownerEmail}) แล้วเปิดเมนู "ตั๋วของฉัน" เพื่อแสดง QR เข้าโรง`;
    gift = `
      <div class="mt-5 rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-4 text-left">
        <p class="text-sm font-bold text-white flex items-center gap-2"><i data-lucide="gift" class="w-4 h-4 text-[#D4AF37]"></i>ส่งตั๋วให้ ${escapeHTML(t.ownerEmail)} แล้ว</p>
        <p class="text-xs text-neutral-300 mt-1">ตั๋วและ QR อยู่ในบัญชีของเพื่อน เพื่อนต้องเข้าสู่ระบบด้วย Gmail นี้จึงจะใช้เข้าโรงได้ ${u && u.email === t.buyerEmail ? '(คุณจะเห็นเฉพาะรายละเอียดการซื้อ)' : ''}</p>
        <a href="mailto:${encodeURIComponent(t.ownerEmail)}?subject=${encodeURIComponent('คุณได้รับตั๋วภาพยนตร์ ' + t.movie.title)}&body=${encodeURIComponent(body)}" class="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gold-gradient text-black text-xs font-bold"><i data-lucide="mail" class="w-4 h-4"></i>แจ้งเพื่อนทางอีเมล</a>
      </div>`;
  }
  return `${gift}
    <div class="mt-5 rounded-2xl border border-white/10 bg-[#121212] p-4 text-center">
      <p class="text-sm font-bold text-white">การจองครั้งนี้เป็นอย่างไรบ้าง?</p>
      <div class="flex justify-center gap-2 mt-3">
        ${SERVICE_FACES.map(([v, e, l]) => `<button onclick="openServiceFeedback(${v})" title="${l}" class="w-11 h-11 rounded-full bg-white/5 hover:bg-white/15 text-2xl transition-transform hover:scale-110">${e}</button>`).join('')}
      </div>
    </div>`;
}

// --------------------------------------------------------------------------
// 5. STOCK — สต็อกป๊อปคอร์นและเครื่องดื่ม แยกตามสาขา เติมใหม่อัตโนมัติทุกวัน
// --------------------------------------------------------------------------
const STOCK_KEY = 'mc_stock_v1';
const STOCK_INITIAL = { c1: 40, c2: 12, c3: 50, c4: 60, c5: 120, c6: 150 };
const LOW_STOCK = 10;

function readStock() {
  let s = LS.get(STOCK_KEY, null);
  if (!s || s.day !== dayKeyOf()) { s = { day: dayKeyOf(), branches: {} }; LS.set(STOCK_KEY, s); }
  return s;
}
function getStockLeft(itemId, branchId = state.selectedBranch && state.selectedBranch.id) {
  const s = readStock();
  const b = s.branches[branchId] || {};
  return b[itemId] != null ? b[itemId] : (STOCK_INITIAL[itemId] != null ? STOCK_INITIAL[itemId] : 99);
}
function setStockLeft(branchId, itemId, value) {
  const s = readStock();
  s.branches[branchId] = s.branches[branchId] || {};
  s.branches[branchId][itemId] = Math.max(0, Math.round(value));
  LS.set(STOCK_KEY, s);
}
function deductStock(cart, branchId) {
  Object.entries(cart).forEach(([id, qty]) => setStockLeft(branchId, id, getStockLeft(id, branchId) - qty));
}
function stockBadgeHTML(left) {
  if (left <= 0) return '<span class="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-neutral-800 text-neutral-400">หมดแล้ว</span>';
  if (left <= LOW_STOCK) return `<span class="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-[#E50914]/20 text-[#ff6b6b]">ใกล้หมด · เหลือ ${left}</span>`;
  return `<span class="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400">มีสินค้า · เหลือ ${left}</span>`;
}
// ถ้าสต็อกลดลงต่ำกว่าจำนวนในตะกร้า (ลูกค้าคนอื่นซื้อ) ปรับตะกร้าให้อัตโนมัติ
function clampCartToStock() {
  const changed = [];
  Object.entries(state.cartConcessions).forEach(([id, qty]) => {
    const left = getStockLeft(id);
    if (qty > left) {
      if (left <= 0) delete state.cartConcessions[id]; else state.cartConcessions[id] = left;
      changed.push(CONCESSIONS_DATA.find(c => c.id === id)?.name || id);
    }
  });
  if (changed.length) showToast(`สต็อกเพิ่งลดลง: ปรับจำนวน ${changed.join(', ')} ให้เท่ากับที่เหลือ`);
}
// จำลองลูกค้าคนอื่นซื้อที่หน้าโรง (อัปเดตสต็อกสด)
setInterval(() => {
  if (state.currentPage !== 'concessions' || document.hidden || Math.random() > 0.35) return;
  const ids = Object.keys(STOCK_INITIAL).filter(id => getStockLeft(id) > 2);
  if (!ids.length) return;
  const id = ids[Math.floor(Math.random() * ids.length)];
  setStockLeft(state.selectedBranch.id, id, getStockLeft(id) - 1);
  clampCartToStock();
  renderApp();
}, 9000);

let stockBranchId = null;
function renderStockPage() {
  const branchId = stockBranchId || state.selectedBranch.id;
  const branch = BRANCHES_DATA.find(b => b.id === branchId);
  const rows = CONCESSIONS_DATA.map(item => {
    const init = STOCK_INITIAL[item.id] || 0;
    const left = getStockLeft(item.id, branchId);
    return { item, init, left, pct: init ? Math.min(100, Math.round((left / init) * 100)) : 0 };
  });
  const low = rows.filter(r => r.left <= LOW_STOCK).length;
  const sold = rows.reduce((s, r) => s + Math.max(0, r.init - r.left), 0);
  return `
    <div class="pb-20 max-w-5xl mx-auto px-4 sm:px-6 pt-6 animate-view">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 class="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5"><i data-lucide="package" class="w-7 h-7 text-[#D4AF37]"></i>สต็อกป๊อปคอร์นและเครื่องดื่ม</h1>
          <p class="text-xs sm:text-sm text-neutral-400">สำหรับพนักงาน · อัปเดตแบบเรียลไทม์ · เติมสินค้าอัตโนมัติทุกวันเวลา 00:00 น.</p>
        </div>
        <select onchange="stockBranchId = this.value; renderApp()" class="custom-select bg-[#151515] text-white text-sm pl-3 pr-9 py-2.5 rounded-xl border border-white/10 appearance-none">
          ${BRANCHES_DATA.map(b => `<option value="${b.id}" ${b.id === branchId ? 'selected' : ''}>${escapeHTML(b.name)}</option>`).join('')}
        </select>
      </div>
      <div class="grid grid-cols-3 gap-3 mb-6">
        <div class="bg-[#121212] border border-white/10 rounded-2xl p-4"><p class="text-[11px] text-neutral-400">ขายแล้ววันนี้</p><p class="text-2xl font-black text-white">${sold} <span class="text-xs font-normal text-neutral-400">ชิ้น</span></p></div>
        <div class="bg-[#121212] border ${low ? 'border-[#E50914]/50' : 'border-white/10'} rounded-2xl p-4"><p class="text-[11px] text-neutral-400">สินค้าใกล้หมด</p><p class="text-2xl font-black ${low ? 'text-[#ff6b6b]' : 'text-white'}">${low} <span class="text-xs font-normal text-neutral-400">รายการ</span></p></div>
        <div class="bg-[#121212] border border-white/10 rounded-2xl p-4"><p class="text-[11px] text-neutral-400">สาขา</p><p class="text-sm font-bold text-white mt-1 line-clamp-2">${escapeHTML(branch ? branch.name : '')}</p></div>
      </div>
      <div class="space-y-3">
        ${rows.map(r => `
          <div class="bg-[#121212] border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4">
            <div class="flex items-center gap-3 flex-1 min-w-0">
              <img src="${r.item.image}" alt="" class="w-14 h-14 rounded-xl object-cover shrink-0" />
              <div class="min-w-0 flex-1">
                <p class="text-sm font-bold text-white truncate">${escapeHTML(r.item.name)}</p>
                <div class="mt-1.5 h-2 rounded-full bg-white/10 overflow-hidden"><div class="h-full rounded-full ${r.left <= 0 ? 'bg-neutral-600' : r.left <= LOW_STOCK ? 'bg-[#E50914]' : 'bg-emerald-500'}" style="width:${r.pct}%"></div></div>
                <p class="mt-1 text-[11px] text-neutral-400">คงเหลือ <b class="text-white">${r.left}</b> / ${r.init} · ${stockBadgeHTML(r.left)}</p>
              </div>
            </div>
            <div class="flex gap-2 shrink-0">
              <button onclick="adjustStock('${branchId}', '${r.item.id}', 10)" class="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold">+10</button>
              <button onclick="adjustStock('${branchId}', '${r.item.id}', 'full')" class="px-3 py-2 rounded-lg bg-[#D4AF37]/15 hover:bg-[#D4AF37]/30 text-[#D4AF37] text-xs font-bold">เติมเต็ม</button>
            </div>
          </div>`).join('')}
      </div>
    </div>`;
}
function adjustStock(branchId, itemId, delta) {
  const init = STOCK_INITIAL[itemId] || 0;
  setStockLeft(branchId, itemId, delta === 'full' ? init : Math.min(init * 2, getStockLeft(itemId, branchId) + delta));
  showToast('อัปเดตสต็อกแล้ว');
  renderApp();
}

// --------------------------------------------------------------------------
// 2. AD COUPONS — ดูโฆษณาให้จบตามรอบเวลา รับคูปองส่วนลดอาหาร
// --------------------------------------------------------------------------
const COUPON_KEY = 'mc_coupons_v1';
const AD_SECONDS = 15;
const COUPON_VALID_DAYS = 7;
const AD_ROUNDS = [
  { id: 'morning', label: 'รอบเช้า', icon: 'sunrise', start: 10 * 60, end: 14 * 60, title: 'ส่วนลดเครื่องดื่ม 20 บาท', amount: 20 },
  { id: 'afternoon', label: 'รอบบ่าย', icon: 'sun', start: 14 * 60, end: 18 * 60, title: 'ส่วนลดป๊อปคอร์น 30 บาท', amount: 30 },
  { id: 'evening', label: 'รอบค่ำ', icon: 'moon-star', start: 18 * 60, end: 24 * 60, title: 'ส่วนลดชุดคอมโบ 50 บาท', amount: 50 }
];
const AD_SLIDES = [
  { emoji: '🍿', title: 'POPCORN FESTIVAL', sub: 'ป๊อปคอร์นคาราเมลเกลือทะเล รสใหม่!', bg: 'from-[#E50914] to-[#7a0006]' },
  { emoji: '🥤', title: 'ICE COLD COMBO', sub: 'น้ำอัดลมรีฟิลฟรีทุกขนาด เฉพาะวันนี้', bg: 'from-sky-600 to-indigo-900' },
  { emoji: '🎬', title: 'MOVIE NIGHT SET', sub: 'ป๊อปคอร์น + น้ำ 2 แก้ว ราคาพิเศษ', bg: 'from-[#D4AF37] to-[#6b4f10]' }
];

const allCoupons = () => LS.get(COUPON_KEY, {});
function userCoupons(email) { return (allCoupons()[email] || []); }
function couponStatus(c) {
  if (c.usedAt) return 'used';
  if (Date.now() > new Date(c.expiresAt).getTime()) return 'expired';
  return 'active';
}
function activeCoupons(email) { return userCoupons(email).filter(c => couponStatus(c) === 'active'); }
function findActiveCoupon(code) {
  const u = currentUser();
  if (!u || !code) return null;
  return activeCoupons(u.email).find(c => c.code === String(code).toUpperCase()) || null;
}
function markCouponUsed(code, bookingId) {
  const u = currentUser();
  if (!u) return;
  const all = allCoupons();
  (all[u.email] || []).forEach(c => { if (c.code === code) { c.usedAt = new Date().toISOString(); c.usedFor = bookingId; } });
  LS.set(COUPON_KEY, all);
}
function roundState(r) {
  const now = new Date();
  const m = now.getHours() * 60 + now.getMinutes();
  const u = currentUser();
  const watched = u && userCoupons(u.email).some(c => c.round === r.id && c.day === dayKeyOf());
  if (watched) return 'done';
  if (m < r.start) return 'upcoming';
  if (m >= r.end) return 'closed';
  return 'open';
}
const fmtHM = (mins) => `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
function currentOpenRound() { return AD_ROUNDS.find(r => roundState(r) === 'open') || null; }

let adTimer = null;
let adElapsed = 0;
let adRound = null;

function startAd(roundId) {
  const u = currentUser();
  if (!u) { openAuth('login', 'เข้าสู่ระบบเพื่อดูโฆษณาและเก็บคูปองเข้าบัญชีของคุณ', 'rewards'); return; }
  const r = AD_ROUNDS.find(x => x.id === roundId);
  const st = r && roundState(r);
  if (st === 'done') { showToast('คุณรับคูปองรอบนี้ไปแล้ววันนี้'); return; }
  if (st !== 'open') { showToast(`${r.label}เปิดให้ดูเวลา ${fmtHM(r.start)}–${fmtHM(r.end)} น.`); return; }
  adRound = r;
  adElapsed = 0;
  renderAdPlayer();
  showModal('ad-modal');
  clearInterval(adTimer);
  adTimer = setInterval(adTick, 250);
}

function adIsVisible() { return !document.hidden && document.hasFocus(); }

function adTick() {
  const paused = !adIsVisible();
  const pausedEl = document.getElementById('ad-paused');
  if (pausedEl) pausedEl.classList.toggle('hidden', !paused);
  if (paused) return; // ต้องดูอยู่ที่หน้านี้เท่านั้น เวลาไม่เดินถ้าสลับแท็บ/แอป
  adElapsed += 0.25;
  const left = Math.max(0, Math.ceil(AD_SECONDS - adElapsed));
  const bar = document.getElementById('ad-progress');
  if (bar) bar.style.width = `${Math.min(100, (adElapsed / AD_SECONDS) * 100)}%`;
  const lbl = document.getElementById('ad-left');
  if (lbl) lbl.textContent = left > 0 ? `รับคูปองใน ${left} วินาที` : 'ดูจบแล้ว!';
  const slideIdx = Math.min(AD_SLIDES.length - 1, Math.floor((adElapsed / AD_SECONDS) * AD_SLIDES.length));
  document.querySelectorAll('[data-ad-slide]').forEach(el => el.classList.toggle('opacity-0', Number(el.dataset.adSlide) !== slideIdx));
  if (adElapsed >= AD_SECONDS) completeAd();
}

function renderAdPlayer() {
  document.getElementById('ad-modal-content').innerHTML = `
    <div class="relative aspect-video rounded-3xl overflow-hidden border border-white/15 shadow-2xl bg-black">
      ${AD_SLIDES.map((s, i) => `
        <div data-ad-slide="${i}" class="absolute inset-0 bg-gradient-to-br ${s.bg} flex flex-col items-center justify-center text-center p-6 transition-opacity duration-700 ${i ? 'opacity-0' : ''}">
          <div class="text-7xl sm:text-8xl ad-bounce">${s.emoji}</div>
          <p class="mt-4 text-2xl sm:text-4xl font-black text-white tracking-wider">${s.title}</p>
          <p class="mt-2 text-sm sm:text-lg text-white/90">${s.sub}</p>
        </div>`).join('')}
      <span class="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/60 text-[11px] font-bold text-white">โฆษณา</span>
      <button onclick="closeAd()" aria-label="ปิดโฆษณา" class="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
      <div id="ad-paused" class="hidden absolute inset-0 bg-black/70 flex flex-col items-center justify-center text-center p-6">
        <i data-lucide="pause-circle" class="w-12 h-12 text-white"></i>
        <p class="mt-2 font-bold text-white">โฆษณาหยุดชั่วคราว</p>
        <p class="text-xs text-neutral-300">ต้องเปิดหน้านี้ค้างไว้จนจบจึงจะได้รับคูปอง</p>
      </div>
      <div class="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
        <div class="flex items-center justify-between text-xs text-white mb-1.5"><span>${escapeHTML(adRound.label)} · ${escapeHTML(adRound.title)}</span><span id="ad-left" class="font-bold tabular-nums">รับคูปองใน ${AD_SECONDS} วินาที</span></div>
        <div class="h-1.5 rounded-full bg-white/20 overflow-hidden"><div id="ad-progress" class="h-full bg-[#D4AF37]" style="width:0%"></div></div>
      </div>
    </div>`;
  lucide.createIcons();
}

function closeAd() {
  if (adElapsed < AD_SECONDS && !confirm('ถ้าปิดตอนนี้จะไม่ได้รับคูปอง ต้องการปิดโฆษณาหรือไม่?')) return;
  clearInterval(adTimer);
  adTimer = null;
  hideModal('ad-modal');
}

function completeAd() {
  clearInterval(adTimer);
  adTimer = null;
  const u = currentUser();
  if (!u || !adRound) { hideModal('ad-modal'); return; }
  const all = allCoupons();
  const list = all[u.email] || [];
  if (list.some(c => c.round === adRound.id && c.day === dayKeyOf())) { hideModal('ad-modal'); return; }
  const coupon = {
    code: `AD${randomCode(6)}`,
    title: adRound.title,
    amount: adRound.amount,
    round: adRound.id,
    day: dayKeyOf(),
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + COUPON_VALID_DAYS * 864e5).toISOString(),
    usedAt: null
  };
  list.unshift(coupon);
  all[u.email] = list;
  LS.set(COUPON_KEY, all);
  document.getElementById('ad-modal-content').innerHTML = `
    <div class="rounded-3xl border border-[#D4AF37]/60 bg-gradient-to-b from-[#1A1814] to-[#0f0f0f] p-8 text-center shadow-2xl">
      <div class="text-6xl">🎉</div>
      <p class="mt-3 text-2xl font-black text-white">ได้รับคูปองแล้ว!</p>
      <p class="text-sm text-neutral-300 mt-1">${escapeHTML(coupon.title)} · ใช้ได้ถึง ${escapeHTML(new Date(coupon.expiresAt).toLocaleDateString('th-TH'))}</p>
      <div class="mt-5 inline-block px-6 py-3 rounded-2xl border-2 border-dashed border-[#D4AF37] font-mono text-2xl font-black tracking-widest text-[#D4AF37]">${coupon.code}</div>
      <p class="text-[11px] text-neutral-500 mt-3">เลือกใช้คูปองได้ในหน้าชำระเงิน (ลดเฉพาะค่าอาหารและเครื่องดื่ม)</p>
      <button onclick="hideModal('ad-modal'); renderApp()" class="mt-6 px-8 py-3 rounded-xl bg-gold-gradient text-black font-extrabold text-sm">เยี่ยมเลย</button>
    </div>`;
}

function couponCardHTML(c) {
  const st = couponStatus(c);
  return `
    <div class="relative flex items-stretch rounded-2xl overflow-hidden border ${st === 'active' ? 'border-[#D4AF37]/50' : 'border-white/10 opacity-60'} bg-[#121212]">
      <div class="w-20 shrink-0 bg-gold-gradient flex flex-col items-center justify-center text-black">
        <span class="text-xl font-black">${c.amount}฿</span><span class="text-[10px] font-bold">ส่วนลด</span>
      </div>
      <div class="flex-1 p-3 min-w-0">
        <p class="text-sm font-bold text-white truncate">${escapeHTML(c.title)}</p>
        <p class="font-mono text-xs text-[#D4AF37] tracking-wider">${escapeHTML(c.code)}</p>
        <p class="text-[11px] text-neutral-500 mt-0.5">${st === 'used' ? `ใช้แล้ว · ${escapeHTML(thaiDateTime(c.usedAt))}` : st === 'expired' ? 'หมดอายุแล้ว' : `ใช้ได้ถึง ${escapeHTML(new Date(c.expiresAt).toLocaleDateString('th-TH'))}`}</p>
      </div>
    </div>`;
}

function renderRewardsPage() {
  const u = currentUser();
  const coupons = u ? userCoupons(u.email) : [];
  const now = new Date();
  const m = now.getHours() * 60 + now.getMinutes();
  return `
    <div class="pb-20 max-w-5xl mx-auto px-4 sm:px-6 pt-6 animate-view">
      <div class="relative overflow-hidden rounded-3xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#2a1f05] via-[#141414] to-[#2a0507] p-6 sm:p-10">
        <div class="absolute -right-6 -top-6 text-[9rem] opacity-20 select-none">🍿</div>
        <span class="text-[11px] px-2.5 py-1 rounded-full bg-[#E50914] text-white font-bold">FREE COUPON</span>
        <h1 class="mt-3 text-2xl sm:text-4xl font-black text-white">ดูโฆษณา ${AD_SECONDS} วินาที<br/><span class="text-gold-gradient">รับคูปองอาหารฟรี</span></h1>
        <p class="mt-2 text-sm text-neutral-300 max-w-xl">ดูโฆษณาให้จบตามรอบเวลาที่กำหนด วันละสูงสุด ${AD_ROUNDS.length} ครั้ง คูปองใช้ลดค่าป๊อปคอร์นและเครื่องดื่มเมื่อจองตั๋วออนไลน์ อายุ ${COUPON_VALID_DAYS} วัน</p>
      </div>

      <h2 class="mt-8 mb-4 text-lg sm:text-xl font-black text-white">รอบโฆษณาวันนี้</h2>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        ${AD_ROUNDS.map(r => {
          const st = roundState(r);
          const status = st === 'open' ? `<span class="text-emerald-400">● เปิดอยู่ · ปิด ${fmtHM(r.end)} น.</span>`
            : st === 'done' ? '<span class="text-[#D4AF37]">✓ รับคูปองแล้ววันนี้</span>'
            : st === 'upcoming' ? `<span class="text-neutral-400">เริ่ม ${fmtHM(r.start)} น. · อีก ${Math.floor((r.start - m) / 60)} ชม. ${(r.start - m) % 60} นาที</span>`
            : '<span class="text-neutral-500">หมดเวลาแล้ววันนี้</span>';
          return `
            <div class="bg-[#121212] border ${st === 'open' ? 'border-emerald-500/50 shadow-lg shadow-emerald-500/10' : 'border-white/10'} rounded-2xl p-5 flex flex-col">
              <div class="flex items-center justify-between">
                <span class="w-10 h-10 rounded-xl bg-[#D4AF37]/15 text-[#D4AF37] flex items-center justify-center"><i data-lucide="${r.icon}" class="w-5 h-5"></i></span>
                <span class="text-xs font-mono text-neutral-400">${fmtHM(r.start)}–${fmtHM(r.end)}</span>
              </div>
              <p class="mt-3 font-bold text-white">${r.label}</p>
              <p class="text-sm text-[#D4AF37] font-semibold">${r.title}</p>
              <p class="text-[11px] mt-1 flex-1">${status}</p>
              <button onclick="startAd('${r.id}')" ${st === 'open' ? '' : 'disabled'} class="mt-4 py-2.5 rounded-xl font-bold text-sm transition-all ${st === 'open' ? 'bg-gold-gradient text-black hover:brightness-110' : 'bg-white/5 text-neutral-500 cursor-not-allowed'}">
                ${st === 'open' ? '▶ ดูโฆษณารับคูปอง' : st === 'done' ? 'รับแล้ว' : 'ยังไม่เปิด'}
              </button>
            </div>`;
        }).join('')}
      </div>

      <div class="mt-8 flex items-center justify-between mb-4">
        <h2 class="text-lg sm:text-xl font-black text-white">คูปองของฉัน</h2>
        ${u ? `<span class="text-xs text-neutral-400">ใช้ได้ ${activeCoupons(u.email).length} ใบ</span>` : ''}
      </div>
      ${!u ? `<div class="bg-[#121212] border border-white/10 rounded-2xl p-8 text-center">
          <p class="text-sm text-neutral-400">เข้าสู่ระบบเพื่อเก็บคูปองไว้ในบัญชีของคุณ</p>
          <button onclick="openAuth('login', '', 'rewards')" class="mt-3 px-6 py-2.5 rounded-xl bg-gold-gradient text-black font-bold text-sm">เข้าสู่ระบบ</button>
        </div>`
        : coupons.length ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${coupons.map(couponCardHTML).join('')}</div>`
        : '<div class="bg-[#121212] border border-white/10 rounded-2xl p-8 text-center text-sm text-neutral-400">ยังไม่มีคูปอง ดูโฆษณาในรอบที่เปิดอยู่เพื่อรับคูปองแรก</div>'}

      <div class="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-neutral-400">
        <div class="bg-[#121212] border border-white/10 rounded-2xl p-4"><b class="text-white block mb-1">1. ดูให้จบ ${AD_SECONDS} วินาที</b>ถ้าสลับแท็บหรือแอป โฆษณาจะหยุดและเวลาไม่นับ</div>
        <div class="bg-[#121212] border border-white/10 rounded-2xl p-4"><b class="text-white block mb-1">2. รอบละ 1 คูปองต่อวัน</b>แต่ละรอบให้ส่วนลดต่างกัน เปิดตามเวลาที่กำหนดเท่านั้น</div>
        <div class="bg-[#121212] border border-white/10 rounded-2xl p-4"><b class="text-white block mb-1">3. ใช้ตอนชำระเงิน</b>ลดเฉพาะค่าอาหารและเครื่องดื่ม ต้องสั่งอาหารพร้อมตั๋ว</div>
      </div>
    </div>`;
}

function couponPickerHTML() {
  const u = currentUser();
  if (!u) return '';
  const list = activeCoupons(u.email);
  const food = getConcessionTotal();
  if (!list.length) {
    return `<div class="pt-4 border-t border-white/10 text-xs text-neutral-400 flex items-center justify-between gap-3">
      <span class="flex items-center gap-2"><i data-lucide="ticket-percent" class="w-4 h-4 text-[#D4AF37]"></i>ยังไม่มีคูปองอาหาร</span>
      <button onclick="navigateTo('rewards')" class="text-[#D4AF37] font-semibold hover:underline">ดูโฆษณารับคูปอง →</button>
    </div>`;
  }
  return `
    <div class="pt-4 border-t border-white/10">
      <p class="text-xs text-neutral-400 mb-2 flex items-center gap-2"><i data-lucide="ticket-percent" class="w-4 h-4 text-[#D4AF37]"></i>${L('คูปองของคุณ', 'Your coupons')} ${!food && list.some(c => c.kind !== 'ticket') ? `<span class="text-amber-300">${L('(คูปองอาหารต้องสั่งอาหารหรือเครื่องดื่มก่อน)', '(food coupons need food or drinks)')}</span>` : ''}</p>
      <div class="flex flex-wrap gap-2">
        ${list.map(c => {
          const active = state.promoCode === c.code;
          const usable = c.kind === 'ticket' ? state.selectedSeats.some(s => !String(s.id).startsWith('A')) : food > 0;
          const label = c.kind === 'ticket' ? L('ตั๋วฟรี 1 ที่นั่ง', '1 free seat') : L(`ลดอาหาร ${c.amount}฿`, `${c.amount}฿ off food`);
          return `<button onclick="applyFoodCoupon('${c.code}')" ${usable ? '' : 'disabled'} class="px-3 py-2 rounded-xl border text-xs font-bold transition-all disabled:opacity-40 ${active ? 'bg-[#D4AF37] text-black border-[#D4AF37]' : 'bg-[#1A1A1A] text-[#D4AF37] border-[#D4AF37]/40 hover:bg-[#D4AF37]/10'}">${active ? '✓ ' : ''}${label} · ${c.code}</button>`;
        }).join('')}
      </div>
    </div>`;
}

// ---------- ส่วนลดทุกแบบคำนวณใหม่ทุกครั้งที่ตะกร้าเปลี่ยน (กันส่วนลดค้าง) ----------
const isWeekdayISO = (iso) => { const d = new Date(iso + 'T00:00:00').getDay(); return d >= 1 && d <= 5; };
function cheapestEligibleSeat() {
  const prices = state.selectedSeats.filter(s => !String(s.id).startsWith('A')).map(s => s.price);
  return prices.length ? Math.min(...prices) : 0;
}
function computePromoDiscount(code) {
  code = String(code || '').toUpperCase();
  const seats = getSeatTotal();
  const food = getConcessionTotal();
  if (!code) return 0;
  if (code === 'MAJOR100') return Math.min(100, seats + food);
  if (code === 'VIP50') return Math.min(50, seats + food);
  if (code === 'POP20') return Math.round(food * 0.2);
  if (code === 'STUDENT50') return isWeekdayISO(state.selectedDate.iso) ? Math.min(seats, 50 * state.selectedSeats.length) : 0;
  const c = findActiveCoupon(code);
  if (c) return c.kind === 'ticket' ? Math.min(c.amount, cheapestEligibleSeat()) : Math.min(c.amount, food);
  return 0;
}
function syncPromoDiscount() {
  if (!state.promoCode) { state.discountAmount = 0; return; }
  const d = computePromoDiscount(state.promoCode);
  if (d === state.discountAmount) return;
  if (d === 0 && state.discountAmount > 0) {
    showToast(L(`ยกเลิกโค้ด ${state.promoCode} เพราะรายการไม่ตรงเงื่อนไขแล้ว`, `${state.promoCode} removed — your order no longer qualifies`));
    state.promoCode = '';
  }
  state.discountAmount = d;
}

function applyFoodCoupon(code) {
  const c = findActiveCoupon(code);
  if (!c) { showToast(L('คูปองนี้ใช้ไม่ได้แล้ว', 'This coupon is no longer valid')); return false; }
  if (c.kind === 'ticket') {
    if (!cheapestEligibleSeat()) { showToast(L('คูปองตั๋วฟรีใช้กับที่นั่ง Normal/Honeymoon เท่านั้น', 'The free-seat coupon works on Normal/Honeymoon seats only')); return false; }
  } else if (!getConcessionTotal()) {
    showToast(L('คูปองอาหารใช้ได้เมื่อสั่งป๊อปคอร์นหรือเครื่องดื่ม', 'Food coupons need popcorn or drinks in your order'));
    return false;
  }
  state.promoCode = c.code;
  state.discountAmount = computePromoDiscount(c.code);
  showToast(L(`ใช้คูปอง ${c.code} ลด ${state.discountAmount} บาท`, `Coupon ${c.code} applied: ${state.discountAmount} THB off`));
  renderApp();
  return true;
}

function homeExtrasHTML() {
  const open = currentOpenRound();
  return `
    <section class="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
      <div class="lg:col-span-1 lg:order-2">${trendingHTML()}</div>
      <button onclick="navigateTo('rewards')" class="lg:col-span-2 lg:order-1 group w-full text-left relative overflow-hidden rounded-3xl border border-[#D4AF37]/40 bg-gradient-to-r from-[#2a1f05] via-[#141414] to-[#2a0507] p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center gap-4 hover:border-[#D4AF37] transition-colors">
        <div class="text-5xl sm:text-6xl ad-bounce">🍿</div>
        <div class="flex-1">
          <p class="text-[11px] font-bold text-[#D4AF37] tracking-wider">WATCH & EARN</p>
          <p class="text-lg sm:text-2xl font-black text-white">ดูโฆษณา ${AD_SECONDS} วินาที รับคูปองอาหารฟรี</p>
          <p class="text-xs sm:text-sm text-neutral-400 mt-1">${open ? `<span class="text-emerald-400">● ${open.label}เปิดอยู่ถึง ${fmtHM(open.end)} น.</span> · ${open.title}` : 'วันละ 3 รอบ: เช้า 10:00 · บ่าย 14:00 · ค่ำ 18:00'}</p>
        </div>
        <span class="shrink-0 px-5 py-3 rounded-xl bg-gold-gradient text-black font-extrabold text-sm group-hover:brightness-110">รับคูปอง →</span>
      </button>
    </section>`;
}

// --------------------------------------------------------------------------
// 4. REVIEWS / FEEDBACK — รีวิวความรู้สึกต่อภาพยนตร์ + ความคิดเห็นต่อบริการ
// --------------------------------------------------------------------------
const REVIEW_KEY = 'mc_reviews_v1';
const FEELINGS = [
  ['love', '😍', 'ประทับใจ'], ['fun', '😂', 'สนุก'], ['thrill', '😱', 'ลุ้นระทึก'],
  ['touched', '😢', 'ซึ้ง'], ['meh', '😐', 'เฉย ๆ'], ['upset', '😡', 'ผิดหวัง']
];
const feelingOf = (id) => FEELINGS.find(f => f[0] === id) || FEELINGS[4];
const allReviews = () => LS.get(REVIEW_KEY, {});
const movieReviews = (movieId) => allReviews()[movieId] || [];

function reviewDraft(movieId) {
  if (!state.reviewDraft || state.reviewDraft.movieId !== movieId) {
    const u = currentUser();
    const mine = u && movieReviews(movieId).find(r => r.email === u.email);
    state.reviewDraft = { movieId, feeling: mine ? mine.feeling : '', stars: mine ? mine.stars : 0, text: mine ? mine.text : '', editing: false };
  }
  return state.reviewDraft;
}
function setDraftFeeling(id) { reviewDraft(state.selectedMovie.id).feeling = id; renderApp(); }
function setDraftStars(n) { reviewDraft(state.selectedMovie.id).stars = n; renderApp(); }
function setDraftText(v) { reviewDraft(state.selectedMovie.id).text = String(v).slice(0, 500); const c = document.getElementById('review-count'); if (c) c.textContent = `${reviewDraft(state.selectedMovie.id).text.length}/500`; }
function editMyReview() { reviewDraft(state.selectedMovie.id).editing = true; renderApp(); }
function setReviewSort(s) { state.reviewSort = s; renderApp(); }

function userHasTicketFor(email, movieId) {
  return state.myTickets.some(t => t.movie && t.movie.id === movieId && (t.ownerEmail === email));
}

function submitReview() {
  const u = currentUser();
  if (!u) { openAuth('login', 'เข้าสู่ระบบเพื่อแสดงความรู้สึกต่อภาพยนตร์', 'movie_detail'); return; }
  const m = state.selectedMovie;
  const d = reviewDraft(m.id);
  const text = (d.text || '').trim();
  if (!d.feeling) return showToast('เลือกอีโมจิที่ตรงกับความรู้สึกของคุณ');
  if (!d.stars) return showToast('ให้คะแนนดาวก่อนส่งรีวิว');
  if (text.length < 5) return showToast('เขียนความรู้สึกอย่างน้อย 5 ตัวอักษร');
  const all = allReviews();
  const list = all[m.id] || [];
  const existing = list.find(r => r.email === u.email);
  if (existing) {
    Object.assign(existing, { feeling: d.feeling, stars: d.stars, text, updatedAt: new Date().toISOString() });
  } else {
    list.unshift({ id: randomCode(8), email: u.email, name: u.name, feeling: d.feeling, stars: d.stars, text, createdAt: new Date().toISOString(), likes: [], verified: userHasTicketFor(u.email, m.id) });
  }
  all[m.id] = list;
  LS.set(REVIEW_KEY, all);
  d.editing = false;
  showToast(existing ? 'แก้ไขรีวิวแล้ว' : 'ขอบคุณที่แบ่งปันความรู้สึก!');
  renderApp();
}

function deleteMyReview() {
  const u = currentUser();
  if (!u || !confirm('ลบรีวิวของคุณใช่หรือไม่?')) return;
  const m = state.selectedMovie;
  const all = allReviews();
  all[m.id] = (all[m.id] || []).filter(r => r.email !== u.email);
  LS.set(REVIEW_KEY, all);
  state.reviewDraft = null;
  showToast('ลบรีวิวแล้ว');
  renderApp();
}

function toggleReviewLike(reviewId) {
  const u = currentUser();
  if (!u) { openAuth('login', 'เข้าสู่ระบบเพื่อกดว่ารีวิวนี้มีประโยชน์'); return; }
  const m = state.selectedMovie;
  const all = allReviews();
  const r = (all[m.id] || []).find(x => x.id === reviewId);
  if (!r) return;
  if (r.email === u.email) { showToast('ไม่สามารถกดถูกใจรีวิวของตัวเองได้'); return; }
  r.likes = r.likes || [];
  r.likes = r.likes.includes(u.email) ? r.likes.filter(e => e !== u.email) : [...r.likes, u.email];
  LS.set(REVIEW_KEY, all);
  renderApp();
}

function starsHTML(n, size = 'w-4 h-4') {
  return Array.from({ length: 5 }, (_, i) => `<i data-lucide="star" class="${size} ${i < n ? 'text-[#D4AF37] fill-[#D4AF37]' : 'text-neutral-600'}"></i>`).join('');
}

function reviewsSectionHTML(m) {
  const u = currentUser();
  const list = [...movieReviews(m.id)];
  const sort = state.reviewSort || 'new';
  list.sort((a, b) => sort === 'helpful' ? (b.likes || []).length - (a.likes || []).length : new Date(b.createdAt) - new Date(a.createdAt));
  const avg = list.length ? list.reduce((s, r) => s + r.stars, 0) / list.length : 0;
  const counts = FEELINGS.map(f => [f, list.filter(r => r.feeling === f[0]).length]);
  const mine = u && list.find(r => r.email === u.email);
  const d = reviewDraft(m.id);
  const showForm = u && (!mine || d.editing);

  const form = showForm ? `
    <div class="bg-[#121212] border border-[#D4AF37]/30 rounded-2xl p-5 space-y-4">
      <p class="text-sm font-bold text-white">${mine ? 'แก้ไขความรู้สึกของคุณ' : m.status === 'coming_soon' ? 'คุณคาดหวังกับเรื่องนี้แค่ไหน?' : 'ดูแล้วรู้สึกอย่างไร?'}</p>
      <div class="flex flex-wrap gap-2">
        ${FEELINGS.map(([id, e, l]) => `<button onclick="setDraftFeeling('${id}')" class="flex items-center gap-1.5 px-3 py-2 rounded-full border text-sm transition-all ${d.feeling === id ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-white scale-105' : 'border-white/10 text-neutral-300 hover:border-white/30'}"><span class="text-lg">${e}</span>${l}</button>`).join('')}
      </div>
      <div class="flex items-center gap-1">
        ${Array.from({ length: 5 }, (_, i) => `<button onclick="setDraftStars(${i + 1})" aria-label="${i + 1} ดาว" class="p-0.5"><i data-lucide="star" class="w-7 h-7 ${i < d.stars ? 'text-[#D4AF37] fill-[#D4AF37]' : 'text-neutral-600 hover:text-[#D4AF37]'}"></i></button>`).join('')}
        <span class="ml-2 text-xs text-neutral-400">${d.stars ? `${d.stars}/5` : 'แตะเพื่อให้คะแนน'}</span>
      </div>
      <div>
        <textarea rows="3" maxlength="500" oninput="setDraftText(this.value)" placeholder="เล่าความรู้สึกของคุณ (ห้ามสปอยล์!)" class="w-full bg-[#1A1A1A] text-white text-sm px-4 py-3 rounded-xl border border-white/10 focus:border-[#D4AF37] focus:outline-none resize-none">${escapeHTML(d.text)}</textarea>
        <div class="flex items-center justify-between mt-1 text-[11px] text-neutral-500"><span>รีวิวโดย ${escapeHTML(u.name)}</span><span id="review-count">${(d.text || '').length}/500</span></div>
      </div>
      <div class="flex gap-2">
        <button onclick="submitReview()" class="px-6 py-2.5 rounded-xl bg-gold-gradient text-black font-extrabold text-sm">${mine ? 'บันทึกการแก้ไข' : 'ส่งความรู้สึก'}</button>
        ${mine ? `<button onclick="reviewDraft(state.selectedMovie.id).editing=false; renderApp()" class="px-4 py-2.5 rounded-xl bg-white/10 text-white text-sm font-semibold">ยกเลิก</button>` : ''}
      </div>
    </div>` : !u ? `
    <div class="bg-[#121212] border border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
      <p class="text-sm text-neutral-300">เข้าสู่ระบบเพื่อแสดงความรู้สึกต่อภาพยนตร์เรื่องนี้</p>
      <button onclick="openAuth('login', '', 'movie_detail')" class="px-5 py-2.5 rounded-xl bg-gold-gradient text-black font-bold text-sm">เข้าสู่ระบบ</button>
    </div>` : '';

  const item = (r) => {
    const [, e, l] = feelingOf(r.feeling);
    const isMine = u && r.email === u.email;
    const liked = u && (r.likes || []).includes(u.email);
    return `
      <div class="bg-[#121212] border ${isMine ? 'border-[#D4AF37]/40' : 'border-white/10'} rounded-2xl p-4 sm:p-5">
        <div class="flex items-start gap-3">
          <span class="w-10 h-10 shrink-0 rounded-full bg-white/10 flex items-center justify-center text-2xl">${e}</span>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-sm font-bold text-white">${escapeHTML(r.name)}</span>
              ${r.verified ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-semibold">✓ ซื้อตั๋วแล้ว</span>' : ''}
              ${isMine ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-[#D4AF37]/20 text-[#D4AF37] font-semibold">รีวิวของคุณ</span>' : ''}
              <span class="text-[11px] text-neutral-500">${escapeHTML(thaiDateTime(r.updatedAt || r.createdAt))}${r.updatedAt ? ' · แก้ไขแล้ว' : ''}</span>
            </div>
            <div class="flex items-center gap-2 mt-1"><span class="flex">${starsHTML(r.stars, 'w-3.5 h-3.5')}</span><span class="text-xs text-neutral-400">รู้สึก${l}</span></div>
            <p class="text-sm text-neutral-200 mt-2 whitespace-pre-line break-words">${escapeHTML(r.text)}</p>
            <div class="flex items-center gap-3 mt-3 text-xs">
              <button onclick="toggleReviewLike('${r.id}')" class="flex items-center gap-1.5 ${liked ? 'text-[#D4AF37]' : 'text-neutral-400 hover:text-white'}"><i data-lucide="thumbs-up" class="w-3.5 h-3.5"></i>มีประโยชน์ ${(r.likes || []).length || ''}</button>
              ${isMine ? `<button onclick="editMyReview()" class="text-neutral-400 hover:text-white">แก้ไข</button><button onclick="deleteMyReview()" class="text-[#ff6b6b] hover:underline">ลบ</button>` : ''}
            </div>
          </div>
        </div>
      </div>`;
  };

  return `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 mt-12">
      <div class="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3 mb-5">
        <h2 class="text-lg sm:text-2xl font-black text-white">ความรู้สึกของผู้ชม <span class="text-xs font-normal text-[#D4AF37] ml-1">FEEDBACK</span></h2>
        ${list.length > 1 ? `<div class="flex gap-1 text-xs">${[['new', 'ล่าสุด'], ['helpful', 'มีประโยชน์สุด']].map(([id, l]) => `<button onclick="setReviewSort('${id}')" class="px-3 py-1.5 rounded-full ${sort === id ? 'bg-[#D4AF37] text-black font-bold' : 'bg-white/5 text-neutral-300'}">${l}</button>`).join('')}</div>` : ''}
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div class="bg-[#121212] border border-white/10 rounded-2xl p-5 h-fit">
          <div class="flex items-end gap-2"><span class="text-4xl font-black text-white">${list.length ? avg.toFixed(1) : '–'}</span><span class="text-sm text-neutral-400 mb-1">/ 5</span></div>
          <div class="flex mt-1">${starsHTML(Math.round(avg))}</div>
          <p class="text-xs text-neutral-400 mt-1">จาก ${list.length} ความคิดเห็น</p>
          <div class="mt-4 space-y-2">
            ${counts.map(([[, e, l], n]) => `
              <div class="flex items-center gap-2 text-xs">
                <span class="w-5 text-base">${e}</span><span class="w-16 text-neutral-300">${l}</span>
                <div class="flex-1 h-2 rounded-full bg-white/10 overflow-hidden"><div class="h-full bg-[#D4AF37] rounded-full" style="width:${list.length ? (n / list.length) * 100 : 0}%"></div></div>
                <span class="w-5 text-right text-neutral-400">${n}</span>
              </div>`).join('')}
          </div>
        </div>
        <div class="lg:col-span-2 space-y-3">
          ${form}
          ${list.length ? list.map(item).join('') : `<div class="bg-[#121212] border border-white/10 rounded-2xl p-8 text-center"><div class="text-4xl">💬</div><p class="mt-2 text-sm text-neutral-300">ยังไม่มีใครแชร์ความรู้สึก</p><p class="text-xs text-neutral-500">เป็นคนแรกที่บอกว่าเรื่องนี้เป็นอย่างไร</p></div>`}
        </div>
      </div>
    </section>`;
}

// ความคิดเห็นต่อบริการ (เว็บไซต์ / การจอง / โรงภาพยนตร์)
const SERVICE_KEY = 'mc_service_feedback_v1';
const SERVICE_FACES = [[1, '😡', 'แย่มาก'], [2, '😕', 'ไม่ค่อยดี'], [3, '😐', 'พอใช้'], [4, '🙂', 'ดี'], [5, '😍', 'ดีมาก']];
let serviceScore = 0;

function openServiceFeedback(score = 0) {
  serviceScore = score;
  renderServiceFeedback();
  showModal('feedback-modal');
}
function closeServiceFeedback() { hideModal('feedback-modal'); }
function setServiceScore(n) { serviceScore = n; renderServiceFeedback(); }

function renderServiceFeedback(done = false) {
  const el = document.getElementById('feedback-modal-content');
  if (done) {
    el.innerHTML = `<div class="p-8 text-center"><div class="text-5xl">💛</div><p class="mt-3 text-xl font-black text-white">ขอบคุณสำหรับความคิดเห็น</p><p class="text-sm text-neutral-400 mt-1">เราจะนำไปปรับปรุงบริการให้ดียิ่งขึ้น</p><button onclick="closeServiceFeedback()" class="mt-6 px-6 py-2.5 rounded-xl bg-gold-gradient text-black font-bold text-sm">ปิด</button></div>`;
    return;
  }
  const keep = { cat: document.getElementById('svc-cat')?.value, text: document.getElementById('svc-text')?.value };
  el.innerHTML = `
    <button onclick="closeServiceFeedback()" aria-label="ปิด" class="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 text-white flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
    <div class="p-6 sm:p-8 space-y-4">
      <h2 class="text-xl font-black text-white">บอกความรู้สึกต่อบริการของเรา</h2>
      <div class="flex justify-between">
        ${SERVICE_FACES.map(([v, e, l]) => `<button onclick="setServiceScore(${v})" class="flex flex-col items-center gap-1 p-2 rounded-2xl transition-all ${serviceScore === v ? 'bg-[#D4AF37]/20 scale-110' : 'hover:bg-white/5'}"><span class="text-3xl">${e}</span><span class="text-[10px] ${serviceScore === v ? 'text-[#D4AF37]' : 'text-neutral-400'}">${l}</span></button>`).join('')}
      </div>
      <select id="svc-cat" class="custom-select w-full bg-[#1A1A1A] text-white text-sm pl-4 pr-9 py-3 rounded-xl border border-white/10 appearance-none">
        ${['การจองตั๋ว', 'เว็บไซต์', 'โรงภาพยนตร์ / ที่นั่ง', 'อาหารและเครื่องดื่ม', 'พนักงาน', 'อื่น ๆ'].map(c => `<option ${keep.cat === c ? 'selected' : ''}>${c}</option>`).join('')}
      </select>
      <textarea id="svc-text" rows="4" maxlength="500" placeholder="เล่าให้เราฟังเพิ่มเติม (ไม่บังคับ)" class="w-full bg-[#1A1A1A] text-white text-sm px-4 py-3 rounded-xl border border-white/10 focus:border-[#D4AF37] focus:outline-none resize-none">${escapeHTML(keep.text || '')}</textarea>
      <button onclick="submitServiceFeedback()" class="w-full py-3 rounded-xl bg-gold-gradient text-black font-extrabold text-sm">ส่งความคิดเห็น</button>
    </div>`;
  lucide.createIcons();
}

function submitServiceFeedback() {
  if (!serviceScore) { showToast('เลือกอีโมจิที่ตรงกับความรู้สึกของคุณก่อน'); return; }
  const u = currentUser();
  const list = LS.get(SERVICE_KEY, []);
  list.unshift({
    score: serviceScore,
    category: document.getElementById('svc-cat').value,
    text: (document.getElementById('svc-text').value || '').trim().slice(0, 500),
    email: u ? u.email : null,
    at: new Date().toISOString()
  });
  LS.set(SERVICE_KEY, list.slice(0, 200));
  renderServiceFeedback(true);
}

// --------------------------------------------------------------------------
// PROFILE PAGE
// --------------------------------------------------------------------------
function renderProfilePage() {
  const u = currentUser();
  if (!u) return loginRequiredHTML('บัญชีของฉัน', 'เข้าสู่ระบบเพื่อดูข้อมูลบัญชี คูปอง และรีวิวของคุณ');
  const tickets = visibleTickets();
  const reviews = Object.entries(allReviews()).flatMap(([mid, list]) => list.filter(r => r.email === u.email).map(r => ({ ...r, movie: MOVIES_DATA.find(m => m.id === mid) }))).filter(r => r.movie);
  const coupons = userCoupons(u.email);
  return `
    <div class="pb-20 max-w-4xl mx-auto px-4 sm:px-6 pt-6 animate-view space-y-6">
      <div class="flex flex-col sm:flex-row items-center sm:items-end gap-4 bg-[#121212] border border-white/10 rounded-3xl p-6">
        <span class="w-20 h-20 rounded-full bg-gold-gradient text-black text-3xl font-black flex items-center justify-center">${escapeHTML(avatarLetter(u.name))}</span>
        <div class="flex-1 text-center sm:text-left">
          <h1 class="text-2xl font-black text-white">${escapeHTML(u.name)}</h1>
          <p class="text-sm text-neutral-400">${escapeHTML(u.email)}</p>
          <p class="text-[11px] text-neutral-500 mt-1">สมาชิกตั้งแต่ ${escapeHTML(new Date(u.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' }))}</p>
        </div>
        <button onclick="logout()" class="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold text-white flex items-center gap-2"><i data-lucide="log-out" class="w-4 h-4"></i>ออกจากระบบ</button>
      </div>
      <div class="grid grid-cols-3 gap-3">
        ${[['ticket', 'ตั๋ว', tickets.length, 'my_tickets'], ['gift', 'คูปองที่ใช้ได้', activeCoupons(u.email).length, 'rewards'], ['message-circle', 'รีวิว', reviews.length, null]]
          .map(([i, l, n, p]) => `<button ${p ? `onclick="navigateTo('${p}')"` : ''} class="bg-[#121212] border border-white/10 rounded-2xl p-4 text-left ${p ? 'hover:border-[#D4AF37]/50' : 'cursor-default'}"><i data-lucide="${i}" class="w-5 h-5 text-[#D4AF37]"></i><p class="mt-2 text-2xl font-black text-white">${n}</p><p class="text-xs text-neutral-400">${l}</p></button>`).join('')}
      </div>
      <div>
        <div class="flex items-center justify-between mb-3"><h2 class="font-black text-white">คูปองของฉัน</h2><button onclick="navigateTo('rewards')" class="text-xs text-[#D4AF37] hover:underline">รับคูปองเพิ่ม →</button></div>
        ${coupons.length ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${coupons.slice(0, 6).map(couponCardHTML).join('')}</div>` : '<p class="text-sm text-neutral-500 bg-[#121212] border border-white/10 rounded-2xl p-5">ยังไม่มีคูปอง</p>'}
      </div>
      <div>
        <h2 class="font-black text-white mb-3">ความรู้สึกที่ฉันแชร์</h2>
        ${reviews.length ? reviews.map(r => `
          <button onclick="bookMovieById('${r.movie.id}')" class="w-full text-left flex gap-3 bg-[#121212] border border-white/10 hover:border-[#D4AF37]/40 rounded-2xl p-3 mb-2">
            <img src="${r.movie.poster}" alt="" class="w-12 h-16 rounded-lg object-cover" />
            <div class="min-w-0"><p class="text-sm font-bold text-white truncate">${escapeHTML(r.movie.title)}</p><p class="flex items-center gap-1 text-xs text-neutral-400">${feelingOf(r.feeling)[1]} <span class="flex">${starsHTML(r.stars, 'w-3 h-3')}</span></p><p class="text-xs text-neutral-300 line-clamp-1 mt-0.5">${escapeHTML(r.text)}</p></div>
          </button>`).join('') : '<p class="text-sm text-neutral-500 bg-[#121212] border border-white/10 rounded-2xl p-5">ยังไม่มีรีวิว — เปิดหน้าภาพยนตร์เพื่อแชร์ความรู้สึก</p>'}
      </div>
    </div>`;
}

// --------------------------------------------------------------------------
// LIVE POPULARITY — คะแนนความนิยมขยับตามพฤติกรรมจริงของผู้ใช้ (ยอดจอง ถูกใจ รีวิว ที่นั่งที่ขายไป)
// --------------------------------------------------------------------------
let popCache = { at: 0, map: {} };
function popularityBoost(m) {
  if (Date.now() - popCache.at > 1000) popCache = { at: Date.now(), map: {} };
  if (popCache.map[m.id] != null) return popCache.map[m.id];
  let b = 0;
  if (state.favoriteMovieIds.includes(m.id)) b += 2;
  b += Math.min(8, state.myTickets.filter(t => t.movie && t.movie.id === m.id).length * 2);
  const rv = movieReviews(m.id);
  if (rv.length) {
    const avg = rv.reduce((s, r) => s + r.stars, 0) / rv.length;
    b += (avg - 3) * 2 + Math.min(4, rv.length);
  }
  const live = typeof readLiveTaken === 'function' ? readLiveTaken() : {};
  let seats = 0;
  for (const k in live) if (k.startsWith(m.id + '-')) seats += live[k].length;
  b += Math.min(6, seats * 0.15);
  popCache.map[m.id] = b;
  return b;
}

function trendingHTML() {
  const ranked = MOVIES_DATA.map(m => ({ m, b: bookingInfo(m) })).sort((a, b) => b.b.score - a.b.score).slice(0, 5);
  return `
    <div class="bg-[#121212] border border-white/10 rounded-3xl p-5">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-black text-white flex items-center gap-2"><i data-lucide="trending-up" class="w-5 h-5 text-[#E50914]"></i>อันดับความนิยมสด</h3>
        <span class="flex items-center gap-1.5 text-[10px] text-neutral-400"><span class="relative flex h-2 w-2"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E50914] opacity-75"></span><span class="relative inline-flex rounded-full h-2 w-2 bg-[#E50914]"></span></span>LIVE</span>
      </div>
      <div class="space-y-2">
        ${ranked.map(({ m, b }, i) => `
          <button onclick="bookMovieById('${m.id}')" class="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 text-left">
            <span class="w-6 text-center text-lg font-black ${i < 3 ? 'text-[#D4AF37]' : 'text-neutral-500'}">${i + 1}</span>
            <img src="${m.poster}" alt="" class="w-9 h-12 rounded-md object-cover" loading="lazy" />
            <span class="flex-1 min-w-0">
              <span class="block text-sm font-bold text-white truncate">${escapeHTML(m.title)}</span>
              <span class="block text-[11px] ${b.presaleOpen ? 'text-emerald-400' : 'text-neutral-500'}">${m.status === 'coming_soon' ? (b.presaleOpen ? 'เปิดพรีเซลแล้ว' : `เปิดจองในอีก ${b.presaleOpensIn} วัน`) : `จองล่วงหน้าได้ ${b.tier.windowDays} วัน`}</span>
            </span>
            <span class="text-xs font-bold text-[#ff6b6b] whitespace-nowrap">${b.tier.fire} ${b.score}</span>
          </button>`).join('')}
      </div>
    </div>`;
}

// ที่นั่งในรอบฉายขยับแบบสด: ลูกค้าคนอื่น (จำลอง) กำลังจองรอบต่าง ๆ ของเรื่องที่เปิดดูอยู่
let liveSeatStamp = '';
setInterval(() => {
  if (window.MC_BACKEND) return; // มีเซิร์ฟเวอร์จริง → ใช้ข้อมูลการจองจริงแทนการจำลอง
  if (state.currentPage !== 'movie_detail' || document.hidden || Math.random() > 0.6) return;
  const m = state.selectedMovie;
  if (!isBookable(m) || typeof getShowtimesForBranch !== 'function') return;
  const branch = BRANCHES_DATA[Math.floor(Math.random() * BRANCHES_DATA.length)];
  const slots = getShowtimesForBranch(branch.id, m.formats, state.selectedDate.index)
    .flatMap(t => t.slots.filter(s => s.status !== 'passed' && s.seatsLeft > 5));
  if (!slots.length) return;
  const slot = slots[Math.floor(Math.random() * slots.length)];
  const seed = `${m.id}-${branch.id}-${state.selectedDate.id}-${slot.time}`;
  const booked = getAllBooked(seed);
  const free = ALL_SEAT_IDS.filter(id => !booked.has(id)).sort(() => Math.random() - 0.5);
  const count = 1 + Math.floor(Math.random() * 3);
  addLiveTaken(seed, free.slice(0, count));
  liveSeatStamp = `· ${branch.name.split(' ').pop()} รอบ ${slot.time} เพิ่งถูกจอง ${count} ที่ (${new Date().toLocaleTimeString('th-TH')})`;
  if (!(typeof isTyping === 'function' && isTyping())) renderApp();
}, 8000);

function trailerSectionHTML(m) {
  if (!m.trailerId) return '';
  return `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 mt-12">
      <h2 class="text-lg sm:text-2xl font-black text-white mb-5 border-b border-white/10 pb-3">ตัวอย่างภาพยนตร์ <span class="text-xs font-normal text-[#D4AF37] ml-1">OFFICIAL TRAILER</span></h2>
      <button onclick="openTrailer('${m.id}')" class="group relative block w-full max-w-4xl aspect-video rounded-3xl overflow-hidden border border-white/10 hover:border-[#D4AF37]/60 bg-black" aria-label="เล่นตัวอย่าง ${escapeHTML(m.title)}">
        <img src="https://i.ytimg.com/vi/${m.trailerId}/hqdefault.jpg" alt="" loading="lazy" class="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" />
        <span class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20"></span>
        <span class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-gold-gradient flex items-center justify-center shadow-2xl shadow-[#D4AF37]/40 group-hover:scale-110 transition-transform">
          <i data-lucide="play" class="w-9 h-9 text-black fill-black ml-1"></i>
        </span>
        <span class="absolute bottom-4 left-5 text-left">
          <span class="block text-white font-black text-lg">${escapeHTML(m.title)}</span>
          <span class="block text-xs text-neutral-300">กดเพื่อเล่นตัวอย่างในหน้านี้</span>
        </span>
      </button>
    </section>`;
}

// --------------------------------------------------------------------------
// HOOKS — เชื่อมระบบเสริมเข้ากับสคริปต์หลัก
// --------------------------------------------------------------------------
function movieExtrasHTML(m) { return trailerSectionHTML(m) + castSectionHTML(m) + reviewsSectionHTML(m); }

window.EXTRA_PAGES = { profile: renderProfilePage, scanner: renderScannerPage, stock: renderStockPage, rewards: renderRewardsPage };
['profile', 'scanner', 'stock', 'rewards'].forEach(p => { if (!VALID_PAGES.includes(p)) VALID_PAGES.push(p); });

// หน้าที่ต้องเข้าสู่ระบบก่อน
const _navigateTo = navigateTo;
navigateTo = function (page) {
  if ((page === 'concessions' || page === 'checkout') && !currentUser()) {
    openAuth('login', 'กรุณาเข้าสู่ระบบก่อนดำเนินการจองตั๋ว ตั๋วและ QR จะถูกผูกกับบัญชีของคุณ', page);
    return;
  }
  _navigateTo(page);
};

const _renderApp = renderApp;
renderApp = function () {
  if (scannerStream && state.currentPage !== 'scanner') stopScanner();
  syncPromoDiscount();
  _renderApp();
  refreshSecureQRs();
  const stamp = document.getElementById('live-seat-stamp');
  if (stamp) stamp.textContent = liveSeatStamp;
};

const _updateHeaderUI = updateHeaderUI;
updateHeaderUI = function () {
  _updateHeaderUI();
  updateAuthSlot();
  const badge = document.getElementById('nav-ticket-badge');
  const n = visibleTickets().length;
  if (badge) { badge.textContent = n; badge.classList.toggle('hidden', !n); }
};

const _updateChromeForPage = updateChromeForPage;
updateChromeForPage = function () {
  _updateChromeForPage();
  const tix = document.getElementById('mnav-ticket-badge');
  const n = visibleTickets().length;
  if (tix) { tix.textContent = n; tix.classList.toggle('hidden', !n); }
};

const _renderMyTicketsPage = renderMyTicketsPage;
renderMyTicketsPage = function () {
  if (!currentUser()) return loginRequiredHTML('ตั๋วของฉัน', 'เข้าสู่ระบบเพื่อดู E-Ticket และ QR สำหรับเข้าโรงภาพยนตร์');
  const all = state.myTickets;
  state.myTickets = visibleTickets();
  try { return _renderMyTicketsPage(); } finally { state.myTickets = all; }
};

const _ticketBadge = ticketBadge;
ticketBadge = function (t) {
  const u = currentUser();
  if (t.usedAt) return `<span class="text-[10px] px-2 py-0.5 rounded bg-white/10 text-neutral-300 font-semibold">✓ ใช้แล้ว ${escapeHTML(thaiDateTime(t.usedAt))}</span>`;
  let extra = '';
  if (u && t.ownerEmail && t.buyerEmail === u.email && t.ownerEmail !== u.email) extra = `<span class="text-[10px] px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#D4AF37] font-semibold">🎁 ส่งให้ ${escapeHTML(t.ownerEmail)}</span>`;
  else if (u && t.buyerEmail && t.ownerEmail === u.email && t.buyerEmail !== u.email) extra = `<span class="text-[10px] px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#D4AF37] font-semibold">🎁 ของขวัญจาก ${escapeHTML(t.buyerName || t.buyerEmail)}</span>`;
  return _ticketBadge(t) + extra;
};

const _updateConcessionQty = updateConcessionQty;
updateConcessionQty = function (id, delta) {
  if (delta > 0) {
    const left = getStockLeft(id);
    const cur = state.cartConcessions[id] || 0;
    if (cur >= left) { showToast(left <= 0 ? 'สินค้านี้หมดแล้วสำหรับวันนี้' : `สินค้านี้เหลือเพียง ${left} ชิ้น`); return; }
  }
  _updateConcessionQty(id, delta); // ส่วนลดจะคำนวณใหม่อัตโนมัติใน renderApp
};

// ตรวจเงื่อนไขโค้ดตามที่โปรโมชั่นประกาศไว้จริง
applyPromoCode = function () {
  const input = document.getElementById('promo-input');
  const code = (input ? input.value : state.promoCode).trim().toUpperCase();
  if (!code) return;
  if (findActiveCoupon(code)) { applyFoodCoupon(code); return; }
  const reject = (msg) => { state.promoCode = ''; state.discountAmount = 0; showToast(msg); renderApp(); };
  if (!['MAJOR100', 'VIP50', 'POP20', 'STUDENT50'].includes(code)) return reject(L('โค้ดส่วนลดไม่ถูกต้อง (ลองใช้โค้ด MAJOR100)', 'Invalid code (try MAJOR100)'));
  if (code === 'POP20' && !getConcessionTotal()) return reject(L('โค้ด POP20 ใช้ได้เมื่อสั่งอาหารและเครื่องดื่ม', 'POP20 requires food or drinks in your order'));
  if (code === 'STUDENT50' && !isWeekdayISO(state.selectedDate.iso)) return reject(L('โค้ด STUDENT50 ใช้ได้เฉพาะรอบวันจันทร์–ศุกร์', 'STUDENT50 is valid for Monday–Friday shows only'));
  state.promoCode = code;
  state.discountAmount = computePromoDiscount(code);
  showToast(L(`ใช้โค้ด ${code} สำเร็จ! ลด ${state.discountAmount} บาท`, `${code} applied! ${state.discountAmount} THB off`));
  renderApp();
};

const _openTicketQRModal = openTicketQRModal;
openTicketQRModal = function (id) { _openTicketQRModal(id); refreshSecureQRs(); };

// อัปเดตสดข้ามแท็บ: ตั๋ว (สแกนแล้ว), สต็อก, รีวิว, บัญชี
window.addEventListener('storage', e => {
  if (e.key === 'major_modern_tickets') {
    state.myTickets = LS.get('major_modern_tickets', state.myTickets);
    document.querySelectorAll('[data-secure-qr]').forEach(el => { el.dataset.mode = ''; el.dataset.win = ''; });
  }
  if (e.key === STOCK_KEY && state.currentPage === 'concessions') clampCartToStock();
  if ([ 'major_modern_tickets', STOCK_KEY, REVIEW_KEY, AUTH_KEY, COUPON_KEY ].includes(e.key) && state.currentPage !== 'scanner') {
    if (!(typeof isTyping === 'function' && isTyping())) renderApp();
  }
});

setInterval(refreshSecureQRs, 1000);
injectFeatureModals();
