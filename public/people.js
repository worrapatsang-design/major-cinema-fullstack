/* ==========================================================================
   people.js — กดใจนักแสดง/ผู้กำกับ + ระบบแจ้งเตือน (โหลดต่อจาก extras.js)
   - กด ♥ ที่รูปนักแสดงหรือผู้กำกับในหน้าภาพยนตร์ (ต้องเข้าสู่ระบบ)
   - แจ้งเตือนเฉพาะคนที่คุณกดใจเท่านั้น:
       • มีผลงานที่กำลังฉาย / กำลังจะเข้าฉาย
       • หนังของเขาเปิดพรีเซล (เปิดจองล่วงหน้า)
       • หนังของเขาเข้าฉายวันนี้
   - ตรวจสอบแบบเรียลไทม์ทุก 30 วินาที + แจ้งเตือนผ่านเบราว์เซอร์ (ถ้าอนุญาต)
   ========================================================================== */

const NOTIF_KEY = 'mc_notifications_v1';
const NOTIF_SENT_KEY = 'mc_notif_sent_v1';
let notifPanelOpen = false;

// ดัชนีบุคคลจากข้อมูลนักแสดง/ผู้กำกับ
const PEOPLE = (() => {
  const map = {};
  Object.entries(CREDITS).forEach(([movieId, c]) => {
    c.directors.forEach(name => {
      const p = (map[name] = map[name] || { name, photo: null, roles: new Set(), credits: [] });
      p.roles.add('director');
      p.credits.push({ movieId, role: 'director', character: '' });
    });
    c.cast.forEach(([name, character, photo]) => {
      const p = (map[name] = map[name] || { name, photo: null, roles: new Set(), credits: [] });
      p.roles.add('actor');
      if (photo && !p.photo) p.photo = photo;
      p.credits.push({ movieId, role: 'actor', character });
    });
  });
  return map;
})();
const personId = (name) => 'p' + fnvHex(name);
const personByName = (name) => PEOPLE[name] || null;
const roleLabel = (p) => p.roles.has('director') && p.roles.has('actor') ? L('นักแสดง/ผู้กำกับ', 'Actor/Director') : p.roles.has('director') ? L('ผู้กำกับ', 'Director') : L('นักแสดง', 'Actor');

// ---------------- Follow ----------------
function followedPeople(u = currentUser()) { return (u && u.followedPeople) || []; }
function isFollowing(name, u = currentUser()) { return followedPeople(u).some(f => f.name === name); }

async function togglePersonFollow(name) {
  const u = currentUser();
  if (!u) { openAuth('login', L('เข้าสู่ระบบเพื่อกดใจนักแสดงและผู้กำกับ แล้วรับการแจ้งเตือนเมื่อมีผลงานใหม่', 'Sign in to follow actors and directors and get notified about their movies'), state.currentPage); return; }
  const p = personByName(name);
  if (!p) return;
  const following = isFollowing(name, u);
  updateUser(u.email, x => {
    x.followedPeople = x.followedPeople || [];
    if (following) x.followedPeople = x.followedPeople.filter(f => f.name !== name);
    else x.followedPeople.push({ name, at: new Date().toISOString() });
  });
  if (following) {
    logActivity(u.email, 'other', `เลิกกดใจ ${name}`, `Unfollowed ${name}`);
    showToast(L(`เลิกติดตาม ${name} แล้ว จะไม่ได้รับแจ้งเตือนอีก`, `Unfollowed ${name} — no more alerts`));
  } else {
    logActivity(u.email, 'other', `กดใจ${roleLabel(p)} ${name}`, `Followed ${roleLabel(p).toLowerCase()} ${name}`);
    showToast(L(`กดใจ ${name} แล้ว ♥ เราจะแจ้งเตือนเมื่อมีผลงานในโรง`, `Following ${name} ♥ We'll alert you when they're in cinemas`));
    // ขออนุญาตแจ้งเตือนผ่านเบราว์เซอร์ (ครั้งแรกที่กดใจ)
    if ('Notification' in window && Notification.permission === 'default') {
      try { await Notification.requestPermission(); } catch (e) { /* ignore */ }
    }
    notifyCurrentWork(u.email, p);
  }
  renderApp();
}

