/* ====== DEMO APP CHỦ HỤI — dữ liệu lưu trên trình duyệt (localStorage) ====== */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => (n < 0 ? '-' : '') + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
const sMoney = n => (n > 0 ? '+' : '') + money(n);
const parseMoney = s => parseInt(String(s).replace(/[^\d-]/g, '') || '0', 10);
const pad = n => String(n).padStart(2, '0');
const fdate = d => { d = new Date(d); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
const ftime = d => { d = new Date(d); return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
const uid = p => p + Math.random().toString(36).slice(2, 8);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const LOAI = { gop: 'Hụi góp', dau: 'Hụi đấu', codinh: 'Hụi xếp kỳ cố định', botham: 'Hụi thăm cố định', hotky1: 'Hụi hốt kỳ 1', tuychinh: 'Loại hụi tùy chỉnh' };
const CHUKY = { ngay: 'Hụi ngày', tuan: 'Hụi tuần', thang: 'Hụi tháng' };
const CHUKY_OPTS = [['ngay2', 'Ngày/2 lần'], ['ngay3', 'Ngày/3 lần'], ['ngay4', 'Ngày/4 lần'], ['ngay', 'Ngày'], ['tuan', 'Tuần'], ['thang', 'Tháng'], ['tuan2', 'Tuần/2 lần'], ['tuan3', 'Tuần/3 lần'], ['thang2', 'Cố định tháng/2 lần'], ['thang3', 'Cố định tháng/3 lần'], ['2ngay', '2 ngày'], ['3ngay', '3 ngày'], ['4ngay', '4 ngày'], ['5ngay', '5 ngày']];
const perLan = c => ({ ngay2: 2, ngay3: 3, ngay4: 4 }[c] || 1);
const LOAI_INFO = {
  dau: ['⚖️', 'Hụi đấu', 'Thành viên đấu giá để hốt hụi'],
  gop: ['👛', 'Hụi góp', 'Góp tiền theo kỳ'],
  codinh: ['📅', 'Hụi xếp kỳ cố định', 'Lịch hốt được xếp cố định'],
  botham: ['🎟️', 'Hụi thăm cố định', 'Hốt theo thứ tự thăm cố định'],
  hotky1: ['👑', 'Hụi hốt kỳ 1', 'Chỉ định hốt ở kỳ đầu tiên'],
  tuychinh: ['⚙️', 'Hụi tùy chỉnh', 'Tự đặt tên loại và cách tính']
};
const gopLabel = d => d.loai === 'dau' ? 'Tiền hụi' : 'Tiền góp/kỳ';
const TIE = { truoc: 'Bằng thăm: người ghi thăm trước thắng', boc: 'Bằng thăm: bốc thăm ngẫu nhiên' };
const KIEUDAU = { live: 'Đấu trực tiếp (trả giá lên dần)', kin: 'Bỏ thăm kín (ghi thăm, khui cùng lúc)' };
const BUOI = { sang: '☀️ Sáng', chieu: '🌤️ Chiều', toi: '🌙 Tối' };

/* ---------------- STORE ---------------- */
let S;
function save() { localStorage.setItem('hui_demo_v1', JSON.stringify(S)); }
function load() {
  try { S = JSON.parse(localStorage.getItem('hui_demo_v1')); } catch (e) { S = null; }
  if (!S || !S.v) { S = seed(); save(); }
}
function log(action, detail) { S.logs.unshift({ t: Date.now(), who: S.owner.name, action, detail }); }

function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function kyDate(day, k) {
  const st = new Date(day.batDau);
  const c = day.chuKy, i = k - 1;
  if (/^ngay[234]$/.test(c)) return addDays(st, Math.floor(i / perLan(c)));
  const m = c.match(/^(\d)ngay$/); if (m) return addDays(st, i * +m[1]);
  if (c === 'tuan') return addDays(st, i * 7);
  if (/^tuan[23]$/.test(c)) { const n = +c[4]; return addDays(st, Math.floor(i / n) * 7 + Math.round((i % n) * 7 / n)); }
  if (/^thang/.test(c)) { const n = +(c[5] || 1); const x = new Date(st); x.setMonth(x.getMonth() + Math.floor(i / n)); return addDays(x, Math.round((i % n) * 30 / n)); }
  return addDays(st, i);
}

function seed() {
  const names = [['Ngọc Anh', '0974.xxx.299'], ['Mai Thảo', '0903.xxx.568'], ['Kim Ngân', '0987.xxx.439'], ['Thùy Linh', '0932.xxx.771'], ['Thanh Trúc', '0909.xxx.120'], ['Bảo Vy', '0976.xxx.654'], ['Hồng Nhung', '0914.xxx.330'], ['Diễm My', '0988.xxx.901'], ['Thu Hà', '0935.xxx.678'], ['Yến Nhi', '0972.xxx.456'], ['Ruby', '0933.xxx.188'], ['Hương', '0368.xxx.555']];
  const s = { v: 1, owner: { name: 'Chủ hụi Demo', shop: 'HỤI MINI DEMO', phone: '09xx xxx xxx', address: 'Cần Thơ' },
    banks: [{ id: 'b1', bank: 'MB', no: '1234 5678 9999', holder: 'NGUYEN VAN A', def: true }],
    members: [], days: [], chans: [], kys: [], pays: [], logs: [], plan: 'PRO' };
  names.forEach(([n, p]) => s.members.push({ id: uid('m'), name: n, phone: p, joined: '2026-12-01' }));
  const mk = (o) => { const d = Object.assign({ id: uid('d'), kieuThao: 'khihot', kieuDau: 'live', tie: 'truoc', thoiGianDau: 60, gioKhui: ['08:00'], hoaHong: 0, phiThamGia: 0, buoc: 10000, giaSan: 0, tienDan: 0, trangThai: 'chay', quyDinh: 'Đóng hụi đúng hạn, trước 20h mỗi ngày.\nĐấu 1 phút, không ngưng giữa chừng để canh giờ.', bankId: 'b1' }, o); s.days.push(d); return d; };
  const d1 = mk({ ten: 'Dây N100', ma: 'N100', loai: 'dau', chuKy: 'ngay', soChan: 15, soKy: 15, gop: 100000, hoaHong: 10000, giaSan: 0, buoc: 10000, buoi: ['sang'], batDau: '2026-12-01' });
  const d2 = mk({ ten: 'Dây N200', ma: 'N200', loai: 'gop', chuKy: 'ngay', soChan: 10, soKy: 10, gop: 200000, hoaHong: 20000, buoi: ['chieu'], batDau: '2026-12-05' });
  const d3 = mk({ ten: 'Dây tuần N1tr', ma: 'T1TR', loai: 'dau', chuKy: 'tuan', soChan: 10, soKy: 10, gop: 1000000, hoaHong: 50000, giaSan: 50000, buoc: 20000, buoi: ['toi'], batDau: '2026-11-15' });
  const d4 = mk({ ten: 'Dây tháng 2tr', ma: 'T2TR', loai: 'codinh', chuKy: 'thang', soChan: 8, soKy: 8, gop: 2000000, hoaHong: 100000, buoi: ['toi'], batDau: '2026-10-01', trangThai: 'tamdung' });
  const M = s.members;
  const assign = (d, list) => list.forEach((mi, i) => s.chans.push({ id: uid('c'), dayId: d.id, memberId: M[mi].id, stt: i + 1 }));
  assign(d1, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 0, 2]);
  assign(d2, [0, 1, 3, 4, 6, 7, 8, 9, 10, 11]);
  assign(d3, [1, 2, 3, 5, 6, 7, 9, 10, 11, 0]);
  assign(d4, [0, 2, 4, 6, 8, 10, 11, 1]);
  const ch = d => s.chans.filter(c => c.dayId === d.id);
  // kỳ đã hốt
  const hot = (d, k, chanIdx, tham, cach) => { const c = ch(d)[chanIdx]; s.kys.push({ id: uid('k'), dayId: d.id, k, chanId: c.id, tham, cach, date: kyDate(d, k).toISOString(), bids: [] }); };
  hot(d1, 1, 2, 30000, 'dau'); hot(d1, 2, 3, 40000, 'dau');
  hot(d2, 1, 0, 0, 'hotky1'); hot(d2, 2, 5, 0, 'quay');
  hot(d3, 1, 4, 120000, 'dau'); hot(d3, 2, 1, 100000, 'dau'); hot(d3, 3, 7, 90000, 'dau'); hot(d3, 4, 2, 80000, 'dau');
  hot(d4, 1, 0, 0, 'xepky'); hot(d4, 2, 1, 0, 'xepky');
  // thanh toán: đóng đủ các kỳ đã khui, trừ vài người
  s.kys.forEach(ky => {
    const d = s.days.find(x => x.id === ky.dayId);
    ch(d).forEach(c => {
      const due = dueOf(s, d, c, ky.k); if (!due) return;
      let amt = due;
      if (d === d1 && ky.k === 2 && (c.stt === 6 || c.stt === 9)) return;
      if (d === d3 && ky.k === 4 && c.stt === 2) amt = due - 300000;
      s.pays.push({ id: uid('p'), dayId: d.id, chanId: c.id, k: ky.k, amount: amt, method: 'ck', t: kyDate(d, ky.k).toISOString() });
    });
  });
  s.logs.push({ t: Date.now(), who: 'Hệ thống', action: 'Khởi tạo dữ liệu mẫu', detail: '' });
  return s;
}

/* ---------------- TÍNH TOÁN HỤI ----------------
 Quy ước (cần chủ sản phẩm xác nhận):
 - Chân "sống": chưa hốt. Chân "chết": đã hốt ở kỳ trước.
 - Hụi đấu: kỳ k có thăm T (số tiền bỏ thăm trên mỗi chân). Chân sống đóng (góp − T), chân chết đóng đủ góp.
 - Hụi góp/cố định/bỏ thăm: mọi chân đóng đủ góp.
 - Người hốt kỳ k không đóng kỳ đó; nhận = tổng tiền các chân khác đóng − hoa hồng (− tiền dằn nếu có).
 - Âm dương: chân sống → Dương = tổng đã đóng; chân chết → Âm = số tiền còn phải đóng các kỳ sau.
 - Tất cả số tiền là số nguyên (đồng), không dùng số thực. */
function daysChans(s, dayId) { return s.chans.filter(c => c.dayId === dayId).sort((a, b) => a.stt - b.stt); }
function kyOf(s, dayId, k) { return s.kys.find(x => x.dayId === dayId && x.k === k); }
function wonKy(s, chan) { const x = s.kys.find(y => y.chanId === chan.id); return x ? x.k : 0; }
function dueOf(s, day, chan, k) {
  const w = wonKy(s, chan);
  if (w === k) return 0;
  if (w && w < k) return day.gop;
  const ky = kyOf(s, day.id, k);
  return day.gop - (ky ? ky.tham : (isDau(day) || day.loai === 'gop' ? 0 : (day.thamCD || 0)));
}
const isDau = d => d.loai === 'dau' || (d.loai === 'tuychinh' && d.congThuc === 'dau');
function paidOf(s, chanId, k) { return s.pays.filter(p => p.chanId === chanId && (k == null || p.k === k)).reduce((a, p) => a + p.amount, 0); }
function receiveOf(s, day, k, chanId, thamOverride) {
  // tiền người hốt nhận ở kỳ k
  const chans = daysChans(s, day.id);
  let total = 0;
  chans.forEach(c => {
    if (c.id === chanId) return;
    const w = wonKy(s, c);
    if (w && w < k) total += day.gop;
    else total += day.gop - (thamOverride ?? (kyOf(s, day.id, k)?.tham ?? (isDau(day) || day.loai === 'gop' ? 0 : (day.thamCD || 0))));
  });
  const hh = day.kieuThao === 'ky1' ? (k === 1 ? day.hoaHong : 0) : day.hoaHong;
  return { total, hoaHong: hh, dan: day.tienDan || 0, net: total - hh - (day.tienDan || 0) };
}
function doneKy(s, day) { return s.kys.filter(x => x.dayId === day.id).length; }
function chanStats(s, day, chan) {
  const done = doneKy(s, day); const w = wonKy(s, chan);
  let due = 0; for (let k = 1; k <= done; k++) due += dueOf(s, day, chan, k);
  const paid = paidOf(s, chan.id);
  const recv = w ? receiveOf(s, day, w, chan.id).net : 0;
  const duong = w ? 0 : paid;
  const am = w ? (day.soKy - w) * day.gop - paidAfter(s, day, chan, w) : 0;
  return { due, paid, debt: due - paid, won: w, recv, duong, am: Math.max(0, am), song: !w };
}
function paidAfter(s, day, chan, w) { return s.pays.filter(p => p.chanId === chan.id && p.k > w).reduce((a, p) => a + p.amount, 0); }
function memberInDay(s, day, memberId) {
  const cs = daysChans(s, day.id).filter(c => c.memberId === memberId);
  const r = { chans: cs, song: 0, chet: 0, due: 0, paid: 0, debt: 0, recv: 0, duong: 0, am: 0 };
  cs.forEach(c => { const st = chanStats(s, day, c); st.song ? r.song++ : r.chet++; ['due', 'paid', 'debt', 'recv', 'duong', 'am'].forEach(f => r[f] += st[f]); });
  r.balance = r.duong - r.am; return r;
}
function member(id) { return S.members.find(m => m.id === id); }
function day(id) { return S.days.find(d => d.id === id); }
function memberName(chan) { return member(chan.memberId)?.name || '?'; }
const loaiName = d => d.loai === 'tuychinh' && d.tenLoai ? d.tenLoai : LOAI[d.loai];
function dayStatusTag(d) {
  if (d.trangThai === 'tamdung') return '<span class="tag o">⏸ Tạm dừng</span>';
  if (d.trangThai === 'ketthuc' || doneKy(S, d) >= d.soKy) return '<span class="tag gr">✔ Đã kết thúc</span>';
  return '<span class="tag g">Đang chạy</span>';
}

/* ---------------- UI HELPERS ---------------- */
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2300); }
function soon(name) { toast(`✨ "${name}" sẽ có ở phần tiếp theo`); }
function go(h) { location.hash = h; }
function header(title, sub, note, opts = {}) {
  return `<div class="hdr">
    <img class="girl" src="assets/hdr_girl.jpg" alt=""><img class="castle" src="assets/hdr_castle.jpg" alt="">
    ${opts.noBack ? '' : `<button class="back" onclick="history.length>1?history.back():go('#/home')" title="Quay lại">←</button>`}
    <div class="titles"><div class="pill-title">👑 ${title}</div>${sub ? `<div class="pill-sub">${sub}</div>` : ''}${note ? `<div class="pill-note">${note}</div>` : ''}</div>
  </div>`;
}
const cardH = (icon, t) => `<div class="card-h"><span class="ic">${icon}</span>${t}</div>`;
function stat(icon, bg, label, value, cls = '', vcls = '') {
  return `<div class="stat ${cls}"><div class="bub ${bg}">${icon}</div><div><div class="lb">${label}</div><div class="v ${vcls}">${value}</div></div></div>`;
}
function mini(icon, bg, label, value, vcls = '') {
  return `<div class="stat mini"><div class="bub ${bg}">${icon}</div><div class="lb">${label}</div><div class="v ${vcls}">${value}</div></div>`;
}
function modal(html) {
  const bg = document.createElement('div'); bg.className = 'modal-bg'; bg.innerHTML = `<div class="card modal">${html}</div>`;
  bg.addEventListener('click', e => { if (e.target === bg) bg.remove(); }); document.body.appendChild(bg); return bg;
}
window.askConfirm = (msg, fn) => { const m = modal(`<div style="font-weight:800;font-size:18px;margin-bottom:12px">${esc(msg)}</div><div class="bottom-bar"><button class="btn btn-white" id="cf_no">Hủy</button><button class="btn btn-pink" id="cf_yes">Đồng ý</button></div>`); $('#cf_no', m).onclick = () => m.remove(); $('#cf_yes', m).onclick = () => { m.remove(); fn(); }; };
function closeModal() { $('.modal-bg')?.remove(); }
function daySelect(cur, route) {
  return `<select class="inp" onchange="go('${route}'+this.value)">${S.days.map(d => `<option value="${d.id}" ${d.id === cur ? 'selected' : ''}>${esc(d.ten)}</option>`).join('')}</select>`;
}

