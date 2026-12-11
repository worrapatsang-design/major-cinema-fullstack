/* ==========================================================================
   extras.js — ระบบเสริมชุดที่ 2 (โหลดต่อจาก features.js)
   1. สมาชิก M Pass (รายเดือน) และ M Gen (สำหรับคนรุ่นใหม่)
   2. ประเภทหนังที่คุณอาจจะชอบ (จากตั๋วที่ซื้อ รายการที่ถูกใจ และรีวิว)
   3. แชทบอทผู้ช่วย ให้บริการ 10:00–17:00 น.
   4. ประวัติการทำรายการ (Activity log)
   ข้อความทั้งหมดรองรับ 2 ภาษาผ่าน L(ไทย, อังกฤษ)
   ========================================================================== */

const LANG = (() => { try { return localStorage.getItem('mc_lang') === 'en' ? 'en' : 'th'; } catch (e) { return 'th'; } })();
const L = (th, en) => (LANG === 'en' ? en : th);
const locale = () => (LANG === 'en' ? 'en-GB' : 'th-TH');
const fmtDateTime = (iso) => new Date(iso).toLocaleString(locale(), { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });

const GENRE_TH = {
  'Action': 'แอ็กชัน', 'Sci-Fi': 'ไซไฟ', 'Horror': 'สยองขวัญ', 'Thriller': 'ระทึกขวัญ', 'Comedy': 'ตลก',
  'Drama': 'ดราม่า', 'Fantasy': 'แฟนตาซี', 'Adventure': 'ผจญภัย', 'Animation': 'แอนิเมชัน', 'Family': 'ครอบครัว',
  'Crime': 'อาชญากรรม', 'Romance': 'โรแมนติก'
};
const genreName = (g) => L(GENRE_TH[g] || g, g);

function updateUser(email, fn) {
  const users = getUsers();
  if (!users[email]) return null;
  fn(users[email]);
  LS.set(USERS_KEY, users);
  return users[email];
}

// --------------------------------------------------------------------------
// 4. ACTIVITY LOG — ประวัติการทำรายการ
// --------------------------------------------------------------------------
const ACT_KEY = 'mc_activity_v1';
const ACT_CATS = {
  account: { icon: 'user', th: 'บัญชี', en: 'Account' },
  booking: { icon: 'ticket', th: 'การจอง', en: 'Bookings' },
  coupon: { icon: 'gift', th: 'คูปอง', en: 'Coupons' },
  member: { icon: 'crown', th: 'สมาชิก', en: 'Membership' },
  review: { icon: 'message-circle', th: 'รีวิว', en: 'Reviews' },
  other: { icon: 'sparkles', th: 'อื่น ๆ', en: 'Other' }
};
let activityFilter = 'all';

function logActivity(email, cat, th, en) {
  if (!email) return;
  const all = LS.get(ACT_KEY, {});
  const list = all[email] || [];
  list.unshift({ cat, th, en, at: new Date().toISOString() });
  all[email] = list.slice(0, 300);
  LS.set(ACT_KEY, all);
}
const myActivity = () => { const u = currentUser(); return u ? (LS.get(ACT_KEY, {})[u.email] || []) : []; };
function setActivityFilter(f) { activityFilter = f; renderApp(); }

function renderActivityPage() {
  const u = currentUser();
  if (!u) return loginRequiredHTML(L('ประวัติการทำรายการ', 'Activity history'), L('เข้าสู่ระบบเพื่อดูประวัติการทำรายการของคุณ', 'Sign in to see your activity history'));
  const all = myActivity();
  const list = activityFilter === 'all' ? all : all.filter(a => a.cat === activityFilter);
  const groups = {};
  list.forEach(a => {
    const key = new Date(a.at).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    (groups[key] = groups[key] || []).push(a);
  });
  return `
    <div class="pb-20 max-w-3xl mx-auto px-4 sm:px-6 pt-6 animate-view">
      <h1 class="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5"><i data-lucide="history" class="w-7 h-7 text-[#D4AF37]"></i>${L('ประวัติการทำรายการ', 'Activity history')}</h1>
      <p class="text-xs sm:text-sm text-neutral-400 mb-5">${L('ทุกการทำรายการในบัญชีของคุณ พร้อมวันที่และเวลา', 'Everything that happened on your account, with date and time')}</p>
      <div class="flex gap-2 overflow-x-auto pb-2 mb-4">
        ${[['all', L('ทั้งหมด', 'All')], ...Object.entries(ACT_CATS).map(([k, c]) => [k, L(c.th, c.en)])].map(([k, label]) => {
          const n = k === 'all' ? all.length : all.filter(a => a.cat === k).length;
          return `<button onclick="setActivityFilter('${k}')" class="shrink-0 px-4 py-2 rounded-full text-xs font-bold ${activityFilter === k ? 'bg-[#D4AF37] text-black' : 'bg-white/5 text-neutral-300 hover:text-white'}">${label} <span class="${activityFilter === k ? 'text-black/60' : 'text-neutral-500'}">${n}</span></button>`;
        }).join('')}
      </div>
      ${!list.length ? `<div class="bg-[#121212] border border-white/10 rounded-2xl p-10 text-center text-sm text-neutral-400">${L('ยังไม่มีรายการในหมวดนี้', 'No activity in this category yet')}</div>` :
        Object.entries(groups).map(([day, items]) => `
          <p class="text-xs font-bold text-[#D4AF37] mt-6 mb-2">${escapeHTML(day)}</p>
          <div class="relative border-l border-white/10 ml-4 space-y-3">
            ${items.map(a => {
              const c = ACT_CATS[a.cat] || ACT_CATS.other;
              return `
                <div class="relative pl-7">
                  <span class="absolute -left-4 top-1 w-8 h-8 rounded-full bg-[#141414] border border-white/15 flex items-center justify-center"><i data-lucide="${c.icon}" class="w-4 h-4 text-[#D4AF37]"></i></span>
                  <div class="bg-[#121212] border border-white/10 rounded-xl px-4 py-3">
                    <p class="text-sm text-white">${escapeHTML(L(a.th, a.en))}</p>
                    <p class="text-[11px] text-neutral-500 mt-0.5">${escapeHTML(L(c.th, c.en))} · ${escapeHTML(fmtDateTime(a.at))}</p>
                  </div>
                </div>`;
            }).join('')}
          </div>`).join('')}
    </div>`;
}

