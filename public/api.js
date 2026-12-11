// =============================================================================
// api.js — เชื่อมหน้าเว็บเข้ากับ Back-end (server/index.js)
// - ถ้าเปิดผ่านเซิร์ฟเวอร์ (npm start) → ใช้ข้อมูลจริงจากฐานข้อมูล: บัญชี ที่นั่ง ตั๋ว QR สต็อก รีวิว
// - ถ้าเปิดไฟล์ตรง ๆ หรือไม่มีเซิร์ฟเวอร์ → ทำงานแบบเดิมด้วย localStorage อัตโนมัติ
// =============================================================================
(function () {
  'use strict';
  if (!/^https?:$/.test(location.protocol)) return;

  const API = { online: false, staff: false };
  window.MC_API = API;

  // รหัสแท็บ — ใช้ระบุ "ผู้พักที่นั่ง" (พักได้ก่อนล็อกอิน)
  let clientId = '';
  try { clientId = sessionStorage.getItem('mc_client_id') || ''; } catch (e) { /* ignore */ }
  if (!clientId) {
    clientId = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now());
    try { sessionStorage.setItem('mc_client_id', clientId); } catch (e) { /* ignore */ }
  }

  async function api(path, opts = {}) {
    const res = await fetch('/api' + path, {
      method: opts.method || (opts.body ? 'POST' : 'GET'),
      credentials: 'same-origin',
      headers: { 'X-Client-Id': clientId, ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    let data = {};
    try { data = await res.json(); } catch (e) { /* ignore */ }
    if (!res.ok) {
      const err = new Error(data.error || `HTTP ${res.status}`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }
  API.request = api;

  const safeRender = () => { if (!(typeof isTyping === 'function' && isTyping())) renderApp(); };

  // ---------------------------------------------------------------------------
  // บัญชีผู้ใช้ — เซิร์ฟเวอร์เป็นผู้ตัดสิน, คัดลอกข้อมูลไว้ใน localStorage ให้ฟีเจอร์เดิมใช้ต่อได้
  // ---------------------------------------------------------------------------
  function mirrorUser(u) {
    const users = getUsers();
    users[u.email] = { ...(users[u.email] || {}), email: u.email, name: u.name, createdAt: u.createdAt, server: true };
    delete users[u.email].hash;
    delete users[u.email].salt;
    LS.set(USERS_KEY, users);
  }

  const _submitAuth = submitAuth;
  submitAuth = async function () {
    if (!API.online) return _submitAuth();
    const isReg = authMode === 'register';
    const email = (document.getElementById('auth-email').value || '').trim().toLowerCase();
    const password = document.getElementById('auth-password').value || '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return authError('รูปแบบอีเมลไม่ถูกต้อง');
    const btn = document.getElementById('auth-submit');
    const label = btn.textContent;
    let body = { email, password };
    if (isReg) {
      const name = (document.getElementById('auth-name').value || '').trim();
      const password2 = document.getElementById('auth-password2').value || '';
      if (name.length < 2) return authError('กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร');
      if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return authError('รหัสผ่านต้องยาวอย่างน้อย 8 ตัว และมีทั้งตัวอักษรและตัวเลข');
      if (password !== password2) return authError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      body.name = name;
    }
    btn.disabled = true;
    btn.textContent = isReg ? 'กำลังสร้างบัญชี...' : 'กำลังตรวจสอบ...';
    try {
      const r = await api(isReg ? '/auth/register' : '/auth/login', { body });
      API.staff = !!r.staff;
      mirrorUser(r.user);
      finishLogin(r.user.email, isReg ? `สมัครสมาชิกสำเร็จ ยินดีต้อนรับคุณ${r.user.name}` : `ยินดีต้อนรับกลับ คุณ${r.user.name}`);
      refreshTickets();
    } catch (e) {
      btn.disabled = false;
      btn.textContent = label;
      authError(e.message);
    }
  };

  const _logout = logout;
  logout = function () {
    _logout();
    if (API.online) api('/auth/logout', { method: 'POST' }).catch(() => {});
  };

  async function syncSession() {
    const r = await api('/auth/me');
    API.staff = !!r.staff;
    if (r.user) {
      mirrorUser(r.user);
      const s = LS.get(AUTH_KEY, null);
      if (!s || s.email !== r.user.email) LS.set(AUTH_KEY, { email: r.user.email, at: new Date().toISOString() });
    } else if (LS.get(AUTH_KEY, null)) {
      localStorage.removeItem(AUTH_KEY); // cookie หมดอายุ → ออกจากระบบ
    }
  }

  // ---------------------------------------------------------------------------
  // ตั๋ว
  // ---------------------------------------------------------------------------
  async function refreshTickets() {
    if (!currentUser()) return;
    try {
      const r = await api('/tickets/mine');
      const serverIds = new Set(r.tickets.map(t => t.bookingId));
      // เก็บตั๋วเก่าที่จองไว้ก่อนมีเซิร์ฟเวอร์ (เฉพาะในเครื่อง) ไว้ด้วย
      const legacy = state.myTickets.filter(t => !t.server && !serverIds.has(t.bookingId));
      state.myTickets = [...r.tickets, ...legacy];
      persistTickets();
      document.querySelectorAll('[data-secure-qr]').forEach(el => { el.dataset.mode = ''; el.dataset.win = ''; });
      if (['my_tickets', 'profile', 'movie_detail'].includes(state.currentPage)) safeRender();
    } catch (e) {
      if (e.status === 401) { await syncSession().catch(() => {}); safeRender(); }
    }
  }
  API.refreshTickets = refreshTickets;

  // QR: ขอจากเซิร์ฟเวอร์ (ลายเซ็นทำด้วยความลับที่อยู่บนเซิร์ฟเวอร์เท่านั้น)
  const _makeTicketToken = makeTicketToken;
  const qrCache = {};
  makeTicketToken = async function (ticket, win) {
    if (!API.online || !ticket.server) return _makeTicketToken(ticket, win);
    const id = ticket.bookingId;
    const c = qrCache[id];
    if (c && (c.window === win || Date.now() - c.fetchedAt < 5000)) return c.token;
    try {
      const r = await api(`/tickets/${encodeURIComponent(id)}/qr`);
      qrCache[id] = { ...r, fetchedAt: Date.now() };
      return r.token;
    } catch (e) {
      if (e.status === 410) { ticket.usedAt = ticket.usedAt || new Date().toISOString(); refreshTickets(); }
      if (c) return c.token;
      throw e;
    }
  };

  // สแกนตั๋ว: ตรวจที่เซิร์ฟเวอร์ (ใช้ได้ครั้งเดียวจริง ทุกเครื่องเห็นตรงกัน)
  const _verifyTicketToken = verifyTicketToken;
  verifyTicketToken = async function (raw) {
    if (!API.online) return _verifyTicketToken(raw);
    if (!currentUser()) return { ok: false, reason: 'auth', msg: 'กรุณาเข้าสู่ระบบด้วยบัญชีพนักงานก่อนสแกนตั๋ว' };
    try {
      const res = await api('/scan', { body: { token: String(raw || '').trim() } });
      if (res.ticket) {
        const i = state.myTickets.findIndex(t => t.bookingId === res.ticket.bookingId);
        if (i > -1) { state.myTickets[i] = res.ticket; persistTickets(); }
      }
      if (res.ok && res.ticket && typeof logActivity === 'function') {
        logActivity(res.ticket.ownerEmail, 'booking', `สแกนตั๋ว ${res.ticket.bookingId} เข้าชม ${res.ticket.movie.title}`, `Ticket ${res.ticket.bookingId} scanned for ${res.ticket.movie.title}`);
      }
      return res;
    } catch (e) {
      return { ok: false, reason: 'error', msg: e.message };
    }
  };

  // ---------------------------------------------------------------------------
  // ที่นั่งแบบเรียลไทม์ — ข้อมูลจริงจากเซิร์ฟเวอร์ + พักที่นั่งไม่ให้คนอื่นแย่ง
  // ---------------------------------------------------------------------------
  const seatCache = new Map();   // seed -> { taken, held, at }
  const pendingSeeds = new Set();
  const inflight = new Set();
  let seatTimer = null;

  function queueSeatFetch(seed) {
    if (inflight.has(seed)) return;
    pendingSeeds.add(seed);
    if (!seatTimer) seatTimer = setTimeout(flushSeatFetch, 60);
  }
  async function flushSeatFetch() {
    seatTimer = null;
    const seeds = [...pendingSeeds];
    pendingSeeds.clear();
    if (!seeds.length) return;
    seeds.forEach(s => inflight.add(s));
    try {
      const r = await api('/seats/query', { body: { seeds } });
      let changed = false;
      for (const seed of seeds) {
        const n = r.seats[seed] || { taken: [], held: [] };
        const prev = seatCache.get(seed);
        const sig = [...n.taken].sort().join() + '|' + [...n.held].sort().join();
        if (!prev || prev.sig !== sig) changed = true;
        seatCache.set(seed, { taken: n.taken, held: n.held, sig, at: Date.now() });
      }
      if (changed) {
        if (state.currentPage === 'seats' && seeds.includes(currentSeatSeed())) reconcileSelectedSeats();
        if (['seats', 'movie_detail', 'cinemas', 'showtimes', 'home'].includes(state.currentPage)) safeRender();
      }
    } catch (e) {
      seeds.forEach(s => { const c = seatCache.get(s); if (c) c.at = Date.now(); });
    } finally {
      seeds.forEach(s => inflight.delete(s));
    }
  }

  const _getAllBooked = getAllBooked;
  getAllBooked = function (seed) {
    if (!API.online) return _getAllBooked(seed);
    const set = generateBookedSeats(seed);
    const c = seatCache.get(seed);
    if (c) { c.taken.forEach(id => set.add(id)); c.held.forEach(id => set.add(id)); }
    if (!c || Date.now() - c.at > 20000) queueSeatFetch(seed);
    return set;
  };

  const _addLiveTaken = addLiveTaken;
  addLiveTaken = function (seed, ids) { if (!API.online) return _addLiveTaken(seed, ids); };

  // ส่งรายการที่นั่งที่เลือกไปพักไว้บนเซิร์ฟเวอร์
  async function postHold(seed, seatIds) {
    try {
      const r = await api('/holds', { body: { seed, seats: seatIds } });
      return { ok: true, ...r };
    } catch (e) {
      if (e.status === 409) {
        const lost = e.data.conflicts || [];
        if (seed === currentSeatSeed()) state.selectedSeats = state.selectedSeats.filter(s => !lost.includes(s.id));
        const c = seatCache.get(seed);
        if (c) c.at = 0;
        queueSeatFetch(seed);
        showToast(`ที่นั่ง ${lost.join(', ')} เพิ่งถูกจองไปแล้ว กรุณาเลือกที่นั่งใหม่`);
        safeRender();
        return { ok: false, conflicts: lost };
      }
      return { ok: false, error: e.message };
    }
  }

  let holdTimer = null;
  let heldSeed = null;
  function scheduleHold() {
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      const seed = currentSeatSeed();
      if (!seed) return;
      if (heldSeed && heldSeed !== seed) postHold(heldSeed, []);
      heldSeed = state.selectedSeats.length ? seed : null;
      postHold(seed, state.selectedSeats.map(s => s.id));
    }, 250);
  }

  const _toggleSeat = toggleSeat;
  toggleSeat = function (seatId, type, price) {
    _toggleSeat(seatId, type, price);
    if (API.online) scheduleHold();
  };
  const _clearSelectedSeats = clearSelectedSeats;
  clearSelectedSeats = function () {
    _clearSelectedSeats();
    if (API.online) scheduleHold();
  };

  const BOOKING_PAGES = ['seats', 'concessions', 'checkout'];
  const _navigateTo = navigateTo;
  navigateTo = function (page) {
    if (!API.online) return _navigateTo(page);
    // ยืนยันที่นั่ง → ตรวจกับเซิร์ฟเวอร์ก่อนไปหน้าถัดไป และเริ่มนับเวลาพัก 10 นาทีพร้อมกัน
    if (state.currentPage === 'seats' && (page === 'concessions' || page === 'checkout') && state.selectedSeats.length) {
      const seed = currentSeatSeed();
      clearTimeout(holdTimer);
      postHold(seed, state.selectedSeats.map(s => s.id)).then(r => {
        if (!r.ok) return;
        heldSeed = seed;
        if (r.expiresAt) state.holdExpiresAt = r.expiresAt;
        _navigateTo(page);
      });
      return;
    }
    // ออกจากขั้นตอนการจอง → ปล่อยที่นั่งคืนทันที
    if (BOOKING_PAGES.includes(state.currentPage) && !BOOKING_PAGES.includes(page) && page !== 'ticket_success' && heldSeed) {
      postHold(heldSeed, []);
      heldSeed = null;
    }
    return _navigateTo(page);
  };

  // ---------------------------------------------------------------------------
  // ชำระเงิน — เซิร์ฟเวอร์ตรวจที่นั่ง สต็อก และราคา แล้วออกตั๋ว
  // ---------------------------------------------------------------------------
  const _handleConfirmPayment = handleConfirmPayment;
  handleConfirmPayment = async function () {
    if (!API.online) return _handleConfirmPayment();
    if (window.beforePayment && !beforePayment()) return;
    const btn = document.getElementById('pay-now-btn');
    const btnHTML = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.innerHTML = '<span>กำลังยืนยันการชำระเงิน...</span>'; }

    const methodLabel =
      state.paymentMethod === 'promptpay' ? 'Thai QR PromptPay' :
      state.paymentMethod === 'card' ? 'Credit / Debit Card' : 'TrueMoney Wallet';
    const ticket = {
      bookingId: 'PENDING',
      movie: state.selectedMovie,
      branch: state.selectedBranch,
      date: state.selectedDate,
      showtime: state.selectedShowtime,
      seats: [...state.selectedSeats],
      concessions: [],
      totalPaid: getGrandTotal(),
      paymentMethod: methodLabel,
      bookedAt: new Date().toLocaleString('th-TH'),
      showAt: `${state.selectedDate.iso}T${state.selectedShowtime.time}:00`,
    };
    if (window.decorateTicket) decorateTicket(ticket);
    const me = currentUser();
    const giftEmail = ticket.ownerEmail && me && ticket.ownerEmail !== me.email ? ticket.ownerEmail : '';

    const seed = currentSeatSeed();
    try {
      const r = await api('/bookings', {
        body: {
          movieId: state.selectedMovie.id,
          branchId: state.selectedBranch.id,
          dateId: state.selectedDate.id,
          dateIso: state.selectedDate.iso,
          time: state.selectedShowtime.time,
          system: state.selectedShowtime.system,
          seats: state.selectedSeats.map(s => s.id),
          cart: state.cartConcessions,
          totalPaid: ticket.totalPaid,
          giftEmail,
          ticket,
        },
      });
      Object.assign(ticket, r.ticket);
    } catch (e) {
      if (btn) { btn.disabled = false; btn.innerHTML = btnHTML; }
      const code = e.data && e.data.code;
      showToast(e.message);
      if (e.status === 401) { await syncSession().catch(() => {}); openAuth('login', 'กรุณาเข้าสู่ระบบก่อนชำระเงิน', 'checkout'); return; }
      if (code === 'SEAT_TAKEN') {
        const lost = e.data.conflicts || [];
        state.selectedSeats = state.selectedSeats.filter(s => !lost.includes(s.id));
        state.holdExpiresAt = null;
        if (seed) { const c = seatCache.get(seed); if (c) c.at = 0; queueSeatFetch(seed); }
        navigateTo('seats');
      } else if (code === 'OUT_OF_STOCK') {
        await refreshStock();
        if (typeof clampCartToStock === 'function') clampCartToStock();
        navigateTo('concessions');
      }
      return;
    }

    heldSeed = null;
    state.myTickets.unshift(ticket);
    state.latestTicket = ticket;
    if (window.afterPayment) afterPayment(ticket);
    persistTickets();
    if (seed) { const c = seatCache.get(seed); if (c) c.at = 0; }

    state.selectedSeats = [];
    state.cartConcessions = {};
    state.promoCode = '';
    state.discountAmount = 0;
    state.holdExpiresAt = null;
    navigateTo('ticket_success');
  };

  // ---------------------------------------------------------------------------
  // สต็อกอาหาร — เก็บบนเซิร์ฟเวอร์ (ทุกเครื่องเห็นตรงกัน)
  // ---------------------------------------------------------------------------
  async function refreshStock() {
    try {
      const r = await api('/stock');
      LS.set(STOCK_KEY, { day: dayKeyOf(), branches: r.branches });
    } catch (e) { /* ใช้ค่าเดิม */ }
  }
  const _deductStock = deductStock;
  deductStock = function (cart, branchId) { if (!API.online) return _deductStock(cart, branchId); }; // เซิร์ฟเวอร์ตัดสต็อกให้แล้ว

  const _adjustStock = adjustStock;
  adjustStock = async function (branchId, itemId, delta) {
    if (!API.online) return _adjustStock(branchId, itemId, delta);
    if (!currentUser()) { openAuth('login', 'เข้าสู่ระบบด้วยบัญชีพนักงานเพื่อปรับสต็อก'); return; }
    try {
      await api('/stock/adjust', { body: { branchId, itemId, delta } });
      await refreshStock();
      showToast('อัปเดตสต็อกแล้ว');
      renderApp();
    } catch (e) { showToast(e.message); }
  };

  // ---------------------------------------------------------------------------
  // รีวิว — เก็บบนเซิร์ฟเวอร์ ทุกคนเห็นรีวิวเดียวกัน
  // ---------------------------------------------------------------------------
  async function refreshReviews() {
    try {
      const r = await api('/reviews');
      LS.set(REVIEW_KEY, r.reviews);
    } catch (e) { /* ใช้ค่าเดิม */ }
  }

  const _submitReview = submitReview;
  submitReview = function () {
    const u = currentUser();
    const m = state.selectedMovie;
    const d = u && m ? reviewDraft(m.id) : null;
    const snap = d ? { feeling: d.feeling, stars: d.stars, text: (d.text || '').trim() } : null;
    _submitReview();
    if (!API.online || !u || !snap || !snap.feeling || !snap.stars || snap.text.length < 5) return;
    api(`/reviews/${encodeURIComponent(m.id)}`, { method: 'PUT', body: snap })
      .then(refreshReviews).then(safeRender)
      .catch(e => showToast(e.message));
  };

  const _deleteMyReview = deleteMyReview;
  deleteMyReview = function () {
    const u = currentUser();
    const m = state.selectedMovie;
    _deleteMyReview();
    if (!API.online || !u || movieReviews(m.id).some(r => r.email === u.email)) return; // ผู้ใช้กดยกเลิก
    api(`/reviews/${encodeURIComponent(m.id)}`, { method: 'DELETE' }).then(refreshReviews).then(safeRender).catch(e => showToast(e.message));
  };

  const _toggleReviewLike = toggleReviewLike;
  toggleReviewLike = function (reviewId) {
    const u = currentUser();
    const m = state.selectedMovie;
    const r = u && movieReviews(m.id).find(x => x.id === reviewId);
    _toggleReviewLike(reviewId);
    if (!API.online || !r || r.email === u.email) return;
    api(`/reviews/${encodeURIComponent(m.id)}/${encodeURIComponent(reviewId)}/like`, { method: 'POST' })
      .then(refreshReviews).then(safeRender).catch(e => showToast(e.message));
  };

  // ---------------------------------------------------------------------------
  // Real-time: รับเหตุการณ์จากเซิร์ฟเวอร์ (SSE)
  // ---------------------------------------------------------------------------
  function openStream() {
    const es = new EventSource('/api/stream');
    es.addEventListener('seats', ev => {
      const { seed } = JSON.parse(ev.data);
      const c = seatCache.get(seed);
      if (!c) return;
      c.at = 0;
      const before = c.sig;
      queueSeatFetch(seed);
      // แสดง "เพิ่งมีคนจอง" บนหน้าเลือกที่นั่ง เมื่อข้อมูลเปลี่ยนจริง
      setTimeout(() => {
        const n = seatCache.get(seed);
        if (n && n.sig !== before && state.currentPage === 'seats' && seed === currentSeatSeed()) {
          liveActivity = { seat: null, at: new Date() };
          safeRender();
        }
      }, 400);
    });
    es.addEventListener('stock', async () => {
      await refreshStock();
      if (state.currentPage === 'concessions' && typeof clampCartToStock === 'function') clampCartToStock();
      if (['concessions', 'checkout', 'stock'].includes(state.currentPage)) safeRender();
    });
    es.addEventListener('reviews', async () => {
      await refreshReviews();
      if (state.currentPage === 'movie_detail') safeRender();
    });
    es.addEventListener('tickets', ev => {
      const u = currentUser();
      const { emails } = JSON.parse(ev.data);
      if (u && emails.includes(u.email)) refreshTickets();
    });
    es.onopen = () => { API.streamUp = true; };
    es.onerror = () => { API.streamUp = false; };
  }

  // ---------------------------------------------------------------------------
  // เริ่มต้น
  // ---------------------------------------------------------------------------
  (async function boot() {
    try {
      const h = await fetch('/api/health', { cache: 'no-store' });
      if (!h.ok) return;
      const j = await h.json();
      if (!j.ok) return;
    } catch (e) {
      return; // ไม่มีเซิร์ฟเวอร์ → ใช้โหมด localStorage เดิม
    }
    API.online = true;
    window.MC_BACKEND = true;
    seatCache.clear();
    await Promise.all([syncSession().catch(() => {}), refreshStock(), refreshReviews()]);
    await refreshTickets();
    openStream();
    console.info('[Major Cinema] เชื่อมต่อ Back-end แล้ว — ข้อมูลเก็บในฐานข้อมูล SQLite');
    renderApp();
  })();
})();