/* ---------------- SCREENS ---------------- */
const R = {};

R.login = () => `
  ${header('App Chủ Hụi', '', 'Quản lý dây hụi chuyên nghiệp – Dễ dàng – Minh bạch', { noBack: true })}
  <div class="wrap"><div class="card login">
    ${cardH('🔐', 'Đăng ký / Đăng nhập')}
    <div class="field"><label>📞 Số điện thoại</label><input class="inp" id="lgPhone" value="0974 040 299"></div>
    <div class="field"><label>🔒 Mật khẩu</label><input class="inp" id="lgPass" type="password" value="123456"></div>
    <div style="text-align:center;margin-top:14px"><button class="btn btn-purple btn-lg" style="width:100%" onclick="doLogin()">Đăng Nhập</button></div>
    <div style="text-align:center;margin:12px 0;font-weight:800;color:#8a6aaa">— Hoặc —</div>
    <div class="grid g2"><button class="btn btn-white" onclick="soon('Nhận OTP qua SMS')">📱 Nhận OTP qua SMS</button><button class="btn btn-white" onclick="soon('Đăng ký tài khoản')">👤 Đăng ký tài khoản</button></div>
    <p style="text-align:center;font-weight:700;color:#8a6aaa;font-size:14px">Bản demo: bấm Đăng nhập là vào. Gói FREE dùng thử 5 ngày – PRO mua riêng.</p>
  </div></div>`;
window.doLogin = () => { localStorage.setItem('hui_login', '1'); toast('🎉 Đăng nhập thành công'); go('#/home'); };

R.home = () => {
  const running = S.days.filter(d => d.trangThai === 'chay' && doneKy(S, d) < d.soKy);
  const mems = new Set(S.chans.map(c => c.memberId)).size;
  const thu = S.pays.reduce((a, p) => a + p.amount, 0);
  const chi = S.kys.reduce((a, k) => { const d = day(k.dayId); return a + receiveOf(S, d, k.k, k.chanId).net; }, 0);
  const tiles = [['📝', 'Tạo dây hụi', '#/create'], ['📋', 'Danh sách<br>dây hụi', '#/days'], ['👭', 'Hụi viên', '#/members'], ['👛', 'Thu chi', '#/collect/' + (running[0]?.id || S.days[0].id)], ['📒', 'Công nợ', '#/debt/' + S.days[0].id],
    ['🎡', 'Vòng quay<br>Bốc thăm', '#/wheel/' + S.days[1].id], ['👑', 'Hốt hụi<br>& Trúng thăm', '#/hot/' + S.days[0].id], ['🗓️', 'Lịch đóng hụi', '!Lịch đóng hụi'], ['📣', 'Gửi thông báo', '!Gửi thông báo'], ['📊', 'Xuất Excel<br>Thống kê', '!Xuất Excel']];
  return `
  <div class="hdr home-hdr" style="height:120px">
    <div class="hdr-right" style="left:14px;right:auto"><button class="circle-btn" onclick="soon('Menu')">☰</button></div>
    <div class="titles"><div class="pill-title">👑 App Chủ Hụi</div><div class="pill-note">Quản lý dây hụi chuyên nghiệp – Dễ dàng – Minh bạch</div></div>
    <div class="hdr-right"><button class="circle-btn" onclick="soon('Thông báo')">🔔<span class="badge">1</span></button><button class="circle-btn" onclick="go('#/account')">👤</button></div>
  </div>
  <div class="wrap">
    <div class="row" style="align-items:stretch;gap:12px">
      <img src="assets/home_girl.jpg" style="width:300px;border-radius:24px;object-fit:cover;-webkit-mask-image:linear-gradient(90deg,#000 85%,transparent);mask-image:linear-gradient(90deg,#000 85%,transparent)" class="hide-sm">
      <div class="tiles" style="flex:1;align-content:center">${tiles.map(([e, t, h]) => `<button class="tile" onclick="${h[0] === '!' ? `soon('${h.slice(1)}')` : `go('${h}')`}"><span class="em">${e}</span>${t}</button>`).join('')}</div>
    </div>
    <div class="grid g4 mt">
      ${stat('👥', 'bg-pink', 'Tổng dây hụi', S.days.length, '', 'c-red')}
      ${stat('👨‍👩‍👧', 'bg-green', 'Tổng hụi viên', mems, 'st-green', 'c-green')}
      ${stat('🪙', 'bg-orange', 'Tổng đã thu', money(thu), 'st-orange', 'c-orange')}
      ${stat('💸', 'bg-red', 'Tổng đã chi', money(chi), 'st-red', 'c-red')}
    </div>
    <div class="grid mt" style="grid-template-columns:1.25fr 1fr">
      <div class="card">${cardH('👑', `Dây hụi đang hoạt động (${running.length})`)}<a style="position:absolute;right:16px;top:16px;font-weight:800;color:var(--p2);cursor:pointer" onclick="go('#/days')">Xem tất cả ›</a>
        ${running.map(d => { const n = daysChans(S, d.id).length; return `<div class="list-item" style="cursor:pointer" onclick="go('#/day/${d.id}')"><span style="font-size:22px">👥</span><span style="flex:1">${esc(d.ten)} (${d.soChan} chân)</span><span>👤 ${n}/${d.soChan}</span><span class="tag g">Đang chạy</span><span>›</span></div>`; }).join('') || '<div class="empty">Chưa có dây đang chạy</div>'}
      </div>
      <div class="card">${cardH('📊', 'Thống kê nhanh')}
        <div class="list-item"><span class="bub bg-green" style="width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff">↓</span><div>Đã thu<div class="big-money c-green">${money(thu)}</div></div></div>
        <div class="list-item"><span class="bub bg-pink" style="width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff">↑</span><div>Đã chi<div class="big-money c-red">${money(chi)}</div></div></div>
        <div class="list-item"><span class="bub bg-blue" style="width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff">≡</span><div>Còn lại<div class="big-money c-blue">${money(thu - chi)}</div></div></div>
      </div>
    </div>
    <div class="tiles mt" style="grid-template-columns:repeat(5,1fr)">
      ${[['☁️', 'Sao lưu<br>dữ liệu', "exportData()"], ['📥', 'Khôi phục<br>dữ liệu', "soon('Khôi phục dữ liệu')"], ['⚙️', 'Cài đặt<br>ứng dụng', "go('#/settings')"], ['👑', 'Bản quyền<br>(FREE / PRO)', "go('#/license')"], ['🎧', 'Hỗ trợ<br>& Hướng dẫn', "soon('Hỗ trợ & Hướng dẫn')"]].map(([e, t, f]) => `<button class="tile sm" onclick="${f}"><span class="em">${e}</span>${t}</button>`).join('')}
    </div>
  </div>`;
};

/* ---- Danh sách dây ---- */
let daysFilter = { q: '', buoi: '' };
R.days = () => {
  const all = S.days;
  const list = all.filter(d => (!daysFilter.buoi || d.buoi.includes(daysFilter.buoi)) && (!daysFilter.q || (d.ten + d.ma).toLowerCase().includes(daysFilter.q.toLowerCase())));
  const cnt = b => all.filter(d => d.buoi.includes(b)).length;
  const st = k => all.filter(d => (k === 'chay' ? d.trangThai === 'chay' && doneKy(S, d) < d.soKy : k === 'tamdung' ? d.trangThai === 'tamdung' : (d.trangThai === 'ketthuc' || doneKy(S, d) >= d.soKy))).length;
  return `${header('App Chủ Hụi', '📋 Danh Sách Dây Hụi', 'Quản lý tất cả dây hụi • Lọc nhanh • Theo dõi trạng thái')}
  <div class="wrap">
    <div class="add-day" style="text-align:right;margin:-50px 0 10px;position:relative;z-index:4"><button class="btn btn-pink" onclick="go('#/create')">＋ Tạo dây hụi</button></div>
    <div class="grid g5">
      ${stat('👥', 'bg-purple', 'Tổng dây hụi', all.length, '', 'c-red')}
      ${stat('👨‍👩‍👧', 'bg-purple', 'Tổng hụi viên', new Set(S.chans.map(c => c.memberId)).size, '', 'c-red')}
      ${stat('▶', 'bg-green', 'Đang hoạt động', st('chay'), 'st-green', 'c-green')}
      ${stat('⏸', 'bg-orange', 'Tạm dừng', st('tamdung'), 'st-orange', 'c-orange')}
      ${stat('🚩', 'bg-red', 'Đã kết thúc', st('ketthuc'), 'st-red', 'c-red')}
    </div>
    <div class="row mt" style="flex-wrap:wrap">
      <input class="inp" style="max-width:310px" placeholder="🔍 Nhập tên dây, mã dây..." value="${esc(daysFilter.q)}" oninput="daysFilter.q=this.value;render(true)">
      <div class="seg">
        <button class="${!daysFilter.buoi ? 'on' : ''}" onclick="daysFilter.buoi='';render()">Tất cả (${all.length})</button>
        <button class="${daysFilter.buoi === 'sang' ? 'on' : ''}" onclick="daysFilter.buoi='sang';render()">☀️ Sáng (${cnt('sang')})</button>
        <button class="${daysFilter.buoi === 'chieu' ? 'on' : ''}" onclick="daysFilter.buoi='chieu';render()">🌤️ Chiều (${cnt('chieu')})</button>
        <button class="${daysFilter.buoi === 'toi' ? 'on' : ''}" onclick="daysFilter.buoi='toi';render()">🌙 Tối (${cnt('toi')})</button>
      </div>
    </div>
    <div class="card mt tbl-wrap" style="padding:8px">
      <table class="t"><tr><th>STT</th><th>Tên dây hụi</th><th>Mã dây</th><th>Loại dây</th><th>Số chân</th><th>Hụi viên</th><th>Buổi</th><th>Kỳ</th><th>Trạng thái</th><th>Ngày bắt đầu</th><th>Ngày kết thúc</th><th>Thao tác</th></tr>
      ${list.map((d, i) => `<tr><td>${i + 1}</td><td class="l">👑 <a style="cursor:pointer;color:var(--p2)" onclick="go('#/day/${d.id}')">${esc(d.ten)}</a></td><td><span class="tag code">${esc(d.ma)}</span></td><td>${LOAI[d.loai] ? (d.loai === 'dau' || d.loai === 'gop' ? CHUKY[d.chuKy] || 'Hụi ngày' : LOAI[d.loai]) : ''}<div style="font-size:12px;color:#8a6aaa">${LOAI[d.loai]}</div></td><td>${d.soChan}</td><td>👥 ${daysChans(S, d.id).length}/${d.soChan}</td><td>${d.buoi.map(b => BUOI[b]).join(' ')}</td><td>${doneKy(S, d)}/${d.soKy}</td><td>${dayStatusTag(d)}</td><td>${fdate(d.batDau)}</td><td>${fdate(kyDate(d, d.soKy))}</td>
        <td><button class="icon-btn ib-p" title="Sửa" onclick="go('#/create/${d.id}')">✏️</button><button class="icon-btn ib-b" title="Chi tiết" onclick="go('#/day/${d.id}')">📋</button></td></tr>`).join('') || `<tr><td colspan="12" class="empty">Không có dây phù hợp</td></tr>`}
      </table>
      <div style="padding:8px;font-weight:700">Hiển thị ${list.length} / ${all.length} dây hụi</div>
    </div>
    <div class="tiles mt" style="grid-template-columns:repeat(6,1fr)">
      ${[['📊', 'Thống kê<br>dây hụi'], ['👥', 'Quản lý<br>hụi viên', "go('#/members')"], ['📅', 'Lịch đóng hụi<br>tất cả dây'], ['📣', 'Gửi thông báo<br>hụi viên'], ['📗', 'Xuất Excel<br>danh sách', 'exportCSV()'], ['⚙️', 'Quản lý<br>loại dây']].map(([e, t, f]) => `<button class="tile sm" onclick="${f || `soon('${t.replace('<br>', ' ')}')`}"><span class="em">${e}</span>${t}</button>`).join('')}
    </div>
  </div>`;
};