// --------------------------------------------------------------------------
// 1. MEMBERSHIP — M Pass / M Gen
// --------------------------------------------------------------------------
const PASS_PRICE = 399;
const PASS_QUOTA = 4;
const GEN_MIN_AGE = 12;
const GEN_MAX_AGE = 24;
const monthKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}`; };

function memberships(u = currentUser()) { return (u && u.memberships) || {}; }
function passUsedThisMonth(u = currentUser()) { const p = memberships(u).pass; return p ? (p.used && p.used[monthKey()]) || 0 : 0; }
function ageFrom(birth) {
  const b = new Date(birth); const n = new Date();
  let age = n.getFullYear() - b.getFullYear();
  if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) age--;
  return age;
}

function subscribePass() {
  const u = currentUser();
  if (!u) { openAuth('login', L('เข้าสู่ระบบเพื่อสมัคร M Pass', 'Sign in to join M Pass'), 'membership'); return; }
  if (memberships(u).pass) { showToast(L('คุณเป็นสมาชิก M Pass อยู่แล้ว', 'You already have M Pass')); return; }
  if (!confirm(L(`ยืนยันสมัคร M Pass ฿${PASS_PRICE}/เดือน?\n(เว็บไซต์สาธิต — ไม่มีการตัดเงินจริง)`, `Join M Pass for ฿${PASS_PRICE}/month?\n(Demo site — no real charge)`))) return;
  const now = new Date();
  updateUser(u.email, x => { x.memberships = x.memberships || {}; x.memberships.pass = { since: now.toISOString(), renewsAt: new Date(now.getFullYear(), now.getMonth() + 1, now.getDate()).toISOString(), used: {}, no: `CP${randomCode(8)}` }; });
  logActivity(u.email, 'member', `สมัครสมาชิก M Pass (฿${PASS_PRICE}/เดือน)`, `Joined M Pass (฿${PASS_PRICE}/month)`);
  showToast(L('สมัคร M Pass สำเร็จ! ดูฟรีเดือนละ 4 ที่นั่ง', 'Welcome to M Pass! 4 free seats every month'));
  renderApp();
}
function cancelPass() {
  const u = currentUser();
  if (!u || !confirm(L('ยกเลิก M Pass ใช่หรือไม่? สิทธิ์ที่เหลือในเดือนนี้จะหายไป', 'Cancel M Pass? Remaining seats this month will be lost.'))) return;
  updateUser(u.email, x => { delete x.memberships.pass; });
  logActivity(u.email, 'member', 'ยกเลิกสมาชิก M Pass', 'Cancelled M Pass');
  showToast(L('ยกเลิก M Pass แล้ว', 'M Pass cancelled'));
  renderApp();
}
function subscribeGen() {
  const u = currentUser();
  if (!u) { openAuth('login', L('เข้าสู่ระบบเพื่อสมัคร M Gen', 'Sign in to join M Gen'), 'membership'); return; }
  const birth = document.getElementById('gen-birth')?.value;
  if (!birth) { showToast(L('กรุณาระบุวันเกิด', 'Please enter your date of birth')); return; }
  if (new Date(birth) > new Date() || new Date(birth).getFullYear() < 1900) { showToast(L('วันเกิดไม่ถูกต้อง', 'Invalid date of birth')); return; }
  const age = ageFrom(birth);
  if (!(age >= GEN_MIN_AGE && age <= GEN_MAX_AGE)) {
    showToast(L(`M Gen สำหรับอายุ ${GEN_MIN_AGE}–${GEN_MAX_AGE} ปี (คุณอายุ ${age} ปี)`, `M Gen is for ages ${GEN_MIN_AGE}–${GEN_MAX_AGE} (you are ${age})`));
    return;
  }
  updateUser(u.email, x => { x.memberships = x.memberships || {}; x.memberships.gen = { since: new Date().toISOString(), birth, no: `CG${randomCode(8)}` }; });
  logActivity(u.email, 'member', `สมัครสมาชิก M Gen (อายุ ${age} ปี)`, `Joined M Gen (age ${age})`);
  showToast(L('สมัคร M Gen สำเร็จ! ลดค่าตั๋ว 20% ทุกรอบ', 'Welcome to M Gen! 20% off every ticket'));
  renderApp();
}
function cancelGen() {
  const u = currentUser();
  if (!u || !confirm(L('ยกเลิก M Gen ใช่หรือไม่?', 'Cancel M Gen?'))) return;
  updateUser(u.email, x => { delete x.memberships.gen; });
  logActivity(u.email, 'member', 'ยกเลิกสมาชิก M Gen', 'Cancelled M Gen');
  renderApp();
}

// คำนวณสิทธิ์สมาชิกที่ดีที่สุดสำหรับการจองปัจจุบัน (ไม่รวมกัน: เลือกสิทธิ์ค่าตั๋วที่คุ้มที่สุด)
const WED_PRICE = 120;
const isWednesdayShow = () => state.selectedDate && new Date(state.selectedDate.iso + 'T00:00:00').getDay() === 3;
function wednesdayDiscount() {
  // ตามเงื่อนไขโปร: ที่นั่ง Normal ในโรงระบบปกติเท่านั้น
  if (!isWednesdayShow() || !state.selectedShowtime || state.selectedShowtime.system !== 'Normal') return 0;
  return state.selectedSeats.filter(s => s.type === 'Normal').reduce((sum, s) => sum + Math.max(0, s.price - WED_PRICE), 0);
}

function membershipBenefit() {
  const u = currentUser();
  const res = { ticket: 0, food: 0, freeSeats: 0, plan: null, label: '' };
  if (!u) return res;
  const ms = memberships(u);
  const eligible = state.selectedSeats.filter(s => !String(s.id).startsWith('A')).sort((a, b) => b.price - a.price);
  let passTicket = 0, passFree = 0, genTicket = 0;
  const wedTicket = wednesdayDiscount();
  if (ms.pass) {
    const left = Math.max(0, PASS_QUOTA - passUsedThisMonth(u));
    passFree = Math.min(left, eligible.length);
    passTicket = eligible.slice(0, passFree).reduce((s, x) => s + x.price, 0);
    res.food = Math.round(getConcessionTotal() * 0.1);
  }
  if (ms.gen) genTicket = Math.round(eligible.reduce((s, x) => s + x.price, 0) * 0.2);
  // โปรวันพุธใช้ได้ทุกคน แต่ไม่รวมกับส่วนลดสมาชิก: เลือกแบบที่คุ้มที่สุด
  if (wedTicket > passTicket && wedTicket > genTicket) {
    res.ticket = wedTicket; res.plan = 'wed';
    res.label = L(`ดูหนังวันพุธ ที่นั่ง Normal ราคา ${WED_PRICE}฿`, `Wednesday deal: Normal seats ${WED_PRICE}฿`);
  } else if (passTicket >= genTicket && passTicket > 0) {
    res.ticket = passTicket; res.freeSeats = passFree; res.plan = 'pass';
    res.label = L(`M Pass ดูฟรี ${passFree} ที่นั่ง`, `M Pass: ${passFree} free seat(s)`);
  } else if (genTicket > 0) {
    res.ticket = genTicket; res.plan = 'gen';
    res.label = L('M Gen ลดค่าตั๋ว 20%', 'M Gen: 20% off tickets');
  } else if (ms.pass) {
    res.plan = 'pass';
    res.label = L('M Pass (ใช้สิทธิ์ดูฟรีเดือนนี้ครบแล้ว)', 'M Pass (monthly free seats used)');
  }
  return res;
}

function membershipCheckoutHTML() {
  const u = currentUser();
  if (!u) return '';
  const ms = memberships(u);
  if (!ms.pass && !ms.gen && !wednesdayDiscount()) {
    return `<div class="pt-4 border-t border-white/10 text-xs text-neutral-400 flex items-center justify-between gap-3">
      <span class="flex items-center gap-2"><i data-lucide="crown" class="w-4 h-4 text-[#D4AF37]"></i>${L('สมาชิก M Pass ดูฟรีเดือนละ 4 ที่นั่ง', 'M Pass members watch 4 seats free every month')}</span>
      <button onclick="navigateTo('membership')" class="text-[#D4AF37] font-semibold hover:underline">${L('ดูสิทธิ์สมาชิก →', 'See plans →')}</button>
    </div>`;
  }
  const b = membershipBenefit();
  return `
    <div class="pt-4 border-t border-white/10">
      <div class="rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-4 py-3 text-sm">
        <p class="flex items-center gap-2 font-bold text-white"><i data-lucide="${b.plan === 'wed' ? 'calendar-heart' : 'crown'}" class="w-4 h-4 text-[#D4AF37]"></i>${b.plan === 'wed' ? L('โปรโมชั่นที่ใช้อัตโนมัติ', 'Deal applied automatically') : L('สิทธิ์สมาชิกที่ใช้อัตโนมัติ', 'Member benefit applied automatically')}</p>
        <p class="text-xs text-neutral-300 mt-1">${escapeHTML(b.label)}</p>
        <div class="mt-2 space-y-1 text-xs">
          ${b.ticket ? `<div class="flex justify-between text-emerald-400 font-semibold"><span>${L('ส่วนลดค่าตั๋ว', 'Ticket discount')}</span><span>-${b.ticket.toLocaleString()}฿</span></div>` : ''}
          ${b.food ? `<div class="flex justify-between text-emerald-400 font-semibold"><span>${L('ส่วนลดอาหาร 10% (M Pass)', 'Food 10% off (M Pass)')}</span><span>-${b.food.toLocaleString()}฿</span></div>` : ''}
        </div>
      </div>
    </div>`;
}

function memberCardHTML(kind, data, u) {
  const isPass = kind === 'pass';
  const used = passUsedThisMonth(u);
  return `
    <div class="relative overflow-hidden rounded-3xl p-5 sm:p-6 aspect-[1.6/1] max-w-md ${isPass ? 'bg-gradient-to-br from-[#D4AF37] via-[#a07d1c] to-[#3b2c06] text-black' : 'bg-gradient-to-br from-[#E50914] via-[#7a0a14] to-[#1a0507] text-white'} shadow-2xl">
      <div class="absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-white/10"></div>
      <div class="flex items-start justify-between">
        <div>
          <p class="text-[11px] font-bold tracking-[0.3em] opacity-70">MEMBER CARD</p>
          <p class="text-2xl sm:text-3xl font-black tracking-wider">${isPass ? 'M Pass' : 'M Gen'}</p>
        </div>
        <i data-lucide="${isPass ? 'crown' : 'zap'}" class="w-8 h-8 opacity-80"></i>
      </div>
      <div class="absolute bottom-5 left-5 right-5 flex items-end justify-between">
        <div>
          <p class="text-sm font-bold">${escapeHTML(u.name)}</p>
          <p class="font-mono text-xs opacity-80">${escapeHTML(data.no)}</p>
          <p class="text-[11px] opacity-70 mt-1">${isPass ? L(`ใช้สิทธิ์เดือนนี้ ${used}/${PASS_QUOTA} ที่นั่ง`, `Used this month: ${used}/${PASS_QUOTA} seats`) : L(`สมาชิกตั้งแต่ ${new Date(data.since).toLocaleDateString(locale())}`, `Member since ${new Date(data.since).toLocaleDateString(locale())}`)}</p>
        </div>
        <div class="bg-white p-1.5 rounded-lg">${qrImageHTML(`MEMBER:${data.no}`, 56)}</div>
      </div>
    </div>`;
}

function renderMembershipPage() {
  const u = currentUser();
  const ms = memberships(u);
  const used = passUsedThisMonth(u);
  const plan = (kind) => {
    const isPass = kind === 'pass';
    const active = !!ms[kind];
    const perks = isPass
      ? [L(`ดูฟรีเดือนละ ${PASS_QUOTA} ที่นั่ง (Normal / Honeymoon ทุกระบบฉาย)`, `${PASS_QUOTA} free seats per month (Normal / Honeymoon, any format)`), L('ลดค่าป๊อปคอร์นและเครื่องดื่ม 10%', '10% off popcorn and drinks'), L('สิทธิ์ใช้อัตโนมัติตอนชำระเงิน', 'Applied automatically at checkout'), L('ยกเลิกได้ทุกเมื่อ', 'Cancel any time')]
      : [L('ลดค่าตั๋ว 20% ทุกรอบ ทุกวัน', '20% off every ticket, every day'), L(`สำหรับอายุ ${GEN_MIN_AGE}–${GEN_MAX_AGE} ปี`, `For ages ${GEN_MIN_AGE}–${GEN_MAX_AGE}`), L('สมัครฟรี ไม่มีค่าธรรมเนียม', 'Free to join, no fees'), L('ใช้ร่วมกับคูปองอาหารได้', 'Works with food coupons')];
    return `
      <div class="bg-[#121212] border ${active ? 'border-[#D4AF37]' : 'border-white/10'} rounded-3xl p-6 flex flex-col">
        <div class="flex items-center justify-between">
          <p class="text-2xl font-black ${isPass ? 'text-gold-gradient' : 'text-[#ff6b6b]'}">${isPass ? 'M Pass' : 'M Gen'}</p>
          ${active ? `<span class="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 font-bold">${L('สมาชิกอยู่', 'Active')}</span>` : ''}
        </div>
        <p class="mt-1 text-sm text-neutral-400">${isPass ? L('แพ็กเกจรายเดือนสำหรับคอหนังตัวจริง', 'Monthly plan for true movie lovers') : L('สำหรับนักเรียน นักศึกษา และคนรุ่นใหม่', 'For students and young movie-goers')}</p>
        <p class="mt-4 text-3xl font-black text-white">${isPass ? `฿${PASS_PRICE}<span class="text-sm font-normal text-neutral-400">/${L('เดือน', 'month')}</span>` : L('ฟรี', 'Free')}</p>
        <ul class="mt-4 space-y-2 flex-1">
          ${perks.map(p => `<li class="flex items-start gap-2 text-sm text-neutral-200"><i data-lucide="check" class="w-4 h-4 text-[#D4AF37] mt-0.5 shrink-0"></i>${p}</li>`).join('')}
        </ul>
        ${isPass && active ? `<div class="mt-4"><div class="flex justify-between text-xs text-neutral-400 mb-1"><span>${L('ใช้สิทธิ์เดือนนี้', 'Used this month')}</span><span>${used}/${PASS_QUOTA}</span></div><div class="h-2 rounded-full bg-white/10 overflow-hidden"><div class="h-full bg-gold-gradient" style="width:${(used / PASS_QUOTA) * 100}%"></div></div></div>` : ''}
        ${!isPass && !active ? `<label class="mt-4 block text-xs text-neutral-400">${L('วันเกิด (ใช้ตรวจสอบอายุ)', 'Date of birth (age check)')}<input id="gen-birth" type="date" max="${new Date().toISOString().slice(0, 10)}" class="mt-1 w-full bg-[#1A1A1A] text-white text-sm px-3 py-2.5 rounded-xl border border-white/10 [color-scheme:dark]" /></label>` : ''}
        <button onclick="${active ? (isPass ? 'cancelPass()' : 'cancelGen()') : (isPass ? 'subscribePass()' : 'subscribeGen()')}" class="mt-5 py-3 rounded-xl font-extrabold text-sm ${active ? 'bg-white/10 hover:bg-white/20 text-white' : isPass ? 'bg-gold-gradient text-black' : 'bg-red-gradient text-white'}">
          ${active ? L('ยกเลิกสมาชิก', 'Cancel membership') : isPass ? L('สมัคร M Pass', 'Join M Pass') : L('สมัคร M Gen ฟรี', 'Join M Gen free')}
        </button>
      </div>`;
  };
  return `
    <div class="pb-20 max-w-5xl mx-auto px-4 sm:px-6 pt-6 animate-view">
      <h1 class="text-2xl sm:text-4xl font-black text-white">${L('สมัครสมาชิก', 'Membership')} <span class="text-gold-gradient">M Pass</span> & <span class="text-[#ff6b6b]">M Gen</span></h1>
      <p class="text-sm text-neutral-400 mt-1">${L('เลือกแพ็กเกจที่เหมาะกับคุณ สิทธิ์ถูกใช้อัตโนมัติตอนชำระเงิน (เว็บไซต์สาธิต ไม่มีการตัดเงินจริง)', 'Pick the plan that suits you. Benefits apply automatically at checkout (demo site, no real charges).')}</p>
      ${u && (ms.pass || ms.gen) ? `<div class="mt-6 flex flex-wrap gap-4">${ms.pass ? memberCardHTML('pass', ms.pass, u) : ''}${ms.gen ? memberCardHTML('gen', ms.gen, u) : ''}</div>` : ''}
      <div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">${plan('pass')}${plan('gen')}</div>
      ${!u ? `<div class="mt-6 text-center"><button onclick="openAuth('login', '', 'membership')" class="px-6 py-3 rounded-xl bg-gold-gradient text-black font-extrabold text-sm">${L('เข้าสู่ระบบเพื่อสมัครสมาชิก', 'Sign in to join')}</button></div>` : ''}
      <p class="mt-6 text-[11px] text-neutral-500">${L('หมายเหตุ: M Pass ใช้ได้กับที่นั่ง Normal และ Honeymoon (ไม่รวม Opera VIP) สิทธิ์รีเซ็ตทุกต้นเดือน · M Gen และ M Pass ใช้ส่วนลดค่าตั๋วร่วมกันไม่ได้ ระบบเลือกสิทธิ์ที่คุ้มที่สุดให้อัตโนมัติ', 'Note: M Pass covers Normal and Honeymoon seats (not Opera VIP) and resets monthly · M Gen and M Pass ticket discounts do not stack; the best one is applied automatically.')}</p>
    </div>`;
}

// --------------------------------------------------------------------------
// 2. RECOMMENDATIONS — ประเภทหนังที่คุณอาจจะชอบ
// --------------------------------------------------------------------------
function genreProfile() {
  const u = currentUser();
  const w = {};
  const add = (movie, n) => { if (movie) movie.genre.forEach(g => { w[g] = (w[g] || 0) + n; }); };
  const findMovie = (id) => MOVIES_DATA.find(m => m.id === id);
  let ticketCount = 0;
  if (u) {
    state.myTickets.filter(t => t.ownerEmail === u.email || t.buyerEmail === u.email || !t.ownerEmail).forEach(t => { add(findMovie(t.movie && t.movie.id), 3 * (t.seats ? t.seats.length : 1) ** 0.5); ticketCount++; });
    Object.entries(allReviews()).forEach(([mid, list]) => list.filter(r => r.email === u.email).forEach(r => add(findMovie(mid), r.stars >= 4 ? 2 : r.stars <= 2 ? -1 : 0.5)));
  }
  state.favoriteMovieIds.forEach(id => add(findMovie(id), 2));
  const entries = Object.entries(w).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  return { genres: entries.map(([g, v]) => ({ g, v, pct: total ? Math.round((v / total) * 100) : 0 })), ticketCount, favCount: state.favoriteMovieIds.length, weights: w };
}

function recommendedMovies(limit = 6) {
  const p = genreProfile();
  const u = currentUser();
  const seen = new Set(state.myTickets.filter(t => !u || t.ownerEmail === u.email || t.buyerEmail === u.email).map(t => t.movie && t.movie.id));
  const max = Math.max(1, ...Object.values(p.weights));
  return MOVIES_DATA
    .filter(m => !seen.has(m.id))
    .map(m => {
      const affinity = m.genre.reduce((s, g) => s + Math.max(0, p.weights[g] || 0), 0) / max;
      const top = m.genre.filter(g => (p.weights[g] || 0) > 0).sort((a, b) => (p.weights[b] || 0) - (p.weights[a] || 0)).slice(0, 2);
      return { m, top, score: affinity * 70 + popularityScore(m) * 0.3 };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function recommendationsHTML() {
  const p = genreProfile();
  const hasData = p.genres.length > 0;
  const recs = recommendedMovies(6);
  return `
    <section class="space-y-5">
      <div class="flex items-end justify-between gap-4 border-b border-white/10 pb-4">
        <h2 class="text-lg sm:text-2xl font-black text-white">${L('ประเภทหนังที่คุณอาจจะชอบ', 'Genres you might like')} <span class="text-xs font-normal text-[#D4AF37] ml-1">FOR YOU</span></h2>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div class="bg-[#121212] border border-white/10 rounded-3xl p-5">
          ${hasData ? `
            <p class="text-xs text-neutral-400 mb-3">${L(`วิเคราะห์จากตั๋วที่ซื้อ ${p.ticketCount} ใบ และหนังที่ถูกใจ ${p.favCount} เรื่อง`, `Based on ${p.ticketCount} ticket(s) bought and ${p.favCount} favourite movie(s)`)}</p>
            <div class="space-y-2.5">
              ${p.genres.slice(0, 5).map((x, i) => `
                <div>
                  <div class="flex justify-between text-xs mb-1"><span class="font-bold ${i === 0 ? 'text-[#D4AF37]' : 'text-white'}">${i === 0 ? '★ ' : ''}${escapeHTML(genreName(x.g))}</span><span class="text-neutral-400">${x.pct}%</span></div>
                  <div class="h-2 rounded-full bg-white/10 overflow-hidden"><div class="h-full rounded-full ${i === 0 ? 'bg-gold-gradient' : 'bg-white/40'}" style="width:${x.pct}%"></div></div>
                </div>`).join('')}
            </div>` : `
            <div class="text-center py-6">
              <div class="text-4xl">🎬</div>
              <p class="mt-2 text-sm text-white font-bold">${L('บอกเราหน่อยว่าคุณชอบหนังแบบไหน', 'Tell us what you like')}</p>
              <p class="text-xs text-neutral-400 mt-1">${L('กด ♥ ถูกใจหนัง หรือซื้อตั๋ว แล้วระบบจะเรียนรู้ประเภทหนังที่คุณชอบ', 'Tap ♥ on movies or buy tickets and we will learn your favourite genres')}</p>
            </div>`}
        </div>
        <div class="lg:col-span-2">
          <p class="text-xs text-neutral-400 mb-3">${hasData ? L('ภาพยนตร์ที่แนะนำสำหรับคุณ', 'Recommended for you') : L('เริ่มต้นจากหนังยอดนิยมตอนนี้', 'Start with what is popular now')}</p>
          <div class="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6 gap-3">
            ${recs.map(({ m, top }) => `
              <button onclick="bookMovieById('${m.id}')" class="group text-left">
                <div class="relative aspect-[2/3] rounded-xl overflow-hidden border border-white/10 group-hover:border-[#D4AF37]/60 bg-neutral-900">
                  <img src="${m.poster}" alt="${escapeHTML(m.title)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <p class="mt-1.5 text-[11px] font-bold text-white line-clamp-1">${escapeHTML(m.title)}</p>
                <p class="text-[10px] text-[#D4AF37] line-clamp-1">${top.length ? L('เพราะคุณชอบ ', 'Because you like ') + top.map(genreName).join(', ') : `🔥 ${popularityScore(m)}`}</p>
              </button>`).join('')}
          </div>
        </div>
      </div>
    </section>`;
}

// --------------------------------------------------------------------------
// 3. CHATBOT — ผู้ช่วยตอบคำถาม เปิดให้บริการ 10:00–17:00 น.
// --------------------------------------------------------------------------
const CHAT_KEY = 'mc_chat_v1';
const CHAT_OPEN = 10 * 60;
const CHAT_CLOSE = 17 * 60;
const CHAT_MSG_KEY = 'mc_chat_messages_to_staff_v1';
let chatOpen = false;
let chatTyping = false;

function chatIsOnline() { const d = new Date(); const m = d.getHours() * 60 + d.getMinutes(); return m >= CHAT_OPEN && m < CHAT_CLOSE; }
function chatHistoryKey() { const u = currentUser(); return u ? u.email : 'guest'; }
function chatHistory() { return (LS.get(CHAT_KEY, {})[chatHistoryKey()] || []); }
function saveChat(list) { const all = LS.get(CHAT_KEY, {}); all[chatHistoryKey()] = list.slice(-60); LS.set(CHAT_KEY, all); }
function pushChat(msg) { const list = chatHistory(); list.push({ ...msg, at: new Date().toISOString() }); saveChat(list); }

function injectChatWidget() {
  document.body.insertAdjacentHTML('beforeend', `
    <button id="chat-fab" onclick="toggleChat()" aria-label="${L('แชทกับผู้ช่วย', 'Chat with assistant')}" class="fixed z-40 right-4 bottom-4 md:bottom-6 md:right-6 w-14 h-14 rounded-full bg-gold-gradient text-black shadow-2xl shadow-[#D4AF37]/30 flex items-center justify-center hover:scale-105 transition-transform">
      <i data-lucide="message-circle" class="w-6 h-6"></i>
      <span id="chat-fab-dot" class="absolute top-1 right-1 w-3 h-3 rounded-full border-2 border-[#0A0A0A]"></span>
    </button>
    <div id="chat-panel" class="hidden fixed z-[65] inset-x-2 bottom-2 sm:inset-x-auto sm:right-6 sm:bottom-24 sm:w-[380px] h-[75vh] sm:h-[560px] bg-[#101010] border border-white/10 rounded-3xl shadow-2xl flex-col overflow-hidden"></div>`);
}

function toggleChat(force) {
  chatOpen = force != null ? force : !chatOpen;
  const p = document.getElementById('chat-panel');
  p.classList.toggle('hidden', !chatOpen);
  p.classList.toggle('flex', chatOpen);
  if (chatOpen) {
    if (!chatHistory().length) greetChat();
    renderChat();
    setTimeout(() => document.getElementById('chat-input')?.focus(), 50);
  }
}

function greetChat() {
  const u = currentUser();
  const hi = u ? L(`สวัสดีคุณ${u.name} 👋`, `Hi ${u.name} 👋`) : L('สวัสดีค่ะ 👋', 'Hello 👋');
  pushChat({ from: 'bot', text: chatIsOnline()
    ? `${hi} ${L('ผู้ช่วยอัตโนมัติยินดีให้บริการ ถามเรื่องรอบฉาย ราคา โปรโมชั่น สมาชิก หรือการจองได้เลย', 'I am the automated assistant. Ask me about showtimes, prices, promotions, membership or booking.')}`
    : `${hi} ${L('ขณะนี้อยู่นอกเวลาให้บริการ (10:00–17:00 น.) คุณฝากข้อความถึงเจ้าหน้าที่ไว้ได้ เราจะติดต่อกลับในเวลาทำการ', 'We are currently outside service hours (10:00–17:00). You can leave a message for our staff and we will reply during service hours.')}` });
}

function chatQuickReplies() {
  return chatIsOnline()
    ? [L('หนังที่กำลังฉาย', 'Now showing'), L('รอบฉายวันนี้', 'Showtimes today'), L('ราคาตั๋ว', 'Ticket prices'), L('โปรโมชั่น', 'Promotions'), L('สมาชิก', 'Membership'), L('แนะนำหนังให้หน่อย', 'Recommend a movie'), L('ยกเลิกตั๋วได้ไหม', 'Can I cancel?')]
    : [L('เวลาให้บริการ', 'Service hours'), L('ช่องทางติดต่อ', 'Contact')];
}

function renderChat() {
  const p = document.getElementById('chat-panel');
  if (!p || !chatOpen) return;
  const online = chatIsOnline();
  const list = chatHistory();
  p.innerHTML = `
    <div class="flex items-center gap-3 px-4 py-3 border-b border-white/10 bg-[#141414]">
      <span class="relative w-10 h-10 rounded-full bg-gold-gradient flex items-center justify-center text-black"><i data-lucide="bot" class="w-5 h-5"></i>
        <span class="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#141414] ${online ? 'bg-emerald-400' : 'bg-neutral-500'}"></span></span>
      <div class="flex-1 min-w-0">
        <p class="text-sm font-bold text-white">${L('ผู้ช่วยอัตโนมัติ', 'Automated assistant')}</p>
        <p class="text-[11px] ${online ? 'text-emerald-400' : 'text-neutral-400'}">${online ? L('ออนไลน์ · ตอบทันที (10:00–17:00 น.)', 'Online · instant replies (10:00–17:00)') : L('นอกเวลาให้บริการ · เปิด 10:00–17:00 น.', 'Offline · open 10:00–17:00')}</p>
      </div>
      <button onclick="clearChat()" title="${L('ล้างแชท', 'Clear chat')}" class="w-8 h-8 rounded-full hover:bg-white/10 text-neutral-400 flex items-center justify-center"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
      <button onclick="toggleChat(false)" aria-label="${L('ปิด', 'Close')}" class="w-8 h-8 rounded-full hover:bg-white/10 text-white flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
    <div id="chat-body" data-no-i18n class="flex-1 overflow-y-auto px-4 py-4 space-y-3">
      ${list.map(m => `
        <div class="flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}">
          <div class="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line ${m.from === 'user' ? 'bg-[#D4AF37] text-black rounded-br-md' : m.from === 'system' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs' : 'bg-white/10 text-neutral-100 rounded-bl-md'}">${m.html || escapeHTML(m.text)}
            <div class="text-[10px] mt-1 ${m.from === 'user' ? 'text-black/50' : 'text-neutral-500'}">${new Date(m.at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })}</div>
          </div>
        </div>`).join('')}
      ${chatTyping ? `<div class="flex"><div class="bg-white/10 rounded-2xl rounded-bl-md px-4 py-3 flex gap-1"><span class="w-2 h-2 rounded-full bg-neutral-400 animate-bounce"></span><span class="w-2 h-2 rounded-full bg-neutral-400 animate-bounce" style="animation-delay:.15s"></span><span class="w-2 h-2 rounded-full bg-neutral-400 animate-bounce" style="animation-delay:.3s"></span></div></div>` : ''}
    </div>
    <div class="px-3 pt-2 flex gap-1.5 overflow-x-auto">
      ${chatQuickReplies().map(q => `<button onclick="sendChat(${escapeHTML(JSON.stringify(q))})" class="shrink-0 px-3 py-1.5 rounded-full border border-white/15 text-xs text-neutral-200 hover:border-[#D4AF37] hover:text-[#D4AF37]">${escapeHTML(q)}</button>`).join('')}
    </div>
    <form onsubmit="event.preventDefault(); sendChat(document.getElementById('chat-input').value)" class="p-3 flex gap-2">
      <input id="chat-input" maxlength="300" autocomplete="off" placeholder="${online ? L('พิมพ์คำถามของคุณ...', 'Type your question...') : L('ฝากข้อความถึงเจ้าหน้าที่...', 'Leave a message for our staff...')}" class="flex-1 bg-[#1A1A1A] text-white text-sm px-4 py-2.5 rounded-full border border-white/10 focus:border-[#D4AF37] focus:outline-none" />
      <button type="submit" aria-label="${L('ส่ง', 'Send')}" class="w-10 h-10 rounded-full bg-gold-gradient text-black flex items-center justify-center"><i data-lucide="send" class="w-4 h-4"></i></button>
    </form>`;
  lucide.createIcons();
  const body = document.getElementById('chat-body');
  if (body) body.scrollTop = body.scrollHeight;
}

function clearChat() { saveChat([]); greetChat(); renderChat(); }

function sendChat(text) {
  text = String(text || '').trim();
  if (!text || chatTyping) return;
  pushChat({ from: 'user', text });
  const input = document.getElementById('chat-input');
  if (input) input.value = '';
  if (!chatIsOnline()) {
    const u = currentUser();
    const msgs = LS.get(CHAT_MSG_KEY, []);
    msgs.unshift({ text, email: u ? u.email : null, at: new Date().toISOString() });
    LS.set(CHAT_MSG_KEY, msgs.slice(0, 100));
    if (u) logActivity(u.email, 'other', 'ฝากข้อความถึงเจ้าหน้าที่ผ่านแชท (นอกเวลาทำการ)', 'Left a chat message for staff (outside service hours)');
    pushChat({ from: 'system', text: L('บันทึกข้อความแล้ว เจ้าหน้าที่จะตอบกลับในเวลาทำการ 10:00–17:00 น.', 'Message saved. Our staff will reply during service hours, 10:00–17:00.') });
    renderChat();
    return;
  }
  chatTyping = true;
  renderChat();
  setTimeout(() => {
    chatTyping = false;
    const reply = botReply(text);
    pushChat({ from: 'bot', text: reply.text, html: reply.html });
    renderChat();
  }, 500 + Math.random() * 700);
}

function findMovieInText(t) {
  const s = t.toLowerCase();
  return MOVIES_DATA.find(m => s.includes(m.title.toLowerCase()) || s.includes(m.titleTh.toLowerCase()) ||
    m.title.toLowerCase().split(/[:\-–]/)[0].trim().split(' ').filter(w => w.length > 3).some(w => s.includes(w)) ||
    m.titleTh.split(/[:\s]/).filter(w => w.length >= 3).some(w => s.includes(w)));
}
const chatBtn = (label, js) => `<button onclick="${js}" class="mt-2 mr-1 px-3 py-1.5 rounded-full bg-[#D4AF37] text-black text-xs font-bold">${escapeHTML(label)}</button>`;

function botReply(raw) {
  const t = raw.toLowerCase();
  const has = (...words) => words.some(w => t.includes(w));
  const movie = findMovieInText(raw);
  const nowList = MOVIES_DATA.filter(m => m.status === 'now_showing');

  if (movie && has('รอบ', 'ฉาย', 'เวลา', 'showtime', 'time', 'จอง', 'book')) {
    if (!isBookable(movie)) {
      const b = bookingInfo(movie);
      return { text: L(`${movie.title} ${movie.releaseDate} ยังไม่เปิดจอง จะเปิดจองในอีก ${b.presaleOpensIn} วัน (เปิดจองล่วงหน้า ${b.tier.presaleDays} วันก่อนฉายตามความนิยม)`, `${movie.title} — ${movie.releaseISO}. Booking opens in ${b.presaleOpensIn} day(s) (opens ${b.tier.presaleDays} days before release, based on popularity).`) };
    }
    const date = bookingDatesFor(movie)[0];
    const slots = [];
    BRANCHES_DATA.slice(0, 3).forEach(br => {
      const prev = state.selectedMovie; state.selectedMovie = movie;
      getShowtimesForBranch(br.id, movie.formats, date.index).forEach(th => th.slots.filter(s => s.status !== 'passed').slice(0, 3).forEach(s => slots.push(`${br.name} · ${th.system} ${s.time} (${L('ว่าง', 'free')} ${s.seatsLeft})`)));
      state.selectedMovie = prev;
    });
    const head = L(`รอบฉาย ${movie.title} วันที่ ${date.dayName} ${date.dateNum} ${date.month}:`, `${movie.title} showtimes on ${date.iso}:`);
    return { html: `${escapeHTML(head)}\n${escapeHTML(slots.slice(0, 6).join('\n') || L('ไม่มีรอบที่เหลือวันนี้', 'No more showtimes today'))}<br>${chatBtn(L('ดูรอบทั้งหมด / จองเลย', 'See all & book'), `toggleChat(false); bookMovieById('${movie.id}')`)}` };
  }
  if (movie && has('ตัวอย่าง', 'trailer')) {
    return { html: `${escapeHTML(L(`เปิดตัวอย่าง ${movie.title} ให้แล้วค่ะ`, `Here is the ${movie.title} trailer`))}<br>${chatBtn(L('▶ เล่นตัวอย่าง', '▶ Play trailer'), `openTrailer('${movie.id}')`)}` };
  }
  if (movie) {
    const b = bookingInfo(movie);
    return { html: `<b>${escapeHTML(movie.title)}</b>\n${escapeHTML(`${movie.duration} · ${movie.genre.map(genreName).join(' / ')} · ${movie.rating}`)}\n${escapeHTML(L(`ผู้กำกับ: ${movie.director}`, `Director: ${movie.director}`))}\n${escapeHTML(L(`ความนิยม ${b.score}/100 · ${isBookable(movie) ? 'เปิดจองแล้ว' : `เปิดจองในอีก ${b.presaleOpensIn} วัน`}`, `Popularity ${b.score}/100 · ${isBookable(movie) ? 'booking open' : `booking opens in ${b.presaleOpensIn} day(s)`}`))}<br>${chatBtn(L('ดูรายละเอียด', 'View details'), `toggleChat(false); bookMovieById('${movie.id}')`)}${movie.trailerId ? chatBtn(L('▶ ตัวอย่าง', '▶ Trailer'), `openTrailer('${movie.id}')`) : ''}` };
  }
  if (has('สวัสดี', 'หวัดดี', 'hello', 'hi ', 'hey') || t === 'hi') return { text: L('สวัสดีค่ะ มีอะไรให้ช่วยไหมคะ? ลองพิมพ์ชื่อหนังเพื่อดูรอบฉายได้เลย', 'Hello! How can I help? Type a movie name to see its showtimes.') };
  if (has('ขอบคุณ', 'thank')) return { text: L('ยินดีค่ะ ขอให้สนุกกับการชมภาพยนตร์นะคะ 🍿', 'You are welcome! Enjoy the movie 🍿') };
  if (has('แนะนำ', 'recommend', 'suggest')) {
    const recs = recommendedMovies(3);
    return { html: `${escapeHTML(L('หนังที่แนะนำสำหรับคุณ:', 'Recommended for you:'))}\n${recs.map(({ m, top }) => `• ${escapeHTML(m.title)}${top.length ? ` <span class="text-[#D4AF37]">(${escapeHTML(top.map(genreName).join(', '))})</span>` : ''}`).join('\n')}<br>${recs.map(({ m }) => chatBtn(m.title.split(':')[0], `toggleChat(false); bookMovieById('${m.id}')`)).join('')}` };
  }
  if (has('รอบฉายวันนี้', 'showtimes today', 'รอบวันนี้')) return { text: L(`พิมพ์ชื่อหนังที่ต้องการ เช่น "รอบ ${nowList[0].title}" แล้วผู้ช่วยจะแสดงรอบที่ยังจองได้ให้ค่ะ`, `Type the movie name, e.g. "showtimes ${nowList[0].title}", and I will list the seats still available.`) };
  if (has('กำลังฉาย', 'หนังอะไร', 'now showing', 'movies', 'หนังที่')) {
    return { html: `${escapeHTML(L(`ตอนนี้มี ${nowList.length} เรื่องกำลังฉาย (เรียงตามความนิยม):`, `${nowList.length} movies now showing (by popularity):`))}\n${nowList.slice().sort((a, b) => popularityScore(b) - popularityScore(a)).map(m => `• ${escapeHTML(m.title)} 🔥${popularityScore(m)}`).join('\n')}` };
  }
  if (has('โปรแกรมหน้า', 'เข้าฉาย', 'coming', 'presale', 'ล่วงหน้า', 'advance')) {
    const soon = MOVIES_DATA.filter(m => m.status === 'coming_soon');
    return { text: L(`เปิดจองล่วงหน้าตามความนิยมของหนัง (ฮิตมากจองได้นานถึง 28 วัน)\n`, `Advance booking depends on popularity (big hits up to 28 days)\n`) + soon.map(m => { const b = bookingInfo(m); return `• ${m.title} — ${m.releaseISO} · ${isBookable(m) ? L('เปิดพรีเซลแล้ว', 'presale open') : L(`เปิดจองในอีก ${b.presaleOpensIn} วัน`, `opens in ${b.presaleOpensIn} day(s)`)}`; }).join('\n') };
  }
  if (has('ราคา', 'เท่าไร', 'กี่บาท', 'price', 'cost', 'how much')) return { text: L('ราคาตั๋ว (โรงปกติ): Normal 220฿ · Honeymoon 260฿ · Opera VIP (คู่) 900฿\nระบบพิเศษเพิ่มต่อที่นั่ง: Screen X +80฿ · IMAX +130฿ · 4DX +180฿\nทุกวันพุธ ที่นั่ง Normal โรงปกติ ราคา 120฿\nสมาชิก M Gen ลด 20% · M Pass ดูฟรีเดือนละ 4 ที่นั่ง', 'Prices (standard screen): Normal 220฿ · Honeymoon 260฿ · Opera VIP (pair) 900฿\nPremium formats per seat: Screen X +80฿ · IMAX +130฿ · 4DX +180฿\nWednesdays: Normal seats in standard screens 120฿\nM Gen members 20% off · M Pass 4 free seats a month') };
  if (has('โปร', 'ส่วนลด', 'โค้ด', 'คูปอง', 'promo', 'coupon', 'discount', 'code')) return { html: `${escapeHTML(L('โค้ดที่ใช้ได้: MAJOR100 (ลด 100฿), POP20 (อาหารลด 20%), STUDENT50 (ลด 50฿/ที่นั่ง)\nดูโฆษณา 15 วินาทีรับคูปองอาหารฟรี วันละ 3 รอบ', 'Codes: MAJOR100 (100฿ off), POP20 (20% off food), STUDENT50 (50฿ off per seat)\nWatch a 15-second ad for a free food coupon, 3 rounds a day'))}<br>${chatBtn(L('รับคูปอง', 'Get coupon'), "toggleChat(false); navigateTo('rewards')")}` };
  if (has('สมาชิก', 'member', 'pass', 'gen')) return { html: `${escapeHTML(L(`M Pass ฿${PASS_PRICE}/เดือน ดูฟรีเดือนละ ${PASS_QUOTA} ที่นั่ง + อาหารลด 10%\nM Gen ฟรี (อายุ ${GEN_MIN_AGE}–${GEN_MAX_AGE} ปี) ลดค่าตั๋ว 20%`, `M Pass ฿${PASS_PRICE}/month: ${PASS_QUOTA} free seats + 10% off food\nM Gen free (ages ${GEN_MIN_AGE}–${GEN_MAX_AGE}): 20% off tickets`))}<br>${chatBtn(L('ดูสิทธิ์สมาชิก', 'View plans'), "toggleChat(false); navigateTo('membership')")}` };
  if (has('ยกเลิก', 'คืนเงิน', 'เปลี่ยนรอบ', 'cancel', 'refund')) return { text: L('ตั๋วที่ชำระเงินแล้วไม่สามารถยกเลิก คืนเงิน หรือเปลี่ยนรอบได้ค่ะ หากมีปัญหาจากระบบ ติดต่อ Call Center 02-000-0000 (ตัวอย่าง)', 'Paid tickets cannot be cancelled, refunded or changed. For system issues please call 02-000-0000 (sample).') };
  if (has('เพื่อน', 'ของขวัญ', 'gift', 'friend')) return { text: L('ซื้อตั๋วให้เพื่อนได้ที่หน้าชำระเงิน เปิด "ซื้อตั๋วให้เพื่อน" แล้วใส่ Gmail ของเพื่อน ตั๋วและ QR จะไปอยู่ในบัญชีเพื่อน', 'At checkout, turn on "Buy for a friend" and enter their Gmail. The ticket and QR go to your friend\'s account.') };
  if (has('qr', 'e-ticket', 'สแกน', 'ตั๋ว', 'ticket', 'scan')) return { text: L('E-Ticket อยู่ที่เมนู "ตั๋วของฉัน" QR เปลี่ยนทุก 30 วินาทีและแสดงได้เฉพาะเจ้าของตั๋ว ภาพแคปหน้าจอใช้เข้าโรงไม่ได้ สแกนได้ครั้งเดียว', 'Your E-Ticket is under "My Tickets". The QR refreshes every 30 seconds, is shown only to the owner, screenshots will not work, and it can be scanned once.') };
  if (has('สาขา', 'ที่ไหน', 'branch', 'where', 'location')) return { text: L('สาขาของเรา:\n', 'Our cinemas:\n') + BRANCHES_DATA.map(b => `• ${b.name} — ${b.zone}`).join('\n') };
  if (has('ป๊อปคอร์น', 'อาหาร', 'เครื่องดื่ม', 'popcorn', 'food', 'drink')) return { text: L('เมนูอาหาร:\n', 'Food menu:\n') + CONCESSIONS_DATA.map(c => `• ${c.name} — ${c.price}฿ (${L('เหลือ', 'left')} ${getStockLeft(c.id)})`).join('\n') };
  if (has('เวลาให้บริการ', 'service hours', 'เปิดกี่โมง', 'hours')) return { text: L('ผู้ช่วยแชทให้บริการทุกวัน 10:00–17:00 น. นอกเวลาฝากข้อความไว้ได้ค่ะ', 'Chat assistant hours: daily 10:00–17:00. Outside hours you can leave a message.') };
  if (has('ติดต่อ', 'โทร', 'พนักงาน', 'contact', 'call', 'human', 'staff', 'agent')) return { text: L('ติดต่อเจ้าหน้าที่: Call Center 02-000-0000 · LINE @cinema-demo · contact@example.com (ข้อมูลตัวอย่าง)', 'Contact: Call Center 02-000-0000 · LINE @cinema-demo · contact@example.com (sample details)') };
  return { text: L('ขอโทษค่ะ ผู้ช่วยยังไม่เข้าใจคำถามนี้ ลองพิมพ์ชื่อหนัง หรือเลือกหัวข้อด้านล่างได้เลย หรือติดต่อ Call Center 02-000-0000', 'Sorry, I did not get that. Try a movie name or one of the topics below, or call 02-000-0000.') };
}

function updateChatFab() {
  const dot = document.getElementById('chat-fab-dot');
  if (dot) dot.className = `absolute top-1 right-1 w-3 h-3 rounded-full border-2 border-[#0A0A0A] ${chatIsOnline() ? 'bg-emerald-400' : 'bg-neutral-500'}`;
  // ซ่อนปุ่มแชทในหน้าที่มีแถบสรุปด้านล่าง
  const fab = document.getElementById('chat-fab');
  if (fab) fab.classList.toggle('hidden', ['seats', 'concessions', 'checkout'].includes(state.currentPage));
}