// ---------------- Notifications ----------------
const allNotifs = () => LS.get(NOTIF_KEY, {});
function myNotifs() { const u = currentUser(); return u ? (allNotifs()[u.email] || []) : []; }
const unreadCount = () => myNotifs().filter(n => !n.read).length;
function sentKeys(email) { return new Set(LS.get(NOTIF_SENT_KEY, {})[email] || []); }
function markSent(email, keys) {
  const all = LS.get(NOTIF_SENT_KEY, {});
  all[email] = [...new Set([...(all[email] || []), ...keys])].slice(-1000);
  LS.set(NOTIF_SENT_KEY, all);
}

function pushNotif(email, n, { browser = true } = {}) {
  const sent = sentKeys(email);
  if (sent.has(n.key)) return false;
  const all = allNotifs();
  const list = all[email] || [];
  list.unshift({ id: randomCode(10), read: false, at: new Date().toISOString(), ...n });
  all[email] = list.slice(0, 100);
  LS.set(NOTIF_KEY, all);
  markSent(email, [n.key]);
  const u = currentUser();
  if (browser && u && u.email === email && 'Notification' in window && Notification.permission === 'granted') {
    try {
      const sys = new Notification(L(n.titleTh, n.titleEn), { body: L(n.th, n.en), icon: n.icon || undefined, tag: n.key });
      sys.onclick = () => { window.focus(); openNotif(n.movieId); sys.close(); };
    } catch (e) { /* บางเบราว์เซอร์ไม่รองรับ */ }
  }
  return true;
}

function eventFor(m) {
  if (m.status === 'now_showing') return m.daysToRelease === 0 ? 'release' : 'showing';
  return isBookable(m) ? 'presale' : 'soon';
}

function buildNotif(p, credit, m, event) {
  const role = credit.role === 'director'
    ? { th: 'ผู้กำกับ', en: 'director' }
    : { th: credit.character ? `รับบท ${credit.character}` : 'นักแสดง', en: credit.character ? `as ${credit.character}` : 'actor' };
  const verb = credit.role === 'director' ? { th: 'กำกับ', en: 'directed' } : { th: 'แสดงใน', en: 'stars in' };
  const msgs = {
    showing: [`${p.name} ที่คุณชอบกำลัง${verb.th}เรื่อง ${m.title} ตอนนี้ (${role.th}) จองตั๋วได้เลย`, `${p.name}, who you follow, ${verb.en} ${m.title} — now showing (${role.en}). Book now!`],
    release: [`${m.title} ที่${p.name}${verb.th} เข้าฉายวันนี้!`, `${m.title}, which ${p.name} ${verb.en}, opens today!`],
    presale: [`เปิดจองล่วงหน้าแล้ว: ${m.title} ผลงานของ ${p.name} (${role.th}) เข้าฉาย ${m.releaseISO}`, `Presale open: ${m.title} with ${p.name} (${role.en}), in cinemas ${m.releaseISO}`],
    soon: [`${p.name} มีผลงานใหม่ ${m.title} (${role.th}) เตรียมเข้าฉาย ${m.releaseISO} เราจะแจ้งเตือนเมื่อเปิดจอง`, `${p.name} has a new movie, ${m.title} (${role.en}), coming ${m.releaseISO}. We'll tell you when booking opens.`]
  };
  const titles = {
    showing: ['🎬 นักแสดง/ผู้กำกับที่คุณชอบกำลังฉาย', '🎬 Someone you follow is in cinemas'],
    release: ['🍿 เข้าฉายวันนี้', '🍿 Out today'],
    presale: ['🎟️ เปิดพรีเซลแล้ว', '🎟️ Presale open'],
    soon: ['📅 ผลงานใหม่กำลังจะมา', '📅 New movie coming']
  };
  return {
    key: `${p.name}|${m.id}|${event}`,
    person: p.name, movieId: m.id, event,
    th: msgs[event][0], en: msgs[event][1],
    titleTh: titles[event][0], titleEn: titles[event][1],
    icon: p.photo ? TMDB_PROFILE(p.photo) : m.poster
  };
}