/* ---- Tạo / sửa dây ---- */
R.create = (arg) => {
  if (!arg) return `${header('App Chủ Hụi', '＋ Tạo Dây Hụi', 'Chọn loại hụi muốn tạo')}
  <div class="wrap"><div class="grid g2">${Object.entries(LOAI_INFO).map(([k, [e, t, ds]]) => `<button type="button" class="tile" onclick="go('#/create/new-${k}')" style="text-align:left;padding:16px 16px 14px;display:flex;flex-direction:column;gap:6px;align-items:flex-start"><span style="font-size:40px;line-height:1">${e}</span><b style="font-size:24px">${t}</b><span style="font-family:Nunito;font-size:15px;font-weight:700;color:#7a5a9a">${ds}</span><span class="tag g" style="font-size:15px;padding:5px 14px">Chọn để cấu hình ›</span></button>`).join('')}</div></div>`;
  const newLoai = arg.startsWith('new-') ? arg.slice(4) : null; const id = newLoai ? '' : arg;
  const d = id ? day(id) : { ten: '', ma: '', loai: newLoai || 'dau', chuKy: 'ngay', soChan: 15, soKy: 15, gop: 50000, giaSan: 10000, buoc: 5000, tienDan: 0, hoaHong: 25000, kieuThao: 'khihot', kieuDau: 'live', tie: 'truoc', thoiGianDau: 60, phiThamGia: 0, buoi: ['sang'], batDau: new Date().toISOString().slice(0, 10), gioKhui: ['08:00', '14:00', '20:00', '21:00'], ghiChu: '', quyDinh: 'Đóng hụi đúng hạn, trước 20h mỗi ngày.\nĐấu 1 phút, không ngưng giữa chừng để canh giờ.\nNgưng 1 phút để canh giờ không được tính và phạt 200.000đ.\nKhông đóng tiền hoặc ck thiếu bill trên 500.000đ không được đấu hụi.', bankId: 'b1' };
  if (!id) window.__nm = [];
  const g = d.gioKhui || ['08:00'];
  const stepper = (k, v) => `<div class="stepper"><button type="button" onclick="stepF('${k}',-1)">−</button><input class="inp" id="f_${k}" value="${v}" oninput="cfUpdate()"><button type="button" onclick="stepF('${k}',1)">＋</button></div>`;
  const mInp = (k, v, ph = '') => `<input class="inp" id="f_${k}" inputmode="numeric" value="${money(v)}" placeholder="${ph}" onfocus="this.select()" onblur="this.value=money(parseMoney(this.value));cfUpdate()" style="max-width:200px;text-align:right">`;
  const stepperZ = (k, v) => `<div class="stepper"><button type="button" onclick="$('#f_${k}').value=Math.max(0,+$('#f_${k}').value-1)">−</button><input class="inp" id="f_${k}" value="${v}"><button type="button" onclick="$('#f_${k}').value=+$('#f_${k}').value+1">＋</button></div>`;
  const sel = (k, opts, v) => `<select class="inp" id="f_${k}" onchange="cfUpdate()">${opts.map(([a, t]) => `<option value="${a}" ${v === a ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  setTimeout(cfUpdate, 0);
  return `${header('App Chủ Hụi', id ? '✏️ Sửa Dây Hụi' : '📅 Tạo Dây Hụi Mới', 'Thiết lập thông tin dây hụi, quy định và lịch khui hụi')}
  <div class="wrap">
    <div class="card row between" style="background:linear-gradient(180deg,#ffe9f5,#f6e0ff);border-color:#f5a8d6">
      <div class="row"><span style="font-size:38px">${LOAI_INFO[d.loai][0]}</span><div><div style="font-weight:700;font-size:14px">Loại hụi${id ? '' : ' đang cấu hình'}</div><div style="font-family:'Baloo 2';font-weight:800;font-size:26px;color:var(--p2);line-height:1">${LOAI_INFO[d.loai][1]}</div><div style="font-size:13.5px;font-weight:700;color:#7a5a9a">${LOAI_INFO[d.loai][2]}</div></div></div>
      ${id && doneKy(S, d) ? '<span class="tag gr">Đã khui – không đổi loại</span>' : `<button class="btn btn-white btn-sm" onclick="${id ? `pickLoaiEdit()` : `go('#/create')`}">🔄 Đổi loại</button>`}
    </div>
  <div class="grid g2 mt">
    <div class="card">${cardH('1', '📅 Thông tin cơ bản')}
      <div class="field"><label>Tên dây hụi <span class="req">*</span></label><input class="inp" id="f_ten" value="${esc(d.ten)}" placeholder="VD: NG 50K_Ngày_Phần 1"></div>
      <div class="field"><label>Mã dây <span class="req">*</span></label><input class="inp" id="f_ma" value="${esc(d.ma)}" placeholder="VD: N50"></div>
      <input type="hidden" id="f_loai" value="${d.loai}">
      <div class="field"><label>Trạng thái</label>${sel('tt', [['chay', 'Đang chạy'], ['tamdung', 'Tạm dừng'], ['ketthuc', 'Kết thúc']], d.trangThai || 'chay')}</div>
    </div>
    <div class="card">${cardH('2', '🗓️ Ngày mở & lịch khui')}
      <div class="field"><label>Kỳ hạn (khui/lần) <span class="req">*</span></label>${sel('chuKy', CHUKY_OPTS, d.chuKy)}</div>
      <div class="field"><label>Giờ khui <span class="req">*</span></label><div class="row" style="gap:6px">${[0, 1, 2, 3].map(i => `<input class="inp gio" id="f_gio${i}" type="time" value="${g[i] || ['08:00', '14:00', '20:00', '21:00'][i]}" style="max-width:120px">`).join('')}</div></div>
      <div class="field"><label>Ngày mở hụi <span class="req">*</span></label><input class="inp" id="f_batDau" type="date" value="${d.batDau}" style="max-width:200px" onchange="cfUpdate()"></div>
      <div class="field"><label>Mãn kỳ (dự kiến)</label><b id="cf_man" class="c-purple"></b></div>
      <div class="field"><label>Buổi hoạt động</label>${Object.entries(BUOI).map(([k, v]) => `<label class="chk"><input type="checkbox" name="buoi" value="${k}" ${d.buoi.includes(k) ? 'checked' : ''}>${v}</label>`).join('')}</div>
    </div>
    <div class="card">${cardH('3', '🪙 Cấu hình dây hụi')}
      <div class="field"><label>Số kỳ (số chân) <span class="req">*</span></label>${stepper('soKy', d.soKy)}</div>
      <div class="field"><label id="lb_gop">Tiền hụi <span class="req">*</span></label>${mInp('gop', d.gop)}</div>
      <div class="cfg cfg-dau">
        <div class="field"><label>Mức đấu ban đầu (thăm tối thiểu) <span class="req">*</span></label>${mInp('giaSan', d.giaSan)}</div>
        <div class="field"><label>Bước nhảy mỗi lần đấu</label>${mInp('buoc', d.buoc)}</div>
      </div>
      <div class="field"><label>Tiền dằn (trừ khi hốt)</label>${mInp('tienDan', d.tienDan || 0)}</div>
      <div class="pill-note" id="cf_hint" style="font-size:13.5px;text-align:left"></div>
    </div>
    <div class="card cfg cfg-gop" style="grid-column:1/-1">${cardH('5', '🪙 Cấu hình hụi góp')}
      <div class="field"><label>Số kỳ góp trước khi được hốt</label>${stepperZ('kyCho', d.kyCho ?? 1)}</div>
      <div class="field"><label>Chọn người hốt</label>${sel('cachHot', [['quay', 'Bốc thăm / vòng quay'], ['xepky', 'Xếp kỳ theo thứ tự chân'], ['chidinh', 'Chủ hụi chỉ định']], d.cachHot || 'quay')}</div>
      <label class="chk"><input type="checkbox" id="f_billSau" ${d.billSau !== false ? 'checked' : ''}> Góp xong kỳ mới ra bill</label>
      <div class="list-item mt" style="font-size:14px">💡 Ví dụ: đăng ký tháng này, góp tới tháng sau mới được nhận → số kỳ chờ = 1. Mỗi chân đóng đủ tiền góp, không trừ thăm.</div>
    </div>
    <div class="card cfg cfg-codinh" style="grid-column:1/-1">${cardH('5', '📌 Cấu hình hụi cố định – xếp kỳ')}
      <div class="field"><label>Thăm (lãi) cố định mỗi kỳ</label>${mInp('thamCD', d.thamCD || 0)}</div>
      <div class="field"><label>Thứ tự hốt</label>${sel('thuTu', [['chan', 'Theo số chân (chân 1 hốt kỳ 1…)'], ['tay', 'Chủ hụi xếp tay từng kỳ']], d.thuTu || 'chan')}</div>
      <div class="list-item mt" style="font-size:14px">💡 Chân sống đóng tiền góp − thăm cố định, chân chết đóng đủ. Ai hốt kỳ nào đã định trước.</div>
    </div>
    <div class="card cfg cfg-botham" style="grid-column:1/-1">${cardH('5', '🎲 Cấu hình hụi bỏ thăm cố định')}
      <div class="field"><label>Thăm cố định mỗi kỳ</label>${mInp('thamCD2', d.thamCD || 0)}</div>
      <div class="field"><label>Cách bốc thăm</label>${sel('cheDoQuay', [['1', 'Chế độ 1: quay người đã đăng ký hốt'], ['2', 'Chế độ 2: quay tất cả chân sống']], String(d.cheDoQuay || 1))}</div>
      <div class="field"><label>Không ai đăng ký</label>${sel('khongDK', [['quay', 'Quay tất cả chân sống'], ['giasan', 'Quay thăm, trúng hốt giá sàn']], d.khongDK || 'quay')}</div>
    </div>
    <div class="card cfg cfg-hotky1" style="grid-column:1/-1">${cardH('5', '👑 Cấu hình hụi hốt kỳ 1')}
      <div class="list-item" style="font-size:14px">👑 Kỳ 1: chủ hụi hốt trọn (hụi viên đóng đủ tiền góp). Từ kỳ 2 hụi viên hốt theo hình thức bên dưới.</div>
      <div class="field"><label>Từ kỳ 2 chọn người hốt bằng</label>${sel('sauKy1', [['dau', 'Đấu thăm'], ['quay', 'Bốc thăm / vòng quay'], ['xepky', 'Xếp kỳ']], d.sauKy1 || 'quay')}</div>
      <div class="field"><label>Thăm cố định (nếu không đấu)</label>${mInp('thamCD3', d.thamCD || 0)}</div>
    </div>
    <div class="card cfg cfg-tuychinh" style="grid-column:1/-1">${cardH('5', '⚙️ Loại hụi tùy chỉnh')}
      <div class="field"><label>Tên loại hụi</label><input class="inp" id="f_tenLoai" value="${esc(d.tenLoai || '')}" placeholder="VD: Hụi thảo rẻ"></div>
      <div class="field"><label>Cách tính mỗi kỳ</label>${sel('congThuc', [['khong', 'Đóng đủ tiền góp (không thăm)'], ['codinh', 'Trừ thăm cố định cho chân sống'], ['dau', 'Đấu thăm như hụi đấu']], d.congThuc || 'khong')}</div>
      <div class="field"><label>Thăm cố định</label>${mInp('thamCD4', d.thamCD || 0)}</div>
    </div>
    <div class="card">${cardH('4', '🎁 Hoa hồng chủ hụi')}
      <div class="field"><label>Tiền thảo (hoa hồng) <span class="req">*</span></label>${mInp('hoaHong', d.hoaHong)}</div>
      <div class="field"><label>Kiểu thu thảo <span class="req">*</span></label>${sel('kieuThao', [['khihot', 'Thu khi hốt (mỗi kỳ trừ vào người hốt)'], ['ky1', 'Thu kỳ 1 (chỉ trừ 1 lần ở kỳ 1)']], d.kieuThao || 'khihot')}</div>
      <div class="field"><label>Chủ hụi</label><input class="inp" value="${esc(S.owner.shop)}" disabled></div>
      <div class="field"><label>Tài khoản nhận tiền</label><select class="inp" id="f_bank">${S.banks.map(b => `<option value="${b.id}">${b.bank} – ${b.no}</option>`).join('')}</select></div>
    </div>
    <div class="card cfg cfg-dau" style="grid-column:1/-1">${cardH('5', '⚖️ Quy định người thắng đấu')}
      <div class="grid g3">
        <div><div style="font-weight:800;margin-bottom:4px">Hình thức đấu</div>${sel('kieuDau', Object.entries(KIEUDAU), d.kieuDau || 'live')}</div>
        <div><div style="font-weight:800;margin-bottom:4px">Khi bằng thăm</div>${sel('tie', Object.entries(TIE).map(([a, t]) => [a, t.replace('Bằng thăm: ', '')]), d.tie || 'truoc')}</div>
        <div><div style="font-weight:800;margin-bottom:4px">Thời gian chốt đấu</div>${sel('thoiGianDau', [['30', '30 giây'], ['60', '1 phút'], ['120', '2 phút'], ['180', '3 phút']], String(d.thoiGianDau || 60))}</div>
      </div>
      <div class="list-item mt" style="font-size:14.5px;display:block">👑 Người ghi thăm <b>cao nhất</b> (không thấp hơn mức đấu ban đầu) thắng và hốt kỳ đó. Mỗi chân sống chỉ được hốt 1 lần.</div>
    </div>
    ${id ? '' : `<div class="card" style="grid-column:1/-1">${cardH('6', '👥 Danh sách hụi viên')}<span id="cf_nmc" style="font-weight:800;margin-left:8px"></span>
      <div class="row nm-row" style="gap:8px;flex-wrap:wrap">
        <select class="inp" id="nm_sel" style="max-width:260px"><option value="">— Hụi viên mới —</option>${S.members.map(m => `<option value="${m.id}">${esc(m.name)} – ${esc(m.phone)}</option>`).join('')}</select>
        <input class="inp" id="nm_name" placeholder="Tên (nếu mới)" style="max-width:180px">
        <input class="inp" id="nm_phone" placeholder="SĐT (nếu mới)" style="max-width:160px">
        <div class="stepper"><button type="button" onclick="$('#nm_c').value=Math.max(1,+$('#nm_c').value-1)">−</button><input class="inp" id="nm_c" value="1" style="width:56px"><button type="button" onclick="$('#nm_c').value=+$('#nm_c').value+1">＋</button></div>
        <button class="btn btn-green btn-sm" onclick="nmAdd()">＋ Thêm</button>
      </div>
      <div id="nm_list" class="mt"></div>
    </div>`}
    <div class="card" style="grid-column:1/-1">${cardH(id ? '6' : '7', '📄 Quy định & ghi chú')}
      <textarea class="inp" id="f_quyDinh" rows="4" style="width:100%">${esc(d.quyDinh)}</textarea>
      <input class="inp mt" id="f_ghiChu" placeholder="Ghi chú" value="${esc(d.ghiChu || '')}" style="width:100%">
    </div>
  </div>
  <div class="bottom-bar footer-actions"><button class="btn btn-white btn-lg" onclick="history.back()">✕ Hủy bỏ</button><button class="btn btn-pink btn-lg" onclick="saveDay('${id || ''}')">✔ ${id ? 'Lưu thay đổi' : 'Lưu dây hụi'}</button></div>
  </div>`;
};
window.cfUpdate = () => {
  const L = $('#f_loai'); if (!L) return; const lo = L.value; const dau = lo === 'dau' || (lo === 'tuychinh' && $('#f_congThuc').value === 'dau');
  $$('.cfg').forEach(e => e.style.display = e.classList.contains('cfg-' + lo) || (dau && e.classList.contains('cfg-dau')) ? '' : 'none');
  $$('.loai-btn').forEach(b => { const on = b.dataset.k === lo; b.style.background = on ? 'linear-gradient(180deg,#ffe3f1,#f6d4ff)' : ''; b.style.borderColor = on ? '#e8288a' : ''; b.style.boxShadow = on ? '0 0 0 3px #e8288a55, 0 5px 0 #d6bdf3' : ''; });
  $('#lb_gop').innerHTML = (dau ? 'Tiền hụi (mệnh giá 1 chân)' : 'Tiền góp mỗi kỳ') + ' <span class="req">*</span>';
  const n = perLan($('#f_chuKy').value); $$('.gio').forEach((e, i) => e.style.display = i < n ? '' : 'none');
  const ky = parseInt($('#f_soKy').value) || 1, bd = $('#f_batDau').value;
  if (bd) $('#cf_man').textContent = fdate(kyDate({ batDau: bd, chuKy: $('#f_chuKy').value }, ky)) + ` (kỳ ${ky})`;
  const gop = parseMoney($('#f_gop').value), san = parseMoney($('#f_giaSan').value), hh = parseMoney($('#f_hoaHong').value);
  const tcd = parseMoney(($('#f_' + ({ codinh: 'thamCD', botham: 'thamCD2', hotky1: 'thamCD3', tuychinh: 'thamCD4' }[lo] || 'thamCD'))).value);
  if (!dau && tcd && lo !== 'gop' && !(lo === 'tuychinh' && $('#f_congThuc').value === 'khong')) { $('#cf_hint').innerHTML = `💡 Chân sống đóng <b>${money(gop)} − ${money(tcd)} = ${money(gop - tcd)}</b>, chân chết đóng đủ <b>${money(gop)}</b>. Thảo ${money(hh)}.`; nmRender(); return; }
  $('#cf_hint').innerHTML = dau ? `💡 Hụi đấu không có tiền góp cố định. Mỗi kỳ, chân sống đóng <b>${money(gop)} − thăm</b>, chân chết đóng đủ <b>${money(gop)}</b>. Ví dụ thăm ${money(san)} → chân sống đóng <b>${money(gop - san)}</b>. Thảo ${money(hh)} ${$('#f_kieuThao').value === 'ky1' ? 'trừ 1 lần ở kỳ 1' : 'trừ vào người hốt mỗi kỳ'}.`
    : `💡 Mỗi chân đóng <b>${money(gop)}</b> mỗi kỳ. Người hốt nhận tiền các chân khác đóng, trừ thảo ${money(hh)}.`;
  nmRender();
};
window.pickLoai = k => { $('#f_loai').value = k; cfUpdate(); };
window.pickLoaiEdit = () => modal(`${cardH('🔄', 'Đổi loại hụi')}<div class="grid g2">${Object.entries(LOAI_INFO).map(([k, [e, t]]) => `<button class="tile" onclick="closeModal();$('#f_loai').value='${k}';cfUpdate();toast('Đã đổi sang ${t} – bấm Lưu để áp dụng')"><span class="em">${e}</span>${t}</button>`).join('')}</div>`);
window.nmRender = () => { const el = $('#nm_list'); if (!el) return; const tot = (window.__nm || []).reduce((a, x) => a + x.c, 0); const max = parseInt($('#f_soKy').value) || 0;
  $('#cf_nmc').innerHTML = `<span class="tag ${tot === max ? 'g' : 'o'}">${tot} / ${max} chân</span>`;
  el.innerHTML = (window.__nm || []).map((x, i) => `<div class="list-item"><span style="flex:1">${i + 1}. ${esc(x.name)} <span style="color:#8a6aaa;font-size:13px">${esc(x.phone || '')}</span></span><span class="tag p">${x.c} chân</span><button class="icon-btn ib-r" onclick="__nm.splice(${i},1);nmRender()">🗑</button></div>`).join('') || '<div class="empty" style="padding:10px">Chưa có hụi viên – có thể thêm sau</div>'; };
window.nmAdd = () => { const sid = $('#nm_sel').value; const c = parseInt($('#nm_c').value) || 1; let m;
  if (sid) m = member(sid); else { const n = $('#nm_name').value.trim(); if (!n) return toast('⚠️ Chọn hụi viên hoặc nhập tên'); m = { id: '', name: n, phone: $('#nm_phone').value.trim() }; }
  const tot = window.__nm.reduce((a, x) => a + x.c, 0); if (tot + c > (parseInt($('#f_soKy').value) || 0)) return toast('⚠️ Vượt quá số chân của dây');
  window.__nm.push({ mid: m.id, name: m.name, phone: m.phone, c }); $('#nm_name').value = ''; $('#nm_phone').value = ''; $('#nm_sel').value = ''; $('#nm_c').value = 1; nmRender(); };
window.stepF = (k, n) => { const i = $('#f_' + k); i.value = Math.max(1, (parseInt(i.value) || 0) + n); cfUpdate(); };
window.saveDay = (id) => {
  const v = k => ($('#f_' + k)?.value ?? '').trim();
  const ky = parseInt(v('soKy'));
  const o = { ten: v('ten'), ma: v('ma'), loai: v('loai'), trangThai: v('tt'), chuKy: v('chuKy'), gioKhui: $$('.gio').slice(0, perLan(v('chuKy'))).map(e => e.value), batDau: v('batDau'), buoi: $$('input[name=buoi]:checked').map(x => x.value),
    soChan: ky, soKy: ky, gop: parseMoney(v('gop')), giaSan: (v('loai') === 'dau' || v('congThuc') === 'dau') ? parseMoney(v('giaSan')) : 0, buoc: parseMoney(v('buoc')) || 0, tienDan: parseMoney(v('tienDan')), hoaHong: parseMoney(v('hoaHong')), kieuThao: v('kieuThao'),
    kyCho: parseInt(v('kyCho')) || 0, cachHot: v('cachHot'), billSau: !!$('#f_billSau')?.checked, thuTu: v('thuTu'), cheDoQuay: parseInt(v('cheDoQuay')) || 1, khongDK: v('khongDK'), sauKy1: v('sauKy1'), tenLoai: v('tenLoai'), congThuc: v('congThuc'),
    thamCD: parseMoney(v({ codinh: 'thamCD', botham: 'thamCD2', hotky1: 'thamCD3', tuychinh: 'thamCD4' }[v('loai')] || 'thamCD')),
    kieuDau: v('kieuDau'), tie: v('tie'), thoiGianDau: parseInt(v('thoiGianDau')) || 60, bankId: v('bank'), quyDinh: v('quyDinh'), ghiChu: v('ghiChu') };
  if (!o.ten || !o.ma) return toast('⚠️ Vui lòng nhập tên dây và mã dây');
  if (!o.gop) return toast('⚠️ Tiền hụi phải lớn hơn 0');
  if (o.loai === 'tuychinh' && !o.tenLoai) return toast('⚠️ Đặt tên cho loại hụi tùy chỉnh');
  if ((o.loai === 'dau' || o.congThuc === 'dau') && !o.giaSan) return toast('⚠️ Nhập mức đấu ban đầu (thăm tối thiểu)');
  if (o.thamCD >= o.gop) return toast('⚠️ Thăm cố định phải nhỏ hơn tiền góp');
  if (o.loai === 'dau' && o.giaSan >= o.gop) return toast('⚠️ Mức đấu ban đầu phải nhỏ hơn tiền hụi');
  if (o.hoaHong >= o.gop * ky) return toast('⚠️ Tiền thảo quá lớn');
  if (S.plan !== 'PRO' && S.days.length >= 3 && !id) return toast('🔒 Bản FREE tối đa 3 dây. Nâng cấp PRO để tạo thêm');
  if (id) { const d = day(id); if (doneKy(S, d) && (d.gop !== o.gop || d.soKy !== o.soKy || d.loai !== o.loai)) return toast('⚠️ Dây đã khui kỳ – không được đổi loại, tiền hụi, số kỳ'); log('Sửa dây hụi', `${d.ten}: ${JSON.stringify(diff(d, o))}`); Object.assign(d, o); }
  else { const d = Object.assign({ id: uid('d') }, o); S.days.push(d); let stt = 0;
    (window.__nm || []).forEach(x => { let mid = x.mid; if (!mid) { const m = { id: uid('m'), name: x.name, phone: x.phone, joined: new Date().toISOString() }; S.members.push(m); mid = m.id; } for (let i = 0; i < x.c; i++) S.chans.push({ id: uid('c'), dayId: d.id, memberId: mid, stt: ++stt }); });
    log('Tạo dây hụi', `${d.ten} – ${LOAI[d.loai]} – ${ky} chân – ${stt} chân đã có hụi viên`); id = d.id; }
  save(); toast('🎉 Đã lưu dây hụi'); go('#/day/' + id);
};
function diff(a, b) { const r = {}; Object.keys(b).forEach(k => { if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) r[k] = [a[k], b[k]]; }); return r; }