// --------------------------------------------------------------------------
// HOOKS
// --------------------------------------------------------------------------
Object.assign(window.EXTRA_PAGES, { activity: renderActivityPage, membership: renderMembershipPage });
['activity', 'membership'].forEach(p => { if (!VALID_PAGES.includes(p)) VALID_PAGES.push(p); });

// ประวัติ: สมัคร / เข้าสู่ระบบ / ออกจากระบบ
const _finishLogin = finishLogin;
finishLogin = function (email, msg) {
  const wasRegister = authMode === 'register';
  logActivity(email, 'account', wasRegister ? 'สมัครสมาชิกบัญชีใหม่' : 'เข้าสู่ระบบ', wasRegister ? 'Created a new account' : 'Signed in');
  if (wasRegister) {
    // โปรโมชั่น "สมาชิกใหม่ รับตั๋วฟรี 1 ที่นั่ง"
    const all = allCoupons();
    if (!(all[email] || []).some(c => c.round === 'welcome')) {
      const code = `WELCOME${randomCode(4)}`;
      all[email] = [{ code, kind: 'ticket', title: L('ตั๋วฟรี 1 ที่นั่ง (สมาชิกใหม่)', '1 free seat (new member)'), amount: 260, round: 'welcome', day: dayKeyOf(), createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 30 * 864e5).toISOString(), usedAt: null }, ...(all[email] || [])];
      LS.set(COUPON_KEY, all);
      logActivity(email, 'coupon', `ได้รับคูปองสมาชิกใหม่ ${code} (ตั๋วฟรี 1 ที่นั่ง)`, `Received new-member coupon ${code} (1 free seat)`);
    }
  }
  _finishLogin(email, msg);
};
const _logout = logout;
logout = function () {
  const u = currentUser();
  if (u) logActivity(u.email, 'account', 'ออกจากระบบ', 'Signed out');
  _logout();
};