// แจ้งผลงานทั้งหมดของคนที่เพิ่งกดใจ (ครั้งเดียว) และจดสถานะปัจจุบันไว้ เพื่อแจ้งเฉพาะการเปลี่ยนแปลงครั้งต่อไป
function notifyCurrentWork(email, p) {
  const seen = [];
  p.credits.forEach(credit => {
    const m = MOVIES_DATA.find(x => x.id === credit.movieId);
    if (!m) return;
    const ev = eventFor(m);
    pushNotif(email, buildNotif(p, credit, m, ev), { browser: true });
    // เหตุการณ์ที่ "ผ่านไปแล้ว" ในตอนนี้ไม่ต้องแจ้งซ้ำภายหลัง
    ['showing', 'release', 'presale', 'soon'].forEach(e => { if (e !== ev) seen.push(`${p.name}|${m.id}|${e}`); });
    if (ev === 'presale') seen.push(`${p.name}|${m.id}|soon`);
  });
  // ยังให้แจ้ง "presale" และ "release" ได้ในอนาคตถ้ายังไม่เกิด
  const pending = new Set();
  p.credits.forEach(c => { const m = MOVIES_DATA.find(x => x.id === c.movieId); if (!m) return; const ev = eventFor(m); if (ev === 'soon') { pending.add(`${p.name}|${m.id}|presale`); pending.add(`${p.name}|${m.id}|release`); } if (ev === 'presale') pending.add(`${p.name}|${m.id}|release`); });
  markSent(email, seen.filter(k => !pending.has(k)));
}

// ตรวจแบบเรียลไทม์: หนังเปลี่ยนสถานะ (เปิดพรีเซล / เข้าฉายวันนี้) สำหรับคนที่กดใจ
function checkFollowedEvents() {
  const u = currentUser();
  if (!u) return 0;
  let added = 0;
  followedPeople(u).forEach(f => {
    const p = personByName(f.name);
    if (!p) return;
    p.credits.forEach(credit => {
      const m = MOVIES_DATA.find(x => x.id === credit.movieId);
      if (!m) return;
      const ev = eventFor(m);
      if (ev === 'presale' || ev === 'release') {
        if (pushNotif(u.email, buildNotif(p, credit, m, ev))) {
          added++;
          showToast(L(buildNotif(p, credit, m, ev).th, buildNotif(p, credit, m, ev).en));
        }
      }
    });
  });
  if (added) updateNotifBell();
  return added;
}

function markAllRead() {
  const u = currentUser();
  if (!u) return;
  const all = allNotifs();
  (all[u.email] || []).forEach(n => { n.read = true; });
  LS.set(NOTIF_KEY, all);
  updateNotifBell();
  renderNotifPanel();
}
function openNotif(movieId, id) {
  const u = currentUser();
  if (u && id) {
    const all = allNotifs();
    (all[u.email] || []).forEach(n => { if (n.id === id) n.read = true; });
    LS.set(NOTIF_KEY, all);
  }
  toggleNotifPanel(false);
  updateNotifBell();
  if (movieId) bookMovieById(movieId);
}
function clearNotifs() {
  const u = currentUser();
  if (!u) return;
  const all = allNotifs();
  all[u.email] = [];
  LS.set(NOTIF_KEY, all);
  updateNotifBell();
  renderNotifPanel();
}

const timeAgo = (iso) => {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return L(`${s} วินาทีที่แล้ว`, `${s}s ago`);
  if (s < 3600) return L(`${Math.floor(s / 60)} นาทีที่แล้ว`, `${Math.floor(s / 60)}m ago`);
  if (s < 86400) return L(`${Math.floor(s / 3600)} ชั่วโมงที่แล้ว`, `${Math.floor(s / 3600)}h ago`);
  return new Date(iso).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
};