/* ---- Chi tiết dây ---- */
let dayTab = 'hv';
R.day = (id) => {
  const d = day(id); if (!d) return R.days();
  const chans = daysChans(S, id); const done = doneKy(S, d); const cur = Math.min(done + 1, d.soKy);
  const last = kyOf(S, id, done); const thu = S.pays.filter(p => p.dayId === id).reduce((a, p) => a + p.amount, 0);
  let due = 0; chans.forEach(c => { for (let k = 1; k <= done; k++) due += dueOf(S, d, c, k); });
  const paidCur = chans.filter(c => { const du = dueOf(S, d, c, Math.max(done, 1)); return !du || paidOf(S, c.id, Math.max(done, 1)) >= du; }).length;
  return `${header('App Chủ Hụi', '📋 Chi Tiết Dây Hụi')}
  <div class="wrap"><div class="grid" style="grid-template-columns:1fr 1.2fr">
    <div class="card">${cardH('👑', esc(d.ten))}<span style="position:absolute;right:14px;top:14px">${dayStatusTag(d)} <button class="icon-btn ib-p" onclick="go('#/create/${d.id}')">✏️</button></span>
      <div class="grid g2" style="gap:4px 16px;font-weight:700">
        <div>📅 Loại dây: <b>${loaiName(d)}</b></div><div>🪙 ${d.loai === 'dau' ? 'Thăm tối thiểu' : 'Thăm sàn'}: <b>${money(d.giaSan)}</b></div>
        <div>🔁 Chu kỳ: <b>${CHUKY_OPTS.find(x => x[0] === d.chuKy)?.[1]}</b></div><div>📶 Bước nhảy: <b>${money(d.buoc)}</b></div>
        <div>👥 Số chân: <b>${d.soChan}</b></div><div>🎁 Thảo: <b>${money(d.hoaHong)}</b> (${d.kieuThao === 'ky1' ? 'thu kỳ 1' : 'thu khi hốt'})</div>
        <div>🪙 Số kỳ: <b>${d.soKy}</b></div><div>📅 Bắt đầu: <b>${fdate(d.batDau)}</b></div>
        <div>💰 ${gopLabel(d)}: <b>${money(d.gop)}${d.loai === 'dau' ? '' : '/kỳ'}</b></div><div>📅 Kết thúc: <b>${fdate(kyDate(d, d.soKy))}</b></div>
      </div>
    </div>
    <div class="card">${cardH('📊', 'Thống kê dây hụi')}
      <div class="grid g5" style="gap:8px">
        ${mini('👥', 'bg-green', 'Hụi viên', `${chans.length}/${d.soChan}`, 'c-red')}${mini('🪙', 'bg-orange', 'Đã thu', money(thu), 'c-red')}${mini('💲', 'bg-red', 'Còn thu', money(Math.max(0, due - thu)), 'c-red')}${mini('👑', 'bg-orange', 'Đã hốt', done + ' kỳ', 'c-red')}${mini('📅', 'bg-purple', 'Còn lại', (d.soKy - done) + ' kỳ', 'c-red')}
      </div>
      <div class="grid g5 mt" style="gap:8px">
        ${[['🔔', 'Gửi thông báo', "soon('Gửi thông báo')"], ['📅', 'Lịch đóng hụi', "showSchedule('" + id + "')"], ['📊', 'Thu chi', "go('#/collect/" + id + "')"], ['📒', 'Công nợ', "go('#/debt/" + id + "')"], ['⚙️', 'Cài đặt dây', "go('#/create/" + id + "')"]].map(([e, t, f]) => `<button class="tile sm" style="font-size:15px;padding:8px 4px" onclick="${f}"><span class="em" style="font-size:26px">${e}</span>${t}</button>`).join('')}
      </div>
    </div>
  </div>
  <div class="seg mt">
    ${[['hv', `👥 Hụi viên (${chans.length})`], ['ky', '📅 Kỳ đóng / Kỳ hốt'], ['qd', '📄 Quy định dây hụi'], ['log', '🕘 Nhật ký thao tác']].map(([k, t]) => `<button class="${dayTab === k ? 'on' : ''}" onclick="dayTab='${k}';render()">${t}</button>`).join('')}
  </div>
  <div class="grid mt" style="grid-template-columns:1fr 300px">
    <div class="card tbl-wrap">${dayTabContent(d, chans, done)}</div>
    <div>
      <div class="card">${cardH('📅', 'Kỳ hiện tại')}
        <div class="kv"><span>👑 Kỳ thứ:</span><b>${cur} / ${d.soKy}</b><span>📅 Ngày khui:</span><b>${fdate(kyDate(d, cur))}</b><span>🪙 Tiền góp:</span><b>${money(d.gop)} / chân</b></div>
        <button class="btn btn-green mt" style="width:100%" onclick="go('#/collect/${id}')">✔ Đã thu kỳ ${Math.max(done, 1)}: ${paidCur} / ${chans.length}</button>
      </div>
      <div class="card mt">${cardH('👑', 'Kỳ hốt gần nhất')}
        ${last ? `<div class="kv"><span>Kỳ hốt:</span><b>${last.k}</b><span>Ngày hốt:</span><b>${fdate(last.date)}</b><span>Người hốt:</span><b>${esc(memberName(S.chans.find(c => c.id === last.chanId)))} (chân ${S.chans.find(c => c.id === last.chanId).stt})</b><span>Thăm:</span><b>${money(last.tham)}</b><span>Thực nhận:</span><b class="c-green">${money(receiveOf(S, d, last.k, last.chanId).net)}</b></div>` : '<div class="empty">Chưa có kỳ hốt</div>'}
      </div>
      <div class="card mt">${cardH('📣', 'Kỳ hốt tiếp theo')}
        <div class="kv"><span>Kỳ hốt:</span><b>${done < d.soKy ? done + 1 : '—'}</b><span>Dự kiến:</span><b>${done < d.soKy ? fdate(kyDate(d, done + 1)) : '—'}</b><span>Thăm sàn:</span><b>${money(d.giaSan)}</b><span>Bước nhảy:</span><b>${money(d.buoc)}</b></div>
      </div>
    </div>
  </div>
  <div class="tiles mt" style="grid-template-columns:repeat(7,1fr)">
    ${[['👥', 'Thêm hụi viên', `addMemberToDay('${id}')`], ['💲', 'Thu tiền kỳ', `go('#/collect/${id}')`], ['👑', 'Hốt hụi', `go('#/hot/${id}')`], ['📒', 'Công nợ', `go('#/debt/${id}')`], ['🎡', 'Quay thăm', `go('#/wheel/${id}')`], ['📗', 'Xuất Excel', `exportCSV('${id}')`], ['🖨️', 'In danh sách', "soon('In / Lưu PDF')"]].map(([e, t, f]) => `<button class="tile sm" style="font-size:16px" onclick="${f}"><span class="em">${e}</span>${t}</button>`).join('')}
  </div></div>`;
};
function dayTabContent(d, chans, done) {
  if (dayTab === 'hv') return `${cardH('👥', `Danh sách hụi viên (${chans.length}/${d.soChan})`)}
    <div style="position:absolute;right:14px;top:12px"><button class="btn btn-green btn-sm" onclick="addMemberToDay('${d.id}')">＋ Thêm hụi viên</button></div>
    <table class="t"><tr><th>Chân</th><th>Tên hụi viên</th><th>SĐT</th><th>Đã đóng</th><th>Công nợ</th><th>Sống/Chết</th><th>Trạng thái</th><th>Thao tác</th></tr>
    ${chans.map(c => { const s = chanStats(S, d, c); const m = member(c.memberId); return `<tr><td>${c.stt}</td><td class="l">${esc(m.name)}</td><td>${esc(m.phone)}</td><td>${money(s.paid)}</td><td class="${s.debt > 0 ? 'c-red' : ''}">${money(s.debt)}</td><td>${s.song ? '<span class="tag p">Sống</span>' : `<span class="tag r">Chết (kỳ ${s.won})</span>`}</td><td><span class="tag g">Đang tham gia</span></td>
      <td><button class="icon-btn ib-b" title="Phiếu đóng hụi" onclick="go('#/bill/${m.id}')">🧾</button><button class="icon-btn ib-r" title="Xóa chân" onclick="removeChan('${c.id}')">🗑</button></td></tr>`; }).join('') || '<tr><td colspan="8" class="empty">Chưa có hụi viên – bấm "Thêm hụi viên"</td></tr>'}</table>`;
  if (dayTab === 'ky') { let rows = ''; for (let k = 1; k <= d.soKy; k++) { const ky = kyOf(S, d.id, k); const c = ky && S.chans.find(x => x.id === ky.chanId);
      rows += `<tr class="${ky ? '' : ''}"><td>${k}</td><td>${fdate(kyDate(d, k))}</td><td>${ky ? esc(memberName(c)) + ' (chân ' + c.stt + ')' : '—'}</td><td>${ky ? money(ky.tham) : '—'}</td><td>${ky ? { dau: 'Đấu hụi', quay: 'Quay thăm', xepky: 'Xếp kỳ', chidinh: 'Chỉ định', hotky1: 'Hốt kỳ 1' }[ky.cach] || ky.cach : ''}</td><td class="c-green">${ky ? money(receiveOf(S, d, k, ky.chanId).net) : '—'}</td><td>${ky ? '<span class="tag g">Đã hốt</span>' : k === done + 1 ? '<span class="tag o">Kỳ tới</span>' : '<span class="tag gr">Chưa tới</span>'}</td></tr>`; }
    return `${cardH('📅', 'Kỳ đóng / Kỳ hốt')}<table class="t"><tr><th>Kỳ</th><th>Ngày khui</th><th>Người hốt</th><th>Thăm</th><th>Hình thức</th><th>Thực nhận</th><th>Trạng thái</th></tr>${rows}</table>`; }
  if (dayTab === 'qd') return `${cardH('📄', 'Quy định dây hụi')}${esc(d.quyDinh).split('\n').map(l => `<div class="list-item">⭐ ${l}</div>`).join('')}`;
  return `${cardH('🕘', 'Nhật ký thao tác')}<table class="t"><tr><th>Thời gian</th><th>Người thực hiện</th><th>Thao tác</th><th>Chi tiết</th></tr>${S.logs.filter(l => !l.detail || l.detail.includes(d.ten)).slice(0, 30).map(l => `<tr><td>${fdate(l.t)} ${ftime(l.t)}</td><td>${esc(l.who)}</td><td>${esc(l.action)}</td><td class="l" style="font-size:13px">${esc(l.detail)}</td></tr>`).join('')}</table>`;
}
window.showSchedule = id => { const d = day(id); let r = ''; for (let k = 1; k <= d.soKy; k++) r += `<tr><td>${k}</td><td>${fdate(kyDate(d, k))}</td></tr>`; modal(`${cardH('📅', 'Lịch khui ' + esc(d.ten))}<table class="t"><tr><th>Kỳ</th><th>Ngày</th></tr>${r}</table><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button></div>`); };
window.addMemberToDay = (id) => {
  const d = day(id);
  modal(`${cardH('👥', 'Thêm hụi viên vào ' + esc(d.ten))}
    <div class="field"><label>Chọn hụi viên</label><select class="inp" id="am_m"><option value="">— Hụi viên mới —</option>${S.members.map(m => `<option value="${m.id}">${esc(m.name)} – ${esc(m.phone)}</option>`).join('')}</select></div>
    <div class="field"><label>Tên (nếu mới)</label><input class="inp" id="am_n" placeholder="VD: Ngọc"></div>
    <div class="field"><label>SĐT (nếu mới)</label><input class="inp" id="am_p" placeholder="09xx..."></div>
    <div class="field"><label>Số chân</label><div class="stepper"><button onclick="$('#am_c').value=Math.max(1,+$('#am_c').value-1)">−</button><input class="inp" id="am_c" value="1"><button onclick="$('#am_c').value=+$('#am_c').value+1">＋</button></div></div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" onclick="doAddMember('${id}')">✔ Thêm</button></div>`);
};
window.doAddMember = (id) => {
  const d = day(id); let mid = $('#am_m').value; const n = parseInt($('#am_c').value) || 1;
  if (!mid) { const name = $('#am_n').value.trim(); if (!name) return toast('⚠️ Nhập tên hụi viên'); const m = { id: uid('m'), name, phone: $('#am_p').value.trim(), joined: new Date().toISOString() }; S.members.push(m); mid = m.id; }
  const cs = daysChans(S, id); if (cs.length + n > d.soChan) return toast(`⚠️ Dây chỉ còn ${d.soChan - cs.length} chân trống`);
  let stt = cs.reduce((a, c) => Math.max(a, c.stt), 0);
  for (let i = 0; i < n; i++) S.chans.push({ id: uid('c'), dayId: id, memberId: mid, stt: ++stt });
  log('Thêm hụi viên', `${member(mid).name} – ${n} chân – ${d.ten}`); save(); closeModal(); toast('🎉 Đã thêm hụi viên'); render();
};
window.removeChan = (cid) => {
  const c = S.chans.find(x => x.id === cid); if (wonKy(S, c) || paidOf(S, cid)) return toast('⚠️ Chân đã có giao dịch – không xóa được (chỉ được ngừng tham gia)');
  if (!window.__ok) { askConfirm('Xóa chân này khỏi dây?', () => { window.__ok = 1; removeChan(cid); window.__ok = 0; }); return; } S.chans = S.chans.filter(x => x.id !== cid); log('Xóa chân hụi', `${memberName(c)} – ${day(c.dayId).ten}`); save(); render();
};