// ชำระเงิน: สิทธิ์สมาชิก + ประวัติการจอง
const _getGrandTotal = getGrandTotal;
// รวมส่วนลดทุกแบบอย่างปลอดภัย: ส่วนลดค่าตั๋วไม่เกินราคาตั๋ว ส่วนลดอาหารไม่เกินค่าอาหาร
getGrandTotal = function () {
  const seats = getSeatTotal();
  const food = getConcessionTotal();
  const b = membershipBenefit();
  const code = state.promoCode;
  const promo = state.discountAmount || 0;
  const c = typeof findActiveCoupon === 'function' ? findActiveCoupon(code) : null;
  let promoTicket = 0, promoFood = 0, promoAny = 0;
  if (code === 'POP20' || (c && c.kind !== 'ticket')) promoFood = promo;
  else if (code === 'STUDENT50' || (c && c.kind === 'ticket')) promoTicket = promo;
  else promoAny = promo;
  const ticketPay = Math.max(0, seats - b.ticket - promoTicket);
  const foodPay = Math.max(0, food - b.food - promoFood);
  return Math.max(0, ticketPay + foodPay - promoAny);
};
const _afterPayment = afterPayment;
afterPayment = function (ticket) {
  const u = currentUser();
  const b = membershipBenefit();
  if (u && b.plan === 'pass' && b.freeSeats) {
    updateUser(u.email, x => { const p = x.memberships.pass; p.used = p.used || {}; p.used[monthKey()] = (p.used[monthKey()] || 0) + b.freeSeats; });
    logActivity(u.email, 'member', `ใช้สิทธิ์ M Pass ดูฟรี ${b.freeSeats} ที่นั่ง (${ticket.bookingId})`, `Used ${b.freeSeats} M Pass free seat(s) (${ticket.bookingId})`);
  }
  if (b.label) ticket.membershipBenefit = b.label;
  const seats = ticket.seats.map(s => s.id).join(', ');
  if (u) {
    if (ticket.ownerEmail && ticket.ownerEmail !== u.email) {
      logActivity(u.email, 'booking', `ซื้อตั๋ว ${ticket.movie.title} ให้ ${ticket.ownerEmail} · ที่นั่ง ${seats} · ${ticket.totalPaid.toLocaleString()} บาท (${ticket.bookingId})`, `Bought ${ticket.movie.title} for ${ticket.ownerEmail} · seats ${seats} · ${ticket.totalPaid.toLocaleString()} THB (${ticket.bookingId})`);
      logActivity(ticket.ownerEmail, 'booking', `ได้รับตั๋วของขวัญ ${ticket.movie.title} จาก ${u.name} (${ticket.bookingId})`, `Received a gift ticket for ${ticket.movie.title} from ${u.name} (${ticket.bookingId})`);
    } else {
      logActivity(u.email, 'booking', `จองตั๋ว ${ticket.movie.title} · ${ticket.branch.name} · ${ticket.date.fullDate} ${ticket.showtime.time} น. · ที่นั่ง ${seats} · ${ticket.totalPaid.toLocaleString()} บาท (${ticket.bookingId})`, `Booked ${ticket.movie.title} · ${ticket.branch.name} · ${ticket.date.iso} ${ticket.showtime.time} · seats ${seats} · ${ticket.totalPaid.toLocaleString()} THB (${ticket.bookingId})`);
    }
    if (ticket.couponCode) logActivity(u.email, 'coupon', `ใช้คูปอง ${ticket.couponCode} (${ticket.bookingId})`, `Used coupon ${ticket.couponCode} (${ticket.bookingId})`);
  }
  _afterPayment(ticket);
};