function injectNotifBell() {
  const nav = document.querySelector('header nav');
  if (!nav || document.getElementById('notif-bell')) return;
  const wrap = document.createElement('div');
  wrap.className = 'relative';
  wrap.id = 'notif-wrap';
  wrap.innerHTML = `
    <button id="notif-bell" type="button" onclick="toggleNotifPanel(); event.stopPropagation();" aria-label="${L('การแจ้งเตือน', 'Notifications')}" class="relative flex items-center justify-center w-9 h-9 rounded-full border bg-white/5 text-neutral-200 border-white/15 hover:border-[#D4AF37]/60">
      <i data-lucide="bell" class="w-4 h-4"></i>
      <span id="notif-badge" class="hidden absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E50914] text-white text-[10px] font-bold leading-[18px] text-center">0</span>
    </button>
    <div id="notif-panel" class="hidden fixed left-2 right-2 top-[68px] sm:absolute sm:left-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-[380px] max-h-[70vh] overflow-hidden rounded-2xl border border-white/10 bg-[#141414] shadow-2xl z-50 flex-col"></div>`;
  nav.insertBefore(wrap, document.getElementById('auth-slot'));
  lucide.createIcons();
}

function updateNotifBell() {
  const wrap = document.getElementById('notif-wrap');
  const u = currentUser();
  if (wrap) wrap.classList.toggle('hidden', !u);
  const badge = document.getElementById('notif-badge');
  if (!badge) return;
  const n = unreadCount();
  badge.textContent = n > 9 ? '9+' : n;
  badge.classList.toggle('hidden', !n);
  const bell = document.getElementById('notif-bell');
  if (bell) bell.classList.toggle('text-[#D4AF37]', !!n);
}

function toggleNotifPanel(force) {
  notifPanelOpen = force != null ? force : !notifPanelOpen;
  const p = document.getElementById('notif-panel');
  if (!p) return;
  p.classList.toggle('hidden', !notifPanelOpen);
  p.classList.toggle('flex', notifPanelOpen);
  if (notifPanelOpen) { closeUserMenu(); renderNotifPanel(); }
}
document.addEventListener('click', e => { if (notifPanelOpen && !e.target.closest('#notif-wrap')) toggleNotifPanel(false); });

function renderNotifPanel() {
  const p = document.getElementById('notif-panel');
  if (!p || !notifPanelOpen) return;
  const list = myNotifs();
  const following = followedPeople().length;
  p.innerHTML = `
    <div class="flex items-center justify-between px-4 py-3 border-b border-white/10">
      <p class="font-bold text-white text-sm">${L('การแจ้งเตือน', 'Notifications')}</p>
      <div class="flex gap-3 text-[11px]">
        ${list.some(n => !n.read) ? `<button onclick="markAllRead()" class="text-[#D4AF37] hover:underline">${L('อ่านทั้งหมด', 'Mark all read')}</button>` : ''}
        ${list.length ? `<button onclick="clearNotifs()" class="text-neutral-400 hover:text-white">${L('ล้าง', 'Clear')}</button>` : ''}
      </div>
    </div>
    <div class="overflow-y-auto flex-1">
      ${list.length ? list.map(n => {
        const m = MOVIES_DATA.find(x => x.id === n.movieId);
        const person = personByName(n.person);
        return `
          <button onclick="openNotif('${n.movieId}', '${n.id}')" class="w-full text-left flex gap-3 px-4 py-3 border-b border-white/5 hover:bg-white/5 ${n.read ? 'opacity-60' : ''}">
            <span class="relative shrink-0">
              ${person && person.photo ? `<img src="${TMDB_PROFILE(person.photo)}" alt="" class="w-11 h-11 rounded-full object-cover" />` : `<span class="w-11 h-11 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] flex items-center justify-center"><i data-lucide="clapperboard" class="w-5 h-5"></i></span>`}
              ${m ? `<img src="${m.poster}" alt="" class="absolute -bottom-1 -right-1 w-6 h-8 rounded object-cover border border-black" />` : ''}
            </span>
            <span class="flex-1 min-w-0">
              <span class="block text-[11px] font-bold ${n.read ? 'text-neutral-400' : 'text-[#D4AF37]'}">${escapeHTML(L(n.titleTh, n.titleEn))}</span>
              <span class="block text-xs text-neutral-200 mt-0.5">${escapeHTML(L(n.th, n.en))}</span>
              <span class="block text-[10px] text-neutral-500 mt-1">${escapeHTML(timeAgo(n.at))}</span>
            </span>
            ${n.read ? '' : '<span class="w-2 h-2 rounded-full bg-[#E50914] mt-1.5 shrink-0"></span>'}
          </button>`;
      }).join('') : `
        <div class="px-6 py-10 text-center">
          <div class="text-4xl">🔔</div>
          <p class="mt-2 text-sm text-white font-bold">${L('ยังไม่มีการแจ้งเตือน', 'No notifications yet')}</p>
          <p class="text-xs text-neutral-400 mt-1">${L('กด ♥ ที่รูปนักแสดงหรือผู้กำกับในหน้าภาพยนตร์ แล้วเราจะแจ้งเตือนเมื่อพวกเขามีผลงานในโรง', 'Tap ♥ on an actor or director on any movie page and we will alert you when they are in cinemas')}</p>
        </div>`}
    </div>
    <button onclick="toggleNotifPanel(false); navigateTo('following')" class="px-4 py-3 border-t border-white/10 text-xs font-semibold text-neutral-200 hover:bg-white/5 flex items-center justify-between">
      <span class="flex items-center gap-2"><i data-lucide="heart" class="w-4 h-4 text-[#E50914]"></i>${L(`นักแสดง/ผู้กำกับที่กดใจ (${following})`, `People you follow (${following})`)}</span><span>→</span>
    </button>`;
  lucide.createIcons();
}