/* ---- Thu tiền kỳ ---- */
let collectSel = null, collectKy = {};
R.collect = (id) => {
  const d = day(id); const chans = daysChans(S, id); const done = doneKy(S, d);
  const k = collectKy[id] || Math.max(1, done);
  const rows = chans.map(c => ({ c, due: dueOf(S, d, c, k), paid: paidOf(S, c.id, k) }));
  if (!collectSel || collectSel.id !== id + k) collectSel = { id: id + k, set: new Set(rows.filter(r => r.due && r.paid < r.due).map(r => r.c.id)) };
  const tot = rows.reduce((a, r) => a + r.due, 0), paid = rows.reduce((a, r) => a + Math.min(r.paid, r.due), 0);
  const nPaid = rows.filter(r => !r.due || r.paid >= r.due).length;
  const ky = kyOf(S, id, k);
  const selAmt = rows.filter(r => collectSel.set.has(r.c.id)).reduce((a, r) => a + (r.due - r.paid), 0);
  return `${header('App Chủ Hụi', '📋 Thu Tiền Kỳ', 'Thu tiền góp kỳ và xác nhận từng hụi viên')}
  <div class="wrap"><div class="grid" style="grid-template-columns:1fr 1.1fr">
    <div class="card">${cardH('👑', 'Thông tin dây hụi')}
      <div class="field"><label>Dây hụi:</label>${daySelect(id, '#/collect/')}</div>
      <div class="grid g2" style="gap:4px;font-weight:700"><div>Loại dây: <b>${loaiName(d)}</b></div><div>${gopLabel(d)}: <b>${money(d.gop)}</b></div><div>Số chân: <b>${d.soChan}</b></div><div>Hoa hồng: <b>${money(d.hoaHong)}/kỳ</b></div>
      <div>Kỳ: <select class="inp" style="padding:2px 6px" onchange="collectKy['${id}']=+this.value;render()">${Array.from({ length: Math.min(d.soKy, done + 1) }, (_, i) => `<option ${i + 1 === k ? 'selected' : ''}>${i + 1}</option>`).join('')}</select> / ${d.soKy}</div><div>Ngày đóng: <b>${fdate(kyDate(d, k))}</b></div></div>
      ${d.loai === 'dau' ? `<div class="pill-note mt" style="font-size:14px">${ky ? `Kỳ ${k} thăm <b>${money(ky.tham)}</b>/chân → chân sống đóng <b>${money(d.gop - ky.tham)}</b>, chân chết đóng <b>${money(d.gop)}</b>` : `⚠️ Kỳ ${k} chưa khui – đang tạm tính chưa trừ thăm`}</div>` : ''}
    </div>
    <div class="card">${cardH('📊', 'Tình hình thu tiền kỳ ' + k)}
      <div class="grid g5" style="gap:8px">${mini('👥', 'bg-green', 'Tổng', chans.length + ' chân', 'c-red')}${mini('✔', 'bg-green', 'Đã đóng', nPaid, 'c-green')}${mini('✖', 'bg-red', 'Chưa đóng', chans.length - nPaid, 'c-red')}${mini('🪙', 'bg-orange', 'Đã thu', money(paid), 'c-red')}${mini('💲', 'bg-blue', 'Còn thu', money(tot - paid), 'c-red')}</div>
    </div>
  </div>
  <div class="grid mt" style="grid-template-columns:1.5fr 1fr">
    <div class="card tbl-wrap">${cardH('👥', 'Danh sách hụi viên - Kỳ ' + k)}
      <table class="t"><tr><th><input type="checkbox" onchange="collectAll(this.checked)"></th><th>Chân</th><th>Tên hụi viên</th><th>SĐT</th><th>Phải đóng</th><th>Đã đóng</th><th>Trạng thái</th></tr>
      ${rows.map(r => { const m = member(r.c.memberId); const ok = !r.due || r.paid >= r.due; const st = !r.due ? '<span class="tag p">👑 Người hốt</span>' : ok ? '<span class="tag g">✔ Đã đóng</span>' : r.paid ? '<span class="tag o">Đóng thiếu</span>' : '<span class="tag r">✖ Chưa đóng</span>';
        return `<tr class="${ok ? '' : 'hl'}"><td><input type="checkbox" ${collectSel.set.has(r.c.id) ? 'checked' : ''} ${ok ? 'disabled' : ''} onchange="collectToggle('${r.c.id}',this.checked)"></td><td>${r.c.stt}</td><td class="l">${esc(m.name)}</td><td>${esc(m.phone)}</td><td>${money(r.due)}</td><td>${money(r.paid)}</td><td>${st}</td></tr>`; }).join('')}
      </table>
      <div style="padding:8px;font-weight:800">☑ Đã chọn: ${collectSel.set.size} / ${chans.length} – Số tiền: <span class="c-red">${money(selAmt)}</span></div>
    </div>
    <div>
      <div class="card">${cardH('👛', 'Thao tác thu tiền')}
        <div class="field"><label>Ngày đóng kỳ:</label><input class="inp" type="date" id="col_date" value="${new Date().toISOString().slice(0, 10)}"></div>
        <div class="field"><label>Hình thức thu:</label><div><label class="chk"><input type="radio" name="pm" value="tm" checked>Tiền mặt</label><label class="chk"><input type="radio" name="pm" value="ck">Chuyển khoản</label></div></div>
        <div class="field"><label>Mã GD / Ghi chú:</label><input class="inp" id="col_note" placeholder="Nhập ghi chú..."></div>
        <button class="btn btn-green btn-lg" style="width:100%;font-size:24px" onclick="confirmCollect('${id}',${k})">✔ Xác nhận đã thu<br>(${collectSel.set.size} chân)</button>
        <button class="btn btn-white mt" style="width:100%" onclick="partialPay('${id}',${k})">✏️ Ghi nhận đóng thiếu / đóng dư</button>
      </div>
      <div class="card mt">${cardH('⚙️', 'Chức năng khác')}
        <div class="grid g2"><button class="btn btn-white btn-sm" onclick="soon('Nhắc đóng tiền')">🔔 Nhắc đóng tiền</button><button class="btn btn-white btn-sm" onclick="showPayHistory('${id}')">📜 Lịch sử thu tiền</button><button class="btn btn-white btn-sm" onclick="go('#/debt/${id}')">📒 Công nợ</button><button class="btn btn-white btn-sm" onclick="exportCSV('${id}')">📗 Xuất Excel</button></div>
      </div>
    </div>
  </div>
  <div class="bottom-bar footer-actions"><button class="btn btn-white btn-lg" onclick="go('#/day/${id}')">↩ Quay về</button><button class="btn btn-pink btn-lg" onclick="go('#/hot/${id}')">👑 Sang hốt hụi kỳ ${Math.min(done + 1, d.soKy)}</button></div>
  </div>`;
};
window.collectToggle = (cid, on) => { on ? collectSel.set.add(cid) : collectSel.set.delete(cid); render(true); };
window.collectAll = (on) => { const id = location.hash.split('/')[2]; const d = day(id); const k = collectKy[id] || Math.max(1, doneKy(S, d)); collectSel.set = new Set(on ? daysChans(S, id).filter(c => { const du = dueOf(S, d, c, k); return du && paidOf(S, c.id, k) < du; }).map(c => c.id) : []); render(true); };
window.confirmCollect = (id, k) => {
  const d = day(id); if (!collectSel.set.size) return toast('⚠️ Chưa chọn hụi viên nào');
  const method = $('input[name=pm]:checked').value, note = $('#col_note').value, t = new Date($('#col_date').value + 'T12:00').toISOString();
  let total = 0;
  collectSel.set.forEach(cid => { const c = S.chans.find(x => x.id === cid); const amt = dueOf(S, d, c, k) - paidOf(S, cid, k); if (amt > 0) { S.pays.push({ id: uid('p'), dayId: id, chanId: cid, k, amount: amt, method, note, t }); total += amt; } });
  log('Thu tiền kỳ', `${d.ten} – kỳ ${k} – ${collectSel.set.size} chân – ${money(total)}`); collectSel = null; save(); toast(`✔ Đã ghi nhận ${money(total)}`); render();
};
window.partialPay = (id, k) => {
  const d = day(id);
  modal(`${cardH('✏️', 'Ghi nhận đóng thiếu / dư – kỳ ' + k)}
    <div class="field"><label>Chân</label><select class="inp" id="pp_c">${daysChans(S, id).filter(c => dueOf(S, d, c, k)).map(c => `<option value="${c.id}">Chân ${c.stt} – ${esc(memberName(c))} (phải ${money(dueOf(S, d, c, k))}, đã ${money(paidOf(S, c.id, k))})</option>`).join('')}</select></div>
    <div class="field"><label>Số tiền thực nhận</label><input class="inp" id="pp_a" placeholder="VD: 50.000"></div>
    <div class="field"><label>Ghi chú</label><input class="inp" id="pp_n"></div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" onclick="doPartial('${id}',${k})">✔ Lưu</button></div>`);
};
window.doPartial = (id, k) => { const cid = $('#pp_c').value, a = parseMoney($('#pp_a').value); if (!a) return toast('⚠️ Nhập số tiền'); S.pays.push({ id: uid('p'), dayId: id, chanId: cid, k, amount: a, method: 'tm', note: $('#pp_n').value, t: new Date().toISOString() }); log('Ghi nhận thanh toán', `${day(id).ten} – kỳ ${k} – ${memberName(S.chans.find(c => c.id === cid))} – ${money(a)}`); save(); closeModal(); collectSel = null; render(); toast('✔ Đã lưu'); };
window.showPayHistory = (id) => { const ps = S.pays.filter(p => p.dayId === id).slice().reverse(); modal(`${cardH('📜', 'Lịch sử thu tiền')}<table class="t"><tr><th>Ngày</th><th>Kỳ</th><th>Hụi viên</th><th>Số tiền</th><th>HT</th></tr>${ps.slice(0, 60).map(p => `<tr><td>${fdate(p.t)}</td><td>${p.k}</td><td>${esc(memberName(S.chans.find(c => c.id === p.chanId)))}</td><td>${money(p.amount)}</td><td>${p.method === 'ck' ? 'CK' : 'TM'}</td></tr>`).join('')}</table><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button></div>`); };