const _completeAd = completeAd;
completeAd = function () {
  const u = currentUser();
  const before = u ? userCoupons(u.email).length : 0;
  _completeAd();
  if (u && userCoupons(u.email).length > before) {
    const c = userCoupons(u.email)[0];
    logActivity(u.email, 'coupon', `ดูโฆษณาจบ รับคูปอง ${c.code} (${c.title})`, `Watched an ad and received coupon ${c.code} (${c.amount}฿ off food)`);
  }
};

const _submitReview = submitReview;
submitReview = function () {
  const u = currentUser();
  const m = state.selectedMovie;
  const had = u && movieReviews(m.id).some(r => r.email === u.email);
  const before = u && JSON.stringify(movieReviews(m.id).find(r => r.email === u.email) || null);
  _submitReview();
  const after = u && JSON.stringify(movieReviews(m.id).find(r => r.email === u.email) || null);
  if (u && after !== before && after !== 'null') logActivity(u.email, 'review', had ? `แก้ไขรีวิว ${m.title}` : `รีวิว ${m.title} (${reviewDraft(m.id).stars} ดาว)`, had ? `Edited review of ${m.title}` : `Reviewed ${m.title} (${reviewDraft(m.id).stars} stars)`);
};
const _deleteMyReview = deleteMyReview;
deleteMyReview = function () {
  const u = currentUser();
  const m = state.selectedMovie;
  const had = u && movieReviews(m.id).some(r => r.email === u.email);
  _deleteMyReview();
  if (u && had && !movieReviews(m.id).some(r => r.email === u.email)) logActivity(u.email, 'review', `ลบรีวิว ${m.title}`, `Deleted review of ${m.title}`);
};
const _submitServiceFeedback = submitServiceFeedback;
submitServiceFeedback = function () {
  const u = currentUser();
  const score = serviceScore;
  _submitServiceFeedback();
  if (u && score) logActivity(u.email, 'other', `ส่งความคิดเห็นต่อบริการ (${score}/5)`, `Sent service feedback (${score}/5)`);
};
const _verifyTicketToken = verifyTicketToken;
verifyTicketToken = async function (raw) {
  const res = await _verifyTicketToken(raw);
  if (res.ok && res.ticket) logActivity(res.ticket.ownerEmail, 'booking', `สแกนตั๋ว ${res.ticket.bookingId} เข้าชม ${res.ticket.movie.title}`, `Ticket ${res.ticket.bookingId} scanned for ${res.ticket.movie.title}`);
  return res;
};
const _toggleFavoriteMovie = toggleFavoriteMovie;
toggleFavoriteMovie = function (movieId, event) {
  _toggleFavoriteMovie(movieId, event);
  const u = currentUser();
  const m = MOVIES_DATA.find(x => x.id === movieId);
  if (u && m) {
    const on = state.favoriteMovieIds.includes(movieId);
    logActivity(u.email, 'other', on ? `กดถูกใจ ${m.title}` : `เลิกถูกใจ ${m.title}`, on ? `Liked ${m.title}` : `Unliked ${m.title}`);
  }
};