// ---------------- Cast section with hearts (แทนที่ของ features.js) ----------------
castSectionHTML = function (m) {
  const c = CREDITS[m.id];
  if (!c) return '';
  const u = currentUser();
  const card = (name, role, file, isDirector) => {
    const on = u && isFollowing(name, u);
    return `
      <div class="w-28 sm:w-32 shrink-0 text-center group">
        <div class="relative w-24 h-24 sm:w-28 sm:h-28 mx-auto">
          <div class="w-full h-full rounded-full overflow-hidden border-2 ${on ? 'border-[#E50914]' : isDirector ? 'border-[#D4AF37]' : 'border-white/10 group-hover:border-[#D4AF37]/60'} transition-colors bg-gradient-to-br from-[#2a2a2a] to-[#111]">
            ${file ? `<img src="${TMDB_PROFILE(file)}" alt="${escapeHTML(name)}" loading="lazy" class="w-full h-full object-cover" />`
              : `<div class="w-full h-full flex items-center justify-center text-xl font-black text-[#D4AF37]">${isDirector ? '<i data-lucide="clapperboard" class="w-8 h-8"></i>' : escapeHTML(initialsOf(name))}</div>`}
          </div>
          ${isDirector ? '<span class="absolute bottom-0 inset-x-3 rounded-full bg-[#D4AF37] text-black text-[9px] font-black py-0.5">DIRECTOR</span>' : ''}
          <button onclick="togglePersonFollow(${escapeHTML(JSON.stringify(name))})" aria-pressed="${on ? 'true' : 'false'}" aria-label="${on ? L('เลิกกดใจ', 'Unfollow') : L('กดใจ', 'Follow')} ${escapeHTML(name)}" title="${on ? L('กดใจอยู่ · แตะเพื่อเลิก', 'Following · tap to unfollow') : L('กดใจเพื่อรับแจ้งเตือนผลงาน', 'Follow to get alerts')}"
            class="absolute -top-1 -right-1 w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-110 ${on ? 'bg-[#E50914] text-white' : 'bg-[#141414] border border-white/20 text-neutral-300 hover:text-[#E50914]'}">
            <i data-lucide="heart" class="w-4 h-4 ${on ? 'fill-white' : ''}"></i>
          </button>
        </div>
        <p class="mt-2 text-xs sm:text-sm font-bold text-white leading-tight line-clamp-2">${escapeHTML(name)}</p>
        <p class="text-[11px] text-neutral-400 leading-tight line-clamp-2 mt-0.5">${escapeHTML(isDirector ? L('ผู้กำกับ', 'Director') : (role || L('นักแสดง', 'Actor')))}</p>
        ${on ? `<p class="text-[10px] text-[#ff6b6b] font-semibold mt-0.5">♥ ${L('กดใจแล้ว', 'Following')}</p>` : ''}
      </div>`;
  };
  return `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 mt-12">
      <div class="flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-3 mb-5">
        <h2 class="text-lg sm:text-2xl font-black text-white">${L('ผู้กำกับและนักแสดง', 'Director & cast')} <span class="text-xs font-normal text-[#D4AF37] ml-1">CAST & CREW</span></h2>
        <span class="text-[11px] text-neutral-400 flex items-center gap-1"><i data-lucide="heart" class="w-3 h-3 text-[#E50914]"></i>${L('กดใจเพื่อรับแจ้งเตือนเมื่อมีผลงานในโรง', 'Follow to get alerts about their movies')} · TMDB</span>
      </div>
      <div class="flex gap-3 sm:gap-4 overflow-x-auto pb-3 pt-1">
        ${c.directors.map(d => card(d, '', personByName(d) && personByName(d).photo, true)).join('')}
        ${c.cast.map(([n, r, f]) => card(n, r, f, false)).join('')}
      </div>
    </section>`;
};