/* ---- Hốt hụi ---- */
let hotState = {};
R.hot = (id) => {
  const d = day(id); const done = doneKy(S, d); const k = done + 1; const chans = daysChans(S, id);
  if (!hotState[id]) hotState[id] = { mode: isDau(d) || (d.loai === 'hotky1' && d.sauKy1 === 'dau') ? 'dau' : d.loai === 'codinh' ? (d.thuTu === 'tay' ? 'chidinh' : 'xepky') : d.loai === 'gop' ? (d.cachHot || 'quay') : 'quay', bids: [], chanId: '', endAt: 0, kieu: d.kieuDau || 'live', kin: {}, kinRes: null };
  const hs = hotState[id];
  const song = chans.filter(c => !wonKy(S, c));
  const finished = k > d.soKy;
  if (hs.mode === 'xepky' && song.length) hs.chanId = song[0].id;
  const lastBid = hs.bids[hs.bids.length - 1];
  const dauWin = hs.kieu === 'kin' ? hs.kinRes : lastBid;
  const tham = hs.mode === 'dau' ? (dauWin ? dauWin.amount : 0) : 0;
  const winChan = hs.mode === 'dau' ? (dauWin && dauWin.chanId) : hs.chanId;
  const rc = winChan ? receiveOf(S, d, k, winChan, tham) : null;
  const history = S.kys.filter(x => x.dayId === id).sort((a, b) => a.k - b.k);
  const minBid = lastBid ? lastBid.amount + (d.buoc || 1000) : d.giaSan || d.buoc;
  return `${header('App Chủ Hụi', '📋 Hốt Hụi', 'Tổ chức hốt hụi và tính tiền thực nhận')}
  <div class="wrap"><div class="grid" style="grid-template-columns:1fr 1.1fr">
    <div class="card">${cardH('👑', 'Thông tin dây hụi')}
      <div class="field"><label>Dây hụi:</label>${daySelect(id, '#/hot/')}</div>
      <div class="grid g2" style="gap:4px;font-weight:700"><div>Loại dây: <b>${loaiName(d)}</b></div><div>${gopLabel(d)}: <b>${money(d.gop)}</b></div><div>Số chân: <b>${d.soChan}</b> (sống ${song.length})</div><div>Hoa hồng: <b>${money(d.hoaHong)}/kỳ</b></div><div>Kỳ hốt: <b>${finished ? 'Đã hết kỳ' : k + ' / ' + d.soKy}</b></div><div>Ngày hốt: <b>${finished ? '—' : fdate(kyDate(d, k))}</b></div></div>
    </div>
    <div class="card">${cardH('📊', 'Tình trạng kỳ hốt')}
      <div class="grid g4" style="gap:8px">${mini('👥', 'bg-green', 'Chân sống', song.length, 'c-green')}${mini('✖', 'bg-red', 'Chân chết', chans.length - song.length, 'c-red')}${mini('🎁', 'bg-orange', 'Hoa hồng', money(d.hoaHong), 'c-red')}${mini('🏷️', 'bg-purple', 'Thăm hiện tại', money(tham), 'c-red')}</div>
    </div>
  </div>
  ${finished ? '<div class="card mt empty">🎉 Dây đã hốt đủ tất cả các kỳ.</div>' : `
  <div class="grid mt" style="grid-template-columns:1.2fr 1fr">
    <div>
      <div class="card">${cardH('🎯', 'Chọn hình thức hốt')}
        <div class="seg">${[['dau', 'Đấu hụi'], ['quay', 'Bỏ thăm (quay)'], ['xepky', 'Xếp kỳ'], ['chidinh', 'Chỉ định']].map(([m, t]) => `<button class="radio-pill ${hs.mode === m ? 'on' : ''}" onclick="hotState['${id}'].mode='${m}';hotState['${id}'].chanId='';render()">${hs.mode === m ? '✔ ' : '○ '}${t}</button>`).join('')}</div>
      </div>
      ${hs.mode === 'dau' ? `<div class="card mt">${cardH('⚖️', `Đấu hụi (Kỳ ${k})`)}
        <div class="seg" style="margin-bottom:8px">${Object.entries(KIEUDAU).map(([a, t]) => `<button class="${hs.kieu === a ? 'on' : ''}" onclick="hotState['${id}'].kieu='${a}';render()">${a === 'live' ? '⏱️ Đấu trực tiếp' : '✉️ Bỏ thăm kín'}</button>`).join('')}</div>
        <div style="font-size:13px;font-weight:700;color:#8a6aaa;margin-bottom:8px">👑 Thăm cao nhất thắng • ${TIE[d.tie || 'truoc']} • Mức đấu ban đầu ${money(d.giaSan)}</div>
        ${hs.kieu === 'kin' ? kinUI(d, id, song, hs) : `
        <div class="row" style="flex-wrap:wrap;margin-bottom:8px">
          <select class="inp" id="bid_c" style="max-width:240px">${song.map(c => `<option value="${c.id}">Chân ${c.stt} – ${esc(memberName(c))}</option>`).join('')}</select>
          <input class="inp" id="bid_a" style="max-width:150px" value="${money(minBid)}">
          <button class="btn btn-purple btn-sm" onclick="addBid('${id}')">⚖️ Đấu</button>
          <span class="timer" id="bidTimer">${hs.endAt ? '' : '00:' + pad(Math.min(59, d.thoiGianDau || 60))}</span>
        </div>
        <div style="font-size:13px;font-weight:700;color:#8a6aaa;margin-bottom:6px">Thăm tối thiểu: ${money(minBid)} (thăm sàn ${money(d.giaSan)}, bước nhảy ${money(d.buoc)}). Hết ${d.thoiGianDau || 60} giây không ai đấu thêm → tự chốt người cao nhất.</div>
        <table class="t"><tr><th>Lượt</th><th>Người đấu</th><th>Thăm (mỗi chân)</th><th>Thời gian</th></tr>
        ${hs.bids.map((b, i) => `<tr class="${i === hs.bids.length - 1 ? 'win' : ''}"><td>${i === hs.bids.length - 1 ? '👑' : i + 1}</td><td>${esc(memberName(S.chans.find(c => c.id === b.chanId)))}${i === hs.bids.length - 1 ? ' (cao nhất)' : ''}</td><td>${money(b.amount)}</td><td>${ftime(b.t)}</td></tr>`).join('') || '<tr><td colspan="4" class="empty">Chưa có lượt đấu</td></tr>'}</table>`}
      </div>` : hs.mode === 'quay' ? `<div class="card mt">${cardH('🎡', 'Bỏ thăm bằng vòng quay')}<p style="font-weight:700">Mở vòng quay để bốc thăm ngẫu nhiên trong ${song.length} chân sống. Kết quả được lưu thẳng vào kỳ ${k}.</p><button class="btn btn-pink" onclick="go('#/wheel/${id}')">🎡 Mở Vòng Quay Hốt Hụi</button></div>`
      : `<div class="card mt">${cardH('👤', hs.mode === 'xepky' ? 'Xếp kỳ (theo thứ tự chân)' : 'Chỉ định người hốt')}
        <select class="inp" ${hs.mode === 'xepky' ? 'disabled' : ''} onchange="hotState['${id}'].chanId=this.value;render()"><option value="">— Chọn chân —</option>${song.map(c => `<option value="${c.id}" ${hs.chanId === c.id ? 'selected' : ''}>Chân ${c.stt} – ${esc(memberName(c))}</option>`).join('')}</select></div>`}
    </div>
    <div>
      <div class="card">${cardH('🏆', `Kết quả hốt kỳ ${k}`)}
        ${winChan ? `<div class="row"><span style="font-size:60px">👸</span><div style="font-size:20px;font-weight:800">Người hốt: <span style="color:var(--pink2);font-family:'Baloo 2';font-size:30px">${esc(memberName(S.chans.find(c => c.id === winChan)))}</span><br>Chân: <b>${S.chans.find(c => c.id === winChan).stt}</b> | Thăm: <b class="c-red">${money(tham)}</b></div></div>` : '<div class="empty">Chưa có người hốt</div>'}
      </div>
      <div class="card mt">${cardH('🧮', 'Chi tiết thanh toán kỳ hốt')}
        ${rc ? `<div class="pay-line"><span>🪙 Chân sống đóng (${song.length - 1} × ${money(d.gop - tham)})</span><span>${money((song.length - 1) * (d.gop - tham))}</span></div>
        <div class="pay-line"><span>🪙 Chân chết đóng (${chans.length - song.length} × ${money(d.gop)})</span><span>${money((chans.length - song.length) * d.gop)}</span></div>
        <div class="pay-line"><span>➖ Trừ tiền thảo${d.kieuThao === 'ky1' ? ' (thu kỳ 1)' : ''}</span><span class="c-red">-${money(rc.hoaHong)}</span></div>
        ${rc.dan ? `<div class="pay-line"><span>➖ Trừ tiền dằn</span><span class="c-red">-${money(rc.dan)}</span></div>` : ''}
        <div class="pay-total"><span>= Tiền thực nhận:</span><span>${money(rc.net)}</span></div>` : '<div class="empty">Chọn người hốt để xem trước số tiền</div>'}
      </div>
    </div>
  </div>`}
  <div class="card mt tbl-wrap">${cardH('📅', 'Lịch sử hốt các kỳ')}
    <table class="t"><tr><th>Kỳ</th><th>Ngày hốt</th><th>Người hốt</th><th>Thăm</th><th>Thực nhận</th><th>Hình thức</th></tr>
    ${history.map(x => `<tr><td>${x.k}</td><td>${fdate(x.date)}</td><td>${esc(memberName(S.chans.find(c => c.id === x.chanId)))}</td><td>${money(x.tham)}</td><td class="c-green">${money(receiveOf(S, d, x.k, x.chanId).net)}</td><td>${{ dau: 'Đấu hụi', quay: 'Quay thăm', xepky: 'Xếp kỳ', chidinh: 'Chỉ định', hotky1: 'Hốt kỳ 1' }[x.cach] || ''}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">Chưa có</td></tr>'}</table>
  </div>
  <div class="bottom-bar footer-actions"><button class="btn btn-white btn-lg" onclick="go('#/day/${id}')">↩ Quay về</button>${finished ? '' : `<button class="btn btn-pink btn-lg" onclick="finishHot('${id}')">✔ Hoàn tất kỳ hốt</button>`}</div>
  </div>`;
};
let bidTick = null;
function startBidTimer(id) {
  clearInterval(bidTick);
  bidTick = setInterval(() => {
    const hs = hotState[id]; const el = $('#bidTimer'); if (!hs || !el || !hs.endAt) { if (!el) clearInterval(bidTick); return; }
    const left = Math.max(0, Math.ceil((hs.endAt - Date.now()) / 1000)); el.textContent = `00:${pad(left)}`;
    if (!left) { clearInterval(bidTick); hs.endAt = 0; toast('⏰ Hết giờ – chốt người đấu cao nhất'); finishHot(id); }
  }, 250);
}
window.addBid = (id) => {
  const d = day(id), hs = hotState[id]; const cid = $('#bid_c').value, a = parseMoney($('#bid_a').value);
  const last = hs.bids[hs.bids.length - 1]; const min = last ? last.amount + (d.buoc || 1000) : d.giaSan || d.buoc;
  if (a < min) return toast(`⚠️ Thăm phải từ ${money(min)} trở lên`);
  if (a >= d.gop) return toast('⚠️ Thăm phải nhỏ hơn tiền hụi');
  hs.bids.push({ chanId: cid, amount: a, t: Date.now() }); hs.endAt = Date.now() + (d.thoiGianDau || 60) * 1000; render(); startBidTimer(id);
};
function kinUI(d, id, song, hs) {
  const r = hs.kinRes;
  return `<div style="font-size:13px;font-weight:700;margin-bottom:6px">Nhập thăm của từng chân (bỏ trống = không đấu), rồi bấm <b>Khui thăm</b>.</div>
  <table class="t"><tr><th>Chân</th><th>Hụi viên</th><th>Thăm ghi</th><th>Kết quả</th></tr>
  ${song.map(c => { const x = hs.kin[c.id]; const win = r && r.chanId === c.id; const tie = r && r.ties && r.ties.includes(c.id) && !win;
    return `<tr class="${win ? 'win' : ''}"><td>${c.stt}</td><td class="l">${esc(memberName(c))}</td><td><input class="inp" inputmode="numeric" style="max-width:130px;text-align:right;padding:4px 8px" value="${x ? money(x.amount) : ''}" placeholder="—" onfocus="this.select()" onchange="kinSet('${id}','${c.id}',this.value)"></td><td>${win ? '<span class="tag p">👑 Thắng</span>' : tie ? '<span class="tag o">Bằng thăm</span>' : x ? '' : ''}</td></tr>`; }).join('')}</table>
  <div class="row mt" style="gap:8px"><button class="btn btn-purple" onclick="kinOpen('${id}')">📢 Khui thăm</button><button class="btn btn-white btn-sm" onclick="hotState['${id}'].kin={};hotState['${id}'].kinRes=null;render()">↺ Xóa thăm</button>
  ${r ? `<span style="font-weight:800">${r.ties && r.ties.length > 1 ? `Có ${r.ties.length} người bằng thăm ${money(r.amount)} → ${r.how}` : `Thăm cao nhất: ${money(r.amount)}`}</span>` : ''}</div>`;
}
window.kinSet = (id, cid, val) => { const hs = hotState[id]; const a = parseMoney(val); hs.kinRes = null; if (!a) delete hs.kin[cid]; else hs.kin[cid] = { amount: a, t: (hs.kin[cid] && hs.kin[cid].amount === a) ? hs.kin[cid].t : Date.now() }; render(); };
window.kinOpen = (id) => {
  const d = day(id), hs = hotState[id];
  const valid = Object.entries(hs.kin).filter(([c, x]) => x.amount >= d.giaSan && x.amount < d.gop);
  const bad = Object.values(hs.kin).filter(x => x.amount < d.giaSan || x.amount >= d.gop).length;
  if (!valid.length) return toast(`⚠️ Chưa có thăm hợp lệ (từ ${money(d.giaSan)} đến dưới ${money(d.gop)})`);
  const max = Math.max(...valid.map(([, x]) => x.amount)); const top = valid.filter(([, x]) => x.amount === max);
  let w, how = '';
  if (top.length === 1) w = top[0][0];
  else if ((d.tie || 'truoc') === 'truoc') { w = top.sort((a, b) => a[1].t - b[1].t)[0][0]; how = 'người ghi thăm trước thắng'; }
  else { w = top[crypto.getRandomValues(new Uint32Array(1))[0] % top.length][0]; how = 'bốc thăm ngẫu nhiên'; }
  hs.kinRes = { chanId: w, amount: max, ties: top.map(t => t[0]), how };
  log('Khui thăm', `${d.ten} – kỳ ${doneKy(S, d) + 1} – ${valid.length} thăm – thắng: ${memberName(S.chans.find(c => c.id === w))} ${money(max)}${how ? ' (' + how + ')' : ''}`); save();
  toast(`📢 ${memberName(S.chans.find(c => c.id === w))} thắng với thăm ${money(max)}${bad ? ` (${bad} thăm không hợp lệ bị loại)` : ''}`); render();
};
window.finishHot = (id) => {
  const d = day(id), hs = hotState[id]; const k = doneKy(S, d) + 1;
  let chanId, tham = 0;
  if (hs.mode === 'dau') { const b = hs.kieu === 'kin' ? hs.kinRes : hs.bids[hs.bids.length - 1]; if (!b) return toast(hs.kieu === 'kin' ? '⚠️ Chưa khui thăm' : '⚠️ Chưa có lượt đấu'); chanId = b.chanId; tham = b.amount; }
  else { chanId = hs.chanId; if (!chanId) return toast('⚠️ Chưa chọn người hốt'); tham = d.loai === 'gop' ? 0 : (d.thamCD || 0); }
  if (d.loai === 'gop' && k <= (d.kyCho || 0)) return toast(`⚠️ Hụi góp: phải góp đủ ${d.kyCho} kỳ mới được hốt`);
  const rc = receiveOf(S, d, k, chanId, tham);
  S.kys.push({ id: uid('k'), dayId: id, k, chanId, tham, cach: hs.mode, kieu: hs.mode === 'dau' ? hs.kieu : '', date: new Date().toISOString(), bids: hs.kieu === 'kin' ? Object.entries(hs.kin).map(([c, x]) => ({ chanId: c, amount: x.amount, t: x.t })) : hs.bids });
  log('Hoàn tất kỳ hốt', `${d.ten} – kỳ ${k} – ${memberName(S.chans.find(c => c.id === chanId))} – thăm ${money(tham)} – nhận ${money(rc.net)}`);
  delete hotState[id]; clearInterval(bidTick); save(); toast(`🎉 Kỳ ${k}: ${memberName(S.chans.find(c => c.id === chanId))} nhận ${money(rc.net)}`); render();
};

/* ---- Vòng quay ---- */
let wheelState = {};
const WHEEL_COLORS = ['#ffd1e8', '#fff3b8', '#cfe8ff', '#e6d4ff', '#d5f5dc', '#ffe0c7'];
R.wheel = (id) => {
  const d = day(id); const done = doneKy(S, d); const k = done + 1; const chans = daysChans(S, id);
  const song = chans.filter(c => !wonKy(S, c));
  if (!wheelState[id]) wheelState[id] = { mode: 1, reg: new Set(song.slice(0, Math.min(5, song.length)).map(c => c.id)), result: null, rot: 0 };
  const ws = wheelState[id];
  const pool = ws.mode === 1 ? song.filter(c => ws.reg.has(c.id)) : song;
  const byMember = {}; pool.forEach(c => { const n = memberName(c); byMember[n] = (byMember[n] || 0) + 1; });
  const history = S.kys.filter(x => x.dayId === id && (x.cach === 'quay')).sort((a, b) => b.k - a.k);
  setTimeout(() => drawWheel(pool, ws), 0);
  return `${header('App Chủ Hụi', '🎡 Vòng Quay Hốt Hụi', 'Vòng quay hốt hụi với 2 chế độ linh hoạt')}
  <div class="wrap"><div class="grid" style="grid-template-columns:300px 1fr 330px">
    <div>
      <div class="card">${cardH('📅', 'Chọn dây hụi')}${daySelect(id, '#/wheel/')}
        <div class="kv mt"><span>👥 Số chân toàn dây:</span><b>${chans.length}</b><span>🕘 Đã hốt:</span><b>${done}</b><span>🔄 Còn lại (sống):</span><b>${song.length}</b><span>📅 Kỳ hốt:</span><b>${k > d.soKy ? '—' : `Kỳ ${k} (${fdate(kyDate(d, k))})`}</b></div></div>
      <div class="card mt">${cardH('⚙️', 'Chọn chế độ quay')}
        <div class="list-item" style="cursor:pointer;${ws.mode === 1 ? 'background:#fff7d6;border-color:#f5c84a' : ''}" onclick="wheelState['${id}'].mode=1;wheelState['${id}'].result=null;render()">${ws.mode === 1 ? '✅' : '⚪'} <span><span style="color:var(--pink2)">Chế độ 1:</span> Quay những người đã đăng ký hốt</span></div>
        <div class="list-item" style="cursor:pointer;${ws.mode === 2 ? 'background:#fff7d6;border-color:#f5c84a' : ''}" onclick="wheelState['${id}'].mode=2;wheelState['${id}'].result=null;render()">${ws.mode === 2 ? '✅' : '⚪'} <span><span style="color:var(--pink2)">Chế độ 2:</span> Không có ai đăng ký, quay tất cả hụi viên còn chân sống</span></div>
      </div>
      <div class="card mt">${cardH('🎛️', 'Cài đặt vòng quay')}
        <div class="field"><label style="min-width:110px">Thời gian quay:</label><select class="inp"><option>5 giây</option></select></div>
        <div class="row between" style="font-weight:800;margin:6px 0">Hiện số lượt trên vòng quay <label class="switch"><input type="checkbox" checked><span></span></label></div>
        <div class="row between" style="font-weight:800;margin:6px 0">Tự động lưu kết quả vào dây <label class="switch"><input type="checkbox" checked><span></span></label></div>
      </div>
    </div>
    <div class="card" style="text-align:center">
      <div class="pill-sub" style="display:inline-flex;margin-bottom:30px">Vòng Quay Hốt Hụi</div>
      <div class="wheel-box"><div class="wheel-pin">📍</div><canvas id="wheelCv" width="840" height="840" style="transform:rotate(${ws.rot}deg)"></canvas><button class="wheel-center" onclick="spin('${id}')">Quay</button></div>
      <div class="result-banner"><div class="pill-sub" style="display:inline-flex;font-size:22px">🎉 Kết quả hốt Kỳ ${k} 🎉</div><br><div class="name mt" id="wheelResult">${ws.result ? esc(memberName(S.chans.find(c => c.id === ws.result))) : '???'}</div></div>
    </div>
    <div>
      <div class="card">${cardH('📖', 'Hướng dẫn 2 chế độ')}
        <div style="font-weight:700;font-size:14px"><b style="color:var(--pink2)">Chế độ 1:</b> Chỉ quay các hụi viên đã đăng ký hốt. Mỗi chân sống = 1 tên trên vòng quay.<br><br><b style="color:var(--pink2)">Chế độ 2:</b> Quay tất cả hụi viên còn chân sống. Mỗi chân sống = 1 tên.</div></div>
      <div class="card mt tbl-wrap">${cardH('👥', 'Danh sách tham gia quay')}
        <table class="t"><tr>${ws.mode === 1 ? '<th>ĐK</th>' : ''}<th>Chân</th><th>Hụi viên</th></tr>
        ${(ws.mode === 1 ? song : pool).map(c => `<tr>${ws.mode === 1 ? `<td><input type="checkbox" ${ws.reg.has(c.id) ? 'checked' : ''} onchange="wheelReg('${id}','${c.id}',this.checked)"></td>` : ''}<td>${c.stt}</td><td>${esc(memberName(c))}</td></tr>`).join('')}
        <tr><td colspan="3" style="background:#fff1d6">Tổng cộng: <b>${Object.keys(byMember).length} người – ${pool.length} tên</b></td></tr></table>
      </div>
    </div>
  </div>
  <div class="card mt tbl-wrap">${cardH('🕘', 'Lịch sử vòng quay')}<table class="t"><tr><th>Kỳ</th><th>Ngày quay</th><th>Người trúng</th></tr>${history.map(x => `<tr><td>Kỳ ${x.k}</td><td>${fdate(x.date)}</td><td>${esc(memberName(S.chans.find(c => c.id === x.chanId)))}</td></tr>`).join('') || '<tr><td colspan="3" class="empty">Chưa có</td></tr>'}</table></div>
  <div class="bottom-bar footer-actions"><button class="btn btn-pink btn-lg" onclick="spin('${id}')">▶ Quay ngay</button><button class="btn btn-white" onclick="saveWheel('${id}')">💾 Lưu kết quả</button><button class="btn btn-white" onclick="soon('Lưu hình')">🖼️ Lưu hình</button><button class="btn btn-white" onclick="soon('Gửi qua Zalo')">💬 Gửi qua Zalo</button></div>
  </div>`;
};
window.wheelReg = (id, cid, on) => { const ws = wheelState[id]; on ? ws.reg.add(cid) : ws.reg.delete(cid); ws.result = null; render(true); };
function drawWheel(pool, ws) {
  const cv = $('#wheelCv'); if (!cv) return; const g = cv.getContext('2d'); const W = cv.width, r = W / 2;
  g.clearRect(0, 0, W, W);
  if (!pool.length) { g.fillStyle = '#f3eaff'; g.beginPath(); g.arc(r, r, r, 0, 7); g.fill(); return; }
  const n = pool.length, a = Math.PI * 2 / n;
  pool.forEach((c, i) => {
    g.beginPath(); g.moveTo(r, r); g.arc(r, r, r - 4, -Math.PI / 2 + i * a, -Math.PI / 2 + (i + 1) * a); g.closePath();
    g.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length]; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke();
    g.save(); g.translate(r, r); g.rotate(-Math.PI / 2 + (i + .5) * a); g.textAlign = 'right'; g.fillStyle = '#4a1185';
    g.font = `800 ${Math.max(34, Math.min(64, 640 / n))}px 'Baloo 2', Nunito, sans-serif`; g.fillText(memberName(c), r - 36, 14, r - 150); g.restore();
  });
}
window.spin = (id) => {
  const ws = wheelState[id]; const d = day(id); const song = daysChans(S, id).filter(c => !wonKy(S, c));
  const pool = ws.mode === 1 ? song.filter(c => ws.reg.has(c.id)) : song;
  if (!pool.length) return toast('⚠️ Không có ai trên vòng quay');
  if (ws.spinning) return;
  const idx = crypto.getRandomValues(new Uint32Array(1))[0] % pool.length; // ngẫu nhiên an toàn
  const seg = 360 / pool.length; const target = 360 - (idx + .5) * seg;
  ws.rot = ws.rot - (ws.rot % 360) + 360 * 6 + target; ws.spinning = true;
  const cv = $('#wheelCv'); cv.style.transform = `rotate(${ws.rot}deg)`; $('#wheelResult').textContent = '...';
  setTimeout(() => { ws.spinning = false; ws.result = pool[idx].id; $('#wheelResult').textContent = memberName(pool[idx]); toast(`🎉 Chúc mừng ${memberName(pool[idx])} trúng thăm!`); log('Quay thăm', `${d.ten} – kỳ ${doneKy(S, d) + 1} – trúng: ${memberName(pool[idx])} (chân ${pool[idx].stt})`); save(); }, 5100);
};
window.saveWheel = (id) => {
  const ws = wheelState[id]; if (!ws.result) return toast('⚠️ Chưa quay');
  const d = day(id); const k = doneKy(S, d) + 1; if (k > d.soKy) return toast('Dây đã hết kỳ');
  if (d.loai === 'gop' && k <= (d.kyCho || 0)) return toast(`⚠️ Hụi góp: phải góp đủ ${d.kyCho} kỳ mới được hốt`);
  S.kys.push({ id: uid('k'), dayId: id, k, chanId: ws.result, tham: d.loai === 'gop' ? 0 : (d.thamCD || 0), cach: 'quay', date: new Date().toISOString(), bids: [] });
  const rc = receiveOf(S, d, k, ws.result);
  log('Lưu kết quả quay', `${d.ten} – kỳ ${k} – ${memberName(S.chans.find(c => c.id === ws.result))} – nhận ${money(rc.net)}`);
  delete wheelState[id]; save(); toast(`💾 Đã lưu kỳ ${k} – thực nhận ${money(rc.net)}`); render();
};

/* ---- Công nợ & âm dương ---- */
let debtSel = null;
R.debt = (id) => {
  const d = day(id); const chans = daysChans(S, id);
  const mids = [...new Set(chans.map(c => c.memberId))];
  const rows = mids.map(mid => ({ m: member(mid), r: memberInDay(S, d, mid) }));
  const bal = r => r.debt > 0 ? 'am' : r.debt < 0 ? 'duong' : 'cb';
  const cAm = rows.filter(x => x.r.debt > 0), cDu = rows.filter(x => x.r.debt < 0);
  const sel = rows.find(x => x.m.id === debtSel) || rows[0];
  const totDuong = rows.reduce((a, x) => a + x.r.duong, 0), totAm = rows.reduce((a, x) => a + x.r.am, 0);
  return `${header('App Chủ Hụi', '⚖️ Công Nợ & Cân Bằng Âm Dương', 'Quản lý công nợ, đối soát và cân bằng âm dương của hụi viên')}
  <div class="wrap"><div class="grid" style="grid-template-columns:1fr 1.2fr">
    <div class="card">${cardH('👑', 'Thông tin dây hụi')}
      <div class="field"><label>Dây hụi:</label>${daySelect(id, '#/debt/')}</div>
      <div class="grid g2" style="gap:4px;font-weight:700"><div>Loại dây: <b>${loaiName(d)}</b></div><div>${gopLabel(d)}: <b>${money(d.gop)}</b></div><div>Số chân: <b>${d.soChan}</b></div><div>Kỳ đã khui: <b>${doneKy(S, d)} / ${d.soKy}</b></div></div>
    </div>
    <div class="card">${cardH('📊', 'Tổng quan công nợ dây')}
      <div class="grid g5" style="gap:8px">${mini('👥', 'bg-green', 'Tổng HV', rows.length, 'c-red')}${mini('✔', 'bg-green', 'Đủ tiền', rows.length - cAm.length - cDu.length, 'c-green')}${mini('⚠️', 'bg-orange', 'Còn nợ', `${cAm.length}<div style="font-size:12px">${money(cAm.reduce((a, x) => a + x.r.debt, 0))}</div>`, 'c-red')}${mini('⬆', 'bg-red', 'Đóng dư', `${cDu.length}<div style="font-size:12px">${money(-cDu.reduce((a, x) => a + x.r.debt, 0))}</div>`, 'c-red')}${mini('⚖️', 'bg-purple', 'Âm dương', `<span style="font-size:15px">${sMoney(totDuong - totAm)}</span>`, 'c-red')}</div>
    </div>
  </div>
  <div class="grid mt" style="grid-template-columns:1.6fr 1fr">
    <div class="card tbl-wrap">${cardH('👥', `Danh sách hụi viên (${rows.length})`)}
      <table class="t"><tr><th>STT</th><th>Tên hụi viên</th><th>Chân</th><th>Sống/Chết</th><th>Phải đóng</th><th>Đã đóng</th><th>Công nợ</th><th>Dương (sống)</th><th>Âm (chết)</th><th>Cân bằng</th></tr>
      ${rows.map((x, i) => `<tr class="${sel && x.m.id === sel.m.id ? 'hl' : ''}" style="cursor:pointer" onclick="debtSel='${x.m.id}';render()"><td>${i + 1}</td><td class="l">${esc(x.m.name)}</td><td>${x.r.chans.length}</td><td><span class="c-green">${x.r.song}</span>/<span class="c-red">${x.r.chet}</span></td><td>${money(x.r.due)}</td><td>${money(x.r.paid)}</td><td>${bal(x.r) === 'am' ? `<span class="tag r">Nợ ${money(x.r.debt)}</span>` : bal(x.r) === 'duong' ? `<span class="tag p">Dư ${money(-x.r.debt)}</span>` : '<span class="tag g">Đủ</span>'}</td><td class="c-green">${money(x.r.duong)}</td><td class="c-red">${money(x.r.am)}</td><td class="${x.r.balance < 0 ? 'c-red' : 'c-green'}">${sMoney(x.r.balance)}</td></tr>`).join('')}
      </table>
      <div style="font-size:13px;font-weight:700;color:#8a6aaa;padding:6px">Dương = tiền hụi viên đã góp vào các chân chưa hốt (hụi sống). Âm = tiền còn phải đóng các kỳ sau cho chân đã hốt (hụi chết). Cân bằng = Dương − Âm, tính riêng từng dây, không cộng lẫn giữa các dây.</div>
    </div>
    <div>
      ${sel ? `<div class="card">${cardH('👤', 'Chi tiết hụi viên')}
        <div style="font-family:'Baloo 2';font-weight:800;font-size:28px;color:var(--pink2)">${esc(sel.m.name)}</div><div style="font-weight:700">📞 ${esc(sel.m.phone)} – ${sel.r.chans.length} chân (chân ${sel.r.chans.map(c => c.stt).join(', ')})</div>
        <div class="pay-line"><span>🪙 Phải đóng tới kỳ ${doneKy(S, d)}</span><span>${money(sel.r.due)}</span></div>
        <div class="pay-line"><span>✅ Đã đóng</span><span>${money(sel.r.paid)}</span></div>
        <div class="pay-line"><span>👑 Đã hốt (thực nhận)</span><span>${money(sel.r.recv)}</span></div>
        <div class="pay-line"><span>📒 Công nợ</span><span class="${sel.r.debt > 0 ? 'c-red' : 'c-green'}">${money(sel.r.debt)}</span></div>
        <div class="pay-line"><span>⚖️ Cân bằng âm dương</span><span class="${sel.r.balance < 0 ? 'c-red' : 'c-green'}">${sMoney(sel.r.balance)}</span></div>
        <div class="grid g2 mt"><button class="btn btn-green" onclick="go('#/collect/${id}')">💵 Thu tiền</button><button class="btn btn-white" onclick="go('#/bill/${sel.m.id}')">🧾 Phiếu đóng hụi</button></div>
      </div>` : ''}
    </div>
  </div>
  <div class="tiles mt" style="grid-template-columns:repeat(6,1fr)">
    ${[['✏️', 'Điều chỉnh<br>công nợ', `partialPay('${id}',${Math.max(1, doneKy(S, d))})`], ['🔔', 'Nhắc nợ<br>hụi viên', "soon('Nhắc nợ hụi viên')"], ['🧾', 'Ghi nhận<br>thanh toán', `go('#/collect/${id}')`], ['🕘', 'Lịch sử<br>điều chỉnh', `showPayHistory('${id}')`], ['📗', 'Xuất Excel', `exportCSV('${id}')`], ['🖨️', 'In báo cáo', "soon('In / Lưu PDF')"]].map(([e, t, f]) => `<button class="tile sm" style="font-size:16px" onclick="${f}"><span class="em">${e}</span>${t}</button>`).join('')}
  </div></div>`;
};

/* ---- Hụi viên (tổng hợp theo người) ---- */
R.members = () => `${header('App Chủ Hụi', '👥 Quản Lý Hụi Viên', 'Hồ sơ hụi viên, theo dõi tất cả dây và công nợ')}
  <div class="wrap"><div class="card tbl-wrap">${cardH('👥', `Danh sách hụi viên (${S.members.length})`)}
    <div style="position:absolute;right:14px;top:12px"><button class="btn btn-green btn-sm" onclick="newMember()">＋ Thêm hụi viên</button></div>
    <table class="t"><tr><th>STT</th><th>Tên</th><th>SĐT</th><th>Số dây</th><th>Số chân</th><th>Sống</th><th>Chết</th><th>Công nợ</th><th>Phiếu</th></tr>
    ${S.members.map((m, i) => { let dc = 0, ch = 0, so = 0, de = 0; S.days.forEach(d => { const r = memberInDay(S, d, m.id); if (r.chans.length) { dc++; ch += r.chans.length; so += r.song; de += r.debt; } });
      return `<tr><td>${i + 1}</td><td class="l">${esc(m.name)}</td><td>${esc(m.phone)}</td><td>${dc}</td><td>${ch}</td><td class="c-green">${so}</td><td class="c-red">${ch - so}</td><td class="${de > 0 ? 'c-red' : ''}">${money(de)}</td><td><button class="btn btn-pink btn-sm" onclick="go('#/bill/${m.id}')">🧾 Phiếu đóng hụi</button></td></tr>`; }).join('')}
    </table></div></div>`;
window.newMember = () => { modal(`${cardH('👤', 'Thêm hụi viên')}<div class="field"><label>Tên</label><input class="inp" id="nm_n"></div><div class="field"><label>SĐT</label><input class="inp" id="nm_p"></div><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" onclick="if(!$('#nm_n').value.trim())return toast('Nhập tên');S.members.push({id:uid('m'),name:$('#nm_n').value.trim(),phone:$('#nm_p').value.trim()});log('Thêm hụi viên',$('#nm_n').value);save();closeModal();render()">✔ Lưu</button></div>`); };

/* ---- Phiếu đóng hụi (bill) ---- */
R.bill = (mid) => {
  const m = member(mid); if (!m) return R.members();
  const lines = []; let tot = { song: 0, chet: 0, duong: 0, am: 0, dong: 0, hot: 0, tham: 0, chan: 0 };
  S.days.forEach(d => {
    const r = memberInDay(S, d, mid); if (!r.chans.length) return;
    const k = doneKy(S, d); const ky = kyOf(S, d.id, k);
    let dong = Math.max(0, r.debt), hot = 0; r.chans.forEach(c => { if (ky && ky.chanId === c.id) hot += receiveOf(S, d, k, c.id).net; });
    const tham = d.loai === 'dau' && ky ? ky.tham : 0;
    const thamSong = tham * r.chans.filter(c => !wonKy(S, c)).length;
    lines.push({ d, k, ky, r, dong, hot, tham, thamSong });
    tot.song += r.song; tot.chet += r.chet; tot.duong += r.duong; tot.am += r.am; tot.dong += dong; tot.hot += hot; tot.tham += thamSong; tot.chan += r.chans.length;
  });
  const bank = S.banks.find(b => b.def) || S.banks[0];
  const net = tot.dong - tot.hot;
  const today = new Date();
  return `<div class="hdr" style="height:90px"><button class="back" onclick="history.back()">←</button><div class="titles"><div class="pill-title">🧾 Phiếu Đóng Hụi</div></div></div>
  <div class="wrap">
  <div class="bill" id="billBox">
    <div class="row" style="align-items:flex-start">
      <img src="assets/acct_girl.jpg" style="width:230px;border-radius:20px">
      <div style="flex:1;text-align:center">
        <div class="shop">👑 ${esc(S.owner.shop)} 💜</div>
        <div style="font-weight:800">🏠 Địa chỉ: ${esc(S.owner.address)} &nbsp; 📞 Điện thoại: ${esc(S.owner.phone)}</div>
        <h1 class="mt">💗 PHIẾU ĐÓNG HỤI</h1>
        <div class="row mt" style="justify-content:center;gap:16px"><div class="pill-note" style="font-size:20px">👤 Hụi viên: <b style="color:#c2185b;font-size:26px">${esc(m.name.toUpperCase())}</b></div><div class="pill-note" style="font-size:18px">📅 Ngày ${today.getDate()} tháng ${today.getMonth() + 1} năm ${today.getFullYear()}</div></div>
      </div>
    </div>
    <div class="grid mt" style="grid-template-columns:repeat(8,1fr);gap:6px">
      ${mini('👑', 'bg-orange', 'Số dây', lines.length, 'c-red')}${mini('👥', 'bg-purple', 'Số chân', tot.chan, 'c-red')}${mini('✖', 'bg-red', 'Chết', tot.chet, 'c-red')}${mini('💜', 'bg-purple', 'Sống', tot.song, 'c-purple')}
      ${mini('🪙', 'bg-orange', 'Hụi sống (Dương)', `<span style="font-size:16px">${money(tot.duong)}</span>`, 'c-green')}${mini('🪙', 'bg-orange', 'Hụi chết (Âm)', `<span style="font-size:16px">${money(tot.am)}</span>`, 'c-red')}
      ${mini('⚖️', 'bg-purple', 'Cân bằng', `<span style="font-size:16px">${sMoney(tot.duong - tot.am)}</span>`, tot.duong - tot.am < 0 ? 'c-red' : 'c-green')}${mini('📈', 'bg-green', 'Thăm sống', `<span style="font-size:16px">${money(tot.tham)}</span>`, 'c-blue')}
    </div>
    <div class="tbl-wrap"><table class="t mt"><tr><th>#</th><th>Dây hụi</th><th>Số tiền (kỳ đóng)</th><th>Kỳ (đã khui/tổng)</th><th>Ngày khui</th><th>Thăm</th><th>Chết</th><th>Sống</th><th>Tiền đóng</th><th>Tiền hốt</th><th>Ghi chú</th></tr>
      ${lines.map((l, i) => `<tr><td>${i + 1}</td><td class="l">👑 ${esc(l.d.ten)}</td><td>${money(l.d.gop)}<div style="font-size:11px">(K1: ${fdate(l.d.batDau)})</div></td><td>${l.k} / ${l.d.soKy}<div style="font-size:11px">(${l.r.chans.length}p)</div></td><td>${l.ky ? fdate(l.ky.date) : '—'}</td><td>${l.tham ? money(l.thamSong) + `<div style="font-size:11px;color:var(--blue)">(${money(l.tham)})</div>` : ''}</td><td class="c-red">${l.r.chet || ''}</td><td class="c-green">${l.r.song || ''}</td><td class="c-red">${money(l.dong)}</td><td class="c-green">${l.hot ? money(l.hot) : ''}</td><td style="font-size:12px">${l.ky && l.r.chans.some(c => c.id === l.ky.chanId) ? 'Hốt kỳ này' : ''}</td></tr>`).join('') || '<tr><td colspan="11" class="empty">Hụi viên chưa tham gia dây nào</td></tr>'}
      <tr><td colspan="5" style="font-family:'Baloo 2';font-size:24px;color:var(--p2);background:#fbeaff">CỘNG</td><td style="background:#fbeaff">${money(tot.tham)}</td><td colspan="2" style="background:#fbeaff"></td><td class="c-red" style="background:#fbeaff">${money(tot.dong)}</td><td class="c-green" style="background:#fbeaff">${money(tot.hot)}</td><td style="background:#fbeaff"></td></tr>
    </table></div>
    <div class="total"><div style="font-family:'Baloo 2';font-weight:800;font-size:26px;color:var(--p2)">🪙 ${net >= 0 ? 'TỔNG SỐ TIỀN HỤI VIÊN PHẢI ĐÓNG' : 'CHỦ HỤI TRẢ CHO HỤI VIÊN'}<br><span style="color:#c2185b">${esc(m.name.toUpperCase())}</span></div><div class="amt">${money(Math.abs(net))}</div></div>
    <div class="row mt" style="justify-content:center;gap:20px">
      <div style="text-align:center;font-weight:800;color:var(--p2)">Quét mã QR để chuyển khoản<br><canvas class="qr" id="qrCv" width="140" height="140"></canvas><div style="font-size:11px;color:#999">(QR minh họa – bản chính tạo VietQR thật)</div></div>
      <div class="pill-note" style="font-size:20px;text-align:center;padding:14px 26px">Ngân hàng ${esc(bank.bank)}<br>${esc(bank.holder)}<br><b>${esc(bank.no)}</b></div>
    </div>
    <div class="pill-note mt" style="text-align:center">📌 <b style="color:var(--red)">Lưu ý:</b> Vui lòng chuyển đúng số tiền và ghi nội dung: <b>${esc(m.name.toUpperCase())} + Kỳ + Tên dây</b><br>Cảm ơn bạn đã đồng hành cùng ${esc(S.owner.shop)} 💜</div>
  </div>
  <div class="bottom-bar footer-actions"><button class="btn btn-pink" onclick="soon('In / Lưu PDF')">🖨️ In / Lưu PDF</button><button class="btn btn-white" onclick="soon('Lưu hình')">🖼️ Lưu hình</button><button class="btn btn-white" onclick="soon('Gửi qua Zalo')">💬 Gửi qua Zalo</button><button class="btn btn-white" onclick="soon('Link xem bill có mã xác minh')">🔗 Tạo link xem bill</button></div>
  </div>`;
};
function drawFakeQR() { const cv = $('#qrCv'); if (!cv) return; const g = cv.getContext('2d'); const n = 25, s = cv.width / n; let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.width); g.fillStyle = '#222';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (rnd() > .52) g.fillRect(x * s, y * s, s, s);
  [[0, 0], [n - 7, 0], [0, n - 7]].forEach(([x, y]) => { g.fillStyle = '#222'; g.fillRect(x * s, y * s, 7 * s, 7 * s); g.fillStyle = '#fff'; g.fillRect((x + 1) * s, (y + 1) * s, 5 * s, 5 * s); g.fillStyle = '#222'; g.fillRect((x + 2) * s, (y + 2) * s, 3 * s, 3 * s); });
  g.fillStyle = '#fff'; g.beginPath(); g.arc(cv.width / 2, cv.width / 2, 14, 0, 7); g.fill(); g.font = '20px sans-serif'; g.textAlign = 'center'; g.fillText('💗', cv.width / 2, cv.width / 2 + 7); }