// หน้าชำระเงิน: แสดงสิทธิ์สมาชิกต่อจากคูปอง
const _couponPickerHTML = couponPickerHTML;
couponPickerHTML = function () { return membershipCheckoutHTML() + _couponPickerHTML(); };

// หน้าแรก: เพิ่ม "ประเภทหนังที่คุณอาจจะชอบ"
const _homeExtrasHTML = homeExtrasHTML;
homeExtrasHTML = function () { return recommendationsHTML() + _homeExtrasHTML(); };

// หน้าบัญชี: เพิ่มสรุปความชอบ + ลิงก์ประวัติ/สมาชิก
const _renderProfilePage = renderProfilePage;
renderProfilePage = function () {
  const html = _renderProfilePage();
  if (!currentUser()) return html;
  const ms = memberships();
  return html + `
    <div class="pb-20 -mt-14 max-w-4xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
      <button onclick="navigateTo('membership')" class="text-left bg-[#121212] border border-white/10 hover:border-[#D4AF37]/50 rounded-2xl p-4 flex items-center gap-3">
        <i data-lucide="crown" class="w-6 h-6 text-[#D4AF37]"></i>
        <span><span class="block text-sm font-bold text-white">${L('สมาชิก', 'Membership')}</span><span class="block text-xs text-neutral-400">${[ms.pass ? 'M Pass' : '', ms.gen ? 'M Gen' : ''].filter(Boolean).join(' · ') || L('ยังไม่ได้สมัคร', 'Not a member yet')}</span></span>
      </button>
      <button onclick="navigateTo('activity')" class="text-left bg-[#121212] border border-white/10 hover:border-[#D4AF37]/50 rounded-2xl p-4 flex items-center gap-3">
        <i data-lucide="history" class="w-6 h-6 text-[#D4AF37]"></i>
        <span><span class="block text-sm font-bold text-white">${L('ประวัติการทำรายการ', 'Activity history')}</span><span class="block text-xs text-neutral-400">${L(`${myActivity().length} รายการ`, `${myActivity().length} entries`)}</span></span>
      </button>
    </div>`;
};