// ---------------- Following page ----------------
function renderFollowingPage() {
  const u = currentUser();
  if (!u) return loginRequiredHTML(L('นักแสดง/ผู้กำกับที่กดใจ', 'People you follow'), L('เข้าสู่ระบบเพื่อดูรายชื่อที่คุณกดใจและการแจ้งเตือน', 'Sign in to see who you follow and your alerts'));
  const list = followedPeople(u).map(f => ({ f, p: personByName(f.name) })).filter(x => x.p);
  return `
    <div class="pb-20 max-w-5xl mx-auto px-4 sm:px-6 pt-6 animate-view">
      <h1 class="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5"><i data-lucide="heart" class="w-7 h-7 text-[#E50914] fill-[#E50914]"></i>${L('นักแสดง/ผู้กำกับที่กดใจ', 'People you follow')}</h1>
      <p class="text-xs sm:text-sm text-neutral-400 mb-6">${L('ระบบจะแจ้งเตือนเฉพาะคนในรายการนี้ เมื่อมีผลงานกำลังฉาย เปิดพรีเซล หรือเข้าฉายวันนี้', 'You only get alerts for people on this list — when their movie is showing, opens for presale, or releases today')}</p>
      ${!list.length ? `
        <div class="bg-[#121212] border border-white/10 rounded-3xl p-10 text-center">
          <div class="text-5xl">💔</div>
          <p class="mt-3 text-white font-bold">${L('ยังไม่ได้กดใจใครเลย', "You aren't following anyone yet")}</p>
          <p class="text-sm text-neutral-400 mt-1">${L('เปิดหน้าภาพยนตร์ แล้วกด ♥ ที่รูปนักแสดงหรือผู้กำกับที่คุณชอบ', 'Open any movie and tap ♥ on actors or directors you like')}</p>
          <button onclick="navigateTo('home')" class="mt-5 px-6 py-3 rounded-xl bg-gold-gradient text-black font-extrabold text-sm">${L('เลือกดูภาพยนตร์', 'Browse movies')}</button>
        </div>` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${list.map(({ f, p }) => `
            <div class="bg-[#121212] border border-white/10 rounded-2xl p-4">
              <div class="flex items-center gap-3">
                ${p.photo ? `<img src="${TMDB_PROFILE(p.photo)}" alt="" class="w-14 h-14 rounded-full object-cover border-2 border-[#E50914]" />` : `<span class="w-14 h-14 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] flex items-center justify-center border-2 border-[#E50914]"><i data-lucide="clapperboard" class="w-6 h-6"></i></span>`}
                <div class="flex-1 min-w-0">
                  <p class="font-bold text-white truncate">${escapeHTML(p.name)}</p>
                  <p class="text-xs text-neutral-400">${roleLabel(p)} · ${L('กดใจเมื่อ', 'since')} ${escapeHTML(new Date(f.at).toLocaleDateString(locale()))}</p>
                </div>
                <button onclick="togglePersonFollow(${escapeHTML(JSON.stringify(p.name))})" class="px-3 py-1.5 rounded-full bg-[#E50914]/15 text-[#ff6b6b] text-xs font-bold hover:bg-[#E50914]/30">♥ ${L('เลิกกดใจ', 'Unfollow')}</button>
              </div>
              <div class="mt-3 space-y-2">
                ${p.credits.map(c => {
                  const m = MOVIES_DATA.find(x => x.id === c.movieId);
                  if (!m) return '';
                  const ev = eventFor(m);
                  const status = { showing: [L('กำลังฉาย', 'Now showing'), 'text-emerald-400'], release: [L('เข้าฉายวันนี้', 'Out today'), 'text-emerald-400'], presale: [L('เปิดพรีเซลแล้ว', 'Presale open'), 'text-[#D4AF37]'], soon: [L(`เข้าฉาย ${m.releaseISO}`, `Opens ${m.releaseISO}`), 'text-neutral-400'] }[ev];
                  return `
                    <button onclick="bookMovieById('${m.id}')" class="w-full flex items-center gap-3 p-2 rounded-xl bg-white/[0.03] hover:bg-white/5 text-left">
                      <img src="${m.poster}" alt="" class="w-9 h-12 rounded object-cover" />
                      <span class="flex-1 min-w-0">
                        <span class="block text-sm font-semibold text-white truncate">${escapeHTML(m.title)}</span>
                        <span class="block text-[11px] text-neutral-400 truncate">${c.role === 'director' ? L('ผู้กำกับ', 'Director') : escapeHTML(c.character || L('นักแสดง', 'Actor'))}</span>
                      </span>
                      <span class="text-[11px] font-semibold ${status[1]} whitespace-nowrap">${status[0]}</span>
                    </button>`;
                }).join('')}
              </div>
            </div>`).join('')}
        </div>`}
      <p class="mt-6 text-[11px] text-neutral-500">${L('การแจ้งเตือนแสดงในกระดิ่งบนแถบด้านบน และแจ้งผ่านเบราว์เซอร์ได้หากคุณอนุญาต', 'Alerts appear in the bell at the top, and as browser notifications if you allow them')}${'Notification' in window ? ` · ${L('สถานะแจ้งเตือนเบราว์เซอร์', 'Browser notifications')}: <b>${Notification.permission === 'granted' ? L('อนุญาตแล้ว', 'allowed') : Notification.permission === 'denied' ? L('ถูกปิด', 'blocked') : L('ยังไม่ได้อนุญาต', 'not yet allowed')}</b>` : ''}</p>
    </div>`;
}

// ---------------- Hooks ----------------
Object.assign(window.EXTRA_PAGES, { following: renderFollowingPage });
if (!VALID_PAGES.includes('following')) VALID_PAGES.push('following');

const _renderApp3 = renderApp;
renderApp = function () {
  _renderApp3();
  updateNotifBell();
  if (notifPanelOpen) renderNotifPanel();
};

const _updateAuthSlot2 = updateAuthSlot;
updateAuthSlot = function () {
  _updateAuthSlot2();
  const menu = document.getElementById('user-menu');
  const anchor = menu && menu.querySelector('button[onclick="logout()"]');
  if (anchor) {
    anchor.insertAdjacentHTML('beforebegin', `<button onclick="closeUserMenu(); navigateTo('following')" class="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-200 hover:bg-white/5"><i data-lucide="heart" class="w-4 h-4 text-[#E50914]"></i>${L(`นักแสดง/ผู้กำกับที่กดใจ (${followedPeople().length})`, `People you follow (${followedPeople().length})`)}</button>`);
    lucide.createIcons();
  }
};

window.addEventListener('storage', e => {
  if (e.key === NOTIF_KEY || e.key === USERS_KEY) { updateNotifBell(); if (notifPanelOpen) renderNotifPanel(); }
});

// ตรวจเหตุการณ์ใหม่แบบเรียลไทม์
setInterval(() => { checkFollowedEvents(); if (notifPanelOpen) renderNotifPanel(); }, 30000);
injectNotifBell();
window.addEventListener('DOMContentLoaded', () => { checkFollowedEvents(); updateNotifBell(); });