/* ---- Tài khoản / bản quyền / cài đặt ---- */
R.account = () => `<div style="position:relative"><img src="assets/acct_girl.jpg" style="width:100%;max-height:300px;object-fit:cover;object-position:left;border-radius:0 0 30px 30px"><button class="back" onclick="history.back()">←</button>
  <div style="position:absolute;right:30px;top:60px" class="card"><div style="font-family:'Baloo 2';font-weight:800;font-size:34px;color:var(--p2)">Xin chào bạn!</div><div style="font-weight:800">📱 Số điện thoại: ${esc(S.owner.phone)}</div></div></div>
  <div class="wrap">${[['👤', 'bg-pink', 'Thông tin cá nhân', 'Tên hiển thị, ảnh đại diện'], ['📱', 'bg-blue', 'Đổi số điện thoại', 'Xác minh số mới bằng OTP'], ['🔒', 'bg-orange', 'Đổi mật khẩu', 'Cập nhật mật khẩu đăng nhập'], ['🛡️', 'bg-green', 'Bảo mật tài khoản', 'OTP và xác minh thiết bị'], ['💻', 'bg-blue', 'Thiết bị đã đăng nhập', 'Xem và đăng xuất thiết bị khác'], ['👑', 'bg-purple', 'Bản quyền ứng dụng', 'Xem trạng thái FREE / PRO', "go('#/license')"]]
    .map(([e, bg, t, s, f]) => `<div class="card mt row" style="cursor:pointer" onclick="${f || `soon('${t}')`}"><div class="stat" style="border:none;box-shadow:none;background:none;padding:0"><div class="bub ${bg}">${e}</div></div><div style="flex:1"><div style="font-family:'Baloo 2';font-weight:800;font-size:24px">${t}</div><div style="font-weight:700">${s}</div></div><span style="font-size:30px;color:var(--p2)">›</span></div>`).join('')}
  <div class="bottom-bar"><button class="btn btn-pink btn-lg" onclick="localStorage.removeItem('hui_login');go('#/login')">⇥ ĐĂNG XUẤT</button></div></div>`;