// เมนูบัญชี: เพิ่มสมาชิกและประวัติ
const _updateAuthSlot = updateAuthSlot;
updateAuthSlot = function () {
  _updateAuthSlot();
  const menu = document.getElementById('user-menu');
  const logoutBtn = menu && menu.querySelector('button[onclick="logout()"]');
  if (logoutBtn) {
    logoutBtn.insertAdjacentHTML('beforebegin', [['membership', 'crown', L('สมาชิก M Pass / GEN', 'M Pass / GEN')], ['activity', 'history', L('ประวัติการทำรายการ', 'Activity history')]]
      .map(([p, icon, label]) => `<button onclick="closeUserMenu(); navigateTo('${p}')" class="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-200 hover:bg-white/5"><i data-lucide="${icon}" class="w-4 h-4 text-[#D4AF37]"></i>${label}</button>`).join(''));
    lucide.createIcons();
  }
};

const _renderApp2 = renderApp;
renderApp = function () {
  _renderApp2();
  updateChatFab();
};

setInterval(() => {
  updateChatFab();
  if (chatOpen) {
    const online = chatIsOnline();
    if (online !== window.__chatOnline) { window.__chatOnline = online; if (!document.activeElement || document.activeElement.id !== 'chat-input') renderChat(); }
  }
}, 30000);

injectChatWidget();
window.__chatOnline = chatIsOnline();