R.license = () => `${header('Bản quyền ứng dụng', '', 'Một số điện thoại – Sử dụng được cả 2 ứng dụng')}
  <div class="wrap"><div class="grid g2">
    <div class="card"><div class="row"><img src="assets/icon_chu.jpg" style="width:110px;border-radius:24px"><div><div style="font-family:'Baloo 2';font-weight:800;font-size:32px;color:var(--p2)">App Chủ Hụi</div><div style="font-weight:700">Quản lý dây hụi, hụi viên, thu chi và bill</div></div></div>
      <div class="pill-note mt" style="text-align:center;font-size:22px;color:var(--green2)">✅ ${S.plan === 'PRO' ? 'PRO (Đã mua)' : 'FREE (Dùng thử 5 ngày)'}</div>
      ${['Tạo và quản lý dây hụi không giới hạn', 'Quản lý hụi viên, thu chi, công nợ', 'Gửi bill, thông báo tự động', 'Vòng quay hốt hụi, bốc thăm', 'Xuất Excel, thống kê chi tiết'].map(x => `<div class="list-item">✅ ${x}</div>`).join('')}
      <div class="bottom-bar"><button class="btn btn-white" onclick="S.plan=S.plan==='PRO'?'FREE':'PRO';save();render();toast('Demo: chuyển sang '+S.plan)">🔄 (Demo) Đổi FREE ⇄ PRO</button></div></div>
    <div class="card"><div class="row"><img src="assets/icon_vien.jpg" style="width:110px;border-radius:24px"><div><div style="font-family:'Baloo 2';font-weight:800;font-size:32px;color:var(--blue)">App Hụi Viên</div><div style="font-weight:700">Theo dõi dây hụi, lịch đóng và công nợ</div></div></div>
      <div class="pill-note mt" style="text-align:center;font-size:22px;color:#e07b00">👑 FREE (Chưa mua)</div>
      ${['Xem thông tin các dây hụi đang tham gia', 'Xem lịch đóng và số tiền cần đóng', '🔒 Nhắc lịch đóng tự động (chỉ PRO)', '🔒 Xem chi tiết công nợ (chỉ PRO)'].map(x => `<div class="list-item">${x[0] === '🔒' ? '' : '✅ '}${x}</div>`).join('')}
      <div class="bottom-bar"><button class="btn btn-pink" onclick="soon('App Hụi Viên')">👑 Mua PRO App Hụi Viên</button></div></div>
  </div>
  <div class="card mt"><b>ℹ️ Lưu ý:</b> 1 số điện thoại dùng cả 2 app • Bản quyền 2 app riêng biệt • Mua PRO app nào chỉ mở khóa app đó. (Bản demo: bản quyền chỉ mô phỏng – bản chính kiểm tra tại máy chủ.)</div></div>`;
R.settings = () => `${header('App Chủ Hụi', '⚙️ Cài Đặt Ứng Dụng')}
  <div class="wrap"><div class="card">${cardH('🏠', 'Thông tin chủ hụi (hiện trên bill)')}
    <div class="field"><label>Tên tiệm hụi</label><input class="inp" id="s_shop" value="${esc(S.owner.shop)}"></div>
    <div class="field"><label>Điện thoại</label><input class="inp" id="s_phone" value="${esc(S.owner.phone)}"></div>
    <div class="field"><label>Địa chỉ</label><input class="inp" id="s_addr" value="${esc(S.owner.address)}"></div>
    ${cardH('🏦', 'Tài khoản nhận tiền mặc định')}
    <div class="field"><label>Ngân hàng</label><input class="inp" id="s_bank" value="${esc(S.banks[0].bank)}"></div>
    <div class="field"><label>Số tài khoản</label><input class="inp" id="s_no" value="${esc(S.banks[0].no)}"></div>
    <div class="field"><label>Chủ tài khoản</label><input class="inp" id="s_holder" value="${esc(S.banks[0].holder)}"></div>
    <div class="bottom-bar"><button class="btn btn-pink" onclick="Object.assign(S.owner,{shop:$('#s_shop').value,phone:$('#s_phone').value,address:$('#s_addr').value});Object.assign(S.banks[0],{bank:$('#s_bank').value,no:$('#s_no').value,holder:$('#s_holder').value});log('Sửa cài đặt','');save();toast('✔ Đã lưu cài đặt')">💾 Lưu cài đặt</button>
    <button class="btn btn-white" onclick="askConfirm('Xóa toàn bộ dữ liệu và nạp lại dữ liệu mẫu?',()=>{localStorage.removeItem('hui_demo_v1');load();toast('Đã nạp lại dữ liệu mẫu');go('#/home')})">♻️ Nạp lại dữ liệu mẫu</button></div>
  </div></div>`;

/* ---- Xuất dữ liệu ---- */
window.exportCSV = (dayId) => {
  const ds = dayId ? [day(dayId)] : S.days; const rows = [['Dây', 'Chân', 'Hụi viên', 'SĐT', 'Đã đóng', 'Công nợ', 'Trạng thái']];
  ds.forEach(d => daysChans(S, d.id).forEach(c => { const s = chanStats(S, d, c); const m = member(c.memberId); rows.push([d.ten, c.stt, m.name, m.phone, s.paid, s.debt, s.song ? 'Sống' : 'Chết kỳ ' + s.won]); }));
  const csv = '﻿' + rows.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'danh-sach-hui.csv'; a.click(); toast('📗 Đã xuất file Excel (CSV)');
};
window.exportData = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = 'sao-luu-hui.json'; a.click(); toast('☁️ Đã tải file sao lưu'); };

/* ---------------- ROUTER ---------------- */
function render(keepFocus) {
  const h = location.hash.replace(/^#\/?/, '') || 'home';
  const [name, arg] = h.split('/');
  if (!localStorage.getItem('hui_login') && name !== 'login') { location.hash = '#/login'; return; }
  const fn = R[name] || R.home;
  const focusId = keepFocus && document.activeElement && document.activeElement.tagName === 'INPUT' ? document.activeElement : null;
  const pos = focusId ? focusId.selectionStart : 0; const ph = focusId && focusId.placeholder;
  $('#app').innerHTML = fn(arg);
  if (ph) { const el = $$('input').find(i => i.placeholder === ph); if (el) { el.focus(); el.setSelectionRange(pos, pos); } }
  $$('table.t').forEach(t => { if (!t.parentElement.classList.contains('scroll')) { const w = document.createElement('div'); w.className = 'scroll'; t.before(w); w.appendChild(t); } });
  drawFakeQR();
  if (name === 'hot' && hotState[arg]?.endAt) startBidTimer(arg);
}
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
load(); render();
