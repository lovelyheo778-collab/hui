/* ====== DEMO APP CHỦ HỤI — dữ liệu lưu trên trình duyệt (localStorage) ====== */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// 🔠 cỡ chữ (lưu riêng từng máy)
const CO_CHU = [['nho', 'Nhỏ', 14], ['vua', 'Vừa', 17], ['lon', 'Lớn', 20], ['rlon', 'Rất lớn', 23]];
if (!localStorage.getItem('hui_cochu_lon')) { if (localStorage.getItem('hui_cochu') !== 'rlon') localStorage.setItem('hui_cochu', 'lon'); localStorage.setItem('hui_cochu_lon', '1'); } // đổi 1 lần: mọi máy đang xài chuyển sang chữ Lớn (Rất lớn giữ nguyên), sau đó ai chọn lại cỡ khác thì giữ
const apCoChu = () => { document.documentElement.dataset.cochu = localStorage.getItem('hui_cochu') || 'lon'; }; apCoChu();
window.datCoChu = k => { localStorage.setItem('hui_cochu', k); apCoChu(); render(); toast('🔠 Cỡ chữ: ' + CO_CHU.find(x => x[0] === k)[1]); };
const money = n => (n < 0 ? '-' : '') + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); // chỉ ghi số tiền, không chữ đ
const sMoney = n => (n > 0 ? '+' : '') + money(n);
const IN_APP = /Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|TikTok/i.test(navigator.userAgent);
let knT = 0; function ketNoiLau() { if (knT) return; const t0 = Date.now(); knT = setInterval(() => { if (fbReady) { clearInterval(knT); return; } const el = $('#ketNoiLau'); if (!el || Date.now() - t0 < (IN_APP ? 3500 : 8000)) return;
  el.innerHTML = `<div class="f-note" style="margin-top:12px;text-align:left;font-size:14.5px;line-height:1.5">${IN_APP ? '⚠️ Bạn đang mở link <b>trong Zalo / Messenger</b> – trình duyệt này hay bị kẹt.<br>👉 Bấm nút <b>•••</b> (hoặc ⋮) góc trên → chọn <b>Mở bằng trình duyệt</b> / <b>Mở trong Safari</b>.' : '⚠️ Kết nối lâu hơn bình thường. Kiểm tra mạng (Wi-Fi / 4G) rồi bấm Thử lại.'}</div>
    <button class="btn btn-pink" style="width:100%;margin-top:10px" onclick="location.reload()">🔄 Thử lại</button><button class="btn btn-white" style="width:100%;margin-top:8px" onclick="navigator.clipboard&&navigator.clipboard.writeText(location.href.split('#')[0]).then(()=>toast('✔ Đã chép link – dán vào Safari / Chrome'))">📋 Chép link để mở bằng Safari / Chrome</button>`; clearInterval(knT); }, 500); }
const parseMoney = s => parseInt(String(s).replace(/[^\d-]/g, '') || '0', 10);
const pad = n => String(n).padStart(2, '0');
const fdate = d => { d = new Date(d); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
const ftime = d => { d = new Date(d); return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
const uid = p => p + Math.random().toString(36).slice(2, 8);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Màu theo loại dây: đấu đỏ, góp xanh lá, xếp kỳ xanh dương đậm, thăm cố định tím, hốt kỳ 1 đen, tùy chỉnh cam
const LOAI_MAU = { dau: '#d32f2f', gop: '#2e7d32', codinh: '#0d2c8c', botham: '#7b1fa2', hotky1: '#111111', tuychinh: '#ef6c00' };
const LOAI_DOT = { dau: '🔴', gop: '🟢', codinh: '🔵', botham: '🟣', hotky1: '⚫', tuychinh: '🟠' };
const mauDay = d => LOAI_MAU[d.loai] || '#6a1b9a';
const loaiTag = d => `<span class="tag" style="background:${mauDay(d)};color:#fff;border-color:${mauDay(d)}">${loaiName(d)}</span>`;
const tenDay = d => `<b style="color:${mauDay(d)}">${esc(d.ten)}</b>`;
const LOAI = { gop: 'Hụi góp', dau: 'Hụi đấu', codinh: 'Hụi xếp kỳ', botham: 'Hụi thăm cố định', hotky1: 'Hụi hốt kỳ 1 (HK1)', tuychinh: 'Loại hụi tùy chỉnh' };
const CHUKY = { ngay: 'Hụi ngày', tuan: 'Hụi tuần', thang: 'Hụi tháng' };
const CHUKY_OPTS = [['ngay', 'Hằng ngày'], ['2ngay', '2 ngày khui 1 lần'], ['3ngay', '3 ngày khui 1 lần'], ['4ngay', '4 ngày khui 1 lần'], ['5ngay', '5 ngày khui 1 lần'], ['7ngay', '7 ngày khui 1 lần'], ['10ngay', '10 ngày khui 1 lần'], ['15ngay', '15 ngày khui 1 lần'], ['20ngay', '20 ngày khui 1 lần'], ['30ngay', '30 ngày khui 1 lần'], ['thang', '1 tháng khui 1 lần'], ['tuychon', 'Tự nhập số ngày'], ['ngaythang', 'Ngày cố định trong tháng']];
const CHUKY_OLD = { ngay2: 'Ngày/2 lần', ngay3: 'Ngày/3 lần', ngay4: 'Ngày/4 lần', tuan: 'Tuần', tuan2: 'Tuần/2 lần', tuan3: 'Tuần/3 lần', thang2: 'Tháng/2 lần', thang3: 'Tháng/3 lần', '2ngay': '2 ngày', '3ngay': '3 ngày', '4ngay': '4 ngày' };
const chuKyName = d => d.chuKy === 'tuychon' ? `${d.soNgay || 1} ngày khui 1 lần` : d.chuKy === 'ngaythang' ? `Ngày ${d.ngayKhui || '?'} hằng tháng` : (CHUKY_OPTS.find(x => x[0] === d.chuKy)?.[1] || CHUKY_OLD[d.chuKy] || '');
const perLan = c => ({ ngay2: 2, ngay3: 3, ngay4: 4 }[c] || 1);
const LOAI_INFO = {
  dau: ['⚖️', 'Hụi đấu', 'Thành viên đấu giá để hốt hụi'],
  gop: ['👛', 'Hụi góp', 'Góp tiền theo kỳ'],
  codinh: ['📅', 'Hụi xếp kỳ', 'Chủ hụi xếp sẵn người hốt từng kỳ'],
  botham: ['🎟️', 'Hụi thăm cố định', 'Đăng ký mức thăm, quay chọn người hốt'],
  hotky1: ['👑', 'Hụi hốt kỳ 1 (HK1)', 'Giao tiền hốt ngay kỳ 1, góp hằng ngày'],
  tuychinh: ['⚙️', 'Hụi tùy chỉnh', 'Tự đặt tên loại và cách tính']
};
const loaiTen = d => d.loai === 'dau' ? 'Hụi đấu' : d.loai === 'gop' ? 'Góp ' + ({ dau: 'đấu', xepky: 'xếp kỳ', thamcd: 'thăm cố định', botham: 'bốc thăm' }[hotMode(d)] || 'xếp kỳ') : d.loai === 'tuychinh' && d.tenLoai ? d.tenLoai : (LOAI_INFO[d.loai] || [])[1] || d.loai; // tên loại hụi ngắn gọn cho bảng gửi hụi viên
const gopLabel = d => d.loai === 'hotky1' ? 'Góp/ngày' : d.loai === 'gop' ? 'Tiền góp/kỳ' : 'Tiền hụi';
const MAU_AM = ['#cfcad8', '#f4a3a3', '#ffd27a', '#9fd3ff', '#b8e6a8', '#d7b4ff', '#8c8c8c'];
const GOPHOT = [['xepky', 'Cố định xếp kỳ', 'Chủ hụi xếp sẵn người hốt từng kỳ, không quay, không đấu'], ['thamcd', 'Thăm cố định', '1 người đăng ký thì hốt luôn; từ 2 người quay người đăng ký; không ai đăng ký quay tất cả chân sống'], ['dau', 'Đấu', 'Hụi viên đấu giá để giành quyền hốt']];
const GOPHOT_NAME = { xepky: 'Cố định xếp kỳ', botham: 'Thăm cố định', thamcd: 'Thăm cố định', dau: 'Đấu' };
const BUOI = { sang: '☀️ Sáng', chieu: '🌤️ Chiều' };

/* ---------------- STORE ---------------- */
let S;
let HOTRO = null; // quản lý đang vào sửa dữ liệu của 1 chủ hụi: { uid, ten, unsub }
const ownUid = () => HOTRO ? HOTRO.uid : fbUser.uid;
function save() { if (!HOTRO) { localStorage.setItem('hui_demo_v1', JSON.stringify(S)); localStorage.setItem('hui_dirty', String(Date.now())); if (!navigator.onLine && CLOUD) localStorage.setItem('hui_off_n', String((+localStorage.getItem('hui_off_n') || 0) + 1)); } cloudPush(); netBar(); } // hui_dirty: còn thay đổi chưa lên máy chủ → không để bản cũ trên máy chủ ghi đè
function load() {
  try { S = JSON.parse(localStorage.getItem('hui_demo_v1')); } catch (e) { S = null; }
  if (!S || !S.v) { S = seed(); localStorage.setItem('hui_demo_v1', JSON.stringify(S)); }
  fixS();
}
function fixS() {
  if (!window.HV && S.owner && !S.owner.tet27) { S.owner.billTheme = 'tethong'; S.owner.tet27 = 1; } // 🧧 mặc định Tết hồng cho mọi tài khoản (1 lần – sau đó tự đổi được)
  if (!window.HV && S.pays && S.bills) { const ok = new Set(S.bills.filter(b => !b.huy && b.xnGiao).map(b => b.xnGiao)), mo = S.pays.filter(p => p.note === 'Trừ vào tiền hốt' && !ok.has(p.t)); // sửa lỗi cũ: phiếu giao đã hủy (xóa kỳ) nhưng tiền đóng "trừ vào tiền hốt" còn treo → hoàn lại
    if (mo.length) { S.pays = S.pays.filter(p => !mo.includes(p)); S.logs = S.logs || []; S.logs.unshift({ t: Date.now(), who: 'Hệ thống', action: 'Hoàn tiền trừ vào tiền hốt', detail: `${mo.length} lần đóng thuộc phiếu giao đã hủy – ${mo.reduce((a, p) => a + p.amount, 0).toLocaleString('vi-VN')} trở về chưa đóng` }); } }
  S.days.forEach(d => { d.buoi = [...new Set((d.buoi || []).map(b => b === 'toi' ? 'chieu' : b))]; if (!d.buoi.length) d.buoi = ['sang']; if (d.loai === 'hotky1') d.thucNhan = hk1Tong(d) - hk1Thao(d) - (d.tienDan || 0); }); // chỉ còn buổi sáng / chiều
}
function log(action, detail) { S.logs.unshift({ t: Date.now(), who: S.owner.name, action, detail }); }

function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function kyDate(day, k) {
  if (day.lich && day.lich[k]) return new Date(day.lich[k] + 'T00:00');
  const st = new Date(day.batDau);
  const c = day.chuKy, i = k - 1;
  if (c === 'tuychon') return addDays(st, i * Math.max(1, day.soNgay || 1));
  if (c === 'ngaythang') return ngayThang(day, k);
  if (/^ngay[234]$/.test(c)) return addDays(st, Math.floor(i / perLan(c)));
  const m = c.match(/^(\d+)ngay$/); if (m) return addDays(st, i * +m[1]);
  if (c === 'tuan') return addDays(st, i * 7);
  if (/^tuan[23]$/.test(c)) { const n = +c[4]; return addDays(st, Math.floor(i / n) * 7 + Math.round((i % n) * 7 / n)); }
  if (/^thang/.test(c)) { const n = +(c[5] || 1); const x = new Date(st); x.setMonth(x.getMonth() + Math.floor(i / n)); return addDays(x, Math.round((i % n) * 30 / n)); }
  return addDays(st, i);
}

function ngayThang(day, k) {
  // khui vào các ngày cố định trong tháng, VD "5, 20". Tháng thiếu ngày (29–31): lùi về ngày cuối tháng hoặc dời sang ngày 1 tháng sau
  const st = new Date(day.batDau); st.setHours(0, 0, 0, 0);
  const ds = String(day.ngayKhui || st.getDate()).split(/[^\d]+/).map(Number).filter(n => n >= 1 && n <= 31).sort((a, b) => a - b);
  const list = ds.length ? [...new Set(ds)] : [st.getDate()];
  let y = st.getFullYear(), mo = st.getMonth(), n = 0, guard = 0;
  while (guard++ < 2000) {
    const last = new Date(y, mo + 1, 0).getDate();
    for (const dd of list) {
      let x = dd <= last ? new Date(y, mo, dd) : day.thieuNgay === 'sau' ? new Date(y, mo + 1, 1) : new Date(y, mo, last);
      if (x >= st && ++n === k) return x;
    }
    if (++mo > 11) { mo = 0; y++; }
  }
  return st;
}
function emptyS() { const x = seed(); return Object.assign(x, { owner: { name: 'Chủ hụi', shop: 'TIỆM HỤI CỦA TÔI', phone: '', address: '' }, members: [], days: [], chans: [], kys: [], pays: [], logs: [], bills: [] }); } // tài khoản mới: dữ liệu trống
function seed() {
  const names = [['Ngọc Anh', '0974.xxx.299'], ['Mai Thảo', '0903.xxx.568'], ['Kim Ngân', '0987.xxx.439'], ['Thùy Linh', '0932.xxx.771'], ['Thanh Trúc', '0909.xxx.120'], ['Bảo Vy', '0976.xxx.654'], ['Hồng Nhung', '0914.xxx.330'], ['Diễm My', '0988.xxx.901'], ['Thu Hà', '0935.xxx.678'], ['Yến Nhi', '0972.xxx.456'], ['Ruby', '0933.xxx.188'], ['Hương', '0368.xxx.555']];
  const s = { v: 1, owner: { name: 'Chủ hụi Demo', shop: 'HỤI MINI DEMO', phone: '09xx xxx xxx', address: 'Cần Thơ' },
    banks: [{ id: 'b1', bank: 'MB', no: '1234 5678 9999', holder: 'NGUYEN VAN A', def: true }],
    members: [], days: [], chans: [], kys: [], pays: [], logs: [], plan: 'PRO' };
  names.forEach(([n, p]) => s.members.push({ id: uid('m'), name: n, phone: p, joined: '2026-12-01' }));
  const mk = (o) => { const d = Object.assign({ id: uid('d'), kieuThao: 'khihot', gioKhui: ['08:00'], hoaHong: 0, phiThamGia: 0, buoc: 10000, giaSan: 0, tienDan: 0, trangThai: 'chay', quyDinh: 'Đóng hụi đúng hạn, trước 20h mỗi ngày.\nĐấu 1 phút, không ngưng giữa chừng để canh giờ.', bankId: 'b1' }, o); s.days.push(d); return d; };
  const d1 = mk({ ten: 'Dây N100', ma: 'N100', loai: 'dau', chuKy: 'ngay', soChan: 15, soKy: 15, gop: 100000, hoaHong: 10000, giaSan: 10000, buoc: 10000, buoi: ['sang'], batDau: '2026-12-01' });
  const d2 = mk({ ten: 'Dây N200', ma: 'N200', loai: 'gop', chuKy: 'ngay', soChan: 10, soKy: 10, gop: 200000, hoaHong: 20000, buoi: ['chieu'], batDau: '2026-12-05' });
  const d3 = mk({ ten: 'Dây tuần N1tr', ma: 'T1TR', loai: 'dau', chuKy: '7ngay', soChan: 10, soKy: 10, gop: 1000000, hoaHong: 50000, giaSan: 50000, buoc: 20000, buoi: ['chieu'], batDau: '2026-11-15' });
  const d4 = mk({ ten: 'Dây tháng 2tr', ma: 'T2TR', loai: 'codinh', chuKy: 'thang', soChan: 8, soKy: 8, gop: 2000000, hoaHong: 100000, buoi: ['chieu'], batDau: '2026-10-01', trangThai: 'tamdung' });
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
const thaoChan = d => d.thaoDV === 'pt' ? Math.round(d.gop * (d.thaoPt || 0) / 100) : (d.hoaHong || 0); // thảo 1 chân
const thaoK1 = (d, k) => d.loai !== 'hotky1' && d.kieuThao === 'ky1' && k === 1 ? thaoChan(d) : 0; // thu thảo kỳ 1 (mọi loại dây): mỗi chân sống chưa hốt đóng thêm thảo, người hốt kỳ 1 trừ thảo chân mình
function dueOf(s, day, chan, k) {
  if (day.loai === 'hotky1') return day.gop; // HK1: người hốt rồi → đóng chết đủ tiền góp mỗi ngày
  const w = wonKy(s, chan);
  if (w === k) return 0;
  if (w && w < k) return day.gop;
  const ky = kyOf(s, day.id, k);
  return day.gop - (ky ? ky.tham : thamMD(day, k)) + thaoK1(day, k);
}
const isDau = d => d.loai === 'dau' || (d.loai === 'tuychinh' && d.congThuc === 'dau');
const isGD = d => d.loai === 'tuychinh' && d.congThuc === 'giaidoan';
const gdSong = (d, k) => { const g = (d.giaiDoan || []).find(x => k >= x.tu && k <= x.den); return g ? g.song : null; };
const thamMD = (d, k) => isGD(d) ? (() => { if (k == null) k = Math.min(d.soKy, (typeof S !== 'undefined' && S && S.kys ? doneKy(S, d) : 0) + 1); const sg = gdSong(d, k); return sg != null ? Math.max(0, d.gop - sg) : (d.thamCD || 0); })() : isDau(d) ? 0 : d.loai === 'gop' ? (d.cachHot === 'dau' ? 0 : (d.thamCD || 0)) : (d.thamCD || 0);
const LUAT0 = { phat: 100000, passSau: 3, passPct: 10, matThao: true };
const luat = () => Object.assign({}, LUAT0, S.owner.luat || {});
const mucPhat = () => luat().phat;
const phatDay = d => d.phatTre === 1 ? mucPhat() : (d.phatTre ?? (d.loai === 'hotky1' ? mucPhat() : 0)); // tiền phạt chủ hụi nhập cho dây (1 = dữ liệu cũ: theo mức chung)
const coPhat = d => d.loai === 'hotky1' || ((d.loai === 'gop' || d.loai === 'codinh') && phatDay(d) > 0);
function paidOf(s, chanId, k) { return s.pays.filter(p => p.chanId === chanId && (k == null || p.k === k)).reduce((a, p) => a + p.amount, 0); }
// Thảo: 'd' = số tiền chủ hụi quy định · 'pt' = % tổng tiền hụi · 'chan' = cố định trên mỗi chân
function thaoOf(d, total, n) { const dv = d.thaoDV || 'd'; if (dv === 'pt') return Math.round(total * (d.thaoPt || 0) / 100); if (dv === 'chan') return (d.hoaHong || 0) * n; return d.hoaHong || 0; }
const thaoDVTxt = d => d.thaoDV === 'pt' ? `${d.thaoPt || 0}% tổng tiền hụi` : d.thaoDV === 'chan' ? `${money(d.hoaHong)}/chân` : money(d.hoaHong);
const hk1Ngay = d => d.gop - (d.thamCD || 0); // HK1: thăm trừ mỗi ngày
const hk1Tong = d => (d.soPhan || 1) * hk1Ngay(d) * d.soKy;
const hk1Thao = d => thaoOf(d, hk1Tong(d), d.soPhan || 1);
function receiveOf(s, day, k, chanId, thamOverride) {
  // tiền người hốt nhận ở kỳ k
  const chans = daysChans(s, day.id);
  let total = 0, nDong = 0;
  chans.forEach(c => {
    if (c.id === chanId) return; nDong++;
    const w = wonKy(s, c);
    if (w && w < k) total += day.gop;
    else total += day.gop - (thamOverride ?? (kyOf(s, day.id, k)?.tham ?? thamMD(day, k)));
  });
  const hh = (chans.find(c => c.id === chanId) || {}).mienThao ? 0 : day.kieuThao === 'ky1' && k !== 1 ? 0 : thaoK1(day, k) ? thaoK1(day, k) : thaoOf(day, total, nDong); // hụi góp thảo kỳ 1: người hốt kỳ 1 trừ phần thảo chân của mình
  const dk = ((kyOf(s, day.id, k) || {}).dan || {}).tien || 0; // 🔒 dằn riêng của người hốt kỳ này (đã ghi trước các kỳ cuối)
  return { total, hoaHong: hh, dan: (day.tienDan || 0) + dk, danKy: dk, net: total - hh - (day.tienDan || 0) - dk };
}
function hanDong(day, k) { const x = kyDate(day, k); const [h, m] = String(day.gioChot || '20:00').split(':').map(Number); x.setHours(h || 0, m || 0, 0, 0); return x; }
function lateOf(s, day, chan, k) { // đóng trễ: chỉ áp dụng dây có giờ chốt (HK1)
  if (!coPhat(day)) return null; const due = dueOf(s, day, chan, k); if (!due) return null; if (chan.pass && hanDong(day, k) > new Date(chan.pass.t)) return null;
  const ps = s.pays.filter(p => p.chanId === chan.id && p.k === k).sort((a, b) => new Date(a.t) - new Date(b.t));
  let sum = 0, done = null; for (const p of ps) { sum += p.amount; if (sum >= due) { done = new Date(p.t); break; } }
  const hd = hanDong(day, k);
  if (done) return done > hd ? { tre: true, phat: phatDay(day), paid: true } : { tre: false, paid: true };
  return new Date() > hd ? { tre: true, phat: phatDay(day), paid: false } : { tre: false, paid: false };
}
// ---- Phạt đóng trễ: tính 1 lần trên TỔNG BILL của hụi viên mỗi ngày (không phạt riêng từng dây) ----
const ngayKey = x => { const t = new Date(x); return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; };
const ngayTxt = key => key.split('-').reverse().join('/');
const phatOf = (mid, ngay) => (S.phat || []).find(x => x.memberId === mid && x.ngay === ngay);
function treNgay(mid) { // gom các chân/kỳ trễ của hụi viên theo ngày bill (ngày hạn đóng)
  const g = {}, now = new Date();
  S.days.forEach(d => { if (!coPhat(d)) return; daysChans(S, d.id).filter(c => c.memberId === mid || (c.passHist || []).some(h => h.tu === mid)).forEach(c => { const hs = c.passHist || []; const cua = h => h.tu === mid; for (let k = 1; k <= d.soKy; k++) { const hd = hanDong(d, k); if (hd > now) break; const own = c.memberId === mid ? !hs.length || hd >= new Date(hs[hs.length - 1].tSang) : hs.some(h => cua(h) && hd < new Date(h.t) && (hs.indexOf(h) === 0 || hd >= new Date(hs[hs.indexOf(h) - 1].tSang))); if (!own) continue; const lt = lateOf(S, d, c, k); if (!lt || !lt.tre) continue; const key = ngayKey(hd); (g[key] = g[key] || { ngay: key, items: [], muc: 0, gio: d.gioChot || '20:00' }).items.push({ d, c, k, paid: lt.paid }); g[key].muc = Math.max(g[key].muc, lt.phat); } }); });
  return Object.values(g).sort((a, b) => a.ngay < b.ngay ? -1 : 1).map(x => { const p = phatOf(mid, x.ngay); return Object.assign(x, { p, tien: p && p.tien != null ? p.tien : x.muc }); });
}
const soTre = mid => treNgay(mid).filter(x => !x.p || x.p.tt !== 'mien').length; // số ngày trễ (không tính ngày được miễn)
const duPass = mid => luat().passSau > 0 && soTre(mid) >= luat().passSau && S.chans.some(c => c.memberId === mid && !c.pass && !wonKy(S, c));
function passCalc(c) { const d = day(c.dayId), L = luat(); const gop = paidOf(S, c.id); const thao = L.matThao ? (d.hoaHong || 0) : 0; const pct = Math.round(gop * L.passPct / 100); return { d, gop, thao, pct, hoan: Math.max(0, gop - thao - pct) }; }
window.passHui = (mid) => {
  const m = member(mid), L = luat(); const cs = S.chans.filter(c => c.memberId === mid && !c.pass && !wonKy(S, c)); const chet = S.chans.filter(c => c.memberId === mid && wonKy(S, c));
  closeModal(); const mm = modal(`${cardH('🚫', 'Pass hụi – ' + esc(m.name))}
    <div class="f-note" style="margin:0 0 6px">Đã trễ <b class="c-red">${soTre(mid)} lần</b> (quy định: trễ ${L.passSau} lần bị pass). Pass chân <b>hụi sống</b>: ${L.matThao ? 'mất tiền thảo, ' : ''}trừ <b>${L.passPct}%</b> tiền đã góp, phần còn lại chủ hụi hoàn lại.</div>
    ${cs.map(c => { const x = passCalc(c); return `<label class="pay-line" style="align-items:flex-start"><span><input type="checkbox" class="ps_c" value="${c.id}" checked> <b>${esc(x.d.ten)} · chân ${c.stt}</b><br><small>Đã góp ${money(x.gop)}${L.matThao ? ` − thảo ${money(x.thao)}` : ''} − ${L.passPct}% ${money(x.pct)}</small></span><b class="c-green">Hoàn ${money(x.hoan)}</b></label>`; }).join('') || '<div class="empty">Không còn chân hụi sống</div>'}
    ${chet.length ? `<div class="f-note">Chân đã hốt (hụi chết): ${chet.map(c => esc(day(c.dayId).ten) + ' chân ' + c.stt).join(', ')} – không pass, vẫn phải đóng đủ các kỳ còn lại.</div>` : ''}
    <div class="grid g2 mt"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="ps_ok">🚫 Xác nhận pass</button></div>`);
  $('#ps_ok', mm).onclick = () => { const ids = [...mm.querySelectorAll('.ps_c:checked')].map(i => i.value); if (!ids.length) return toast('Chưa chọn chân nào');
    let tong = 0; ids.forEach(id => { const c = S.chans.find(x => x.id === id), x = passCalc(c); c.pass = { t: new Date().toISOString(), gop: x.gop, thao: x.thao, pct: x.pct, hoan: x.hoan, soTre: soTre(mid) }; tong += x.hoan; });
    log('Pass hụi', `${m.name} – ${ids.length} chân sống – hoàn lại ${money(tong)}`); save(); mm.remove(); render(); toast(`🚫 Đã pass ${ids.length} chân · hoàn lại ${money(tong)}`); };
};
window.sangChan = (cid) => { // sang chân đã pass cho hụi viên khác
  const c = S.chans.find(x => x.id === cid), d = day(c.dayId), cu = member(c.memberId), ps = c.pass; if (!ps) return;
  const mm = modal(`${cardH('🔁', 'Sang chân pass')}
    <div class="pay-line"><span>Dây / chân</span><b>${esc(d.ten)} · chân ${c.stt}</b></div>
    <div class="pay-line"><span>Người bị pass</span><b>${esc(cu.name)} · ${fdate(ps.t)}</b></div>
    <div class="pay-line"><span>Chân đã góp</span><b>${money(ps.gop)}</b></div>
    <div class="pay-line"><span>Hoàn lại người cũ</span><b class="c-red">${money(ps.hoan)}</b></div>
    <div class="field mt"><label>Sang cho hụi viên</label><select class="inp" id="sc_m" onchange="$('#sc_new').style.display=this.value?'none':''"><option value="">— Hụi viên mới —</option>${S.members.filter(m => m.id !== cu.id && !m.trong).map(m => `<option value="${m.id}">${esc(m.name)} – ${esc(m.phone)}</option>`).join('')}</select></div>
    <div id="sc_new"><div class="field"><label>Tên người nhận chân</label><input class="inp" id="sc_n" placeholder="VD: Ngọc"></div><div class="field"><label>SĐT</label><input class="inp" id="sc_p" placeholder="09xx..."></div></div>
    <div class="field"><label>Giá sang chân (người mới trả chủ hụi)</label><input class="inp" id="sc_g" inputmode="numeric" data-money value="${money(ps.gop)}" style="text-align:right" onfocus="selMoney(this)" oninput="$('#sc_l').textContent=money(parseMoney(this.value)-${ps.hoan})"></div>
    <div class="pay-line"><span>Chủ hụi còn lại (giá sang − hoàn lại)</span><b class="c-green" id="sc_l">${money(ps.gop - ps.hoan)}</b></div>
    <div class="f-note">Người nhận chân tiếp tục đóng các kỳ còn lại và được quyền hốt như chân sống. Các kỳ đã đóng của chân này được giữ nguyên.</div>
    <div class="grid g2 mt"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="sc_ok">🔁 Sang chân</button></div>`);
  $('#sc_ok', mm).onclick = () => {
    let mid = $('#sc_m', mm).value;
    if (!mid) { const name = $('#sc_n', mm).value.trim(); if (!name) return toast('⚠️ Nhập tên người nhận chân'); const m = { id: uid('m'), name, phone: $('#sc_p', mm).value.trim(), joined: new Date().toISOString() }; S.members.push(m); mid = m.id; }
    const gia = parseMoney($('#sc_g', mm).value);
    c.passHist = (c.passHist || []).concat([Object.assign({}, ps, { tu: cu.id, cho: mid, gia, tSang: new Date().toISOString() })]);
    c.memberId = mid; delete c.pass;
    S.sangs = S.sangs || []; const sc = { id: uid('sc'), so: 'SC' + String(S.sangs.length + 1).padStart(4, '0'), dayId: d.id, chanId: c.id, stt: c.stt, ten: d.ten, shop: S.owner.shop, tu: cu.name, tuPhone: cu.phone, cho: member(mid).name, choPhone: member(mid).phone, gop: ps.gop, thao: ps.thao, pct: ps.pct, pctRate: luat().passPct, hoan: ps.hoan, gia, tPass: ps.t, soTre: ps.soTre || 0, t: new Date().toISOString(), kyCon: Math.max(0, d.soKy - doneKy(S, d)), tienKy: d.gop, soKy: d.soKy };
    S.sangs.push(sc); c.passHist[c.passHist.length - 1].sc = sc.id;
    log('Sang chân pass', `${d.ten} chân ${c.stt}: ${cu.name} → ${member(mid).name} – giá ${money(gia)} – hoàn người cũ ${money(ps.hoan)}`); save(); mm.remove(); toast(`🔁 Đã sang chân ${c.stt} cho ${member(mid).name}`); go('#/sang/' + sc.id);
  };
};
window.doiKy = (id) => { // hụi viên đổi kỳ hốt với nhau (dây góp xếp kỳ)
  const d = day(id), k0 = doneKy(S, d) + 1, cs = daysChans(S, id); const xk = (d.xepKy || []).slice();
  if (k0 > d.soKy) return toast('Dây đã mãn – không còn kỳ để đổi');
  const nm = st => { const c = cs.find(x => x.stt === st); return c ? `chân ${st} – ${memberName(c)}` : 'chưa xếp'; };
  const opt = Array.from({ length: d.soKy - k0 + 1 }, (_, i) => k0 + i).map(k => `<option value="${k}">Kỳ ${k} (${fdate(kyDate(d, k))}) · ${esc(nm(xk[k - 1]))}</option>`).join('');
  const mm = modal(`${cardH('🔄', 'Đổi kỳ hốt – ' + esc(d.ten))}
    <div class="f-note" style="margin:0 0 6px">Hai hụi viên thỏa thuận đổi kỳ hốt cho nhau. Chỉ đổi được các kỳ chưa hốt (từ kỳ ${k0}).</div>
    <div class="field"><label>Kỳ thứ nhất</label><select class="inp" id="dk_a">${opt}</select></div>
    <div class="field"><label>Đổi với kỳ</label><select class="inp" id="dk_b">${opt}</select></div>
    <div class="field"><label>Ghi chú (tùy chọn)</label><input class="inp" id="dk_g" placeholder="VD: 2 bên tự thỏa thuận"></div>
    <div class="grid g2 mt"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="dk_ok">🔄 Đổi kỳ</button></div>`);
  if (d.soKy > k0) $('#dk_b', mm).value = k0 + 1;
  $('#dk_ok', mm).onclick = () => { const a = +$('#dk_a', mm).value, b = +$('#dk_b', mm).value; if (a === b) return toast('⚠️ Chọn 2 kỳ khác nhau');
    while (xk.length < d.soKy) xk.push(undefined); const ta = xk[a - 1]; xk[a - 1] = xk[b - 1]; xk[b - 1] = ta; d.xepKy = xk; delete hotState[id];
    log('Đổi kỳ hốt', `${d.ten}: kỳ ${a} ↔ kỳ ${b} (${nm(xk[b - 1])} ↔ ${nm(xk[a - 1])})${$('#dk_g', mm).value ? ' – ' + $('#dk_g', mm).value : ''}`); save(); mm.remove(); render();
    toast(`🔄 Đã đổi: kỳ ${a} → ${nm(xk[a - 1])} · kỳ ${b} → ${nm(xk[b - 1])}`); };
};
function setXep(id, k, st) {
  const d = day(id), k0 = doneKy(S, d) + 1, cs = daysChans(S, id); const xk = (d.xepKy || []).slice(); while (xk.length < d.soKy) xk.push(undefined);
  let j = 0; for (let x = k0; x <= d.soKy; x++) if (xk[x - 1] === st) { j = x; break; }
  const cu = xk[k - 1]; if (cu === st) return; if (j && j !== k) xk[j - 1] = cu; xk[k - 1] = st; d.xepKy = xk; delete hotState[id];
  const nm = x => { const c = cs.find(y => y.stt === x); return c ? `chân ${x} ${memberName(c)}` : 'chưa xếp'; };
  log('Đổi người hốt (xếp kỳ)', `${d.ten}: kỳ ${k} → ${nm(st)}${j && j !== k ? ` · kỳ ${j} → ${nm(cu)}` : ''}`); save(); render();
  toast(j && j !== k ? `🔄 Kỳ ${k} ↔ kỳ ${j} đã đổi chỗ` : `✔ Kỳ ${k}: ${nm(st)}`);
}
window.setXep = setXep;
window.xepNguoi = (id, k) => { // chọn / đổi người hốt cho 1 kỳ chưa tới (dây xếp kỳ)
  const d = day(id), k0 = doneKy(S, d) + 1; if (k < k0) return toast('Kỳ này đã hốt');
  const cs = daysChans(S, id).filter(c => !wonKy(S, c)); const xk = (d.xepKy || []).slice(); while (xk.length < d.soKy) xk.push(undefined);
  const kyCua = st => { for (let j = k0; j <= d.soKy; j++) if (xk[j - 1] === st) return j; return 0; };
  const mm = modal(`${cardH('👑', `Người hốt kỳ ${k} – ${esc(d.ten)}`)}
    <div class="f-note" style="margin:0 0 6px">Kỳ ${k} · ${fdate(kyDate(d, k))}. Chọn chân sống hốt kỳ này. Nếu chân đó đang xếp ở kỳ khác thì <b>2 kỳ tự đổi chỗ cho nhau</b>.</div>
    <div class="field"><label>Chân hốt kỳ ${k}</label><select class="inp" id="xn_c">${cs.map(c => { const j = kyCua(c.stt); return `<option value="${c.stt}" ${xk[k - 1] === c.stt ? 'selected' : ''}>Chân ${c.stt} – ${esc(memberName(c))}${j && j !== k ? ` (đang xếp kỳ ${j})` : j === k ? ' (hiện tại)' : ''}</option>`; }).join('')}</select></div>
    <div class="grid g2 mt"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="xn_ok">✔ Lưu</button></div>`);
  $('#xn_ok', mm).onclick = () => { const st = +$('#xn_c', mm).value, cu = xk[k - 1], j = kyCua(st); if (st === cu) return mm.remove();
    if (j && j !== k) xk[j - 1] = cu; xk[k - 1] = st; d.xepKy = xk; delete hotState[id];
    const nm = x => { const c = cs.find(y => y.stt === x); return c ? `chân ${x} ${memberName(c)}` : 'chưa xếp'; };
    log('Đổi người hốt (xếp kỳ)', `${d.ten}: kỳ ${k} → ${nm(st)}${j && j !== k ? ` · kỳ ${j} → ${nm(cu)}` : ''}`); save(); mm.remove(); render();
    toast(j && j !== k ? `🔄 Kỳ ${k} ↔ kỳ ${j} đã đổi chỗ` : `✔ Kỳ ${k}: ${nm(st)}`); };
};
window.ganTrong = (cid) => { const c = S.chans.find(x => x.id === cid); if (!c) return; const d = day(c.dayId);
  const mm = modal(`${cardH('👤', 'Gán chân trống')}<div class="pay-line"><span>Dây / chân</span><b>${esc(d.ten)} · chân ${c.stt}</b></div>
    <div class="field mt"><label>Gán cho hụi viên</label><select class="inp" id="gt_m" onchange="$('#gt_new').style.display=this.value?'none':''"><option value="">— Hụi viên mới —</option>${S.members.filter(m => !m.trong).map(m => `<option value="${m.id}">${esc(m.name)} – ${esc(m.phone)}</option>`).join('')}</select></div>
    <div id="gt_new"><div class="field"><label>Tên</label><input class="inp" id="gt_n"></div><div class="field"><label>SĐT</label><input class="inp" id="gt_p"></div></div>
    <div class="f-note">Người được gán tiếp tục chân này. Tiền đã đóng, kỳ đã hốt của chân giữ nguyên.</div>
    <div class="grid g2 mt"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="gt_ok">✔ Gán</button></div>`);
  $('#gt_ok', mm).onclick = () => { let mid = $('#gt_m', mm).value;
    if (!mid) { const name = $('#gt_n', mm).value.trim(); if (!name) return toast('⚠️ Nhập tên'); const m = { id: uid('m'), name, phone: $('#gt_p', mm).value.trim(), joined: new Date().toISOString() }; S.members.push(m); mid = m.id; }
    c.memberId = mid; log('Gán chân trống', `${d.ten} · chân ${c.stt} → ${member(mid).name}`); save(); closeModal(); toast('✅ Đã gán cho ' + member(mid).name); render(); }; };
window.dsSang = (id) => { // danh sách chân đã pass trong dây để sang cho người khác
  const d = day(id), ps = daysChans(S, id).filter(c => c.pass), tr = daysChans(S, id).filter(c => !c.pass && (member(c.memberId) || {}).trong);
  modal(`${cardH('🔁', 'Sang chân – ' + esc(d.ten))}
    ${tr.map(c => `<div class="pay-line"><span><b>Chân ${c.stt} – Chân trống</b><br><small>${c.tenCu ? 'Trước: ' + esc(c.tenCu) + ' · ' : ''}đã đóng ${money(paidOf(S, c.id))}</small></span><button class="btn btn-pink btn-sm" onclick="closeModal();ganTrong('${c.id}')">👤 Gán</button></div>`).join('')}
    ${ps.length || tr.length ? ps.map(c => `<div class="pay-line"><span><b>Chân ${c.stt} – ${esc(memberName(c))}</b><br><small>Pass ${fdate(c.pass.t)} · hoàn ${money(c.pass.hoan)}</small></span><button class="btn btn-pink btn-sm" onclick="closeModal();sangChan('${c.id}')">🔁 Sang</button></div>`).join('')
    : `<div class="f-note">Dây này chưa có chân nào bị pass. Chân bị pass khi hụi viên trễ đủ ${luat().passSau || '…'} lần (Cài đặt → Phạt trễ & Pass hụi): vào <b>Thu tiền</b> → bấm nhãn "⏰ Trễ" → <b>🚫 Pass hụi</b>, rồi quay lại đây để sang chân.</div>`}
    <button class="btn btn-white mt" style="width:100%" onclick="closeModal()">Đóng</button>`);
};
function phatNo(mid, tatCa) { return treNgay(mid).filter(x => x.p ? x.p.tt === 'bao' : !!tatCa); } // chỉ phạt chủ hụi đã báo mới cộng vào bill (tatCa: gồm cả phạt chưa báo – để soạn tin báo phạt)
function phatTag(d, c, k, lt) {
  const ngay = ngayKey(hanDong(d, k)); const x = treNgay(c.memberId).find(y => y.ngay === ngay); const p = x && x.p; const tien = x ? x.tien : lt.phat;
  const on = `onclick="moPhat('${c.memberId}','${ngay}')" style="cursor:pointer"`;
  if (p && p.tt === 'thu') return `<span class="tag g" ${on}>✔ Đã thu phạt bill ${money(tien)}</span>`;
  if (p && p.tt === 'mien') return `<span class="tag gr" ${on}>🙏 Miễn phạt</span>`;
  if (p && p.tt === 'bao') return `<span class="tag o" ${on}>📣 Đã báo phạt bill ${money(tien)} ›</span>`;
  return `<span class="tag r" ${on}>⏰ Trễ · phạt bill ${money(tien)} ›</span>`;
}
function lanSo(l) { // hụi góp nhiều lần: "L.6" = đang góp lần 6 của kỳ (giống ghi chú bill quen thuộc)
  const kk = Math.max(1, l.k); const L = lanOf(l.d, kk); if (l.d.loai !== 'gop' || L < 2) return '';
  const cs = l.r.chans.filter(c => dueOf(S, l.d, c, kk)); if (!cs.length) return '';
  const dn = Math.min(...cs.map(c => lanDone(l.d, dueOf(S, l.d, c, kk), paidOf(S, c.id, kk), kk))); return 'L.' + Math.min(L, dn + 1);
}
function lanTxt(l) { // hụi góp: đang góp lần thứ mấy của kỳ
  const kk = Math.max(1, l.k); const L = lanOf(l.d, kk); if (l.d.loai !== 'gop' || L < 2) return '';
  const cs = l.r.chans.filter(c => dueOf(S, l.d, c, kk)); if (!cs.length) return '';
  const dn = Math.min(...cs.map(c => lanDone(l.d, dueOf(S, l.d, c, kk), paidOf(S, c.id, kk), kk))); return dn >= L ? `Đã góp đủ ${L}/${L}` : `<b>Lần: ${dn + 1}/${L}</b>`;
}
function billData(mid, tatCaPhat) {
  const lines = []; let tot = { song: 0, chet: 0, duong: 0, am: 0, dong: 0, hot: 0, tham: 0, chan: 0 };
  S.days.forEach(d => {
    const r = memberInDay(S, d, mid); if (!r.chans.length) return;
    const k = doneKy(S, d); const ky = kyOf(S, d.id, k);
    let quaHan = 0, dkK = 0; const homB = ymd(new Date()), dkT = x => d.loai === 'hotky1' ? 0 : (isDau(d) || (d.loai === 'gop' && d.cachHot === 'dau')) ? (d.giaSan || 0) : 0; // kỳ chưa chốt: thăm cố định / đấu lấy giá sàn → hụi viên nhắm chừng
    r.chans.forEach(c => { for (let x = k + 1; x <= d.soKy && ((coPhat(d) && hanDong(d, x) <= new Date()) || ymd(kyDate(d, x)) <= homB); x++) { const w = wonKy(S, c); quaHan += Math.max(0, dueOf(S, d, c, x) - (!w && !kyOf(S, d.id, x) ? dkT(x) : 0) - paidOf(S, c.id, x)); if (ymd(kyDate(d, x)) <= homB) dkK = Math.max(dkK, x); } }); // trừ phần đã đóng trước // kỳ đã quá giờ chốt nhưng chưa khui
    let dong = Math.max(0, r.debt + quaHan), hot = 0; const cg = ky && choGiao(d, k), bg = ky && (S.bills || []).find(b => b.dayId === d.id && b.k === k && !b.huy), daGiao = !!(bg && bg.xnGiao && r.chans.some(c => c.id === ky.chanId)), dgNay = daGiao && (ymd(kyDate(d, k)) === homB || ymd(new Date(bg.xnGiao)) === homB); /* đã giao: chỉ ghi trên bill ngày khui / ngày giao, qua hôm sau thì thôi */ /* kỳ hốt hôm nay vẫn tính để trừ: được nhận = tiền hốt − tiền đóng */ let hotDG = 0; r.chans.forEach(c => { if (ky && ky.chanId === c.id && !cg) { if (daGiao) { if (dgNay) hotDG += receiveOf(S, d, k, c.id).net; } else hot += receiveOf(S, d, k, c.id).net; } }); // đã giao: vẫn ghi tiền hốt trên bill để xem, không tính vào tổng
    const tLai = ky && ymd(kyDate(d, k)) > ymd(new Date()); if (tLai) hot = 0; // kỳ chốt trước cho ngày sau → chưa tới ngày, không tính
    let hotK = 0; r.chans.forEach(c => { const w = wonKy(S, c); if (!w || w >= k || ymd(d.loai === 'gop' ? ngayGiao(d, w) : kyDate(d, w)) !== ymd(new Date())) return; const b2 = (S.bills || []).find(b => b.dayId === d.id && b.k === w && !b.huy); if (b2 && b2.xnGiao) return; hot += receiveOf(S, d, w, c.id).net; hotK = w; }); // đã chốt trước kỳ sau → kỳ hốt hôm nay vẫn hiện trên bill // chủ hụi đã giao hụi → không còn nợ tiền hốt
    const tham = dkK ? (thamMD(d, dkK) || dkT(dkK) || 0) : ky && !tLai && d.loai !== 'hotky1' ? (ky.tham || thamMD(d, k) || 0) : 0; // thăm kỳ hiện tại – mọi loại dây (đấu, xếp kỳ, cố định…)
    const thamSong = tham * r.chans.filter(c => !wonKy(S, c)).length; let daDong = 0;
    { let kN = 0; for (let x = 1; x <= d.soKy && ymd(kyDate(d, x)) <= homB; x++) kN = x; const nay = kN ? r.chans.reduce((a2, c) => a2 + Math.max(0, dueOf(S, d, c, kN) - (!wonKy(S, c) && !kyOf(S, d.id, kN) ? dkT(kN) : 0) - paidOf(S, c.id, kN)), 0) : 0; dong = Math.min(dong, nay); daDong = !kN ? 0 : d.loai === 'gop' && lanOf(d, kN) > 1 ? S.pays.filter(p => p.dayId === d.id && p.k === kN && r.chans.some(c => c.id === p.chanId) && p.t && ymd(new Date(p.t)) === homB).reduce((a2, p) => a2 + p.amount, 0) /* hụi góp nhiều lần: chỉ tiền đóng hôm nay */ : r.chans.reduce((a2, c) => a2 + Math.min(Math.max(0, dueOf(S, d, c, kN)), paidOf(S, c.id, kN)), 0); } // bill chỉ tính tiền đóng 1 ngày (kỳ hôm nay) – nợ cũ không tự cộng
    const no1 = thaoK1(d, 1) ? r.chans.filter(c => wonKy(S, c) !== 1).reduce((a2, c) => a2 + Math.max(0, dueOf(S, d, c, 1) - paidOf(S, c.id, 1)), 0) : 0; // thảo kỳ 1 chỉ hiện khi kỳ 1 còn nợ – đã đóng đủ kỳ 1 (gồm thảo) thì không tách dòng thảo nữa
    let thao = (k >= 1 || hanDong(d, 1) <= new Date()) && !(kyOf(S, d.id, 2)) ? Math.min(dong, no1, r.chans.filter(c => wonKy(S, c) !== 1).length * thaoK1(d, 1)) : 0;
    if (d.loai === 'gop' && k >= 1 && !dkK) { const L = lanOf(d, k); if (L > 1) { const nL = Math.max(0, Math.min(L, Math.floor((d0(new Date()) - d0(kyDate(d, k))) / 864e5) + 1)); // hụi góp chia nhiều lần: chỉ tính các lần đã tới ngày
      if (nL < L) { let bot = 0; r.chans.forEach(c => { const due = dueOf(S, d, c, k), pd = paidOf(S, c.id, k); if (due <= 0) return; const tgt = Math.floor(due / L) * nL; bot += Math.max(0, due - pd) - Math.max(0, tgt - pd); });
        dong = Math.max(0, dong - bot); if (thao) thao = Math.min(dong, Math.floor(thao / L) * nL); } } }
    let tt = null; { const TTN = ['Đóng dứt (tất toán)', 'Tất toán dây'], ps = S.pays.filter(p => TTN.includes(p.note) && r.chans.some(c => c.id === p.chanId)), rut = r.chans.filter(c => c.pass && c.pass.rut);
      const tts = (S.tatToan || []).filter(x => x.mid === mid && x.dayId === d.id && x.mode !== 'rut').map(x => x.t), mocT = ps.map(p => p.t).concat(tts).sort().pop(), moc = mocT ? ymd(new Date(mocT)) : '';
      const het = r.chans.every(c => c.pass || (d.trangThai === 'ketthuc' && ps.length) || (wonKy(S, c) && moc && (() => { let x = 0; for (let q = 1; q <= d.soKy; q++) if (ymd(kyDate(d, q)) > moc) x += dueOf(S, d, c, q) - paidOf(S, c.id, q); return x <= 0; })()));
      if (het && (ps.length || rut.length)) { const ts = ps.map(p => p.t).concat(rut.map(c => c.pass.t)).sort(); tt = ts[ts.length - 1]; thao = 0; } }
    let dtr = 0; if (!tt) { const pk = S.pays.filter(p => p.note === 'Đóng trước' && r.chans.some(c => c.id === p.chanId) && p.k > k).map(p => p.k); if (pk.length) dtr = Math.max(...pk); }
    lines.push({ d, k, ky, r, dong, hot, tham, thamSong, cg, thao, tt, dtr, daGiao, bg, hotK, hky: hotK ? kyOf(S, d.id, hotK) : null, dkK, hotDG: tLai ? 0 : hotDG, daDong });
    tot.song += r.song; tot.chet += r.chet; tot.duong += r.duong; tot.am += r.am; tot.dong += dong; tot.hot += hot; tot.tham += thamSong; tot.chan += r.chans.length;
  });
  const phs = phatNo(mid, tatCaPhat), phT = phs.reduce((a, x) => a + x.tien, 0); tot.dong += phT;
  return { lines, tot, phs, phT, net: tot.dong - tot.hot };
}
const dsDay = x => [...new Set(x.items.map(i => i.d.ten))].join(', ');
function tinPhat(mid) { // tin Zalo báo phạt: 1 khoản phạt cho mỗi bill ngày + tổng phiếu đóng hụi đã cộng phạt
  const m = member(mid), b = billData(mid, true);
  return `⏰ THÔNG BÁO PHẠT ĐÓNG TRỄ\nHụi viên: ${m.name}\n` + b.phs.map(x => `• Bill ngày ${ngayTxt(x.ngay)} (chốt ${x.gio}) – trễ: ${dsDay(x)}: phạt ${money(x.tien)}`).join('\n') +
    `\nTổng tiền phạt: ${money(b.phT)}\n${b.net >= 0 ? 'TỔNG PHẢI ĐÓNG (đã cộng phạt)' : 'Chủ hụi trả lại (đã trừ phạt)'}: ${money(Math.abs(b.net))}${luat().passSau ? `\nSố lần trễ: ${soTre(mid)}/${luat().passSau} – trễ đủ ${luat().passSau} lần sẽ bị pass hụi (hụi sống ${luat().matThao ? 'mất thảo và ' : ''}trừ ${luat().passPct}% tiền đã góp).` : ''}\nVui lòng đóng cho ${S.owner.shop}. Cảm ơn!`;
}
async function shareText(title, t) {
  try { if (navigator.share) { await navigator.share({ title, text: t }); return 'share'; } } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
  try { await navigator.clipboard.writeText(t); toast('📋 Đã chép tin – mở Zalo và dán để gửi'); return 'copy'; } catch (e) { toast('Không chia sẻ được trên máy này'); return 'fail'; }
}
function luuPhat(mid, x, tt, tien, ly) { S.phat = S.phat || []; let p = phatOf(mid, x.ngay); if (!p) { p = { id: uid('ph'), memberId: mid, ngay: x.ngay }; S.phat.push(p); } Object.assign(p, { tien, tt, t: new Date().toISOString(), ly: ly || '' }); return p; }
window.baoPhatHV = async (mid) => { // gửi báo phạt cho 1 hụi viên (tổng bill), đánh dấu "đã báo"
  const r = await shareText('Báo phạt đóng trễ', tinPhat(mid)); if (r === 'cancel') return;
  const ds = phatNo(mid, true); ds.forEach(x => luuPhat(mid, x, 'bao', x.tien));
  log('Báo phạt đóng trễ', `${member(mid).name} – ${money(ds.reduce((a, x) => a + x.tien, 0))}`); save(); closeModal(); render(); if (r === 'share') toast('📣 Đã gửi báo phạt');
};
window.dsPhat = (dayId, k) => { // sau giờ chốt: danh sách hụi viên trễ để gửi Zalo từng người
  const d = day(dayId); const mids = [...new Set(daysChans(S, dayId).filter(c => { const l = lateOf(S, d, c, k); return l && l.tre; }).map(c => c.memberId))];
  modal(`${cardH('📣', 'Báo phạt đóng trễ')}<div class="f-note" style="margin:0 0 6px">Đã qua giờ chốt ${d.gioChot || '20:00'} ngày ${fdate(hanDong(d, k))}. Phạt tính <b>1 lần trên tổng bill</b> của hụi viên mỗi ngày (không phạt riêng từng dây) và đã cộng vào phiếu đóng hụi. Bấm Gửi để gửi tin qua Zalo.</div>
    ${mids.map(mid => { const m = member(mid), b = billData(mid); const daBao = b.phs.length && b.phs.every(x => x.p && x.p.tt === 'bao');
      return `<div class="pay-line"><span><b>${esc(m.name)}</b><br><small>Phạt ${money(b.phT)} · Tổng phải đóng ${money(Math.max(0, b.net))} · trễ ${soTre(mid)} lần</small>${duPass(mid) ? `<br><a class="tag r" style="cursor:pointer" onclick="passHui('${mid}')">🚫 Đủ điều kiện pass hụi ›</a>` : ''}</span>${b.phs.length ? `<button class="btn btn-sm ${daBao ? 'btn-white' : 'btn-pink'}" onclick="baoPhatHV('${mid}')">${daBao ? '↻ Gửi lại' : '💬 Gửi Zalo'}</button>` : '<span class="tag gr">Đã xử lý</span>'}</div>`; }).join('') || '<div class="empty">Không có ai trễ</div>'}
    <button class="btn btn-white mt" style="width:100%" onclick="closeModal()">Đóng</button>`);
};
window.moPhat = (mid, ngay) => {
  const m = member(mid), x = treNgay(mid).find(y => y.ngay === ngay); if (!x) return;
  const p = x.p; const tt = { bao: '📣 Đã báo phạt', thu: '✔ Đã thu tiền phạt', mien: '🙏 Đã miễn phạt' };
  const mm = modal(`${cardH('⏰', 'Phạt đóng trễ – tổng bill')}
    <div class="pay-line"><span>Hụi viên</span><b>${esc(m.name)}</b></div>
    <div class="pay-line"><span>Bill ngày</span><b>${ngayTxt(ngay)} · chốt ${x.gio}</b></div>
    <div style="font-weight:800;margin:8px 0 4px">Các dây trễ trong bill (${x.items.length}):</div>
    ${x.items.map(i => `<div class="pay-line"><span>${esc(i.d.ten)} · kỳ ${i.k} · chân ${i.c.stt}</span><b class="c-red">${i.paid ? 'Đóng trễ giờ' : 'Chưa đóng'}</b></div>`).join('')}
    <div class="pay-line"><span>Số lần trễ</span><b class="c-red">${soTre(mid)}${luat().passSau ? ' / ' + luat().passSau + ' (pass hụi)' : ''}</b></div>
    ${duPass(mid) ? `<button class="btn btn-pink mt" style="width:100%;background:#c62828" onclick="passHui('${mid}')">🚫 Đủ ${luat().passSau} lần trễ – Pass hụi</button>` : ''}
    <div class="field mt"><label>Tiền phạt (1 lần cho cả bill)</label><input class="inp" id="ph_t" inputmode="numeric" data-money value="${money(x.tien)}" style="text-align:right" onfocus="selMoney(this)"></div>
    <div class="f-note" style="margin:4px 0">Phạt tính trên <b>tổng bill</b>, không phạt riêng từng dây. Tiền phạt chưa thu được <b>cộng vào phiếu đóng hụi</b>. Báo phạt gửi Zalo sau giờ chốt ${x.gio}.</div>
    ${p ? `<div class="pill-note">${tt[p.tt]} · ${fdate(p.t)} ${ftime(p.t).slice(0, 5)}${p.ly ? ' · ' + esc(p.ly) : ''}</div>` : ''}
    <div class="grid mt" style="gap:8px">
      <button class="btn btn-pink" id="ph_bao">📣 Gửi báo phạt qua Zalo</button>
      <button class="btn btn-green" id="ph_thu">💵 Đã thu tiền phạt</button>
      <button class="btn btn-white" id="ph_mien">🙏 Miễn phạt</button>
      <button class="btn btn-white" id="ph_x">Đóng</button>
    </div>`);
  const luu = (tt, ly) => { const r = luuPhat(mid, x, tt, parseMoney($('#ph_t', mm).value), ly);
    log({ bao: 'Báo phạt đóng trễ', thu: 'Thu tiền phạt', mien: 'Miễn phạt' }[tt], `${m.name} – bill ngày ${ngayTxt(ngay)} – ${money(r.tien)}${ly ? ' – ' + ly : ''}`); save(); mm.remove(); render(); return r; };
  $('#ph_x', mm).onclick = () => mm.remove();
  $('#ph_thu', mm).onclick = () => { luu('thu'); toast('✔ Đã ghi nhận thu tiền phạt'); };
  $('#ph_mien', mm).onclick = () => { const ly = prompt('Lý do miễn phạt (có thể bỏ trống):', ''); if (ly === null) return; luu('mien', ly); toast('🙏 Đã miễn phạt'); };
  $('#ph_bao', mm).onclick = async () => { luu('bao'); const r = await shareText('Báo phạt đóng trễ', tinPhat(mid)); if (r === 'share') toast('📣 Đã gửi báo phạt'); };
};
function curKy(day) { if (day.loai !== 'hotky1') return Math.min(doneKy(S, day) + 1, day.soKy); const now = new Date(); for (let k = 1; k <= day.soKy; k++) if (hanDong(day, k) >= now) return k; return day.soKy; }
function doneKy(s, day) { return s.kys.filter(x => x.dayId === day.id).length; }
function chanStats(s, day, chan) {
  const done = doneKy(s, day); const w = wonKy(s, chan);
  let due = 0; const homN = ymd(new Date()); for (let k = 1; k <= done; k++) if (ymd(kyDate(day, k)) <= homN) due += dueOf(s, day, chan, k); // kỳ chốt trước cho ngày sau: chưa tới ngày đóng
  const paid = paidOf(s, chan.id);
  const recv = w ? receiveOf(s, day, w, chan.id).net : 0, hk1 = day.loai === 'hotky1'; // hốt kỳ 1: mọi chân đã nhận tiền từ đầu → chân chết
  const truoc = p => !p.k || ymd(kyDate(day, p.k)) < homN, paidT = s.pays.filter(p => p.chanId === chan.id && truoc(p)).reduce((a2, p) => a2 + p.amount, 0); // âm/dương tính tới hết hôm qua: kỳ hôm nay (dù đã đóng) vẫn tính là còn phải đóng – giống cách chủ hụi tính
  const duong = w || hk1 || chan.pass ? 0 : Math.max(0, paidT - (done >= 1 && ymd(kyDate(day, 1)) < homN ? thaoK1(day, 1) : 0)); // hụi sống không tính tiền thảo kỳ 1 (tiền của chủ hụi)
  const am = hk1 ? day.soKy * day.gop - paidT : w ? (day.soKy - w) * day.gop - s.pays.filter(p => p.chanId === chan.id && p.k > w && truoc(p)).reduce((a2, p) => a2 + p.amount, 0) : 0;
  const paidDone = s.pays.filter(p => p.chanId === chan.id && !(p.k > done) && !(p.k && ymd(kyDate(day, p.k)) > homN)).reduce((a2, p) => a2 + p.amount, 0); // tiền đóng trước / tất toán cho kỳ sau không trừ vào nợ hiện tại
  return { due, paid, debt: due - paidDone, won: w, recv, duong, am: Math.max(0, am), song: !w && !hk1 };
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
const hdrIc = () => { const k = S && S.owner && S.owner.billTheme; if (!isTetK(k) || !BILL_LE[k]) return ''; const b = (LE_BAY[k] || BILL_LE[k][8].join(' ')).split(' '); return `<div class="hdr-ic">${[0, 1, 2, 3, 4].map(i => `<span class="hi${i + 1}">${tokH(b[(i * 3 + 1) % b.length])}</span>`).join('')}</div>`; };
function header(title, sub, note, opts = {}) {
  return `<div class="hdr">${hdrIc()}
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
  return `<select class="inp" onchange="go('${route}'+this.value)">${S.days.map(d => `<option value="${d.id}" ${d.id === cur ? 'selected' : ''} style="color:${mauDay(d)};font-weight:700">${LOAI_DOT[d.loai] || ''} ${esc(d.ten)}</option>`).join('')}</select>`;
}

/* ---------------- SCREENS ---------------- */
const R = {};

R.login = () => CLOUD ? loginCloud() : `
  ${header('App Chủ Hụi', '', 'Quản lý dây hụi chuyên nghiệp – Dễ dàng – Minh bạch', { noBack: true })}
  <div class="wrap"><div class="card login">
    ${cardH('🔐', 'Đăng ký / Đăng nhập')}
    <div class="field"><label>📞 Số điện thoại</label><input class="inp" id="lgPhone" value="0974 040 299"></div>
    <div class="field"><label>🔒 Mật khẩu</label><input class="inp" id="lgPass" type="password" value="123456"></div>
    <div style="text-align:center;margin-top:14px"><button class="btn btn-purple btn-lg" style="width:100%" onclick="doLogin()">Đăng Nhập</button></div>
    <div style="text-align:center;margin:12px 0;font-weight:800;color:#555">— Hoặc —</div>
    <div class="grid g2"><button class="btn btn-white" onclick="soon('Nhận OTP qua SMS')">📱 Nhận OTP qua SMS</button><button class="btn btn-white" onclick="doLogin()">👤 Đăng ký tài khoản</button></div>
    <p style="text-align:center;font-weight:700;color:#555;font-size:14px">Bản demo: bấm Đăng nhập là vào. Gói FREE dùng thử 5 ngày – PRO mua riêng.</p>
  </div></div>`;
window.doLogin = () => { const ph = normPhone(($('#lgPhone') || {}).value); if (!ph) return toast('⚠️ Số điện thoại chưa đúng (10 số)'); if ((($('#lgPass') || {}).value || '').length < 6) return toast('⚠️ Mật khẩu từ 6 ký tự'); if (!S.owner.phone) { S.owner.phone = ph.replace('+84', '0'); save(); } localStorage.setItem('hui_login', '1'); toast('🎉 Đăng nhập thành công'); go('#/home'); };
const loginCloud = () => `
  ${header('App Chủ Hụi', '', 'Quản lý dây hụi chuyên nghiệp – Dễ dàng – Minh bạch', { noBack: true })}
  <div class="wrap"><div class="card login">
    ${cardH('🔐', 'Đăng nhập / Tạo tài khoản')}
    <div class="field"><label>📞 Số điện thoại</label><input class="inp" id="lgEmail" inputmode="tel" autocomplete="username" placeholder="VD: 0912 345 678"></div><div class="f-note" style="margin:-4px 0 8px">Tài khoản cũ tạo bằng email: <a class="c-blue" id="lgMailBtn" style="font-weight:800;cursor:pointer;text-decoration:underline" onclick="lgKieu()">📧 Bấm đây để nhập email</a></div>
    <div class="field"><label>🔒 Mật khẩu</label><input class="inp" id="lgPass" type="password" autocomplete="current-password" placeholder="Ít nhất 6 ký tự" onkeydown="if(event.key==='Enter')fbLogin()"></div>
    <div style="text-align:center;margin-top:14px"><button class="btn btn-purple btn-lg" style="width:100%" onclick="fbLogin()">Đăng Nhập</button></div>
    <div class="grid g2 mt"><button class="btn btn-white" onclick="fbRegister()">👤 Tạo tài khoản mới</button><button class="btn btn-white" onclick="fbForgot()">🔑 Quên mật khẩu</button></div>
    <p style="text-align:center;font-weight:700;color:#555;font-size:14px">☁️ Dữ liệu lưu trên máy chủ – đăng nhập cùng tài khoản trên điện thoại và máy tính sẽ thấy giống nhau.</p>
  </div></div>`;
const fbErr = e => ({ 'auth/invalid-credential': 'Sai số điện thoại / email hoặc mật khẩu', 'auth/wrong-password': 'Sai mật khẩu', 'auth/user-not-found': 'Chưa có tài khoản – bấm Tạo tài khoản mới', 'auth/email-already-in-use': 'Số điện thoại / email này đã có tài khoản – bấm Đăng nhập', 'auth/weak-password': 'Mật khẩu phải từ 6 ký tự', 'auth/invalid-email': 'Email không đúng', 'auth/missing-password': 'Chưa nhập mật khẩu', 'auth/network-request-failed': 'Không có mạng', 'auth/too-many-requests': 'Thử sai nhiều lần – đợi một lát' })[e && e.code] || 'Lỗi: ' + ((e && e.code) || e);
const CHU_MAIL = '@chu.sohui.vn', chuMail = ph => normPhone(ph).replace('+84', '0') + CHU_MAIL; // tài khoản chủ hụi bằng SĐT (Firebase email ẩn)
const lgVal = () => { const v = ($('#lgEmail').value || '').trim(); return [v.includes('@') ? v : normPhone(v) ? chuMail(v) : '', $('#lgPass').value, v]; };
window.fbLogin = async () => { const [em, pw, v] = lgVal(); if (!em) return toast(v ? '⚠️ Số điện thoại chưa đúng (10 số, VD 0912345678)' : '⚠️ Nhập số điện thoại'); try { await FB.signInWithEmailAndPassword(fbAuth, em, pw); toast('🎉 Đăng nhập thành công'); } catch (e) { toast('⚠️ ' + fbErr(e)); } };
window.fbRegister = async () => { const [em, pw, v] = lgVal(); if (!em) return toast(v ? '⚠️ Số điện thoại chưa đúng (10 số, VD 0912345678)' : '⚠️ Nhập số điện thoại và mật khẩu rồi bấm Tạo tài khoản'); try { await FB.createUserWithEmailAndPassword(fbAuth, em, pw); toast('🎉 Đã tạo tài khoản mới – dữ liệu trống, vào Cài đặt bấm 📦 Dữ liệu mẫu nếu muốn thử nhanh'); } catch (e) { toast('⚠️ ' + fbErr(e)); } };
window.fbForgot = async () => { const [em] = lgVal(); if (!em || em.endsWith(CHU_MAIL)) return quenMK(); try { await FB.sendPasswordResetEmail(fbAuth, em); modal(`${cardH('📧', 'Đã gửi thư')}<div class="f-note" style="font-size:15px">Đã gửi link đặt lại mật khẩu tới <b>${esc(em)}</b>.<br>Mở hộp thư (xem cả <b>Thư rác / Spam</b>) → bấm link → nhập mật khẩu mới → quay lại app đăng nhập.</div><div class="bottom-bar"><button class="btn btn-pink" onclick="closeModal()">Đã hiểu</button></div>`); } catch (e) { toast('⚠️ ' + fbErr(e)); } };
/* ---- NHẬP DỮ LIỆU từ app khác (mã nhập do trợ lý chép từ hình chụp) ----
 Mã = JSON: { "loai":"chu"|"hv", ... }. Mỗi dây: { ten, loai:"dau|gop|codinh|botham", gop, thao, tham (thăm cố định), soChan, soKy, chuKy, soNgay, batDau:"YYYY-MM-DD", gio,
   chans:["Tên|SĐT", ...] (chủ hụi: theo STT) | my:[STT của tôi] (hụi viên),
   kys:[{ k, hot: STT | "toi", tham, ngay }], chuaDong:[k | "k:STT"] (kỳ chưa đóng; mặc định các kỳ đã khui đều đã đóng) } */
const tenKhop = t => String(t || '').normalize('NFC').replace(/[^\p{L}\p{N}. ]/gu, '').replace(/\s+/g, ' ').trim().toLowerCase(); // so tên bỏ emoji, dấu câu lạ: "Cá Con🐟" = "Cá Con"
function nhapDocMa(txt) { const t = String(txt || '').trim().replace(/^[^{]*/, '').replace(/[^}]*$/, ''); try { return JSON.parse(t); } catch (e) { return null; } }
function nhapDay(s, o, memId) { // tạo dây + chân + kỳ + tiền đóng vào s; memId(stt) → memberId
  const soChan = +o.soChan || (o.chans || []).length; if (!o.ten || !(+o.gop) || soChan < 2) throw new Error('Dây "' + (o.ten || '?') + '" thiếu tên / tiền hụi / số chân');
  const loai = ['dau', 'gop', 'codinh', 'botham', 'hotky1', 'tuychinh'].includes(o.loai) ? o.loai : 'dau';
  const d = { id: uid('d'), ten: o.ten, ma: o.ma || '', loai, chuKy: o.chuKy || 'thang', soNgay: +o.soNgay || 1, soChan, soKy: +o.soKy || soChan, gop: +o.gop, hoaHong: +o.thao || 0, thaoDV: 'd', kieuThao: o.kieuThao === 'ky1' ? 'ky1' : 'khihot',
    thamCD: loai === 'dau' || o.cachHot === 'dau' || o.congThuc === 'dau' ? 0 : +o.tham || 0, congThuc: o.congThuc, lanGop: +o.lanGop || 1, giaSan: +o.giaSan || 0, cachHot: o.cachHot || (loai === 'gop' ? 'xepky' : loai === 'botham' ? 'thamcd' : loai === 'dau' ? 'dau' : 'xepky'), batDau: o.batDau || ymd(new Date()), gioKhui: o.gio ? [o.gio] : ['19:00'], buoi: ['chieu'],
    phiThamGia: 0, buoc: 10000, tienDan: 0, trangThai: 'chay', quyDinh: o.ghiChu || '', bankId: (s.banks.find(b => b.def) || s.banks[0] || {}).id || '' }; // tài khoản nhận mặc định → không bị tách bill
  s.days.push(d); const cs = []; for (let i = 1; i <= soChan; i++) { const c = { id: uid('c'), dayId: d.id, memberId: memId(i), stt: i }; cs.push(c); s.chans.push(c); }
  const S0 = S; S = s; try {
    (o.kys || []).slice().sort((a, b) => a.k - b.k).forEach(x => { const st = x.hot === 'toi' ? (cs.find(c => c.memberId === 'me' && !wonKy(s, c)) || {}).stt : +x.hot;
      let c = cs.find(c2 => c2.stt === st && !wonKy(s, c2)); if (!c) c = cs.find(c2 => c2.memberId !== 'me' && !wonKy(s, c2)); if (!c) throw new Error('Dây "' + o.ten + '": kỳ ' + x.k + ' không còn chân sống để hốt');
      if (x.ngay && x.ngay !== ymd(kyDate(d, x.k))) { d.lich = d.lich || {}; d.lich[x.k] = x.ngay; }
      s.kys.push({ id: uid('k'), dayId: d.id, k: +x.k, chanId: c.id, tham: x.tham != null ? +x.tham : thamMD(d, +x.k), cach: loai === 'dau' ? 'dau' : 'xepky', date: kyDate(d, +x.k).toISOString(), bids: [] }); });
    const no = new Set((o.chuaDong || []).map(String)), done = doneKy(s, d);
    for (let k = 1; k <= done; k++) cs.forEach(c => { if (no.has(String(k)) || no.has(k + ':' + c.stt)) return; const a = dueOf(s, d, c, k); if (a > 0) s.pays.push({ id: uid('p'), dayId: d.id, chanId: c.id, k, amount: a, method: 'tm', note: 'Nhập từ app cũ', t: kyDate(d, k).toISOString() }); });
  } finally { S = S0; }
  if (d.trangThai === 'chay' && doneKy(s, d) >= d.soKy) d.trangThai = 'ketthuc';
  return d;
}
const NHAP_HD = `<div class="f-note" style="margin:0 0 6px">Dán <b>mã nhập</b> (trợ lý chép từ hình chụp app cũ của bạn) vào ô dưới rồi bấm <b>Xem trước</b>. Dữ liệu được <b>thêm vào</b>, không xóa dây đang có.</div><textarea class="inp" id="nhMa" rows="7" placeholder='{"loai":"chu","day":[...]}' style="font-family:monospace;font-size:12px"></textarea><div id="nhXem" class="f-note"></div>`;
// App Chủ Hụi
window.nhapDuLieu = () => { const m = modal(`${cardH('📥', 'Nhập dữ liệu từ app khác')}${NHAP_HD}<div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-white" id="nhXemBtn">👁 Xem trước</button><button class="btn btn-pink" id="nhOk" disabled>📥 Nhập</button></div>`);
  const thu = () => { const o = nhapDocMa($('#nhMa', m).value); if (!o || !(Array.isArray(o.day) || Array.isArray(o.hv))) throw new Error('Mã chưa đúng – kiểm tra lại đã dán đủ'); const s = JSON.parse(JSON.stringify(S)), n0 = s.members.length;
    (o.hv || []).forEach(x => { const [ten, sdt] = String(x || '').split('|').map(v => (v || '').trim()); if (!ten) return; const mm = s.members.find(y => tenKhop(y.name) === tenKhop(ten)); if (mm) { if (sdt && !mm.phone) mm.phone = sdt; return; } s.members.push({ id: uid('m'), name: ten, phone: sdt || '', joined: ymd(new Date()) }); });
    if (o.chuHui && !s.days.length) Object.assign(s.owner, { name: o.chuHui.ten || s.owner.name, shop: o.chuHui.shop || s.owner.shop, phone: o.chuHui.sdt || s.owner.phone });
    const ds = (o.day || []).map(x => nhapDay(s, x, i => { const [ten, sdt] = String((x.chans || [])[i - 1] || ('Chân ' + i)).split('|').map(v => (v || '').trim());
      let mm = s.members.find(y => tenKhop(y.name) === tenKhop(ten) && (!sdt || !y.phone || normPhone(y.phone) === normPhone(sdt)));
      if (!mm) { mm = { id: uid('m'), name: ten, phone: sdt || '', joined: ymd(new Date()) }; s.members.push(mm); } else if (sdt && !mm.phone) mm.phone = sdt; return mm.id; }));
    return { s, ds, moi: s.members.length - n0 }; };
  $('#nhXemBtn', m).onclick = () => { try { const r = thu(); $('#nhXem', m).innerHTML = `✅ Đọc được <b>${r.ds.length} dây</b>, thêm <b>${r.moi} hụi viên mới</b>:<br>` + r.ds.map(d => `• ${esc(d.ten)} – ${money(d.gop)} · ${d.soChan} chân · đã khui ${r.s.kys.filter(k => k.dayId === d.id).length}/${d.soKy} kỳ`).join('<br>'); $('#nhOk', m).disabled = false; } catch (e) { $('#nhXem', m).innerHTML = `<span class="c-red">⚠️ ${esc(e.message)}</span>`; $('#nhOk', m).disabled = true; } };
  $('#nhOk', m).onclick = () => { try { const r = thu(); S = r.s; log('Nhập dữ liệu', r.ds.length + ' dây'); save(); closeModal(); toast(r.ds.length ? `📥 Đã nhập ${r.ds.length} dây` : `📥 Đã thêm ${r.moi} hụi viên`); go(r.ds.length ? '#/days' : '#/members'); render(); } catch (e) { toast('⚠️ ' + e.message); } };
};
window.xoaHet = () => askConfirm('Xóa TOÀN BỘ dây hụi, hụi viên, thu chi, phiếu của tài khoản này? Không khôi phục được.', () => { const u = S.uid, o = S.owner, bk = S.banks; S = emptyS(); S.uid = u; S.owner = o; S.banks = bk; save(); toast('🗑 Đã xóa hết dữ liệu'); go('#/home'); });
window.xoaDayHet = () => askConfirm(`Xóa TẤT CẢ ${S.days.length} dây hụi (kèm kỳ khui, tiền đóng, phiếu giao, tất toán)? Hụi viên, tên tiệm, ngân hàng được GIỮ LẠI để tạo dây mới. Không khôi phục được.`, () => { S.days = []; S.chans = []; S.kys = []; S.pays = []; S.bills = []; S.tatToan = []; S.sangs = []; S.phat = []; S.hvBao = []; S.logs = []; save(); toast('🗑 Đã xóa hết dây hụi – tạo dây mới nhé'); go('#/home'); });
window.duLieuMau = () => askConfirm('Thay dữ liệu hiện tại bằng dữ liệu mẫu (4 dây, 12 hụi viên) để thử?', () => { const u = S.uid; S = seed(); S.uid = u; save(); toast('📦 Đã tải dữ liệu mẫu'); go('#/home'); });
window.logout = async () => { if (CLOUD) { try { await FB.signOut(fbAuth); } catch (_) {} localStorage.removeItem('hui_demo_v1'); load(); } localStorage.removeItem('hui_login'); go('#/login'); };

function nhacChot() { // dây đã qua giờ khui mà chủ hụi chưa chốt người hốt (chưa ra phiếu giao hụi)
  const now = new Date(), out = [];
  S.days.forEach(d => { if (d.trangThai !== 'chay') return;
    if (d.loai === 'hotky1') { if (d.giaoHui !== 'da' && new Date(d.batDau + 'T00:00') <= now) out.push({ d, k: 1, t: new Date(d.batDau + 'T00:00'), hk1: 1 }); return; }
    const k = doneKy(S, d) + 1; if (k > d.soKy) return; const t = kyDate(d, k); const [h, mi] = String((d.gioKhui || ['08:00'])[0]).split(':').map(Number); t.setHours(h || 0, mi || 0, 0, 0);
    if (t <= now) out.push({ d, k, t }); });
  return out.sort((a, b) => a.t - b.t);
}
const treTxt = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 60 ? `${m} phút` : m < 1440 ? `${Math.floor(m / 60)} giờ` : `${Math.floor(m / 1440)} ngày`; };
const nhacItem = x => `<div class="nh-row"><div class="nh-t">${tenDay(x.d)} <small>${x.hk1 ? 'HK1 chưa giao' : `kỳ ${x.k}/${x.d.soKy} · ${x.t.toTimeString().slice(0, 5)} ${fdate(x.t).slice(0, 5)}`}</small><small class="c-red"> · trễ ${treTxt(x.t)}</small></div><button class="nh-b pk" onclick="closeModal();${x.hk1 ? `go('#/hot/${x.d.id}')` : `chotMo('nhac','${x.d.id}')`}">${x.hk1 ? 'Giao' : 'Chốt'}</button></div>`;
// Phiếu giao hụi: trạng thái đã giao / chưa giao / chờ tới ngày giao
const pgTT = b => { if (b.huy) return 'huy'; if (b.xnGiao) return 'da'; const d = day(b.dayId), ng = d && d.loai === 'gop' ? ngayGiao(d, b.k) : b.ngayGiao; return ng && d0(new Date()) < d0(ng) ? 'cho' : 'chua'; };
const pgNgayGiao = b => { const d = day(b.dayId); return d && d.loai === 'gop' ? ngayGiao(d, b.k) : b.ngayGiao ? new Date(b.ngayGiao) : new Date(b.t); };
const chuaGiao = () => (S.bills || []).filter(b => pgTT(b) === 'chua' && day(b.dayId)).sort((a, b) => pgNgayGiao(a) - pgNgayGiao(b));
function chuaDong() { // hụi viên còn thiếu tiền các kỳ đã khui hoặc đã qua giờ chốt đóng
  const now = new Date(), by = {};
  S.days.forEach(d => { if (d.trangThai === 'ketthuc') return; const done = doneKy(S, d);
    daysChans(S, d.id).forEach(c => { if (c.pass) return; for (let k = 1; k <= d.soKy; k++) { if (k > done && (d.trangThai !== 'chay' || isDau(d) || (d.loai === 'gop' && d.cachHot === 'dau') || hanDong(d, k) > now)) break; // đấu: chỉ tính kỳ đã khui (biết thăm)
      const thieu = dueOf(S, d, c, k) - paidOf(S, c.id, k); if (thieu <= 0) continue;
      const g = by[c.memberId] = by[c.memberId] || { m: member(c.memberId), tien: 0, items: [] }; g.tien += thieu; g.items.push({ d, k, c, thieu, han: hanDong(d, k) }); } }); });
  return Object.values(by).filter(g => g.m).sort((a, b) => b.tien - a.tien);
}
function dongHomNay() { const now = new Date(), hom = ymd(now), by = {};
  S.days.forEach(d => { if (d.trangThai !== 'chay' || d.loai === 'hotky1') return; for (let k = 1; k <= d.soKy; k++) { const ng = ymd(kyDate(d, k)); if (ng > hom) break; if (ng < hom || hanDong(d, k) <= now) continue;
    daysChans(S, d.id).forEach(c => { if (c.pass || !member(c.memberId)) return; const a = dueOf(S, d, c, k) - paidOf(S, c.id, k); if (a <= 0) return; const g = by[c.memberId] = by[c.memberId] || { m: member(c.memberId), tien: 0, ds: [] }; g.tien += a; g.ds.push(d); }); } });
  return Object.values(by).sort((a, b) => b.tien - a.tien); }
const dhnItem = g => `<div class="nh-row"><div class="nh-t" onclick="dongNgay('${g.m.id}')"><b>${esc(g.m.name)}</b> <b class="c-blue">${money(g.tien)}</b> <small><u>Xem các ngày ›</u></small></div><button class="nh-b" onclick="closeModal();go('#/bill/${g.m.id}')">Bill</button><button class="nh-b pk" onclick="nhacDongHV('${g.m.id}')">💬 Gửi</button></div>`;
const cdItem = g => { const ds = [...new Set(g.items.map(x => x.d.id))].map(id => day(id)); const cu = g.items.reduce((a, x) => x.han < a ? x.han : a, new Date());
  return `<div class="nh-row">${ckNhac('dong', g.m.id)}<div class="nh-t" onclick="nhacTick('dong','${g.m.id}')"><b>${esc(g.m.name)}</b> <b class="c-red">${money(g.tien)}</b>${daGuiTag(g.m.id)}<br><small>${g.items.length} kỳ · ${ds.map(d => tenDay(d)).join(', ')} · <span class="c-red">trễ ${treTxt(cu)}</span> · <u onclick="event.stopPropagation();dongNgay('${g.m.id}')">Xem các ngày ›</u></small></div><button class="nh-b" onclick="closeModal();go('#/bill/${g.m.id}')">Bill</button><button class="nh-b pk" onclick="nhacDongHV('${g.m.id}')">💬 Gửi</button></div>`; };
window.nhacDay = id => { const d = day(id); if (!d) return; // nhắc đóng / nhắc nợ 1 dây = gửi hình bill cho từng hụi viên còn thiếu
  const ms = [...new Set(daysChans(S, id).map(c => c.memberId))].map(mid => ({ m: member(mid), r: memberInDay(S, d, mid) })).filter(x => x.m && x.r.debt > 0).sort((a, b) => b.r.debt - a.r.debt);
  modal(`${cardH('🔔', 'Nhắc đóng tiền – ' + esc(d.ten))}${ms.length ? `<div class="nh-note">${ms.length} hụi viên còn thiếu · tổng <b class="c-red">${money(ms.reduce((a, x) => a + x.r.debt, 0))}</b> · bấm 💬 Gửi bill để gửi hình bill qua Zalo</div>${ms.map(x => `<div class="pay-line"><span><b>${esc(x.m.name)}</b><br><small>${x.r.chans.length} chân · thiếu ${money(x.r.debt)}${x.m.phone ? ' · ' + esc(x.m.phone) : ''}</small></span><button class="btn btn-pink btn-sm" onclick="nhacDongHV('${x.m.id}')">💬 Gửi bill</button></div>`).join('')}` : '<div class="nh-note">✔ Tất cả hụi viên dây này đã đóng đủ</div>'}<button class="btn btn-white mt" style="width:100%" onclick="closeModal()">Đóng</button>`); };
window.inBill = () => { if (!$('#billBox')) return; document.body.classList.add('in-bill'); const b = $('.bill2') || $('.tt-sheet'), tf = b && b.style.transform; if (b) b.style.transform = 'none';
  const xong = () => { document.body.classList.remove('in-bill'); if (b) b.style.transform = tf; window.removeEventListener('afterprint', xong); fitBill(); };
  window.addEventListener('afterprint', xong); setTimeout(() => { window.print(); setTimeout(xong, 1500); }, 100); toast('🖨️ Chọn máy in, hoặc "Lưu dưới dạng PDF"'); };
window.inTrang = () => { document.body.classList.add('in-trang'); const xong = () => { document.body.classList.remove('in-trang'); window.removeEventListener('afterprint', xong); }; window.addEventListener('afterprint', xong); setTimeout(() => { window.print(); setTimeout(xong, 1500); }, 100); };
window.hinhQuay = async id => { const d = day(id), cv0 = $('#wheelCv'), ws = wheelState[id] || {}; if (!cv0) return;
  const W = 900, cv = document.createElement('canvas'); cv.width = W; cv.height = 1080; const g = cv.getContext('2d');
  g.fillStyle = '#fff6fb'; g.fillRect(0, 0, W, 1080); g.textAlign = 'center'; g.fillStyle = '#6a1b9a'; g.font = 'bold 44px sans-serif'; g.fillText('VÒNG QUAY HỐT HỤI', W / 2, 64);
  g.font = 'bold 32px sans-serif'; g.fillStyle = '#c2185b'; g.fillText(`${d.ten} · Kỳ ${Math.min(doneKy(S, d) + (ws.result ? 0 : 1), d.soKy)}`, W / 2, 112);
  g.save(); g.translate(W / 2, 560); g.rotate((ws.rot || 0) * Math.PI / 180); g.drawImage(cv0, -400, -400, 800, 800); g.restore();
  g.font = '60px sans-serif'; g.fillText('📍', W / 2, 190);
  const rs = $('#wheelResult'); g.fillStyle = '#1a1a1a'; g.font = 'bold 38px sans-serif'; g.fillText(rs ? rs.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) : '', W / 2, 1010);
  g.font = '24px sans-serif'; g.fillStyle = '#666'; g.fillText(`${S.owner.shop} · ${fdate(new Date())} ${ftime(new Date()).slice(0, 5)}`, W / 2, 1056);
  const cvK = leKhung(cv, { tag: d.ten || d.ma }); const blob = await new Promise(r => cvK.toBlob(r, 'image/png')); const file = new File([blob], `vong-quay-${(d.ten || d.ma).replace(/\s+/g, '-')}.png`, { type: 'image/png' }), url = URL.createObjectURL(blob);
  window.__billFile = file; window.__billUrl = url; window.__billWhy = 'quay'; window.__billMid = '';
  modal(`${cardH('🎡', 'Hình kết quả vòng quay')}<img src="${url}" style="width:100%;border-radius:10px;border:1px solid #ddd"><div class="grid g2 mt"><button class="btn btn-pink" onclick="shareBill()">💬 Gửi Zalo</button><button class="btn btn-white" onclick="taiBill()">🖼️ Lưu hình</button></div><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button></div>`); };
window.khoiPhuc = () => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = () => { const f = inp.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { let x; try { x = JSON.parse(rd.result); } catch (e) { return toast('⚠️ File không đúng định dạng sao lưu'); }
    if (!x || !Array.isArray(x.days) || !Array.isArray(x.members)) return toast('⚠️ Không phải file sao lưu của app');
    askConfirm(`Thay TOÀN BỘ dữ liệu hiện tại bằng file sao lưu (${x.days.length} dây, ${x.members.length} hụi viên)? Nên bấm "Sao lưu dữ liệu" trước để giữ bản hiện tại.`, () => {
      const u = S.uid; S = x; if (u) S.uid = u; ['chans', 'kys', 'pays', 'logs', 'banks'].forEach(k => S[k] = S[k] || []); S.owner = S.owner || {}; const ids = new Set(S.days.map(d => d.id)); ['chans', 'kys', 'pays'].forEach(k => S[k] = S[k].filter(x => ids.has(x.dayId))); if (S.bills) S.bills = S.bills.filter(x => ids.has(x.dayId)); fixS(); log('Khôi phục dữ liệu', f.name); save(); go('#/home'); render(); toast('✔ Đã khôi phục dữ liệu'); }); }; rd.readAsText(f); };
  inp.click(); };
window.moMenu = () => { const d0 = (S.days[0] || {}).id; const it = [['🏠', 'Trang chủ', "go('#/home')"], ['📝', 'Tạo dây hụi', "go('#/create')"], ['📋', 'Danh sách dây', "go('#/days')"], ['👭', 'Hụi viên', "go('#/members')"], ['👛', 'Thu chi', `go('#/collect/${d0}')`], ['📒', 'Công nợ', `go('#/debt/${d0}')`], ['🎡', 'Vòng quay', `go('#/wheel/${d0}')`], ['👑', 'Hốt hụi', `go('#/hot/${d0}')`], ['🧾', 'Phiếu giao hụi', "go('#/giaohui')"], ['💰', 'Sổ quỹ', "go('#/soquy')"], ['📈', 'Thống kê', "go('#/thongke')"], ['🔔', 'Nhắc việc', 'xemNhac()'], ['⚙️', 'Cài đặt', "go('#/settings')"], ['☁️', 'Sao lưu', 'exportData()'], ['📥', 'Khôi phục', 'khoiPhuc()'], ['👤', 'Tài khoản', "go('#/account')"], ['👑', 'Bản quyền', "go('#/license')"], ['💗', 'App Hụi Viên', "location.href='hv.html'"], ['⇥', 'Đăng xuất', 'logout()']];
  modal(`${cardH('☰', 'Menu')}<div class="tiles" style="grid-template-columns:repeat(3,1fr)">${it.map(([e, t, f]) => `<button class="tile sm" onclick="closeModal();${f}"><span class="em">${e}</span>${t}</button>`).join('')}</div><button class="btn btn-white mt" style="width:100%" onclick="closeModal()">Đóng</button>`); };
window.doiMatKhau = () => { if (!CLOUD || !fbUser) return toast('Bản demo không có mật khẩu'); askConfirm(`Gửi email đặt lại mật khẩu tới ${fbUser.email}?`, async () => { try { await FB.sendPasswordResetEmail(fbAuth, fbUser.email); toast('📧 Đã gửi – mở email để đặt mật khẩu mới'); } catch (e) { toast('⚠️ Chưa gửi được, thử lại sau'); } }); };
window.baoMat = () => modal(`${cardH('🛡️', 'Bảo mật tài khoản')}<div class="pay-line"><span>Đăng nhập</span><b>${CLOUD && fbUser ? ((fbUser.email || '').endsWith(CHU_MAIL) ? 'SĐT ' + esc(fbUser.email.replace(CHU_MAIL, '')) + ' + mật khẩu' : 'Email + mật khẩu') : 'Bản demo trên máy'}</b></div>${CLOUD && fbUser ? `<div class="pay-line"><span>Email</span><b>${esc(fbUser.email || '')}</b></div>` : ''}
  <div class="f-note">🔒 Dữ liệu dây hụi lưu trên máy chủ, chỉ tài khoản của bạn đọc được. Hụi viên chỉ thấy phần của chính họ (theo số điện thoại bạn lưu), tên hụi viên khác được ẩn.<br>Không đưa mật khẩu cho người khác. Dùng máy chung thì nhớ Đăng xuất.</div><button class="btn btn-white mt" style="width:100%" onclick="closeModal()">Đóng</button>`);
window.thietBi = () => modal(`${cardH('💻', 'Thiết bị này')}<div class="pay-line"><span>Mã máy</span><b>${DEV_ID.slice(0, 6).toUpperCase()}</b></div><div class="pay-line"><span>Loại máy</span><b>${COARSE ? '📱 Điện thoại / máy tính bảng' : '💻 Máy tính'}</b></div><div class="pay-line"><span>Đồng bộ</span><b>${CLOUD && fbUser ? esc(fbState || '☁️') : 'Chỉ lưu trên máy'}</b></div>${fbLastT ? `<div class="pay-line"><span>Lần đồng bộ cuối</span><b>${fdate(fbLastT)} ${ftime(fbLastT).slice(0, 5)}</b></div>` : ''}
  <div class="f-note">Đăng nhập cùng tài khoản trên máy khác sẽ thấy dữ liệu giống nhau. Muốn máy khác thoát: vào máy đó bấm Đăng xuất, hoặc đổi mật khẩu.</div><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button><button class="btn btn-pink" onclick="closeModal();logout()">⇥ Đăng xuất máy này</button></div>`);
window.nhacDongHV = mid => { closeModal(); go('#/bill/' + mid); setTimeout(() => guiBill(mid, 'nhac'), 500); }; // nhắc = gửi hình bill qua Zalo
// Bill hụi viên → hình ảnh (gửi Zalo / lưu hình)
let h2cP = null;
const loadH2C = () => h2cP = h2cP || new Promise((ok, no) => { if (window.html2canvas) return ok(); const sc = document.createElement('script'); sc.src = 'vendor/html2canvas.min.js'; sc.onload = ok; sc.onerror = () => { h2cP = null; no(new Error('load')); }; document.head.appendChild(sc); });
// Gắn biểu tượng lễ vào CHỖ TRỐNG của hình (lề, góc, khoảng giữa các ô): ô lưới nào toàn màu nền (giống màu ở mép trái/phải cùng hàng) thì được trang trí
function leRai(g, cv, oy, s, bay) { let D; try { D = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; } catch (e) { return; }
  const W = cv.width, H = cv.height, c = Math.max(24, Math.round(40 * s)), nx = Math.floor(W / c), ny = Math.floor(H / c), st = Math.max(3, Math.round(c / 8)), free = [];
  for (let j = 0; j < ny; j++) { const pm = new Map(), y0 = j * c; for (let y = y0; y < y0 + c; y += 2) for (let x = 0; x < Math.round(10 * s); x += 2) [x, W - 1 - x].forEach(xx => { const i = (y * W + xx) * 4; pm.set((D[i] >> 2) << 12 | (D[i + 1] >> 2) << 6 | (D[i + 2] >> 2), [D[i], D[i + 1], D[i + 2]]); });
    const pal = [...pm.values()], bg = (i) => { const r = D[i], g2 = D[i + 1], b = D[i + 2]; for (const p of pal) if (Math.abs(p[0] - r) + Math.abs(p[1] - g2) + Math.abs(p[2] - b) <= 14) return true; return false; }; /* đúng màu nền (không phải ô trắng, chữ) */
    free.push([]); for (let i = 0; i < nx; i++) { let n = 0, ok = 0; for (let y = y0 + 1; y < y0 + c; y += st) for (let x = i * c + 1; x < i * c + c; x += st) { n++; if (bg((y * W + x) * 4)) ok++; } free[j].push(ok >= n * 0.97); } }
  free.forEach(row => { const a = row.indexOf(false), b = row.lastIndexOf(false); if (a >= 0) for (let i = a + 1; i < b; i++) row[i] = false; }); // không chen vào giữa bảng / dòng chữ – chỉ lề hai bên và dòng trống
  const fits = (i, j, k) => { if (i + k > nx || j + k > ny) return false; for (let b = j; b < j + k; b++) for (let a = i; a < i + k; a++) if (!free[b][a]) return false; return true; };
  const take = (i, j, k) => { for (let b = Math.max(0, j - 1); b < Math.min(ny, j + k + 1); b++) for (let a = Math.max(0, i - 1); a < Math.min(nx, i + k + 1); a++) free[b][a] = false; };
  const em = (t, x, y, z) => { if (tokVe(g, t, x, y, z, 1)) return; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${z}px 'Noto Color Emoji','Apple Color Emoji','Segoe UI Emoji',sans-serif`; g.fillText(t, x, y); g.textBaseline = 'alphabetic'; };
  let n = 0; const max = Math.max(8, Math.min(40, Math.round(nx * ny / 22)));
  g.save(); g.globalAlpha = 0.92;
  [3, 2, 1].forEach(k => { for (let j = 0; j < ny && n < max; j++) for (let i0 = 0; i0 < nx && n < max; i0++) { const i = (j % 2) ? nx - 1 - i0 : i0; if (!fits(i, j, k)) continue;
    if ((i * 7 + j * 13) % (k === 1 ? 4 : 3) && k < 3) continue; take(i, j, k); em(bay[n % bay.length], (i + k / 2) * c, oy + (j + k / 2) * c, k * c * 0.78); n++; } });
  g.restore(); }
// 🧧 Hình trang trí Tết (token '@ten' → img/tet/ten.webp), dùng thay emoji
const TET_IMG = {}; const tokImg = t => { if (!t || t[0] !== '@') return null; let im = TET_IMG[t]; if (!im) { im = new Image(); im.src = 'img/tet/' + t.slice(1) + '.webp'; TET_IMG[t] = im; } return im; };
const tokH = t => t && t[0] === '@' ? `<img class="tk" src="img/tet/${t.slice(1)}.webp" alt="">` : (t || ''), tokS = s => String(s || '').split(' ').map(tokH).join(' ');
const FONT_BILL = ["700 40px 'Dancing Script'", "500 16px 'Nunito'", "600 16px 'Nunito'", "700 16px 'Nunito'", "800 16px 'Nunito'", "700 20px 'Baloo 2'", "800 20px 'Baloo 2'"], FONT_MAU = 'Ngày tháng năm Đóng hụi ĐẮT Ở Ư ạ ố 0123456789đ'; // chờ đủ font (cả bộ chữ tiếng Việt) rồi mới chụp bill – iPhone mạng chậm chụp lúc font chưa tải → chữ thưa, bảng bị giãn
const fontReady = () => !document.fonts || !document.fonts.load ? Promise.resolve() : Promise.race([Promise.all(FONT_BILL.map(f => document.fonts.load(f, FONT_MAU).catch(() => 0))).then(() => document.fonts.ready), new Promise(ok => setTimeout(ok, 6000))]);
const chuChuan = dc => { dc.documentElement.dataset.cochu = 'vua'; dc.querySelectorAll('#leDeco,.roses,#toast').forEach(x => x.style.display = 'none'); }; // hình bill luôn chụp ở cỡ chữ Vừa – cỡ Lớn (zoom) làm bill giãn, chữ thưa
const tetReady = () => Promise.all([fontReady()].concat(Object.values(TET_IMG)).map(im => !im || !im.src || im.complete ? 0 : new Promise(ok => { im.onload = im.onerror = ok; setTimeout(ok, 3000); })));
function tokVe(g, t, x, y, z, mid) { const toks = String(t).split(' '); if (toks.length > 1 && toks.some(k => k[0] === '@')) { const gap = z * 1.5, x0 = x - (toks.length - 1) * gap / 2; toks.forEach((k, i) => tokVe(g, k, x0 + i * gap, y, z, mid)); return true; }
  const im = tokImg(t); if (!im) return false; if (im.complete && im.naturalWidth) { const h = z * 1.12, w = h * im.naturalWidth / im.naturalHeight, cy = mid ? y : y - z * 0.36; g.drawImage(im, x - w / 2, cy - h / 2, w, h); } return true; }
// 🎉 Khung trang trí theo chủ đề Lễ/Tết & dễ thương cho MỌI hình gửi đi: dải đầu (thông tin chủ hụi + biểu tượng lễ) và dải cuối (lời chúc)
const TET_MOI = ['tetdo', 'tetde', 'tetdv', 'tetsum', 'tetdem', 'tetxuan'], isTetK = k => k === 'tethong' || TET_MOI.includes(k);
// 🧧 icon trên hình bill/phiếu gửi Zalo theo từng giao diện Tết: hình lớn, đèn 2 bên, hoa 2 bên, góc phải/trái chân, thêm, lời chúc
const TET_BILL = { tethong: ['@meo-cuon', '@denlong', '@hoadao', '@hoamai', '@meo-vang', '@lixi', [], 'Vạn Sự Như Ý'], tetdo: ['@lan', '@denlong', '@hoadao', '@hoamai', '@lan', '@lixi-de', [], 'Phát Tài Phát Lộc'],
  tetde: ['@de-phattai', '@denlong2', '@canh-dao2', '@canh-mai2', '@de-ao', '@lixi2', ['@phao2', '@banhchung2', '@cay-quat2', '@ca-chep'], 'Phát Tài Phát Lộc'], tetdv: ['@de-vespa', '@denlong2', '@canh-dao2', '@canh-mai2', '@de-lixi', '@de-banhchung', ['@de-phao', '@de-spa', '@de-aodai'], 'An Khang Thịnh Vượng'], tetsum: ['@begai2', '@denlong2', '@duahau2', '@canh-mai2', '@betrai', '@banhchung2', ['@phao2', '@mutet', '@xe-dao', '@noi-banh'], 'Sum Vầy Đoàn Viên'],
  tetdem: ['@lan', '@phao-hoa-vang', '@tim', '@tim', '@nam-2027', '@phao-hoa-vang', ['@lan', '@tim'], 'Chúc Mừng Năm Mới 2027'], tetxuan: ['@lan-hong', '@canh-dao', '@hoa-dao-ve', '@hoa-mai-ve', '@hoa-sen', '@canh-mai', ['@hoa-anhdao', '@hoa-cuc'], 'Xuân Sang An Khang'] };
const tetB = k => TET_BILL[k] || TET_BILL.tethong;
const leKey = () => window.HV ? (() => { try { return JSON.parse(localStorage.getItem('hv_theme')); } catch (e) { return null; } })() : S.owner.billTheme;
function chuDong() { const o = S.owner, bk = S.banks.find(b => b.def) || S.banks[0]; return [[o.phone && 'SĐT: ' + o.phone, o.address && 'ĐC: ' + o.address].filter(Boolean).join(' · '), bk && bk.no ? `${bk.bank} · STK: ${bk.no}` : ''].filter(Boolean); }
function leChu(g, W, y, LM, F) { if (!LM) return y; g.textAlign = 'center'; g.fillStyle = LM.mau; g.shadowColor = LM.sang ? 'transparent' : 'rgba(0,0,0,.35)'; g.shadowBlur = 8;
  chuDong().forEach(t => { let fs = 32; do { g.font = `800 ${fs}px ${F}`; } while (g.measureText(t).width > W - 120 && --fs > 18); y += 44; g.fillText(t, W / 2, y); }); g.shadowBlur = 0; return y + 6; }
function leMau() { const le = BILL_LE[leKey()]; if (!le) return null;
  const lg = (le[7].match(/linear-gradient\([^)]*\)[^,]*$/) || [le[7]])[0], cols = (lg.match(/#[0-9a-f]{6}|#[0-9a-f]{3}\b/gi) || [le[1], le[2]]);
  const lum = c => { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const v = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); return (v[0] * 299 + v[1] * 587 + v[2] * 114) / 1000; };
  const sang = cols.reduce((a, c) => a + lum(c), 0) / cols.length > 165;
  return { le, cols, sang, mau: sang ? (le[11] || le[1]) : '#ffffff', nen: (g, W, H) => { const gr = g.createLinearGradient(0, 0, W * 0.4, H); cols.forEach((c, i) => gr.addColorStop(cols.length > 1 ? i / (cols.length - 1) : 0, c)); g.fillStyle = gr; g.fillRect(0, 0, W, H); } }; }
function leKhung(cv, o = {}) { const key = leKey(), le = BILL_LE[key]; if (!le || !cv) return cv;
  const W = cv.width, s = W / 1080, info = o.info !== false, HH = Math.round((info ? 400 : 250) * s), FH = Math.round(150 * s);
  const out = document.createElement('canvas'); out.width = W; out.height = HH + cv.height + FH; const g = out.getContext('2d');
  const { cols, sang, mau } = leMau();
  const band = (y, h) => { const gr = g.createLinearGradient(0, y, W * 0.35, y + h * 2.2); cols.forEach((c, i) => gr.addColorStop(cols.length > 1 ? i / (cols.length - 1) : 0, c)); g.fillStyle = gr; g.fillRect(0, y, W, h);
    g.fillStyle = sang ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.22)'; for (let i = 0; i < 46; i++) { const x = (i * 197 % 1000) / 1000 * W, yy = y + ((i * 131 % 997) / 997) * h; g.beginPath(); g.arc(x, yy, (2 + i % 4) * s, 0, 7); g.fill(); } };
  const tx = (t, x, y, f, al = 'left', mw) => { g.textAlign = al; g.font = f; g.fillStyle = mau; g.shadowColor = sang ? 'transparent' : 'rgba(0,0,0,.35)'; g.shadowBlur = 6 * s; if (mw) { let fs = parseFloat(f.match(/(\d+(\.\d+)?)px/)[1]); while (g.measureText(t).width > mw && fs > 12) { fs -= 1; g.font = f.replace(/\d+(\.\d+)?px/, fs + 'px'); } } g.fillText(t, x, y); g.shadowBlur = 0; };
  const em = (t, x, y, z) => { if (tokVe(g, t, x, y, z * s)) return; g.textAlign = 'center'; g.shadowBlur = 0; g.font = `${z * s}px 'Noto Color Emoji','Apple Color Emoji','Segoe UI Emoji',sans-serif`; g.fillText(t, x, y); };
  const bay = (LE_BAY[key] || le[8].join(' ')).split(' '), F = "Nunito, sans-serif", FB = "'Baloo 2', Nunito, sans-serif";
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, out.height); band(0, HH); g.drawImage(cv, 0, HH); if (o.rai !== false) leRai(g, cv, HH, s, bay); band(HH + cv.height, FH);
  g.fillStyle = '#f5c542'; g.fillRect(0, HH - 5 * s, W, 5 * s); g.fillRect(0, HH + cv.height, W, 5 * s);
  g.save(); g.globalAlpha = 0.9; em(le[9], W / 2, 52 * s, 34); g.restore();
  if (info) { const o2 = S.owner, bk = S.banks.find(b => b.def) || S.banks[0], mw = W * 0.5; let y = 178 * s;
    tx('Chủ hụi: ' + (o2.shop || o2.name || ''), 40 * s, y, `800 50px ${FB}`.replace('50px', 50 * s + 'px'), 'left', mw); y += 50 * s;
    [o2.phone && 'SĐT: ' + o2.phone, o2.address && 'ĐC: ' + o2.address, bk && bk.no && `${bk.bank} · STK: ${bk.no}`].filter(Boolean).forEach(l => { tx(l, 40 * s, y, `700 ${30 * s}px ${F}`, 'left', mw); y += 42 * s; });
    (o.tag ? [o.tag] : []).concat(['Ngày: ' + fdate(new Date())]).forEach((l, i) => tx(l, W - 36 * s, (160 + i * 42) * s, `800 ${30 * s}px ${F}`, 'right', W * 0.36));
    if (isTetK(key)) { const TB = tetB(key); TB[6].forEach((t, i) => em(t, W * (0.6 + i * 0.1), HH - 150 * s + (i % 2) * 60 * s, 70)); const m = tokImg(TB[0]); if (m && m.complete && m.naturalWidth) { const h = HH * 0.46, w = h * m.naturalWidth / m.naturalHeight; g.drawImage(m, W * 0.8 - w / 2, HH - 6 * s - h, w, h); } } else { em(le[8][0], W * 0.66, HH - 30 * s, 150); em(le[8][1], W * 0.86, HH - 26 * s, 128); } em(bay[2] || bay[0], W * 0.555, HH - 26 * s, 58); em(bay[3] || bay[1], W * 0.965, HH - 120 * s, 46); em(bay[4] || bay[0], W * 0.76, HH - 150 * s, 40); em(bay[1], 60 * s, HH - 22 * s, 44); em(bay[5] || bay[2], 140 * s, HH - 28 * s, 34);
  } else { em(le[8][0], W * 0.12, HH - 36 * s, 120); em(le[8][1], W * 0.88, HH - 36 * s, 120); em(bay[2] || bay[0], W * 0.25, HH - 24 * s, 44); em(bay[3] || bay[1], W * 0.75, HH - 24 * s, 44); tx(le[10] || le[0], W / 2, HH * 0.6, `800 ${44 * s}px ${FB}`, 'center', W * 0.62); }
  if (isTetK(key)) { const im = (t, x, y, h, al = 'c') => { const m = tokImg(t); if (!m || !m.complete || !m.naturalWidth) return; const w = h * m.naturalWidth / m.naturalHeight; g.drawImage(m, al === 'l' ? x : al === 'r' ? x - w : x - w / 2, y - h, w, h); };
    if (!info) { g.fillStyle = cols[0]; g.fillRect(0, 22 * s, W, HH - 27 * s); band(0, HH - 5 * s); const TB = tetB(key); im(TB[0], W / 2, HH - 6 * s, HH * 0.82); im(TB[2], 0, HH * 0.62, HH * 0.6, 'l'); im(TB[3], W, HH * 0.62, HH * 0.6, 'r'); im(TB[1], W * 0.27, HH - 30 * s, 120 * s); im(TB[1], W * 0.73, HH - 30 * s, 120 * s); }
    const fy0 = HH + cv.height; band(fy0 + 5 * s, FH - 5 * s); const TF = tetB(key), rw = (t, h) => { const m = tokImg(t); return m && m.naturalWidth ? h * m.naturalWidth / m.naturalHeight : 0; }; im(TF[4], W - 20 * s, fy0 + FH - 4 * s, FH * 0.95, 'r'); im(TF[5], 30 * s, fy0 + FH - 14 * s, FH * 0.62, 'l'); const lx = 30 * s + rw(TF[5], FH * 0.62) + 16 * s, rx = W - 20 * s - rw(TF[4], FH * 0.95) - 16 * s;
    const toi = ['tetdo', 'tetde', 'tetdem'].includes(key); g.textAlign = 'center'; g.fillStyle = toi ? '#ffe066' : key === 'tetdv' ? '#a3122a' : '#7b2fb5'; g.font = `700 ${50 * s}px 'Dancing Script', cursive`; g.shadowColor = toi ? '#5a000a' : '#fff'; g.shadowBlur = 6 * s; { const t = 'Chúc bạn năm mới ' + TF[7] + '!'; let fs = 50 * s; while (g.measureText(t).width > rx - lx && fs > 22 * s) { fs -= 2 * s; g.font = `700 ${fs}px 'Dancing Script', cursive`; } g.fillText(t, (lx + rx) / 2, fy0 + FH * 0.6); } g.shadowBlur = 0;
    return out; }
  const fy = HH + cv.height; em(bay[2] || bay[0], 70 * s, fy + FH - 34 * s, 80); em(bay[0], W - 70 * s, fy + FH - 34 * s, 80); em(bay[1], 170 * s, fy + FH - 26 * s, 46); em(bay[3] || bay[1], W - 170 * s, fy + FH - 26 * s, 46);
  tx(info ? (le[10] || le[0]) : window.HV ? 'App Hụi Viên' : (S.owner.shop || ''), W / 2, fy + FH * 0.62, `800 ${36 * s}px ${FB}`, 'center', W * 0.66);
  return out; }
const zChu = () => ({ nho: 0.9, lon: 1.12, rlon: 1.25 }[document.documentElement.dataset.cochu] || 1), zBill = () => ({ lon: 1.15, rlon: 1.18 }[document.documentElement.dataset.cochu] || 1);
function chuTo(b, zB) { if (zB <= 1) return; const ls = [b, ...b.querySelectorAll('*')].map(el => [el, parseFloat(getComputedStyle(el).fontSize)]); ls.forEach(([el, f]) => { if (f) el.style.fontSize = (f * zB).toFixed(1) + 'px'; }); b.querySelectorAll('td,th').forEach(el => { el.style.whiteSpace = 'normal'; el.style.wordBreak = 'normal'; el.style.overflowWrap = 'normal'; el.style.paddingLeft = el.style.paddingRight = '0'; }); } // cỡ chữ lớn → phóng chữ trong bill, giữ khổ 1000px
/* chụp cố định từ góc trên: không lệch khi trang đang kéo xuống (iPhone bị trắng phía trên, mất phần dưới) */
const H2C_OPT = b => ({ scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false, onclone: chuChuan, scrollX: 0, scrollY: 0, windowWidth: Math.max(b.scrollWidth, 1000), windowHeight: Math.max(b.scrollHeight, 800) });
async function billHinh() { await loadH2C(); await tetReady(); const src = $('.bill2') || $('.tt-sheet'); if (!src) throw new Error('nobill');
  const w = Math.round(src.getBoundingClientRect().width / zChu() / (parseFloat((getComputedStyle(src).transform.match(/matrix\(([^,]+)/) || [])[1]) || 1)), box = document.createElement('div'); // chụp bản sao ngoài #app → không bị zoom cỡ chữ (zoom làm chữ thưa, bảng giãn)
  box.className = 'wrap'; box.style.cssText = `position:fixed;left:-20000px;top:0;width:${src.classList.contains('bill2') ? 1000 : w}px;max-width:none;padding:0;margin:0;pointer-events:none`;
  const b = src.cloneNode(true); b.removeAttribute('data-h2c'); b.style.transform = 'none'; b.style.margin = '0'; [...src.querySelectorAll('canvas')].forEach((c, i) => { const c2 = b.querySelectorAll('canvas')[i]; if (c2) { c2.width = c.width; c2.height = c.height; c2.getContext('2d').drawImage(c, 0, 0); } });
  const wr = document.createElement('div'); wr.className = 'bill-fit'; wr.style.cssText = 'overflow:visible;height:auto'; wr.appendChild(b); box.appendChild(wr); document.body.appendChild(box);
  try { if (window.HV) { const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/\dđ/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/(\d)đ(?![A-Za-zÀ-ỹ])/g, '$1'); } const zB = src.classList.contains('bill2') ? zBill() : 1; chuTo(b, zB); return leKhung(await html2canvas(b, H2C_OPT(b)), { info: false, rai: zB === 1 }); } finally { box.remove(); } }
/* Làm sẵn hình khi mở phiếu → bấm "Gửi Zalo" mở khung chia sẻ ngay (iPhone chỉ cho chia sẻ ngay lúc bấm) */
const hinhKey = () => { const b = $('.bill2') || $('.tt-sheet'); if (!b) return ''; const t = b.innerHTML; let h = 5381; for (let i = 0; i < t.length; i += 3) h = (h * 33 + t.charCodeAt(i)) | 0; return location.hash + '|' + leKey() + '|' + t.length + '|' + h; };
let preH = null, preT = 0;
function preHinh() { clearTimeout(preT); preT = setTimeout(async () => { const k = hinhKey(); if (!k || (preH && preH.key === k)) return; try { const cv = await billHinh(); const blob = await new Promise(r => cv.toBlob(r, 'image/png')); if (hinhKey() === k) preH = { key: k, blob }; } catch (e) {} }, 900); }
async function guiNgay(name, title, done) { const P = preH && preH.key === hinhKey() ? preH : null; if (!P || !navigator.canShare) return false;
  const f = new File([P.blob], name, { type: 'image/png' }); if (!navigator.canShare({ files: [f] })) return false;
  try { await navigator.share({ files: [f], title }); if (done) done(); toast('✔ Đã gửi'); } catch (e) { if (e && e.name !== 'AbortError') return false; } return true; }
window.guiBill = async (mid, why) => { const m = member(mid); if (!m) return;
  if (why !== 'luu' && await guiNgay(tenBill(m), tdBill(m), () => { window.__billMid = mid; window.__billWhy = why; ghiNhacBill(); })) return; toast('⏳ Đang tạo hình bill…');
  let cv; try { cv = await billHinh(); } catch (e) { return toast('⚠️ Không tạo được hình bill'); }
  const blob = await new Promise(r => cv.toBlob(r, 'image/png')); const ten = tenBill(m); const file = new File([blob], ten, { type: 'image/png' }); const url = URL.createObjectURL(blob);
  const g = billGroups(mid), cur = g.gs.find(x => x.key === billSel[mid]) || g.gs[0];
  window.__billFile = file; window.__billUrl = url; window.__billWhy = why; window.__billMid = mid;
  modal(`${cardH('💬', why === 'nhac' ? 'Nhắc đóng hụi – gửi bill' : 'Gửi bill hụi viên')}<div class="f-note" style="margin:0 0 6px">Hình bill của <b>${esc(m.name)}</b>${g.gs.length > 1 ? ` – <b>${esc(cur.ten)}</b> (bill ${g.gs.indexOf(cur) + 1}/${g.gs.length}; chọn bill khác ở trên rồi gửi tiếp)` : ''} · ${cur.net >= 0 ? 'phải đóng' : 'chủ hụi trả'} <b class="c-red">${money(Math.abs(cur.net))}</b></div>
    <img src="${url}" style="width:100%;border-radius:10px;border:1px solid #ddd">
    <div class="grid g2 mt"><button class="btn btn-pink" onclick="shareBill()">💬 Gửi Zalo</button><button class="btn btn-white" onclick="taiBill()">🖼️ Lưu hình</button></div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button></div>`); };
const ghiNhacBill = () => { const m = member(window.__billMid); if (m) { S.daGui = S.daGui || {}; S.daGui[m.id] = new Date().toISOString(); log(window.__billWhy === 'nhac' ? 'Nhắc đóng hụi (gửi bill)' : 'Gửi bill hụi viên', m.name); save(); } };
window.taiBill = () => { const a = document.createElement('a'); a.href = window.__billUrl; a.download = window.__billFile.name; document.body.appendChild(a); a.click(); a.remove(); toast('🖼️ Đã lưu hình – mở Zalo, chọn hình để gửi'); };
window.shareBill = async () => { const f = window.__billFile;
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: tdBill(member(window.__billMid) || { name: '' }) }); ghiNhacBill(); closeModal(); toast('✔ Đã gửi bill'); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  taiBill(); ghiNhacBill(); };
const soNhac = () => nhacChot().length + chuaGiao().length + chuaDong().length;
const pgItem = (b, ck) => { const tt = pgTT(b), d = day(b.dayId); return `<div class="nh-row">${ck ? ckNhac('giao', b.id) : ''}<div class="nh-t"${ck ? ` onclick="nhacTick('giao','${b.id}')"` : ''}>${d ? tenDay(d) : esc(b.ten)} <small>kỳ ${b.k}</small> · <b>${esc(b.hv)}</b> <b class="c-green">${money(b.giao)}</b>${ck ? daGuiTag(b.id) : ''}<br><small>${b.so} · ${tt === 'da' ? `<span class="c-green">✔ Đã giao ${fdate(b.xnGiao)}</span>` : tt === 'cho' ? `⏳ Giao ngày ${fdate(pgNgayGiao(b))}` : `<span class="c-red">Chưa giao${pgNgayGiao(b) < d0(new Date()) ? ' · trễ ' + treTxt(pgNgayGiao(b)) : ''}</span>`}</small></div><button class="nh-b" onclick="closeModal();go('#/phieu/${b.id}')">Phiếu</button>${tt === 'chua' ? `<button class="nh-b pk" onclick="${pgDong(b).tong ? `giaoPGTru('${b.id}')` : `xnBill('${b.id}','xnGiao')`}">✔ Giao</button>` : ''}</div>${tt === 'chua' ? pgDongH(b) : tt === 'da' && b.truDong ? `<div class="pg-dong" onclick="dongNgay('${pgDong(b).mid || ''}')">📥 Đã trừ tiền đóng <b class="c-red">${money(b.truDong)}</b> · giao thực <b class="c-green">${money((b.giao || 0) - b.truDong)}</b> <u>Xem các ngày ›</u></div>` : ''}`; };
// đóng hụi các dây hôm nay của người hốt → trừ vào tiền giao
const pgDong = b => { const ky = kyOf(S, b.dayId, b.k), c = ky && (S.chans || []).find(x => x.id === ky.chanId); if (!c || !c.memberId || !member(c.memberId)) return { tong: 0, ds: [] };
  if (b.xnGiao) return { mid: c.memberId, tong: 0, ds: [] };
  const ds = thuHVDs(c.memberId).map(x => ({ ...x, ct: x.ct.filter(y => !(x.l.d.id === b.dayId && y.k === b.k && y.c.id === c.id)) })) /* chỉ bỏ chân hốt – chân sống khác cùng dây cùng kỳ vẫn phải đóng (trừ vào tiền hốt) */.map(x => ({ ...x, tien: x.ct.reduce((a, y) => a + y.a, 0) })).filter(x => x.tien > 0);
  return { mid: c.memberId, ds, tong: ds.reduce((a, x) => a + x.tien, 0) }; };
const pgDongH = b => { const g = pgDong(b); if (!g.tong) return ''; const nt = (b.giao || 0) - g.tong;
  return `<div class="pg-dong" onclick="dongNgay('${g.mid}')">📥 Đóng hụi tới hôm nay: ${g.ds.map(x => `${tenDay(x.l.d)} <b class="c-red">${money(x.tien)}</b>`).join(' · ')}<br>= Hốt <b class="c-green">${money(b.giao)}</b> − đóng <b class="c-red">${money(g.tong)}</b> → ${nt >= 0 ? `giao <b class="c-green">${money(nt)}</b>` : `thu bù <b class="c-red">${money(-nt)}</b>`} <u>Xem các ngày ›</u></div>`; };
// đóng hụi của 1 hụi viên theo từng ngày (tất cả các ngày)
window.dongNgay = mid => { const m = member(mid); if (!m) return; const g = {}, hom = ymd(new Date());
  S.chans.filter(c => c.memberId === mid && !c.pass).forEach(c => { const d = day(c.dayId); if (!d || d.loai === 'hotky1') return; const n = Math.max(doneKy(S, d), 1);
    for (let k = 1; k <= n; k++) { const due = dueOf(S, d, c, k); if (!(due > 0)) continue; const ng = ymd(kyDate(d, k)), pd = paidOf(S, c.id, k); (g[ng] = g[ng] || []).push({ d, k, due, pd }); } });
  const ks = Object.keys(g).sort().reverse();
  modal(`${cardH('📅', 'Đóng hụi theo ngày – ' + esc(m.name))}<div style="max-height:62vh;overflow:auto">${ks.map(ng => { const ls = g[ng], tg = ls.reduce((a, x) => a + x.due, 0), tp = ls.reduce((a, x) => a + Math.min(x.pd, x.due), 0);
    return `<div class="pg-ngay"><div class="pg-nh"><b>${ng === hom ? 'Hôm nay ' : ''}${fdate(ng)}</b><span>${ls.length} dây · <b>${money(tg)}</b> ${tp >= tg ? '<span class="c-green">✔ Đủ</span>' : `<span class="c-red">còn ${money(tg - tp)}</span>`}</span></div>${ls.map(x => `<div class="pg-nl"><span>${tenDay(x.d)} <small>kỳ ${x.k}</small></span><span>${money(x.due)} ${x.pd >= x.due ? '<span class="c-green">✔</span>' : x.pd > 0 ? `<small class="c-red">thiếu ${money(x.due - x.pd)}</small>` : '<small class="c-red">chưa đóng</small>'}</span></div>`).join('')}</div>`; }).join('') || '<div class="empty">Chưa có kỳ đóng</div>'}</div>
    <button class="btn btn-white mt" style="width:100%" onclick="closeModal()">Đóng</button>`); };
window.giaoPGTru = bid => { const b = S.bills.find(x => x.id === bid), g = pgDong(b), nt = (b.giao || 0) - g.tong;
  askConfirm(`${nt >= 0 ? `Xác nhận ĐÃ GIAO ${money(nt)}` : `Xác nhận ĐÃ THU BÙ ${money(-nt)}`} cho ${b.hv}?\nTiền hốt ${money(b.giao)} − tiền đóng ${money(g.tong)} của ${g.ds.length} dây hôm nay (tự ghi đã đóng).`, () => {
    const t = new Date().toISOString(); g.ds.forEach(x => x.ct.forEach(y => S.pays.push({ id: uid('p'), dayId: x.l.d.id, chanId: y.c.id, k: y.k, amount: y.a, method: 'tm', note: 'Trừ vào tiền hốt', t })));
    b.xnGiao = t; b.truHot = 1; b.truDong = g.tong; log('Giao hụi (trừ tiền đóng)', `${b.hv} – ${b.so} – hốt ${money(b.giao)} – đóng ${money(g.tong)}`); save(); render(); toast(`✔ Đã ${nt >= 0 ? 'giao ' + money(nt) : 'thu bù ' + money(-nt)} – ${b.hv}`); }); };
let nhacTab = 'chot';
/* ---- Chọn nhiều trong "Việc cần làm": gửi bill / phiếu hàng loạt, ghi đã giao nhiều phiếu ---- */
const nhacSel = { giao: new Set(), dong: new Set() };
const guiHN = id => { const t = (S.daGui || {})[id]; return t && ymd(new Date(t)) === ymd(new Date()) ? t : ''; }; // đã gửi trong hôm nay
const daGuiTag = id => guiHN(id) ? ` <span class="nh-dg">✔ đã gửi ${ftime(guiHN(id)).slice(0, 5)}</span>` : '';
const ckNhac = (t, id) => `<input type="checkbox" class="nh-ck" data-id="${id}" ${nhacSel[t].has(id) ? 'checked' : ''} onclick="nhacTick('${t}','${id}',this.checked)">`;
const nhacIds = t => t === 'giao' ? chuaGiao().map(b => b.id) : chuaDong().map(g => g.m.id);
window.nhacTick = (t, id, on) => { const s = nhacSel[t]; (on === undefined ? !s.has(id) : on) ? s.add(id) : s.delete(id); nhacVe(t); };
window.nhacHet = (t, k) => { nhacSel[t] = new Set(k ? nhacIds(t).filter(id => k !== 2 || !guiHN(id)) : []); nhacVe(t); };
function nhacVe(t) { const s = nhacSel[t]; document.querySelectorAll('.nh-ck').forEach(c => { c.checked = s.has(c.dataset.id); }); const el = $('#nhAct'); if (el) el.innerHTML = nhacAct(t); }
function nhacAct(t) { const s = nhacSel[t], n = s.size, dis = n ? '' : 'disabled';
  const tong = t === 'giao' ? chuaGiao().filter(b => s.has(b.id)).reduce((a, b) => a + (b.giao || 0), 0) : chuaDong().filter(g => s.has(g.m.id)).reduce((a, g) => a + g.tien, 0);
  return `<div class="nh-sum">Đã chọn <b>${n}</b> ${t === 'giao' ? 'phiếu' : 'người'}${n ? ` · <b class="${t === 'giao' ? 'c-green' : 'c-red'}">${money(tong)}</b>` : ''}</div>
    <div class="nh-btns"><button class="btn btn-pink" ${dis} onclick="guiLoat('${t}')">💬 Gửi ${t === 'giao' ? 'phiếu' : 'bill'} (${n})</button>${t === 'giao' ? `<button class="btn btn-green" ${dis} onclick="giaoLoat()">✔ Đã giao (${n})</button>` : `<button class="btn btn-green" ${dis} onclick="dongLoat()">✔ Đã đóng (${n})</button>`}</div>`; }
// Ghi ĐÃ ĐÓNG cho những người đã tích: đúng các kỳ và số tiền đang hiện trong danh sách; có nút hoàn tác
window.dongLoat = () => { const gs = chuaDong().filter(g => nhacSel.dong.has(g.m.id)); if (!gs.length) return; const tong = gs.reduce((a, g) => a + g.tien, 0), hot = gs.filter(g => billData(g.m.id).lines.some(l => l.hot > 0));
  const mm = modal(`${cardH('✔', 'Xác nhận đã đóng')}<div class="pay-line"><span><b>${gs.length}</b> người đã đóng</span><b class="c-green" style="font-size:20px">${money(tong)}</b></div>
    <div class="dl-ds">${gs.map(g => `<div class="pay-line"><span>${esc(g.m.name)} <small>· ${g.items.length} kỳ</small></span><b>${money(g.tien)}</b></div>`).join('')}</div>
    ${hot.length ? `<div class="nh-note c-red" style="margin:6px 0">👑 ${hot.map(g => esc(g.m.name)).join(', ')} đang có tiền hốt chưa giao. Nếu trừ tiền đóng vào tiền hốt thì bấm Hủy, bỏ tích người này, rồi vào <b>Bill</b> để giao.</div>` : ''}
    <div class="chips" style="margin:8px 0"><label><input type="radio" name="dlPm" value="tm" checked> 💵 Tiền mặt</label> <label><input type="radio" name="dlPm" value="ck"> 🏦 Chuyển khoản</label></div>
    <div class="nh-btns"><button class="btn btn-white" id="dlNo">Hủy</button><button class="btn btn-green" id="dlOk">✔ Đồng ý</button></div>`);
  $('#dlNo', mm).onclick = () => mm.remove();
  $('#dlOk', mm).onclick = () => { const pm = mm.querySelector('input[name=dlPm]:checked').value, t = new Date().toISOString(), ids = new Set();
    gs.forEach(g => { g.items.forEach(x => { const id = uid('p'); ids.add(id); S.pays.push({ id, dayId: x.d.id, chanId: x.c.id, k: x.k, amount: x.thieu, method: pm, note: 'Thu theo hụi viên', t }); }); log('Thu tiền hụi viên', `${g.m.name} – ${g.items.length} kỳ – ${money(g.tien)}`); });
    nhacSel.dong.clear(); save(); document.querySelectorAll('.modal-bg').forEach(x => x.remove()); render(); const sau = () => { document.querySelectorAll('.modal-bg').forEach(x => x.remove()); if (chuaDong().length) xemNhac('dong'); };
    const kq = modal(`${cardH('✔', 'Đã ghi đóng tiền')}<div style="text-align:center;font-size:18px;font-weight:800;margin:10px 0">${gs.length} người · <span class="c-green">${money(tong)}</span></div><div class="f-note" style="text-align:center">Bấm nhầm thì bấm Hoàn tác ngay ở đây.</div><div class="nh-btns mt"><button class="btn btn-white" id="dlUn">↩ Hoàn tác</button><button class="btn btn-pink" id="dlX">Xong</button></div>`);
    $('#dlX', kq).onclick = sau; $('#dlUn', kq).onclick = () => { S.pays = S.pays.filter(p => !ids.has(p.id)); gs.forEach(g => nhacSel.dong.add(g.m.id)); log('Hoàn tác thu tiền', `${gs.length} hụi viên – ${money(tong)}`); save(); render(); sau(); toast('↩ Đã hoàn tác'); }; }; };
window.giaoLoat = () => { const bs = chuaGiao().filter(b => nhacSel.giao.has(b.id)); if (!bs.length) return; // ghi đã giao nhiều phiếu 1 lần
  askConfirm(`Chủ hụi xác nhận ĐÃ GIAO TIỀN ${bs.length} phiếu, tổng ${money(bs.reduce((a, b) => a + (b.giao || 0) - pgDong(b).tong, 0))}? (${bs.map(b => { const g = pgDong(b).tong; return `${b.hv} ${money((b.giao || 0) - g)}${g ? ` = hốt ${money(b.giao)} − đóng ${money(g)}` : ''}`; }).join(', ')})`, () => {
    const t = new Date().toISOString(); bs.forEach(b => { const g = pgDong(b); if (g.tong) { g.ds.forEach(x => x.ct.forEach(y => S.pays.push({ id: uid('p'), dayId: x.l.d.id, chanId: y.c.id, k: y.k, amount: y.a, method: 'tm', note: 'Trừ vào tiền hốt', t }))); b.truHot = 1; b.truDong = g.tong; } b.xnGiao = t; log('Xác nhận giao hụi', `${b.ten} – ${b.so} – ${b.hv} – ${money(b.giao)}${g.tong ? ' – trừ đóng ' + money(g.tong) : ''}`); });
    nhacSel.giao.clear(); save(); document.querySelectorAll('.modal-bg').forEach(x => x.remove()); render(); toast(`✔ Đã ghi giao ${bs.length} phiếu`); if (chuaGiao().length) xemNhac('giao'); }); };
// Hình bill của 1 hụi viên, vẽ ngoài màn hình (không cần mở trang Hụi viên). Chia nhiều bill thì ra nhiều hình
async function hinhBillHV(mid) { await loadH2C(); await tetReady(); const zB = zBill(); const m = member(mid), old = billSel[mid], gs = billGroups(mid).gs, files = [], ten = m.name.replace(/\s+/g, '-'), ng = fdate(new Date()).replace(/\//g, '-');
  const co = gs.some(g => g.phT || g.lines.some(l => l.dong > 0 || l.hot > 0));
  for (let i = 0; i < gs.length; i++) { if (co && !gs[i].lines.some(l => l.dong > 0 || l.hot > 0) && !gs[i].phT) continue; // bill không có tiền thì bỏ
    const box = document.createElement('div'); box.style.cssText = `position:fixed;left:-20000px;top:0;width:1000px;max-width:none;padding:0;margin:0;pointer-events:none`;
    try { billSel[mid] = gs[i].key; const tam = document.createElement('div'); tam.innerHTML = R._bill(mid); const b = tam.querySelector('.bill2'); box.className = 'wrap'; box.innerHTML = '<div class="bill-fit" style="overflow:visible"></div>'; box.firstChild.appendChild(b); document.body.appendChild(box); if (box.querySelector('#qrCv')) drawFakeQR(); chuTo(b, zB);
      const cv = leKhung(await html2canvas(b, H2C_OPT(b)), { info: false, rai: zB === 1 });
      files.push(new File([await new Promise(r => cv.toBlob(r, 'image/png'))], tenBill(m).replace('.png', gs.length > 1 ? `-${i + 1}.png` : '.png'), { type: 'image/png' }));
    } finally { box.remove(); if (old === undefined) delete billSel[mid]; else billSel[mid] = old; } }
  return files; }
async function hinhPhieu(b) { await tetReady(); const cv = leKhung(await billCanvas(b), { info: false }); return [new File([await new Promise(r => cv.toBlob(r, 'image/png'))], `phieu-giao-hui-${b.so}.png`, { type: 'image/png' })]; }
// Gửi lần lượt từng người: hình làm sẵn → bấm Gửi Zalo → chọn người → tự sang người kế
window.guiLoat = (t, custom) => { const chon = custom ? new Set() : nhacSel[t], ds = custom ? custom : (t === 'giao' ? chuaGiao().filter(b => chon.has(b.id)).map(b => ({ id: b.id, ten: b.hv, sub: `${b.ten} · kỳ ${b.k} · nhận`, tien: b.giao, mau: 'c-green', lam: () => hinhPhieu(b), nk: ['Gửi phiếu giao hụi', `${b.ten} – ${b.so} – ${b.hv}`] }))
    : chuaDong().filter(g => chon.has(g.m.id)).map(g => { const net = billData(g.m.id).net; return { id: g.m.id, ten: g.m.name, sub: net >= 0 ? 'phải đóng' : 'chủ hụi trả', tien: Math.abs(net), mau: net >= 0 ? 'c-red' : 'c-green', lam: () => hinhBillHV(g.m.id), nk: ['Nhắc đóng hụi (gửi bill)', g.m.name] }; }));
  if (!ds.length) return; let i = 0, da = 0, mm = null, urls = [];
  const lam = x => x.h = x.h || x.lam().catch(e => { x.h = null; throw e; }); // làm 1 lần, dùng lại
  const don = () => { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; };
  const dong = () => { don(); if (mm) mm.remove(); mm = null; document.querySelectorAll('.modal-bg').forEach(x => x.remove()); render(); if (!custom) xemNhac(t); };
  const ghi = xs => { S.daGui = S.daGui || {}; const n = new Date().toISOString(); Object.keys(S.daGui).forEach(k => { if (!guiHN(k)) delete S.daGui[k]; }); xs.forEach(x => { S.daGui[x.id] = n; chon.delete(x.id); log(...x.nk); }); da += xs.length; save(); };
  const chia = async (fs, title) => { // true = đã gửi / đã lưu, false = bấm hủy
    if (navigator.canShare && navigator.canShare({ files: fs })) { try { await navigator.share({ files: fs, title }); return true; } catch (e) { if (e && e.name === 'AbortError') return false; } }
    for (const f of fs) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); await new Promise(r => setTimeout(r, 250)); }
    toast('🖼️ Đã lưu hình – mở Zalo, chọn hình để gửi'); return true; };
  const ke = () => { i++; if (i < ds.length) return ve(); const n = da; dong(); toast(n ? `✔ Đã gửi ${n}/${ds.length} ${t === 'giao' ? 'phiếu' : 'người'}` : 'Chưa gửi ai'); };
  const ve = async () => { don(); if (mm) mm.remove(); const x = ds[i];
    mm = modal(`${cardH('💬', (t === 'giao' ? 'Gửi phiếu ' : 'Gửi bill ') + (i + 1) + '/' + ds.length)}<div class="gl-bar"><i style="width:${i / ds.length * 100}%"></i></div>
      <div class="gl-ten"><b>${esc(x.ten)}</b><small>${esc(x.sub)} <b class="${x.mau}">${money(x.tien)}</b></small></div><div class="gl-hinh" id="glH"><div class="empty">⏳ Đang tạo hình…</div></div>
      <button class="btn btn-pink gl-gui" id="glGui" disabled>💬 Gửi Zalo cho ${esc(x.ten)}</button>
      <div class="nh-btns mt"><button class="btn btn-white" id="glBo">Bỏ qua ›</button><button class="btn btn-white" id="glX">Dừng</button></div>${ds.length > 1 && !i ? `<button class="btn btn-white mt" style="width:100%" id="glNhom">👥 Gửi hết ${ds.length} hình vào 1 nhóm</button>` : ''}`);
    const m0 = mm; $('#glX', mm).onclick = dong; $('#glBo', mm).onclick = ke; const gn = $('#glNhom', mm); if (gn) gn.onclick = () => nhom(m0);
    let fs; try { fs = await lam(x); } catch (e) { if (mm === m0) $('#glH', mm).innerHTML = '<div class="empty">⚠️ Không tạo được hình – bấm Bỏ qua hoặc thử lại sau</div>'; return; } if (mm !== m0) return;
    urls = fs.map(f => URL.createObjectURL(f)); $('#glH', mm).innerHTML = urls.map(u => `<img src="${u}">`).join(''); const nut = $('#glGui', mm); nut.disabled = false;
    nut.onclick = async () => { nut.disabled = true; if (await chia(fs, t === 'giao' ? `Phiếu giao hụi ${x.ten}` : tdBill({ name: x.ten }))) { ghi([x]); if (mm === m0) ke(); } else nut.disabled = false; };
    if (ds[i + 1]) setTimeout(() => { if (mm === m0) lam(ds[i + 1]).catch(() => 0); }, 300); };
  const nhom = async m0 => { const h = $('#glH', m0), g = $('#glNhom', m0), ok = $('#glGui', m0), fs = []; g.disabled = ok.disabled = true; ok.onclick = null;
    try { for (let j = 0; j < ds.length; j++) { h.innerHTML = `<div class="empty">⏳ Đang tạo hình ${j + 1}/${ds.length}…</div>`; fs.push(...await lam(ds[j])); if (mm !== m0) return; } } catch (e) { h.innerHTML = '<div class="empty">⚠️ Không tạo được hình</div>'; return; }
    h.innerHTML = `<div class="empty">✔ Đã tạo xong ${fs.length} hình</div>`; g.remove(); $('#glBo', m0).remove(); $('.gl-ten', m0).innerHTML = `<b>Gửi vào nhóm</b><small>${ds.length} ${t === 'giao' ? 'phiếu' : 'người'} – cả nhóm sẽ thấy các hình này</small>`; ok.disabled = false; ok.textContent = `👥 Gửi ${fs.length} hình vào nhóm Zalo`;
    ok.onclick = async () => { ok.disabled = true; if (await chia(fs, t === 'giao' ? 'Phiếu giao hụi' : `Bill đóng hụi – ngày ${fdate(new Date())}`)) { ghi(ds); const n = ds.length; dong(); toast(`✔ Đã gửi ${n} ${t === 'giao' ? 'phiếu' : 'bill'}`); } else ok.disabled = false; }; };
  document.querySelectorAll('.modal-bg').forEach(x => x.remove()); ve(); };
let cdXem = 'hv';
const cdSeg = () => `<div class="seg" style="display:flex;margin:2px 0 8px"><button class="${cdXem === 'hv' ? 'on' : ''}" style="flex:1" onclick="cdXem='hv';xemNhac()">👤 Theo hụi viên</button><button class="${cdXem === 'day' ? 'on' : ''}" style="flex:1" onclick="cdXem='day';xemNhac()">🧵 Theo dây</button></div>`;
function cdTheoDay(cd) { // chưa đóng: dây → kỳ → hụi viên
  const by = new Map(); cd.forEach(g => g.items.forEach(x => { const D = by.get(x.d.id) || { d: x.d, kys: new Map(), tong: 0 }; by.set(x.d.id, D); const K = D.kys.get(x.k) || { k: x.k, han: x.han, ds: [], tong: 0 }; D.kys.set(x.k, K); K.ds.push({ m: g.m, c: x.c, t: x.thieu }); K.tong += x.thieu; D.tong += x.thieu; }));
  const L = [...by.values()].sort((a, b) => b.tong - a.tong); if (!L.length) return '<div class="nh-note">✔ Không ai còn thiếu</div>';
  const tong = L.reduce((a, D) => a + D.tong, 0);
  return `<div class="nh-note">Tổng còn thiếu <b class="c-red">${money(tong)}</b> · ${L.length} dây</div>` + L.map(D => { const kys = [...D.kys.values()].sort((a, b) => a.k - b.k);
    return `<div class="cdd"><div class="cdd-h" style="border-left:5px solid ${mauDay(D.d)}"><b style="color:${mauDay(D.d)}">${esc(D.d.ten || D.d.ma)}</b> <small>${esc(D.d.ten || '')}</small><span class="c-red">${money(D.tong)}</span><button class="nh-b pk" onclick="nhacDay('${D.d.id}')">💬 Nhắc</button></div>
    <table class="bg" style="width:100%"><tr><th class="l">Kỳ</th><th class="l">Hụi viên</th><th>Còn thiếu</th></tr>${kys.map(K => K.ds.sort((a, b) => b.t - a.t).map((x, i) => `<tr>${i ? '' : `<td class="l" rowspan="${K.ds.length + (K.ds.length > 1 ? 1 : 0)}" style="vertical-align:top;background:#fff;width:1%;white-space:nowrap"><b>Kỳ ${K.k}</b><span class="s">${fdate(ymd(kyDate(D.d, K.k))).slice(0, 5)} · trễ ${treTxt(K.han)}</span></td>`}<td class="l" onclick="closeModal();go('#/bill/${x.m.id}')" style="cursor:pointer">${esc(x.m.name)}${daysChans(S, D.d.id).filter(c => c.memberId === x.m.id).length > 1 ? ` <small style="color:#888">chân ${x.c.stt || ''}</small>` : ''}</td><td class="c-red">${money(x.t)}</td></tr>`).join('') + (K.ds.length > 1 ? `<tr class="sub"><td class="l"><i>Cộng kỳ ${K.k}</i></td><td><b>${money(K.tong)}</b></td></tr>` : '')).join('')}
    <tr class="tong"><td class="l" colspan="2">Cộng dây ${esc(D.d.ten || D.d.ma)}</td><td class="c-red">${money(D.tong)}</td></tr></table></div>`; }).join('') + `<div class="cdd-tong">TỔNG CÒN THIẾU <b>${money(tong)}</b></div>`;
}
window.xemNhac = tab => { if (tab) nhacTab = tab; document.querySelectorAll('.nh-tabs').forEach(x => x.closest('.modal-bg').remove()); const ds = nhacChot(), cg = chuaGiao(), cd = chuaDong();
  if (nhacTab !== 'chot') { const co = new Set(nhacTab === 'giao' ? cg.map(b => b.id) : cd.map(g => g.m.id)); nhacSel[nhacTab] = new Set([...nhacSel[nhacTab]].filter(id => co.has(id))); }
  const coGui = nhacTab !== 'chot' && nhacIds(nhacTab).some(guiHN), nhacChon = `<div class="nh-all"><button class="nh-b" onclick="nhacHet('${nhacTab}',1)">☑ Chọn hết</button>${coGui ? `<button class="nh-b" onclick="nhacHet('${nhacTab}',2)">☑ Chọn người chưa gửi</button>` : ''}<button class="nh-b" onclick="nhacHet('${nhacTab}',0)">☐ Bỏ chọn</button></div>`;
  const tabs = [['chot', '⏰ Chưa chốt', ds.length], ['giao', '🧾 Chưa giao', cg.length], ['dong', '💸 Chưa đóng', cd.length + dongHomNay().length]];
  let body = nhacTab === 'chot' ? (ds.length ? `<div class="nh-note">Qua giờ khui nhưng chưa chốt người hốt – bill hụi viên chưa tính kỳ này.</div>${ds.map(nhacItem).join('')}` : '<div class="nh-note">✔ Không có dây nào trễ chốt</div>')
    : nhacTab === 'giao' ? (cg.length ? `<div class="nh-note">Tổng chưa giao <b class="c-red">${money(cg.reduce((a, b) => a + (b.giao || 0), 0))}</b> · tích chọn rồi bấm nút bên dưới</div>${nhacChon}${cg.map(b => pgItem(b, 1)).join('')}` : '<div class="nh-note">✔ Đã giao hết</div>')
    : `<button class="btn btn-pink" style="width:100%;margin:4px 0 8px" onclick="closeModal();lichTab='dong';go('#/lich/'+ymd(new Date()))">🧾 Xem bill hụi viên đóng hôm nay (tất cả dây)</button>` + ((dh => dh.length ? `<div class="nh-note">📥 <b>Đóng hụi hôm nay</b> (chưa tới hạn): <b class="c-blue">${money(dh.reduce((a, g) => a + g.tien, 0))}</b> · ${dh.length} người</div>${dh.map(dhnItem).join('')}<div class="nh-note mt">💸 <b>Trễ hạn chưa đóng</b></div>` : '')(dongHomNay())) + (cd.length ? `<div class="nh-note">Tổng còn thiếu <b class="c-red">${money(cd.reduce((a, g) => a + g.tien, 0))}</b> · tích chọn rồi bấm <b>Gửi bill</b> hoặc <b>Đã đóng</b></div>${ds.length ? `<div class="nh-note c-red">⚠️ Còn ${ds.length} dây chưa chốt – chốt trước để bill tính đủ kỳ này</div>` : ''}${nhacChon}${cd.map(cdItem).join('')}` : '<div class="nh-note">✔ Tất cả đã đóng đủ</div>');
  if (nhacTab === 'dong') body = cdSeg() + (cdXem === 'day' ? cdTheoDay(cd) : body);
  modal(`${cardH('🔔', 'Nhắc việc')}<div class="nh-tabs">${tabs.map(([k, t, n]) => `<button class="${nhacTab === k ? 'on' : ''}" onclick="xemNhac('${k}')">${t}${n ? ` <i>${n}</i>` : ''}</button>`).join('')}</div>
  <div class="nh-list">${body}</div>${(nhacTab === 'giao' && cg.length) || (nhacTab === 'dong' && cd.length && cdXem === 'hv') ? `<div id="nhAct">${nhacAct(nhacTab)}</div>` : ''}
  <div class="nh-foot"><button class="nh-b" onclick="closeModal();lichTab='dong';go('#/lich/'+ymd(new Date()))">🧾 Bill đóng hôm nay</button><button class="nh-b" onclick="closeModal();go('#/giaohui')">📋 Phiếu giao</button><button class="nh-b" onclick="nhacLich()">📅 Lịch nhắc</button><button class="nh-b" onclick="closeModal()">Đóng</button></div>`); };
setInterval(() => { const b = document.getElementById('bellBadge'); if (!b || !window.S) return; const n = soNhac(); b.textContent = n; b.style.display = n ? '' : 'none'; }, 60000);
let giaoTab = 'chua', giaoNgay = '', cdKhoang = 'ngay';
// tiền đóng theo khoảng ngày: 'truoc' = nợ các ngày trước, 'sau' = 7 ngày sắp tới
function dongKhoang(ds, kh) { const by = new Map(), sau = (() => { const t = new Date(ds + 'T12:00'); t.setDate(t.getDate() + 7); return ymd(t); })();
  S.days.forEach(d => { if (d.trangThai === 'ketthuc' || d.loai === 'hotky1') return; for (let k = 1; k <= d.soKy; k++) { const ng = ymd(kyDate(d, k)); if (kh === 'truoc' ? ng >= ds : (ng <= ds || ng > sau)) { if (kh === 'truoc' && ng >= ds) break; continue; }
    daysChans(S, d.id).forEach(c => { if (c.pass || !member(c.memberId)) return; const due = dueOf(S, d, c, k); if (!(due > 0)) return; const pd = Math.min(due, paidOf(S, c.id, k)); if (kh === 'truoc' && pd >= due) return;
      const x = by.get(c.memberId) || { c, it: [], due: 0, paid: 0 }; by.set(c.memberId, x); x.it.push({ d, k, ng, t: `${d.ten || d.ma} k${k} (${fdate(ng).slice(0, 5)})` }); x.due += due; x.paid += pd; }); } });
  return [...by.values()].sort((a, b) => (b.due - b.paid) - (a.due - a.paid)); }
const pgNgay = b => { const d = day(b.dayId); return d ? ymd(kyDate(d, b.k)) : ''; };
window.giaoDoiNgay = (v, st) => { if (st) { const x = new Date((giaoNgay || ymd(new Date())) + 'T12:00:00'); x.setDate(x.getDate() + st); v = ymd(x); } giaoNgay = v || ''; render(); };
R.giaohui = () => { const all = (S.bills || []).filter(b => day(b.dayId)); const by = t => all.filter(b => pgTT(b) === t);
  const tabs = [['chua', '🔴 Chưa giao'], ['cho', '⏳ Chờ ngày giao'], ['da', '✔ Đã giao'], ['huy', '✖ Đã hủy'], ['dong', '💸 Chưa đóng']];
  const ds = (giaoNgay ? all.filter(b => pgNgay(b) === giaoNgay) : by(giaoTab)).sort((a, b) => giaoTab === 'da' ? new Date(b.xnGiao) - new Date(a.xnGiao) : pgNgayGiao(a) - pgNgayGiao(b));
  return `${header('App Chủ Hụi', '🧾 Phiếu Giao Hụi', 'Theo dõi phiếu nào đã giao, chưa giao')}<div class="wrap narrow"><div class="card">
    <div class="seg" style="display:flex;gap:6px;flex-wrap:wrap">${tabs.map(([k, t]) => `<button class="btn btn-sm ${giaoTab === k && (!giaoNgay || k === 'dong') ? 'btn-pink' : 'btn-white'}" onclick="giaoTab='${k}';${k === 'dong' ? '' : "giaoNgay='';"}render()">${t}${k === 'dong' ? ` (${lichDongData(giaoNgay || ymd(new Date())).filter(x => x.paid < x.due).length})` : ` (${by(k).length})`}</button>`).join('')}</div>
    <div class="f-note mt" style="margin-bottom:2px;font-weight:700">📅 Chọn ngày:</div><div class="bill-ngay"><button class="btn-sm" onclick="giaoDoiNgay('',-1)">◀</button><input type="date" value="${giaoNgay || ymd(new Date())}" onchange="giaoDoiNgay(this.value)"><button class="btn-sm" onclick="giaoDoiNgay('',1)">▶</button><button class="btn-sm ${giaoNgay ? 'pri' : ''}" onclick="giaoDoiNgay('')">${giaoTab === 'dong' ? 'Hôm nay' : 'Tất cả'}</button></div>
    ${giaoTab === 'dong' ? (lichBillDs(giaoNgay || ymd(new Date())) || `<div class="empty">${cdKhoang === 'truoc' ? '✔ Không còn ai nợ trước ngày' : 'Không có ai phải đóng'} ${fdate(giaoNgay || ymd(new Date()))}</div>`) + `<button class="btn btn-white mt" style="width:100%" onclick="lichTab='dong';go('#/lich/${giaoNgay || ymd(new Date())}')">📅 Xem bảng lịch đóng (gửi Zalo / Excel)</button>` : `
    ${giaoNgay ? `<div class="f-note c-blue">📅 Phiếu giao ngày <b>${fdate(giaoNgay)}</b>: ${ds.length} phiếu · ${money(ds.reduce((a, b) => a + (b.giao || 0), 0))} – bấm Phiếu để xem / gửi</div>` : ''}
    ${!giaoNgay && giaoTab === 'chua' && ds.length ? `<div class="f-note mt">Tổng chưa giao: <b class="c-red">${money(ds.reduce((a, b) => a + (b.giao || 0), 0))}</b> – ${ds.length} phiếu</div>` : ''}
    <div class="mt">${ds.map(b => pgItem(b)).join('') || '<div class="empty">Không có phiếu</div>'}</div>`}</div></div>`; };
// Lịch nhắc (.ics): thêm vào lịch điện thoại / máy tính – lịch tự báo cả khi không mở app
window.nhacLich = () => { const now = new Date(), end = addDays(now, 31), ev = [], z = n => String(n).padStart(2, '0'), f = t => `${t.getFullYear()}${z(t.getMonth() + 1)}${z(t.getDate())}T${z(t.getHours())}${z(t.getMinutes())}00`;
  const add = (t, sum, desc, uid) => ev.push(['BEGIN:VEVENT', `UID:${uid}@hui-demo`, `DTSTAMP:${f(now)}`, `DTSTART:${f(t)}`, `DTEND:${f(new Date(+t + 15 * 60000))}`, `SUMMARY:${sum}`, `DESCRIPTION:${desc}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${sum}`, 'TRIGGER:-PT10M', 'END:VALARM', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${sum}`, 'TRIGGER:PT30M', 'END:VALARM', 'END:VEVENT'].join('\r\n'));
  S.days.filter(d => d.trangThai === 'chay' && d.loai !== 'hotky1').forEach(d => { for (let k = doneKy(S, d) + 1; k <= d.soKy; k++) { const t = kyDate(d, k); const [h, mi] = String((d.gioKhui || ['08:00'])[0]).split(':').map(Number); t.setHours(h || 0, mi || 0, 0, 0); if (t > end) break; if (t < now) continue;
    add(t, `Khui & chốt ${d.ten} – kỳ ${k}`, `Nhớ chốt người hốt dây ${d.ten} kỳ ${k}/${d.soKy} rồi gửi bill cho hụi viên.`, `${d.id}-k${k}`);
    if (d.loai === 'gop') { const g = ngayGiao(d, k); g.setHours(9, 0, 0, 0); if (g >= now && g <= end) add(g, `Giao hụi ${d.ten} – kỳ ${k}`, `Hôm nay giao tiền hụi góp dây ${d.ten} kỳ ${k}.`, `${d.id}-g${k}`); } } });
  chuaGiao().forEach(b => { const t = new Date(Math.max(+now + 5 * 60000, +pgNgayGiao(b))); t.setSeconds(0); add(t, `Chưa giao hụi ${b.ten} – kỳ ${b.k}`, `${b.hv} chưa nhận ${money(b.giao)} (${b.so}).`, `${b.id}-pg`); });
  if (!ev.length) return toast('Không có lịch khui nào trong 31 ngày tới');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//App Chu Hui//VI', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Nhắc việc chủ hụi', ...ev, 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' })); a.download = 'nhac-chot-hui.ics'; document.body.appendChild(a); a.click(); a.remove();
  toast(`📅 Đã tạo ${ev.length} lịch nhắc – mở file để thêm vào Lịch`); };
R.home = () => {
  const running = S.days.filter(d => d.trangThai === 'chay' && doneKy(S, d) < d.soKy);
  const mems = new Set(S.chans.map(c => c.memberId)).size;
  const thu = S.pays.reduce((a, p) => a + p.amount, 0);
  const chi = S.kys.reduce((a, k) => { const d = day(k.dayId); return d ? a + receiveOf(S, d, k.k, k.chanId).net : a; }, 0);
  const tiles = [['📝', 'Tạo dây hụi', '#/create'], ['📋', 'Danh sách<br>dây hụi', '#/days'], ['📊', 'Tổng kết<br>ngày', '#/lich/dong'], ['📒', 'Công nợ', '#/debt/' + S.days[0]?.id],
    ['🎡', 'Vòng quay<br>Bốc thăm', '#/wheel/' + (S.days[1] || S.days[0])?.id], ['🧾', 'Phiếu<br>giao hụi', '#/giaohui'], ['⚖️', 'Tất toán<br>hụi viên', '#/tattoan/' + (S.chans[0]?.memberId || '')], ['🗓️', 'Lịch khui<br>& đóng hụi', '#/lich'], ['💰', 'Sổ quỹ<br>thu chi', '#/soquy'], ['👭', 'Hụi viên<br>× Dây hụi', '#/members']];
  return `
  <div class="hdr home-hdr" style="height:120px">${hdrIc()}
    <div class="hdr-right" style="left:14px;right:auto"><button class="circle-btn" data-lb="Menu" onclick="moMenu()">☰</button></div>
    <div class="titles"><div class="pill-title">👑 App Chủ Hụi</div><div class="pill-note">Quản lý dây hụi chuyên nghiệp – Dễ dàng – Minh bạch</div></div>
    <div class="hdr-right"><button class="circle-btn" data-lb="Nhắc" onclick="xemNhac()">🔔<span class="badge" id="bellBadge" style="${soNhac() ? '' : 'display:none'}">${soNhac()}</span></button><button class="circle-btn" data-lb="Tài khoản" onclick="go('#/account')">👤</button></div>
  </div>
  <div class="wrap">
    ${(([a, b, c, e]) => a.length + b.length + c.length + e.length ? `<div class="nh-home"><b>🔔 Việc cần làm</b>${e.length ? `<button onclick="xemBaoCK()">📲 <b>${e.length}</b> báo đã chuyển khoản</button>` : ''}${a.length ? `<button onclick="xemNhac('chot')">⏰ <b>${a.length}</b> dây chưa chốt</button>` : ''}${b.length ? `<button onclick="xemNhac('giao')">🧾 <b>${b.length}</b> phiếu chưa giao</button>` : ''}${c.length ? `<button onclick="xemNhac('dong')">💸 <b>${c.length}</b> người chưa đóng</button>` : ''}</div>` : '')([nhacChot(), chuaGiao(), chuaDong(), S.hvBao || []])}
    <div class="row" style="align-items:stretch;gap:12px">
      <img src="assets/home_girl.jpg" style="width:300px;border-radius:24px;object-fit:cover;-webkit-mask-image:linear-gradient(90deg,#000 85%,transparent);mask-image:linear-gradient(90deg,#000 85%,transparent)" class="hide-sm">
      <div class="tiles" style="flex:1;align-content:center">${tiles.map(([e, t, h]) => `<button class="tile" onclick="${h[0] === '=' ? h.slice(1) + '()' : h[0] === '!' ? `soon('${h.slice(1)}')` : `go('${h}')`}"><span class="em">${e}</span>${t}</button>`).join('')}</div>
    </div>
    <div class="grid g4 mt">
      ${stat('👥', 'bg-pink', 'Tổng dây hụi', S.days.length, '', 'c-red')}
      ${stat('👨‍👩‍👧', 'bg-green', 'Tổng hụi viên', mems, 'st-green', 'c-green')}
      ${stat('🪙', 'bg-orange', 'Tổng đã thu', money(thu), 'st-orange', 'c-orange')}
      ${stat('💸', 'bg-red', 'Tổng đã chi', money(chi), 'st-red', 'c-red')}
    </div>
    <div class="grid mt" style="grid-template-columns:1.25fr 1fr">
      <div class="card">${cardH('👑', `Dây hụi đang hoạt động (${running.length})`)}<a style="position:absolute;right:16px;top:16px;font-weight:800;color:#1a1a1a;cursor:pointer" onclick="go('#/days')">Xem tất cả ›</a>
        ${running.length ? `<div class="bg-w" style="margin-top:6px"><table class="bg"><tr><th class="l">Dây hụi</th><th>Số tiền</th><th>Chân</th><th>Kỳ</th><th>Khui tới</th><th>Mãn</th></tr>${running.map(d => { const n = daysChans(S, d.id).length, dn = doneKy(S, d), hom = ymd(new Date()); let kt = ''; for (let k = Math.max(1, dn); k <= d.soKy; k++) { const x = ymd(kyDate(d, k)); if (x >= hom) { kt = x; break; } }
          return `<tr onclick="go('#/day/${d.id}')" style="cursor:pointer"><td class="l" style="border-left:4px solid ${mauDay(d)}"><span class="n" style="color:${mauDay(d)}">${esc(d.ten || d.ma)}</span><span class="s">${esc(loaiName(d))}${d.ma && d.ten && d.ten !== d.ma ? ' · ' + esc(d.ma) : ''}</span></td><td>${money(d.gop)}</td><td${n < d.soChan ? ' style="color:#c62828"' : ''}>${n}/${d.soChan}</td><td>${dn}/${d.soKy}</td>${(tre => `<td class="${kt === hom || tre ? 'nay' : ''}">${tre ? fdate(tre).replace(/\/\d\d(\d\d)$/, '/$1') : kt ? fdate(kt).replace(/\/\d\d(\d\d)$/, '/$1') : '–'}</td>`)(dn < d.soKy && ymd(kyDate(d, dn + 1)) < hom ? ymd(kyDate(d, dn + 1)) : '')}<td>${fdate(ymd(kyDate(d, d.soKy))).replace(/\/\d\d(\d\d)$/, '/$1')}</td></tr>`; }).join('')}</table></div>` : '<div class="empty">Chưa có dây đang chạy</div>'}
      </div>
      <div class="card">${cardH('📊', 'Thống kê nhanh')}
        <div class="list-item"><span class="bub bg-green" style="width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff">↓</span><div>Đã thu<div class="big-money c-green">${money(thu)}</div></div></div>
        <div class="list-item"><span class="bub bg-pink" style="width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff">↑</span><div>Đã chi<div class="big-money c-red">${money(chi)}</div></div></div>
        <div class="list-item"><span class="bub bg-blue" style="width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff">≡</span><div>Còn lại<div class="big-money c-blue">${money(thu - chi)}</div></div></div>
      </div>
    </div>
    <div class="tiles mt" style="grid-template-columns:repeat(5,1fr)">
      ${[['☁️', 'Sao lưu<br>dữ liệu', "exportData()"], ['📥', 'Khôi phục<br>dữ liệu', "khoiPhuc()"], ['⚙️', 'Cài đặt<br>ứng dụng', "go('#/settings')"], ['👑', 'Bản quyền<br>(FREE / PRO)', "go('#/license')"], ['🎬', 'Video<br>hướng dẫn', "xemHD('chu')"]].map(([e, t, f]) => `<button class="tile sm" onclick="${f}"><span class="em">${e}</span>${t}</button>`).join('')}
    </div>
  </div>`;
};

/* ---- Danh sách dây ---- */
let daysFilter = { q: '', buoi: '', loai: '', tt: '' };
let daySel = null; // chế độ chọn nhiều dây để xóa
window.xoaDay = (ids) => {
  ids = ids.filter(id => day(id)); if (!ids.length) return toast('Chưa chọn dây nào');
  const ds = ids.map(day); const nKy = ds.reduce((a, d) => a + doneKy(S, d), 0); const cids = new Set(S.chans.filter(c => ids.includes(c.dayId)).map(c => c.id));
  const thu = S.pays.filter(p => cids.has(p.chanId)).reduce((a, p) => a + p.amount, 0);
  const mm = modal(`${cardH('🗑️', ids.length > 1 ? `Xóa ${ids.length} dây hụi` : 'Xóa dây hụi')}
    <div style="max-height:30vh;overflow:auto">${ds.map(d => `<div class="pay-line"><span>👑 <b>${esc(d.ten)}</b> <small>${esc(d.ma || '')}</small></span><small>${doneKy(S, d)}/${d.soKy} kỳ · ${daysChans(S, d.id).length} chân</small></div>`).join('')}</div>
    ${nKy || thu ? `<div class="pill-note mt" style="color:#c62828">⚠️ Có dữ liệu: ${nKy} kỳ đã khui, ${money(thu)} đã thu. Xóa sẽ mất toàn bộ kỳ, tiền đã thu, phiếu của ${ids.length > 1 ? 'các' : ''} dây này.</div>` : ''}
    <div class="f-note">Hụi viên vẫn được giữ trong danh sách hụi viên. Không hoàn tác được.</div>
    <div class="grid g2 mt"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" style="background:#c62828" id="xd_ok">🗑️ Xóa</button></div>`);
  $('#xd_ok', mm).onclick = () => {
    S.days = S.days.filter(d => !ids.includes(d.id)); S.chans = S.chans.filter(c => !cids.has(c.id)); S.kys = S.kys.filter(k => !ids.includes(k.dayId)); S.pays = S.pays.filter(p => !cids.has(p.chanId));
    if (S.bills) S.bills = S.bills.filter(b => !ids.includes(b.dayId)); if (S.sangs) S.sangs = S.sangs.filter(x => !ids.includes(x.dayId));
    log('Xóa dây hụi', ds.map(d => d.ten).join(', ')); daySel = null; save(); mm.remove(); toast(`🗑️ Đã xóa ${ids.length} dây hụi`); if (location.hash === '#/days') render(); else go('#/days'); };
};
window.nutCG = (ds) => `<div class="nut-cg">${ds.map(([ic, cls, t]) => `<span><i class="icon-btn ${cls}">${ic}</i>${t}</span>`).join('')}</div>`;
R.days = () => {
  const all = S.days;
  const ttOf = d => d.trangThai === 'tamdung' ? 'tamdung' : d.trangThai === 'ketthuc' || doneKy(S, d) >= d.soKy ? 'ketthuc' : 'chay';
  const list = all.filter(d => (!daysFilter.tt || ttOf(d) === daysFilter.tt) && (!daysFilter.loai || d.loai === daysFilter.loai) && (!daysFilter.buoi || d.buoi.includes(daysFilter.buoi)) && (!daysFilter.q || (d.ten + d.ma).toLowerCase().includes(daysFilter.q.toLowerCase())));
  const cnt = b => all.filter(d => d.buoi.includes(b)).length;
  const st = k => all.filter(d => (k === 'chay' ? d.trangThai === 'chay' && doneKy(S, d) < d.soKy : k === 'tamdung' ? d.trangThai === 'tamdung' : (d.trangThai === 'ketthuc' || doneKy(S, d) >= d.soKy))).length;
  return `${header('App Chủ Hụi', '📋 Danh Sách Dây Hụi', 'Quản lý tất cả dây hụi • Lọc nhanh • Theo dõi trạng thái')}
  <div class="wrap">
    <div class="add-day" style="text-align:right;margin:-50px 0 10px;position:relative;z-index:4"><button class="btn btn-pink" onclick="go('#/create')">＋ Tạo dây hụi</button></div>
    <div class="grid g5">
      ${[[stat('👥', 'bg-purple', 'Tổng dây hụi', all.length, '', 'c-red'), "daysFilter.tt=''", !daysFilter.tt],
        [stat('👨‍👩‍👧', 'bg-purple', 'Tổng hụi viên', new Set(S.chans.map(c => c.memberId)).size, '', 'c-red'), "go('#/members')", false],
        [stat('▶', 'bg-green', 'Đang hoạt động', st('chay'), 'st-green', 'c-green'), "daysFilter.tt=daysFilter.tt==='chay'?'':'chay'", daysFilter.tt === 'chay'],
        [stat('⏸', 'bg-orange', 'Tạm dừng', st('tamdung'), 'st-orange', 'c-orange'), "daysFilter.tt=daysFilter.tt==='tamdung'?'':'tamdung'", daysFilter.tt === 'tamdung'],
        [stat('🚩', 'bg-red', 'Đã kết thúc', st('ketthuc'), 'st-red', 'c-red'), "daysFilter.tt=daysFilter.tt==='ketthuc'?'':'ketthuc'", daysFilter.tt === 'ketthuc']].map(([h, f, on]) => h.replace('<div class="stat', `<div style="cursor:pointer" onclick="${f};render()" class="stat-nut${on ? ' on' : ''} stat`)).join('')}
    </div>
    <div class="loai-bar mt">${Object.keys(LOAI_INFO).filter(k => all.some(d => d.loai === k)).map(k => `<button class="loai-ic ${daysFilter.loai === k ? 'on' : ''}" onclick="daysFilter.loai=daysFilter.loai==='${k}'?'':'${k}';render()"><i>${LOAI_INFO[k][0]}</i><span>${{ dau: 'Đấu', gop: 'Góp', codinh: 'Xếp kỳ', botham: 'Thăm cố định', hotky1: 'Hốt kỳ 1', tuychinh: 'Tùy chỉnh' }[k]}</span><b>${all.filter(d => d.loai === k).length}</b></button>`).join('')}${daysFilter.loai ? `<button class="loai-ic" onclick="daysFilter.loai='';render()"><i>📚</i><span>Tất cả</span><b>${all.length}</b></button>` : ''}</div>
    <div class="row mt" style="flex-wrap:wrap">
      <input class="inp" style="max-width:310px" placeholder="🔍 Nhập tên dây, mã dây..." value="${esc(daysFilter.q)}" oninput="daysFilter.q=this.value;render(true)">
      <div class="seg">
        <button class="${!daysFilter.buoi ? 'on' : ''}" onclick="daysFilter.buoi='';render()">Tất cả (${all.length})</button>
        <button class="${daysFilter.buoi === 'sang' ? 'on' : ''}" onclick="daysFilter.buoi='sang';render()">☀️ Sáng (${cnt('sang')})</button>
        <button class="${daysFilter.buoi === 'chieu' ? 'on' : ''}" onclick="daysFilter.buoi='chieu';render()">🌤️ Chiều (${cnt('chieu')})</button>
      </div>
    </div>
    <div class="row mt" style="gap:8px;flex-wrap:wrap">${daySel ? `<button class="btn btn-white btn-sm" onclick="${list.every(d => daySel.has(d.id)) ? 'daySel.clear()' : `[${list.map(d => `'${d.id}'`).join(',')}].forEach(i=>daySel.add(i))`};render()">${list.length && list.every(d => daySel.has(d.id)) ? '☐ Bỏ chọn tất cả' : '☑️ Chọn tất cả'}</button><button class="btn btn-pink btn-sm" style="background:#c62828" onclick="xoaDay([...daySel])">🗑️ Xóa đã chọn (${daySel.size})</button><button class="btn btn-white btn-sm" onclick="daySel=null;render()">Hủy</button>` : `<button class="btn btn-white btn-sm" onclick="daySel=new Set();render()">☑️ Chọn nhiều để xóa</button>`}</div>
    <div class="card mt tbl-wrap" style="padding:8px">
      <div class="bg-w"><table class="bg"><tr><th class="l">${daySel ? '☑️ ' : ''}Dây hụi</th><th>Số tiền</th><th>Chân</th><th class="l">Khui</th><th>Kỳ</th><th>Khui tới</th><th>Ngày mở</th><th>Mãn dự kiến</th><th class="l">Trạng thái</th></tr>
      ${(hom => list.map(d => { const dk = doneKy(S, d), nd = dk < d.soKy && d.trangThai !== 'ketthuc' ? kyDate(d, dk + 1) : null, nay = nd && ymd(nd) === hom, hv = daysChans(S, d.id).length;
        return `<tr class="${daySel && daySel.has(d.id) ? 'hl' : ''}" style="cursor:pointer" ${daySel ? '' : `onclick="go('#/day/${d.id}')"`}><td class="l" style="box-shadow:inset 4px 0 0 ${mauDay(d)}">${daySel ? `<input type="checkbox" style="width:20px;height:20px;vertical-align:middle;margin-right:4px" ${daySel.has(d.id) ? 'checked' : ''} onchange="this.checked?daySel.add('${d.id}'):daySel.delete('${d.id}');render()">` : ''}<a class="n" style="color:${mauDay(d)}" onclick="go('#/day/${d.id}')">${esc(d.ten || d.ma)}</a><span class="s">${(LOAI_INFO[d.loai] || [])[1] || ''}${d.ma && d.ten !== d.ma ? ' · ' + esc(d.ma) : ''}</span></td>
          <td>${money(d.gop)}</td><td>${hv < d.soChan ? `<span class="c-red">${hv}</span>/${d.soChan}` : d.soChan}</td><td class="l">${chuKyName(d)}</td><td><b>${dk}</b>/${d.soKy}</td><td class="${nay ? 'nay' : ''}">${nd ? fdate(nd).replace(/\/\d\d(\d\d)$/, '/$1') : '—'}</td><td>${fdate(d.batDau).replace(/\/\d\d(\d\d)$/, '/$1')}</td><td>${fdate(kyDate(d, d.soKy)).replace(/\/\d\d(\d\d)$/, '/$1')}</td><td class="l">${dayStatusTag(d)}</td>
          </tr>`; }).join('') || `<tr><td colspan="9" class="empty">Không có dây phù hợp</td></tr>`)(ymd(new Date()))}
      ${list.length ? `<tr class="tong"><td class="l"><b>TỔNG ${list.length} dây</b></td><td><b>${money(list.reduce((a, d) => a + (d.gop || 0), 0))}</b></td><td><b>${list.reduce((a, d) => a + daysChans(S, d.id).length, 0)}</b></td><td colspan="6"></td></tr>` : ''}</table></div>
      </table>
      <div style="padding:8px;font-weight:700">Hiển thị ${list.length} / ${all.length} dây hụi</div>
    </div>
    <div class="tiles mt" style="grid-template-columns:repeat(6,1fr)">
      ${[['📊', 'Tổng kết<br>& tất toán dây', "go('#/tongket/" + ((S.days[0] || {}).id || '') + "')"], ['👥', 'Quản lý<br>hụi viên', "go('#/members')"], ['📅', 'Lịch khui<br>& đóng hụi', "go('#/lich')"], ['📣', 'Gửi thông báo<br>hụi viên'], ['📗', 'Xuất Excel<br>danh sách', 'exportCSV()'], ['⚙️', 'Quản lý<br>loại dây']].map(([e, t, f]) => `<button class="tile sm" onclick="${f || `soon('${t.replace('<br>', ' ')}')`}"><span class="em">${e}</span>${t}</button>`).join('')}
    </div>
  </div>`;
};

/* ---- Tạo / sửa dây ---- */
R.create = (arg) => {
  if (!arg) return `${header('App Chủ Hụi', '＋ Tạo Dây Hụi', 'Chọn loại hụi muốn tạo')}
  <div class="wrap narrow"><div class="card" style="padding:6px 10px">${Object.entries(LOAI_INFO).map(([k, [e, t, ds]]) => `<button type="button" class="lrow" onclick="go('#/create/new-${k}')"><span class="lr-em">${e}</span><span class="lr-tx"><b style="color:${LOAI_MAU[k] || '#1a1a1a'}">${t}</b><small>${ds}</small></span><span class="lr-go">›</span></button>`).join('')}</div></div>`;
  // Sao chép dây: lấy toàn bộ cấu hình + hụi viên của dây cũ, chỉ đổi tên / ngày mở rồi Lưu
  const copyId = arg.startsWith('copy-') ? arg.slice(5) : null; const src = copyId && day(copyId);
  const newLoai = src ? src.loai : arg.startsWith('new-') ? arg.slice(4) : null; const id = newLoai ? '' : arg;
  const d = id ? day(id) : src ? Object.assign(JSON.parse(JSON.stringify(src)), { id: undefined, ten: src.ten + ' (bản sao)', ma: '', batDau: new Date().toISOString().slice(0, 10), lich: undefined, trangThai: 'chay', giaoHui: 'chua', nguoiNhan: undefined, ngayGiao: undefined }) : { ten: '', ma: '', loai: newLoai || 'dau', chuKy: 'ngay', soChan: 15, soKy: 15, gop: 50000, giaSan: 10000, buoc: 5000, tienDan: 0, hoaHong: 25000, kieuThao: newLoai === 'gop' ? 'ky1' : 'khihot', phiThamGia: 0, buoi: ['sang'], batDau: new Date().toISOString().slice(0, 10), gioKhui: ['08:00', '14:00', '20:00', '21:00'], ghiChu: '', quyDinh: 'Đóng hụi đúng hạn, trước 20h mỗi ngày.\nĐấu 1 phút, không ngưng giữa chừng để canh giờ.\nNgưng 1 phút để canh giờ không được tính và phạt 200.000đ.\nKhông đóng tiền hoặc ck thiếu bill trên 500.000đ không được đấu hụi.', bankId: (S.banks.find(b => b.def) || S.banks[0] || {}).id };
  if (!id) { window.__nm = []; if (src) daysChans(S, src.id).sort((a, b) => a.stt - b.stt).forEach(c => { const m = member(c.memberId); const last = window.__nm.at(-1); if (last && last.mid === m.id) last.c++; else window.__nm.push({ mid: m.id, name: m.name, phone: m.phone, c: 1 }); }); } window.__ckPrev = undefined;
  window.__xk = (d.xepKy || []).slice(); window.__xkChans = id ? daysChans(S, id).map(c => ({ stt: c.stt, name: memberName(c) })) : null;
  const g = d.gioKhui || ['08:00'];
  const stepper = (k, v) => `<div class="stepper"><button type="button" onclick="stepF('${k}',-1)">−</button><input class="inp" id="f_${k}" value="${v}" inputmode="numeric" oninput="cfUpdate()"><button type="button" onclick="stepF('${k}',1)">＋</button></div>`;
  const mInp = (k, v, ph = '') => `<input class="inp" id="f_${k}" inputmode="numeric" autocomplete="off" data-money value="${money(v)}" placeholder="${ph}" onfocus="selMoney(this)" onblur="this.value=money(parseMoney(this.value));cfUpdate()" style="text-align:right">`;
  const stepperZ = (k, v) => `<div class="stepper"><button type="button" onclick="$('#f_${k}').value=Math.max(0,+$('#f_${k}').value-1);cfUpdate()">−</button><input class="inp" id="f_${k}" value="${v}" inputmode="numeric" oninput="cfUpdate()"><button type="button" onclick="$('#f_${k}').value=+$('#f_${k}').value+1;cfUpdate()">＋</button></div>`;
  const sel = (k, opts, v) => `<select class="inp" id="f_${k}" onchange="cfUpdate()">${opts.map(([a, t]) => `<option value="${a}" ${v === a ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  const R_ = (lb, ctl, cls = '') => `<div class="frow ${cls}"><label>${lb}</label><div>${ctl}</div></div>`;
  const SEC = t => `<div class="f-sec cfg cfg-gop">${t}</div>`;
  const canChange = !(id && doneKy(S, d));
  setTimeout(cfUpdate, 0);
  return `${header('App Chủ Hụi', id ? '✏️ Sửa Dây Hụi' : src ? '📑 Sao Chép Dây Hụi' : '＋ Tạo Dây Hụi')}
  <div class="wrap narrow">${src ? `<div class="pill-note" style="font-size:14px;margin-bottom:10px">📑 Đã chép cấu hình và ${daysChans(S, src.id).length} chân hụi viên từ <b>${esc(src.ten)}</b>. Đổi tên, ngày mở hụi (sửa thêm nếu cần) rồi bấm <b>Lưu</b>.</div>` : ''}
    <div class="card">
      <div class="row between" style="margin-bottom:4px"><div class="row" style="gap:8px"><span style="font-size:30px">${LOAI_INFO[d.loai][0]}</span><b style="font-family:'Baloo 2';font-size:24px;color:${mauDay(d)}">${LOAI_INFO[d.loai][1]}</b></div>
      ${canChange ? `<button class="btn btn-white btn-sm" onclick="${id ? 'pickLoaiEdit()' : `go('#/create')`}">Đổi loại</button>` : '<span class="tag gr">Đã khui</span>'}</div>
      <input type="hidden" id="f_loai" value="${d.loai}">
      ${SEC('1. Thông tin cơ bản')}
      ${R_('Tên dây', `<input class="inp" id="f_ten" value="${esc(d.ten)}" placeholder="VD: NG 50K Ngày">`)}
      ${R_('<span id="lb_soKy">Số chân</span>', stepper('soKy', d.soKy))}
      ${R_('Số phần', stepperZ('soPhan', d.soPhan || 1), 'cfg cfg-hotky1')}
      ${R_('Chu kỳ khui', sel('chuKy', CHUKY_OPTS.concat(CHUKY_OPTS.some(x => x[0] === d.chuKy) ? [] : [[d.chuKy, CHUKY_OLD[d.chuKy] || d.chuKy]]), d.chuKy))}
      ${R_('Số ngày / 1 lần khui<br><small>(VD 11, 12, 30)</small>', stepper('soNgay', d.soNgay || 12), 'ck ck-tuychon')}
      ${R_('Buổi', Object.entries(BUOI).map(([k, v]) => `<label class="chk"><input type="checkbox" name="buoi" value="${k}" ${d.buoi.includes(k) ? 'checked' : ''}>${v}</label>`).join(''))}
      ${R_('Tài khoản nhận', `<select class="inp" id="f_bank">${S.banks.map(b => `<option value="${b.id}" ${d.bankId === b.id ? 'selected' : ''}>${esc(b.bank)} – ${esc(b.no)}${b.qr ? ' · có QR' : ''}</option>`).join('')}</select>`)}
      ${R_('Ngày khui trong tháng', `<input class="inp" id="f_ngayKhui" value="${esc(d.ngayKhui || '5')}" placeholder="VD: 5 hoặc 5, 20" oninput="cfUpdate()">`, 'ck ck-ngaythang')}
      ${R_('Tháng thiếu ngày', sel('thieuNgay', [['cuoi', 'Khui ngày cuối tháng'], ['sau', 'Dời sang ngày 1 tháng sau']], d.thieuNgay || 'cuoi'), 'ck ck-ngaythang')}
      ${R_('<span id="lb_gop">Tiền hụi</span>', mInp('gop', d.gop), 'nocd')}
      ${R_('Số lần góp / kỳ', stepper('lanGop', d.lanGop || 1) + '<small id="lb_lg" class="lg-note"></small>', 'cfg cfg-gop')}
      ${R_('<span id="lb_bd">Ngày mở</span>', `<input class="inp" id="f_batDau" type="date" value="${d.batDau}" onchange="cfUpdate()">`)}
      ${R_('Giờ khui', `<input class="inp gio" id="f_gio0" type="time" value="${g[0] || '08:00'}">`, 'nohk1')}
      ${SEC('2. Cách chọn người hốt')}
      ${R_('Mức đấu ban đầu (thăm thấp nhất)', mInp('giaSan', d.giaSan), 'cfg cfg-dau')}
      <div class="cfg cfg-gop"><div class="opt4">${GOPHOT.map(([k, t, ds]) => `<label class="opt"><input type="radio" name="cachHot" value="${k}" ${(d.cachHot === 'botham' ? 'thamcd' : GOPHOT.some(x => x[0] === d.cachHot) ? d.cachHot : 'xepky') === k ? 'checked' : ''} onchange="cfUpdate()"><span><b>${t}</b><small>${ds}</small></span></label>`).join('')}</div></div>
      ${R_('Mức thăm mỗi kỳ', mInp('thamXK', (d.loai === 'gop' && (d.cachHot || 'xepky') === 'xepky') || d.loai === 'codinh' ? (d.thamCD || 0) : 0, '0 = không trừ thăm'), 'cfg cfg-gxk cfg-codinh')}
      ${R_('Mức thăm cố định', mInp('thamCD2', d.thamCD || 0), 'cfg cfg-botham cfg-gtcd')}
      <div class="f-note cfg cfg-botham cfg-gtcd" style="margin:6px 0 0">🎡 <b>Không ai đăng ký → quay tất cả chân sống.</b> Người <b>Âm nhiều</b> vẫn có tên, ô tô màu riêng (ít cơ hội trúng). Luật này tự ghi vào nội quy dây và phiếu giao hụi.</div>
      <div class="f-note cfg cfg-dau" style="margin:6px 0 0">🎡 <b>Không ai đấu → quay tất cả chân sống, thăm = giá sàn.</b> Người <b>Âm nhiều</b> vẫn có tên, ô tô màu riêng (ít cơ hội trúng). Luật này tự ghi vào nội quy dây và phiếu giao hụi.</div>
      ${R_('Âm nhiều khi âm trên', `<input class="inp" id="f_amNguong" inputmode="numeric" data-money value="${d.amNguong != null ? money(d.amNguong) : ''}" placeholder="Bỏ trống = tiền hụi 1 kỳ" onfocus="selMoney(this)" onblur="this.value=this.value.trim()?money(parseMoney(this.value)):'';cfUpdate()" style="text-align:right">`, 'cfg cfg-botham cfg-gtcd cfg-dau')}
      ${R_('Cơ hội của người Âm nhiều', sel('mucAm', [['30', 'Còn 30% cơ hội'], ['50', 'Còn 50% cơ hội'], ['10', 'Còn 10% cơ hội']], String(d.mucAm ?? 30)), 'cfg cfg-botham cfg-gtcd cfg-dau')}
      ${R_('Màu ô người Âm nhiều', `<div class="row" style="gap:6px;flex-wrap:wrap;justify-content:flex-end">${MAU_AM.map(m => `<button type="button" class="swb" style="background:${m}" title="${m}" onclick="$('#f_mauAm').value='${m}'"></button>`).join('')}<input type="color" id="f_mauAm" class="swc" value="${d.mauAm || MAU_AM[0]}"></div>`, 'cfg cfg-botham cfg-gtcd cfg-dau')}
      ${R_('Mức thăm mỗi ngày', mInp('thamCD3', d.thamCD || 0), 'cfg cfg-hotky1')}
      ${R_('Tên loại', `<input class="inp" id="f_tenLoai" value="${esc(d.tenLoai || '')}" placeholder="VD: Hụi thảo rẻ">`, 'cfg cfg-tuychinh')}
      ${R_('Cách tính', sel('congThuc', [['khong', 'Đóng đủ'], ['codinh', 'Trừ thăm cố định'], ['dau', 'Đấu thăm'], ['giaidoan', 'Sống đóng theo giai đoạn (bắt so cố định)']], d.congThuc || 'khong'), 'cfg cfg-tuychinh')}
      <div class="cfg cfg-gd"><div class="f-note" style="margin:4px 0">📊 <b>Giai đoạn tiền đóng</b> – chân <b class="c-green">sống</b> đóng theo từng giai đoạn, chân <b class="c-red">chết</b> đóng đủ <b>Tiền hụi</b>.</div><div id="gd_rows">${(d.giaiDoan && d.giaiDoan.length ? d.giaiDoan : [{ tu: 1, den: d.soKy || '', song: '' }]).map(g => gdRow(g)).join('')}</div><button type="button" class="btn btn-white btn-sm mt" onclick="$('#gd_rows').insertAdjacentHTML('beforeend',gdRow({}));cfUpdate()">➕ Thêm giai đoạn</button></div>
      <div class="cfg cfg-tcd">${R_('Thăm cố định', mInp('thamCD4', d.thamCD || 0))}</div>
      ${SEC('3. Cấu hình tiền thảo')}
      ${R_('Cách thu thảo', sel('kieuThao', [['ky1', 'Thu thảo kỳ 1'], ['khihot', 'Thu thảo khi hốt']], d.kieuThao || 'khihot'), 'nocd nohk1')}
      ${R_('<span id="lb_thao">Tiền thảo</span>', `<div style="display:flex;flex-direction:column;gap:6px;width:100%"><input type="hidden" id="f_thaoDV" value="d">${mInp('hoaHong', d.thaoDV === 'pt' ? thaoChan(d) : d.thaoDV === 'chan' && d.loai !== 'gop' ? d.hoaHong * (d.soPhan || 1) : d.hoaHong)}<input class="inp" id="f_thaoPt" inputmode="decimal" value="${d.thaoPt || 10}" placeholder="% tổng tiền hụi" style="text-align:right;display:none" oninput="cfUpdate()"></div>`, 'nocd')}
      ${R_('Tiền thực nhận', `<b id="cf_tn" class="c-green" style="font-size:18px"></b>`, 'cfg cfg-hotky1')}
      ${SEC('4. Cấu hình tiền góp')}
      ${R_('Giờ chốt đóng hụi', `<input class="inp" id="f_gioChot" type="time" value="${d.gioChot || '20:00'}" onchange="cfUpdate()">`, 'cfg cfg-hotky1 cfg-gop cfg-codinh')}
      ${R_('Phạt đóng trễ / ngày', mInp('phatTre', id || src ? phatDay(d) : mucPhat(), '0 = không phạt'), 'cfg cfg-hotky1 cfg-gop cfg-codinh')}
      ${R_('Trạng thái giao hụi', sel('giaoHui', [['chua', 'Chưa giao'], ['da', 'Đã giao']], d.giaoHui || 'chua'), 'cfg cfg-hotky1')}
      <div class="cfg cfg-gop"><div class="gbox" id="cf_gbox"></div></div>
      ${SEC('5. Ngày khui')}
      <div class="f-note">Mãn kỳ: <b id="cf_man"></b><br><span id="cf_hint"></span></div>
    </div>
    ${id ? '' : `<div class="card mt"><div class="row between"><b style="font-size:18px">👥 Hụi viên</b><span id="cf_nmc"></span></div>
      <div class="nm-row mt">
        <select class="inp" id="nm_sel" onchange="$('#nm_new').style.display=this.value?'none':''"><option value="">＋ Người mới</option>${S.members.filter(m => !m.trong).map(m => `<option value="${m.id}">${esc(m.name)} – ${esc(m.phone)}</option>`).join('')}</select>
        <div id="nm_new" class="row" style="gap:6px"><input class="inp" id="nm_name" placeholder="Tên"><input class="inp" id="nm_phone" placeholder="SĐT" inputmode="tel"></div>
        <div class="row" style="gap:8px;justify-content:space-between"><div class="stepper"><button type="button" onclick="$('#nm_c').value=Math.max(1,+$('#nm_c').value-1)">−</button><input class="inp" id="nm_c" value="1"><button type="button" onclick="$('#nm_c').value=+$('#nm_c').value+1">＋</button></div><span style="font-weight:700">chân</span><button class="btn btn-green btn-sm" style="margin-left:auto" onclick="nmAdd()">＋ Thêm</button></div>
      </div>
      <div id="nm_list" class="mt"></div>
    </div>`}
    <div class="card mt" id="xk_card"><div class="row between"><b style="font-size:18px">📅 Xếp người hốt từng kỳ</b><button class="btn btn-white btn-sm" onclick="xkAuto()">Xếp theo số chân</button></div>
      <div class="f-note" style="margin-top:2px">Đến kỳ nào, người được xếp ở kỳ đó tự động là người hốt.</div><div id="xk_list" class="mt"></div></div>
    <details class="card mt more"><summary>⚙️ Tùy chọn thêm</summary>
      ${R_('Mã dây', `<input class="inp" id="f_ma" value="${esc(d.ma)}" placeholder="Tự tạo nếu bỏ trống">`)}
      ${R_('Trạng thái', sel('tt', [['chay', 'Đang chạy'], ['tamdung', 'Tạm dừng'], ['ketthuc', 'Kết thúc']], d.trangThai || 'chay'))}
      ${R_('Tiền dằn cố định <small>(mỗi người hốt)</small>', mInp('tienDan', d.tienDan || 0))}
      ${id ? R_('🔒 Dằn người hốt', `<button type="button" class="btn btn-white btn-sm" onclick="danCaiDay('${id}')">${danCaiTxt(d.danCai) || 'Cài dằn kỳ cuối / số tiền'}</button>`) : ''}
      ${R_('Góp trước khi được hốt (kỳ)', stepperZ('kyCho', d.kyCho ?? 0), 'cfg cfg-gop')}
      <label class="chk cfg cfg-gop"><input type="checkbox" id="f_billSau" ${d.billSau !== false ? 'checked' : ''}> Góp xong kỳ mới ra bill</label>
      <div class="frow" style="display:block"><label>Quy định dây</label><textarea class="inp mt" id="f_quyDinh" rows="3" style="width:100%">${esc(d.quyDinh)}</textarea></div>
      <div class="frow" style="display:block;border:0"><label>Ghi chú</label><input class="inp mt" id="f_ghiChu" value="${esc(d.ghiChu || '')}" style="width:100%"></div>
    </details>
  <div class="bottom-bar footer-actions"><button class="btn btn-white btn-lg" onclick="history.back()">Hủy</button><button class="btn btn-pink btn-lg" onclick="saveDay('${id || ''}')">✔ Lưu</button></div>
  </div>`;
};
window.cfUpdate = () => {
  const L = $('#f_loai'); if (!L) return; const lo = L.value; const dau = lo === 'dau' || (lo === 'tuychinh' && $('#f_congThuc').value === 'dau');
  const ck = $('#f_chuKy').value, gopX = lo === 'gop' ? cachHotV() : '';
  $$('.cfg').forEach(e => e.style.display = e.classList.contains('cfg-' + lo) || (dau && e.classList.contains('cfg-dau')) || (gopX === 'thamcd' && e.classList.contains('cfg-gtcd')) || (gopX === 'xepky' && e.classList.contains('cfg-gxk')) || (gopX === 'dau' && e.classList.contains('cfg-dau')) || (lo === 'tuychinh' && ($('#f_congThuc').value === 'giaidoan' ? e.classList.contains('cfg-gd') : e.classList.contains('cfg-tcd'))) ? '' : 'none');
  $$('.ck').forEach(e => e.style.display = e.classList.contains('ck-' + ck) ? '' : 'none');
  $$('.nohk1').forEach(e => { if (lo === 'hotky1') e.style.display = 'none'; });
  $('#lb_thao').textContent = lo !== 'hotky1' && $('#f_kieuThao').value === 'ky1' ? 'Thảo kỳ 1 / mỗi chân' : 'Tiền thảo';
  $('#lb_gop').textContent = { gop: 'Số tiền hụi / kỳ', hotky1: 'Tiền góp mỗi ngày', botham: 'Tiền hụi (dây)' }[lo] || 'Tiền hụi';
  $('#lb_soKy').textContent = lo === 'hotky1' ? 'Số ngày góp' : 'Số chân / số kỳ';
  $('#lb_bd').textContent = lo === 'hotky1' ? 'Ngày bắt đầu' : 'Ngày mở hụi';
  const pt = $('#f_thaoDV').value === 'pt'; $('#f_hoaHong').style.display = pt ? 'none' : ''; $('#f_thaoPt').style.display = pt ? '' : 'none';
  const ky = parseInt($('#f_soKy').value) || 1, bd = $('#f_batDau').value;
  const tmp = { batDau: bd, chuKy: ck, soNgay: parseInt($('#f_soNgay').value) || 1, ngayKhui: $('#f_ngayKhui').value, thieuNgay: $('#f_thieuNgay').value };
  // Hụi góp: đổi chu kỳ khui → tự điền số lần góp = số ngày của 1 chu kỳ (góp mỗi ngày 1 lần)
  const thang = lo === 'gop' && ckThang(ck); if ($('#f_lanGop')) $('#f_lanGop').closest('.stepper').style.display = thang ? 'none' : '';
  if (thang && bd) { const ds = Array.from({ length: Math.min(parseInt($('#f_soKy').value) || 1, 12) }, (_, i) => Math.round((kyDate(tmp, i + 2) - kyDate(tmp, i + 1)) / 864e5));
    $('#lb_lg').innerHTML = `<b>Tự theo số ngày của tháng</b> (28/29/30/31 ngày) – mỗi ngày góp 1 lần.<br>Kỳ 1: <b>${ds[0]} lần</b>${ds.length > 1 ? `, kỳ 2: <b>${ds[1]} lần</b>` : ''}${ds.length > 2 ? `, kỳ 3: <b>${ds[2]} lần</b>…` : ''}`; window.__ckPrev = undefined; }
  else if (lo === 'gop' && bd) { const ckDays = Math.max(1, Math.round((kyDate(tmp, 2) - kyDate(tmp, 1)) / 864e5)); const key = [ck, tmp.soNgay, tmp.ngayKhui, tmp.thieuNgay, bd].join('|');
    if (window.__ckPrev !== undefined && window.__ckPrev !== key) $('#f_lanGop').value = ckDays;
    window.__ckPrev = key; const lgv = parseInt($('#f_lanGop').value) || 1;
    $('#lb_lg').innerHTML = `Chu kỳ ${ckDays} ngày → ${lgv === ckDays ? `góp <b>${lgv} lần</b>, mỗi ngày 1 lần` : `<span class="c-red">đang để ${lgv} lần</span> · <a href="#" onclick="$('#f_lanGop').value=${ckDays};cfUpdate();return false">đổi thành ${ckDays}</a>`}`; }
  if (bd) $('#cf_man').textContent = `${fdate(kyDate(tmp, 1))} → ${fdate(kyDate(tmp, ky))} (${ky} kỳ)`;
  const gop = parseMoney($('#f_gop').value), san = parseMoney($('#f_giaSan').value);
  const dvT = $('#f_thaoDV').value, ptV = parseFloat(String($('#f_thaoPt').value).replace(',', '.')) || 0, hhV = parseMoney($('#f_hoaHong').value);
  const thaoF = (total, n) => dvT === 'pt' ? Math.round(total * ptV / 100) : dvT === 'chan' ? hhV * n : hhV;
  const dvNote = (total, n) => dvT === 'pt' ? ` (${ptV}% × ${money(total)})` : dvT === 'chan' ? ` (${n} chân × ${money(hhV)})` : '';
  let hh = thaoF((ky - 1) * gop, ky - 1);
  const ky1 = $('#f_kieuThao').value === 'ky1';
  const lanK = k => thang && bd ? Math.max(1, Math.round((kyDate(tmp, k + 1) - kyDate(tmp, k)) / 864e5)) : Math.max(1, parseInt($('#f_lanGop').value) || 1); const lan = lanK(1);
  const split = (n, t) => { const a = Math.floor(n / t), b = n - a * (t - 1); return a === b ? `mỗi lần ${money(a)}` : `${t - 1} lần đầu ${money(a)}, lần cuối ${money(b)}`; };
  const thaoTxt = lo !== 'hotky1' && ky1 ? `Thu thảo kỳ 1: mỗi chân sống đóng thêm thảo <b>${money(dvT === 'pt' ? Math.round(gop * ptV / 100) : hhV)}</b>${lan > 1 ? `, chia đều ${lan} lần góp kỳ 1` : ''}; người hốt kỳ 1 trừ phần thảo của chân mình.` : (dvT !== 'd' ? `Thảo ${dvT === 'pt' ? ptV + '% tổng tiền hụi' : money(hhV) + '/chân'} ≈ <b>${money(hh)}</b>/kỳ. ` : '') + (ky1 ? `Thu thảo kỳ 1: <b>${money(hh)}</b>${lan > 1 ? ` chia đều ${lan} lần góp kỳ 1 → <b>${split(hh, lan)}</b>` : ''}.` : 'Thu thảo khi hốt: người hốt đóng thảo tại kỳ hốt.');
  let h = '';
  if (lo === 'codinh') { const th = parseMoney($('#f_thamXK').value), dan = parseMoney($('#f_tienDan').value), n = ky, thC = hhV, tong = (n - 1) * (gop - th), hh1 = ky1 ? thC : thaoF(tong, n - 1);
    h = `Không đấu, không quay. Chủ hụi xếp sẵn người hốt từng kỳ ở bên dưới.<br>💰 Mỗi kỳ: chân sống đóng <b>${money(gop - th)}</b>${th ? ` (trừ thăm ${money(th)})` : ''}, chân chết đóng <b>${money(gop)}</b>.${ky1 && thC ? `<br>🎁 Kỳ 1 chân sống đóng thêm thảo <b>${money(thC)}</b> → <b>${money(gop - th + thC)}</b>.` : ''}<br>👑 Người hốt kỳ 1 nhận: ${n - 1} × ${money(gop - th)} = ${money(tong)} − thảo ${money(hh1)}${dan ? ` − dằn ${money(dan)}` : ''} = <b>${money(tong - hh1 - dan)}</b>. ${thaoTxt}`; }
  else if (lo === 'gop') { const n = ky, th = gopX === 'thamcd' ? parseMoney($('#f_thamCD2').value) : gopX === 'xepky' ? parseMoney($('#f_thamXK').value) : 0, san = parseMoney($('#f_giaSan').value), gc = $('#f_gioChot').value || '20:00', ph = parseMoney($('#f_phatTre').value);
    hh = thaoF((n - 1) * (gop - th), n - 1); const dan = parseMoney($('#f_tienDan').value); const thC = dvT === 'pt' ? Math.round(gop * ptV / 100) : hhV; if (ky1) hh = thC; const tn1 = (n - 1) * (gop - th) - hh - dan;
    const L = (a, b, c = '') => `<div class="gl"><span>${a}</span><b class="${c}">${b}</b></div>`;
    $('#cf_gbox').innerHTML = `<div class="gh">💰 Bảng tiền góp (tự tính)</div>` + L('Tiền hụi mỗi kỳ', money(gop)) + (thang && bd ? `<div class="gl" style="display:block"><span>📆 Góp theo tháng (mỗi ngày 1 lần)</span>${Array.from({ length: Math.min(n, 12) }, (_, i) => { const k = i + 1, l = lanK(k); return `<div class="gl"><span>Kỳ ${k}: ${fdate(kyDate(tmp, k))} → ${fdate(addDays(kyDate(tmp, k + 1), -1))} · <b>${l} ngày</b></span><b>${split(gop, l).replace('mỗi lần ', '')}/ngày</b></div>`; }).join('')}${n > 12 ? `<small>… và ${n - 12} kỳ sau, tự tính theo tháng</small>` : ''}</div>` : L('Số lần góp / kỳ', lan + ' lần') + L('Tiền mỗi lần góp', lan > 1 ? split(gop, lan).replace('mỗi lần ', '') : money(gop)))
      + L('Tổng tiền góp tính cho kỳ hốt', `${n - 1} chân × ${money(gop - th)} = ${money((n - 1) * (gop - th))}`) + (ky1 ? L('Thảo kỳ 1 – mỗi chân sống góp thêm', money(thC), 'c-red') + L('Chân sống góp kỳ 1 (góp + thảo)', `${money(gop - th)} + ${money(thC)} = ${money(gop - th + thC)}`) + L('Người hốt kỳ 1 trừ thảo chân mình', money(thC), 'c-red') : L('Tiền thảo (khi hốt)', money(hh) + dvNote((n - 1) * (gop - th), n - 1), 'c-red')) + (dan ? L('Khấu trừ khác (tiền dằn)', money(dan), 'c-red') : '') + (ky1 && lan > 1 ? L(`Mỗi lần góp kỳ 1 (chân sống)`, `${money(Math.floor((gop - th) / lan))} + thảo ${money(Math.floor(thC / lan))} = <b>${money(Math.floor((gop - th) / lan) + Math.floor(thC / lan))}</b>/lần`, 'c-red') : '') + (th ? L(gopX === 'xepky' ? 'Thăm mỗi kỳ' : 'Thăm cố định', money(th), 'c-red') + L('Chân sống đóng / chân chết đóng', `${money(gop - th)} / ${money(gop)}`) : '') + (gopX === 'dau' ? L('Mức đấu ban đầu', money(san), 'c-red') + L('Chân sống đóng', `${money(gop)} − thăm đấu`) : '')
      + L(gopX === 'dau' ? 'Thực nhận kỳ 1 (chưa trừ tiền đấu)' : 'Tiền thực nhận kỳ 1', money(tn1), 'c-green') + (ky1 ? L('Thực nhận kỳ sau (không trừ thảo)', money((n - 1) * (gop - th)), 'c-green') : '')
      + L('Ngày đến hạn kỳ 1', bd ? `${fdate(kyDate(tmp, 1))} trước ${gc}` : '—') + L('Phạt đóng trễ', ph ? money(ph) + ' / ngày trễ (tính trên tổng bill)' : 'Không phạt');
    h = `Người hốt chọn bằng: <b>${GOPHOT_NAME[gopX]}</b>${gopX === 'dau' ? ' (mỗi kỳ chủ hụi chốt thăm đấu & người hốt; chân sống đóng tiền hụi − thăm, chân chết đóng đủ)' : gopX === 'xepky' ? ' (thăm mỗi kỳ cố định; chân sống đóng tiền hụi − thăm, chân chết đóng đủ)' : ''}${gopX === 'thamcd' ? ' (1 người đăng ký hốt luôn; từ 2 người quay người đăng ký; không ai đăng ký quay tất cả chân sống, người Âm nhiều ít cơ hội trúng)' : ''}. ${thaoTxt}${bd ? `<br>📅 Lịch khui: ${[1, 2, 3].filter(i => i <= ky).map(i => fdate(kyDate(tmp, i)).slice(0, 5)).join(', ')}${ky > 3 ? ' …' : ''} (sửa từng kỳ trong dây → Lịch khui)` : ''}`; }
  else if (lo === 'botham') h = `Hụi viên còn sống đăng ký hốt trước giờ khui, chấp nhận thăm cố định <b>${money(parseMoney($('#f_thamCD2').value))}</b>, không đổi thăm. Đến kỳ khui: <b>1 người đăng ký thì hốt luôn</b>; từ 2 người quay những người đăng ký; không ai đăng ký thì quay tất cả chân sống, người Âm nhiều ít cơ hội trúng hơn. ${thaoTxt}`;
  else if (lo === 'hotky1') { const sp = Math.max(1, parseInt($('#f_soPhan').value) || 1), th = parseMoney($('#f_thamCD3').value); const tong = sp * (gop - th) * ky; hh = thaoF(tong, sp); const dan = parseMoney($('#f_tienDan').value); const tn = tong - hh - dan; $('#cf_tn').textContent = money(tn);
    h = `Giao tiền hốt ngay kỳ 1, không xếp kỳ, không đấu, không quay. Mỗi ngày góp ${money(gop)}${th ? ` − thăm ${money(th)} = <b>${money(gop - th)}</b>` : ''}. Tổng tiền hụi = ${sp > 1 ? sp + ' phần × ' : ''}${money(gop - th)} × ${ky} ngày = <b>${money(tong)}</b>. Thực nhận = tổng − thảo <b>${money(hh)}</b>${dvNote(tong, sp)}${dan ? ` − khấu trừ khác ${money(dan)}` : ''} = <b>${money(tn)}</b>. Đã nhận hụi nên mỗi ngày đóng chết <b>${money(gop)}</b> × ${ky} ngày; đóng trước ${$('#f_gioChot').value}, trễ phạt ${money(parseMoney($('#f_phatTre').value))}/ngày (tính trên tổng bill).`; }
  else if (dau) h = `Mỗi kỳ chủ hụi chốt thăm & chọn người hốt. Chân sống đóng ${money(gop)} − thăm, chân chết đóng đủ. ${thaoTxt}`;
  else if (lo === 'tuychinh' && $('#f_congThuc').value === 'giaidoan') { const gd = gdRead(); h = gd.length ? gd.map(g => `Kỳ ${g.tu}–${g.den}: sống đóng <b class="c-green">${money(g.song)}</b>, chết đóng <b class="c-red">${money(gop)}</b>`).join('<br>') + `<br>Người hốt nhận = tiền sống + tiền chết các chân còn lại − thảo. ${thaoTxt}` : '⚠️ Nhập giai đoạn tiền đóng'; }
  else { const tcd = parseMoney($('#f_thamCD4').value); h = tcd && $('#f_congThuc').value !== 'khong' ? `Chân sống đóng ${money(gop - tcd)}, chân chết đóng đủ ${money(gop)}. ${thaoTxt}` : `Mỗi chân đóng ${money(gop)} mỗi kỳ. ${thaoTxt}`; }
  $('#cf_hint').innerHTML = h;
  $('#xk_card').style.display = lo === 'codinh' || gopX === 'xepky' || (lo === 'tuychinh' && $('#f_congThuc').value === 'giaidoan') ? '' : 'none';
  nmRender(); xkRender();
};
window.cachHotV = () => ($('input[name=cachHot]:checked') || {}).value || 'xepky';
window.xkChans = () => { if (window.__xkChans) return window.__xkChans; const r = []; let stt = 0; (window.__nm || []).forEach(x => { for (let i = 0; i < x.c; i++) r.push({ stt: ++stt, name: x.name }); }); return r; };
window.xkRender = () => { const el = $('#xk_list'); if (!el || $('#xk_card').style.display === 'none') return; const cs = xkChans(), n = parseInt($('#f_soKy').value) || 0;
  if (!cs.length) { el.innerHTML = '<div class="f-note" style="text-align:center">Thêm hụi viên trước, rồi xếp người hốt cho từng kỳ.</div>'; return; }
  el.innerHTML = Array.from({ length: n }, (_, i) => { const v = window.__xk[i]; return `<div class="frow"><label>Kỳ ${i + 1}</label><div><select class="inp" onchange="__xk[${i}]=+this.value||0;xkRender()"><option value="">— Chọn —</option>${cs.map(c => `<option value="${c.stt}" ${v === c.stt ? 'selected' : ''} ${v !== c.stt && window.__xk.includes(c.stt) ? 'disabled' : ''}>Chân ${c.stt} – ${esc(c.name)}</option>`).join('')}</select></div></div>`; }).join(''); };
window.xkAuto = () => { const cs = xkChans(); window.__xk = cs.map(c => c.stt).slice(0, parseInt($('#f_soKy').value) || 0); xkRender(); };
window.pickLoai = k => { $('#f_loai').value = k; cfUpdate(); };
window.pickLoaiEdit = () => modal(`${cardH('🔄', 'Đổi loại hụi')}<div class="grid g2">${Object.entries(LOAI_INFO).map(([k, [e, t]]) => `<button class="tile" onclick="closeModal();$('#f_loai').value='${k}';cfUpdate();toast('Đã đổi sang ${t} – bấm Lưu để áp dụng')"><span class="em">${e}</span><b style="color:${LOAI_MAU[k] || '#1a1a1a'}">${t}</b></button>`).join('')}</div>`);
window.nmRender = () => { const el = $('#nm_list'); if (!el) return; const tot = (window.__nm || []).reduce((a, x) => a + x.c, 0); const max = parseInt($('#f_soKy').value) || 0;
  const hk = $('#f_loai').value === 'hotky1', nr = $('.nm-row'); if (nr) nr.style.display = hk && window.__nm.length ? 'none' : ''; const stp = $('#nm_c')?.closest('.stepper'); if (stp) stp.style.visibility = hk ? 'hidden' : '';
  $('#cf_nmc').innerHTML = hk ? `<span class="tag ${window.__nm.length ? 'g' : 'o'}">${window.__nm.length}/1 người</span>` : `<span class="tag ${tot === max ? 'g' : 'o'}">${tot}/${max} chân</span>`;
  el.innerHTML = (window.__nm || []).map((x, i) => `<div class="list-item"><span style="flex:1">${i + 1}. ${esc(x.name)} <span style="color:#555;font-size:13px">${esc(x.phone || '')}</span></span><span class="tag p">${x.c} chân</span><button class="icon-btn ib-r" onclick="__nm.splice(${i},1);__xk=[];nmRender();xkRender()">🗑</button></div>`).join('') || '<div class="f-note" style="text-align:center">Chưa có – có thể thêm sau</div>'; };
window.nmAdd = () => { const hk = $('#f_loai').value === 'hotky1'; if (hk && window.__nm.length) return toast('⚠️ Hụi hốt kỳ 1 chỉ dành cho 1 người'); const sid = $('#nm_sel').value; const c = hk ? 1 : parseInt($('#nm_c').value) || 1; let m;
  if (sid) m = member(sid); else { const n = $('#nm_name').value.trim(); if (!n) return toast('⚠️ Chọn hụi viên hoặc nhập tên'); m = { id: '', name: n, phone: $('#nm_phone').value.trim() }; }
  const tot = window.__nm.reduce((a, x) => a + x.c, 0); if (tot + c > (parseInt($('#f_soKy').value) || 0)) return toast('⚠️ Vượt quá số chân của dây');
  window.__nm.push({ mid: m.id, name: m.name, phone: m.phone, c }); if ($('#f_loai').value === 'codinh' || ($('#f_loai').value === 'gop' && cachHotV() === 'xepky')) { window.__xk = []; } $('#nm_name').value = ''; $('#nm_phone').value = ''; $('#nm_sel').value = ''; $('#nm_new').style.display = ''; $('#nm_c').value = 1; nmRender(); xkRender(); };
window.stepF = (k, n) => { const i = $('#f_' + k); i.value = Math.max(1, (parseInt(i.value) || 0) + n); cfUpdate(); };
window.saveDay = (id) => {
  const v = k => ($('#f_' + k)?.value ?? '').trim();
  const ky = parseInt(v('soKy')); const lo = v('loai'); const pt = v('thaoDV') === 'pt';
  const o = { ten: v('ten'), ma: v('ma'), loai: v('loai'), trangThai: v('tt'), chuKy: v('chuKy'), gioKhui: [v('gio0') || '08:00'], soNgay: parseInt(v('soNgay')) || 1, ngayKhui: v('ngayKhui'), thieuNgay: v('thieuNgay'), batDau: v('batDau'), buoi: $$('input[name=buoi]:checked').map(x => x.value),
    soChan: ky, soKy: ky, gop: parseMoney(v('gop')), giaSan: (v('loai') === 'dau' || v('congThuc') === 'dau' || (lo === 'gop' && cachHotV() === 'dau')) ? parseMoney(v('giaSan')) : 0, tienDan: parseMoney(v('tienDan')), hoaHong: pt ? 0 : parseMoney(v('hoaHong')), thaoDV: v('thaoDV') || 'd',  thaoPt: parseFloat(v('thaoPt').replace(',', '.')) || 0, kieuThao: lo === 'hotky1' ? 'ky1' : v('kieuThao'),
    kyCho: parseInt(v('kyCho')) || 0, cachHot: lo === 'gop' ? cachHotV() : (id ? day(id).cachHot : ''), billSau: !!$('#f_billSau')?.checked, thuTu: v('thuTu'), lanGop: lo === 'gop' && ckThang(v('chuKy')) ? 0 : parseInt(v('lanGop')) || 1,  amNguong: v('amNguong') ? parseMoney(v('amNguong')) : null, mucAm: parseInt(v('mucAm') || '30'), mauAm: v('mauAm') || MAU_AM[0], canBang: 'all', soPhan: parseInt(v('soPhan')) || 1, gioChot: v('gioChot'), phatTre: parseMoney(v('phatTre')), giaoHui: v('giaoHui'), xepKy: (window.__xk || []).slice(), tenLoai: v('tenLoai'), congThuc: v('congThuc'),
    thamCD: lo === 'gop' ? (cachHotV() === 'thamcd' ? parseMoney(v('thamCD2')) : cachHotV() === 'xepky' ? parseMoney(v('thamXK')) : 0) : parseMoney(v({ codinh: 'thamXK', botham: 'thamCD2', hotky1: 'thamCD3', tuychinh: 'thamCD4' }[v('loai')] || 'thamCD')),
    bankId: v('bank'), quyDinh: v('quyDinh'), ghiChu: v('ghiChu') };
  if (lo === 'tuychinh' && o.congThuc === 'giaidoan') { o.giaiDoan = gdRead(); o.thamCD = 0; if (!o.giaiDoan.length) return toast('⚠️ Nhập giai đoạn tiền đóng (từ kỳ – đến kỳ – sống đóng)'); if (o.giaiDoan.some(g => g.song > o.gop)) return toast('⚠️ Tiền sống đóng phải ≤ tiền hụi (chết đóng)'); } else o.giaiDoan = null;
  if (!o.ten) return toast('⚠️ Vui lòng nhập tên dây');
  if (!o.ma) o.ma = (id && day(id).ma) || (o.ten.split(/\s+/).map(w => w[0]).join('').replace(/[^0-9A-Za-zÀ-ỹ]/g, '').toUpperCase().slice(0, 4) || 'D') + (S.days.length + 1);
  else if (!o.gop) return toast('⚠️ Tiền hụi phải lớn hơn 0');
  if (lo !== 'gop' || o.cachHot !== 'dau') o.giaSan = o.giaSan || 0;
  if (lo === 'hotky1') o.thucNhan = hk1Tong(o) - hk1Thao(o) - (o.tienDan || 0);
  if (o.loai === 'tuychinh' && !o.tenLoai) return toast('⚠️ Đặt tên cho loại hụi tùy chỉnh');
  if ((o.loai === 'dau' || o.congThuc === 'dau') && !o.giaSan) return toast('⚠️ Nhập mức đấu ban đầu (thăm tối thiểu)');
  if (o.thamCD && o.thamCD >= o.gop) return toast('⚠️ Thăm cố định phải nhỏ hơn tiền hụi');
  if (lo === 'gop' && o.cachHot === 'thamcd' && !o.thamCD) return toast('⚠️ Nhập mức thăm cố định');
  if (lo === 'hotky1' && !id && (window.__nm || []).reduce((a, x) => a + x.c, 0) > 1) return toast('⚠️ Hụi hốt kỳ 1 chỉ dành cho 1 người, 1 chân');
  if (lo === 'hotky1' && o.thucNhan <= 0) return toast('⚠️ Tiền thực nhận phải lớn hơn 0');
  if ((o.loai === 'dau' || (lo === 'gop' && o.cachHot === 'dau')) && o.giaSan >= o.gop) return toast('⚠️ Mức đấu ban đầu phải nhỏ hơn tiền hụi');
  if (o.hoaHong && o.hoaHong >= o.gop * ky) return toast('⚠️ Tiền thảo quá lớn');
  if (id) { const d = day(id); if (doneKy(S, d) && (d.gop !== o.gop || d.soKy !== o.soKy || d.loai !== o.loai || d.lanGop !== o.lanGop || d.cachHot !== o.cachHot || d.hoaHong !== o.hoaHong || d.thaoDV !== o.thaoDV || d.thaoPt !== o.thaoPt || (d.giaoSau || 0) !== (o.giaoSau || 0) || d.kieuThao !== o.kieuThao || d.thamCD !== o.thamCD || (d.tienDan || 0) !== o.tienDan)) return toast('⚠️ Dây đã khui kỳ – không được đổi loại, tiền hụi, số kỳ, số lần góp, cách hốt, tiền thảo, thăm');
    const df = diff(d, o); const keys = Object.keys(df).filter(k => FLABEL[k]);
    if (!keys.length) { toast('Không có thay đổi'); return go('#/day/' + id); }
    const fv = (k, x) => typeof x === 'number' && /gop|hoaHong|tham|phat|Dan|giaSan/i.test(k) ? money(x) : Array.isArray(x) ? x.join(', ') : esc(x ?? '');
    const mm = modal(`${cardH('📝', 'Xác nhận sửa dây hụi')}<div class="f-note" style="margin:0 0 6px">Các kỳ đã chốt và phiếu giao hụi cũ <b>không bị thay đổi</b>. Thay đổi sẽ lưu vào nhật ký.</div>
      ${keys.map(k => `<div class="pay-line" style="font-size:14px"><span>${FLABEL[k]}</span><span><s style="color:#999">${fv(k, df[k][0])}</s> → <b>${fv(k, df[k][1])}</b></span></div>`).join('')}
      <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="ed_ok">✔ Xác nhận sửa</button></div>`);
    $('#ed_ok', mm).onclick = () => { log('Sửa dây hụi', `${d.ten}: ` + keys.map(k => `${FLABEL[k]}: ${fv(k, df[k][0])} → ${fv(k, df[k][1])}`).join('; ')); Object.assign(d, o); save(); closeModal(); toast('🎉 Đã lưu – có lịch sử chỉnh sửa'); go('#/day/' + id); };
    return; }
  else { const d = Object.assign({ id: uid('d') }, o); S.days.push(d); let stt = 0;
    (window.__nm || []).forEach(x => { let mid = x.mid; if (!mid) { const m = { id: uid('m'), name: x.name, phone: x.phone, joined: new Date().toISOString() }; S.members.push(m); mid = m.id; } for (let i = 0; i < x.c; i++) S.chans.push({ id: uid('c'), dayId: d.id, memberId: mid, stt: ++stt }); });
    log('Tạo dây hụi', `${d.ten} – ${LOAI[d.loai]} – ${ky} chân – ${stt} chân đã có hụi viên`); id = d.id; }
  save(); toast('🎉 Đã lưu dây hụi'); go('#/day/' + id);
};
const FLABEL = { mauAm: 'Màu ô Âm nhiều', mucAm: 'Cơ hội người Âm nhiều (%)', amNguong: 'Âm nhiều khi âm trên', canBang: 'Tính cân bằng âm dương', ten: 'Tên dây', ma: 'Mã dây', trangThai: 'Trạng thái', chuKy: 'Chu kỳ khui', soNgay: 'Số ngày/lần khui', ngayKhui: 'Ngày khui trong tháng', thieuNgay: 'Tháng thiếu ngày', batDau: 'Ngày mở', gioKhui: 'Giờ khui', gop: 'Tiền hụi', soKy: 'Số chân/kỳ', hoaHong: 'Tiền thảo', kieuThao: 'Cách thu thảo', lanGop: 'Số lần góp', cachHot: 'Cách chọn người hốt', thamCD: 'Mức thăm', hanDK: 'Thời hạn đăng ký', gioChot: 'Giờ chốt đóng', phatTre: 'Phạt đóng trễ', tienDan: 'Tiền dằn', quyDinh: 'Nội quy', ghiChu: 'Ghi chú', xepKy: 'Xếp người hốt', soPhan: 'Số phần', giaoHui: 'Trạng thái giao hụi', bankId: 'Tài khoản nhận', kyCho: 'Kỳ chờ', giaSan: 'Mức đấu ban đầu' };
function diff(a, b) { const r = {}; Object.keys(b).forEach(k => { if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) r[k] = [a[k], b[k]]; }); return r; }

/* ---- Chi tiết dây ---- */
let dayTab = 'ky';
R.day = (id) => {
  const d = day(id); if (!d) return R.days();
  const chans = daysChans(S, id); const done = doneKy(S, d);
  const last = kyOf(S, id, done); const thu = S.pays.filter(p => p.dayId === id).reduce((a, p) => a + p.amount, 0);
  let due = 0; chans.forEach(c => { for (let k = 1; k <= done; k++) due += dueOf(S, d, c, k); });
  const lc = last && S.chans.find(c => c.id === last.chanId);
  return `${header('App Chủ Hụi', '📋 Dây Hụi')}
  <div class="wrap narrow">
    <div class="card" style="padding:8px 10px;margin-bottom:10px"><div class="row" style="gap:8px;align-items:center"><b style="white-space:nowrap">📋 Chọn dây:</b><div class="dsel" style="flex:1;min-width:0">${daySelect(id, '#/day/')}</div><button class="btn btn-white btn-sm" style="white-space:nowrap;flex:none;padding:6px 10px;font-size:14px;min-height:0" onclick="go('#/days')">☰ Tất cả</button></div></div>
    <div class="card">
      <div class="row between"><b style="font-family:'Baloo 2';font-size:24px;color:${mauDay(d)};line-height:1.1">${esc(d.ten)} <button class="home-chip" title="Trang chủ" onclick="go('#/home')">🏠 Trang chủ</button></b></div>
      <div class="day-tt">${dayStatusTag(d)}<span class="day-gt">👇 Bấm nút để sửa, thu tiền, xem thông tin, tổng kết lời lỗ, sao chép hoặc xóa dây</span></div>
      <div class="day-nut">${[['✏️', 'Sửa dây', `go('#/create/${d.id}')`, 'n-p'], ['💲', 'Thu tiền', `go('#/collect/${id}')`, 'n-g'], ['📋', 'Thông tin', `dayTab='tt';render();setTimeout(()=>$('#ttCard')&&$('#ttCard').scrollIntoView({behavior:'smooth'}),120)`, 'n-b'], ['📊', 'Tổng kết', `go('#/tongket/${d.id}')`, 'n-v'], ['📑', 'Sao chép', `go('#/create/copy-${d.id}')`, 'n-o'], ['🗑️', 'Xóa dây', `xoaDay(['${d.id}'])`, 'n-r']].map(([e, t, f, c]) => `<button class="${c}" onclick="${f}"><i>${e}</i>${t}</button>`).join('')}</div>
      <div class="chips">${[`<b style="background:${mauDay(d)};color:#fff;padding:2px 10px;border-radius:12px">${LOAI_INFO[d.loai][0]} ${loaiName(d)}</b>`, '💰 ' + money(d.gop), '👥 ' + chans.length + '/' + d.soChan + ' chân', '🎁 Thảo ' + thaoDVTxt(d), '🔁 ' + (chuKyName(d))].map(t => `<span>${t}</span>`).join('')}${S.kys.some(x => x.dayId === d.id) ? (() => { const n = S.kys.filter(x => x.dayId === d.id && !(S.bills || []).some(b => b.dayId === d.id && b.k === x.k && !b.huy && b.xnGiao)).length; return `<span class="chip-giao${n ? '' : ' ok'}" onclick="giaoHuiDay('${d.id}')">🤝 Giao hụi${n ? ` <i>${n}</i>` : ' ✔'}</span>`; })() : ''}</div>
      <div class="kv2">
        ${(kk => `<div><small>${kk ? 'Kỳ' : 'Kỳ tới'}</small><b>${kk ? `${kk}/${d.soKy}` : 'Đã mãn'}</b>${kk ? `<small>Ngày đóng: <b style="display:inline;font-size:inherit">${fdate(kyDate(d, kk))}</b></small>` : ''}</div>`)(d.loai === 'hotky1' ? curKy(d) : done < d.soKy ? done + 1 : 0)}
        <div><small>Đã thu</small><b class="c-green">${money(thu)}</b></div>
        <div><small>Còn thu</small><b class="c-red">${money(Math.max(0, due - thu))}</b></div>
      </div>
      ${d.loai === 'hotky1' ? `<div class="f-note">👑 Thực nhận <b class="c-green">${money(d.thucNhan ?? 0)}</b> · ${d.giaoHui === 'da' ? `✔ Đã giao cho <b>${esc(memberName(S.chans.find(c => c.id === d.nguoiNhan)) || '')}</b>` : '<span class="c-red">Chưa giao hụi</span>'} · đóng trước ${d.gioChot || '20:00'}, trễ phạt ${money(phatDay(d))}/ngày (tổng bill)</div>` : ''}
      ${last ? `<div class="f-note">👑 Kỳ ${last.k}: <b>${esc(memberName(lc))}</b> (chân ${lc.stt}) · thăm ${money(last.tham)} · ${choGiao(d, last.k) ? `giao ngày <b>${fdate(ngayGiao(d, last.k))}</b>` : `nhận <b class="c-green">${money(receiveOf(S, d, last.k, last.chanId).net)}</b>`}</div>` : ''}
    </div>
    <div class="acts mt">${[['👑', d.loai === 'hotky1' ? 'Giao hụi' : 'Hốt hụi', `go('#/hot/${id}')`], ['📒', 'Công nợ', `go('#/debt/${id}')`], ['👥', 'Thêm HV', `addMemberToDay('${id}')`], ['🔁', 'Sang chân', `dsSang('${id}')`]].map(([e, t, f]) => `<button class="tile sm" onclick="${f}"><span class="em">${e}</span>${t}</button>`).join('')}</div>
    ${d.trangThai === 'ketthuc' ? `<div class="card mt mo-lai"><span>🏁 <b>Dây đã mãn / kết thúc</b>${d.tatToan ? `<br><small>Tất toán dây ${fdate(d.tatToan)}</small>` : ''}</span><button class="btn btn-green btn-sm" onclick="moLaiDay('${d.id}')">🔓 Mở lại dây</button></div>` : d.trangThai === 'tamdung' ? `<div class="card mt mo-lai"><span>⏸ <b>Dây đang tạm dừng</b></span><button class="btn btn-green btn-sm" onclick="moLaiDay('${d.id}')">▶️ Chạy lại</button></div>` : ''}
    <div class="seg seg4 mt">${[['cfg', '⚙️ Cấu hình'], ['hv', '👥 Hụi viên'], ['ky', '💰 Góp & hốt'], ['log', '🧾 Bill']].map(([k, t]) => `<button class="${dayTab === k ? 'on' : ''}" onclick="dayTab='${k}';render()">${t}</button>`).join('')}</div>
    ${dayTab === 'tt' ? `<div class="card mt" id="ttCard" style="padding:10px 8px"><div class="row between" style="margin-bottom:6px"><b>📋 Thông tin dây hụi</b><div class="seg"><button onclick="dayTab='ky';render()" style="padding:5px 14px">✕ Đóng</button></div></div>${ttBlock(id)}</div>` : `<div class="card mt tbl-wrap">${dayTabContent(d, chans, done)}</div>`}
    <div class="seg seg4 mt">${[['📑 Sao chép dây', `go('#/create/copy-${id}')`], ['✅ Đã thu đủ tới…', `thuToi('${id}')`], ['📗 Xuất Excel', `exportCSV('${id}')`], ['🏠 Trang chủ', `go('#/home')`]].map(([t, f]) => `<button onclick="${f}">${t}</button>`).join('')}</div>
  </div>`;
};
function cfgView(d, chans) {
  const L = (a, v) => `<div class="pay-line"><span>${a}</span><span>${v}</span></div>`; const lan = lanOf(d, 1);
  const pl = Math.floor(d.gop / lan);
  return `<div class="f-sec" style="margin-top:0">1. Thông tin cơ bản</div>${L('Tên dây / mã', `<b>${esc(d.ten)}</b> · ${esc(d.ma)}`)}${L('Loại hụi', loaiName(d))}${L('Số chân / số kỳ', `${d.soChan} chân · ${d.soKy} kỳ`)}${L('Chu kỳ khui', chuKyName(d))}${L(gopLabel(d), money(d.gop))}
    ${d.loai === 'gop' && !d.lanGop && ckThang(d.chuKy) ? L('Số lần góp / kỳ', `Theo số ngày của tháng (mỗi ngày 1 lần)<br>${Array.from({ length: Math.min(d.soKy, 6) }, (_, i) => `<small>Kỳ ${i + 1}: ${lanOf(d, i + 1)} ngày · ${money(Math.floor(d.gop / lanOf(d, i + 1)))}/ngày</small>`).join('<br>')}`) : d.loai === 'gop' ? L('Số lần góp / kỳ', `${lan} lần · ${money(pl)}${d.gop - pl * (lan - 1) !== pl ? ` (lần cuối ${money(d.gop - pl * (lan - 1))})` : ''}/lần`) : ''}${L('Ngày mở hụi / giờ khui', `${fdate(d.batDau)} · ${(d.gioKhui || ['08:00'])[0]}`)}
    ${d.loai === 'gop' ? `<div class="f-sec">2. Cách chọn người hốt</div>${L('Hình thức', `<b>${GOPHOT_NAME[d.cachHot] || GOPHOT_NAME.xepky}</b>`)}${d.cachHot === 'thamcd' ? L('Mức thăm cố định', money(d.thamCD || 0)) + L('Không ai đăng ký', giamTxt(d) + ' (cân bằng âm dương = tổng các dây của hụi viên)') : ''}${(d.cachHot || 'xepky') === 'xepky' ? L('Thăm mỗi kỳ', money(d.thamCD || 0)) + L('Đã xếp người hốt', `${(d.xepKy || []).filter(Boolean).length}/${d.soKy} kỳ`) : ''}${d.cachHot === 'dau' ? L('Mức đấu ban đầu (giá sàn)', money(d.giaSan || 0)) + L('Thăm từng kỳ', 'Chủ hụi chốt khi hốt') + L('Không ai đấu', `Quay chọn người hốt, thăm = giá sàn ${money(d.giaSan || 0)}`) : ''}` : ''}
    <div class="f-sec">${d.loai === 'gop' ? '3. ' : ''}Tiền thảo</div>${L('Cách thu thảo', d.kieuThao === 'ky1' ? 'Thu thảo kỳ 1' + (thaoK1(d, 1) ? ` – mỗi chân sống đóng thêm ${money(thaoChan(d))}${lan > 1 ? ` (${money(Math.floor(thaoChan(d) / lan))}/lần)` : ''}` : '') : 'Thu thảo khi hốt')}${L('Tiền thảo', thaoDVTxt(d))}
    ${d.loai === 'gop' ? `<div class="f-sec">4. Tiền góp</div>${L('Thực nhận kỳ 1 (dự tính)', `<b class="c-green">${(t => money(t - (thaoK1(d, 1) || thaoOf(d, t, d.soChan - 1)) - (d.tienDan || 0)))((d.soChan - 1) * (d.gop - thamMD(d)))}</b>`)}${L('Hạn đóng mỗi kỳ', `Ngày khui, trước ${d.gioChot || '20:00'}`)}${L('Ngày giao tiền', `Cuối chu kỳ góp (VD kỳ 1: khui ${fdate(kyDate(d, 1))} → giao ${fdate(ngayGiao(d, 1))})`)}${L('Phạt đóng trễ', phatDay(d) ? money(phatDay(d)) + '/ngày trễ (tổng bill)' : 'Không phạt')}` : ''}
    <div class="f-sec">${d.loai === 'gop' ? '5. ' : ''}Ngày khui</div>${L('Kỳ 1 → kỳ cuối', `${fdate(kyDate(d, 1))} → ${fdate(kyDate(d, d.soKy))}`)}${L('Ngày đã sửa', Object.keys(d.lich || {}).length + ' kỳ')}
    <div class="f-sec">Nội quy dây</div>${(esc(d.quyDinh || '').split('\n').concat([luatQuay(d), luatGop(d)].filter(Boolean))).filter(Boolean).map(l => `<div style="font-weight:600;font-size:14px">⭐ ${l}</div>`).join('') || '—'}
    <div class="row mt" style="gap:8px;justify-content:center"><button class="btn btn-white btn-sm" onclick="go('#/create/${d.id}')">✏️ Sửa cấu hình</button><button class="btn btn-white btn-sm" onclick="go('#/create/copy-${d.id}')">📑 Sao chép dây</button><button class="btn btn-white btn-sm" onclick="showSchedule('${d.id}')">📅 Lịch khui</button><button class="btn btn-white btn-sm" onclick="giaoHuiDay('${d.id}')">🤝 Giao hụi</button></div>`;
}
// Quản lý các kỳ: mỗi kỳ 1 thẻ – trạng thái, ngày khui, dự kiến thu / người hốt, tiến độ thu, thao tác
let kyShow = {};
let kyBang = false;
const kySeg = () => `<div class="seg" style="display:flex;margin:0 0 8px"><button class="${kyBang ? '' : 'on'}" style="flex:1" onclick="kyBang=false;render()">🃏 Từng kỳ</button><button class="${kyBang ? 'on' : ''}" style="flex:1" onclick="kyBang=true;render()">📊 Bảng kỳ</button></div>`;
function kyBangView(d, chans, done) { // bảng chi tiết kỳ: mỗi kỳ 1 dòng
  const now = new Date(), hom = ymd(now), T = { pt: 0, dt: 0, ct: 0, hn: 0 }; let rows = '';
  for (let k = 1; k <= d.soKy; k++) { const ky = kyOf(S, d.id, k), ng = kyDate(d, k), qua = ymd(ng) <= hom, wc = ky && chans.find(c => c.id === ky.chanId);
    let pt = 0, dt = 0; chans.forEach(c => { const due = dueOf(S, d, c, k); if (!(due > 0)) return; pt += due; dt += Math.min(due, paidOf(S, c.id, k)); });
    const tinh = k <= done || (d.trangThai === 'chay' && !isDau(d) && !(d.loai === 'gop' && d.cachHot === 'dau') && hanDong(d, k) <= now), ct = tinh ? pt - dt : 0, hn = ky ? receiveOf(S, d, k, ky.chanId).net : 0, tham = ky ? ky.tham : thamMD(d, k);
    if (tinh) { T.pt += pt; T.dt += dt; T.ct += ct; } T.hn += hn;
    const st = ky ? (ct > 0 ? ['Còn thiếu', 'r'] : ['✔ Đủ', 'g']) : ymd(ng) === hom ? ['Hôm nay', 'o'] : qua ? ['Chưa chốt', 'r'] : ['Chưa tới', 'gr'];
    rows += `<tr class="${ymd(ng) === hom ? 'hl' : ''}"><td class="l"><b>${k}</b><span class="s">${fdate(ymd(ng)).slice(0, 5)}</span></td><td class="l">${wc ? `<b>${esc(memberName(wc))}</b>` : '<span style="color:#bbb">–</span>'}${tham ? `<span class="s">thăm ${money(tham)}${!ky ? ' (dự kiến)' : ''}</span>` : ''}${ky ? `<span class="s c-blue">nhận ${money(hn)}</span>` : ''}</td><td>${tinh ? money(pt) : `<span style="color:#aaa">${money(pt)}</span>`}${tinh ? `<span class="s c-green">thu ${money(dt)}</span>` : ''}</td><td>${tinh && ct > 0 ? `<b class="c-red">${money(ct)}</b>` : `<span class="tag ${st[1]}">${st[0]}</span>`}</td></tr>`; }
  return `<div class="nh-note" style="margin-bottom:6px">Đã khui <b>${done}/${d.soKy}</b> kỳ · Còn thiếu <b class="c-red">${money(T.ct)}</b></div><div class="bg-w"><table class="bg bg-ky"><tr><th class="l">Kỳ</th><th class="l">Người hốt</th><th>Phải thu</th><th>Còn thiếu</th></tr>${rows}
  <tr class="tong"><td class="l" colspan="2">TỔNG tới nay<span class="s c-blue">hốt nhận ${money(T.hn)}</span></td><td>${money(T.pt)}<span class="s c-green">thu ${money(T.dt)}</span></td><td class="c-red">${money(T.ct)}</td></tr></table></div>`;
}
function kyCards(d, chans, done) {
  const n = kyShow[d.id] || Math.min(d.soKy, Math.max(done + 3, 4));
  let h = `<div class="f-sec" style="margin-top:0">📅 Quản lý các kỳ (${done}/${d.soKy} đã khui)</div>`;
  for (let k = 1; k <= Math.min(n, d.soKy); k++) {
    const ky = kyOf(S, d.id, k); const c = ky && S.chans.find(x => x.id === ky.chanId);
    const rows = chans.map(x => ({ due: dueOf(S, d, x, k), paid: paidOf(S, x.id, k) })).filter(r => r.due);
    const nDong = rows.filter(r => r.paid >= r.due).length, tong = rows.reduce((a, r) => a + r.due, 0), daThu = rows.reduce((a, r) => a + Math.min(r.paid, r.due), 0);
    const cg = ky && choGiao(d, k); const st = ky ? (cg ? ['Chờ giao tiền', 'o'] : nDong >= rows.length ? ['Đã kết thúc', 'gr'] : ['Đang diễn ra', 'g']) : k === done + 1 ? ['Kỳ tới', 'o'] : ['Sắp tới', 'p'];
    const bill = billOfKy(d.id, k);
    if (ky && !cg) { const dan = ky.dan, xong = nDong >= rows.length; h += `<div class="kyc kyc-gon${xong ? '' : ' kg-dang'}">
      <div class="kg-r1"><b class="kg-k">Kỳ ${k}</b><span class="kg-d">${fdate(kyDate(d, k)).slice(0, 5)}</span><span class="kg-n">👑 <b>${esc(memberName(c))}</b> <small>c${c.stt}</small></span><b class="kg-t">${money(receiveOf(S, d, k, ky.chanId).net)}</b></div>
      ${xong ? '' : `<div class="kyc-bar kg-bar"><span style="width:${rows.length ? Math.round(nDong / rows.length * 100) : 100}%"></span></div>`}<div class="kg-r2"><span class="kg-s">${xong ? '✅' : '⏳'} ${nDong}/${rows.length} đã thu${xong ? '' : ' · ' + money(daThu)}${ky.tham ? ` · thăm ${money(ky.tham)}` : ''}${ky.nhuong ? ' · 🔁 nhường' : ''}</span><span class="kg-b">${coTheSua(d.id, k) ? `<button title="Đổi người hốt" onclick="suaNguoiHot('${d.id}',${k})"><span class="ib-t">🔁 Đổi</span></button>` : ''}${d.loai !== 'hotky1' && k < d.soKy ? `<button title="Dằn" class="${dan ? 'on' : ''}" onclick="danSua('${d.id}',${k})">🔒 <span class="ib-t">${dan ? money(dan.tien) : 'Dằn'}</span></button>` : ''}${bill ? `<button title="Phiếu" onclick="go('#/phieu/${bill.id}')"><span class="ib-t">🧾 Phiếu</span></button>` : ''}<button title="Xóa kỳ ${k}" onclick="xoaKy('${d.id}',${k})"><span class="ib-t">🗑️ Xóa</span></button><button title="Thu tiền kỳ ${k}" class="kg-go" onclick="collectKy['${d.id}']=${k};go('#/collect/${d.id}')"><span class="ib-t">Thu ›</span></button></span></div></div>`; continue; }
    h += `<div class="kyc ${ky ? 'done' : k === done + 1 ? 'next' : ''}">
      <div class="row between"><b class="kyc-t">Kỳ ${k} <span class="tag ${st[1]}">${st[0]}</span></b><span class="row" style="gap:6px">${ky ? `<button class="icon-btn" title="Xóa kỳ ${k}" onclick="xoaKy('${d.id}',${k})"><span class="ib-t">🗑️ Xóa</span></button>` : ''}<button class="icon-btn ib-p" title="Thu tiền kỳ ${k}" onclick="collectKy['${d.id}']=${k};go('#/collect/${d.id}')"><span class="ib-t">Thu ›</span></button></span></div>
      <div class="kyc-d">📅 ${ky ? 'Khui' : 'Lịch'} ${fdate(kyDate(d, k))}${d.loai === 'gop' ? ` · 💰 Giao ${fdate(ngayGiao(d, k))}` : ''}${d.loai === 'gop' && lanOf(d, k) > 1 ? `<br>🗓 Góp <b>${lanOf(d, k)} ${ckThang(d.chuKy) && !d.lanGop ? 'ngày' : 'lần'}</b> · ${money(Math.floor(d.gop / lanOf(d, k)))}/${ckThang(d.chuKy) && !d.lanGop ? 'ngày' : 'lần'}` : ''}</div>
      ${ky ? `<div class="row between kyc-m"><div>👑 <small>Người hốt hụi</small><br><b>${esc(memberName(c))}</b> <small>(chân ${c.stt})</small>${ky.tham ? `<br><small class="c-red">Thăm: ${money(ky.tham)}/chân</small>` : ''}${ky.nhuong ? '<br><small>🔁 nhận nhường</small>' : ''}</div><div style="text-align:right"><small>Thực nhận</small><br>${cg ? `<b class="kyc-wait">⏳ Hiện ngày ${fdate(ngayGiao(d, k))}</b>` : `<b class="c-green">${money(receiveOf(S, d, k, ky.chanId).net)}</b>`}</div></div>
        <div class="kyc-bar"><span style="width:${rows.length ? Math.round(nDong / rows.length * 100) : 100}%"></span></div>
        <div class="row between" style="gap:6px;flex-wrap:wrap"><span class="tag ${nDong >= rows.length ? 'g' : 'o'}">${nDong}/${rows.length} đã thu · ${money(daThu)}</span><span class="row" style="gap:6px">${coTheSua(d.id, k) ? `<button class="btn btn-white btn-sm" onclick="suaNguoiHot('${d.id}',${k})">🔁 Đổi</button>` : ''}${d.loai !== 'hotky1' && k < d.soKy ? `<button class="btn btn-white btn-sm" onclick="danSua('${d.id}',${k})">🔒 Dằn${(kyOf(S, d.id, k) || {}).dan ? ' ' + money(kyOf(S, d.id, k).dan.tien) : ''}</button>` : ''}${bill ? `<button class="btn btn-white btn-sm" onclick="go('#/phieu/${bill.id}')">🧾 Phiếu</button>` : ''}</span></div>`
      : (hotMode(d) === 'xepky' ? (() => { const st = (d.xepKy || [])[k - 1], cx = st && chans.find(x => x.stt === st), ok = cx && !wonKy(S, cx); return `<div class="row between kyc-m" style="cursor:pointer" onclick="xepNguoi('${d.id}',${k})"><div>👑 <small>Người hốt (xếp kỳ)</small><br>${ok ? `<b>${esc(memberName(cx))}</b> <small>(chân ${cx.stt})</small>` : '<b class="c-red">Chưa xếp người</b>'}</div><span style="font-size:22px;color:#1a1a1a">›</span></div>`; })() : '')
        + `<div class="row between kyc-m"><div><small>Dự kiến thu</small><br><b class="kyc-amt">${money(tong)}</b><br><small class="kyc-wait">ĐỢI KHUI HỤI</small></div>${k === done + 1 ? `<button class="btn btn-pink btn-sm" onclick="go('#/hot/${d.id}')">👑 ${d.loai === 'hotky1' ? 'Giao hụi' : 'Hốt hụi'}</button>` : '<span class="tag gr">Chưa tới kỳ</span>'}</div>`}
    </div>`;
  }
  if (n < d.soKy) h += `<button class="btn btn-white btn-sm mt" style="width:100%" onclick="kyShow['${d.id}']=${d.soKy};render()">Xem tất cả ${d.soKy} kỳ ▾</button>`;
  return h;
}
// HK1: các kỳ góp hằng ngày
function hk1Cards(d, chans) {
  const cur = curKy(d), n = kyShow[d.id] || Math.min(d.soKy, Math.max(cur + 2, 4)); const recv = d.nguoiNhan && S.chans.find(c => c.id === d.nguoiNhan);
  let h = `<div class="f-sec" style="margin-top:0">📅 Các kỳ góp (${d.soKy} kỳ · đóng trước ${d.gioChot || '20:00'})</div>
    <div class="kyc ${d.giaoHui === 'da' ? 'done' : 'next'}"><div class="row between"><b class="kyc-t">Giao hụi <span class="tag ${d.giaoHui === 'da' ? 'g' : 'o'}">${d.giaoHui === 'da' ? 'Đã giao' : 'Chưa giao'}</span></b></div>
      <div class="row between kyc-m"><div>${recv ? `👑 <small>Người nhận</small><br><b>${esc(memberName(recv))}</b>` : '<small>Chưa chọn người nhận</small>'}</div><div style="text-align:right"><small>Thực nhận</small><br><b class="c-green">${money(d.thucNhan ?? 0)}</b></div></div>
      ${d.giaoHui === 'da' ? '' : `<button class="btn btn-pink btn-sm" onclick="go('#/hot/${d.id}')">👑 Giao hụi</button>`}</div>`;
  for (let k = 1; k <= Math.min(n, d.soKy); k++) {
    const nDong = chans.filter(c => paidOf(S, c.id, k) >= d.gop).length, tre = chans.filter(c => (lateOf(S, d, c, k) || {}).tre).length;
    const qua = hanDong(d, k) < new Date(); const st = nDong >= chans.length && chans.length ? ['Đã thu đủ', 'gr'] : k === cur ? ['Đang góp', 'o'] : qua ? ['Còn thiếu', 'r'] : ['Sắp tới', 'p'];
    h += `<div class="kyc ${k === cur ? 'next' : nDong >= chans.length ? 'done' : ''}"><div class="row between"><b class="kyc-t">Kỳ ${k} <span class="tag ${st[1]}">${st[0]}</span></b><span class="row" style="gap:6px"><button class="icon-btn ib-p" title="Thu tiền kỳ ${k}" onclick="collectKy['${d.id}']=${k};go('#/collect/${d.id}')"><span class="ib-t">Thu ›</span></button></span></div>
      <div class="kyc-d">📅 ${fdate(kyDate(d, k))} · hạn ${d.gioChot || '20:00'}</div>
      <div class="kyc-bar"><span style="width:${chans.length ? Math.round(nDong / chans.length * 100) : 0}%"></span></div>
      <div class="row between" style="gap:6px;flex-wrap:wrap"><span class="tag ${nDong >= chans.length ? 'g' : 'o'}">${nDong}/${chans.length} đã đóng · ${money(nDong * d.gop)}</span>${tre ? `<span class="tag r">⏰ ${tre} trễ · phạt bill</span>` : ''}</div></div>`;
  }
  if (n < d.soKy) h += `<button class="btn btn-white btn-sm mt" style="width:100%" onclick="kyShow['${d.id}']=${d.soKy};render()">Xem tất cả ${d.soKy} kỳ ▾</button>`;
  return h;
}
const hvOpen = new Set();
window.hvToggle = (did, mid) => { const k = did + mid; hvOpen.has(k) ? hvOpen.delete(k) : hvOpen.add(k); render(true); };
function dayTabContent(d, chans, done) {
  if (dayTab === 'cfg') return cfgView(d, chans);
  if (dayTab === 'hv') { const grp = []; chans.forEach(c => { let g = grp.find(x => x.mid === c.memberId); if (!g) { g = { mid: c.memberId, cs: [] }; grp.push(g); } g.cs.push(c); });
    return `<div class="f-note" style="margin:0 0 6px">👆 Bấm vào tên để xem / sửa từng chân · 🗑 bớt chân (chỉ chân chưa đóng, chưa hốt)</div><table class="t compact"><tr><th>Hụi viên</th><th>Đã đóng</th><th>Còn nợ</th><th></th></tr>
    ${grp.map(g => { const m = member(g.mid), sts = g.cs.map(c => ({ c, st: chanStats(S, d, c) })), song = sts.filter(x => x.st.song).length, chet = sts.length - song, paid = sts.reduce((a, x) => a + x.st.paid, 0), debt = sts.reduce((a, x) => a + x.st.debt, 0), op = hvOpen.has(d.id + g.mid);
      return `<tr style="cursor:pointer" onclick="hvToggle('${d.id}','${g.mid}')"><td class="l"><b>${op ? '▾' : '▸'} ${esc(m.name)}</b><br><small style="color:#555">Tổng ${sts.length} chân</small> ${chet ? `<span class="tag r">${chet} chết</span>` : ''}${song ? `<span class="tag p">${song} sống</span>` : ''}</td><td>${money(paid)}</td><td class="${debt > 0 ? 'c-red' : ''}">${money(debt)}</td>
      <td style="white-space:nowrap"><button class="icon-btn ib-b" title="Phiếu đóng hụi" onclick="event.stopPropagation();go('#/bill/${m.id}')"><span class="ib-t">🧾 Bill</span></button></td></tr>` + (op ? sts.map(({ c, st }) => `<tr style="background:#faf5ff"><td class="l" style="padding-left:22px">Chân ${c.stt}${c.danCai && c.danCai.mode && st.song ? ' <span class="tag o">🔒 ' + danCaiTxt(c.danCai) + '</span>' : ''} · ${st.song ? '<span class="tag p">Sống</span>' : `<span class="tag r">Chết · kỳ ${st.won}</span>`}</td><td>${money(st.paid)}</td><td class="${st.debt > 0 ? 'c-red' : ''}">${money(st.debt)}</td><td style="white-space:nowrap"><button class="icon-btn ib-b" title="Lịch sử đóng tiền" onclick="memberHist('${m.id}')"><span class="ib-t">📜 Lịch sử</span></button>${st.song && d.loai !== 'hotky1' ? `<button class="icon-btn ib-b" title="Cài dằn cho chân này" onclick="danCaiChan('${c.id}')"><span class="ib-t">🔒 Dằn</span></button>` : wonKy(S, c) && d.loai !== 'hotky1' ? `<button class="icon-btn ib-b" title="Dằn tiền" onclick="danSua('${d.id}',${wonKy(S, c)})"><span class="ib-t">🔒 Dằn</span></button>` : ''}${wonKy(S, c) || paidOf(S, c.id) ? '' : `<button class="icon-btn ib-r" title="Xóa chân" onclick="removeChan('${c.id}')"><span class="ib-t">🗑 Xóa</span></button>`}</td></tr>`).join('') : ''); }).join('') || `<tr><td colspan="4" class="empty">Chưa có hụi viên – bấm "Thêm HV"</td></tr>`}</table>`; }
  if (dayTab === 'ky' && d.loai === 'hotky1') return hk1Cards(d, chans);
  if (dayTab === 'ky') return kySeg() + (kyBang ? kyBangView(d, chans, done) : kyCards(d, chans, done));
  if (dayTab === 'qd') return `${esc(d.quyDinh).split('\n').map(l => `<div class="list-item">⭐ ${l}</div>`).join('')}`;
  const bs = (S.bills || []).filter(b => b.dayId === d.id).sort((a, b) => b.k - a.k);
  return `<div class="f-sec row between" style="margin-top:0"><span>🧾 Phiếu giao hụi (${bs.length})</span><button class="btn btn-green btn-sm" onclick="giaoHuiDay('${d.id}')">🤝 Giao hụi</button></div>${bs.map(b => `<div class="list-item" style="cursor:pointer" onclick="go('#/phieu/${b.id}')"><span style="flex:1"><b>Kỳ ${b.k} · ${esc(b.hv)}</b><br><small>${b.so} · ${fdate(b.ngayHot)} · giao ${money(b.giao)}</small></span>${b.huy ? '<span class="tag r">Đã hủy · nhường</span>' : b.xnGiao && b.xnNhan ? '<span class="tag g">✔ Hoàn tất</span>' : '<span class="tag o">Chờ xác nhận</span>'}</div>`).join('') || '<div class="empty">Chưa có – phiếu tự tạo khi chốt người hốt</div>'}
    <div class="f-sec">💵 Lịch sử thu tiền</div>${S.pays.filter(p => p.dayId === d.id).slice(-8).reverse().map(p => `<div class="list-item" style="font-size:14px"><span style="flex:1">${fdate(p.t)} · kỳ ${p.k} · ${esc(memberName(S.chans.find(c => c.id === p.chanId)))}</span><b>${money(p.amount)}</b></div>`).join('') || '<div class="empty">Chưa có</div>'}
    <button class="btn btn-white btn-sm mt" onclick="showPayHistory('${d.id}')">Xem tất cả</button>
    <div class="f-sec">📝 Nhật ký chỉnh sửa</div>` + S.logs.filter(l => !l.detail || l.detail.includes(d.ten)).slice(0, 30).map(l => `<div class="list-item" style="display:block;font-size:14px"><b>${esc(l.action)}</b> <small style="color:#555">${fdate(l.t)} ${ftime(l.t)} · ${esc(l.who)}</small><br>${esc(l.detail)}</div>`).join('') || '<div class="empty">Chưa có</div>';
}
window.memberHist = mid => { const m = member(mid);
  const rows = S.days.map(d => ({ d, r: memberInDay(S, d, mid) })).filter(x => x.r.chans.length);
  modal(`${cardH('👤', esc(m.name))}<div style="font-weight:700;margin:-6px 0 8px">📞 ${esc(m.phone)} · tham gia ${rows.length} dây</div>
    ${rows.map(({ d, r }) => `<div class="list-item" style="display:block"><b>${esc(d.ten)}</b> · ${r.chans.length} chân (<span class="c-green">${r.song} sống</span> / <span class="c-red">${r.chet} chết</span>)<br>
      <small>Đã góp <b class="c-green">${money(r.paid)}</b> · Còn thiếu <b class="${r.debt > 0 ? 'c-red' : ''}">${money(Math.max(0, r.debt))}</b></small>
      ${r.chans.filter(c => wonKy(S, c)).map(c => { const w = wonKy(S, c); return `<br><small>👑 Hốt kỳ ${w} (chân ${c.stt}) · ${fdate(kyDate(d, w))} · ${choGiao(d, w) ? 'giao ngày ' + fdate(ngayGiao(d, w)) : 'nhận ' + money(receiveOf(S, d, w, c.id).net)}</small>`; }).join('')}</div>`).join('')}
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button><button class="btn btn-green" onclick="closeModal();thuHV('${mid}')">💵 Thu hết hôm nay</button><button class="btn btn-pink" onclick="closeModal();go('#/bill/${mid}')">🧾 Phiếu đóng hụi</button></div>`); };
window.showSchedule = id => { const d = day(id); const iso = x => `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; let r = '';
  for (let k = 1; k <= d.soKy; k++) { const x = kyDate(d, k); const sua = d.lich && d.lich[k]; r += `<div class="frow"><label>Kỳ ${k}${sua ? ' <span class="tag o" style="font-size:11px">đã sửa</span>' : ''}</label><div><input class="inp lich-k" data-k="${k}" type="date" value="${iso(x)}"></div></div>`; }
  modal(`${cardH('📅', 'Lịch khui ' + esc(d.ten))}<div class="f-note" style="margin:0 0 6px">${chuKyName(d)}. Có thể sửa ngày bất kỳ kỳ nào rồi bấm Lưu.</div><div style="max-height:55vh;overflow:auto">${r}</div>
  <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button><button class="btn btn-white" onclick="resetLich('${id}')">↺ Tính lại</button><button class="btn btn-pink" onclick="saveLich('${id}')">✔ Lưu</button></div>`); };
window.saveLich = id => { const d = day(id); const iso = x => `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; const old = d.lich || {}; d.lich = {};
  const base = Object.assign({}, d, { lich: null }); let n = 0;
  $$('.lich-k').forEach(e => { const k = +e.dataset.k; if (e.value && e.value !== iso(kyDate(base, k))) { d.lich[k] = e.value; if (old[k] !== e.value) n++; } });
  log('Sửa lịch khui', `${d.ten} – ${Object.keys(d.lich).length} kỳ đổi ngày`); save(); closeModal(); toast(n ? `✔ Đã lưu lịch khui (${n} kỳ đổi)` : '✔ Đã lưu'); render(); };
window.resetLich = id => { const d = day(id); d.lich = {}; log('Tính lại lịch khui', d.ten); save(); closeModal(); showSchedule(id); };
window.addMemberToDay = (id) => {
  const d = day(id);
  modal(`${cardH('👥', 'Thêm hụi viên vào ' + esc(d.ten))}
    <div class="field"><label>Chọn hụi viên</label><select class="inp" id="am_m"><option value="">— Hụi viên mới —</option>${S.members.filter(m => !m.trong).map(m => `<option value="${m.id}">${esc(m.name)} – ${esc(m.phone)}</option>`).join('')}</select></div>
    <div class="field"><label>Tên (nếu mới)</label><input class="inp" id="am_n" placeholder="VD: Ngọc"></div>
    <div class="field"><label>SĐT (nếu mới)</label><input class="inp" id="am_p" placeholder="09xx..."></div>
    <div class="field"><label>Số chân</label><div class="stepper"><button onclick="$('#am_c').value=Math.max(1,+$('#am_c').value-1)">−</button><input class="inp" id="am_c" value="1"><button onclick="$('#am_c').value=+$('#am_c').value+1">＋</button></div></div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" onclick="doAddMember('${id}')">✔ Thêm</button></div>`);
};
window.doAddMember = (id) => {
  const d = day(id); let mid = $('#am_m').value; const n = parseInt($('#am_c').value) || 1;
  if (!mid) { const name = $('#am_n').value.trim(); if (!name) return toast('⚠️ Nhập tên hụi viên'); const m = { id: uid('m'), name, phone: $('#am_p').value.trim(), joined: new Date().toISOString() }; S.members.push(m); mid = m.id; }
  const cs = daysChans(S, id); if (d.loai === 'hotky1' && (cs.length || n > 1)) return toast('⚠️ Hụi hốt kỳ 1 chỉ dành cho 1 người, 1 chân'); if (cs.length + n > d.soChan) return toast(`⚠️ Dây chỉ còn ${d.soChan - cs.length} chân trống`);
  let stt = cs.reduce((a, c) => Math.max(a, c.stt), 0);
  for (let i = 0; i < n; i++) S.chans.push({ id: uid('c'), dayId: id, memberId: mid, stt: ++stt });
  log('Thêm hụi viên', `${member(mid).name} – ${n} chân – ${d.ten}`); save(); closeModal(); toast('🎉 Đã thêm hụi viên'); render();
};
window.removeChan = (cid) => {
  const c = S.chans.find(x => x.id === cid); if (wonKy(S, c) || paidOf(S, cid)) return toast('⚠️ Chân đã có giao dịch – không xóa được (chỉ được ngừng tham gia)');
  if (!window.__ok) { askConfirm('Xóa chân này khỏi dây?', () => { window.__ok = 1; removeChan(cid); window.__ok = 0; }); return; } S.chans = S.chans.filter(x => x.id !== cid); log('Xóa chân hụi', `${memberName(c)} – ${day(c.dayId).ten}`); save(); render();
};

/* ---- Thu tiền kỳ ---- */
let collectSel = null, collectKy = {}, collectLan = 0;
// thu 1 lần góp: chia đều số tiền phải đóng của kỳ, lần cuối lấy phần còn lại
const ckThang = c => /^thang$|^ngaythang$/.test(c || '');
// Số lần góp của kỳ k: dây góp theo tháng → bằng số ngày của kỳ đó (28–31), dây khác → số lần cài đặt
const lanOf = (d, k) => d.loai === 'gop' && ckThang(d.chuKy) && !d.lanGop ? Math.max(1, Math.round((kyDate(d, (k || 1) + 1) - kyDate(d, k || 1)) / 864e5)) : (d.lanGop || 1);
const lanAmt = (d, due, paid, k) => { const lan = lanOf(d, k), per = Math.floor(due / lan), rem = due - paid; return rem - per < per ? rem : per; };
const lanDone = (d, due, paid, k) => { const lan = lanOf(d, k); return paid >= due ? lan : Math.min(lan - 1, Math.floor(paid / Math.max(1, Math.floor(due / lan)))); };
R.collect = (id) => {
  const d = day(id); const chans = daysChans(S, id); const done = doneKy(S, d);
  const k = collectKy[id] || (d.loai === 'hotky1' ? curKy(d) : Math.max(1, done));
  const rows = chans.map(c => ({ c, due: dueOf(S, d, c, k), paid: paidOf(S, c.id, k) }));
  if (!collectSel || collectSel.id !== id + k) collectSel = { id: id + k, set: new Set(rows.filter(r => r.due && r.paid < r.due).map(r => r.c.id)) };
  const tot = rows.reduce((a, r) => a + r.due, 0), paid = rows.reduce((a, r) => a + Math.min(r.paid, r.due), 0);
  const nPaid = rows.filter(r => !r.due || r.paid >= r.due).length;
  const ky = kyOf(S, id, k);
  const selAmt = rows.filter(r => collectSel.set.has(r.c.id)).reduce((a, r) => a + (collectLan && lanOf(d, k) > 1 ? lanAmt(d, r.due, r.paid, k) : r.due - r.paid), 0);
  return `${header('App Chủ Hụi', '📋 Thu Tiền Kỳ', 'Thu tiền góp kỳ và xác nhận từng hụi viên')}
  <div class="wrap"><div class="grid" style="grid-template-columns:1fr 1.1fr">
    <div class="card">${cardH('👑', 'Thông tin dây hụi')}
      <div class="field"><label>Dây hụi:</label>${daySelect(id, '#/collect/')}</div>
      <div class="grid g2" style="gap:4px;font-weight:700"><div>Loại dây: ${loaiTag(d)}</div><div>${gopLabel(d)}: <b>${money(d.gop)}</b></div><div>Số chân: <b>${d.soChan}</b></div><div>Thảo: <b>${thaoDVTxt(d)}</b></div>
      <div>Kỳ: <select class="inp" style="padding:2px 6px" onchange="collectKy['${id}']=+this.value;render()">${Array.from({ length: d.loai === 'hotky1' ? d.soKy : Math.min(d.soKy, done + 1) }, (_, i) => `<option ${i + 1 === k ? 'selected' : ''}>${i + 1}</option>`).join('')}</select> / ${d.soKy}</div><div>Ngày đóng: <b>${fdate(kyDate(d, k))}</b>${coPhat(d) ? ` trước ${d.gioChot || '20:00'}` : ''}</div></div>${lanOf(d, k) > 1 ? `<div class="pill-note mt" style="font-size:14px">👛 Kỳ này góp <b>${lanOf(d, k)} lần</b>, mỗi lần khoảng <b>${money(Math.floor((rows.find(r => r.due && r.due !== d.gop) || rows.find(r => r.due) || { due: d.gop }).due / lanOf(d, k)))}</b>${thaoK1(d, k) ? (() => { const lan = lanOf(d, k), th = ky ? ky.tham : thamMD(d), gS = d.gop - th, t = thaoK1(d, k), pT = Math.floor(t / lan), pG = Math.floor((gS + t) / lan) - pT; return `<br>Chân sống: góp (${money(d.gop)}${th ? ` − thăm ${money(th)}` : ''}) ÷ ${lan} = <b>${money(pG)}</b> + thảo ${money(t)} ÷ ${lan} = <b>${money(pT)}</b> → <b>${money(pG + pT)}/lần</b> (cả kỳ ${money(gS + t)}) – đã cộng vào Phải đóng`; })() : ''}<br>Thu: <label class="chk"><input type="radio" name="clan" ${collectLan ? '' : 'checked'} onchange="collectLan=0;render()">Cả kỳ</label><label class="chk"><input type="radio" name="clan" ${collectLan ? 'checked' : ''} onchange="collectLan=1;render()">1 lần góp</label></div>` : ''}${coPhat(d) ? `<div class="pill-note mt" style="font-size:14px">⏰ Đóng sau ${d.gioChot || '20:00'} là trễ, phạt <b>${money(phatDay(d))}</b>/ngày trên tổng bill hụi viên${luat().passSau ? `, trễ ${luat().passSau} lần bị pass hụi` : ''}. Trễ kỳ này: <b>${rows.filter(r => (lateOf(S, d, r.c, k) || {}).tre).length}</b> chân.</div>` : ''}
      ${thaoK1(d, k) && !thamMD(d) && hotMode(d) !== 'dau' && lanOf(d, k) < 2 ? `<div class="pill-note mt" style="font-size:14px">🎁 Thảo kỳ 1: chân sống đóng <b>${money(d.gop)}</b> + thảo <b>${money(thaoK1(d, k))}</b> = <b>${money(d.gop + thaoK1(d, k))}</b>; người hốt kỳ 1 trừ thảo chân mình</div>` : ''}
      ${hotMode(d) !== 'dau' && thamMD(d) ? `<div class="pill-note mt" style="font-size:14px">Thăm <b>${money(thamMD(d))}</b>/kỳ → chân sống đóng <b>${money(d.gop - thamMD(d))}</b>${thaoK1(d, k) ? ` + thảo kỳ 1 <b>${money(thaoK1(d, k))}</b> = <b>${money(d.gop - thamMD(d) + thaoK1(d, k))}</b>` : ''}, chân chết đóng <b>${money(d.gop)}</b></div>` : ''}
      ${hotMode(d) === 'dau' ? `<div class="pill-note mt" style="font-size:14px">${ky ? `Kỳ ${k} thăm <b>${money(ky.tham)}</b>/chân → chân sống đóng <b>${money(d.gop - ky.tham)}</b>${thaoK1(d, k) ? ` + thảo kỳ 1 <b>${money(thaoK1(d, k))}</b> = <b>${money(d.gop - ky.tham + thaoK1(d, k))}</b>` : ''}, chân chết đóng <b>${money(d.gop)}</b>` : `⚠️ Kỳ ${k} chưa khui – đang tạm tính chưa trừ thăm`}</div>` : ''}
    </div>
    <div class="card">${cardH('📊', 'Tình hình thu tiền kỳ ' + k)}
      <div class="grid g5" style="gap:8px">${mini('👥', 'bg-green', 'Tổng', chans.length + ' chân', 'c-red')}${mini('✔', 'bg-green', 'Đã đóng', nPaid, 'c-green')}${mini('✖', 'bg-red', 'Chưa đóng', chans.length - nPaid, 'c-red')}${mini('🪙', 'bg-orange', 'Đã thu', money(paid), 'c-red')}${mini('💲', 'bg-blue', 'Còn thu', money(tot - paid), 'c-red')}</div>
    </div>
  </div>
  <div class="grid mt" style="grid-template-columns:minmax(0,2fr) minmax(290px,1fr)">
    ${coPhat(d) && new Date() > hanDong(d, k) && rows.some(r => { const l = lateOf(S, d, r.c, k); return l && l.tre; }) ? `<div class="card" style="background:#fff1f1;border-color:#f5a3a3"><div class="row between" style="gap:8px;flex-wrap:wrap"><b class="c-red">⏰ Đã qua giờ chốt ${d.gioChot || '20:00'} ngày ${fdate(hanDong(d, k))} – ${rows.filter(r => { const l = lateOf(S, d, r.c, k); return l && l.tre; }).length} chân trễ. Tiền phạt đã cộng vào phiếu đóng hụi.</b><button class="btn btn-pink btn-sm" onclick="dsPhat('${id}',${k})">📣 Gửi báo phạt Zalo</button></div></div>` : ''}
    ${colList(d, k, rows, chans)}
    <div>
      <div class="card">${cardH('👛', 'Thao tác thu tiền')}
        <div class="field"><label>Ngày đóng kỳ:</label><input class="inp" type="date" id="col_date" value="${new Date().toISOString().slice(0, 10)}"></div>${coPhat(d) ? `<div class="field"><label>Giờ đóng:</label><input class="inp" type="time" id="col_time" value="${pad(new Date().getHours())}:${pad(new Date().getMinutes())}"></div>` : ''}
        <div class="field"><label>Hình thức thu:</label><div><label class="chk"><input type="radio" name="pm" value="tm" checked>Tiền mặt</label><label class="chk"><input type="radio" name="pm" value="ck">Chuyển khoản</label></div></div>
        <div class="field"><label>Mã GD / Ghi chú:</label><input class="inp" id="col_note" placeholder="Nhập ghi chú..."></div>
        <button class="btn btn-green btn-lg" style="width:100%;font-size:24px" onclick="confirmCollect('${id}',${k})">✔ Xác nhận đã thu<br>(${collectSel.set.size} chân)</button>
        <button class="btn btn-white mt" style="width:100%" onclick="partialPay('${id}',${k})">✏️ Ghi nhận đóng thiếu / đóng dư</button>
        <button class="btn btn-pink mt" style="width:100%" onclick="moQR('${id}',${selAmt},'Tên + kỳ ${k} + ${esc(d.ten)}')">📱 Mã QR thu tiền</button>
      </div>
      <div class="card mt">${cardH('⚙️', 'Chức năng khác')}
        <div class="grid g2"><button class="btn btn-white btn-sm" onclick="nhacDay('${id}')">🔔 Nhắc đóng tiền</button><button class="btn btn-white btn-sm" onclick="showPayHistory('${id}')">📜 Lịch sử thu tiền</button><button class="btn btn-white btn-sm" onclick="dongTruoc('${id}')">⏩ Đóng trước</button><button class="btn btn-white btn-sm" onclick="thuToi('${id}')">✅ Đã thu đủ tới…</button><button class="btn btn-white btn-sm" onclick="go('#/debt/${id}')">📒 Công nợ</button><button class="btn btn-white btn-sm" onclick="exportCSV('${id}')">📗 Xuất Excel</button></div>
      </div>
    </div>
  </div>
  <div class="bottom-bar footer-actions"><button class="btn btn-white btn-lg" onclick="go('#/day/${id}')">↩ Quay về</button>${d.loai === 'hotky1' ? '' : `<button class="btn btn-pink btn-lg" onclick="go('#/hot/${id}')">👑 Sang hốt hụi kỳ ${Math.min(done + 1, d.soKy)}</button>`}</div>
  </div>`;
};
window.collectToggle = (cid, on) => { on ? collectSel.set.add(cid) : collectSel.set.delete(cid); render(true); };
window.collectToggleN = (ids, on) => { ids.split(',').filter(Boolean).forEach(id => on ? collectSel.set.add(id) : collectSel.set.delete(id)); render(true); };
window.collectAll = (on) => { const id = location.hash.split('/')[2]; const d = day(id); const k = collectKy[id] || Math.max(1, doneKy(S, d)); collectSel.set = new Set(on ? daysChans(S, id).filter(c => { const du = dueOf(S, d, c, k); return du && paidOf(S, c.id, k) < du; }).map(c => c.id) : []); render(true); };
window.confirmCollect = (id, k) => {
  const d = day(id); if (!collectSel.set.size) return toast('⚠️ Chưa chọn hụi viên nào');
  const method = $('input[name=pm]:checked').value, note = $('#col_note').value, t = new Date($('#col_date').value + 'T' + ($('#col_time')?.value || '12:00')).toISOString();
  let total = 0;
  collectSel.set.forEach(cid => { const c = S.chans.find(x => x.id === cid); let amt = dueOf(S, d, c, k) - paidOf(S, cid, k); if (collectLan && lanOf(d, k) > 1) amt = lanAmt(d, dueOf(S, d, c, k), paidOf(S, cid, k), k); if (amt > 0) { S.pays.push({ id: uid('p'), dayId: id, chanId: cid, k, amount: amt, method, note, t }); total += amt; } });
  log('Thu tiền kỳ', `${d.ten} – kỳ ${k} – ${collectSel.set.size} chân – ${money(total)}`); collectSel = null; save(); toast(`✔ Đã ghi nhận ${money(total)}`); render();
};
// Thu tiền 1 hụi viên: mọi dây phải đóng hôm nay, bấm 1 lần ghi đã đóng hết
function thuHVDs(mid) { const hom = ymd(new Date()); return billData(mid).lines.filter(l => l.dong > 0 && !l.tt).map(l => { const d = l.d, ct = [];
  // như cũ: các kỳ đã chốt còn nợ + thêm kỳ hôm nay (kể cả chưa chốt) – mọi chân, kể cả chân cùng dây với chân hốt
  let kN = 0; for (let x = 1; x <= d.soKy && ymd(kyDate(d, x)) <= hom; x++) kN = x;
  const dkT = x => d.loai === 'hotky1' ? 0 : (isDau(d) || (d.loai === 'gop' && d.cachHot === 'dau')) ? (d.giaSan || 0) : 0;
  l.r.chans.forEach(c => { for (let k = 1; k <= Math.max(l.k, kN, 1); k++) { if (ymd(kyDate(d, k)) > hom && !(l.k === 0 && k === 1)) continue; const a = dueOf(S, d, c, k) - (k > l.k && !wonKy(S, c) && !kyOf(S, d.id, k) ? dkT(k) : 0) - paidOf(S, c.id, k); if (a > 0) ct.push({ c, k, a }); } });
  return { l, ct, tien: ct.reduce((x, y) => x + y.a, 0) }; }).filter(x => x.tien > 0); }
window.thuHV = (mid) => { const m = member(mid); if (!m) return; const ds = thuHVDs(mid), hot = billData(mid).lines.reduce((a, l) => a + l.hot, 0);
  if (!ds.length) return toast(`✔ ${m.name} không còn dây nào phải đóng hôm nay`);
  const mm = modal(`${cardH('💵', 'Thu tiền – ' + esc(m.name))}<div class="f-note" style="margin:0 0 6px">Các dây <b>${esc(m.name)}</b> phải đóng hôm nay. Tích chọn dây <b>đã đóng</b>, bỏ chọn dây chưa đóng rồi bấm <b>Xác nhận đã đóng</b>.</div><div class="chips" style="margin:0 0 6px"><button class="btn btn-white btn-sm" style="padding:4px 10px;font-size:13px" onclick="document.querySelectorAll('.thv-ck').forEach(b=>b.checked=true);thuHVTong()">☑ Chọn tất cả</button> <button class="btn btn-white btn-sm" style="padding:4px 10px;font-size:13px" onclick="document.querySelectorAll('.thv-ck').forEach(b=>b.checked=false);thuHVTong()">☐ Bỏ chọn hết</button></div>
    <table class="t thv"><tr><th></th><th>Dây</th><th class="r">Số tiền</th></tr>${ds.map((x, i) => `<tr onclick="const b=this.querySelector('input');if(event.target!==b)b.checked=!b.checked;thuHVTong()"><td><input type="checkbox" class="thv-ck" data-i="${i}" checked onclick="thuHVTong()"></td><td class="l" style="border-left:4px solid ${mauDay(x.l.d)}"><b>${esc(x.l.d.ten)}</b><div class="sub">Kỳ ${[...new Set(x.ct.map(y => y.k))].join(', ')} · ${x.l.r.chans.length} chân</div></td><td class="r c-red b" style="white-space:nowrap">${money(x.tien)}</td></tr>`).join('')}</table>
    <div class="pay-line" style="margin-top:8px"><span>Tổng phải đóng</span><b class="c-red" id="thvT"></b></div>${hot ? `<div class="pay-line"><span>👑 Tiền hốt hôm nay</span><b class="c-green">${money(hot)}</b></div><div class="pay-line" id="thvN"></div><label class="chips" style="display:block;margin:6px 0"><input type="checkbox" id="thvTru" checked> 🤝 Trừ tiền đóng vào tiền hốt và ghi đã giao/đã thu bù</label>` : ''}
    <div class="chips" style="margin:8px 0"><label><input type="radio" name="thvPm" value="tm" checked> 💵 Tiền mặt</label> <label><input type="radio" name="thvPm" value="ck"> 🏦 Chuyển khoản</label></div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="thvOk">✔ Xác nhận đã đóng</button></div>`);
  window.thuHVTong = () => { const t = [...mm.querySelectorAll('.thv-ck')].filter(b => b.checked).reduce((a, b) => a + ds[+b.dataset.i].tien, 0); $('#thvT', mm).textContent = money(t); const n = $('#thvN', mm); if (n) n.innerHTML = hot >= t ? `<span>Chủ hụi giao lại</span><b class="c-green">${money(hot - t)}</b>` : `<span>Hụi viên còn đóng</span><b class="c-red">${money(t - hot)}</b>`; $('#thvOk', mm).disabled = !t; };
  thuHVTong();
  $('#thvOk', mm).onclick = () => { const pm = mm.querySelector('input[name=thvPm]:checked').value, t = new Date().toISOString(); let tong = 0, n = 0;
    const tru = hot && $('#thvTru', mm) && $('#thvTru', mm).checked;
    [...mm.querySelectorAll('.thv-ck')].filter(b => b.checked).forEach(b => { const x = ds[+b.dataset.i]; n++; x.ct.forEach(y => { S.pays.push({ id: uid('p'), dayId: x.l.d.id, chanId: y.c.id, k: y.k, amount: y.a, method: tru ? 'tm' : pm, note: tru ? 'Trừ vào tiền hốt' : 'Thu theo hụi viên', t }); tong += y.a; }); });
    if (tru) billData(mid).lines.filter(l => l.hot > 0 && l.ky).forEach(l => { const bk = billKy(l.d, l.hky || l.ky); bk.xnGiao = t; bk.truHot = 1; bk.truDong = tong; });
    log('Thu tiền hụi viên', `${m.name} – ${n} dây – ${money(tong)}${tru ? ' – trừ vào tiền hốt ' + money(hot) : ''}`); save(); closeModal(); render(); toast(`✔ Đã ghi ${m.name} đóng ${n} dây · ${money(tong)}`); }; };
// Đóng hết các dây hôm nay của 1 hụi viên (không hỏi chọn dây)
function ghiDongHet(mid, pm = 'tm') { const ds = thuHVDs(mid), t = new Date().toISOString(); let tong = 0; ds.forEach(x => x.ct.forEach(y => { S.pays.push({ id: uid('p'), dayId: x.l.d.id, chanId: y.c.id, k: y.k, amount: y.a, method: pm, note: 'Thu theo hụi viên', t }); tong += y.a; })); return { n: ds.length, tong }; }
window.thuHVHet = (mid) => { const m = member(mid), ds = thuHVDs(mid); if (!ds.length) return toast(`✔ ${m.name} không còn dây nào phải đóng hôm nay`);
  askConfirm(`Xác nhận ${m.name} ĐÃ ĐÓNG HẾT ${ds.length} dây hôm nay: ${money(ds.reduce((a, x) => a + x.tien, 0))}? (Muốn chọn từng dây thì bấm "Chọn dây đã đóng")`, () => { const r = ghiDongHet(mid); log('Thu tiền hụi viên', `${m.name} – ${r.n} dây – ${money(r.tong)}`); save(); render(); toast(`✔ Đã ghi ${m.name} đóng ${r.n} dây · ${money(r.tong)}`); }); };
// ☑️ Chọn đóng: danh sách hụi viên phải đóng hôm nay – chọn tất cả hoặc từng người
window.chonDong = () => { const ls = S.members.map(m => { const ds = thuHVDs(m.id); if (!ds.length) return null; return { m, ds, tien: ds.reduce((a, x) => a + x.tien, 0), hot: billData(m.id).lines.reduce((a, l) => a + l.hot, 0) }; }).filter(Boolean);
  if (!ls.length) return modal(`${cardH('☑️', 'Chọn đóng hôm nay')}<div class="f-note">✔ Hôm nay không còn hụi viên nào phải đóng.</div><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal();go('#/dshv')">🖼️ Gửi hình danh sách</button><button class="btn btn-pink" onclick="closeModal()">Đóng</button></div>`);
  const mm = modal(`${cardH('☑️', 'Chọn hụi viên đã đóng – ' + fdate(new Date()))}<div class="f-note" style="margin:0 0 6px">Tích những người <b>đã đóng hết</b> các dây hôm nay. Ai chỉ đóng vài dây thì bấm <b>Chọn dây</b>. Người 👑 hốt hôm nay nên bấm Chọn dây để trừ vào tiền hốt.</div>
    <div class="chips" style="margin:0 0 6px"><button class="btn btn-white btn-sm" style="padding:4px 10px;font-size:13px" onclick="document.querySelectorAll('.cd-ck').forEach(b=>b.checked=true);cdTong()">☑ Chọn tất cả</button> <button class="btn btn-white btn-sm" style="padding:4px 10px;font-size:13px" onclick="document.querySelectorAll('.cd-ck').forEach(b=>b.checked=false);cdTong()">☐ Bỏ chọn hết</button></div>
    <table class="t thv"><tr><th></th><th>Hụi viên</th><th class="r">Phải đóng</th><th></th></tr>${ls.map((x, i) => `<tr onclick="const b=this.querySelector('input');if(event.target.tagName!=='INPUT'&&event.target.tagName!=='BUTTON'){b.checked=!b.checked;cdTong()}"><td><input type="checkbox" class="cd-ck" data-i="${i}" ${x.hot ? '' : 'checked'} onclick="cdTong()"></td><td class="l"><b>${esc(x.m.name)}</b>${x.hot ? ' <span class="cl-cs" style="background:#fff3c4;color:#a15c00">👑 hốt</span>' : ''}<div class="sub">${x.ds.length} dây: ${x.ds.map(y => esc(y.l.d.ten)).join(', ')}</div></td><td class="r c-red b" style="white-space:nowrap">${money(x.tien)}</td><td><button class="btn btn-white btn-sm" style="padding:4px 8px;font-size:12px" onclick="closeModal();thuHV('${x.m.id}')">Chọn dây</button></td></tr>`).join('')}</table>
    <div class="pay-line" style="margin-top:8px"><span>Đã chọn <b id="cdN"></b> người</span><b class="c-red" id="cdT"></b></div>
    <div class="chips" style="margin:8px 0"><label><input type="radio" name="cdPm" value="tm" checked> 💵 Tiền mặt</label> <label><input type="radio" name="cdPm" value="ck"> 🏦 Chuyển khoản</label></div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal();go('#/dshv')">🖼️ Gửi hình</button><button class="btn btn-pink" id="cdOk">✔ Xác nhận đã đóng</button></div>`);
  window.cdTong = () => { const on = [...mm.querySelectorAll('.cd-ck')].filter(b => b.checked); $('#cdN', mm).textContent = on.length; $('#cdT', mm).textContent = money(on.reduce((a, b) => a + ls[+b.dataset.i].tien, 0)); $('#cdOk', mm).disabled = !on.length; };
  cdTong();
  $('#cdOk', mm).onclick = () => { const pm = mm.querySelector('input[name=cdPm]:checked').value; let n = 0, tong = 0;
    [...mm.querySelectorAll('.cd-ck')].filter(b => b.checked).forEach(b => { const r = ghiDongHet(ls[+b.dataset.i].m.id, pm); n++; tong += r.tong; });
    log('Chọn đóng hàng loạt', `${n} hụi viên – ${money(tong)}`); save(); closeModal(); render(); toast(`✔ Đã ghi ${n} hụi viên đã đóng · ${money(tong)}`); }; };
// Người hốt hôm nay: trừ tiền đóng các dây vào tiền hốt, 1 nút: đã giao phần còn lại / đã thu bù
window.giaoHV = (mid) => { const m = member(mid), hs = billData(mid).lines.filter(l => l.hot > 0 && l.ky), ds = thuHVDs(mid);
  const hot = hs.reduce((a, l) => a + l.hot, 0), dg = ds.reduce((a, x) => a + x.tien, 0), nt = hot - dg; if (!hot) return thuHV(mid);
  askConfirm(nt >= 0 ? `Xác nhận ĐÃ GIAO ${money(nt)} cho ${m.name}? (Tiền hốt ${money(hot)} − tiền đóng ${money(dg)} của ${ds.length} dây hôm nay)` : `Xác nhận ĐÃ THU BÙ ${money(-nt)} của ${m.name}? (Tiền đóng ${money(dg)} của ${ds.length} dây − tiền hốt ${money(hot)})`, () => {
    const t = new Date().toISOString(); ds.forEach(x => x.ct.forEach(y => S.pays.push({ id: uid('p'), dayId: x.l.d.id, chanId: y.c.id, k: y.k, amount: y.a, method: 'tm', note: 'Trừ vào tiền hốt', t })));
    hs.forEach(l => { const b = billKy(l.d, l.hky || l.ky); b.xnGiao = t; b.truHot = 1; b.truDong = dg; });
    log(nt >= 0 ? 'Giao hụi (trừ tiền đóng)' : 'Thu bù (trừ tiền hốt)', `${m.name} – hốt ${money(hot)} – đóng ${money(dg)} – ${nt >= 0 ? 'giao' : 'thu bù'} ${money(Math.abs(nt))}`); save(); render(); toast(nt >= 0 ? `✔ Đã giao ${money(nt)} cho ${m.name}` : `✔ Đã thu bù ${money(-nt)} của ${m.name}`); }); };
window.partialPay = (id, k) => {
  const d = day(id);
  modal(`${cardH('✏️', 'Ghi nhận đóng thiếu / dư – kỳ ' + k)}
    <div class="field"><label>Chân</label><select class="inp" id="pp_c">${daysChans(S, id).filter(c => dueOf(S, d, c, k)).map(c => `<option value="${c.id}">Chân ${c.stt} – ${esc(memberName(c))} (phải ${money(dueOf(S, d, c, k))}, đã ${money(paidOf(S, c.id, k))})</option>`).join('')}</select></div>
    <div class="field"><label>Số tiền thực nhận</label><input class="inp" id="pp_a" inputmode="numeric" data-money placeholder="VD: 50.000"></div>
    <div class="field"><label>Ghi chú</label><input class="inp" id="pp_n"></div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" onclick="doPartial('${id}',${k})">✔ Lưu</button></div>`);
};
window.doPartial = (id, k) => { const cid = $('#pp_c').value, a = parseMoney($('#pp_a').value); if (!a) return toast('⚠️ Nhập số tiền'); S.pays.push({ id: uid('p'), dayId: id, chanId: cid, k, amount: a, method: 'tm', note: $('#pp_n').value, t: new Date().toISOString() }); log('Ghi nhận thanh toán', `${day(id).ten} – kỳ ${k} – ${memberName(S.chans.find(c => c.id === cid))} – ${money(a)}`); save(); closeModal(); collectSel = null; render(); toast('✔ Đã lưu'); };
window.showPayHistory = (id) => { const ps = S.pays.filter(p => p.dayId === id).slice().reverse(); modal(`${cardH('📜', 'Lịch sử thu tiền')}<div class="f-note" style="margin:0 0 6px">🗑 Xóa lần đóng nhập sai – hụi viên sẽ hiện lại số còn thiếu của kỳ đó.</div><table class="bg" style="width:100%;table-layout:fixed"><colgroup><col style="width:52px"><col style="width:34px"><col><col style="width:100px"><col style="width:40px"></colgroup><tr><th class="l">Ngày</th><th>Kỳ</th><th class="l">Hụi viên</th><th>Số tiền</th><th></th></tr>${ps.slice(0, 80).map(p => `<tr><td class="l">${fdate(p.t).slice(0, 5)}</td><td>${p.k}</td><td class="l" style="white-space:normal">${esc(memberName(S.chans.find(c => c.id === p.chanId) || {}))}${p.note ? `<span class="s">${esc(p.note)}</span>` : ''}</td><td>${money(p.amount)}<span class="s">${p.method === 'ck' ? '🏦 CK' : '💵 TM'}</span></td><td><button class="icon-btn ib-r" style="width:30px;height:30px;font-size:14px" title="Xóa lần đóng này" onclick="xoaPay('${p.id}','${id}')"><span class="ib-t">🗑 Xóa</span></button></td></tr>`).join('') || '<tr><td colspan="5" class="empty">Chưa có</td></tr>'}</table><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button></div>`); };

/* ---- Hốt hụi ---- */
let hotState = {};
R.hot = (id) => { if (chotMoi() && Date.now() - (window.__vuaChot || 0) > 1500 && chotLT.id === id && S.kys.length > chotLT.n) { setTimeout(chotTiep, 0); return ''; } // vừa chốt xong (bấm quay về từ phiếu) → mở dây tiếp theo
  const d = day(id); const done = doneKy(S, d); const k = done + 1; const chans = daysChans(S, id);
  if (!hotState[id]) hotState[id] = { mode: hotMode(d), chanId: '', tham: 0 };
  const hs = hotState[id];
  const song = chans.filter(c => !wonKy(S, c));
  const finished = k > d.soKy;
  if (hs.mode === 'xepky' && song.length) { const st = (d.xepKy || [])[k - 1]; const c = st && song.find(x => x.stt === st); hs.chanId = (c || song[0]).id; hs.xkFallback = !c; }
  if (d.loai === 'hotky1') return hk1Screen(d, chans);
  const tham = hs.mode === 'dau' ? (hs.tham || 0) : thamMD(d);
  const winChan = hs.chanId;
  const rc = winChan ? receiveOf(S, d, k, winChan, tham) : null;
  const history = S.kys.filter(x => x.dayId === id).sort((a, b) => a.k - b.k);
  return `${header('App Chủ Hụi', '📋 Hốt Hụi', 'Tổ chức hốt hụi và tính tiền thực nhận')}
  <div class="wrap"><div class="grid" style="grid-template-columns:1fr 1.1fr">
    <div class="card">${cardH('👑', 'Thông tin dây hụi')}
      <div class="field"><label>Dây hụi:</label>${daySelect(id, '#/hot/')}</div>
      <div class="grid g2" style="gap:4px;font-weight:700"><div>Loại dây: ${loaiTag(d)}</div><div>${gopLabel(d)}: <b>${money(d.gop)}</b></div><div>Số chân: <b>${d.soChan}</b> (sống ${song.length})</div><div>Thảo: <b>${thaoDVTxt(d)}</b></div><div>Kỳ hốt: <b>${finished ? 'Đã hết kỳ' : k + ' / ' + d.soKy}</b></div><div>Ngày hốt: <b>${finished ? '—' : fdate(kyDate(d, k))}</b></div></div>
    </div>
    <div class="card">${cardH('📊', 'Tình trạng kỳ hốt')}
      <div class="grid g4" style="gap:8px">${mini('👥', 'bg-green', 'Chân sống', song.length, 'c-green')}${mini('✖', 'bg-red', 'Chân chết', chans.length - song.length, 'c-red')}${mini('🎁', 'bg-orange', 'Thảo', thaoDVTxt(d), 'c-red')}${mini('🏷️', 'bg-purple', 'Thăm hiện tại', money(tham), 'c-red')}</div>
    </div>
  </div>
  ${finished ? '<div class="card mt empty">🎉 Dây đã hốt đủ tất cả các kỳ.</div>' : `
  <div class="grid mt" style="grid-template-columns:1.2fr 1fr">
    <div>
      <div class="pill-note" style="text-align:left;font-size:14.5px">🎯 Hình thức hốt: <b>${{ dau: 'Chủ hụi chốt thăm', botham: 'Đăng ký & quay thăm', xepky: 'Theo lịch xếp kỳ', chidinh: 'Chủ hụi chỉ định' }[hs.mode]}</b> (theo cấu hình dây)</div>
      ${hs.mode === 'dau' ? `<div class="card mt">${cardH('⚖️', `Chốt thăm kỳ ${k}`)}
        <div class="field"><label>Người hốt <span class="req">*</span></label><select class="inp" id="chot_c" onchange="hotState['${id}'].chanId=this.value;render()"><option value="">— Chọn người trong dây —</option>${song.map(c => `<option value="${c.id}" ${hs.chanId === c.id ? 'selected' : ''}>Chân ${c.stt} – ${esc(memberName(c))}</option>`).join('')}</select></div>
        <div class="field"><label>Thăm chốt <span class="req">*</span></label><input class="inp" id="chot_a" inputmode="numeric" data-money style="max-width:200px;text-align:right" value="${hs.tham ? money(hs.tham) : ''}" placeholder="VD: ${money(d.giaSan || 10000)}" onfocus="selMoney(this)" oninput="hotState['${id}'].tham=parseMoney(this.value)" onchange="chotTham('${id}',this.value)"></div>
        <div class="chips" style="margin:-4px 0 8px">${[50000, 100000, 200000, 500000].filter(v => v < d.gop).map(v => `<button type="button" class="${hs.tham === v ? 'on' : ''}" onclick="chotTham('${id}','${v}')">${v / 1000}k</button>`).join('')}</div>
        <button class="btn btn-green" style="width:100%;margin:2px 0 8px;font-size:17px;padding:8px 6px" onclick="finishHot('${id}')">✔ Xác nhận người hốt${winChan ? `: ${esc(memberName(S.chans.find(c => c.id === winChan)))}` : ''}</button>
        <div style="font-size:13px;font-weight:700;color:#555">Chủ hụi nhập số thăm đã chốt và chọn người hốt. Mức đấu ban đầu: ${money(d.giaSan)} • thăm phải nhỏ hơn ${money(d.gop)}.</div>
        ${gopDau(d) ? `<div class="kyc-wait mt" style="text-align:left;padding:10px 12px"><b>Không ai đấu?</b> Quay chọn người hốt trong tất cả chân sống, thăm = giá sàn <b>${money(d.giaSan || 0)}</b>. Theo nội quy: ${giamTxt(d)}.</div><button class="btn btn-pink mt" style="width:100%" onclick="go('#/wheel/${id}')">🎡 Không ai đấu – Quay chọn người hốt</button>` : ''}
      </div>` : hs.mode === 'botham' ? bothamCard(d, id, k, song)
      : `<div class="card mt">${cardH('👤', hs.mode === 'xepky' ? 'Người hốt theo lịch xếp kỳ' : 'Chỉ định người hốt')}
        ${hs.mode === 'xepky' ? `<div class="f-note" style="margin:0 0 6px">${thamMD(d) ? `Thăm kỳ này: <b>${money(thamMD(d))}</b> (theo cấu hình dây). ` : ''}${hs.xkFallback ? '⚠️ Kỳ này chưa xếp người – chọn người hốt bên dưới.' : `Kỳ ${k} đã xếp sẵn.`} Chọn người khác thì lịch xếp tự đổi chỗ.</div>` : ''}
        <select class="inp" onchange="${hs.mode === 'xepky' ? `setXep('${id}',${k},+this.selectedOptions[0].dataset.stt)` : `hotState['${id}'].chanId=this.value;render()`}"><option value="">— Chọn chân —</option>${song.map(c => `<option value="${c.id}" data-stt="${c.stt}" ${hs.chanId === c.id ? 'selected' : ''}>Chân ${c.stt} – ${esc(memberName(c))}</option>`).join('')}</select></div>`}
    </div>
    <div>
      <div class="card">${cardH('🏆', `Kết quả hốt kỳ ${k}`)}
        ${winChan ? `<div class="row"><span style="font-size:60px">👸</span><div style="font-size:20px;font-weight:800">Người hốt: <span style="color:var(--pink2);font-family:'Baloo 2';font-size:30px">${esc(memberName(S.chans.find(c => c.id === winChan)))}</span><br>Chân: <b>${S.chans.find(c => c.id === winChan).stt}</b> | Thăm: <b class="c-red">${money(tham)}</b></div></div>` : '<div class="empty">Chưa có người hốt</div>'}
      </div>
      <div class="card mt">${cardH('🧮', 'Chi tiết thanh toán kỳ hốt')}
        ${!d.gop ? '<div class="empty">Hụi xếp kỳ không tính tiền góp – tiền góp quản lý riêng ở Hụi góp.</div>' : rc ? `<div class="pay-line"><span>🪙 Chân sống đóng (${song.length - 1} × ${money(d.gop - tham)})</span><span>${money((song.length - 1) * (d.gop - tham))}</span></div>
        <div class="pay-line"><span>🪙 Chân chết đóng (${chans.length - song.length} × ${money(d.gop)})</span><span>${money((chans.length - song.length) * d.gop)}</span></div>
        <div class="pay-line"><span>➖ Trừ tiền thảo${d.kieuThao === 'ky1' ? ' (thu kỳ 1)' : ''}</span><span class="c-red">-${money(rc.hoaHong)}</span></div>
        ${rc.dan ? `<div class="pay-line"><span>➖ Trừ tiền dằn</span><span class="c-red">-${money(rc.dan)}</span></div>` : ''}
        <div class="pay-line"><span>👑 Tiền góp kỳ này của người hốt</span><span class="c-green">Được trừ – không phải đóng</span></div>
        <div class="pay-total"><span>= Tiền thực nhận${d.loai === 'gop' ? ' (dự kiến)' : ''}:</span><span>${money(rc.net)}</span></div>${d.loai === 'gop' ? `<div class="f-note">💰 Giao tiền ngày <b>${fdate(ngayGiao(d, k))}</b> (sau khi hụi viên góp đủ). Phiếu và App Hụi Viên chỉ hiện số tiền thực nhận vào ngày giao.</div>` : ''}` : '<div class="empty">Chọn người hốt để xem trước số tiền</div>'}
      </div>
    </div>
  </div>`}
  <div class="card mt tbl-wrap">${cardH('📅', 'Lịch sử hốt các kỳ')}
    <table class="t"><tr><th>Kỳ</th><th>Ngày hốt</th><th>Người hốt</th><th>Thăm</th><th>Thực nhận</th><th>Hình thức</th></tr>
    ${history.map(x => `<tr><td>${x.k}</td><td>${fdate(kyDate(d, x.k))}</td><td>${esc(memberName(S.chans.find(c => c.id === x.chanId)))}</td><td>${money(x.tham)}</td><td class="c-green">${choGiao(d, x.k) ? `<small>⏳ Giao ${fdate(ngayGiao(d, x.k))}</small>` : money(receiveOf(S, d, x.k, x.chanId).net)}</td><td>${{ dau: 'Đấu hụi', quay: 'Quay thăm', quaydau: 'Không ai đấu – quay', dangky: '1 người đăng ký', xepky: 'Xếp kỳ', chidinh: 'Chỉ định', hotky1: 'Hốt kỳ 1' }[x.cach] || ''}${x.nhuong ? '<br><small>🔁 nhường</small>' : ''}${coTheSua(id, x.k) ? `<br><button class="btn btn-white btn-sm" onclick="suaNguoiHot('${id}',${x.k})">🔁 Sửa người hốt</button>` : ''}<br><button class="btn btn-white btn-sm c-red" onclick="xoaKy('${id}',${x.k})">🗑️ Xóa kỳ</button></td></tr>`).join('') || '<tr><td colspan="6" class="empty">Chưa có</td></tr>'}</table>
  </div>
  <div class="bottom-bar footer-actions"><button class="btn btn-white btn-lg" onclick="go('#/day/${id}')">↩ Quay về</button>${finished || hs.mode === 'botham' ? '' : `<button class="btn btn-pink btn-lg" onclick="finishHot('${id}')">✔ Hoàn tất kỳ hốt</button>`}</div>
  </div>`;
};
function hotMode(d) {
  if (isDau(d)) return 'dau';
  if (d.loai === 'gop') return d.cachHot === 'dau' ? 'dau' : ['botham', 'quay', 'thamcd'].includes(d.cachHot) ? 'botham' : d.cachHot === 'chidinh' ? 'chidinh' : 'xepky';
  if (d.loai === 'codinh') return 'xepky';
  if (d.loai === 'botham') return 'botham';
  if (isGD(d)) return 'xepky';
  return 'chidinh';
}
const dkKey = (id, k) => id + '_' + k;
function dkList(id, k) { S.dk = S.dk || {}; return S.dk[dkKey(id, k)] || []; }
window.dkSetM = (id, k, mid, on) => { S.dk = S.dk || {}; const l = new Set(dkList(id, k)); daysChans(S, id).filter(c => c.memberId === mid && !wonKy(S, c)).forEach(c => on ? l.add(c.id) : l.delete(c.id)); S.dk[dkKey(id, k)] = [...l]; delete wheelState[id]; save(); render(true); };
window.dkSet = (id, k, cid, on) => { S.dk = S.dk || {}; const l = new Set(dkList(id, k)); on ? l.add(cid) : l.delete(cid); S.dk[dkKey(id, k)] = [...l]; delete wheelState[id]; save(); render(true); };
function bothamCard(d, id, k, song) {
  const dk = dkList(id, k).filter(x => song.some(c => c.id === x)).sort((a, b) => S.chans.find(c => c.id === a).stt - S.chans.find(c => c.id === b).stt); const kd = kyDate(d, k); const nDK = new Set(dk.map(x => S.chans.find(c => c.id === x).memberId)).size;
  return `<div class="card mt">${cardH('🎟️', `Đăng ký hốt kỳ ${k}`)}
    ${thamMD(d) ? `<div class="f-note" style="margin:0 0 6px">Thăm cố định <b>${money(d.thamCD || 0)}</b> – không đổi. Đăng ký trước giờ khui ${fdate(kd)}.</div>` : ''}
    ${(() => { const g = []; song.forEach(c => { let r = g.find(x => x.mid === c.memberId); if (!r) { r = { mid: c.memberId, cs: [] }; g.push(r); } r.cs.push(c); });
      return g.map(r => { const on = r.cs.some(c => dk.includes(c.id)); return `<label class="list-item" style="cursor:pointer"><input type="checkbox" ${on ? 'checked' : ''} onchange="dkSetM('${id}',${k},'${r.mid}',this.checked)"> <span style="flex:1"><b>${esc(member(r.mid).name)}</b> <small style="color:#555">· ${r.cs.length} chân sống${on ? ` → ${r.cs.length} lượt quay` : ''}</small></span>${on ? '<span class="tag g">Đã đăng ký</span>' : ''}</label>`; }).join(''); })()}
    <div class="pill-note mt" style="text-align:left;font-size:14px">${nDK === 1 ? `👑 Chỉ <b>1 người</b> đăng ký → <b>${esc(memberName(S.chans.find(c => c.id === dk[0])))}</b> được hốt${dk.length > 1 ? ` (chân ${S.chans.find(c => c.id === dk[0]).stt})` : ''}, không cần quay.` : nDK ? `✅ Có <b>${nDK}</b> người đăng ký (${dk.length} lượt) → quay ngẫu nhiên, mỗi chân sống 1 lượt.` : `⚪ Không ai đăng ký → quay tất cả người còn chân sống${giamTxt(d) ? ` (${giamTxt(d)})` : ''}.`}</div>
    ${nDK === 1 ? `<button class="btn btn-pink mt" style="width:100%" onclick="chotDK('${id}')">👑 Chốt người hốt</button>` : `<button class="btn btn-pink mt" style="width:100%" onclick="go('#/wheel/${id}')">🎡 Quay chọn người hốt</button>`}</div>`;
}
const giamTxt = d => `người âm trên ${money(d.amNguong ?? d.gop)} còn ${d.mucAm ?? 30}% cơ hội trúng`;
const gopDau = d => hotMode(d) === 'dau';
// Hụi góp: khui chốt người hốt → hụi viên còn lại góp hết chu kỳ → giao tiền vào ngày cuối chu kỳ (= ngày khui kỳ sau)
const ngayGiao = (d, k) => d.giaoSau > 0 ? addDays(kyDate(d, k), +d.giaoSau) : addDays(kyDate(d, k + 1), -1); // ngày góp cuối của chu kỳ: khui ngày 1, chu kỳ 5 ngày → giao ngày 5
const d0 = x => { const t = new Date(x); t.setHours(0, 0, 0, 0); return t; };
const choGiao = (d, k) => d.loai === 'gop' && d0(new Date()) < d0(ngayGiao(d, k));
const luatGop = d => d.loai === 'gop' ? 'Kỳ hốt: người hốt được trừ kỳ này – không phải đóng; hụi viên còn lại góp bình thường. Ngày giao tiền (cuối chu kỳ góp) mới hiện số tiền thực nhận. Từ kỳ sau người hốt góp lại bình thường.' : '';
const luatQuay = d => hotMode(d) === 'botham' ? `Không ai đăng ký thì quay tất cả chân sống; ${giamTxt(d)} (ô tô màu riêng trên vòng quay).` : gopDau(d) ? `Không ai đấu thì quay chọn người hốt trong tất cả chân sống, thăm = giá sàn ${money(d.giaSan || 0)}; ${giamTxt(d)} (ô tô màu riêng trên vòng quay).` : '';
window.chotDK = (id) => { const d = day(id); const k = doneKy(S, d) + 1; const dk = dkList(id, k).map(x => S.chans.find(c => c.id === x)).filter(c => c && !wonKy(S, c)).sort((a, b) => a.stt - b.stt).map(c => c.id); if (new Set(dk.map(x => S.chans.find(c => c.id === x).memberId)).size !== 1) return toast('⚠️ Cần đúng 1 người đăng ký');
  if (d.loai === 'gop' && k <= (d.kyCho || 0)) return toast(`⚠️ Hụi góp: phải góp đủ ${d.kyCho} kỳ mới được hốt`);
  const c = S.chans.find(x => x.id === dk[0]); askConfirm(`Chốt ${memberName(c)} (chân ${c.stt}) hốt kỳ ${k}? Sau khi chốt không sửa được.`, () => {
    const kr = { id: uid('k'), dayId: id, k, chanId: c.id, tham: thamMD(d), cach: 'dangky', dangKy: dk.slice(), date: kyDate(d, k).toISOString(), luc: new Date().toISOString() }; S.kys.push(kr);
    log('Chốt người hốt (1 người đăng ký)', `${d.ten} – kỳ ${k} – ${memberName(c)} – nhận ${money(receiveOf(S, d, k, c.id).net)}`); makeBill(d, kr); delete hotState[id]; save(); toast(`🎉 Kỳ ${k}: ${memberName(c)} hốt`); render(); }); };
function hk1Screen(d, chans) {
  const id = d.id; const recv = d.nguoiNhan && S.chans.find(c => c.id === d.nguoiNhan);
  const tn = d.thucNhan ?? (hk1Tong(d) - hk1Thao(d) - (d.tienDan || 0));
  return `${header('App Chủ Hụi', '👑 Giao Hụi Kỳ 1', esc(d.ten))}
  <div class="wrap narrow">
    <div class="card">
      <div class="frow"><label>Dây hụi</label><div>${daySelect(id, '#/hot/')}</div></div>
      <div class="frow"><label>Số phần</label><div><b>${d.soPhan || 1}</b></div></div>
      <div class="frow"><label>Góp mỗi ngày</label><div><b>${money(d.gop)}</b></div></div>
      <div class="frow"><label>Mức thăm mỗi ngày</label><div><b>${money(d.thamCD || 0)}</b></div></div>
      <div class="frow"><label>Sau trừ thăm</label><div><b>${money(hk1Ngay(d))} × ${d.soKy} ngày</b></div></div>
      <div class="frow"><label>Tổng tiền hụi</label><div><b>${money(hk1Tong(d))}</b></div></div><div class="frow"><label>Tiền thảo <small>(${thaoDVTxt(d)})</small></label><div><b class="c-red">-${money(hk1Thao(d))}</b></div></div>${d.tienDan ? `<div class="frow"><label>Khấu trừ khác</label><div><b class="c-red">-${money(d.tienDan)}</b></div></div>` : ''}
      <div class="pay-total"><span>Tiền thực nhận:</span><span>${money(tn)}</span></div>
    </div>
    <div class="card mt">
      <div class="frow"><label>Người nhận</label><div>${d.giaoHui === 'da' ? `<b>${recv ? esc(memberName(recv)) : '—'}</b>` : `<select class="inp" id="hk_c"><option value="">— Chọn —</option>${chans.map(c => `<option value="${c.id}" ${d.nguoiNhan === c.id ? 'selected' : ''}>Chân ${c.stt} – ${esc(memberName(c))}</option>`).join('')}</select>`}</div></div>
      <div class="frow"><label>Trạng thái giao hụi</label><div>${d.giaoHui === 'da' ? `<span class="tag g">✔ Đã giao ${d.ngayGiao ? fdate(d.ngayGiao) : ''}</span> <button class="btn btn-white btn-sm" onclick="doiNguoiNhanHK1('${id}')">🔁 Đổi người nhận</button>` : '<span class="tag o">Chưa giao</span>'}</div></div>
      <div class="f-note">HK1 giao liền 24/24. Sau khi giao, người nhận đóng chết <b>${money(d.gop)}</b>/ngày × ${d.soKy} ngày (theo dõi ở mục Thu tiền), đóng trước ${d.gioChot || '20:00'}, trễ phạt ${money(phatDay(d))}/ngày (tổng bill).</div>
    </div>
    <div class="bottom-bar footer-actions"><button class="btn btn-white btn-lg" onclick="go('#/day/${id}')">↩ Quay về</button>${d.giaoHui === 'da' ? `<button class="btn btn-green btn-lg" onclick="go('#/collect/${id}')">💲 Thu tiền góp</button>` : `<button class="btn btn-pink btn-lg" onclick="giaoHK1('${id}')">✔ Xác nhận đã giao</button>`}</div>
  </div>`;
}
window.giaoHK1 = (id) => { const d = day(id); const c = $('#hk_c').value; if (!c) return toast('⚠️ Chọn người nhận');
  d.nguoiNhan = c; d.giaoHui = 'da'; d.ngayGiao = new Date().toISOString(); log('Giao hụi HK1', `${d.ten} – ${memberName(S.chans.find(x => x.id === c))} – thực nhận ${money(d.thucNhan ?? 0)}`); save(); toast('✔ Đã giao hụi'); render(); };
window.chotTham = (id, val) => { const d = day(id), a = parseMoney(val); if (a && a >= d.gop) { toast('⚠️ Thăm phải nhỏ hơn ' + gopLabel(d).toLowerCase()); return render(); } if (a && a < (d.giaSan || 0)) toast(`⚠️ Thăm thấp hơn mức đấu ban đầu ${money(d.giaSan)}`); hotState[id].tham = a; render(); };
window.finishHot = (id) => {
  const d = day(id), hs = hotState[id]; const k = doneKy(S, d) + 1;
  let chanId, tham = 0;
  if (hs.mode === 'dau') { if ($('#chot_a') && $('#chot_a').value) hs.tham = parseMoney($('#chot_a').value); chanId = hs.chanId; tham = hs.tham || 0; if (!chanId) return toast('⚠️ Chưa chọn người hốt'); if (!tham) return toast('⚠️ Chưa nhập thăm chốt'); if (tham < (d.giaSan || 0)) return toast(`⚠️ Thăm phải từ ${money(d.giaSan)} trở lên`); if (tham >= d.gop) return toast('⚠️ Thăm phải nhỏ hơn tiền hụi'); }
  else { chanId = hs.chanId; if (!chanId) return toast('⚠️ Chưa chọn người hốt'); tham = thamMD(d); }
  if (d.loai === 'gop' && k <= (d.kyCho || 0)) return toast(`⚠️ Hụi góp: phải góp đủ ${d.kyCho} kỳ mới được hốt`);
  const rc = receiveOf(S, d, k, chanId, tham);
  const kr = { id: uid('k'), dayId: id, k, chanId, tham, cach: hs.mode, date: kyDate(d, k).toISOString(), luc: new Date().toISOString() }; S.kys.push(kr); makeBill(d, kr);
  log('Hoàn tất kỳ hốt', `${d.ten} – kỳ ${k} – ${memberName(S.chans.find(c => c.id === chanId))} – thăm ${money(tham)} – nhận ${money(rc.net)}`);
  delete hotState[id]; save(); toast(choGiao(d, k) ? `🎉 Kỳ ${k}: ${memberName(S.chans.find(c => c.id === chanId))} hốt – giao tiền ngày ${fdate(ngayGiao(d, k))}` : d.gop ? `🎉 Kỳ ${k}: ${memberName(S.chans.find(c => c.id === chanId))} nhận ${money(rc.net)}` : `🎉 Kỳ ${k}: ${memberName(S.chans.find(c => c.id === chanId))} hốt – đã lưu lịch sử`); render();
};

// 🧾 Xem bill giao hụi của kỳ k (chưa có phiếu thì tạo từ kỳ đã chốt – VD dây nhập từ app cũ)
window.xemBillKy = (did, k) => { const d = day(did), kr = kyOf(S, did, k); if (!kr) return toast('Kỳ này chưa chốt người hốt');
  let b = (S.bills || []).find(x => x.dayId === did && x.k === k && !x.huy); if (b) return go('#/phieu/' + b.id);
  b = makeBill(d, kr, { ngayHot: kr.date, guiApp: null }); save(); };
// 🤝 Giao hụi: dây nhập từ app cũ – chủ hụi bấm "Đã giao" cho các kỳ đã hốt
/* ===== 🔒 TIỀN DẰN: chủ hụi giữ lại tiền của người hốt để trừ dần các kỳ cuối (hoặc trả lại khi mãn dây) ===== */
const danCaiTxt = c => !c || !c.mode ? '' : c.mode === 'ky' ? `Dằn ${c.n} kỳ cuối` : `Dằn ${money(c.tien || 0)}${c.cach === 'tra' ? ' (trả khi mãn)' : ''}`;
function danCfgFor(d, c, k) { if (d.loai === 'hotky1') return null; const a = c.danCai, b = d.danCai; if (a && a.mode && k >= (a.tuKy || 1)) return a; if (b && b.mode && k >= (b.tuKy || 1)) return b; return null; }
function danTinh(d, c, k, cf) { const ks = []; if (!cf || !cf.mode) return { tien: 0, ks };
  const con = j => Math.max(0, d.gop - S.pays.filter(p => p.chanId === c.id && p.k === j && p.note !== 'Trừ tiền dằn').reduce((a, p) => a + p.amount, 0)); // chân chết đóng đủ tiền hụi
  if (cf.mode === 'ky') { for (let j = d.soKy; j > k && ks.length < (cf.n || 0); j--) { const a = con(j); if (a > 0) ks.unshift({ k: j, a }); } return { tien: ks.reduce((x, y) => x + y.a, 0), ks }; }
  const tien = cf.tien || 0; if (cf.cach === 'tra') return { tien, ks, tra: true };
  let left = tien; for (let j = d.soKy; j > k && left > 0; j--) { const a = Math.min(con(j), left); if (a > 0) { ks.unshift({ k: j, a }); left -= a; } } return { tien: tien - left, ks };
}
const danTxt = kr => { const x = kr && kr.dan; if (!x) return ''; const ks = x.ks || []; return x.tra ? 'trả lại khi mãn dây' : ks.length ? (x.mode === 'ky' ? `${ks.length} kỳ cuối ` : '') + 'K' + (ks.length > 1 ? ks[0] + '–K' + ks[ks.length - 1] : ks[0]) : ''; };
function danXoa(kr) { S.pays = S.pays.filter(p => !(p.danKr === kr.id)); delete kr.dan; }
function danGhi(d, kr, cf, noBill) { const c = S.chans.find(x => x.id === kr.chanId); danXoa(kr); if (!cf || !cf.mode) { if (!noBill) danBill(d, kr); return 0; }
  const X = danTinh(d, c, kr.k, cf); if (!X.tien) { if (!noBill) danBill(d, kr); return 0; } const t = new Date().toISOString();
  X.ks.forEach(y => S.pays.push({ id: uid('p'), dayId: d.id, chanId: c.id, k: y.k, amount: y.a, method: 'dan', note: 'Trừ tiền dằn', danKr: kr.id, t }));
  kr.dan = { tien: X.tien, ks: X.ks.map(y => y.k), mode: cf.mode, n: cf.n || 0, cach: cf.cach || 'tru', tra: !!X.tra, t }; if (!noBill) danBill(d, kr); return X.tien; }
function danBill(d, kr) { (S.bills || []).filter(b => b.dayId === d.id && b.k === kr.k && !b.huy).forEach(b => { const rc = receiveOf(S, d, kr.k, kr.chanId, kr.tham); b.dan = rc.dan; b.giao = rc.net; b.danGhi = danTxt(kr); }); }
const danDangGiu = (c, only) => S.kys.filter(y => y.chanId === c.id && y.dan && (!only || y === only)).reduce((a, y) => { const d = day(y.dayId); if (!d) return a; const dn = doneKy(S, d); return a + (y.dan.tra ? (d.trangThai === 'ketthuc' || y.dan.daTra ? 0 : y.dan.tien) : S.pays.filter(p => p.danKr === y.id && p.k > dn).reduce((x, p) => x + p.amount, 0)); }, 0);
const danForm = (cf, maxN) => { cf = cf || {}; const m = cf.mode || ''; return `<div class="seg seg4 dan-seg" style="margin:4px 0 8px">${[['', 'Không dằn'], ['ky', 'Dằn kỳ cuối'], ['tien', 'Dằn số tiền']].map(([v, t]) => `<button type="button" class="${m === v ? 'on' : ''}" onclick="danMode('${v}')">${t}</button>`).join('')}</div>
  <div class="frow dan-ky" style="${m === 'ky' ? '' : 'display:none'}"><label>Số kỳ cuối</label><select class="inp" id="dan_n" onchange="window.danXem&&danXem()">${Array.from({ length: Math.max(1, Math.min(maxN, 10)) }, (_, i) => `<option value="${i + 1}" ${(cf.n || 2) === i + 1 ? 'selected' : ''}>${i + 1} kỳ</option>`).join('')}</select></div>
  <div class="frow dan-tien" style="${m === 'tien' ? '' : 'display:none'}"><label>Số tiền dằn</label><input class="inp" id="dan_tien" inputmode="numeric" data-money value="${cf.tien ? money(cf.tien) : ''}" placeholder="VD: 1.000.000" oninput="window.danXem&&danXem()"></div>
  <div class="frow dan-tien" style="${m === 'tien' ? '' : 'display:none'}"><label>Dùng tiền dằn để</label><select class="inp" id="dan_cach" onchange="window.danXem&&danXem()"><option value="tru" ${cf.cach !== 'tra' ? 'selected' : ''}>Trừ dần các kỳ cuối</option><option value="tra" ${cf.cach === 'tra' ? 'selected' : ''}>Trả lại khi mãn dây</option></select></div>`; };
let danM = '';
window.danMode = v => { danM = v; $$('.dan-seg button').forEach((b, i) => b.classList.toggle('on', ['', 'ky', 'tien'][i] === v)); $$('.dan-ky').forEach(e => e.style.display = v === 'ky' ? '' : 'none'); $$('.dan-tien').forEach(e => e.style.display = v === 'tien' ? '' : 'none'); window.danXem && danXem(); };
const danDoc = () => danM ? { mode: danM, n: parseInt(($('#dan_n') || {}).value) || 1, tien: parseMoney(($('#dan_tien') || {}).value || '0'), cach: ($('#dan_cach') || {}).value || 'tru' } : null;
// Dằn cho người hốt kỳ k (đã hốt / đã giao cũng sửa được)
window.danSua = (did, k) => { const d = day(did), kr = kyOf(S, did, k); if (!kr) return toast('Kỳ này chưa có người hốt'); const c = S.chans.find(x => x.id === kr.chanId), m = member(c.memberId), cs = chanStats(S, d, c), b = billKy(d, kr);
  const amN = (d.amNguong ?? d.gop), tags = (cs.am > amN ? ' <span class="cl-cs" style="background:#ffe0e6;color:#c2185b">Âm nhiều</span>' : '') + (S.chans.filter(x => x.memberId === m.id).length <= 1 ? ' <span class="cl-cs" style="background:#fff3c4;color:#a15c00">Người mới</span>' : '');
  const cf0 = kr.dan ? { mode: kr.dan.mode, n: kr.dan.n || kr.dan.ks.length, tien: kr.dan.tien, cach: kr.dan.cach } : danCfgFor(d, c, k) || (cs.am > amN ? { mode: 'ky', n: Math.min(3, d.soKy - k) } : null); danM = cf0 ? cf0.mode : '';
  const rc0 = receiveOf(S, d, k, c.id), goc = rc0.net + rc0.danKy, daGiao = b && b.xnGiao;
  modal(`${cardH('🔒', 'Dằn tiền – ' + esc(m.name) + ' (hốt kỳ ' + k + ')')}<div class="f-note" style="margin:0 0 6px">${esc(tenDayTxt(d))} · chân ${c.stt}${tags}${cs.am > 0 ? ` · đang Âm <b class="c-red">${money(cs.am)}</b>` : ''}</div>
    <div class="pay-line"><span>Tiền hốt (sau thảo)</span><b>${money(goc)}</b></div>${danForm(cf0, d.soKy - k)}
    <div id="danKQ"></div>${daGiao ? `<div class="f-note">⚠️ Kỳ này đã ghi <b>đã giao</b>. Lưu dằn = hụi viên <b>đưa lại</b> số tiền dằn cho chủ hụi giữ.</div>` : ''}
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" onclick="danLuu('${did}',${k})">✔ Lưu tiền dằn</button></div>`);
  window.danXem = () => { const cf = danDoc(), X = danTinh(d, c, k, cf); $('#danKQ').innerHTML = cf ? `<div class="pay-line"><span>Tiền dằn ${X.tra ? '(trả lại khi mãn)' : X.ks.length ? '– trừ ' + X.ks.map(y => 'K' + y.k).join(', ') : ''}</span><b class="c-red">− ${money(X.tien)}</b></div><div class="pay-line"><span><b>Thực giao</b></span><b class="c-green" style="font-size:18px">${money(goc - X.tien)}</b></div>${!X.tien ? '<div class="f-note">Không còn kỳ nào để dằn.</div>' : ''}` : `<div class="pay-line"><span><b>Thực giao</b></span><b class="c-green" style="font-size:18px">${money(goc)}</b></div>`; };
  danXem(); };
window.danLuu = (did, k) => { const d = day(did), kr = kyOf(S, did, k), cf = danDoc(), m = memberName(S.chans.find(x => x.id === kr.chanId)); const t = danGhi(d, kr, cf); kr.danXet = 1;
  log('Tiền dằn', `${d.ten} kỳ ${k} – ${m}: ${t ? money(t) + ' (' + danTxt(kr) + ')' : 'bỏ dằn'}`); save(); closeModal(); render(); toast(t ? `🔒 Đã dằn ${money(t)} của ${m}` : '✔ Đã bỏ dằn'); };
// Cài dằn cho cả dây (áp dụng người hốt từ kỳ tới)
window.danCaiDay = did => { const d = day(did), done = doneKy(S, d), cf = d.danCai || null; danM = cf ? cf.mode : '';
  modal(`${cardH('🔒', 'Dằn người hốt – ' + esc(tenDayTxt(d)))}<div class="f-note" style="margin:0 0 6px">Áp dụng cho <b>người hốt từ kỳ ${Math.max(done + 1, cf && cf.tuKy || 0)}</b> trở đi. Các kỳ đã hốt giữ nguyên (muốn dằn kỳ đã hốt thì bấm 🔒 Dằn ở thẻ kỳ đó).</div>${danForm(cf, d.soKy - 1)}
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" onclick="danCaiDayLuu('${did}')">✔ Lưu</button></div>`); window.danXem = null; };
window.danCaiDayLuu = did => { const d = day(did), cf = danDoc(); d.danCai = cf ? Object.assign(cf, { tuKy: doneKy(S, d) + 1 }) : null; log('Cài dằn dây', `${d.ten}: ${danCaiTxt(d.danCai) || 'không dằn'}`); save(); closeModal(); toast(cf ? '🔒 ' + danCaiTxt(d.danCai) + ' cho người hốt từ kỳ ' + d.danCai.tuKy : '✔ Đã bỏ dằn của dây'); const bt = $$('button').find(x => (x.getAttribute('onclick') || '').includes(`danCaiDay('${did}')`)); if (bt) bt.textContent = danCaiTxt(d.danCai) || 'Cài dằn kỳ cuối / số tiền'; };
// Cài dằn riêng cho 1 chân (khi chân đó hốt sẽ tự trừ)
window.danCaiChan = cid => { const c = S.chans.find(x => x.id === cid), d = day(c.dayId), cf = c.danCai || null; danM = cf ? cf.mode : '';
  modal(`${cardH('🔒', 'Cài dằn – ' + esc(memberName(c)) + ' · chân ' + c.stt)}<div class="f-note" style="margin:0 0 6px">${esc(tenDayTxt(d))}. Khi chân này hốt, phiếu giao <b>tự trừ</b> tiền dằn (lúc giao vẫn sửa được).</div>${danForm(cf, d.soKy - 1)}
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" onclick="danCaiChanLuu('${cid}')">✔ Lưu</button></div>`); window.danXem = null; };
window.danCaiChanLuu = cid => { const c = S.chans.find(x => x.id === cid), d = day(c.dayId), cf = danDoc(); c.danCai = cf ? Object.assign(cf, { tuKy: doneKy(S, d) + 1 }) : null; log('Cài dằn chân', `${d.ten} chân ${c.stt} – ${memberName(c)}: ${danCaiTxt(c.danCai) || 'không dằn'}`); save(); closeModal(); render(); toast(cf ? '🔒 Đã cài ' + danCaiTxt(c.danCai) : '✔ Đã bỏ cài dằn'); };
// 📋 Danh sách dằn
window.dsDan = () => { const giu = S.kys.filter(y => y.dan && day(y.dayId)).map(y => { const c = S.chans.find(x => x.id === y.chanId), d = day(y.dayId); return { y, c, d, con: c ? danDangGiu({ id: c.id }, y) : 0 }; }).filter(x => x.c);
  const cai = S.chans.filter(c => c.danCai && c.danCai.mode && !wonKy(S, c) && day(c.dayId)), tong = giu.reduce((a, x) => a + x.con, 0);
  const song = S.chans.filter(c => !wonKy(S, c) && !c.pass && day(c.dayId) && day(c.dayId).loai !== 'hotky1' && day(c.dayId).trangThai !== 'ketthuc');
  modal(`${cardH('🔒', 'Tiền dằn')}<div class="pay-line"><span>Tổng tiền dằn đang giữ</span><b class="c-blue" style="font-size:18px">${money(tong)}</b></div>
    <b class="mt" style="display:block">🔒 Đang dằn (người đã hốt)</b>${giu.length ? giu.map(x => `<div class="pay-line" style="cursor:pointer;align-items:flex-start" onclick="closeModal();danSua('${x.d.id}',${x.y.k})"><span><b>${esc(memberName(x.c))}</b> · ${esc(tenDayTxt(x.d))} · hốt kỳ ${x.y.k}<br><small style="color:#777">Dằn ${money(x.y.dan.tien)} · ${esc(danTxt(x.y))}</small></span><b class="c-blue" style="white-space:nowrap">${money(x.con)}</b></div>`).join('') : '<div class="f-note">Chưa có.</div>'}
    <b class="mt" style="display:block">⚙️ Cài sẵn (dằn khi hốt)</b>${cai.length ? cai.map(c => `<div class="pay-line" style="cursor:pointer" onclick="closeModal();danCaiChan('${c.id}')"><span><b>${esc(memberName(c))}</b> · ${esc(tenDayTxt(day(c.dayId)))} · chân ${c.stt}</span><b>${esc(danCaiTxt(c.danCai))}</b></div>`).join('') : '<div class="f-note">Chưa có.</div>'}
    <label class="mt" style="display:block"><b>＋ Cài dằn cho chân</b><select class="inp" onchange="if(this.value){closeModal();danCaiChan(this.value)}"><option value="">— Chọn hụi viên · dây · chân —</option>${song.map(c => `<option value="${c.id}">${esc(memberName(c))} · ${esc(tenDayTxt(day(c.dayId)))} · chân ${c.stt}${(cs => cs.am > (day(c.dayId).amNguong ?? day(c.dayId).gop) ? ' · Âm nhiều' : '')(chanStats(S, day(c.dayId), c))}</option>`).join('')}</select></label>
    <div class="bottom-bar"><button class="btn btn-pink" onclick="closeModal()">Đóng</button></div>`); };
const tenDayTxt = d => d.ma && d.ma !== d.ten ? d.ma + ' - ' + d.ten : d.ten;
const billKy = (d, kr) => (S.bills || []).find(x => x.dayId === d.id && x.k === kr.k && !x.huy) || makeBill(d, kr, { ngayHot: kr.date, guiApp: null }, true);
window.giaoHuiDay = (did) => { const d = day(did); document.querySelectorAll('.modal-bg').forEach(x => x.remove());
  const ks = S.kys.filter(x => x.dayId === did).sort((a, b) => a.k - b.k);
  if (!ks.length) return toast('Dây này chưa có kỳ nào hốt');
  const rows = ks.map(kr => { const b = (S.bills || []).find(x => x.dayId === did && x.k === kr.k && !x.huy), c = S.chans.find(x => x.id === kr.chanId), net = b ? b.giao : receiveOf(S, d, kr.k, kr.chanId, kr.tham).net;
    return `<div class="list-item" style="gap:6px"><span style="flex:1;font-size:14px"><b>Kỳ ${kr.k} · ${esc(memberName(c) || '')}</b> <small>(chân ${c ? c.stt : ''})</small><br><small>${fdate(kr.date)} · giao <b class="c-green">${money(net)}</b></small></span>${b && b.xnGiao ? `<span class="tag g">✔ Đã giao</span> <button class="btn btn-white btn-sm" onclick="giaoKy('${did}',${kr.k},0)">↩</button>` : `<span class="tag r">Chưa giao</span> <button class="btn btn-pink btn-sm" onclick="giaoKy('${did}',${kr.k},1)">✔ Giao</button>`}<button class="btn btn-white btn-sm" onclick="closeModal();xemBillKy('${did}',${kr.k})">🧾</button></div>`; }).join('');
  const con = ks.filter(kr => { const b = (S.bills || []).find(x => x.dayId === did && x.k === kr.k && !x.huy); return !(b && b.xnGiao); }).length;
  modal(`<div style="font-weight:800;font-size:18px">🤝 Giao hụi · ${tenDay(d)}</div><div class="f-note" style="margin:4px 0 8px">Bấm <b>✔ Giao</b> cho các kỳ đã giao tiền cho người hốt (dây nhập từ app cũ). Bấm ↩ để bỏ.</div><div style="max-height:60vh;overflow:auto">${rows}</div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button>${con ? `<button class="btn btn-green" onclick="giaoKy('${did}',0,1)">✔ Đã giao tất cả (${con})</button>` : ''}</div>`); };
window.boGiaoBill = bid => { const b = S.bills.find(x => x.id === bid); if (b) giaoKy(b.dayId, b.k, 0, 1); };
window.giaoKy = (did, k, on, tuPhieu) => { const d = day(did), ks = S.kys.filter(x => x.dayId === did && (!k || x.k === k));
  let nTru = 0; const go2 = () => { ks.forEach(kr => { const b = billKy(d, kr); if (on && !b.xnGiao) b.xnGiao = kr.date || new Date().toISOString();
      if (!on && b.xnGiao) { const t0 = b.xnGiao; if (b.truHot) { const xs = S.pays.filter(p => p.note === 'Trừ vào tiền hốt' && p.t === t0); nTru += xs.length; S.pays = S.pays.filter(p => !xs.includes(p)); (S.bills || []).forEach(x => { if (x.xnGiao === t0 && x.truHot) { x.xnGiao = null; delete x.truHot; delete x.truDong; } }); } b.xnGiao = null; b.xnNhan = null; delete b.truHot; delete b.truDong; } });
    log(on ? 'Xác nhận giao hụi' : 'Bỏ xác nhận giao hụi', `${d.ten} – ${k ? 'kỳ ' + k : 'tất cả kỳ đã hốt'}`); save(); render(); if (!tuPhieu) giaoHuiDay(did); toast(on ? '✔ Đã ghi đã giao' : nTru ? `↩ Đã bỏ giao – hoàn ${nTru} lần đóng đã trừ vào tiền hốt` : '↩ Đã bỏ'); };
  if (!k) return askConfirm(`Ghi ĐÃ GIAO cho tất cả kỳ đã hốt của dây ${d.ten}?`, go2);
  if (!on) { const b = billKy(d, ks[0]); if (b && b.truHot) return askConfirm(`Bỏ xác nhận đã giao kỳ ${k}?\nCác dây khác của người hốt đã ghi "trừ vào tiền hốt" lúc giao sẽ trở lại CHƯA ĐÓNG, bill hiện lại tiền giao.`, go2); } go2(); };
/* ---- Phiếu giao hụi (tự tạo khi chốt người hốt, lưu cố định – sửa dây không làm đổi bill cũ) ---- */
function makeBill(d, kr, extra, noGo) {
  S.bills = S.bills || [];
  const chans = daysChans(S, d.id); const c = S.chans.find(x => x.id === kr.chanId); const m = member(c.memberId);
  if (!kr.danXet && !kr.dan) { kr.danXet = 1; const cf = danCfgFor(d, c, kr.k); if (cf) danGhi(d, kr, cf, true); }
  const rc = receiveOf(S, d, kr.k, kr.chanId, kr.tham);
  const chet = chans.filter(x => { const w = wonKy(S, x); return w && w < kr.k; }).length;
  let gopTong = 0; for (let j = 1; j <= d.soKy; j++) if (j !== kr.k) gopTong += j < kr.k ? dueOf(S, d, c, j) : d.gop;
  const b = { id: uid('b'), so: 'PG' + String(S.billNo = Math.max(S.billNo || 0, S.bills.length) + 1).padStart(4, '0'), dayId: d.id, k: kr.k, t: new Date().toISOString(), ngayHot: kr.date,
    chu: S.owner.name, shop: S.owner.shop, chuPhone: S.owner.phone, hv: m.name, hvPhone: m.phone, chan: c.stt, ten: d.ten, ma: d.ma, loai: loaiName(d), cach: kr.cach === 'quaydau' ? 'Đấu – không ai đấu, quay chọn (thăm giá sàn)' : GOPHOT_NAME[d.cachHot] && d.loai === 'gop' ? GOPHOT_NAME[d.cachHot] : ({ dau: 'Đấu', quay: 'Quay thăm', dangky: '1 người đăng ký', xepky: 'Xếp kỳ', chidinh: 'Chỉ định' }[kr.cach] || ''),
    song: chans.length - chet, chet, gop: d.gop, tongHui: rc.total, thao: rc.hoaHong, dan: rc.dan, tham: kr.tham, tienTham: kr.tham * Math.max(0, chans.length - chet - 1),
    giao: rc.net, danGhi: danTxt(kr), loiLo: rc.net + rc.danKy - gopTong, gopTong, quyDinh: [d.quyDinh || '', luatQuay(d), luatGop(d)].filter(Boolean).join('\n'), ngayGiao: d.loai === 'gop' ? ngayGiao(d, kr.k).toISOString() : null,
    moHui: d.batDau, gioMo: (d.gioKhui || ['08:00'])[0], soKy: d.soKy, khui: chuKyName(d), ghiChu: d.ghiChu || '', ngayKhui: kyDate(d, kr.k).toISOString(),
    laiSong: Array.from({ length: kr.k - 1 }, (_, j) => (kyOf(S, d.id, j + 1) || {}).tham || 0).reduce((a, x) => a + x, 0), xnGiao: null, xnNhan: null, guiApp: new Date().toISOString() };
  if (extra) Object.assign(b, extra);
  S.bills.push(b); log('Tạo phiếu giao hụi', `${d.ten} – ${b.so} – kỳ ${kr.k} – ${m.name} – giao ${money(b.giao)} – đã gửi App Hụi Viên`);
  if (!noGo) { window.__vuaChot = Date.now(); if (!chotLT || chotLT.id !== d.id) { chotLT = { ds: ymd(new Date()), id: d.id, n: S.kys.length - 1 }; chotLuu(); } setTimeout(() => go('#/phieu/' + b.id), 900); } // chốt liên tục (Tổng kết ngày): chốt xong tự qua dây tiếp, phiếu vẫn lưu
  return b;
}
// Số liệu phiếu giao hụi (dùng chung cho trang phiếu và hình gửi Zalo)
function pgData(b) {
  const d = day(b.dayId); const ngG = d && d.loai === 'gop' ? ngayGiao(d, b.k).toISOString() : b.ngayGiao;
  const cho = ngG && d0(new Date()) < d0(ngG);
  // số liệu theo mẫu phiếu: chân chết đóng đủ, chân sống (trừ người hốt) đóng tiền hụi − thăm
  const songKhac = Math.max(0, (b.song || 0) - 1), chet = b.chet || 0, gop = b.gop || (d && d.gop) || 0, tham = b.tham || 0;
  const tienChet = chet * gop, tienSong = songKhac * (gop - tham), tong = tienChet + tienSong;
  const laiSong = b.laiSong || 0, loHot = tham * songKhac, thao = b.thao || 0, dan = b.dan || 0;
  const loiLo = laiSong - loHot - thao - dan;
  const ngayKhui = b.ngayKhui || (d ? kyDate(d, b.k) : b.ngayHot);
  const moHui = b.moHui || (d && d.batDau), gioMo = b.gioMo || (d && (d.gioKhui || ['08:00'])[0]) || '08:00';
  const soKy = b.soKy || (d && d.soKy) || 0, khui = b.khui || (d ? chuKyName(d) : '');
  const ngayKy = b.xnGiao || ngG || ngayKhui; const nk = new Date(ngayKy);
  return { d, ngG, cho, songKhac, chet, gop, tham, tienChet, tienSong, tong, thao, dan, ngayKhui, moHui, gioMo, soKy, khui, nk };
}
// Vẽ phiếu giao hụi thành hình (canvas) để gửi Zalo / lưu hình
async function billCanvas(b) {
  try { await document.fonts.ready; } catch (e) {}
  const p = pgData(b), K = 1.25, W = 1080 / K, F = "Nunito, sans-serif", FB = "'Baloo 2', Nunito, sans-serif"; // K: phóng chữ phiếu to hơn (vẽ khổ 864 rồi phóng ra 1080)
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 3200; const g = cv.getContext('2d'); g.scale(K, K);
  const wrap = (t, x, y, mw, lh, font, color) => { g.font = font; g.fillStyle = color; let line = ''; t.split(' ').forEach(w => { const tt = line ? line + ' ' + w : w; if (g.measureText(tt).width > mw && line) { g.fillText(line, x, y); y += lh; line = w; } else line = tt; }); if (line) { g.fillText(line, x, y); y += lh; } return y; };
  const box = (y, h) => { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.roundRect(50, y, W - 100, h, 28); g.fill(); };
  const draw = () => {
    const LM = leMau(); if (LM) LM.nen(g, W, cv.height); else { const bg = g.createLinearGradient(0, 0, W, cv.height); bg.addColorStop(0, '#f3e6ff'); bg.addColorStop(.5, '#ffe3f1'); bg.addColorStop(1, '#e6f0ff'); g.fillStyle = bg; g.fillRect(0, 0, W, cv.height); }
    g.textAlign = 'center'; let y = 120; if (LM) { g.shadowColor = LM.sang ? 'transparent' : 'rgba(0,0,0,.35)'; g.shadowBlur = 8; }
    const tg = g.createLinearGradient(240, 0, 840, 0); tg.addColorStop(0, '#8e2de2'); tg.addColorStop(1, '#e94fa1'); g.fillStyle = LM ? LM.mau : tg; g.font = `800 92px ${FB}`; g.fillText('PHIẾU GIAO HỤI', W / 2, y);
    y += 70; g.fillStyle = LM ? LM.mau : '#2b1546'; g.font = `800 52px ${FB}`; g.fillText(b.ten.toUpperCase(), W / 2, y);
    y += 46; g.fillStyle = LM ? LM.mau : '#8a6aaa'; g.font = `700 30px ${F}`; g.fillText(`Số ${b.so} · ${b.shop}`, W / 2, y); g.shadowBlur = 0; y = leChu(g, W, y, LM, F);
    // thông tin
    y += 40; const info = [['Hụi viên:', `${b.hv.toUpperCase()} · chân ${b.chan}`, '#1d1030', true], ['Ngày mở hụi:', `${p.moHui ? fdate(p.moHui) : '—'} - ${p.gioMo}`], ['Số tiền:', money(p.gop)], ['Số kỳ hụi:', String(p.soKy)], ['Khui:', p.khui], ['Ngày hốt:', `${fdate(p.ngayKhui)} - ${ftime(b.t).slice(0, 5)}`, '#2a3cc7'], ['Kỳ hốt số:', String(b.k), '#2a3cc7'], [/Đấu/.test(b.cach || '') ? 'Thăm đấu:' : 'Thăm kêu:', money(p.tham)], ['Ngày giao tiền:', p.ngG ? fdate(p.ngG) : '—', '#d81b60']];
    const note = (b.ghiChu || '') + (b.nhuongTu ? ` Nhận nhường từ ${b.nhuongTu}.` : '') + (p.ngG ? ` Kỳ ${b.k}: người hốt được trừ kỳ này – không phải đóng.` : '');
    const top = y; box(top, 120 + 4 * 90 + 120); g.textAlign = 'left'; let yy = top + 70;
    const cell = (x, [a, v, c], full) => { const mw = full ? W - 180 : W / 2 - 110; let fs = 32; const fit = () => { g.font = `600 ${fs}px ${F}`; const aw = g.measureText(a).width + 10; g.font = `800 ${fs}px ${F}`; return aw + g.measureText(v).width; }; while (fit() > mw && fs > 20) fs--; if (fs < 28 && !full) { g.font = `600 24px ${F}`; g.fillStyle = '#3d2b55'; g.fillText(a, x, yy - 24); let f2 = 32; g.font = `800 ${f2}px ${F}`; while (g.measureText(v).width > mw && f2 > 20) g.font = `800 ${--f2}px ${F}`; g.fillStyle = c || '#1d1030'; g.fillText(v, x, yy + 12); return; } g.font = `600 ${fs}px ${F}`; g.fillStyle = '#3d2b55'; g.fillText(a, x, yy); const aw = g.measureText(a).width + 10; g.font = `800 ${fs}px ${F}`; g.fillStyle = c || '#1d1030'; g.fillText(v, x + aw, yy); };
    cell(90, info[0], 1); yy += 90;
    for (let r = 0; r < 4; r++) { cell(90, info[1 + r * 2]); cell(W / 2 + 10, info[2 + r * 2]); g.strokeStyle = '#eee3f5'; g.lineWidth = 2; g.beginPath(); g.moveTo(90, yy - 62); g.lineTo(W - 90, yy - 62); g.stroke(); yy += 90; }
    g.font = `600 32px ${F}`; g.fillStyle = '#3d2b55'; g.fillText('Ghi chú:', 90, yy); wrap(note.trim(), 230, yy, W - 330, 42, `700 30px ${F}`, '#1d1030');
    // tính tiền
    y = top + 120 + 4 * 90 + 120 + 30; const rows = [['SỐ CHÂN CHẾT', `${p.chet} x ${money(p.gop)} = ${money(p.tienChet)}`, '#1d1030'], ['SỐ CHÂN SỐNG', `${p.songKhac} x ${money(p.gop - p.tham)} = ${money(p.tienSong)}`, '#1d1030']];
    if (!p.cho) rows.push(['TỔNG SỐ TIỀN HỤI', money(p.tong), '#2a3cc7']);
    rows.push(['TRỪ TIỀN ĐẦU THẢO', '- ' + money(p.thao), '#1d1030']); if (p.dan) rows.push(['TRỪ TIỀN DẰN' + (b.danGhi ? ' (' + b.danGhi + ')' : ''), '- ' + money(p.dan), '#1d1030']);
    rows.push(['SỐ TIỀN CẦN GIAO', p.cho ? `Hiện vào ngày giao ${fdate(p.ngG)}` : money(b.giao), '#d81b60', !p.cho]);
    const bh = rows.length * 86 + 90; box(y, bh); yy = y + 66;
    rows.forEach(([a, v, c, big], k) => { g.textAlign = 'left'; g.font = `800 32px ${F}`; g.fillStyle = c; g.fillText(a, 90, yy); const aw = g.measureText(a).width + 16; g.textAlign = 'right'; let fv = big ? 46 : 32; g.font = `800 ${fv}px ${F}`; while (g.measureText(v).width > W - 180 - aw && fv > 18) g.font = `800 ${--fv}px ${F}`; g.fillText(v, W - 90, yy); g.strokeStyle = '#eee3f5'; g.beginPath(); g.moveTo(90, yy + 28); g.lineTo(W - 90, yy + 28); g.stroke(); yy += 86; });
    g.textAlign = 'center'; g.font = `700 28px ${F}`; g.fillStyle = '#3d2b55'; g.fillText(`(${p.soKy - b.k > 0 ? `Cần đóng thêm ${p.soKy - b.k} kỳ là Mãn hụi.` : 'Kỳ cuối – Mãn hụi.'})`, W / 2, yy - 10);
    // xác nhận
    y += bh + 30; const xong = b.xnGiao && b.xnNhan;
    const tx = (xong ? 'Đã giao đủ hụi. Người nhận hụi đã nhận đủ tiền và có trách nhiệm đóng hụi đến mãn.' : p.cho ? `Chờ giao tiền – ngày ${fdate(p.ngG)}.` : 'Chưa giao hụi.') + ' Xác nhận đã nhận tiền trên nhóm hụi và zalo xem như thay chữ ký.';
    g.font = `700 32px ${F}`; let ln = 1, t2 = ''; tx.split(' ').forEach(w => { const tt = t2 ? t2 + ' ' + w : w; if (g.measureText(tt).width > W - 180) { ln++; t2 = w; } else t2 = tt; });
    const th = ln * 46 + 50; g.fillStyle = xong ? 'rgba(255,255,255,.9)' : 'rgba(255,248,230,.95)'; g.beginPath(); g.roundRect(50, y, W - 100, th, 28); g.fill();
    g.textAlign = 'left'; wrap(tx, 90, y + 56, W - 180, 46, `700 32px ${F}`, '#1d1030');
    y += th + 60; if (LM) box(y - 50, 330); g.textAlign = 'right'; g.font = `600 30px ${F}`; g.fillStyle = '#3d2b55'; g.fillText(`Ngày ${p.nk.getDate()} tháng ${p.nk.getMonth() + 1} năm ${p.nk.getFullYear()}`, W - 70, y);
    y += 60; g.textAlign = 'center';
    [[W / 4, 'Người nhận tiền', b.hv, b.xnNhan], [W * 3 / 4, 'Người giao tiền', b.shop, b.xnGiao]].forEach(([x, a, n, ok]) => { g.font = `800 36px ${F}`; g.fillStyle = '#5b2a86'; g.fillText(a, x, y); g.font = `600 28px ${F}`; g.fillStyle = '#6b5a80'; g.fillText('(ký, họ tên)', x, y + 40); if (ok) { g.font = `800 30px ${F}`; g.fillStyle = '#2e9e4f'; g.fillText('✔ Đã ' + (a.includes('nhận') ? 'nhận' : 'giao') + ' ' + fdate(ok), x, y + 100); } g.font = `700 32px ${F}`; g.fillStyle = '#1d1030'; g.fillText(n.toUpperCase(), x, y + 170); });
    return y + (LM ? 250 : 220);
  };
  const h = Math.ceil(draw() * K); const out = document.createElement('canvas'); out.width = 1080; out.height = h; out.getContext('2d').drawImage(cv, 0, 0); return out;
}
// 🖨️ PHIẾU GIAO HỤI A4 (in trắng đen, có chữ ký)
function docSo(n) { n = Math.round(Math.abs(n)); if (!n) return 'Không đồng'; const cs = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'], dv = ['', ' nghìn', ' triệu', ' tỷ'];
  const ba = (x, full) => { const t = Math.floor(x / 100), c = Math.floor(x % 100 / 10), d = x % 10; let r = [];
    if (full || t) r.push(cs[t] + ' trăm'); if (c > 1) r.push(cs[c] + ' mươi'); else if (c === 1) r.push('mười'); else if (d && (full || t)) r.push('lẻ');
    if (d) r.push(d === 1 && c > 1 ? 'mốt' : d === 5 && c ? 'lăm' : d === 4 && c > 1 ? 'tư' : cs[d]); return r.join(' '); };
  const g = []; let x = n; while (x > 0) { g.push(x % 1000); x = Math.floor(x / 1000); } let out = [];
  for (let i = g.length - 1; i >= 0; i--) { if (!g[i]) continue; const unit = i >= 3 ? dv[i % 3 || 3] + (i >= 3 && i % 3 ? ' tỷ' : '') : dv[i]; out.push(ba(g[i], i < g.length - 1) + unit); }
  const r = out.join(' ').replace(/\s+/g, ' ').trim(); return r[0].toUpperCase() + r.slice(1) + ' đồng'; }
window.inA4 = bid => { const b = (S.bills || []).find(x => x.id === bid); if (!b) return; const P = pgData(b), ky = kyOf(S, b.dayId, b.k), c = ky && S.chans.find(x => x.id === ky.chanId), m = (c && member(c.memberId)) || {}, nk = P.nk;
  if (P.cho) return toast('⏳ Chưa tới ngày giao – chưa in được số tiền');
  const L = (a, v) => `<tr><td>${a}</td><td><b>${v}</b></td></tr>`, sh = S.owner || {};
  const html = `<div class="a4-hd"><div><b>${esc(b.shop || sh.shop || '')}</b>${sh.address ? `<div>Đ/c: ${esc(sh.address)}</div>` : ''}${b.chuPhone || sh.phone ? `<div>ĐT: ${esc(b.chuPhone || sh.phone)}</div>` : ''}</div><div style="text-align:right">Số: <b>${b.so}</b><div>Dây: <b>${esc(b.ma || '')} ${esc(b.ten)}</b></div></div></div>
    <h1>PHIẾU GIAO HỤI</h1><div class="a4-ng">Ngày ${nk.getDate()} tháng ${nk.getMonth() + 1} năm ${nk.getFullYear()}</div>
    <table class="a4-tt">${L('Họ tên người nhận:', esc(b.hv).toUpperCase() + (b.chan ? ` &nbsp;(chân ${b.chan})` : ''))}${L('Mã số:', esc(m.id ? maHV(m) : ''))}${L('Số điện thoại:', esc(b.hvPhone || m.phone || ''))}${L('CCCD:', esc(m.cccd || '……………………………'))}${L('Địa chỉ:', esc(m.diaChi || '……………………………………………………………'))}${m.nganHang ? L('Ngân hàng nhận:', esc(m.nganHang)) : ''}</table>
    <table class="a4-tt">${L('Dây hụi:', `${esc(b.ten)} – ${esc(b.loai || '')}`)}${L('Số tiền 1 kỳ:', money(P.gop))}${L('Hốt kỳ số:', `${b.k} / ${P.soKy}`)}${L('Ngày hốt:', fdate(P.ngayKhui))}${L('Thăm:', money(P.tham))}${P.ngG ? L('Ngày giao tiền:', fdate(P.ngG)) : ''}</table>
    <table class="a4-calc"><tr><th>Nội dung</th><th>Số lượng</th><th>Thành tiền</th></tr>
      <tr><td>Chân chết (đóng đủ)</td><td>${P.chet} × ${money(P.gop)}</td><td>${money(P.tienChet)}</td></tr>
      <tr><td>Chân sống (trừ thăm)</td><td>${P.songKhac} × ${money(P.gop - P.tham)}</td><td>${money(P.tienSong)}</td></tr>
      <tr><td colspan="2"><b>Tổng tiền hụi</b></td><td><b>${money(P.tong)}</b></td></tr>
      <tr><td colspan="2">Trừ tiền thảo</td><td>- ${money(P.thao)}</td></tr>${P.dan ? `<tr><td colspan="2">Trừ tiền dằn</td><td>- ${money(P.dan)}</td></tr>` : ''}${b.truDong ? `<tr><td colspan="2">Trừ tiền đóng hụi các dây</td><td>- ${money(b.truDong)}</td></tr>` : ''}
      <tr class="a4-tong"><td colspan="2">SỐ TIỀN GIAO</td><td>${money(b.giao - (b.truDong || 0))}</td></tr></table>
    <div class="a4-chu">Bằng chữ: <i>${docSo(b.giao - (b.truDong || 0))}${b.giao - (b.truDong || 0) < 0 ? ' (người nhận phải nộp thêm)' : ''}</i></div>
    <div class="a4-cam">Người nhận đã nhận đủ số tiền trên và cam kết tiếp tục đóng hụi đầy đủ ${P.soKy - b.k > 0 ? `${P.soKy - b.k} kỳ còn lại` : ''} đến khi mãn hụi.</div>
    <div class="a4-ky"><div><b>NGƯỜI NHẬN TIỀN</b><i>(Ký, ghi rõ họ tên)</i><span>${b.xnNhan ? `Đã xác nhận trên app ${fdate(b.xnNhan)}` : ''}</span><b>${esc(b.hv)}</b></div><div><b>NGƯỜI GIAO TIỀN</b><i>(Ký, ghi rõ họ tên)</i><span>${b.xnGiao ? `Đã xác nhận trên app ${fdate(b.xnGiao)}` : ''}</span><b>${esc(b.chu || sh.name || '')}</b></div></div>
    <div class="a4-ft">In từ App Chủ Hụi · ${fdate(new Date())} ${new Date().toTimeString().slice(0, 5)}</div>`;
  let box = document.getElementById('a4Box'); if (!box) { box = document.createElement('div'); box.id = 'a4Box'; document.body.appendChild(box); } box.innerHTML = html;
  document.body.classList.add('in-a4'); const xong = () => { document.body.classList.remove('in-a4'); window.removeEventListener('afterprint', xong); }; window.addEventListener('afterprint', xong);
  setTimeout(() => { window.print(); setTimeout(xong, 1500); }, 150); toast('🖨️ Chọn máy in, hoặc "Lưu dưới dạng PDF"'); };
R.phieu = (bid) => {
  const b = (S.bills || []).find(x => x.id === bid); if (!b) return R.home();
  const { d, ngG, cho, songKhac, chet, gop, tham, tienChet, tienSong, tong, thao, dan, ngayKhui, moHui, gioMo, soKy, khui, nk } = pgData(b);
  const I = (a, v, c = '') => `<div class="pg-i"><span>${a}</span><b class="${c}">${v}</b></div>`;
  const R2 = (a, v, c = '') => `<div class="pg-r ${c}"><span>${a}</span><b>${v}</b></div>`;
  const xong = b.xnGiao && b.xnNhan;
  return `${header('App Chủ Hụi', '🧾 Phiếu Giao Hụi', esc(b.ten) + ' · kỳ ' + b.k)}
  <div class="wrap narrow">${chotBanner(b)}<div class="pg" id="billBox">
    <div class="pg-title">PHIẾU GIAO HỤI</div>
    <div class="pg-day">${esc(b.ten).toUpperCase()}</div>
    <div class="pg-so">Số ${b.so} · ${esc(b.shop)}</div>
    ${b.huy ? `<div class="huy-banner">❌ PHIẾU ĐÃ HỦY – ${esc(b.hv)} nhường hốt cho <b>${esc(b.huy.cho)}</b><br><small>${fdate(b.huy.t)} ${ftime(b.huy.t).slice(0, 5)} · Lý do: ${esc(b.huy.ly || '—')}</small></div>` : ''}
    <div class="pg-box pg-info">
      <div class="pg-i pg-full"><span>Hụi viên:</span><b>${esc(b.hv).toUpperCase()}</b> <small>· chân ${b.chan}</small></div>
      ${I('Ngày mở hụi:', `${moHui ? fdate(moHui) : '—'} - ${gioMo}`)}${I('Số tiền:', money(gop))}
      ${I('Số kỳ hụi:', soKy)}${I('Khui:', esc(khui))}
      ${I('Ngày hốt:', `${fdate(ngayKhui)} - ${ftime(b.t).slice(0, 5)}`, 'c-blue')}${I('Kỳ hốt số:', b.k, 'c-blue')}
      ${I(/Đấu/.test(b.cach || '') ? 'Thăm đấu:' : 'Thăm kêu:', money(tham))}${ngG ? I('Ngày giao tiền:', fdate(ngG), 'c-red') : '<div></div>'}
      <div class="pg-i pg-full"><span>Ghi chú:</span><b>${esc(b.ghiChu || '')}${b.nhuongTu ? ` 🔁 Nhận nhường từ ${esc(b.nhuongTu)}${b.nhuongLy ? ' – ' + esc(b.nhuongLy) : ''}` : ''}${ngG ? `${b.ghiChu || b.nhuongTu ? '<br>' : ''}👑 Kỳ ${b.k}: người hốt được trừ kỳ này – không phải đóng` : ''}</b></div>
    </div>
    <div class="pg-box pg-calc">
      ${R2('SỐ CHÂN CHẾT', `${chet} x ${money(gop)} = ${money(tienChet)}`)}
      ${R2('SỐ CHÂN SỐNG', `${songKhac} x ${money(gop - tham)} = ${money(tienSong)}`)}
      ${cho ? '' : R2('TỔNG SỐ TIỀN HỤI', money(tong), 'pg-blue')}
      ${R2('TRỪ TIỀN ĐẦU THẢO', '- ' + money(thao))}${dan ? R2('TRỪ TIỀN DẰN' + (b.danGhi ? ` <small>(${esc(b.danGhi)})</small>` : ''), '- ' + money(dan)) : ''}
      ${cho ? R2('SỐ TIỀN CẦN GIAO', `⏳ Hiện vào ngày giao ${fdate(ngG)}`, 'pg-red') : R2('SỐ TIỀN CẦN GIAO', money(b.giao), 'pg-red pg-big')}
      <div class="pg-note">(${soKy - b.k > 0 ? `Cần đóng thêm ${soKy - b.k} kỳ là Mãn hụi.` : 'Kỳ cuối – Mãn hụi.'})</div>
    </div>
    <div class="pg-box pg-txt${xong ? '' : ' pg-wait'}">
      ${b.huy ? '<b>Phiếu đã hủy.</b>' : xong ? '<b>Đã giao đủ hụi.</b><br>Người nhận hụi đã nhận đủ tiền và có trách nhiệm đóng hụi đến mãn.' : cho ? `<b>⏳ Chờ giao tiền – ngày ${fdate(ngG)}.</b><br>Hụi viên còn lại đang góp kỳ ${b.k}. Tới ngày giao mới hiện số tiền và xác nhận giao / nhận.` : b.xnGiao ? '<b>Chủ hụi đã giao – chờ hụi viên bấm "Xác nhận nhận".</b><br>Bấm nhầm "Xác nhận giao" thì bấm ↩ Bỏ đã giao.' : '<b>Chưa giao hụi.</b><br>Chủ hụi bấm "Xác nhận giao", hụi viên bấm "Xác nhận nhận" khi đã nhận đủ tiền.'}
      <br>Xác nhận đã nhận tiền trên nhóm hụi và zalo xem như thay chữ ký.
    </div>
    <div class="pg-date">Ngày ${nk.getDate()} tháng ${nk.getMonth() + 1} năm ${nk.getFullYear()}</div>
    <div class="pg-sign">
      <div><b>Người nhận tiền</b><small>(ký, họ tên)</small>${b.xnNhan ? `<span class="pg-ok">✅ Đã nhận<br><small>${fdate(b.xnNhan)} ${ftime(b.xnNhan).slice(0, 5)}</small></span>` : b.huy || cho ? '<span class="pg-sp"></span>' : `<button class="btn btn-green btn-sm" onclick="xnBill('${b.id}','xnNhan')">✍️ Xác nhận nhận</button>`}<div class="pg-name">${esc(b.hv).toUpperCase()}</div></div>
      <div><b>Người giao tiền</b><small>(ký, họ tên)</small>${b.xnGiao ? `<span class="pg-ok">✅ Đã giao<br><small>${fdate(b.xnGiao)} ${ftime(b.xnGiao).slice(0, 5)}</small></span>${window.HV ? '' : `<button class="btn btn-white btn-sm pg-bo" onclick="boGiaoBill('${b.id}')">↩ Bỏ đã giao</button>`}` : b.huy || cho ? '<span class="pg-sp"></span>' : `<button class="btn btn-pink btn-sm" onclick="xnBill('${b.id}','xnGiao')">✍️ Xác nhận giao</button>`}<div class="pg-name">${esc(b.shop).toUpperCase()}</div></div>
    </div>
    <div id="pgMore">
      ${b.quyDinh ? `<div class="pg-box"><b>📜 Nội quy dây hụi</b>${esc(b.quyDinh).split('\n').map(l => `<div style="font-size:13px;font-weight:600">• ${l}</div>`).join('')}</div>` : ''}
      <div class="pg-note">📲 Đã gửi đến App Hụi Viên của ${esc(b.hv)} · 🔒 Phiếu lưu cố định, sửa dây không làm thay đổi phiếu này</div>
    </div>
  </div>
  ${coTheNhuong(b) ? `<button class="btn btn-white mt" style="width:100%" onclick="nhuongHot('${b.id}')">🔁 Sửa người hốt (người trúng nhường)</button>` : ''}
  <div class="row mt" style="gap:8px;justify-content:center"><button class="btn btn-white btn-sm" onclick="inA4('${b.id}')">🖨️ In A4</button><button class="btn btn-white btn-sm" onclick="soon('Gửi tin nhắn')">✉️ Tin nhắn</button><button class="btn btn-blue btn-sm" style="background:#0068ff;color:#fff" onclick="guiZalo('${b.id}')">💬 Gửi Zalo</button></div>
  <div class="bottom-bar footer-actions"><button class="btn btn-white" onclick="go('#/day/${b.dayId}')">↩ Về dây</button><button class="btn btn-white" onclick="guiZalo('${b.id}',1)">🖼️ Lưu hình</button></div></div>`;
};
// Gửi phiếu qua Zalo: mở bảng chia sẻ của điện thoại (chọn Zalo); máy không hỗ trợ thì chép nội dung để dán vào Zalo
/* ---- Phiếu sang chân ---- */
function sangRows(x) {
  return { info: [['Dây hụi:', x.ten], ['Chân số:', String(x.stt)], ['Tiền hụi / kỳ:', money(x.tienKy)], ['Số kỳ còn lại:', `${x.kyCon} / ${x.soKy}`], ['Ngày pass:', fdate(x.tPass)], ['Ngày sang:', `${fdate(x.t)} - ${ftime(x.t).slice(0, 5)}`]],
    tien: [['CHÂN ĐÃ GÓP', money(x.gop)], ['TRỪ TIỀN THẢO', '- ' + money(x.thao)], [`TRỪ ${x.pctRate}% TIỀN ĐÃ GÓP`, '- ' + money(x.pct)], ['HOÀN LẠI NGƯỜI CŨ', money(x.hoan), '#d81b60'], ['GIÁ SANG (NGƯỜI MỚI TRẢ)', money(x.gia), '#2a3cc7'], ['CHỦ HỤI CÒN LẠI', money(x.gia - x.hoan), '#1b8a3a']] };
}
const sangTxt = x => `Chân ${x.stt} ${/^dây/i.test(x.ten) ? x.ten : 'dây ' + x.ten} của ${x.tu} bị pass do đóng trễ${x.soTre ? ' ' + x.soTre + ' lần' : ''}, được sang cho ${x.cho}. Người nhận chân tiếp tục đóng ${x.kyCon} kỳ còn lại (${money(x.tienKy)}/kỳ) và được quyền hốt như chân sống. Tiền phạt trễ của người cũ tính riêng, không trừ vào tiền hoàn.`;
R.sang = (id) => {
  const x = (S.sangs || []).find(y => y.id === id); if (!x) return R.home(); const { info, tien } = sangRows(x); const d = day(x.dayId);
  return `${header('App Chủ Hụi', '🔁 Phiếu Sang Chân', esc(x.ten) + ' · chân ' + x.stt)}
  <div class="wrap narrow"><div class="pg" id="billBox">
    <div class="pg-title">PHIẾU SANG CHÂN HỤI</div>
    <div class="pg-day">${esc(x.ten).toUpperCase()}</div>
    <div class="pg-so">Số ${x.so} · ${esc(x.shop)}</div>
    <div class="pg-box pg-info">
      <div class="pg-i pg-full"><span>Người bị pass:</span><b>${esc(x.tu).toUpperCase()}</b> <small>· ${esc(x.tuPhone || '')}</small></div>
      <div class="pg-i pg-full"><span>Người nhận chân:</span><b class="c-blue">${esc(x.cho).toUpperCase()}</b> <small>· ${esc(x.choPhone || '')}</small></div>
      ${info.map(([a, v]) => `<div class="pg-i"><span>${a}</span><b>${esc(v)}</b></div>`).join('')}
    </div>
    <div class="pg-box">${tien.map(([a, v, c]) => `<div class="pg-r"><span${c ? ` style="color:${c}"` : ''}>${a}</span><b${c ? ` style="color:${c}"` : ''}>${v}</b></div>`).join('')}</div>
    <div class="pg-txt">${esc(sangTxt(x))}</div>
    <div class="pg-date">Ngày ${new Date(x.t).getDate()} tháng ${new Date(x.t).getMonth() + 1} năm ${new Date(x.t).getFullYear()}</div>
    <div class="pg-sign" style="grid-template-columns:repeat(3,1fr)">${[['Người sang chân', x.tu], ['Người nhận chân', x.cho], ['Chủ hụi', x.shop]].map(([a, n]) => `<div style="justify-content:space-between"><div><b>${a}</b><br><small>(ký, họ tên)</small></div><div class="pg-sp"></div><div class="pg-name">${esc(n)}</div></div>`).join('')}</div>
  </div>
  <div class="grid g2 mt"><button class="btn btn-pink" onclick="guiSang('${x.id}')">💬 Gửi Zalo</button><button class="btn btn-white" onclick="guiSang('${x.id}',1)">🖼️ Lưu hình</button></div>
  <div class="grid mt"><button class="btn btn-white" onclick="go('#/day/${x.dayId}')">↩ Về dây</button></div></div>`;
};
async function sangCanvas(x) {
  try { await document.fonts.ready; } catch (e) {}
  const W = 1080, F = "Nunito, sans-serif", FB = "'Baloo 2', Nunito, sans-serif"; const { info, tien } = sangRows(x);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = 2200; const g = cv.getContext('2d');
  const LM = leMau(); if (LM) LM.nen(g, W, cv.height); else { const bg = g.createLinearGradient(0, 0, W, cv.height); bg.addColorStop(0, '#f3e6ff'); bg.addColorStop(.5, '#ffe3f1'); bg.addColorStop(1, '#e6f0ff'); g.fillStyle = bg; g.fillRect(0, 0, W, cv.height); }
  const box = (y, h) => { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.roundRect(50, y, W - 100, h, 28); g.fill(); };
  const wrap = (t, x0, y, mw, lh, font, color) => { g.font = font; g.fillStyle = color; let line = ''; t.split(' ').forEach(w => { const tt = line ? line + ' ' + w : w; if (g.measureText(tt).width > mw && line) { g.fillText(line, x0, y); y += lh; line = w; } else line = tt; }); if (line) { g.fillText(line, x0, y); y += lh; } return y; };
  const fit = (t, mw, wgt, fs) => { do { g.font = `${wgt} ${fs}px ${F}`; } while (g.measureText(t).width > mw && --fs > 18); };
  g.textAlign = 'center'; let y = 120; const tg = g.createLinearGradient(160, 0, 920, 0); tg.addColorStop(0, '#8e2de2'); tg.addColorStop(1, '#e94fa1'); if (LM) { g.shadowColor = LM.sang ? 'transparent' : 'rgba(0,0,0,.35)'; g.shadowBlur = 8; } g.fillStyle = LM ? LM.mau : tg; g.font = `800 80px ${FB}`; g.fillText('PHIẾU SANG CHÂN HỤI', W / 2, y);
  y += 70; g.fillStyle = LM ? LM.mau : '#2b1546'; g.font = `800 50px ${FB}`; g.fillText(x.ten.toUpperCase(), W / 2, y);
  y += 46; g.fillStyle = LM ? LM.mau : '#8a6aaa'; g.font = `700 30px ${F}`; g.fillText(`Số ${x.so} · ${x.shop}`, W / 2, y); g.shadowBlur = 0; y = leChu(g, W, y, LM, F);
  y += 40; const ih = 2 * 80 + 3 * 80 + 50; box(y, ih); let yy = y + 66; g.textAlign = 'left';
  [['Người bị pass:', `${x.tu.toUpperCase()} · ${x.tuPhone || ''}`, '#1d1030'], ['Người nhận chân:', `${x.cho.toUpperCase()} · ${x.choPhone || ''}`, '#2a3cc7']].forEach(([a, v, c]) => { g.font = `600 32px ${F}`; g.fillStyle = '#3d2b55'; g.fillText(a, 90, yy); const aw = g.measureText(a).width + 14; fit(v, W - 180 - aw, 800, 34); g.fillStyle = c; g.fillText(v, 90 + aw, yy); yy += 80; });
  for (let r = 0; r < 3; r++) { [0, 1].forEach(cI => { const [a, v] = info[r * 2 + cI], x0 = cI ? W / 2 + 10 : 90, mw = W / 2 - 110; g.font = `600 30px ${F}`; g.fillStyle = '#3d2b55'; g.fillText(a, x0, yy); const aw = g.measureText(a).width + 10; fit(v, mw - aw, 800, 30); g.fillStyle = '#1d1030'; g.fillText(v, x0 + aw, yy); }); yy += 80; }
  y += ih + 30; const th = tien.length * 86 + 40; box(y, th); yy = y + 70;
  tien.forEach(([a, v, c], i) => { g.textAlign = 'left'; g.font = `800 32px ${F}`; g.fillStyle = c || '#1d1030'; g.fillText(a, 90, yy); g.textAlign = 'right'; g.font = c ? `800 42px ${F}` : `800 32px ${F}`; g.fillText(v, W - 90, yy); if (i < tien.length - 1) { g.strokeStyle = '#eee3f5'; g.lineWidth = 2; g.beginPath(); g.moveTo(90, yy + 28); g.lineTo(W - 90, yy + 28); g.stroke(); } yy += 86; });
  y += th + 30; g.textAlign = 'left'; g.font = `700 30px ${F}`; let ln = 1, t2 = ''; sangTxt(x).split(' ').forEach(w => { const tt = t2 ? t2 + ' ' + w : w; if (g.measureText(tt).width > W - 180) { ln++; t2 = w; } else t2 = tt; });
  const nh = ln * 44 + 50; box(y, nh); wrap(sangTxt(x), 90, y + 56, W - 180, 44, `700 30px ${F}`, '#1d1030');
  y += nh + 60; if (LM) box(y - 50, 330); const t = new Date(x.t); g.textAlign = 'right'; g.font = `600 30px ${F}`; g.fillStyle = '#3d2b55'; g.fillText(`Ngày ${t.getDate()} tháng ${t.getMonth() + 1} năm ${t.getFullYear()}`, W - 70, y);
  y += 60; g.textAlign = 'center'; [[W / 6, 'Người sang chân', x.tu], [W / 2, 'Người nhận chân', x.cho], [W * 5 / 6, 'Chủ hụi', x.shop]].forEach(([x0, a, n]) => { g.font = `800 32px ${F}`; g.fillStyle = '#5b2a86'; g.fillText(a, x0, y); g.font = `600 26px ${F}`; g.fillStyle = '#6b5a80'; g.fillText('(ký, họ tên)', x0, y + 38); fit(n, W / 3 - 30, 800, 30); g.fillStyle = '#1d1030'; g.fillText(n, x0, y + 170); });
  const h = y + (LM ? 250 : 220); const out = document.createElement('canvas'); out.width = W; out.height = h; out.getContext('2d').drawImage(cv, 0, 0); return out;
}
window.guiSang = async (id, chiLuu) => {
  const x = S.sangs.find(y => y.id === id); toast('🖼️ Đang tạo hình phiếu...');
  const cv = leKhung(await sangCanvas(x), { info: false }); const blob = await new Promise(r => cv.toBlob(r, 'image/png')); const file = new File([blob], `phieu-sang-chan-${x.so}.png`, { type: 'image/png' });
  if (!chiLuu && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Phiếu sang chân ' + x.so }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
  toast(chiLuu ? '🖼️ Đã lưu hình phiếu' : '🖼️ Đã lưu hình phiếu – mở Zalo, chọn hình vừa lưu để gửi');
};
/* ---- Mã QR thu hụi (chủ hụi tải hình QR từ app ngân hàng) ---- */
/* ===== 💳 VIETQR: mã QR chuyển khoản tự tạo – quét ra sẵn số tiền + nội dung (chuẩn NAPAS 247) ===== */
const BANK_BIN = { mb: 970422, mbbank: 970422, quandoi: 970422, vietcombank: 970436, vcb: 970436, ngoaithuong: 970436, techcombank: 970407, tcb: 970407, kythuong: 970407, vietinbank: 970415, ctg: 970415, congthuong: 970415, bidv: 970418, dautu: 970418, agribank: 970405, nongnghiep: 970405, acb: 970416, achau: 970416, vpbank: 970432, vp: 970432, tpbank: 970423, tienphong: 970423, sacombank: 970403, stb: 970403, msb: 970426, maritime: 970426, hanghai: 970426, vib: 970441, quocte: 970441, shb: 970443, hdbank: 970437, hd: 970437, ocb: 970448, phuongdong: 970448, seabank: 970440, eximbank: 970431, exim: 970431, lpbank: 970449, lienviet: 970449, lienvietpostbank: 970449, namabank: 970428, nama: 970428, bacabank: 970409, baca: 970409, abbank: 970425, ab: 970425, vietabank: 970427, pvcombank: 970412, pvcb: 970412, kienlongbank: 970452, kienlong: 970452, klb: 970452, baovietbank: 970438, baoviet: 970438, scb: 970429, saigon: 970429, ncb: 970419, quocdan: 970419, bvbank: 970454, vietcapital: 970454, banviet: 970454, saigonbank: 970400, pgbank: 970430, oceanbank: 970414, gpbank: 970408, vietbank: 970433, dongabank: 970406, donga: 970406, cake: 546034, ubank: 546035, timo: 963388, shinhan: 970424, shinhanbank: 970424, woori: 970457, wooribank: 970457, cimb: 422589, publicbank: 970439, uob: 970458, hsbc: 458761, kbank: 668888 };
const khongDau = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const BANK_LIST = [['Techcombank', 'Ngân hàng TMCP Kỹ thương Việt Nam', 970407], ['MB', 'Ngân hàng TMCP Quân Đội', 970422], ['Vietcombank', 'Ngân hàng TMCP Ngoại thương Việt Nam', 970436], ['VietinBank', 'Ngân hàng TMCP Công thương Việt Nam', 970415], ['BIDV', 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam', 970418], ['Agribank', 'Ngân hàng Nông nghiệp và Phát triển Nông thôn', 970405], ['ACB', 'Ngân hàng TMCP Á Châu', 970416], ['TPBank', 'Ngân hàng TMCP Tiên Phong', 970423], ['Sacombank', 'Ngân hàng TMCP Sài Gòn Thương Tín', 970403], ['VPBank', 'Ngân hàng TMCP Việt Nam Thịnh Vượng', 970432], ['VIB', 'Ngân hàng TMCP Quốc tế Việt Nam', 970441], ['MSB', 'Ngân hàng TMCP Hàng Hải Việt Nam', 970426], ['SHB', 'Ngân hàng TMCP Sài Gòn – Hà Nội', 970443], ['HDBank', 'Ngân hàng TMCP Phát triển TP.HCM', 970437], ['OCB', 'Ngân hàng TMCP Phương Đông', 970448], ['SeABank', 'Ngân hàng TMCP Đông Nam Á', 970440], ['Eximbank', 'Ngân hàng TMCP Xuất Nhập khẩu Việt Nam', 970431], ['LPBank', 'Ngân hàng TMCP Lộc Phát Việt Nam', 970449], ['Nam A Bank', 'Ngân hàng TMCP Nam Á', 970428], ['Bac A Bank', 'Ngân hàng TMCP Bắc Á', 970409], ['ABBANK', 'Ngân hàng TMCP An Bình', 970425], ['VietABank', 'Ngân hàng TMCP Việt Á', 970427], ['PVcomBank', 'Ngân hàng TMCP Đại Chúng Việt Nam', 970412], ['KienlongBank', 'Ngân hàng TMCP Kiên Long', 970452], ['BaoViet Bank', 'Ngân hàng TMCP Bảo Việt', 970438], ['SCB', 'Ngân hàng TMCP Sài Gòn', 970429], ['NCB', 'Ngân hàng TMCP Quốc Dân', 970419], ['BVBank', 'Ngân hàng TMCP Bản Việt', 970454], ['Saigonbank', 'Ngân hàng TMCP Sài Gòn Công Thương', 970400], ['PGBank', 'Ngân hàng TMCP Thịnh Vượng và Phát triển', 970430], ['VietBank', 'Ngân hàng TMCP Việt Nam Thương Tín', 970433], ['OceanBank', 'Ngân hàng TM TNHH MTV Đại Dương', 970414], ['GPBank', 'Ngân hàng TM TNHH MTV Dầu Khí Toàn Cầu', 970408], ['DongA Bank', 'Ngân hàng TMCP Đông Á', 970406], ['Cake', 'Ngân hàng số Cake by VPBank', 546034], ['Ubank', 'Ngân hàng số Ubank by VPBank', 546035], ['Timo', 'Ngân hàng số Timo by Bản Việt', 963388], ['Shinhan Bank', 'Ngân hàng TNHH MTV Shinhan Việt Nam', 970424], ['Woori Bank', 'Ngân hàng TNHH MTV Woori Việt Nam', 970457], ['Public Bank', 'Ngân hàng TNHH MTV Public Việt Nam', 970439], ['UOB', 'Ngân hàng United Overseas Bank Việt Nam', 970458], ['CIMB', 'Ngân hàng TNHH MTV CIMB Việt Nam', 422589], ['HSBC', 'Ngân hàng TNHH MTV HSBC Việt Nam', 458761]];
window.chonBank = el => { document.getElementById('bkPick')?.remove(); const o = document.createElement('div'); o.id = 'bkPick'; o.className = 'bk-pick';
  const ds = q => { q = khongDau(q).toLowerCase(); return BANK_LIST.filter(([a, f]) => !q || khongDau(a + ' ' + f).toLowerCase().includes(q)).map(([a, f]) => `<div class="bk-it${el.value === a ? ' on' : ''}" data-b="${a}"><span class="bk-ic">🏦</span><div><b>${a}</b><small>${f}</small></div></div>`).join('') || '<div class="f-note" style="padding:14px">Không tìm thấy</div>'; };
  o.innerHTML = `<div class="bk-box"><div class="bk-hd"><button class="bk-x">✕</button><b>Chọn ngân hàng</b></div><input class="inp bk-q" placeholder="🔍 Tìm ngân hàng… (VD: MB, Vietcom)"><div class="bk-ls">${ds('')}</div></div>`;
  document.body.appendChild(o); const q = o.querySelector('.bk-q'), ls = o.querySelector('.bk-ls'); q.oninput = () => ls.innerHTML = ds(q.value);
  o.onclick = e => { const it = e.target.closest('.bk-it'); if (it) { el.value = it.dataset.b; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); const nt = el.parentElement.querySelector('.bk-ok'); if (nt) nt.innerHTML = '✔ Bill tự tạo <b>mã QR có sẵn số tiền + nội dung</b>'; o.remove(); } else if (e.target === o || e.target.closest('.bk-x')) o.remove(); }; };
const bankInp = (id, v, extra = '') => `<input class="inp bk-inp" id="${id}" value="${esc(v || '')}" readonly placeholder="👆 Bấm để chọn ngân hàng" onclick="chonBank(this)" ${extra}>`;
const bankBin = b => { if (!b) return 0; if (b.bin) return +b.bin; const L = BANK_LIST.find(x => x[0] === String(b.bank || '').trim()); if (L) return L[2]; const k = khongDau(b.bank).toLowerCase().replace(/ngan hang|bank\b|tmcp|thuong mai co phan/g, ' ').replace(/[^a-z0-9]/g, ''); return BANK_BIN[k] || BANK_BIN[k + 'bank'] || BANK_BIN[khongDau(b.bank).toLowerCase().replace(/[^a-z0-9]/g, '')] || 0; };
function vietQR(b, tien, nd) { const bin = bankBin(b), no = String((b && b.no) || '').replace(/[^0-9A-Za-z]/g, ''); if (!bin || !no) return '';
  const f = (id, v) => id + String(v.length).padStart(2, '0') + v; nd = khongDau(nd).toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 50);
  let p = f('00', '01') + f('01', tien > 0 ? '12' : '11') + f('38', f('00', 'A000000727') + f('01', f('00', String(bin)) + f('01', no)) + f('02', 'QRIBFTTA')) + f('53', '704') + (tien > 0 ? f('54', String(Math.round(tien))) : '') + f('58', 'VN') + (nd ? f('62', f('08', nd)) : '') + '6304';
  let c = 0xFFFF; for (let i = 0; i < p.length; i++) { c ^= p.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; }
  return p + c.toString(16).toUpperCase().padStart(4, '0'); }
let QRLIB = null; const loadQR = () => QRLIB || (QRLIB = new Promise(r => { if (window.qrcode) return r(); const e = document.createElement('script'); e.src = 'lib/qrcode.js'; e.onload = r; e.onerror = r; document.head.appendChild(e); }));
loadQR().then(() => { if (/#\/bill\//.test(location.hash) && window.render) render(); });
function vqrImg(b, tien, nd, px = 240) { const data = vietQR(b, tien, nd); if (!data || !window.qrcode) return ''; const q = qrcode(0, 'M'); q.addData(data); q.make();
  const n = q.getModuleCount(), m = 2, cs = Math.max(4, Math.ceil(px * 2 / (n + m * 2))), cv = document.createElement('canvas'); cv.width = cv.height = (n + m * 2) * cs; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#000';
  for (let r = 0; r < n; r++) for (let c2 = 0; c2 < n; c2++) if (q.isDark(r, c2)) g.fillRect((c2 + m) * cs, (r + m) * cs, cs, cs); return cv.toDataURL('image/png'); }
const ndDong = m => (khongDau((m && m.name) || '').toUpperCase().replace(/[^A-Z0-9 ]/g, '').replace(/\s+/g, ' ').trim() + ' DONG HUI ' + fdate(new Date()).slice(0, 5).replace('/', ' ')).trim(); // vd: CA CON DONG HUI 31 12 (ngày đóng)
const tenBill = m => `Bill-hui-${khongDau(m.name).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '')}-ngay-${fdate(new Date()).replace(/\//g, '-')}.png`, tdBill = m => `Bill đóng hụi ${m.name} – ngày ${fdate(new Date())}`;
const bankOf = d => (d && S.banks.find(b => b.id === d.bankId)) || S.banks.find(b => b.def) || S.banks[0];
const qrHtml = (b, w = 200, caiDat) => caiDat && !(b && b.qr) ? '<div class="f-note">Chưa có mã QR</div>' : b && b.qr ? `<img src="${b.qr}" style="width:${w}px;max-width:100%;border-radius:14px;background:#fff;padding:6px">` : `<div class="f-note" style="max-width:${w}px;margin:auto">Chưa có mã QR – vào <a style="color:#1a1a1a;cursor:pointer" onclick="closeModal();go('#/settings')">Cài đặt</a> để tải hình QR ngân hàng.</div>`;
window.moQR = (dayId, tien, noiDung) => {
  const d = day(dayId), b = bankOf(d), vq = vqrImg(b, tien || 0, noiDung || d.ten);
  modal(`${cardH('📱', 'Mã QR thu hụi')}
    <div style="text-align:center">${vq ? `<img src="${vq}" style="width:240px;max-width:100%;border-radius:12px;image-rendering:pixelated">` : qrHtml(b, 240)}<div class="pill-note mt" style="font-size:17px">🏦 ${esc(b.bank)}<br>${esc(b.holder)}<br><b style="font-size:20px">${esc(b.no)}</b></div>
    ${tien ? `<div class="mt" style="font-weight:800;font-size:20px">Số tiền: <span class="c-red">${money(tien)}</span></div>` : ''}<div class="f-note">Nội dung CK: <b>${esc(noiDung || 'Tên + kỳ + ' + d.ten)}</b></div></div>
    <div class="grid g2 mt">${vq || b.qr ? `<button class="btn btn-pink" onclick="guiQR('${b.id}',${tien || 0},'${esc((noiDung || d.ten).replace(/'/g, ''))}')">💬 Gửi Zalo</button>` : ''}<button class="btn btn-white" onclick="closeModal()">Đóng</button></div>`);
};
window.guiQR = async (bid, tien, nd) => {
  const b = S.banks.find(x => x.id === bid), vq = vqrImg(b, tien || 0, nd); const blob = await (await fetch(vq || b.qr)).blob(); const file = new File([blob], 'ma-qr-thu-hui.' + (blob.type.includes('png') ? 'png' : 'jpg'), { type: blob.type });
  const text = `🏦 ${b.bank} – ${b.holder} – STK ${b.no}${tien ? `\nSố tiền: ${money(tien)}` : ''}\nNội dung: ${nd}`;
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text, title: 'Mã QR thu hụi' }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
  try { await navigator.clipboard.writeText(text); } catch (e) {} toast('🖼️ Đã lưu hình QR – mở Zalo, chọn hình để gửi');
};
function syncBanks() { S.banks.forEach((b, i) => { const g = k => $(`#bk_${k}_${i}`); if (!g('bank')) return; b.bank = g('bank').value; b.no = g('no').value; b.holder = g('holder').value; b.def = !!g('def').checked; }); }
window.upQR = (i, inp) => { const f = inp.files && inp.files[0]; if (!f) return; const rd = new FileReader();
  rd.onload = () => { const im = new Image(); im.onload = () => { const m = Math.min(1, 700 / Math.max(im.width, im.height)); const cv = document.createElement('canvas'); cv.width = Math.round(im.width * m); cv.height = Math.round(im.height * m); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height);
    syncBanks(); S.banks[i].qr = cv.toDataURL('image/jpeg', 0.92); try { save(); toast('✔ Đã lưu mã QR'); } catch (e) { delete S.banks[i].qr; toast('⚠️ Hình quá lớn, thử hình khác'); } render(); }; im.src = rd.result; }; rd.readAsDataURL(f); };
window.xoaQR = i => { syncBanks(); delete S.banks[i].qr; save(); render(); toast('Đã xóa mã QR'); };
window.themBank = () => { syncBanks(); S.banks.push({ id: uid('b'), bank: '', no: '', holder: '', def: false }); render(); };
window.xoaBank = i => { syncBanks(); if (S.banks.length < 2) return toast('Cần ít nhất 1 tài khoản'); const [b] = S.banks.splice(i, 1); if (b.def) S.banks[0].def = true; save(); render(); };
window.guiZalo = async (bid, chiLuu) => {
  const b = S.bills.find(x => x.id === bid); toast('🖼️ Đang tạo hình phiếu...');
  const cv = leKhung(await billCanvas(b), { info: false }); const blob = await new Promise(r => cv.toBlob(r, 'image/png')); const file = new File([blob], `phieu-giao-hui-${b.so}.png`, { type: 'image/png' });
  if (!chiLuu && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Phiếu giao hụi ' + b.so }); if (chotMoi() && chotLT.id === b.dayId && S.kys.length > chotLT.n && location.hash === '#/phieu/' + b.id) setTimeout(chotTiep, 500); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
  toast(chiLuu ? '🖼️ Đã lưu hình phiếu' : '🖼️ Đã lưu hình phiếu – mở Zalo, chọn hình vừa lưu để gửi');
};
// Sửa người hốt / nhường hốt: áp dụng mọi loại dây, chỉ kỳ hốt gần nhất và khi phiếu chưa xác nhận giao/nhận
window.xoaKy = (dayId, k) => { const d = day(dayId), done = d ? doneKy(S, d) : 0; if (!d || !kyOf(S, dayId, k)) return toast('⚠️ Kỳ này chưa khui');
  const ks = S.kys.filter(x => x.dayId === dayId && x.k >= k).sort((a, b) => a.k - b.k), bs = (S.bills || []).filter(x => x.dayId === dayId && x.k >= k && !x.huy), daG = bs.filter(x => x.xnGiao);
  const ai = ks.map(x => `kỳ ${x.k}: ${memberName(S.chans.find(c => c.id === x.chanId)) || '?'}`).join(', ');
  askConfirm(`${ks.length > 1 ? `Kỳ ${k} không phải kỳ mới nhất – sẽ xóa luôn các kỳ sau, tức xóa kỳ ${k} đến kỳ ${done}` : `Xóa kỳ ${k}`} của dây ${d.ten} (${ai})? Các kỳ này trở về chưa khui${bs.length ? `, ${bs.length} phiếu giao hụi bị hủy` + (daG.length ? ` (${daG.length} phiếu ĐÃ GIAO – nhớ thu lại tiền nếu cần)` : '') : ''}. Tiền hụi viên đã đóng vẫn giữ nguyên${daG.some(x => x.truHot) ? ' (riêng phần đã trừ vào tiền hốt sẽ được hoàn lại – các dây đó trở về chưa đóng)' : ''}.`, () => {
    S.kys = S.kys.filter(x => !ks.includes(x)); const t = new Date().toISOString(); bs.forEach(b => b.huy = t);
    const tT = new Set(bs.filter(b => b.truHot && b.xnGiao).map(b => b.xnGiao)), nT = S.pays.filter(p => p.note === 'Trừ vào tiền hốt' && tT.has(p.t)).length; // giao có trừ tiền đóng → hoàn lại các lần đóng đã trừ
    if (nT) { S.pays = S.pays.filter(p => !(p.note === 'Trừ vào tiền hốt' && tT.has(p.t))); (S.bills || []).forEach(x => { if (!x.huy && x.truHot && tT.has(x.xnGiao)) { x.xnGiao = null; x.xnNhan = null; delete x.truHot; delete x.truDong; } }); }
    log('Xóa kỳ', `${d.ten} – ${ai}${nT ? ` – hoàn ${nT} lần đóng đã trừ vào tiền hốt` : ''}`); save(); render(); toast(`🗑️ Đã xóa ${ks.length > 1 ? `kỳ ${k}–${done}` : 'kỳ ' + k} – dây ${d.ten}`); }); };
const billOfKy = (dayId, k) => (S.bills || []).find(x => x.dayId === dayId && x.k === k && !x.huy);
function coTheSua(dayId, k) { const d = day(dayId); if (!d || !k || k !== doneKy(S, d)) return false; const b = billOfKy(dayId, k); return !b || (!b.xnGiao && !b.xnNhan); }
function coTheNhuong(b) { return coTheSua(b.dayId, b.k); }
window.nhuongHot = bid => { const b = S.bills.find(x => x.id === bid); suaNguoiHot(b.dayId, b.k); };
window.suaNguoiHot = (dayId, k) => { const d = day(dayId); const ky = kyOf(S, dayId, k); if (!coTheSua(dayId, k)) return toast('🔒 Kỳ này đã xác nhận giao/nhận – không sửa được');
  const oldC = S.chans.find(c => c.id === ky.chanId);
  const cands = daysChans(S, dayId).filter(c => c.id !== ky.chanId && (!wonKy(S, c) || wonKy(S, c) > k));
  modal(`${cardH('🔁', 'Sửa người hốt kỳ ' + k)}<div class="f-note" style="margin:0 0 6px">Người hốt hiện tại: <b>${esc(memberName(oldC))}</b> (chân ${oldC.stt}). Nếu người trúng không lấy, nhường cho người khác – người nhường vẫn giữ chân sống. Phiếu cũ bị xóa, tạo phiếu mới.</div>
    <div class="field"><label>Người hốt mới</label><select class="inp" id="nh_c"><option value="">— Chọn chân sống —</option>${cands.map(c => `<option value="${c.id}">Chân ${c.stt} – ${esc(memberName(c))}</option>`).join('')}</select></div>
    <div class="field"><label>Lý do</label><input class="inp" id="nh_ly" placeholder="VD: người trúng chưa cần tiền, nhường lại"></div>
    <label class="chk"><input type="checkbox" id="nh_ok"> ${esc(memberName(oldC))} đồng ý nhường</label>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" onclick="doNhuong('${dayId}',${k})">✔ Xác nhận nhường</button></div>`); };
window.doNhuong = (dayId, k) => { const d = day(dayId); const ky = kyOf(S, dayId, k);
  const cid = $('#nh_c').value, ly = $('#nh_ly').value.trim(); if (!cid) return toast('⚠️ Chọn người hốt mới'); if (!$('#nh_ok').checked) return toast('⚠️ Cần người trúng đồng ý nhường');
  const oldC = S.chans.find(c => c.id === ky.chanId), newC = S.chans.find(c => c.id === cid); const old = billOfKy(dayId, k);
  ky.nhuong = (ky.nhuong || []).concat([{ tu: oldC.id, sang: cid, ly, t: new Date().toISOString() }]); ky.chanId = cid;
  if (old) S.bills = S.bills.filter(x => x.id !== old.id);
  log('Nhường hốt', `${d.ten} – kỳ ${k} – ${memberName(oldC)} (chân ${oldC.stt}) nhường cho ${memberName(newC)} (chân ${newC.stt}) – lý do: ${ly || '—'}${old ? ` – đã xóa phiếu cũ ${old.so}` : ''}`);
  closeModal(); delete hotState[dayId]; makeBill(d, ky, { nhuongTu: memberName(oldC), nhuongLy: ly }); save(); toast(`🔁 Đã đổi người hốt: ${memberName(newC)} – tạo phiếu mới`); render(); };
// HK1: đổi người nhận khi đã giao
window.doiNguoiNhanHK1 = id => { const d = day(id); const oldC = S.chans.find(c => c.id === d.nguoiNhan);
  modal(`${cardH('🔁', 'Đổi người nhận HK1')}<div class="f-note" style="margin:0 0 6px">Người nhận hiện tại: <b>${esc(memberName(oldC))}</b>.</div>
    <div class="field"><label>Người nhận mới</label><select class="inp" id="nh_c"><option value="">— Chọn —</option>${daysChans(S, id).filter(c => c.id !== d.nguoiNhan).map(c => `<option value="${c.id}">Chân ${c.stt} – ${esc(memberName(c))}</option>`).join('')}</select></div>
    <div class="field"><label>Lý do</label><input class="inp" id="nh_ly"></div><label class="chk"><input type="checkbox" id="nh_ok"> ${esc(memberName(oldC))} đồng ý nhường</label>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" onclick="doDoiHK1('${id}')">✔ Xác nhận</button></div>`); };
window.doDoiHK1 = id => { const d = day(id); const cid = $('#nh_c').value, ly = $('#nh_ly').value.trim(); if (!cid) return toast('⚠️ Chọn người nhận mới'); if (!$('#nh_ok').checked) return toast('⚠️ Cần người nhận cũ đồng ý');
  const oldC = S.chans.find(c => c.id === d.nguoiNhan), newC = S.chans.find(c => c.id === cid); d.nguoiNhan = cid; d.ngayGiao = new Date().toISOString();
  log('Đổi người nhận HK1', `${d.ten} – ${memberName(oldC)} nhường cho ${memberName(newC)} – lý do: ${ly || '—'}`); save(); closeModal(); toast('🔁 Đã đổi người nhận'); render(); };
window.xnBill = (bid, f) => { const b = S.bills.find(x => x.id === bid); askConfirm(f === 'xnGiao' ? `Chủ hụi xác nhận đã giao ${money(b.giao)} cho ${b.hv}?` : `${b.hv} xác nhận đã nhận ${money(b.giao)}?`, () => {
  b[f] = new Date().toISOString(); log(f === 'xnGiao' ? 'Xác nhận giao hụi' : 'Xác nhận nhận hụi', `${b.ten} – ${b.so} – ${b.hv} – ${money(b.giao)}`); save(); render(); if ($('.nh-tabs')) xemNhac(); toast('✔ Đã xác nhận – lưu lịch sử'); }); };

/* ---- Vòng quay ---- */
let wheelState = {};
const WHEEL_COLORS = ['#ffd1e8', '#fff3b8', '#cfe8ff', '#e6d4ff', '#d5f5dc', '#ffe0c7'];
R.wheel = (id) => {
  const d = day(id); const done = doneKy(S, d); const k = done + 1; const chans = daysChans(S, id);
  const song = chans.filter(c => !wonKy(S, c));
  if (!wheelState[id] && gopDau(d)) wheelState[id] = { mode: 2, reg: new Set(), result: null, rot: 0, dau: true };
  if (!wheelState[id]) { const dk = dkList(id, k).filter(c => song.some(x => x.id === c)); wheelState[id] = { mode: dk.length ? 1 : 2, reg: new Set(dk), result: null, rot: 0 }; }
  const ws = wheelState[id];
  const wp = wheelPool(d, ws, song); const pool = wp.map(x => x.c);
  const byMember = {}; pool.forEach(c => { const n = memberName(c); byMember[n] = (byMember[n] || 0) + 1; });
  const history = S.kys.filter(x => x.dayId === id && (x.cach === 'quay' || x.cach === 'quaydau')).sort((a, b) => b.k - a.k);
  setTimeout(() => drawWheel(pool, ws, wp.map(x => x.w), d.mauAm), 0);
  return `${header('App Chủ Hụi', '🎡 Vòng Quay Hốt Hụi', 'Vòng quay hốt hụi với 2 chế độ linh hoạt')}
  <div class="wrap"><div class="grid" style="grid-template-columns:300px 1fr 330px">
    <div>
      <div class="card">${cardH('📅', 'Chọn dây hụi')}${daySelect(id, '#/wheel/')}
        <div class="kv mt"><span>👥 Số chân toàn dây:</span><b>${chans.length}</b><span>🕘 Đã hốt:</span><b>${done}</b><span>🔄 Còn lại (sống):</span><b>${song.length}</b><span>📅 Kỳ hốt:</span><b>${k > d.soKy ? '—' : `Kỳ ${k} (${fdate(kyDate(d, k))})`}</b></div></div>
      ${ws.dau ? `<div class="card mt">${cardH('⚖️', 'Không ai đấu')}<div style="font-weight:700;font-size:14.5px">Kỳ này không ai đấu → quay chọn người hốt trong <b>tất cả chân sống</b>. Theo nội quy dây: <b>${giamTxt(d)}</b> (ô tô màu riêng).<br>Thăm = giá sàn <b class="c-red">${money(d.giaSan || 0)}</b>/chân.</div></div>` : ''}
      <div class="card mt" ${ws.dau ? 'style="display:none"' : ''}>${cardH('⚙️', 'Chọn chế độ quay')}
        <div class="list-item" style="cursor:pointer;${ws.mode === 1 ? 'background:#fff7d6;border-color:#f5c84a' : ''}" onclick="wheelMode('${id}',1)">${ws.mode === 1 ? '✅' : '⚪'} <span><span style="color:var(--pink2)">Chế độ 1:</span> Quay những người đã đăng ký hốt</span></div>
        <div class="list-item" style="cursor:pointer;${ws.mode === 2 ? 'background:#fff7d6;border-color:#f5c84a' : ''}" onclick="wheelMode('${id}',2)">${ws.mode === 2 ? '✅' : '⚪'} <span><span style="color:var(--pink2)">Chế độ 2:</span> Không có ai đăng ký, quay tất cả hụi viên còn chân sống</span></div>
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
      <div class="result-banner"><div class="pill-sub" style="display:inline-flex;font-size:22px">🎉 Kết quả hốt Kỳ ${k} 🎉</div><br><div class="name mt" id="wheelResult">${ws.result ? (c => `${esc(memberName(c))} <small style="font-size:60%">(chân ${c.stt})</small>`)(S.chans.find(c => c.id === ws.result)) : '???'}</div></div>
    </div>
    <div>
      <div class="card" ${ws.dau ? 'style="display:none"' : ''}>${cardH('📖', 'Hướng dẫn 2 chế độ')}
        <div style="font-weight:700;font-size:14px"><b style="color:var(--pink2)">Chế độ 1:</b> Chỉ quay các hụi viên đã đăng ký hốt. Mỗi người hiện tên 1 lần, số lượt quay = số chân sống của người đó; chân chết không được quay.<br><br><b style="color:var(--pink2)">Chế độ 2:</b> Không ai đăng ký → quay tất cả hụi viên còn chân sống.${giamTxt(d) ? ` Theo nội quy dây: <b>${giamTxt(d)}</b> (ô tô màu riêng).` : ''}</div></div>
      <div class="card mt tbl-wrap">${cardH('👥', 'Danh sách tham gia quay')}
        <table class="t"><tr>${ws.mode === 1 ? '<th>ĐK</th>' : ''}<th>Hụi viên</th><th>Chân sống</th><th>Lượt quay</th>${ws.mode === 2 ? '<th>Cơ hội</th>' : ''}</tr>
        ${(() => { const src = ws.mode === 1 ? song.map(c => ({ c, w: 1 })) : wheelPool(d, ws, song, true); const g = []; src.forEach(x => { let r = g.find(y => y.mid === x.c.memberId); if (!r) { r = { mid: x.c.memberId, cs: [], w: x.w }; g.push(r); } r.cs.push(x.c); });
          return g.map(r => { const luot = ws.mode === 1 ? r.cs.filter(c => ws.reg.has(c.id)).length : r.cs.length, on = ws.mode === 1 && luot > 0; return `<tr>${ws.mode === 1 ? `<td><input type="checkbox" ${on ? 'checked' : ''} onchange="wheelRegM('${id}','${r.mid}',this.checked)"></td>` : ''}<td class="l"><b>${esc(member(r.mid).name)}</b></td><td>${r.cs.length}</td><td><b>${luot ? luot + ' lượt' : '—'}</b></td>${ws.mode === 2 ? `<td>${r.w === 1 ? 'Bình thường' : `<span class="tag o">Ít · ${Math.round(r.w * 100)}%</span>`}</td>` : ''}</tr>`; }).join(''); })()}
        <tr><td colspan="5" style="background:#fff1d6">Tổng cộng: <b>${Object.keys(byMember).length} người – ${pool.length} lượt</b> <small>(mỗi chân sống = 1 lượt, chân chết không quay)</small></td></tr></table>
      </div>
    </div>
  </div>
  <div class="card mt tbl-wrap">${cardH('🕘', 'Lịch sử vòng quay')}<table class="t"><tr><th>Kỳ</th><th>Ngày quay</th><th>Người trúng</th></tr>${history.map(x => `<tr><td>Kỳ ${x.k}</td><td>${fdate(kyDate(d, x.k))}</td><td>${esc(memberName(S.chans.find(c => c.id === x.chanId)))} (chân ${S.chans.find(c => c.id === x.chanId)?.stt})</td></tr>`).join('') || '<tr><td colspan="3" class="empty">Chưa có</td></tr>'}</table></div>
  <div class="bottom-bar footer-actions"><button class="btn btn-pink btn-lg" onclick="spin('${id}')">▶ Quay ngay</button><button class="btn btn-white" onclick="saveWheel('${id}')">💾 Lưu kết quả</button><button class="btn btn-white" onclick="hinhQuay('${id}')">🖼️ Lưu hình</button><button class="btn btn-white" onclick="hinhQuay('${id}')">💬 Gửi qua Zalo</button></div>
  </div>`;
};
window.wheelRegM = (id, mid, on) => { const d = day(id); daysChans(S, id).filter(c => c.memberId === mid && !wonKy(S, c)).forEach(c => wheelReg(id, c.id, on, true)); render(true); };
window.wheelReg = (id, cid, on, noRender) => { const ws = wheelState[id]; if (ws.result) return toast('🔒 Đã quay – không đổi được'); on ? ws.reg.add(cid) : ws.reg.delete(cid); S.dk = S.dk || {}; S.dk[dkKey(id, doneKy(S, day(id)) + 1)] = [...ws.reg]; save(); if (!noRender) render(true); };
// Cân bằng âm dương của hụi viên: trong dây này hoặc cộng tất cả các dây (theo cài đặt dây)
// = Dương (tiền thật đã góp chân sống) − Âm (tiền còn phải đóng chân chết, gồm cả kỳ trễ) – nợ đã nằm sẵn trong 2 số này, không trừ lần nữa
function canBangOf(d, mid) { const one = x => x.trangThai === 'ketthuc' ? 0 : memberInDay(S, x, mid).balance; return S.days.reduce((a, x) => a + one(x), 0); }
// Chế độ 1: người đăng ký, cơ hội như nhau. Chế độ 2: tất cả chân sống, người âm/dương ít trúng theo cài đặt dây.
function wheelPool(d, ws, song, all) {
  if (ws.mode === 1) return song.filter(c => ws.reg.has(c.id)).map(c => ({ c, w: 1 }));
  const ng = d.amNguong ?? d.gop;
  const mw = (d.mucAm ?? 30) / 100;
  let r = song.map(c => { const bal = canBangOf(d, c.memberId); return -bal > ng ? { c, w: mw, lb: 'Âm nhiều', bal } : { c, w: 1, lb: bal >= 0 ? 'Dương' : 'Âm ít', bal }; });
  if (!r.some(x => x.w > 0)) r = r.map(x => ({ c: x.c, w: 1 }));
  return all ? r : r.filter(x => x.w > 0);
}
function drawWheel(pool, ws, wts, mau) {
  mau = mau || MAU_AM[0]; const sang = (() => { const h = mau.replace('#', ''); const [r1, g1, b1] = [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); return r1 * .299 + g1 * .587 + b1 * .114 > 150; })();
  const cv = $('#wheelCv'); if (!cv) return; const g = cv.getContext('2d'); const W = cv.width, r = W / 2;
  g.clearRect(0, 0, W, W);
  if (!pool.length) { g.fillStyle = '#f3eaff'; g.beginPath(); g.arc(r, r, r, 0, 7); g.fill(); return; }
  const n = pool.length; wts = wts || pool.map(() => 1); let st = 0;
  pool.forEach((c, i) => { const a = Math.PI * 2 / n; const it = wts[i] < 1;
    g.beginPath(); g.moveTo(r, r); g.arc(r, r, r - 4, -Math.PI / 2 + st, -Math.PI / 2 + st + a); g.closePath();
    g.fillStyle = it ? mau : WHEEL_COLORS[i % WHEEL_COLORS.length]; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke();
    g.save(); g.translate(r, r); g.rotate(-Math.PI / 2 + st + a / 2); st += a; g.textAlign = 'right'; g.fillStyle = it ? (sang ? '#3d3550' : '#fff') : '#4a1185';
    g.font = `800 ${Math.max(34, Math.min(64, 640 / n))}px 'Baloo 2', Nunito, sans-serif`; g.fillText(memberName(c), r - 36, 14, r - 150); g.restore();
  });
}
window.wheelMode = (id, m) => { const ws = wheelState[id]; if (ws.dau) return; if (ws.result) return toast('🔒 Đã quay – kết quả không đổi được'); ws.mode = m; render(); };
window.spin = (id) => {
  const ws = wheelState[id]; const d = day(id); const song = daysChans(S, id).filter(c => !wonKy(S, c));
  if (ws.result) return toast('🔒 Đã có kết quả – bấm Lưu kết quả');
  if (ws.mode === 1 && !song.some(c => ws.reg.has(c.id))) { ws.mode = 2; toast('Không ai đăng ký → quay toàn bộ người còn sống'); render(); setTimeout(() => spin(id), 600); return; }
  const wp = wheelPool(d, ws, song); const pool = wp.map(x => x.c), wts = wp.map(x => x.w);
  if (!pool.length) return toast('⚠️ Không có ai trên vòng quay');
  if (ws.spinning) return;
  // ngẫu nhiên an toàn, theo tỷ lệ cơ hội; ô đều nhau, ô người Âm nhiều tô xám và có chú thích dưới vòng quay
  const tw = wts.reduce((a, b) => a + b, 0); let x = crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296 * tw, idx = 0;
  while (idx < pool.length - 1 && x >= wts[idx]) { x -= wts[idx]; idx++; }
  const seg = 360 / pool.length; const target = 360 - (idx + .5) * seg + (Math.random() - .5) * seg * .6;
  ws.rot = ws.rot - (ws.rot % 360) + 360 * 6 + target; ws.spinning = true;
  const cv = $('#wheelCv'); cv.style.transform = `rotate(${ws.rot}deg)`; $('#wheelResult').textContent = '...';
  setTimeout(() => { ws.spinning = false; ws.result = pool[idx].id; $('#wheelResult').innerHTML = `${esc(memberName(pool[idx]))} <small style="font-size:60%">(chân ${pool[idx].stt})</small>`; toast(`🎉 Chúc mừng ${memberName(pool[idx])} trúng thăm!`); log('Quay thăm', `${d.ten} – kỳ ${doneKy(S, d) + 1} – trúng: ${memberName(pool[idx])} (chân ${pool[idx].stt})`); save(); }, 5100);
};
window.saveWheel = (id) => {
  const ws = wheelState[id]; if (!ws.result) return toast('⚠️ Chưa quay');
  const d = day(id); const k = doneKy(S, d) + 1; if (k > d.soKy) return toast('Dây đã hết kỳ');
  if (d.loai === 'gop' && k <= (d.kyCho || 0)) return toast(`⚠️ Hụi góp: phải góp đủ ${d.kyCho} kỳ mới được hốt`);
  const kr = { id: uid('k'), dayId: id, k, chanId: ws.result, tham: ws.dau ? (d.giaSan || 0) : thamMD(d), cach: ws.dau ? 'quaydau' : 'quay', dangKy: [...ws.reg], cheDo: ws.mode, canBang: ws.mode === 2 ? wheelPool(d, ws, daysChans(S, id).filter(c => !wonKy(S, c)), true).map(x => [x.c.stt, x.lb, x.bal]) : [], date: kyDate(d, k).toISOString(), luc: new Date().toISOString(), bids: [] }; S.kys.push(kr); makeBill(d, kr);
  const rc = receiveOf(S, d, k, ws.result);
  log('Lưu kết quả quay', `${d.ten} – kỳ ${k} – ${memberName(S.chans.find(c => c.id === ws.result))} – nhận ${money(rc.net)}`);
  delete wheelState[id]; save(); toast(choGiao(d, k) ? `💾 Đã lưu kỳ ${k} – giao tiền ngày ${fdate(ngayGiao(d, k))}` : `💾 Đã lưu kỳ ${k} – thực nhận ${money(rc.net)}`); render();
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
      <div class="grid g2" style="gap:4px;font-weight:700"><div>Loại dây: ${loaiTag(d)}</div><div>${gopLabel(d)}: <b>${money(d.gop)}</b></div><div>Số chân: <b>${d.soChan}</b></div><div>Kỳ đã khui: <b>${doneKy(S, d)} / ${d.soKy}</b></div></div>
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
      <div style="font-size:13px;font-weight:700;color:#555;padding:6px">Dương = tiền hụi viên đã góp vào các chân chưa hốt (hụi sống). Âm = tiền còn phải đóng các kỳ sau cho chân đã hốt (hụi chết). Cân bằng = Dương − Âm, tính riêng từng dây, không cộng lẫn giữa các dây.</div>
    </div>
    <div>
      ${sel ? `<div class="card">${cardH('👤', 'Chi tiết hụi viên')}
        <div style="font-family:'Baloo 2';font-weight:800;font-size:28px;color:var(--pink2)">${esc(sel.m.name)}</div><div style="font-weight:700">📞 ${esc(sel.m.phone)} – ${sel.r.chans.length} chân (chân ${sel.r.chans.map(c => c.stt).join(', ')})</div>
        <div class="pay-line"><span>🪙 Phải đóng tới kỳ ${doneKy(S, d)}</span><span>${money(sel.r.due)}</span></div>
        <div class="pay-line"><span>✅ Đã đóng</span><span>${money(sel.r.paid)}</span></div>
        <div class="pay-line"><span>👑 Đã hốt (thực nhận)</span><span>${money(sel.r.recv)}</span></div>
        <div class="pay-line"><span>📒 Công nợ</span><span class="${sel.r.debt > 0 ? 'c-red' : 'c-green'}">${money(sel.r.debt)}</span></div>
        <div class="pay-line"><span>⚖️ Cân bằng âm dương</span><span class="${sel.r.balance < 0 ? 'c-red' : 'c-green'}">${sMoney(sel.r.balance)}</span></div>
        <div class="grid g2 mt"><button class="btn btn-green" onclick="go('#/collect/${id}')">💵 Thu tiền</button><button class="btn btn-white" onclick="go('#/bill/${sel.m.id}')">🧾 Phiếu đóng hụi</button><button class="btn btn-white" onclick="go('#/tattoan/${sel.m.id}')">⚖️ Tất toán</button></div>
      </div>` : ''}
    </div>
  </div>
  <div class="tiles mt t3" style="grid-template-columns:repeat(3,1fr)">
    ${[['✏️', 'Điều chỉnh<br>công nợ', `partialPay('${id}',${Math.max(1, doneKy(S, d))})`], ['🔔', 'Nhắc nợ<br>hụi viên', `nhacDay('${id}')`], ['🧾', 'Ghi nhận<br>thanh toán', `go('#/collect/${id}')`], ['🕘', 'Lịch sử<br>điều chỉnh', `showPayHistory('${id}')`], ['📗', 'Xuất Excel', `exportCSV('${id}')`], ['🖨️', 'In báo cáo', 'inTrang()']].map(([e, t, f]) => `<button class="tile sm" onclick="${f}"><span class="em">${e}</span>${t.replace('<br>', ' ')}</button>`).join('')}
  </div></div>`;
};

/* ---- Hụi viên (tổng hợp theo người) ---- */
R.members = () => R.dayhv(); // trang Danh sách hụi viên gộp vào Dây hụi × Hụi viên
let dshvSdt = false;
R.dshv = () => { const t = new Date(), m = n => n ? n.toLocaleString('en-US') : '0', an = p => { const d = (p || '').replace(/\D/g, ''); return d.length >= 7 ? d.slice(0, 4) + '.xxx.' + d.slice(-3) : esc(p || ''); };
  let T = { dc: 0, ch: 0, so: 0, de: 0 }; const rows = S.members.filter(x => !x.trong).map((x, i) => { let dc = 0, ch = 0, so = 0, de = 0; S.days.filter(d => d.trangThai !== 'ketthuc').forEach(d => { const r = memberInDay(S, d, x.id); if (r.chans.length) { dc++; ch += r.chans.length; so += r.song; de += Math.max(0, r.debt); } });
    T.dc += dc; T.ch += ch; T.so += so; T.de += de; return `<tr><td>${i + 1}</td><td class="l">${esc(x.name)}</td><td>${dshvSdt ? esc(x.phone || '') : an(x.phone)}</td><td>${dc}</td><td>${ch}</td><td class="gr">${so}</td><td class="rd">${ch - so}</td><td class="r ${de > 0 ? 'rd' : ''}">${m(de)}</td></tr>`; }).join('');
  const inner = `<table class="tt-tb tt-g"><tr><th>#</th><th>HỤI VIÊN</th><th>SĐT</th><th>SỐ DÂY</th><th>SỐ CHÂN</th><th>SỐNG</th><th>CHẾT</th><th>CÔNG NỢ</th></tr>${rows}<tr class="tt-tong"><td></td><td>TỔNG CỘNG</td><td></td><td></td><td>${T.ch}</td><td class="gr">${T.so}</td><td class="rd">${T.ch - T.so}</td><td class="r rd">${m(T.de)}</td></tr></table>`;
  const b = (tx, f, on) => `<button class="${on ? 'on' : ''}" onclick="${f}">${tx}</button>`;
  return `${header('App Chủ Hụi', '👥 Danh Sách Hụi Viên', 'Gửi hình danh sách qua Zalo')}
  <div class="wrap"><div class="card" style="padding:10px 8px"><div class="seg seg4" style="margin-bottom:8px">${b(dshvSdt ? '📞 Hiện đủ SĐT' : '🔒 Ẩn bớt SĐT', 'dshvSdt=!dshvSdt;render()', !dshvSdt)}</div>
    <div class="bill-fit"><div class="tt-sheet tt-v2" id="billBox">${lichWrap('DANH SÁCH HỤI VIÊN', ymd(t), inner)}</div></div>
    <div class="seg seg4 mt">${b('📄 PDF / In', 'inBill()')}${b('💬 Zalo', "guiSheet('Danh sách hụi viên','danh-sach-hui-vien')")}${b('↩ Quay về', "go('#/members')")}</div></div></div>`; };
const HS_F = [['ma', 'Mã số', 'VD: HV001'], ['cccd', 'CCCD', '12 số', 'numeric'], ['ngaySinh', 'Ngày sinh', 'dd/mm/yyyy'], ['diaChi', 'Địa chỉ', 'Số nhà, đường, phường…'], ['nganHang', 'Ngân hàng nhận tiền', 'VD: Vietcombank 0123456789'], ['ghiChu', 'Ghi chú', 'VD: hay đóng trễ, ưu tiên gọi buổi tối…']];
const maHV = m => m.ma || 'HV' + String(S.members.filter(x => !x.trong).indexOf(m) + 1).padStart(3, '0');
R.hoso = (mid) => { const m = member(mid); if (!m) return `${header('App Chủ Hụi', '👤 Hồ sơ')}<div class="wrap"><div class="card">Không tìm thấy hụi viên</div></div>`;
  const ds = S.days.filter(d => daysChans(S, d.id).some(c => c.memberId === mid)); let ch = 0, so = 0, dong = 0, thieu = 0, hot = 0, nh = 0;
  const rows = ds.map(d => { const r = memberInDay(S, d, mid), cs = r.chans; ch += cs.length; so += r.song; thieu += Math.max(0, r.debt); const dd = cs.reduce((a, c) => a + paidOf(S, c.id), 0); dong += dd;
    const ws = cs.map(c => wonKy(S, c)).filter(Boolean); ws.forEach(w => { const ky = kyOf(S, d.id, w); if (ky) { hot += receiveOf(S, d, w, ky.chanId).net; nh++; } });
    return `<tr onclick="go('#/dayhv/${mid}')" style="cursor:pointer"><td class="l"><b style="color:${mauDay(d)}">${esc(d.ten || d.ma)}</b><span class="s">${d.trangThai === 'ketthuc' ? 'Đã mãn' : 'Kỳ ' + doneKy(S, d) + '/' + d.soKy}</span></td><td>${cs.length}</td><td class="l">${ws.length ? ws.map(w => '👑 k' + w).join(', ') : '<span style="color:#2e7d32">Sống</span>'}</td><td class="${r.debt > 0 ? 'c-red' : ''}">${r.debt > 0 ? money(r.debt) : '0'}</td></tr>`; }).join('');
  const tel = (m.phone || '').replace(/\D/g, ''), info = [['📱', 'SĐT', m.phone], ...HS_F.map(([k, t]) => [{ ma: '🔖', cccd: '🪪', ngaySinh: '🎂', diaChi: '🏠', nganHang: '🏦', ghiChu: '📝' }[k], t, k === 'ma' ? maHV(m) : m[k]])];
  const chu = (m.name || '?').trim().split(/\s+/).pop()[0] || '?';
  return `${header('App Chủ Hụi', '👤 Hồ Sơ Hụi Viên')}
  <div class="wrap"><div class="card hs-top"><div class="hs-av">${esc(chu.toUpperCase())}</div><div style="flex:1;min-width:0"><div class="hs-ten">${esc(m.name)}</div><div class="hs-ma">${esc(maHV(m))}${m.phone ? ' · ' + esc(m.phone) : ''}</div></div></div>
    <div class="hs-act">${tel ? `<a class="nh-b" href="tel:${tel}">📞 Gọi</a><a class="nh-b" href="https://zalo.me/${tel}" target="_blank">💬 Zalo</a>` : ''}<button class="nh-b" onclick="go('#/bill/${mid}')">🧾 Bill</button><button class="nh-b pk" onclick="suaHV('${mid}')">✏️ Sửa</button></div>
    <div class="db-tiles mt" style="grid-template-columns:repeat(3,1fr)"><div><small>Số dây</small><b>${ds.length}</b></div><div><small>Số chân</small><b>${ch}</b></div><div><small>Sống / Chết</small><b><span class="c-green">${so}</span>/<span class="c-red">${ch - so}</span></b></div><div><small>Đã đóng</small><b class="c-green">${tienGon(dong)}</b></div><div><small>Đã hốt</small><b style="color:#1565c0">${tienGon(hot)}</b></div><div onclick="go('#/bill/${mid}')" style="cursor:pointer"><small>Còn thiếu</small><b class="${thieu > 0 ? 'c-red' : ''}">${tienGon(thieu)}</b></div></div>
    <div class="card mt"><b class="db-t">📋 Thông tin</b><div class="hs-info">${info.map(([e, t, v]) => `<div><span>${e} ${t}</span><b class="${v ? '' : 'trong'}">${v ? esc(v).replace(/\n/g, '<br>') : 'chưa nhập'}</b></div>`).join('')}</div></div>
    <div class="card mt"><b class="db-t">🧵 Các dây đang chơi</b><table class="bg mt" style="width:100%"><tr><th class="l">Dây</th><th>Chân</th><th class="l">Hốt</th><th>Còn thiếu</th></tr>${rows || '<tr><td colspan="4" class="empty">Chưa tham gia dây nào</td></tr>'}</table></div>
  </div>`; };

window.xoaPay = (pid, did) => { const p = S.pays.find(x => x.id === pid); if (!p) return; const c = S.chans.find(x => x.id === p.chanId), d = day(p.dayId);
  askConfirm(`Xóa lần đóng ${money(p.amount)} của ${c ? memberName(c) : '?'} – ${d ? d.ten || d.ma : ''} kỳ ${p.k} (${fdate(p.t)})?`, () => { S.pays = S.pays.filter(x => x.id !== pid); log('Xóa lần đóng tiền', `${c ? memberName(c) : '?'} – ${d ? d.ten || d.ma : ''} kỳ ${p.k} – ${money(p.amount)}`); save(); closeModal(); render(); toast('🗑 Đã xóa lần đóng'); if (did) showPayHistory(did); }); };
window.moLaiDay = id => { const d = day(id); if (!d) return; askConfirm(`Mở lại dây ${d.ten || d.ma} về "Đang chạy"?`, () => { const cu = d.trangThai; d.trangThai = 'chay'; delete d.tatToan; log('Mở lại dây hụi', `${d.ten || d.ma}: ${cu} → chạy`); save(); render(); toast('🔓 Đã mở lại dây'); }); };
// ↩️ hoàn tác 1 lần tất toán / rút / sang hụi
window.huyTT = id => { const x = (S.tatToan || []).find(y => y.id === id); if (!x) return; const d = day(x.dayId), cs = S.chans.filter(c => c.dayId === x.dayId);
  let doi = [];
  if (x.mode === 'chet') { const ps = S.pays.filter(p => p.dayId === x.dayId && p.note === 'Đóng dứt (tất toán)' && p.t === x.t && cs.some(c => c.id === p.chanId)); doi = ps.map(p => 'xóa đóng dứt kỳ ' + p.k); x._do = () => { const ids = new Set(ps.map(p => p.id)); S.pays = S.pays.filter(p => !ids.has(p.id)); }; }
  else if (x.mode === 'rut') { const rs = cs.filter(c => c.pass && c.pass.rut && c.pass.t === x.t); doi = rs.map(c => 'chân ' + c.stt + ' sống lại'); x._do = () => rs.forEach(c => delete c.pass); }
  else { const rs = cs.filter(c => (c.passHist || []).length && c.passHist[c.passHist.length - 1].t === x.t && c.passHist[c.passHist.length - 1].tu === x.mid); doi = rs.map(c => 'chân ' + c.stt + ' về lại ' + x.ten);
    x._do = () => rs.forEach(c => { const h = c.passHist.pop(); c.memberId = h.tu; if (h.mienCu) c.mienThao = true; else delete c.mienThao; if (!c.passHist.length) delete c.passHist; }); }
  if (!doi.length) { delete x._do; return toast('⚠️ Không tìm thấy dữ liệu để hoàn tác (có thể đã sửa tay)'); }
  askConfirm(`Hoàn tác ${x.mode === 'rut' ? 'rút hụi sống' : x.mode === 'sang' ? 'sang hụi' : 'tất toán hụi chết'} của ${x.ten} – ${x.dayTen} (${fdate(x.t)})? Sẽ: ${doi.join(', ')}.`, () => { x._do(); S.tatToan = S.tatToan.filter(y => y.id !== id); log('Hoàn tác tất toán', `${x.ten} – ${x.dayTen} – ${doi.join(', ')}`); save(); render(); toast('↩️ Đã hoàn tác'); }); };
// 🔗 gộp hụi viên trùng: chuyển hết chân / lịch sử của B sang A rồi xóa B
const gopKey = m => (m.phone || '').replace(/\D/g, '').replace(/^84/, '0');
const gopBoDau = t => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
window.gopHV = (aId, bId) => { const ms = S.members.filter(m => !m.trong && m.id !== 'x'); const nhom = []; const seen = new Set();
  ms.forEach(a => { if (seen.has(a.id)) return; const g = ms.filter(b => b.id !== a.id && !seen.has(b.id) && ((gopKey(a).length >= 9 && gopKey(a) === gopKey(b)) || gopBoDau(a.name) === gopBoDau(b.name))); if (g.length) { g.unshift(a); g.forEach(x => seen.add(x.id)); nhom.push(g); } });
  const opt = sel => ms.map(m => `<option value="${m.id}"${m.id === sel ? ' selected' : ''}>${esc(m.name)}${m.phone ? ' · ' + esc(m.phone) : ''} (${S.chans.filter(c => c.memberId === m.id).length} chân)</option>`).join('');
  const mm = modal(`${cardH('🔗', 'Gộp hụi viên bị trùng')}
    ${nhom.length ? `<div class="nh-note">⚠️ Nghi trùng (cùng tên hoặc cùng SĐT):</div>${nhom.map(g => `<div class="pay-line" style="cursor:pointer" onclick="closeModal();gopHV('${g[0].id}','${g[1].id}')"><span>${g.map(m => `<b>${esc(m.name)}</b> <small>${esc(m.phone || '')}</small>`).join(' ↔ ')}</span><b class="c-blue">Chọn ›</b></div>`).join('')}` : '<div class="nh-note">✔ Không thấy hụi viên nào trùng tên / SĐT. Có thể chọn tay bên dưới.</div>'}
    <div class="field"><label>✅ Giữ lại</label><select class="inp" id="g_a">${opt(aId || (nhom[0] || [])[0]?.id)}</select></div>
    <div class="field"><label>🗑 Gộp vào rồi xóa</label><select class="inp" id="g_b">${opt(bId || (nhom[0] || [])[1]?.id)}</select></div>
    <div class="f-note">Tất cả chân, tiền đóng, phiếu, tất toán của người bị xóa sẽ chuyển sang người giữ lại. Thông tin hồ sơ còn trống sẽ lấy từ người bị xóa.</div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="g_ok">🔗 Gộp</button></div>`);
  $('#g_ok', mm).onclick = () => { const A = member($('#g_a', mm).value), B = member($('#g_b', mm).value); if (!A || !B || A.id === B.id) return toast('⚠️ Chọn 2 hụi viên khác nhau');
    const n = S.chans.filter(c => c.memberId === B.id).length;
    askConfirm(`Gộp "${B.name}" (${n} chân) vào "${A.name}"? Sau khi gộp sẽ xóa "${B.name}".`, () => {
      S.chans.forEach(c => { if (c.memberId === B.id) c.memberId = A.id; (c.passHist || []).forEach(h => { if (h.tu === B.id) h.tu = A.id; if (h.cho === B.id) h.cho = A.id; }); });
      (S.tatToan || []).forEach(t => { if (t.mid === B.id) t.mid = A.id; });
      ['phone', ...HS_F.map(f => f[0])].forEach(k => { if (!A[k] && B[k]) A[k] = B[k]; });
      S.members = S.members.filter(m => m.id !== B.id); log('Gộp hụi viên', `${B.name} → ${A.name} (${n} chân)`); save(); mm.remove(); render(); toast(`🔗 Đã gộp ${B.name} vào ${A.name}`); }); }; };
window.suaHV = (mid) => { const m = member(mid); if (!m || m.id === 'x') return;
  modal(`${cardH('✏️', 'Sửa hồ sơ hụi viên')}<div class="field"><label>Tên</label><input class="inp" id="sh_n" value="${esc(m.name)}"></div><div class="field"><label>SĐT</label><input class="inp" id="sh_p" inputmode="tel" value="${esc(m.phone || '')}"></div>
    ${HS_F.map(([k, t, ph, im]) => `<div class="field"><label>${t}</label>${k === 'ghiChu' ? `<textarea class="inp" id="sh_${k}" rows="2" placeholder="${ph}">${esc(m[k] || '')}</textarea>` : `<input class="inp" id="sh_${k}" ${im ? `inputmode="${im}"` : ''} value="${esc(m[k] || (k === 'ma' ? maHV(m) : ''))}" placeholder="${ph}">`}</div>`).join('')}
    <div class="f-note">Đổi tên / SĐT áp dụng cho tất cả dây hụi, công nợ và bill mới của hụi viên này. Phiếu đã in giữ tên cũ.</div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" onclick="suaHVLuu('${mid}')">✔ Lưu</button></div>`); };
window.suaHVLuu = (mid) => { const m = member(mid), n = $('#sh_n').value.trim(), p = $('#sh_p').value.trim(); if (!n) return toast('⚠️ Nhập tên');
  const trung = p && S.members.find(x => x.id !== mid && (x.phone || '').replace(/\D/g, '') === p.replace(/\D/g, ''));
  const luu = () => { const cu = m.name; m.name = n; m.phone = p; HS_F.forEach(([k]) => { const e = $('#sh_' + k); if (e) { const v = e.value.trim(); if (v) m[k] = v; else delete m[k]; } }); log('Sửa hụi viên', cu === n ? n : `${cu} → ${n}`); save(); closeModal(); toast('✔ Đã lưu'); render(); };
  if (trung) return askConfirm(`SĐT này trùng với hụi viên ${trung.name}. Vẫn lưu?`, luu); luu(); };
window.xoaHV = (mid) => { const m = member(mid); if (!m) return; const cs = S.chans.filter(c => c.memberId === mid);
  if (cs.length) { const ds = [...new Set(cs.map(c => c.dayId))].map(id => day(id)).filter(Boolean);
    return modal(`${cardH('🗑️', 'Chưa xóa được')}<div style="font-weight:700"><b>${esc(m.name)}</b> đang có <b>${cs.length} chân</b> trong ${ds.length} dây: ${ds.map(d => `<b>${esc(d.ten)}</b>`).join(', ')}.</div>
      <div class="f-note mt">Muốn xóa: vào từng dây dùng <b>🔁 Sang chân</b> cho người khác, hoặc <b>Tất toán</b> xong rồi xóa dây. Khi hụi viên không còn chân nào thì xóa được.<br>Chỉ muốn sửa tên? Bấm ✏️.</div>
      <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal();suaHV('${mid}')">✏️ Sửa tên</button><button class="btn btn-white" style="color:#c62828" onclick="closeModal();xoaVV('${mid}')">🗑️ Xóa vĩnh viễn</button><button class="btn btn-pink" onclick="closeModal()">Đóng</button></div>`); }
  askConfirm(`Xóa hụi viên ${m.name}?`, () => { S.members = S.members.filter(x => x.id !== mid); log('Xóa hụi viên', m.name); save(); toast('🗑 Đã xóa ' + m.name); render(); }); };
window.xoaVV = (mid) => { const m = member(mid); if (!m || m.trong) return; const n = S.chans.filter(c => c.memberId === mid).length;
  askConfirm(`Xóa vĩnh viễn ${m.name}? ${n} chân sẽ thành "Chân trống" (gán người khác sau bằng 🔁 Sang chân). Tiền đã đóng, kỳ đã hốt giữ nguyên. Không hoàn tác được.`, () => {
    let t = S.members.find(x => x.trong); if (!t) { t = { id: 'm_trong', name: 'Chân trống', phone: '', trong: true }; S.members.push(t); }
    S.chans.forEach(c => { if (c.memberId === mid) { c.memberId = t.id; c.tenCu = m.name; } });
    S.members = S.members.filter(x => x.id !== mid); log('Xóa vĩnh viễn hụi viên', m.name + ' (' + n + ' chân → Chân trống)'); save(); toast('🗑 Đã xóa ' + m.name); render(); }); };
window.newMember = () => { modal(`${cardH('👤', 'Thêm hụi viên')}<div class="field"><label>Tên</label><input class="inp" id="nm_n"></div><div class="field"><label>SĐT</label><input class="inp" id="nm_p"></div><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" onclick="if(!$('#nm_n').value.trim())return toast('Nhập tên');S.members.push({id:uid('m'),name:$('#nm_n').value.trim(),phone:$('#nm_p').value.trim()});log('Thêm hụi viên',$('#nm_n').value);save();closeModal();render()">✔ Lưu</button></div>`); };

/* ---- Phiếu đóng hụi (bill) ---- */
const BILL_TH = { tim: ['Tím hồng', '#7b1fa2', '#c2185b', '#d7b8e6', '#fbf6ff', '#f8c9e2', '#fff0f7'], do: ['Đỏ may mắn', '#b71c1c', '#e53935', '#f1b0b0', '#fff6f6', '#ffcdd2', '#fff0f0'], xanh: ['Xanh biển', '#0d47a1', '#1e88e5', '#b3cde8', '#f3f8ff', '#bbdefb', '#eef6ff'], la: ['Xanh lá', '#1b5e20', '#43a047', '#b9dcbb', '#f4fbf4', '#c8e6c9', '#effaef'], vang: ['Vàng kim', '#7a5c00', '#d49b00', '#ead9a0', '#fffbea', '#ffe8a8', '#fff8e1'], cam: ['Cam ấm', '#bf360c', '#f57c00', '#f3c3a5', '#fff7f2', '#ffd8bf', '#fff3ea'], hong: ['Hồng phấn', '#ad1457', '#f06292', '#f4b6cf', '#fff5fa', '#fcd2e4', '#fff0f6'], den: ['Đen sang', '#212121', '#616161', '#cccccc', '#f6f6f6', '#dddddd', '#f3f3f3'] };
// Chủ đề lễ, Tết: [tên, màu chính, màu phụ, viền, dòng chẵn, dòng ngăn, ô tên, nền, biểu tượng 2 bên tiêu đề, dải trang trí, lời chúc]
const BILL_LE = { tethong: ['Tết hồng – Vạn Sự Như Ý', '#e0284f', '#ff9f1c', '#ffbccb', '#fff8fa', '#ffdfe7', '#fff0f4', 'radial-gradient(circle at 12% 8%,#ffd1dc 0 80px,transparent 82px),radial-gradient(circle at 90% 18%,#ffeaa6 0 56px,transparent 58px),radial-gradient(circle at 8% 78%,#ffc4d2 0 100px,transparent 102px),radial-gradient(circle at 94% 92%,#ffe1b0 0 90px,transparent 92px),radial-gradient(circle,#ffffffb0 0 3px,transparent 4px) 0 0/40px 40px,linear-gradient(170deg,#ffe6ee,#ffd3df 55%,#ffe9cf)', ['@meo', '@lixi'], '@hoadao @denlong @hoamai @lixi @hoadao @denlong @hoamai @lixi @hoadao', 'Chúc Mừng Năm Mới – Vạn Sự Như Ý', '#d81b3c'],
  tetdo: ['Tết đỏ – Phát Tài', '#d50000', '#ffa000', '#ffb4a8', '#fffaf3', '#ffe2cf', '#fff1e0', 'radial-gradient(circle at 8% 10%,#ff8a80 0 90px,transparent 92px),radial-gradient(circle at 92% 22%,#ffd54f66 0 70px,transparent 72px),radial-gradient(circle at 6% 82%,#ff6e6e 0 110px,transparent 112px),radial-gradient(circle at 95% 90%,#ffca2866 0 100px,transparent 102px),radial-gradient(circle,#ffe08266 0 3px,transparent 4px) 0 0/40px 40px,linear-gradient(170deg,#ff3b3b,#e10e1e 50%,#c40012)', ['@lixi-de', '@lan'], '@hoamai @lixi-de @hoadao @lan @hoamai @lixi-de @hoadao @lan @hoamai', 'Chúc Mừng Năm Mới – Phát Tài Phát Lộc', '#c40012'],
  tetde: ['Tết Dê Vàng 2027', '#c40012', '#ffb300', '#ffc46b', '#fffaf0', '#ffe8b8', '#fff4dc', 'radial-gradient(circle,#ffd54f40 0 2px,transparent 3px) 0 0/36px 36px,radial-gradient(circle at 50% 0,#d8222a 0 300px,transparent 302px),linear-gradient(180deg,#c30e15,#c30e15)', ['@de-ao', '@lixi2'], '@canh-mai2 @denlong2 @de-ao @phao2 @lixi2 @canh-dao2 @denlong2 @de-ao @phao2', 'Chúc Mừng Năm Mới 2027 – Phát Tài Phát Lộc', '#b5000f'],
  tetdv: ['Dê Tết Đinh Mùi', '#8e1020', '#e53935', '#f3cfa8', '#fffaf0', '#ffe3ea', '#fff4dc', 'radial-gradient(circle at 8% 12%,#ffe3ea 0 90px,transparent 92px),radial-gradient(circle at 92% 82%,#ffe3ea 0 110px,transparent 112px),radial-gradient(circle,#f6d9a8 0 2px,transparent 3px) 0 0/30px 30px,linear-gradient(170deg,#fff4dc,#ffefd2)', ['@de-lixi', '@de-aodai'], '@canh-dao2 @denlong2 @de-aodai @de-lixi @canh-mai2 @de-phao @denlong2 @de-banhchung @canh-dao2', 'Xuân Đinh Mùi 2027 – An Khang Thịnh Vượng', '#8e1020'],
  tetsum: ['Tết Sum Vầy', '#d32f2f', '#2e9a4a', '#f2c9a8', '#fffdf8', '#ffe9cc', '#fff6e6', 'radial-gradient(circle at 10% 12%,#ffe0b2 0 90px,transparent 92px),radial-gradient(circle at 92% 80%,#ffd6d6 0 110px,transparent 112px),radial-gradient(circle,#f3d9b8 0 2px,transparent 3px) 0 0/30px 30px,linear-gradient(170deg,#fffaf0,#fff1dc)', ['@banhchung', '@dua-hau'], '@canh-mai @denlong @banhchung @dua-hau @canh-dao @phao @cayquat @canh-mai @denlong', 'Tết Sum Vầy – Đoàn Viên Hạnh Phúc', '#c62828'],
  tetdem: ['Đêm Giao Thừa 2027', '#e3191f', '#ffc928', '#e6b8b8', '#fffaf5', '#ffe3c2', '#fff1e0', 'radial-gradient(circle,#ffffff66 0 1.5px,transparent 2.5px) 0 0/44px 44px,radial-gradient(circle at 15% 10%,#ffc92833 0 90px,transparent 92px),radial-gradient(circle at 88% 18%,#ff4a3a33 0 80px,transparent 82px),linear-gradient(180deg,#14060c,#2a0a14 55%,#3a0d16)', ['@phao-hoa-vang', '@nam-2027'], '@phao-hoa-vang @tim @nam-2027 @lan @tim @phao-hoa-vang @tim @nam-2027 @lan', 'Chúc Mừng Năm Mới 2027 – An Khang Thịnh Vượng', '#c40012'],
  tetxuan: ['Xuân Hoa', '#e91e63', '#ffa000', '#f8bbd0', '#fff8fb', '#ffe0ec', '#fff2f7', 'radial-gradient(circle at 8% 14%,#ffc1d4 0 100px,transparent 102px),radial-gradient(circle at 94% 30%,#fff0a8 0 70px,transparent 72px),radial-gradient(circle at 10% 88%,#ffe0b2 0 110px,transparent 112px),radial-gradient(circle,#ffffffaa 0 3px,transparent 4px) 0 0/38px 38px,linear-gradient(170deg,#fff0f5,#ffe1ec 55%,#fff3dc)', ['@hoa-dao-ve', '@lan-hong'], '@hoa-dao-ve @hoa-mai-ve @hoa-sen @hoa-anhdao @lan-hong @hoa-cuc @hoa-dao-ve @hoa-mai-ve @hoa-sen', 'Xuân Sang – An Khang Như Ý', '#d81b60'],
  tet: ['Tết Nguyên Đán', '#b71c1c', '#e8a400', '#efc27a', '#fffaf0', '#ffe2a3', '#fff3d6', 'radial-gradient(circle at 10% 15%,#ffd54f55 0 60px,transparent 61px),radial-gradient(circle at 90% 85%,#ff8a8055 0 80px,transparent 81px),linear-gradient(160deg,#c62828,#8e0000)', ['🏮', '🧧'], '🌼 🧧 🌸 🏮 🌼 🧧 🌸 🏮 🌼 🧧 🌸 🏮 🌼 🧧 🌸 🏮 🌼', 'Chúc Mừng Năm Mới – An Khang Thịnh Vượng', '#c62828'],
  noel: ['Giáng Sinh', '#1b5e20', '#c62828', '#d7b9b9', '#fbfdfb', '#f8d7d7', '#fff4f4', 'radial-gradient(circle,#ffffff 0 3px,transparent 4px) 0 0/40px 40px,linear-gradient(160deg,#b71c1c,#7f0000)', ['🎄', '🎅'], '❄️ 🎁 🎄 ⛄ ❄️ 🎁 🎄 ⛄ ❄️ 🎁 🎄 ⛄ ❄️ 🎁 🎄 ⛄ ❄️', 'Merry Christmas – Giáng Sinh An Lành'],
  t304: ['30/4 – 1/5', '#c62828', '#f9a825', '#f2b8a8', '#fffaf5', '#ffe6b3', '#fff4e0', 'radial-gradient(circle at 85% 20%,#ffeb3b66 0 70px,transparent 71px),linear-gradient(160deg,#d32f2f,#9a0007)', ['⭐', '🇻🇳'], '🇻🇳 ⭐ 🕊️ 🇻🇳 ⭐ 🕊️ 🇻🇳 ⭐ 🕊️ 🇻🇳 ⭐ 🕊️ 🇻🇳 ⭐ 🕊️ 🇻🇳', 'Mừng Ngày Thống Nhất 30/4 & Quốc Tế Lao Động 1/5'],
  t29: ['Quốc Khánh 2/9', '#b71c1c', '#fbc02d', '#f2b8a8', '#fffaf5', '#ffe9a8', '#fff4e0', 'linear-gradient(160deg,#e53935,#8e0000)', ['🇻🇳', '⭐'], '⭐ 🇻🇳 🎆 ⭐ 🇻🇳 🎆 ⭐ 🇻🇳 🎆 ⭐ 🇻🇳 🎆 ⭐ 🇻🇳 🎆 ⭐', 'Mừng Quốc Khánh 2/9'],
  trungthu: ['Trung Thu', '#e65100', '#6a1b9a', '#f0c9a0', '#fffaf2', '#ffe0b2', '#fff3e0', 'radial-gradient(circle at 85% 15%,#fff59d 0 70px,transparent 72px),linear-gradient(160deg,#283593,#1a1446)', ['🏮', '🥮'], '🌕 🏮 🥮 🐇 🌕 🏮 🥮 🐇 🌕 🏮 🥮 🐇 🌕 🏮 🥮 🐇 🌕', 'Trung Thu Đoàn Viên – Vui Vẻ Ấm Áp'],
  t83: ['Quốc Tế Phụ Nữ 8/3', '#ad1457', '#ec407a', '#f4b6cf', '#fff5fa', '#fcd2e4', '#fff0f6', 'radial-gradient(circle,#ffffff99 0 4px,transparent 5px) 0 0/36px 36px,linear-gradient(160deg,#f48fb1,#c2185b)', ['🌷', '💐'], '🌷 💐 🌸 💗 🌷 💐 🌸 💗 🌷 💐 🌸 💗 🌷 💐 🌸 💗 🌷', 'Chúc Mừng Ngày Quốc Tế Phụ Nữ 8/3'],
  t2010: ['Phụ Nữ VN 20/10', '#880e4f', '#d81b60', '#f1b3cb', '#fff6fa', '#f8cfe0', '#fff0f6', 'radial-gradient(circle,#ffffff88 0 4px,transparent 5px) 0 0/36px 36px,linear-gradient(160deg,#ec407a,#880e4f)', ['🌹', '💝'], '🌹 💝 🌸 🎀 🌹 💝 🌸 🎀 🌹 💝 🌸 🎀 🌹 💝 🌸 🎀 🌹', 'Chúc Mừng Ngày Phụ Nữ Việt Nam 20/10'],
  // chủ đề dễ thương (không theo dịp lễ)
  hoa: ['Vườn hoa', '#c2185b', '#ff7043', '#f8bbd0', '#fff7fa', '#ffd6e5', '#fff0f5', 'radial-gradient(circle at 12% 18%,#ffc1d6 0 90px,transparent 92px),radial-gradient(circle at 88% 72%,#ffe0b2 0 120px,transparent 122px),radial-gradient(circle at 70% 10%,#e1bee7 0 60px,transparent 62px),linear-gradient(160deg,#fff0f5,#ffe4ec)', ['🌸', '🌷'], '🌸 🌼 🌷 🌺 🌸 🌼 🌷 🌺 🌸 🌼 🌷 🌺 🌸 🌼 🌷 🌺 🌸', 'Chúc bạn một ngày rực rỡ như hoa', '', 'cute'],
  la: ['Lá xanh', '#2e7d32', '#7cb342', '#c5e1a5', '#f7fbf2', '#dcedc8', '#f1f8e9', 'radial-gradient(circle at 90% 15%,#c5e1a5 0 100px,transparent 102px),radial-gradient(circle at 8% 80%,#dcedc8 0 120px,transparent 122px),linear-gradient(160deg,#f1f8e9,#e8f5e9)', ['🍃', '🌿'], '🍃 🌿 🍀 🌱 🍃 🌿 🍀 🌱 🍃 🌿 🍀 🌱 🍃 🌿 🍀 🌱 🍃', 'Xanh mát – an lành mỗi ngày', '', 'cute'],
  bien: ['Biển xanh', '#0277bd', '#00acc1', '#b3e5fc', '#f3fbff', '#c8f0fa', '#e8f7fd', 'radial-gradient(circle,#ffffff88 0 6px,transparent 7px) 0 0/60px 60px,linear-gradient(180deg,#e1f5fe 0%,#b3e5fc 65%,#ffe0b2 100%)', ['🐚', '🌊'], '🌊 🐠 🐚 🐳 🦀 🌊 🐠 🐚 🐳 🦀 🌊 🐠 🐚 🐳 🦀 🌊 🐠', 'Mát lành như gió biển', '', 'cute'],
  dongvat: ['Động vật', '#6d4c41', '#ff8f00', '#e6cbb0', '#fffaf3', '#ffe2b8', '#fff3e0', 'radial-gradient(circle,#ffffffcc 0 5px,transparent 6px) 0 0/44px 44px,linear-gradient(160deg,#fff8e1,#ffe0b2)', ['🐱', '🐶'], '🐾 🐱 🐶 🐰 🐼 🐻 🐥 🐾 🐱 🐶 🐰 🐼 🐻 🐥 🐾 🐱 🐶', 'Gâu gâu meo meo – chúc bạn vui vẻ', '', 'cute'],
  hoathinh: ['Hoạt hình', '#7e57c2', '#ff4081', '#d1c4e9', '#faf7ff', '#e9ddff', '#f6f0ff', 'radial-gradient(circle at 85% 12%,#fff59d 0 60px,transparent 62px),radial-gradient(circle at 10% 85%,#f8bbd0 0 110px,transparent 112px),linear-gradient(160deg,#e3f2fd,#fce4ec 55%,#fff9c4)', ['🦄', '🌈'], '🌈 ⭐ 🦄 🧸 🍭 ☁️ 🌈 ⭐ 🦄 🧸 🍭 ☁️ 🌈 ⭐ 🦄 🧸 🍭', 'Vui như phim hoạt hình', '', 'cute'],
  keo: ['Kẹo ngọt', '#d81b60', '#00acc1', '#f8bbd0', '#fff7fb', '#ffd6ea', '#fff0f7', 'repeating-linear-gradient(135deg,#fff7fb 0 24px,#ffe4f0 24px 48px)', ['🍭', '🧁'], '🍭 🍬 🧁 🍩 🍓 🍭 🍬 🧁 🍩 🍓 🍭 🍬 🧁 🍩 🍓 🍭 🍬', 'Ngọt ngào mỗi ngày', '', 'cute'],
  dem: ['Bầu trời sao', '#3949ab', '#ffb300', '#c5cae9', '#f7f8ff', '#dfe3fb', '#eef0ff', 'radial-gradient(circle,#ffffff 0 1.5px,transparent 2.5px) 0 0/46px 46px,radial-gradient(circle,#fff59d 0 1px,transparent 2px) 23px 23px/46px 46px,linear-gradient(180deg,#1a237e,#4a148c)', ['🌙', '⭐'], '⭐ 🌙 ✨ ☁️ 🪐 ⭐ 🌙 ✨ ☁️ 🪐 ⭐ 🌙 ✨ ☁️ 🪐 ⭐ 🌙', 'Chúc bạn ngủ ngon, mơ đẹp', '', 'cute'] };
const LE_BAY = { tetdv: '@de-aodai @de-lixi @de-vespa @de-spa @de-banhchung @de-phao @canh-dao2 @canh-mai2 @denlong2 @lixi2', tetde: '@de-ao @banhchung2 @canh-mai2 @lixi2 @duahau2 @begai2 @betrai @ca-chep @phao2 @cay-quat2 @mutet @chu-tet @denlong2 @canh-dao2 @thoivang @dongxu', tetsum: '@banhchung @dua-hau @canh-mai @canh-dao @denlong @phao @cayquat @mamqua @begai @caudoi', tetdem: '@phao-hoa-vang @tim @nam-2027 @lan @phaohoa @tim @lixi-de @phao-hoa-vang @dongxu @tim', tetxuan: '@hoa-dao-ve @hoa-mai-ve @hoa-sen @hoa-anhdao @lan-hong @hoa-cuc @canh-dao @canh-mai @hoa-dao-ve @hoa-sen', tetdo: '@lixi-de @lan @hoamai @meo @hoadao @lixi-de @lan @denlong @dongxu @thoivang @phao @tuitien @caudoi @phaohoa @meo-vang @banhchung @trong', tethong: '@meo @hoadao @denlong @lixi @hoamai @banhchung @dongxu @tho @caudoi @cayquat @phaohoa @tuitien @thoivang @begai @ngua @trong @phao @nutthat @mamqua @banhtet', tet: '🏮 🧧 🌸 🌼 🐉 💰', noel: '❄️ 🎄 ⛄ 🎁 🦌 🔔', t304: '⭐ 🇻🇳 🕊️ 🎈 🎉', t29: '🇻🇳 ⭐ 🎆 🎈 🎉', trungthu: '🏮 🥮 🌕 🐇 ⭐', t83: '🌷 💐 🌸 💗 🦋', t2010: '🌹 💝 🎀 🌸 🦋', hoa: '🌸 🌼 🌷 🌺 💮 🦋', la: '🍃 🌿 🍀 🌱 🐞', bien: '🐠 🐚 🐳 🦀 🐙 🫧', dongvat: '🐱 🐶 🐰 🐼 🐻 🐥 🐾', hoathinh: '🦄 🌈 ⭐ 🧸 🍭 ☁️ 💫', keo: '🍭 🍬 🧁 🍩 🍓 🍦', dem: '⭐ 🌙 ✨ ☁️ 🪐 💫' };
const BILL_DC = { hiendai: ['✨', 'Hiện đại'], codien: ['📜', 'Cổ điển'], thiep: ['💌', 'Thiệp góc hoa'], ruybang: ['🎀', 'Ruy băng'], khung: ['🖼️', 'Khung hoa văn'], toigian: ['⬜', 'Tối giản'], sotay: ['📒', 'Giấy kẻ dòng'], tem: ['🎫', 'Vé răng cưa'], bong: ['🫧', 'Bong bóng'], sticker: ['🏷️', 'Nhãn dán'], chambi: ['🔴', 'Chấm bi'], neon: ['💡', 'Đèn neon'], kinh: ['🪟', 'Kính mờ'], ren: ['🧶', 'Viền ren'], washi: ['🩹', 'Băng dính'] };
const billDc = () => S && S.owner && BILL_DC[S.owner.billDecor] ? S.owner.billDecor : 'hiendai';
const billTh = () => (window.HV && BILL_LE[leKey()]) || BILL_LE[S.owner.billTheme] || BILL_TH[S.owner.billTheme] || BILL_TH.tim;
const toiMau = (h, f) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(h || '').trim()); if (!m) return '#a88a99'; const n = parseInt(m[1], 16), c = x => Math.round(x * f + 0x6b * (1 - f)).toString(16).padStart(2, '0'); return '#' + c(n >> 16 & 255) + c(n >> 8 & 255) + c(n & 255); }; // màu kẻ bill đậm hơn (không dùng color-mix vì tạo hình bill không đọc được)
const billStyle = () => { const o = S.owner, t = billTh(); return `--b2a:${t[1]};--b2b:${t[2]};--b2line:${t[3]};--b2line2:${toiMau(t[3], .55)};--b2l:${t[4]};--b2s:${t[5]};--b2n:${t[6]};--b2t:${t[11] || t[2]};${o.billBg ? `background-image:url(${o.billBg})` : t[7] ? `background:${t[7]}` : ''}`; };
const KCOL_A = '9b4fe0 6c1fb5 4a1185 efe3ff d9c2f5 f3e6ff ead6ff f6e8ff a95ef0 6d22b8 4d1189 9a4ee3 6a20b3 a65cf0 6a1fb3 a359ec 6c22b6 f4e9ff d6bdf3 f6eeff dcc6f6 b06cf2 7426c0 9a4fe2 6d23b7 eadcf9 fbf6ff f3eaff cdb2ef f1e6ff fbe6ff 8c2ad6 e3d0f7 f6ecff c9a6ee eadcf7 f4eaff e1ccf8 f3e4ff a03be0 c05cf0 fbf2ff e2c4fa f4f2f8 cfcad8 c9b6e0 fbf7ff efe4fb 8e2de2 2b1546 eee3f5 1d1030 6b5a80'.split(' '), KCOL_B = 'ff7fc0 e8288a ff73b4 e0287f ffe9f4 ffe3ef ff8ac6 b0156a ffe6f2 a3125e fff0fa f5bde0 f5a8d6 c2185b fff0f7 ffe3f1 e94fa1 d81b60'.split(' ');
const hex2hsl = h => { const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let hh = 0, ss = 0;
  if (d) { ss = d / (1 - Math.abs(2 * l - 1)); hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60; if (hh < 0) hh += 360; } return [hh, ss, l]; };
let appThKey = '';
function applyAppTheme() { // đổi màu + kiểu trang trí cho cả app (theo lựa chọn của chủ hụi)
  const o0 = S && S.owner || {}, o = window.HV ? Object.assign({}, o0, { billTheme: leKey() || 'tim' }) : o0, key = (o.billTheme || 'tim') + '|' + billDc(); document.body.className = document.body.className.replace(/\b(ad|al)-\S+/g, '').trim() + ' ad-' + billDc() + (BILL_LE[o.billTheme] ? ' al-' + o.billTheme + (TET_MOI.includes(o.billTheme) ? ' al-tethong' : '') : '');
  if (key === appThKey) return; appThKey = key;
  let st = document.getElementById('appTheme'); if (!st) { st = document.createElement('style'); st.id = 'appTheme'; document.head.appendChild(st); }
  const t = BILL_LE[o.billTheme] || BILL_TH[o.billTheme] || BILL_TH.tim, le = BILL_LE[o.billTheme]; let deco = document.getElementById('leDeco');
  if (le) { if (!deco) { deco = document.createElement('div'); deco.id = 'leDeco'; document.body.appendChild(deco); } const bay = (LE_BAY[o.billTheme] || le[8].join(' ')).split(' '), cho = [[-2, 34], [91, 40], [-3, 52], [92, 60], [-2, 70], [91, 78], [-3, 88], [92, 95]];
    deco.innerHTML = `<div class="le-bunting">${tokS(le[9])} ${tokS(le[9])}</div>` + (isTetK(o.billTheme) ? '<img class="tet-goc" src="img/tet/' + ({ tetdo: 'lan', tetde: 'tuitien', tetdv: 'de-vespa', tetsum: 'cayquat', tetdem: 'lan', tetxuan: 'lan-hong' }[o.billTheme] || 'meo') + '.webp" alt=""><img class="tet-den l" src="img/tet/denlong.webp" alt=""><img class="tet-den r" src="img/tet/denlong.webp" alt="">' : '') + cho.map(([x, y], i) => `<span style="left:${x}%;top:${y}%;font-size:${26 + (i * 7) % 18}px;animation-delay:-${i * 0.9}s;animation-duration:${5 + i % 4}s">${tokH(bay[i % bay.length])}</span>`).join(''); } else if (deco) deco.remove();
  if (le) (LE_BAY[o.billTheme] || '').split(' ').concat(le[8], String(le[9]).split(' '), isTetK(o.billTheme) ? ['@meo-cuon', '@meo-vang', '@meo-tet'].concat(tetB(o.billTheme).slice(0, 6), tetB(o.billTheme)[6]) : []).forEach(tokImg);
  if (!o.billTheme || o.billTheme === 'tim') { st.textContent = ''; return; }
  const [hA, sA] = hex2hsl(t[1].slice(1)), [hB, sB] = hex2hsl(t[2].slice(1)), gray = sA < 0.15;
  const cv = (h, hue, sat) => { const [, ss, l] = hex2hsl(h); const s2 = gray ? ss * 0.06 : Math.min(1, ss * Math.max(0.6, sat)); return `hsl(${Math.round(hue)},${Math.round(s2 * 100)}%,${Math.round(l * 100)}%)`; };
  st.textContent = ':root{' + KCOL_A.map(h => `--k${h}:${cv(h, hA, sA)}`).concat(KCOL_B.map(h => `--k${h}:${cv(h, hB, sB)}`)).join(';') + '}' + (le ? `body{background:${le[7]} fixed!important;--stk:"${le[8][0]}";--stk2:"${le[8][1]}"${le[8][0][0] === '@' ? `;--stki:url(img/tet/${le[8][0].slice(1)}.webp);--stki2:url(img/tet/${le[8][1].slice(1)}.webp)` : ''}}` : '');
}
window.doiNenBill = () => { const o = S.owner; modal(`${cardH('🎨', 'Giao diện app & phiếu')}<div class="f-note" style="margin:0 0 6px">Chọn kiểu trang trí, màu hoặc chủ đề lễ – áp dụng cho <b>cả app và phiếu đóng hụi</b>. Ảnh nền và logo tải lên dùng cho phiếu.</div>
  <b>🎨 Màu trơn</b><div class="th-sw mt">${Object.entries(BILL_TH).map(([k, t]) => `<button class="${(o.billTheme || 'tim') === k ? 'on' : ''}" onclick="S.owner.billTheme='${k}';save();closeModal();render();doiNenBill()"><i style="background:linear-gradient(90deg,${t[1]},${t[2]})"></i>${t[0]}</button>`).join('')}</div>
  <b class="mt" style="display:block;margin-top:12px">🖼️ Kiểu trang trí</b><div class="th-sw mt">${Object.entries(BILL_DC).map(([k, t]) => `<button class="${billDc() === k ? 'on' : ''}" onclick="S.owner.billDecor='${k}';save();closeModal();render();doiNenBill()"><i class="dcp dcp-${k}">${t[0]}</i>${t[1]}</button>`).join('')}</div>
  <b class="mt" style="display:block;margin-top:12px">🎉 Lễ, Tết</b><div class="th-sw mt">${Object.entries(BILL_LE).filter(([, t]) => t[12] !== 'cute').map(([k, t]) => `<button class="${o.billTheme === k ? 'on' : ''}" onclick="S.owner.billTheme='${k}';save();closeModal();render();doiNenBill()"><i style="background:${t[7]};font-size:20px;line-height:34px">${t[8].map(tokH).join('')}</i>${t[0]}</button>`).join('')}</div>
  <b class="mt" style="display:block;margin-top:12px">🌈 Chủ đề dễ thương</b><div class="th-sw mt">${Object.entries(BILL_LE).filter(([, t]) => t[12] === 'cute').map(([k, t]) => `<button class="${o.billTheme === k ? 'on' : ''}" onclick="S.owner.billTheme='${k}';save();closeModal();render();doiNenBill()"><i style="background:${t[7]};font-size:20px;line-height:34px">${t[8].map(tokH).join('')}</i>${t[0]}</button>`).join('')}</div>
  ${o.billBg ? '<div class="f-note">⚠️ Đang dùng ảnh nền riêng – bấm "Bỏ ảnh nền" để thấy nền của chủ đề.</div>' : ''}
  <div class="grid g2 mt"><label class="btn btn-pink btn-sm" style="text-align:center">🖼️ ${o.billBg ? 'Đổi ảnh nền' : 'Tải ảnh nền'}<input type="file" accept="image/*" style="display:none" onchange="upBillImg('billBg',this,1000)"></label>${o.billBg ? `<button class="btn btn-white btn-sm" onclick="delete S.owner.billBg;save();closeModal();render();doiNenBill()">✖ Bỏ ảnh nền</button>` : '<span></span>'}
  <label class="btn btn-pink btn-sm" style="text-align:center">👑 ${o.billLogo ? 'Đổi logo' : 'Tải logo tiệm'}<input type="file" accept="image/*" style="display:none" onchange="upBillImg('billLogo',this,240)"></label>${o.billLogo ? `<button class="btn btn-white btn-sm" onclick="delete S.owner.billLogo;save();closeModal();render();doiNenBill()">✖ Bỏ logo</button>` : '<span></span>'}</div>
  <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Xong</button></div>`); };
window.upBillImg = (key, inp, max) => { const f = inp.files && inp.files[0]; if (!f) return; const rd = new FileReader();
  rd.onload = () => { const im = new Image(); im.onload = () => { const m = Math.min(1, max / Math.max(im.width, im.height)); const cv = document.createElement('canvas'); cv.width = Math.round(im.width * m); cv.height = Math.round(im.height * m); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height);
    const old = S.owner[key]; S.owner[key] = cv.toDataURL('image/jpeg', 0.8); try { save(); toast('✔ Đã lưu'); } catch (e) { S.owner[key] = old; toast('⚠️ Hình quá lớn, thử hình khác'); } closeModal(); render(); doiNenBill(); }; im.src = rd.result; }; rd.readAsDataURL(f); };
const billSel = {};
const BUOI_TXT = { sang: '☀️ Buổi sáng', chieu: '🌤️ Buổi chiều' };
const bankById = id => S.banks.find(b => b.id === id) || S.banks.find(b => b.def) || S.banks[0];
const laiL = l => l.r.chans.reduce((a, c) => { const o = ctChanO(l.d, c); return [a[0] + (o.laiNay || 0), a[1] + (o.laiMan || 0), a[2] || (o.wp ? `(hốt kỳ ${o.wp})` : o.dk ? '(nếu hốt kỳ cuối)' : 0)]; }, [0, 0, 0]);
const laiTd = l => { const x = laiL(l); return `<td class="${x[0] < 0 ? 'c-red' : 'c-green'}">${sMoney(x[0])}</td><td class="${x[1] < 0 ? 'c-red' : 'c-green'}">${sMoney(x[1])}${x[2] ? `<div class="sub" style="color:#e67e22">${x[2]}</div>` : ''}</td>`; };
function billGroups(mid) { // chia bill hụi viên theo tài khoản nhận / buổi / gộp
  const bd = billData(mid), mode = S.owner.billChia || 'tk', defB = (S.banks.find(b => b.def) || S.banks[0] || {}).id;
  const keyOf = d => mode === 'tk' ? (S.banks.some(b => b.id === d.bankId) ? d.bankId : defB) : mode === 'buoi' ? ((d.buoi || []).includes('sang') ? 'sang' : 'chieu') : mode === 'tkbuoi' ? (S.banks.some(b => b.id === d.bankId) ? d.bankId : defB) + '|' + ((d.buoi || []).includes('sang') ? 'sang' : 'chieu') : 'all';
  const gs = []; const get = k => { let g = gs.find(x => x.key === k); if (!g) { g = { key: k, lines: [], phs: [] }; gs.push(g); } return g; };
  bd.lines.forEach(l => get(keyOf(l.d)).lines.push(l)); bd.phs.forEach(x => get(keyOf(x.items[0].d)).phs.push(x));
  if (!gs.length) get(mode === 'buoi' ? 'sang' : mode === 'all' ? 'all' : defB);
  gs.forEach(g => { const t = { song: 0, chet: 0, duong: 0, am: 0, dong: 0, hot: 0, tham: 0, chan: 0 };
    g.lines.forEach(l => { t.song += l.r.song; t.chet += l.r.chet; t.duong += l.r.duong; t.am += l.r.am; t.dong += l.dong; t.hot += l.hot; t.tham += l.thamSong; t.chan += l.r.chans.length; });
    g.phT = g.phs.reduce((a, x) => a + x.tien, 0); t.dong += g.phT; g.tot = t; g.net = t.dong - t.hot;
    const bIds = [...new Set(g.lines.map(l => l.d.bankId))]; g.bank = bankById(mode === 'tk' || mode === 'tkbuoi' ? String(g.key).split('|')[0] : bIds.length === 1 ? bIds[0] : defB) || { id: '', bank: '', no: '', holder: '' };
    const bu = String(g.key).split('|')[1] || (mode === 'buoi' ? g.key : '');
    g.ten = mode === 'all' ? 'Tất cả dây' : [mode !== 'buoi' ? `🏦 ${g.bank.bank} ${String(g.bank.no || '').slice(-4)}` : '', bu ? BUOI_TXT[bu] : ''].filter(Boolean).join(' · '); });
  const order = { sang: 0, chieu: 1 }; if (mode === 'buoi') gs.sort((a, b) => order[a.key] - order[b.key]);
  return { gs, mode };
}
let billNgay = '', billNgayM = '';
window.billDoiNgay = (mid, v, dd) => { if (dd) { const x = new Date((billNgay || ymd(new Date())) + 'T12:00:00'); x.setDate(x.getDate() + dd); v = ymd(x); } billNgay = v && v !== ymd(new Date()) ? v : ''; render(); };
// bill: bỏ chữ đ sau số tiền cho gọn (chỉ trong khung bill)
function boDBill(html) { try { const t = document.createElement('div'); t.innerHTML = html; t.querySelectorAll('.bill2').forEach(b => { const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/\dđ/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/(\d)đ(?![A-Za-zÀ-ỹ])/g, '$1'); }); return t.innerHTML; } catch (e) { return html; } }
R.bill = (mid) => {
  if (billNgayM !== mid) { billNgay = ''; billNgayM = mid; }
  const nd = billNgay, hom = ymd(new Date());
  let html;
  if (!nd) html = R._bill(mid);
  else {
    const end = new Date(nd + 'T23:59:59'), endT = end.getTime(), S0 = S, RD = Date, sv = save;
    const S1 = JSON.parse(JSON.stringify(S0));
    S1.kys = (S1.kys || []).filter(k => new RD(k.date).getTime() <= endT);
    S1.pays = (S1.pays || []).filter(p => !p.t || new RD(p.t).getTime() <= endT);
    if (S1.tatToan) S1.tatToan = S1.tatToan.filter(x => !x.t || new RD(x.t).getTime() <= endT);
    class FD extends RD { constructor(...a) { a.length ? super(...a) : super(endT); } static now() { return endT; } }
    try { S = S1; window.Date = FD; save = () => {}; html = R._bill(mid); }
    finally { S = S0; window.Date = RD; save = sv; }
  }
  const pk = `<div class="bill-ngay"><button class="btn-sm" onclick="billDoiNgay('${mid}','',-1)">◀</button><input type="date" value="${nd || hom}" onchange="billDoiNgay('${mid}',this.value)"><button class="btn-sm" onclick="billDoiNgay('${mid}','',1)">▶</button><button class="btn-sm ${nd ? 'pri' : ''}" onclick="billDoiNgay('${mid}','')">Hôm nay</button></div>${nd ? `<div class="f-note c-blue" style="margin:0 0 6px">📅 Đang xem bill ngày <b>${fdate(nd)}</b> (tính theo dữ liệu đến hết ngày này)</div>` : ''}`;
  return boDBill(html.replace('<div class="wrap">', '<div class="wrap">' + pk));
};
// xếp kỳ của hụi viên trong dây: tím = đã hốt, đỏ = kỳ sẽ hốt (dây xếp kỳ) – để hụi viên biết mình hốt kỳ nào
function xepKyH(l, loai) { const d = l.d, xk = hotMode(d) === 'xepky' ? (d.xepKy || []) : [], hk = l.hot || l.hotDG ? (l.hotK || l.k) : 0;
  const ks = l.r.chans.map(c => { const w = wonKy(S, c); if (w) return { w, chet: 1 }; const i = xk.indexOf(c.stt); return i >= 0 ? { w: i + 1, chet: 0 } : null; }).filter(x => x && x.w !== hk).sort((a, b) => a.w - b.w);
  return hkH(ks, loai); }
// dưới tên dây: "Đã hốt: k3, k28" (tím) · "Xếp kỳ: k9" (đỏ, chỉ dây xếp kỳ – tới kỳ đó hốt)
// loai 'x': dưới tên dây – kỳ xếp sẽ hốt (đỏ) · loai 'h': cột ghi chú – các kỳ đã hốt (tím)
function hkH(ks, loai) { const a = ks.filter(x => x.chet), b = ks.filter(x => !x.chet);
  if (loai === 'h') return a.length ? `<span style="color:#7b3fbf">Đã hốt kỳ ${a.map(x => x.w).join(', ')}</span>` : '';
  return b.length ? `<div class="sub b2-hk">Xếp kỳ: ${b.map(x => `<b style="color:#d63031">k${x.w}</b>`).join(', ')}</div>` : ''; }
R._bill = (mid) => {
  const m = member(mid); if (!m) return R.members();
  const { gs, mode } = billGroups(mid); const g = gs.find(x => x.key === billSel[mid]) || gs[0]; const gi = gs.indexOf(g);
  const { lines, tot, phs, phT, net } = g;
  const ALL = billData(mid), T = ALL.tot; // số dây / âm dương: tính toàn bộ dây của hụi viên, kể cả khi chia nhiều bill
  const bank = g.bank;
  const today = new Date();
  const sm = (v, c) => `<td class="${c || ''}">${v}</td>`;
  const ghi = []; // ghi chú từng dây → gom xuống ô ghi chú cuối bill
  const row = (l, i) => { if ((l.hot || l.hotDG) && !l.tach) { const hk = l.hotK || l.k, hi = l.r.chans.filter(c => l.hotK ? wonKy(S, c) === l.hotK : l.ky && c.id === l.ky.chanId), th = ((kyOf(S, l.d.id, hk) || {}).tham) || 0; // chân hốt hôm nay → tách 1 hàng riêng cho dễ nhìn
      if (hi.length) { const rest = l.r.chans.filter(c => !hi.includes(c)), l2 = { ...l, tach: 1, hotRow: 1, daDong: 0, thamHot: th, danHot: hi.reduce((a2, c) => a2 + (l.d.loai === 'hotky1' ? 0 : receiveOf(S, l.d, hk, c.id).dan), 0), dong: 0, thao: 0, tham: 0, thamSong: 0, dtr: 0, r: { ...l.r, chans: hi, chet: 0, song: 0 } };
        if (!rest.length) return row({ ...l2, dong: l.dong, thao: l.thao }, i);
        return row({ ...l, tach: 1, hot: 0, hotDG: 0, hotK: 0, r: { ...l.r, chans: rest, chet: Math.max(0, l.r.chet - hi.filter(c => wonKy(S, c)).length) } }, i) + row(l2, ++n); } }
    const hotNay = l.ky && l.r.chans.some(c => c.id === l.ky.chanId), xong = l.k >= l.d.soKy && !l.dong && !l.hot;
    return `<tr class="${l.tt ? 'tto' : l.dtr ? 'dtr' : xong ? 'xong' : ''}${l.hot || l.hotDG ? ' b2-hot' : ''}"><td>${i}</td><td class="l" style="border-left:5px solid ${mauDay(l.d)}"><span class="${(l.d.ten || "").length <= 14 ? "b2-dn" : ""}">${tenDay(l.d)}</span><div class="sub" style="color:${mauDay(l.d)}">${esc(loaiName(l.d))}</div>${xepKyH(l, 'x')}</td>
      <td><b>${money(l.d.gop)}</b><div class="sub sub-k1">(K1: ${fdate(l.d.batDau).replace(/\/\d\d(\d\d)$/, '/$1')})</div></td><td><span class="b2-dn"><b>${l.hotK || l.dkK || l.k}</b>/${l.d.soKy}</span>${(t => t ? `<div class="sub sub-l"><b>${t}</b></div>` : `<div class="sub sub-p">(${l.r.chans.length}p)</div>`)(lanSo(l))}</td><td>${l.ky || l.dkK ? fdate(kyDate(l.d, l.hotK || l.dkK || l.k)).replace(/\/\d\d(\d\d)$/, '/$1') : '—'}</td>
      <td>${l.tham && l.thamSong ? money(l.thamSong) + (l.thamSong !== l.tham ? `<div class="sub c-blue">(${money(l.tham)}/c)</div>` : '') : ''}</td>${sm(l.r.chet || '', 'c-red')}${sm(l.r.song || '', 'c-green')}
      <td class="${l.r.chet && !l.r.song ? 'c-red' : 'c-green'} b">${l.dtr ? `${l.dong - l.thao > 0 ? `<b class="c-red">${money(l.dong - l.thao)}</b><br>` : ''}<small class="dtr-lb">Đã đóng trước<br>đến kỳ ${l.dtr} (${fdate(kyDate(l.d, l.dtr)).slice(0, 5)})</small>` : l.tt ? `${l.dong > 0 ? `<span class="tto-no">${money(l.dong)}</span><br>` : ''}<small class="tto-lb">Đã tất toán<br>(${fdate(l.tt).replace(/\/(\d\d)(\d\d)$/, '/$2')})</small>` : xong ? '<small>Đã mãn hụi</small>' : l.daDong && l.dong - l.thao <= 0 ? `${money(l.daDong)}<div class="sub c-green">✔ Đã đóng</div>` : money(l.dong - l.thao)}</td>
      <td class="c-green b">${l.hot ? money(l.hot) : l.hotDG ? money(l.hotDG) : ''}</td>${(x => `<td class="${x < 0 ? 'c-red' : 'c-green'} b">${sMoney(x)}</td>`)(laiL(l)[0])}<td class="note">${[l.hot ? `Hốt kỳ ${l.hotK || l.k}` : '', l.hotRow && l.thamHot ? `Thăm: ${money(l.thamHot)}` : '', l.hotRow && l.danHot ? `<b class="c-red">🔒 Dằn: ${money(l.danHot)}</b>` : '', xepKyH(l, 'h'), l.cg && hotNay ? `Giao ${fdate(ngayGiao(l.d, l.k)).slice(0, 5)}` : '', !l.hot && l.hotDG ? `<b class="c-green">✔ Đã giao${l.bg && l.bg.xnGiao ? ' ' + fdate(l.bg.xnGiao).slice(0, 5) : ''}</b>` : '', lanSo(l) ? `Lần: ${lanSo(l).slice(2)}` : '', !l.tt && !xong && (l.hotK || l.dkK || l.k) === l.d.soKy ? 'Kỳ cuối' : '', `<span class="sub-man">Mãn ${fdate(kyDate(l.d, l.d.soKy)).replace(/\/\d\d(\d\d)$/, '/$1')}</span>`].filter(Boolean).join('<br>')}</td></tr>${l.thao ? `<tr class="thao"><td>${++n}</td><td class="l" style="border-left:5px solid ${mauDay(l.d)}">${tenDay(l.d)}<div class="sub" style="color:#c0392b">🎁 ${l.d.loai === 'gop' ? 'Góp thảo' : 'Thảo thu'} kỳ 1</div></td><td><b>${money(l.d.gop)}</b><div class="sub sub-k1">(K1: ${fdate(l.d.batDau).replace(/\/\d\d(\d\d)$/, '/$1')})</div></td><td><b>1</b>/${l.d.soKy}<div class="sub sub-p">(${l.r.chans.filter(c => wonKy(S, c) !== 1).length}p)</div>${lanOf(l.d, 1) > 1 ? `<div class="sub c-blue">${lanOf(l.d, 1)} lần</div>` : ''}</td><td>${fdate(l.d.batDau).replace(/\/\d\d(\d\d)$/, '/$1')}</td><td></td><td></td><td></td><td class="c-red b">${money(l.thao)}</td><td></td><td></td><td class="note">${l.d.loai === 'gop' ? `Góp thảo${lanOf(l.d, 1) > 1 ? ` lần ${lanOf(l.d, 1)}` : ''}` : 'Đóng thảo kỳ 1'}</td></tr>` : ''}`; };
  const homNayB = ymd(new Date()), hien = l => l.dong > 0 || l.hot > 0 || l.tt || l.dtr || l.cg || (l.ky && ymd(kyDate(l.d, l.k)) === homNayB); // ẩn dây 0đ chưa tới ngày / đã giao hụi xong
  const vis = lines.filter(hien), an = lines.length - vis.length, thamV = vis.reduce((a, l) => a + (l.tham ? l.thamSong : 0), 0), thaoV = vis.reduce((a, l) => a + (l.thao || 0), 0);
  const hui = vis.filter(l => l.d.loai !== 'gop'), gop = vis.filter(l => l.d.loai === 'gop'); let n = 0; const dgT = vis.reduce((a, l) => a + (!l.hot && l.hotDG ? l.hotDG : 0), 0), daT = vis.reduce((a, l) => a + (l.dong - l.thao <= 0 ? l.daDong || 0 : 0), 0); const netV = net + daT - dgT; // ô tổng: tính cả phần đã đóng / đã trừ tiền hốt hôm nay // đã giao hụi hôm nay: ghi tổng đã đóng, tiền hốt, số đã giao
  return `<div class="hdr" style="height:90px"><button class="back" onclick="history.back()">←</button><div class="titles"><div class="pill-title">🧾 Phiếu Đóng Hụi</div></div></div>
  <div class="wrap"><div class="card" style="padding:10px 12px;margin-bottom:8px"><div class="row between" style="gap:8px;flex-wrap:wrap"><div class="row" style="gap:6px;flex-wrap:wrap"><b>Chia bill theo:</b><select class="inp" style="width:auto;padding:4px 8px" onchange="S.owner.billChia=this.value;save();render()">${[['tk', '🏦 Tài khoản nhận'], ['buoi', '🕘 Buổi sáng / chiều'], ['tkbuoi', '🏦+🕘 Tài khoản & buổi'], ['all', '📄 Gộp 1 bill']].map(([k, t]) => `<option value="${k}" ${mode === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
    ${gs.length > 1 ? `<div class="f-note" style="margin:8px 0 4px">Hụi viên có <b>${gs.length} bill</b> – bấm để xem / gửi từng bill:</div><div class="bill-tabs">${gs.map((x, i) => `<button class="${x === g ? 'on' : ''}" onclick="billSel['${mid}']='${x.key}';render()"><b>Bill ${i + 1}</b><span>${esc(x.ten)}</span><span>${x.lines.length} dây · <b class="${x.net >= 0 ? 'c-red' : 'c-green'}">${money(Math.abs(x.net))}</b></span></button>`).join('')}</div>` : ''}</div><div class="bill-fit"><div class="bill2 dc-${billDc()} ${S.owner.billBg ? 'has-bg' : ''}" id="billBox" style="${billStyle()}">
    <span class="b2-c c1">${tokH((billTh()[8] || ['🌸'])[0])}</span><span class="b2-c c2">${tokH((billTh()[8] || [, '🌸'])[1])}</span><span class="b2-c c3">${tokH((billTh()[8] || [, '🌸'])[1])}</span><span class="b2-c c4">${tokH((billTh()[8] || ['🌸'])[0])}</span>
    <div class="b2-top"><div class="b2-shop"><b>👑 ${esc(S.owner.shop)}</b><div>Địa chỉ: ${esc(S.owner.address)}</div><div>Điện thoại: ${esc(S.owner.phone)}</div><div>STK: ${esc(bank.bank)} – ${esc(bank.no)}</div></div>
      <div class="b2-title"><h1>${tokH((billTh()[8] || ['💗'])[0])} PHIẾU ĐÓNG HỤI ${tokH((billTh()[8] || [, '💗'])[1])}</h1><div class="b2-date">Ngày ${today.getDate()} tháng ${today.getMonth() + 1} năm ${today.getFullYear()}</div></div><div class="b2-shop" style="text-align:right"><img src="${S.owner.billLogo || 'assets/acct_girl.jpg'}" class="b2-av"></div></div>
    ${billTh()[9] ? `<div class="b2-deco">${tokS(billTh()[9])}</div>` : ''}
    <table class="b2"><tr><td class="b2-name" colspan="13">${esc(m.name.toUpperCase())}${m.phone ? ` <small>· ${esc(m.phone)}</small>` : ''}${gs.length > 1 ? `<div class="b2-sub">Bill ${gi + 1}/${gs.length} · ${esc(g.ten)}</div>` : ''}</td></tr></table>
    <table class="b2 b2-sum"><tr><th>Số dây</th><th>Số chân</th><th>Chết</th><th>Sống</th><th>Hụi sống<br><small>(Dương)</small></th><th>Hụi chết<br><small>(Âm)</small></th><th>Cân bằng<br><small>(Âm/Dương)</small></th><th>Lợi nhuận<br><small>(đến hiện tại)</small></th><th>Lợi nhuận<br><small>(tới mãn dây)</small></th></tr>
      <tr><td>${ALL.lines.length}</td><td>${T.chan}</td><td class="c-red">${T.chet}</td><td class="c-green">${T.song}</td><td class="c-green">${money(T.duong)}</td><td class="c-red">${money(T.am)}</td><td class="${T.duong - T.am < 0 ? 'c-red' : 'c-blue'}">${sMoney(T.duong - T.am)}</td>${(t => `<td class="${t[0] < 0 ? 'c-red' : 'c-green'}">${sMoney(t[0])}</td><td class="${t[1] < 0 ? 'c-red' : 'c-green'}">${sMoney(t[1])}</td>`)(ALL.lines.reduce((a, l) => { const x = laiL(l); return [a[0] + x[0], a[1] + x[1]]; }, [0, 0]))}</tr></table>
    <table class="b2 b2-main"><tr><th>#</th><th>Dây hụi</th><th>Số tiền</th><th>Kỳ</th><th>Ngày</th><th>Thăm</th><th>Chết</th><th>Sống</th><th>Tiền đóng</th><th>Tiền hốt</th><th>Lời / lỗ</th><th>Ghi chú</th></tr>
      ${hui.map(l => row(l, ++n)).join('')}${gop.length ? `<tr class="sec"><td colspan="12">HỤI GÓP</td></tr>${gop.map(l => row(l, ++n)).join('')}` : ''}${an ? `<tr><td colspan="12" class="note" style="text-align:center;color:#888">Ẩn ${an} dây chưa tới ngày đóng (0)</td></tr>` : ''}${lines.length ? '' : '<tr><td colspan="12" class="empty">Hụi viên chưa tham gia dây nào</td></tr>'}
      ${phs.map(x => `<tr class="phat"><td>⏰</td><td class="l" colspan="7"><b class="c-red">Phạt đóng trễ – bill ngày ${ngayTxt(x.ngay)}</b> <small>(chốt ${x.gio} · trễ: ${esc(dsDay(x))})</small></td><td class="c-red b">${money(x.tien)}</td><td></td><td></td><td class="note">Phạt 1 lần / tổng bill</td></tr>`).join('')}
      <tr class="cong"><td colspan="5">CỘNG</td><td class="c-blue b2-tt"><small>Tổng thăm</small>${money(thamV)}</td><td></td><td></td><td class="c-red">${money(tot.dong)}</td><td class="c-green">${tot.hot ? money(tot.hot) : ''}</td>${(x => `<td class="${x < 0 ? 'c-red' : 'c-green'}">${sMoney(x)}</td>`)(vis.reduce((a, l) => a + laiL(l)[0], 0))}<td></td></tr>
      <tr class="tong"><td colspan="8">${netV >= 0 ? 'TỔNG SỐ TIỀN HỤI VIÊN PHẢI ĐÓNG' : 'CHỦ HỤI TRẢ CHO HỤI VIÊN'}<br><span>${esc(m.name.toUpperCase())}</span></td><td colspan="4" class="amt">${money(Math.abs(netV))}</td></tr>${dgT || daT ? `<tr class="tong-ct b2-dgr"><td colspan="12"><div class="b2-dg">${!dgT ? `<span>✔ Tổng đã đóng: <b class="c-green">${money(daT)}</b></span>` : dgT >= daT ? `<span>Tiền hốt: <b class="c-green">${money(dgT)}</b></span><span>Đã thu (trừ vào tiền hốt): <b class="c-red">${money(daT)}</b></span><span>👉 Phải giao: <b class="c-blue">${money(dgT - daT)}</b></span>` : `<span>Tiền đóng: <b class="c-red">${money(daT)}</b></span><span>Trừ tiền hốt: <b class="c-green">${money(dgT)}</b></span><span>👉 Còn phải đóng: <b class="c-red">${money(daT - dgT)}</b></span>`}</div></td></tr>` : ''}<tr class="tong-ct"><td colspan="12"><div class="b2-tk"><span>Tổng tiền đóng <small>(1)</small>: <b class="c-red">${money(tot.dong + daT)}</b></span><span>Tổng tiền hốt <small>(2)</small>: <b class="c-green">${money(tot.hot + dgT)}</b></span><span>Tổng thảo: <b>${money(thaoV)}</b></span><span class="b2-tk-kq">${net > 0 ? `Hụi viên phải đóng <small>(1)−(2)</small>: <b class="c-red">${money(net)}</b>` : net < 0 ? `Hụi viên được nhận <small>(2)−(1)</small>: <b class="c-green">${money(-net)}</b>` : 'Không phải đóng / nhận'}</span></div></td></tr>
    </table>
    <div class="b2-foot"><div class="b2-left">${ghi.length ? `<div class="b2-gc"><div class="b2-gc-t">📝 Ghi chú</div>${ghi.map(x => `<div>${x}</div>`).join('')}</div>` : ''}<div class="b2-cg"><b>📖 Chú thích:</b> <b class="c-k1">K1</b> = ngày khui kỳ 1 · <b>4/10</b> = kỳ 4 / tổng 10 kỳ · <b class="c-p">(2p)</b> = số phần (chân) · <b class="c-l">L.2</b> = góp lần thứ 2 · Xếp kỳ: <b style="color:#d63031">k9</b> = tới kỳ 9 hốt · <b>Mãn</b> = ngày mãn dây · <b>Hụi sống (Dương)</b> = tiền đã góp vào chân chưa hốt · <b>Hụi chết (Âm)</b> = tiền chân đã hốt còn phải đóng · <b>Cân bằng</b> = Dương − Âm</div>${vietQR(bank, 1, 'x') ? '' : `<div class="b2-note">📌 Nội dung chuyển khoản: <b>${esc(m.name.toUpperCase())} + Kỳ + Tên dây</b></div>`}</div>
      ${(vq => `<div class="b2-qr b2-vqr">${vq || bank.qr ? `<img src="${vq || bank.qr}" class="b2-vqr-img"${vq ? '' : ' style="object-fit:contain;image-rendering:auto"'}>` : `<canvas class="qr" id="qrCv" width="120" height="120"></canvas>`}<div><div class="b2-vqr-t">📲 Quét mã để chuyển khoản</div>Ngân hàng ${esc(bank.bank)}<br>${esc(bank.holder)}<br><b>${esc(bank.no)}</b>${vq ? `<div class="b2-vqr-s">${net > 0 ? `Số tiền: <b class="c-red">${money(net)}</b><br>` : ''}Nội dung: <b>${esc(ndDong(m))}</b></div>` : ''}</div></div>`)(vqrImg(bank, net > 0 ? net : 0, ndDong(m)))}</div>
  ${billTh()[10] ? `<div class="b2-chuc b2-chuc-d">${tokH(billTh()[8][0])} ${billTh()[10]} ${tokH(billTh()[8][1])}</div>` : ''}</div></div>
  <div class="bottom-bar footer-actions"><button class="btn btn-pink" onclick="inBill()">🖨️ In / Lưu PDF</button><button class="btn btn-white" onclick="guiBill('${mid}')">💬 Gửi qua Zalo</button>${(() => { const cd = thuHVDs(mid).length ? `<button class="btn btn-white" onclick="thuHV('${mid}')">☑️ Chọn dây đã đóng</button>` : ''; if (!T.hot) return cd + `<button class="btn btn-green" onclick="thuHVHet('${mid}')">💵 Đã đóng hết các dây hôm nay</button>`; const dg = thuHVDs(mid).reduce((a, x) => a + x.tien, 0), nt = T.hot - dg; return cd + `<button class="btn btn-green" onclick="giaoHV('${mid}')">🤝 ${nt >= 0 ? `Đã giao ${money(nt)}` : `Đã thu bù ${money(-nt)}`}<small style="display:block;font-size:12px;opacity:.9">hốt ${money(T.hot)} − đóng ${money(dg)}</small></button>`; })()}</div>
  </div>`;
};
// Bảng rộng (mọi trang, cả 2 app): tự thu nhỏ cho vừa màn hình như bill, không phải kéo ngang
const WIDE_SEL = '.tbl-wrap,.scroll,.bg-w,.hv-scroll';
function fitWide() { document.querySelectorAll(WIDE_SEL).forEach(w => { const t = w.firstElementChild; if (!t || w.closest('.bill2,.tt-sheet')) return; t.style.zoom = ''; t.classList.remove('fw-wrap'); const cw = w.clientWidth; if (!cw || w.scrollWidth <= cw + 1) return; if (w.scrollWidth > cw * 1.5) t.classList.add('fw-wrap'); const sw = w.scrollWidth; if (sw > cw + 1) { t.style.zoom = Math.max(0.3, Math.floor(cw / sw * 1000) / 1000 - 0.004); const s2 = w.scrollWidth; if (s2 > cw + 1) t.style.zoom = Math.max(0.3, (parseFloat(t.style.zoom) * cw / s2) - 0.004).toFixed(3); } }); }
let fitWT; const fitWideSoon = () => { clearTimeout(fitWT); fitWT = setTimeout(fitWide, 60); };
if (typeof MutationObserver !== 'undefined') new MutationObserver(fitWideSoon).observe(document.documentElement, { childList: true, subtree: true });
window.addEventListener('resize', fitWideSoon);
function fitBill() { const b = $('.bill2') || $('.tt-sheet'); if (!b) return; const f = b.parentElement; b.style.transform = 'none'; const sc = Math.min(1, f.clientWidth / Math.max(b.classList.contains('tt-sheet') ? 660 : 1000, b.scrollWidth)); b.style.transform = `scale(${sc})`; b.style.margin = sc < 1 ? '0' : '0 auto'; f.style.height = Math.ceil(b.offsetHeight * sc) + 'px'; preHinh(); }
window.addEventListener('resize', fitBill);
function drawFakeQR() { const cv = $('#qrCv'); if (!cv) return; const g = cv.getContext('2d'); const n = 25, s = cv.width / n; let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.width); g.fillStyle = '#222';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (rnd() > .52) g.fillRect(x * s, y * s, s, s);
  [[0, 0], [n - 7, 0], [0, n - 7]].forEach(([x, y]) => { g.fillStyle = '#222'; g.fillRect(x * s, y * s, 7 * s, 7 * s); g.fillStyle = '#fff'; g.fillRect((x + 1) * s, (y + 1) * s, 5 * s, 5 * s); g.fillStyle = '#222'; g.fillRect((x + 2) * s, (y + 2) * s, 3 * s, 3 * s); });
  g.fillStyle = '#fff'; g.beginPath(); g.arc(cv.width / 2, cv.width / 2, 14, 0, 7); g.fill(); g.font = '20px sans-serif'; g.textAlign = 'center'; g.fillText('💗', cv.width / 2, cv.width / 2 + 7); }

/* ---- Tài khoản / bản quyền / cài đặt ---- */
R.account = () => `<div style="position:relative"><img src="assets/acct_girl.jpg" style="width:100%;max-height:300px;object-fit:cover;object-position:left;border-radius:0 0 30px 30px"><button class="back" onclick="history.back()">←</button>
  <div style="position:absolute;right:30px;top:60px" class="card"><div style="font-family:'Baloo 2';font-weight:800;font-size:34px;color:#1a1a1a">Xin chào bạn!</div><div style="font-weight:800">📱 Số điện thoại: ${esc(S.owner.phone)}</div>${CLOUD && fbUser ? `<div style="font-weight:800">📧 ${esc(fbUser.email || '')}</div>` : ''}</div></div>
  <div class="wrap">${[['👤', 'bg-pink', 'Thông tin cá nhân', 'Tên, tên tiệm, địa chỉ, số điện thoại', "go('#/settings')"], ['🔒', 'bg-orange', 'Đổi mật khẩu', 'Gửi email đặt lại mật khẩu', 'doiMatKhau()'], ['🛡️', 'bg-green', 'Bảo mật tài khoản', 'Cách đăng nhập, dữ liệu của bạn', 'baoMat()'], ['💻', 'bg-blue', 'Thiết bị này', 'Đồng bộ, đăng xuất máy này', 'thietBi()'], ['👑', 'bg-purple', 'Bản quyền ứng dụng', 'Xem trạng thái FREE / PRO', "go('#/license')"]].concat(licAdmin() ? [['🛡️', 'bg-red', 'Quản lý bản quyền', 'Cấp PRO, thêm ngày dùng thử cho chủ hụi / hụi viên', "go('#/admin')"]] : [])
    .map(([e, bg, t, s, f]) => `<div class="card mt row" style="cursor:pointer" onclick="${f || `soon('${t}')`}"><div class="stat" style="border:none;box-shadow:none;background:none;padding:0"><div class="bub ${bg}">${e}</div></div><div style="flex:1"><div style="font-family:'Baloo 2';font-weight:800;font-size:24px">${t}</div><div style="font-weight:700">${s}</div></div><span style="font-size:30px;color:#1a1a1a">›</span></div>`).join('')}
  <div class="bottom-bar"><button class="btn btn-pink btn-lg" onclick="logout()">⇥ ĐĂNG XUẤT</button></div></div>`;
R.license = () => `${header('Bản quyền ứng dụng', '', 'Một số điện thoại – Sử dụng được cả 2 ứng dụng')}
  <div class="wrap"><div class="grid g2">
    <div class="card"><div class="row"><img src="assets/icon_chu.jpg" style="width:110px;border-radius:24px"><div><div style="font-family:'Baloo 2';font-weight:800;font-size:32px;color:#1a1a1a">App Chủ Hụi</div><div style="font-weight:700">Quản lý dây hụi, hụi viên, thu chi và bill</div></div></div>
      <div class="pill-note mt" style="text-align:center;font-size:20px;color:var(--green2)">${licTrangThai()}</div>${licBangGia('chu')}
      ${['Tạo và quản lý dây hụi không giới hạn', 'Quản lý hụi viên, thu chi, công nợ', 'Gửi bill, thông báo tự động', 'Vòng quay hốt hụi, bốc thăm', 'Xuất Excel, thống kê chi tiết'].map(x => `<div class="list-item">✅ ${x}</div>`).join('')}
      <div class="bottom-bar">${licAdmin() ? `<button class="btn btn-pink" onclick="go('#/admin')">👑 Quản lý bản quyền</button>` : `<a class="btn btn-pink" href="https://zalo.me/${ADMIN_PHONE}" target="_blank">💬 Liên hệ mua PRO (Zalo ${ADMIN_PHONE})</a>`}</div></div>
    <div class="card"><div class="row"><img src="assets/icon_vien.jpg" style="width:110px;border-radius:24px"><div><div style="font-family:'Baloo 2';font-weight:800;font-size:32px;color:var(--blue)">App Hụi Viên</div><div style="font-weight:700">Theo dõi dây hụi, lịch đóng và công nợ</div></div></div>
      <div class="pill-note mt" style="text-align:center;font-size:18px;color:#e07b00">👑 Bảng giá App Hụi Viên</div>${licBangGia('hv')}
      ${['Xem thông tin các dây hụi đang tham gia', 'Xem lịch đóng và số tiền cần đóng', '🔒 Nhắc lịch đóng tự động (chỉ PRO)', '🔒 Xem chi tiết công nợ (chỉ PRO)'].map(x => `<div class="list-item">${x[0] === '🔒' ? '' : '✅ '}${x}</div>`).join('')}
      <div class="bottom-bar"><a class="btn btn-pink" href="https://zalo.me/${ADMIN_PHONE}" target="_blank">👑 Mua PRO App Hụi Viên</a></div></div>
  </div>
  <div class="card mt"><b>ℹ️ Lưu ý:</b> 1 số điện thoại dùng cả 2 app • Bản quyền 2 app riêng biệt • Mua PRO app nào chỉ mở khóa app đó. Đăng ký mới được dùng thử miễn phí ${TRIAL_DAYS} ngày. Hết hạn liên hệ quản lý để mua PRO hoặc xin thêm ngày dùng thử.</div></div>`;
R.settings = () => `${header('App Chủ Hụi', '⚙️ Cài Đặt Ứng Dụng')}
  <div class="wrap"><div class="card mt"><b style="font-size:17px">🔠 Cỡ chữ</b> <small style="color:#777">(chỉ áp dụng trên máy này)</small>
    <div class="cochu">${CO_CHU.map(([k, t, px]) => `<button class="${(localStorage.getItem('hui_cochu') || 'lon') === k ? 'on' : ''}" onclick="datCoChu('${k}')"><span style="font-size:${px}px">Aa</span>${t}</button>`).join('')}</div>
    <div class="f-note" style="margin:6px 0 0">Mắt kém chọn <b>Lớn</b> hoặc <b>Rất lớn</b>. Chữ, nút và bảng trong app phóng to theo.</div></div><div class="card mt" style="background:#fff6f6;border-color:#f5b5b5"><span><b>🗑 Dữ liệu</b><br><small>${S.days.length} dây · ${S.members.length} hụi viên – xóa để bắt đầu từ đầu, hoặc tải dữ liệu mẫu để thử</small></span><span class="dl-btns"><button class="btn btn-white btn-sm" onclick="nhapDuLieu()">📥 Nhập dữ liệu</button><button class="btn btn-white btn-sm" onclick="duLieuMau()">📦 Dữ liệu mẫu</button><button class="btn btn-white btn-sm" onclick="xoaDayHet()">🗑 Xóa dây (giữ HV)</button><button class="btn btn-white btn-sm" onclick="xoaHet()">🗑 Xóa hết</button></span></div><div class="card mt row between" style="gap:8px"><b>🎨 Giao diện: ${esc((billTh() || [])[0] || '')} · ${esc(BILL_DC[billDc()][1])}</b><button class="btn btn-pink btn-sm" onclick="doiNenBill()">Đổi màu & trang trí</button></div><div class="card mt">${cardH('🏠', 'Thông tin chủ hụi (hiện trên bill)')}
    <div class="field"><label>Tên tiệm hụi</label><input class="inp" id="s_shop" value="${esc(S.owner.shop)}"></div>
    <div class="field"><label>Điện thoại</label><input class="inp" id="s_phone" value="${esc(S.owner.phone)}"></div>
    <div class="field"><label>Địa chỉ</label><input class="inp" id="s_addr" value="${esc(S.owner.address)}"></div>
    ${cardH('🏦', 'Tài khoản & mã QR thu hụi')}
    <div class="f-note" style="margin:0 0 6px">Chụp / lưu mã QR nhận tiền từ app ngân hàng rồi bấm <b>Tải mã QR</b>. Mã QR hiện trên phiếu đóng hụi và nút <b>📱 Mã QR thu tiền</b> ở màn Thu tiền.</div>
    ${S.banks.map((bk, i) => `<div class="card mt" style="padding:12px;background:#fbf6ff">
      <div class="row between"><label class="chk"><input type="radio" name="bkdef" id="bk_def_${i}" ${bk.def ? 'checked' : ''}> Mặc định</label>${S.banks.length > 1 ? `<button class="btn btn-white btn-sm" onclick="xoaBank(${i})">🗑️</button>` : ''}</div>
      <div class="field"><label>Ngân hàng</label>${bankInp('bk_bank_' + i, bk.bank)}<div class="f-note bk-ok" style="margin:2px 0 0">${bankBin(bk) ? '✔ Bill tự tạo <b>mã QR có sẵn số tiền + nội dung</b>' : '⚠️ Bấm ô trên để chọn ngân hàng – bill sẽ tự tạo mã QR có số tiền'}</div></div>
      <div class="field"><label>Số tài khoản</label><input class="inp" id="bk_no_${i}" value="${esc(bk.no)}" inputmode="numeric"></div>
      <div class="field"><label>Chủ tài khoản</label><input class="inp" id="bk_holder_${i}" value="${esc(bk.holder)}"></div>
      <div style="text-align:center">${qrHtml(bk, 180, 1)}</div>
      <div class="grid g2 mt"><label class="btn btn-pink btn-sm" style="text-align:center">📷 ${bk.qr ? 'Đổi mã QR' : 'Tải mã QR'}<input type="file" accept="image/*" style="display:none" onchange="upQR(${i},this)"></label>${bk.qr ? `<button class="btn btn-white btn-sm" onclick="xoaQR(${i})">Xóa QR</button>` : ''}</div>
    </div>`).join('')}
    <button class="btn btn-white btn-sm mt" onclick="themBank()">＋ Thêm tài khoản</button>
    ${cardH('⏰', 'Phạt trễ & Pass hụi (áp dụng mọi dây)')}
    <div class="field"><label>Tiền phạt mặc định khi tạo dây mới (mỗi dây chủ hụi tự nhập lại được)</label><input class="inp" id="s_phat" inputmode="numeric" data-money value="${money(luat().phat)}" style="text-align:right" onfocus="selMoney(this)"></div>
    <div class="field"><label>Trễ bao nhiêu lần thì bị pass hụi (0 = không pass)</label><input class="inp" id="s_passSau" type="number" min="0" value="${luat().passSau}"></div>
    <div class="field"><label>Pass hụi sống: trừ bao nhiêu % tiền đã góp</label><input class="inp" id="s_passPct" type="number" min="0" max="100" value="${luat().passPct}"></div>
    <div class="field"><label><input type="checkbox" id="s_matThao" ${luat().matThao ? 'checked' : ''}> Pass hụi sống bị mất tiền thảo</label></div>
    <div class="f-note">Hụi viên trễ đủ số lần quy định → chủ hụi bấm Pass hụi. Chân hụi sống được hoàn lại: tiền đã góp − thảo − % trên. Chân đã hốt (hụi chết) vẫn phải đóng đủ.</div>
    <div class="bottom-bar"><button class="btn btn-pink" onclick="S.owner.luat={phat:parseMoney($('#s_phat').value),passSau:Math.max(0,parseInt($('#s_passSau').value)||0),passPct:Math.min(100,Math.max(0,parseFloat($('#s_passPct').value)||0)),matThao:$('#s_matThao').checked};Object.assign(S.owner,{shop:$('#s_shop').value,phone:$('#s_phone').value,address:$('#s_addr').value});syncBanks();if(!S.banks.some(b=>b.def))S.banks[0].def=true;log('Sửa cài đặt','');save();toast('✔ Đã lưu cài đặt')">💾 Lưu cài đặt</button>
    <button class="btn btn-white" onclick="askConfirm('Xóa toàn bộ dữ liệu và nạp lại dữ liệu mẫu?',()=>{localStorage.removeItem('hui_demo_v1');load();toast('Đã nạp lại dữ liệu mẫu');go('#/home')})">♻️ Nạp lại dữ liệu mẫu</button></div>
  </div></div>`;

/* ---- Xuất dữ liệu ---- */
/* ---- Thông tin dây hụi (1 tờ: danh sách chân, sống/chết, ngày, kỳ, thăm, tiền đóng, tiền hốt) ---- */
function ttRows(d) { const cs = daysChans(S, d.id), done = doneKy(S, d), rows = [], used = new Set();
  for (let k = 1; k <= done; k++) { const ky = kyOf(S, d.id, k); if (!ky) continue; const c = cs.find(x => x.id === ky.chanId); used.add(ky.chanId);
    const song = cs.find(x => x.id !== ky.chanId && (!wonKy(S, x) || wonKy(S, x) > k)); const tham = ky.tham ?? thamMD(d, k);
    rows.push({ c, k, dt: new Date(ky.date || kyDate(d, k)), sc: 'X', tham, dong: song ? dueOf(S, d, song, k) : d.gop - tham, hot: receiveOf(S, d, k, ky.chanId).net }); }
  const xk = d.xepKy || [];
  for (let k = done + 1; k <= d.soKy; k++) { const stt = xk[k - 1]; const c = stt && cs.find(x => x.stt === stt && !used.has(x.id) && !wonKy(S, x)); if (!c) continue; used.add(c.id); rows.push({ c, dt: kyDate(d, k), sc: 'V', kk: k }); }
  const co = new Set(rows.map(x => x.k || x.kk).filter(Boolean)); let kk = done + 1;
  cs.filter(c => !used.has(c.id)).forEach(c => { while (kk <= d.soKy && co.has(kk)) kk++; rows.push({ c, dt: kk <= d.soKy ? kyDate(d, kk) : null, sc: 'V' }); kk++; });
  return rows; }
const ttThao = d => d.kieuThao === 'ky1' ? `Thu kỳ 1: ${money(thaoChan(d))}` : d.thaoDV === 'pt' ? `Mỗi lần hốt: ${d.thaoPt || 0}%` : d.thaoDV === 'chan' ? `Mỗi chân: ${money(d.hoaHong || 0)}` : `Mỗi lần hốt: ${money(d.hoaHong || 0)}`;
const ttHotCuoi = d => { const n = daysChans(S, d.id).length; return (n - 1) * d.gop - (d.kieuThao === 'ky1' ? 0 : thaoOf(d, (n - 1) * d.gop, n - 1)) - (d.tienDan || 0); };
let ttMode = 'gon', ttTT = false, ttHide = new Set();
const ttWD = d => ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][new Date(d).getDay()];
const ttCols = [['ky', 'Kỳ'], ['tham', 'Thăm hốt'], ['dong', 'Tiền đóng'], ['hot', 'Tiền hốt']];
function ttGroups(d) { const rows = ttRows(d), g = new Map();
  rows.forEach(r => { const x = g.get(r.c.memberId) || { c: r.c, s: 0, ch: 0, ky: [], tham: 0, dong: 0, hot: 0, due: 0, paid: 0 }; g.set(r.c.memberId, x);
    if (r.k) { x.ch++; x.ky.push(r.k); x.tham += r.tham || 0; x.dong += r.dong || 0; x.hot += r.hot || 0; } else x.s++; });
  const done = doneKy(S, d);
  daysChans(S, d.id).forEach(c => { const x = g.get(c.memberId); if (!x) return; for (let k = 1; k <= done; k++) x.due += dueOf(S, d, c, k); x.paid += paidOf(S, c.id); });
  return [...g.values()]; }
const ttThKey = () => BILL_TH[S.owner.billTheme] || BILL_LE[S.owner.billTheme] ? S.owner.billTheme : 'tim'; // theo Giao diện trong Cài đặt
const mk = n => { n = Math.round(n || 0); return n >= 1e6 && n % 1e5 === 0 ? (n / 1e6).toLocaleString('vi-VN') + 'tr' : n % 1000 === 0 ? (n / 1000).toLocaleString('vi-VN') + 'k' : money(n); }; // tiền gọn: 980.000 → 980k
function ttGonSheet(d, id) { const G = ttGroups(d), rows = ttRows(d), t = new Date(), m = n => n ? n.toLocaleString('en-US') : '', sh = k => !ttHide.has(k), done = doneKy(S, d);
  const key = ttThKey(), th = BILL_TH[key] || BILL_LE[key], le = BILL_LE[key];
  const dead = rows.filter(r => r.k).sort((a, b) => a.k - b.k), live = G.filter(x => x.s), seen = new Set();
  const L = [...dead.map(r => ({ c: r.c, dead: 1, r })), ...live.map(x => ({ c: x.c, n: x.s }))];
  const ttc = c => { if (!ttTT || seen.has(c.memberId)) return ttTT ? '<td></td><td></td>' : ''; seen.add(c.memberId); const x = G.find(g => g.c.memberId === c.memberId); return `<td class="gr">${m(x.paid)}</td><td class="rd">${m(Math.max(0, x.due - x.paid))}</td>`; };
  const tot = rows.reduce((a, r) => (a.tham += r.tham || 0, a.dong += r.dong || 0, a.hot += r.hot || 0, a), { tham: 0, dong: 0, hot: 0 }), no = G.reduce((a, x) => a + Math.max(0, x.due - x.paid), 0);
  const bay = le ? (LE_BAY[key] || le[8].join(' ')).split(' ') : [];
  return `<div class="tt-in${le ? ' tt-le' : ''}${isTetK(key) && !['tetdo', 'tetde', 'tetdem'].includes(key) ? ' tt-sang' : ''}" style="--ta:${th[1]};--tb:${th[2]};--tl:${th[3]};--tbg:${th[4]};--ts:${th[5]};--tn:${th[6]};${le ? `background:${le[7]}` : ''}">
    ${le ? `<div class="tt-st">${[[4, 96], [96, 96], [50, 96]].map(([x, y], i) => `<span style="left:${x}%;top:${y}%">${tokH(bay[i % bay.length])}</span>`).join('')}</div>` : ''}
    <div class="tt-top"><div class="tt-shop"><b>${esc(S.owner.shop || '')}</b>${S.owner.address ? `<div>Địa chỉ: ${esc(S.owner.address)}</div>` : ''}<div>Điện thoại: ${esc(S.owner.phone || '')}</div></div>
      <div class="tt-ttl"><h2>THÔNG TIN DÂY HỤI</h2><div class="tt-dn">${esc(d.ma ? d.ma + ' - ' + d.ten : d.ten)}</div><div class="tt-ngay"><i>Ngày in: ${fdate(t)} - ${t.getHours()} giờ ${t.getMinutes()} phút</i></div></div>
      ${ttIcR(bay)}</div>
    <div class="tt-box"><div>Ngày mở hụi: <b>${fdate(d.batDau)}</b></div><div>Ngày mãn (dự kiến): <b>${fdate(kyDate(d, d.soKy))}</b></div>
      <div>Số kỳ: <b>${d.soKy}</b> <b class="rd">(${d.kieuThao === 'ky1' ? 'Thu thảo kỳ 1' : 'Thu thảo khi hốt'})</b></div><div>Số tiền: <b class="rd">${m(d.gop)}</b> - Khui: <b class="bl">${esc(chuKyName(d))}</b></div>
      <div>Hốt chót kỳ ${d.soKy}: <b class="bl">${m(ttHotCuoi(d))}</b></div><div>Đã khui: <b>${done}/${d.soKy} kỳ</b> · Loại: <b class="rd">${esc(loaiTen(d))}</b></div></div>
    <div class="tt-gon"><table class="tt-tb tt-g"><tr><th>#</th><th>HỤI VIÊN</th><th>SỐ CHÂN</th>${ttCols.filter(([k]) => sh(k)).map(([, n]) => `<th>${n.toUpperCase()}</th>`).join('')}${ttTT ? '<th>ĐÃ ĐÓNG</th><th>CÒN NỢ</th>' : ''}</tr>
      ${L.map((x, i) => `<tr class="${x.dead ? 'dc' : ''}"><td>${i + 1}</td><td class="l">${esc(memberName(x.c))}</td><td>${x.dead ? '<span class="tt-b c">C</span>' : `<span class="tt-b s">${x.n > 1 ? x.n + ' ' : ''}S</span>`}</td>${sh('ky') ? `<td>${x.dead ? `<b>${x.r.k}</b> <small>(${pad(x.r.dt.getDate())}/${pad(x.r.dt.getMonth() + 1)})</small>` : x.r && x.r.dt ? `<small style="color:#888;font-style:italic">${fdate(x.r.dt)}</small>` : ''}</td>` : ''}${sh('tham') ? `<td class="r">${x.dead ? m(x.r.tham) : ''}</td>` : ''}${sh('dong') ? `<td class="r">${x.dead ? m(x.r.dong) : ''}</td>` : ''}${sh('hot') ? `<td class="r">${x.dead ? m(x.r.hot) : ''}</td>` : ''}${ttc(x.c)}</tr>`).join('')}
      <tr class="tt-tong"><td></td><td>TỔNG CỘNG</td><td>${rows.length}</td>${sh('ky') ? '<td></td>' : ''}${sh('tham') ? `<td class="r rd">${m(tot.tham)}</td>` : ''}${sh('dong') ? `<td class="r rd">${m(tot.dong)}</td>` : ''}${sh('hot') ? `<td class="r rd">${m(tot.hot)}</td>` : ''}${ttTT ? `<td></td><td class="r rd">${m(no)}</td>` : ''}</tr></table>
      <div class="tt-dk"><b>Dự kiến<br>hốt</b>${Array.from({ length: d.soKy }, (_, i) => { const k = i + 1, dt = kyDate(d, k); return `<div class="${k <= done ? 'xong' : ''}">${k} - ${pad(dt.getDate())}/${pad(dt.getMonth() + 1)}(${ttWD(dt)})</div>`; }).join('')}</div></div>
    <div class="tt-foot tt-foot-cg">S = chân sống · C = chân chết (đã hốt) · ${esc(S.owner.shop || '')}</div></div>`; }
function ttBlock(id) { const d = day(id), b = (t, f, on) => `<button class="${on ? 'on' : ''}" onclick="${f}">${t}</button>`;
  return `<div class="seg seg4" style="margin-bottom:8px">${b('💰 Tất toán', 'ttTT=!ttTT;render()', ttTT)}${b('👁️ Ẩn / Hiện cột', 'ttAnCot()')}</div>
  <div class="bill-fit"><div class="tt-sheet tt-v2" id="billBox">${ttGonSheet(d, id)}</div></div>
  <div class="seg seg4 mt">${b('📄 PDF / In', 'inBill()')}${b('💬 Zalo', `guiTT('${id}')`)}${b('✉️ Tin nhắn', `ttTin('${id}')`)}${b('📗 Excel', `ttCSV('${id}')`)}</div>`; }
R.ttday = (id) => { dayTab = 'tt'; setTimeout(() => history.replaceState(null, '', '#/day/' + id)); return R.day(id); };
window.ttAnCot = () => modal(`${cardH('👁️', 'Ẩn / Hiện cột')}${ttCols.map(([k, n]) => `<label class="pay-line" style="cursor:pointer"><span>${n}</span><input type="checkbox" style="width:22px;height:22px" ${ttHide.has(k) ? '' : 'checked'} onchange="this.checked?ttHide.delete('${k}'):ttHide.add('${k}');render()"></label>`).join('')}<div class="bottom-bar"><button class="btn btn-pink" onclick="closeModal()">Xong</button></div>`);
window.ttTin = id => { const d = day(id), G = ttGroups(d), done = doneKy(S, d);
  const txt = [`📋 THÔNG TIN DÂY HỤI – ${d.ma ? d.ma + ' - ' : ''}${d.ten}`, `${S.owner.shop || ''}${S.owner.phone ? ' · ĐT: ' + S.owner.phone : ''}`, `Mở: ${fdate(d.batDau)} · Mãn (dự kiến): ${fdate(kyDate(d, d.soKy))}`, `Số kỳ: ${d.soKy} (đã khui ${done}) · Số tiền: ${money(d.gop)} · Khui: ${chuKyName(d)}`, `Hốt chót kỳ ${d.soKy}: ${money(ttHotCuoi(d))}`, '',
    ...G.map((x, i) => `${i + 1}. ${memberName(x.c)}: ${x.s ? x.s + ' sống' : ''}${x.s && x.ch ? ', ' : ''}${x.ch ? x.ch + ' chết (kỳ ' + x.ky.join(', ') + ')' : ''}`)].join('\n');
  const mm = modal(`${cardH('💬', 'Tin nhắn thông tin dây')}<textarea class="inp" style="height:46vh;font-size:14px">${esc(txt)}</textarea><div class="grid g2 mt"><button class="btn btn-pink" id="tt_sh">💬 Gửi / Chia sẻ</button><button class="btn btn-white" id="tt_cp">📋 Sao chép</button></div><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button></div>`);
  const val = () => $('textarea', mm).value;
  $('#tt_cp', mm).onclick = async () => { try { await navigator.clipboard.writeText(val()); toast('📋 Đã sao chép – dán vào Zalo'); } catch (e) { $('textarea', mm).select(); document.execCommand('copy'); toast('📋 Đã sao chép'); } };
  $('#tt_sh', mm).onclick = async () => { if (navigator.share) { try { await navigator.share({ text: val() }); } catch (e) {} } else $('#tt_cp', mm).onclick(); }; };
window.guiSheet = async (title, fname) => { if (await guiNgay(fname + '.png', title)) return; toast('⏳ Đang tạo hình…'); let cv; try { cv = await billHinh(); } catch (e) { return toast('⚠️ Không tạo được hình'); }
  const blob = await new Promise(r => cv.toBlob(r, 'image/png')); const file = new File([blob], fname + '.png', { type: 'image/png' }), url = URL.createObjectURL(blob);
  window.__billFile = file; window.__billUrl = url; window.__billWhy = 'tt'; window.__billMid = '';
  modal(`${cardH('📋', esc(title))}<img src="${url}" style="width:100%;border-radius:10px;border:1px solid #ddd"><div class="grid g2 mt"><button class="btn btn-pink" onclick="shareBill()">💬 Gửi Zalo</button><button class="btn btn-white" onclick="taiBill()">🖼️ Lưu hình</button></div><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button></div>`); };
/* ---- Lịch khui hụi & Lịch đóng hụi (theo ngày, tất cả dây) ---- */
let lichTab = 'khui'; let lichTK = false;
const ymd = t => `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
const THU = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
function lichKys(ds) { const out = [];
  S.days.filter(d => d.trangThai !== 'tamdung').forEach(d => { for (let k = 1; k <= d.soKy; k++) { const t = kyDate(d, k); const y = ymd(t); if (y > ds) break; if (y === ds) {
    const g = d.gioKhui && d.gioKhui.length ? d.gioKhui : ['08:00']; out.push({ d, k, gio: g[perLan(d.chuKy) > 1 ? (k - 1) % perLan(d.chuKy) % g.length : 0] || g[0], xong: !!kyOf(S, d.id, k) }); } } });
  return out.sort((a, b) => a.gio.localeCompare(b.gio) || a.d.gop - b.d.gop || (a.d.ten || a.d.ma).localeCompare(b.d.ten || b.d.ma)); }
const ttIcR = bay => `<div class="tt-shop tt-icr">${bay.length ? [1, 2, 3].map(i => `<span>${tokH(bay[i % bay.length])}</span>`).join('') : ''}</div>`;
function lichWrap(title, ds, inner) { const key = ttThKey(), th = BILL_TH[key] || BILL_LE[key], le = BILL_LE[key], t = new Date(ds + 'T00:00'), bay = le ? (LE_BAY[key] || le[8].join(' ')).split(' ') : [];
  return `<div class="tt-in${le ? ' tt-le' : ''}${isTetK(key) && !['tetdo', 'tetde', 'tetdem'].includes(key) ? ' tt-sang' : ''}" style="--ta:${th[1]};--tb:${th[2]};--tl:${th[3]};--tbg:${th[4]};--ts:${th[5]};--tn:${th[6]};${le ? `background:${le[7].replace(/radial-gradient\(circle at 8% 12%[^)]*\),?/, '')}` : ''}">
    ${le ? `<div class="tt-st">${[[4, 96], [96, 96], [50, 96]].map(([x, y], i) => `<span style="left:${x}%;top:${y}%">${tokH(bay[i % bay.length])}</span>`).join('')}</div>` : ''}
    <div class="tt-top"><div class="tt-shop"><b>${esc(S.owner.shop || '')}</b>${S.owner.address ? `<div>Địa chỉ: ${esc(S.owner.address)}</div>` : ''}<div>Điện thoại: ${esc(S.owner.phone || '')}</div></div>
      <div class="tt-ttl"><h2>${title}</h2><div class="tt-dn">${THU[t.getDay()]}, Ngày ${fdate(t)}</div></div>${ttIcR(bay)}</div>
    ${inner}<div class="tt-foot">${esc(S.owner.shop || '')}</div></div>`; }
function lichKhuiSheet(ds) { const L = lichKys(ds), a = L.filter(x => !x.xong), b = L.filter(x => x.xong), m = n => n.toLocaleString('en-US');
  const row = (x, i) => `<tr class="${x.k === 1 ? 'tt-moi' : x.k === x.d.soKy ? 'tt-man' : ''}"><td>${i}</td><td class="rd">${esc(x.gio)}</td><td class="l" style="color:${mauDay(x.d)}">${esc(x.d.ma ? x.d.ma + ' - ' + x.d.ten : x.d.ten)}</td><td class="r">${m(x.d.gop)}</td><td>${esc(chuKyName(x.d).replace(' khui 1 lần', ''))}</td><td>${fdate(x.d.batDau)}</td><td>${fdate(kyDate(x.d, x.d.soKy))}</td><td>${x.k}/${x.d.soKy}</td></tr>`;
  return `<table class="tt-tb tt-g"><tr><th>#</th><th>Giờ hốt</th><th>Mã số</th><th>Số tiền</th><th>Khui / lần</th><th>Ngày mở</th><th>Ngày mãn<br>(dự kiến)</th><th>Kỳ hụi /<br>số chân</th></tr>
    ${a.map((x, i) => row(x, i + 1)).join('')}${b.length ? `<tr><td></td><td></td><td class="l gr" colspan="6">Đã hốt ${b.length} dây</td></tr>${b.map((x, i) => row(x, a.length + i + 1)).join('')}` : ''}
    ${L.length ? '' : '<tr><td colspan="8" style="padding:14px;color:#888">Không có dây nào khui ngày này</td></tr>'}</table>
    ${L.some(x => x.k === 1 || x.k === x.d.soKy) ? `<div class="tt-chu-y">${L.some(x => x.k === 1) ? '<i><span class="cy-moi"></span>Dây bắt đầu khui hôm nay</i>' : ''}${L.some(x => x.k === x.d.soKy && x.k !== 1) ? '<i><span class="cy-man"></span>Dây mãn hôm nay</i>' : ''}</div>` : ''}`; }
function lichDongData(ds) { const g = new Map();
  lichKys(ds).forEach(({ d, k }) => daysChans(S, d.id).forEach(c => { const due = dueOf(S, d, c, k); if (!due) return; const x = g.get(c.memberId) || { c, it: [], due: 0, paid: 0 }; g.set(c.memberId, x);
    const p = Math.min(due, paidOf(S, c.id, k)); x.it.push({ d, k, t: `${d.ten || d.ma}${daysChans(S, d.id).filter(y => y.memberId === c.memberId).length > 1 ? ' c' + c.stt : ''}` }); x.due += due; x.paid += p; }));
  return [...g.values()].sort((a, b) => (b.due - b.paid) - (a.due - a.paid) || memberName(a.c).localeCompare(memberName(b.c))); }
function lichDongSheet(ds) { const G = lichDongData(ds), m = n => n ? n.toLocaleString('en-US') : '', tot = G.reduce((a, x) => (a.due += x.due, a.paid += x.paid, a), { due: 0, paid: 0 });
  return `<table class="tt-tb tt-g"><tr><th>#</th><th>Hụi viên</th><th>SĐT</th><th>Dây đóng</th><th>Phải đóng</th><th>Đã đóng</th><th>Còn lại</th></tr>
    ${G.map((x, i) => { const mb = member(x.c.memberId) || {}; return `<tr class="${x.paid >= x.due ? 'dc' : ''}"><td>${i + 1}</td><td class="l">${esc(memberName(x.c))}</td><td>${esc(mb.phone || '')}</td><td class="l" style="white-space:normal;font-size:11px">${x.it.map(y => `<span class="${y.k === 1 ? 'cy-moi' : y.k === y.d.soKy ? 'cy-man' : ''}" style="color:${mauDay(y.d)}">${esc(y.t)}</span>`).join(', ')}</td><td class="r">${m(x.due)}</td><td class="r gr">${m(x.paid)}</td><td class="r rd">${x.paid >= x.due ? '✓' : m(x.due - x.paid)}</td></tr>`; }).join('')}
    ${G.length ? `<tr class="tt-tong"><td></td><td colspan="3">TỔNG CỘNG (${G.length} người)</td><td class="r">${m(tot.due)}</td><td class="r gr">${m(tot.paid)}</td><td class="r rd">${m(tot.due - tot.paid)}</td></tr>` : '<tr><td colspan="7" style="padding:14px;color:#888">Không có ai phải đóng ngày này</td></tr>'}</table>
    ${G.some(x => x.it.some(y => y.k === 1 || y.k === y.d.soKy)) ? `<div class="tt-chu-y">${G.some(x => x.it.some(y => y.k === 1)) ? '<i><span class="cy-moi"></span>Có dây bắt đầu khui hôm nay</i>' : ''}${G.some(x => x.it.some(y => y.k === y.d.soKy && y.k !== 1)) ? '<i><span class="cy-man"></span>Có dây mãn hôm nay</i>' : ''}</div>` : ''}`; }
// 💰 SỔ QUỸ: thu = tiền hụi viên đóng (S.pays, bỏ phần cấn trừ vào tiền hốt) + phiếu thu tay; chi = phiếu giao đã giao (trừ phần đã cấn đóng) + phiếu chi tay
let quyKy = 'thang', quyNgay = '', quyLoc = 'all';
function quyDong() { const L = [], TRU = 'Trừ vào tiền hốt';
  S.pays.forEach(p => { if (p.note === TRU || !(p.amount > 0)) return; const c = S.chans.find(x => x.id === p.chanId), d = day(p.dayId || (c && c.dayId)); L.push({ t: p.t, loai: 'thu', tien: p.amount, ht: p.method === 'ck' ? 'CK' : 'TM', nd: `Đóng hụi – ${c ? esc(memberName(c)) : '?'}`, sub: d ? `${esc(d.ten || d.ma)} · kỳ ${p.k}` : '', mid: c && c.memberId }); });
  (S.bills || []).forEach(b => { if (b.huy || !b.xnGiao || !day(b.dayId)) return; const n = (b.giao || 0) - (b.truDong || 0); if (!n) return; L.push({ t: b.xnGiao, loai: n > 0 ? 'chi' : 'thu', tien: Math.abs(n), ht: 'TM', nd: `Giao hụi – ${esc(b.hv || '')}`, sub: `${esc(b.ten || b.ma || '')} · kỳ ${b.k} · ${b.so}${b.truDong ? ` · đã trừ đóng ${money(b.truDong)}` : ''}` }); });
  (S.quy || []).forEach(q => L.push({ t: q.t, loai: q.loai, tien: q.tien, ht: q.ht || 'TM', nd: (q.loai === 'thu' ? 'Phiếu thu' : 'Phiếu chi') + ' – ' + esc(q.nd || ''), sub: [q.so, q.ng && esc(q.ng)].filter(Boolean).join(' · '), qid: q.id }));
  return L.sort((a, b) => new Date(b.t) - new Date(a.t)); }
const quyKhoang = () => { const n = new Date(), h = ymd(n), base = quyNgay || h; if (quyKy === 'ngay') return [base, base]; if (quyKy === 'thang') return [base.slice(0, 8) + '01', base.slice(0, 8) + '31']; return ['0000-00-00', '9999-12-31']; };
R.soquy = () => { const [tu, den] = quyKhoang(), all = quyDong(), inR = x => { const y = ymd(new Date(x.t)); return y >= tu && y <= den; };
  const ton = L => L.reduce((a, x) => a + (x.loai === 'thu' ? x.tien : -x.tien), 0), truoc = all.filter(x => ymd(new Date(x.t)) < tu);
  let L = all.filter(inR); const thu = L.filter(x => x.loai === 'thu').reduce((a, x) => a + x.tien, 0), chi = L.filter(x => x.loai === 'chi').reduce((a, x) => a + x.tien, 0), dau = ton(truoc);
  if (quyLoc !== 'all') L = L.filter(x => x.loai === quyLoc);
  const b = (t, f, on) => `<button class="${on ? 'on' : ''}" onclick="${f}">${t}</button>`, base = quyNgay || ymd(new Date());
  const nhan = quyKy === 'ngay' ? fdate(base) : quyKy === 'thang' ? 'Tháng ' + base.slice(5, 7) + '/' + base.slice(0, 4) : 'Tất cả';
  const dich = n => { const t = new Date(base + 'T12:00'); if (quyKy === 'thang') t.setMonth(t.getMonth() + n, 1); else t.setDate(t.getDate() + n); return ymd(t); };
  return `${header('App Chủ Hụi', '💰 Sổ Quỹ', 'Phiếu thu · Phiếu chi · Tồn quỹ')}
  <div class="wrap"><div class="card" style="padding:10px 8px">
    <div class="seg seg4" style="margin-bottom:8px">${b('Theo ngày', "quyKy='ngay';render()", quyKy === 'ngay')}${b('Theo tháng', "quyKy='thang';render()", quyKy === 'thang')}${b('Tất cả', "quyKy='all';render()", quyKy === 'all')}</div>
    ${quyKy !== 'all' ? `<div class="row between" style="margin-bottom:8px"><button class="icon-btn" onclick="quyNgay='${dich(-1)}';render()">◀</button><b style="font-size:17px">📅 ${nhan}</b><button class="icon-btn" onclick="quyNgay='${dich(1)}';render()">▶</button></div>` : ''}
    <div class="quy-sum"><div><small>Tồn đầu</small><b>${money(dau)}</b></div><div class="t"><small>Tổng thu</small><b>+${money(thu)}</b></div><div class="c"><small>Tổng chi</small><b>-${money(chi)}</b></div><div class="k"><small>Tồn cuối</small><b>${money(dau + thu - chi)}</b></div></div>
    <div class="grid g2 mt"><button class="btn btn-green" onclick="phieuQuy('thu')">➕ Phiếu thu</button><button class="btn btn-pink" onclick="phieuQuy('chi')">➖ Phiếu chi</button></div>
    <div class="seg mt" style="display:flex">${b('Tất cả', "quyLoc='all';render()", quyLoc === 'all')}${b('📥 Thu', "quyLoc='thu';render()", quyLoc === 'thu')}${b('📤 Chi', "quyLoc='chi';render()", quyLoc === 'chi')}</div>
    <div class="mt quy-tb"><table class="bg" style="width:100%;table-layout:fixed"><colgroup><col style="width:58px"><col><col style="width:118px"></colgroup><tr><th class="l">Ngày</th><th class="l">Nội dung</th><th>Số tiền</th></tr>
    ${L.map(x => `<tr${x.qid ? ` onclick="phieuQuy('${x.loai}','${x.qid}')" style="cursor:pointer"` : x.mid ? ` onclick="go('#/bill/${x.mid}')" style="cursor:pointer"` : ''}><td class="l">${fdate(x.t).slice(0, 5)}${(h => h !== '00:00' ? `<span class="s">${h}</span>` : '')(new Date(x.t).toTimeString().slice(0, 5))}</td><td class="l" style="white-space:normal"><b style="font-weight:700">${x.nd}</b><span class="s">${x.ht === 'CK' ? '🏦 CK' : '💵 TM'}${x.sub ? ' · ' + x.sub : ''}</span></td><td class="${x.loai === 'thu' ? 'c-green' : 'c-red'}" style="font-weight:800">${x.loai === 'thu' ? '+' : '-'}${money(x.tien)}</td></tr>`).join('') || '<tr><td colspan="3" class="empty">Chưa có phiếu nào</td></tr>'}
    <tr class="tong"><td class="l" colspan="2">TỔNG ${L.length} phiếu</td><td>${money(ton(L))}</td></tr></table></div>
    <div class="nh-note mt">💡 Tiền hụi viên đóng và phiếu giao hụi <b>tự vào sổ</b>. Chi phí khác (tiền trà, quà, vay mượn…) bấm <b>Phiếu thu / Phiếu chi</b> để ghi.</div>
  </div></div>`; };
window.phieuQuy = (loai, id) => { S.quy = S.quy || []; const q = id ? S.quy.find(x => x.id === id) : null; const v = q || { loai, t: new Date().toISOString(), tien: 0, nd: '', ng: '', ht: 'TM' };
  const now = new Date(v.t), loc = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
  const m = modal(`<div class="quy-f">${cardH(loai === 'thu' ? '📥' : '📤', (q ? 'Sửa ' : '') + (loai === 'thu' ? 'Phiếu thu' : 'Phiếu chi'))}
    <div class="field"><label>Số tiền</label><input class="inp" id="q_tien" inputmode="numeric" value="${v.tien ? v.tien.toLocaleString('vi-VN') : ''}" placeholder="0" oninput="this.value=this.value.replace(/\\D/g,'').replace(/\\B(?=(\\d{3})+(?!\\d))/g,'.')"></div>
    <div class="field"><label>Nội dung</label><input class="inp" id="q_nd" value="${esc(v.nd)}" placeholder="${loai === 'thu' ? 'VD: thu tiền phạt, tiền trả nợ…' : 'VD: tiền trà nước, quà khui hụi…'}"></div>
    <div class="field"><label>${loai === 'thu' ? 'Người nộp' : 'Người nhận'}</label><input class="inp" id="q_ng" value="${esc(v.ng || '')}" placeholder="(không bắt buộc)"></div>
    <div class="field"><label>Ngày giờ</label><input class="inp" type="datetime-local" id="q_t" value="${loc}"></div><div class="field"><label>Hình thức</label><select class="inp" id="q_ht"><option value="TM"${v.ht !== 'CK' ? ' selected' : ''}>💵 Tiền mặt</option><option value="CK"${v.ht === 'CK' ? ' selected' : ''}>🏦 Chuyển khoản</option></select></div>
    <div class="bottom-bar">${q ? `<button class="btn btn-white" id="q_del" style="color:#c62828">🗑️ Xóa</button>` : `<button class="btn btn-white" onclick="closeModal()">Hủy</button>`}<button class="btn ${loai === 'thu' ? 'btn-green' : 'btn-pink'}" id="q_ok">💾 Lưu</button></div></div>`);
  $('#q_ok', m).onclick = () => { const tien = +($('#q_tien', m).value || '').replace(/\D/g, ''); if (!tien) return toast('Nhập số tiền'); const nd = $('#q_nd', m).value.trim(); if (!nd) return toast('Nhập nội dung');
    const t = $('#q_t', m).value ? new Date($('#q_t', m).value).toISOString() : new Date().toISOString();
    if (q) Object.assign(q, { tien, nd, ng: $('#q_ng', m).value.trim(), t, ht: $('#q_ht', m).value });
    else { S.quyNo = (S.quyNo || 0) + 1; S.quy.push({ id: uid('q'), so: (loai === 'thu' ? 'PT' : 'PC') + String(S.quyNo).padStart(4, '0'), loai, tien, nd, ng: $('#q_ng', m).value.trim(), t, ht: $('#q_ht', m).value }); }
    log(loai === 'thu' ? 'Phiếu thu' : 'Phiếu chi', `${nd} – ${money(tien)}`); save(); m.remove(); render(); toast('✔ Đã lưu'); };
  if (q) $('#q_del', m).onclick = () => askConfirm('Xóa phiếu này?', () => { S.quy = S.quy.filter(x => x.id !== id); save(); m.remove(); render(); toast('Đã xóa'); }); };
// 📈 THỐNG KÊ / DASHBOARD
const tienGon = n => { const a = Math.abs(n); return (n < 0 ? '-' : '') + (a >= 1e9 ? +(a / 1e9).toFixed(1) + ' tỷ' : a >= 1e6 ? +(a / 1e6).toFixed(1) + 'tr' : a >= 1e3 ? Math.round(a / 1e3) + 'k' : a); };
window.dbTip = (ev, t) => { ev.stopPropagation(); let d = document.getElementById('dbTip'); if (!d) { d = document.createElement('div'); d.id = 'dbTip'; document.body.appendChild(d); document.addEventListener('click', () => d.style.display = 'none'); }
  d.innerHTML = t; d.style.display = 'block'; const x = Math.min(innerWidth - d.offsetWidth - 8, Math.max(8, ev.clientX - d.offsetWidth / 2)); d.style.left = x + 'px'; d.style.top = (ev.clientY - d.offsetHeight - 12) + 'px'; };
function dbCot(items, series) { // biểu đồ cột (1-2 nhóm), items: [{lab, vals:[...], tip}]
  const W = 340, H = 170, L = 34, B = 22, T = 10, max = Math.max(1, ...items.flatMap(x => x.vals)), n = items.length, gw = (W - L) / n, ns = series.length, bw = Math.min(22, (gw - 10) / ns);
  const nice = (() => { const r = max / 4, p = Math.pow(10, Math.floor(Math.log10(r))), m = [1, 2, 2.5, 5, 10].find(m => m * p >= r); return m * p; })(), top = nice * 4, y = v => T + (H - T - B) * (1 - v / top);
  let g = ''; for (let i = 0; i <= 4; i++) { const v = nice * i, yy = y(v); g += `<line x1="${L}" x2="${W}" y1="${yy}" y2="${yy}" stroke="${i ? '#eee' : '#ccc'}"/><text x="${L - 4}" y="${yy + 4}" text-anchor="end" class="ax">${tienGon(v)}</text>`; }
  items.forEach((it, i) => { const x0 = L + gw * i + (gw - bw * ns - 2 * (ns - 1)) / 2; it.vals.forEach((v, j) => { const x = x0 + j * (bw + 2), h = Math.max(0, y(0) - y(v)), r = Math.min(4, h, bw / 2);
      g += `<g onclick="dbTip(event,'${it.tip.replace(/'/g, '')}')" style="cursor:pointer"><rect x="${x - 3}" y="${T}" width="${bw + 6}" height="${H - T - B}" fill="transparent"/>${h > 0 ? `<path d="M${x},${y(0)}V${y(v) + r}Q${x},${y(v)} ${x + r},${y(v)}H${x + bw - r}Q${x + bw},${y(v)} ${x + bw},${y(v) + r}V${y(0)}Z" fill="${series[j].c}"/>` : ''}</g>`; });
    g += `<text x="${L + gw * i + gw / 2}" y="${H - 6}" text-anchor="middle" class="ax">${it.lab}</text>`; });
  return `${ns > 1 ? `<div class="db-lg">${series.map(x => `<span><i style="background:${x.c}"></i>${x.n}</span>`).join('')}</div>` : ''}<svg viewBox="0 0 ${W} ${H}" class="db-svg">${g}</svg>`; }
function dbNgang(items, c) { // thanh ngang: [{lab, sub, v, tip}]
  const max = Math.max(1, ...items.map(x => x.v));
  return items.map(x => `<div class="db-row" onclick="dbTip(event,'${x.tip.replace(/'/g, '')}')"><div class="db-rl"><b>${x.lab}</b>${x.sub ? `<small>${x.sub}</small>` : ''}</div><div class="db-bar"><i style="width:${Math.max(2, x.v / max * 100)}%;background:${c}"></i></div><div class="db-rv">${x.txt || tienGon(x.v)}</div></div>`).join(''); }
let dbBang = false;
R.thongke = () => { const now = new Date(), hom = ymd(now), BLUE = '#257de0', ORANGE = '#f47230';
  const running = S.days.filter(d => d.trangThai === 'chay' && doneKy(S, d) < d.soKy), cd = chuaDong(), thieu = cd.reduce((a, g) => a + g.tien, 0), Q = quyDong();
  const thang = []; for (let i = 5; i >= 0; i--) { const t = new Date(now.getFullYear(), now.getMonth() - i, 1), key = ymd(t).slice(0, 7); const L = Q.filter(x => ymd(new Date(x.t)).slice(0, 7) === key); const th = L.filter(x => x.loai === 'thu').reduce((a, x) => a + x.tien, 0), ch = L.filter(x => x.loai === 'chi').reduce((a, x) => a + x.tien, 0);
    thang.push({ lab: 'T' + (t.getMonth() + 1), vals: [th, ch], tip: `<b>Tháng ${t.getMonth() + 1}/${t.getFullYear()}</b><br>Thu: ${money(th)}<br>Chi: ${money(ch)}<br>Chênh: ${money(th - ch)}` }); }
  const tonQ = Q.reduce((a, x) => a + (x.loai === 'thu' ? x.tien : -x.tien), 0), thuT = thang[5].vals[0];
  const byD = new Map(); cd.forEach(g => g.items.forEach(x => { const o = byD.get(x.d.id) || { d: x.d, v: 0, n: new Set() }; o.v += x.thieu; o.n.add(g.m.id); byD.set(x.d.id, o); }));
  const thieuDay = [...byD.values()].sort((a, b) => b.v - a.v).slice(0, 8).map(o => ({ lab: esc(o.d.ten || o.d.ma), sub: o.n.size + ' người', v: o.v, tip: `<b>${esc(o.d.ten || o.d.ma)}</b><br>Còn thiếu ${money(o.v)}<br>${o.n.size} hụi viên` }));
  const tuan = []; for (let i = 0; i < 7; i++) { const t = new Date(now); t.setDate(t.getDate() + i); const ds = ymd(t); let v = 0, nd = 0;
    S.days.forEach(d => { if (d.trangThai !== 'chay' || d.loai === 'hotky1') return; for (let k = 1; k <= d.soKy; k++) { const ng = ymd(kyDate(d, k)); if (ng > ds) break; if (ng !== ds) continue; nd++; daysChans(S, d.id).forEach(c => { if (c.pass) return; v += Math.max(0, dueOf(S, d, c, k) - paidOf(S, c.id, k)); }); } });
    tuan.push({ lab: i ? `${t.getDate()}/${t.getMonth() + 1}` : 'Nay', vals: [v], tip: `<b>${fdate(ds)}</b><br>Dự kiến thu ${money(v)}<br>${nd} dây khui` }); }
  const tienDo = running.map(d => { const dn = doneKy(S, d); return { lab: `<span style="color:${mauDay(d)}">${esc(d.ten || d.ma)}</span>`, sub: `mãn ${fdate(ymd(kyDate(d, d.soKy))).slice(0, 5)}`, v: dn / d.soKy, txt: `${dn}/${d.soKy}`, tip: `<b>${esc(d.ten || d.ma)}</b><br>Đã khui ${dn}/${d.soKy} kỳ<br>Mãn dự kiến ${fdate(ymd(kyDate(d, d.soKy)))}` }; }).sort((a, b) => b.v - a.v);
  const tbl = (head, rows) => `<table class="bg" style="width:100%"><tr>${head.map((h, i) => `<th class="${i ? '' : 'l'}">${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map((c, i) => `<td class="${i ? '' : 'l'}">${c}</td>`).join('')}</tr>`).join('')}</table>`;
  const box = (t, body, bang) => `<div class="card mt db-card"><div class="row between"><b class="db-t">${t}</b>${bang ? `<button class="nh-b" onclick="dbBang=!dbBang;render()">${dbBang ? '📈 Biểu đồ' : '📋 Bảng số'}</button>` : ''}</div>${dbBang && bang ? bang : body}</div>`;
  return `${header('App Chủ Hụi', '📈 Thống Kê', 'Tổng quan tiền hụi')}
  <div class="wrap">
    <div class="db-tiles"><div><small>Dây đang chạy</small><b>${running.length}</b></div><div><small>Hụi viên</small><b>${new Set(S.chans.map(c => c.memberId)).size}</b></div><div onclick="xemNhac('dong')" style="cursor:pointer"><small>Còn thiếu</small><b class="c-red">${tienGon(thieu)}</b></div><div onclick="go('#/soquy')" style="cursor:pointer"><small>Thu tháng này</small><b class="c-green">${tienGon(thuT)}</b></div></div>
    ${box('💵 Thu / Chi 6 tháng', dbCot(thang, [{ n: 'Thu', c: BLUE }, { n: 'Chi', c: ORANGE }]), tbl(['Tháng', 'Thu', 'Chi', 'Chênh'], thang.map(x => [x.lab, money(x.vals[0]), money(x.vals[1]), money(x.vals[0] - x.vals[1])])))}
    ${box('📅 Dự kiến thu 7 ngày tới', dbCot(tuan, [{ n: 'Dự kiến thu', c: BLUE }]), tbl(['Ngày', 'Dự kiến thu'], tuan.map(x => [x.lab, money(x.vals[0])])))}
    ${box('💸 Còn thiếu theo dây', thieuDay.length ? dbNgang(thieuDay, ORANGE) : '<div class="nh-note">✔ Không ai còn thiếu</div>')}
    ${box('🧵 Tiến độ dây đang chạy', tienDo.length ? dbNgang(tienDo, BLUE) : '<div class="nh-note">Chưa có dây đang chạy</div>')}
    <div class="nh-note mt">💡 Chạm vào cột / thanh để xem số chi tiết. Thu chi lấy từ <u onclick="go('#/soquy')">Sổ quỹ</u>.</div>
  </div>`; };
R.lich = (arg) => { if (arg === 'dong') { lichTab = 'dong'; lichTK = true; arg = ''; history.replaceState(null, '', '#/lich/' + ymd(new Date())); } else if (!arg) lichTK = false; if (lichTK && lichTab === 'khui') lichTab = 'chot'; if (!lichTK && lichTab === 'chot') lichTab = 'khui'; const ds = /^\d{4}-\d\d-\d\d$/.test(arg || '') ? arg : ymd(new Date()), sh = n => { const t = new Date(ds + 'T00:00'); t.setDate(t.getDate() + n); return ymd(t); };
  const b = (t, f, on, nt) => `<button class="${on ? 'on' : ''} ${nt || ''}" onclick="${f}">${t}</button>`;
  const nChua = lichKys(ds).filter(x => !x.xong).length;
  return `${header('App Chủ Hụi', lichTK ? '📊 Tổng Kết Ngày' : lichTab === 'khui' ? '📅 Lịch Khui Hụi' : '💰 Lịch Đóng Hụi', lichTK ? 'Chốt hụi · thu tiền · tổng kết trong ngày' : 'Tất cả dây hụi theo ngày')}
  <div class="wrap"><div class="card" style="padding:10px 8px">
    <div class="seg seg4${lichTK ? ' seg-nt' : ''}" style="margin-bottom:8px">${lichTK ? b(`👑 Chốt hụi${nChua ? ` <span class="chot-n">${nChua}</span>` : ''}`, "lichTab='chot';render()", lichTab === 'chot', 'nt-y') : b('📅 Lịch khui hụi', "lichTab='khui';render()", lichTab === 'khui')}${b('💰 Lịch đóng hụi', "lichTab='dong';render()", lichTab === 'dong', lichTK ? 'nt-c' : '')}${(() => { const G = lichDongData(ds), n = ds === ymd(new Date()) ? G.filter(x => !guiHN(x.c.memberId)).length : G.length; return b(`🧾 Bill hụi viên${n ? ` <span class="chot-n">${n}</span>` : ''}`, "lichTab='bill';render()", lichTab === 'bill', 'nt-g'); })()}</div>
    <div class="row ngay-row" style="gap:6px;justify-content:center;margin-bottom:8px"><div class="seg"><button onclick="go('#/lich/${sh(-1)}')">◀</button></div><input type="date" class="inp" style="max-width:170px" value="${ds}" onchange="this.value&&go('#/lich/'+this.value)"><div class="seg"><button onclick="go('#/lich/${sh(1)}')">▶</button></div><div class="seg"><button onclick="go('#/lich/${ymd(new Date())}')">Hôm nay</button></div></div>
    ${lichTab === 'chot' ? chotNgayHtml(ds) : ''}
    ${lichTab === 'dong' ? tkNgayHtml(ds) : ''}
    ${lichTab === 'chot' || lichTab === 'bill' || lichTK ? '' : `<div class="bill-fit"><div class="tt-sheet tt-v2" id="billBox">${lichWrap(lichTab === 'khui' ? 'LỊCH KHUI HỤI' : 'LỊCH ĐÓNG HỤI', ds, lichTab === 'khui' ? lichKhuiSheet(ds) : lichDongSheet(ds))}</div></div>`}
    ${lichTab === 'bill' ? lichBillDs(ds) || `<div class="empty">Không có ai phải đóng ngày ${fdate(new Date(ds + 'T00:00'))}</div>` : ''}
    ${lichTab === 'chot' || lichTab === 'bill' || lichTK ? '' : `<div class="seg seg4 mt">${b('📄 PDF / In', 'inBill()')}${b('💬 Zalo', `guiSheet('${lichTab === 'khui' ? 'Lịch khui hụi' : 'Lịch đóng hụi'} ${fdate(new Date(ds + 'T00:00'))}','lich-${lichTab}-${ds}')`)}${lichTab === 'dong' ? b('🔔 Nhắc đóng', `lichNhac('${ds}')`) : ''}${b('📗 Excel', `lichCSV('${ds}')`)}</div>`}
  </div></div>`; };


// 👑 Chốt hụi trong ngày: các dây khui ngày ds – bấm dây chưa chốt để chốt người hốt luôn
let chotLT = (() => { try { return JSON.parse(sessionStorage.getItem('chotLT')) } catch (e) { return null } })(); const chotMoi = () => !!chotLT && Date.now() - (chotLT.t || 0) < 2 * 3600e3; const chotLuu = () => { if (chotLT) chotLT.t = Date.now(); try { chotLT ? sessionStorage.setItem('chotLT', JSON.stringify(chotLT)) : sessionStorage.removeItem('chotLT') } catch (e) {} }; // 👑 chốt liên tục trong Tổng kết ngày: chốt xong dây này → quay về tự mở dây tiếp theo chưa chốt
const chotSau = () => !chotLT ? [] : (chotLT.ds === 'nhac' ? nhacChot().filter(x => !x.hk1) : lichKys(chotLT.ds).filter(x => !x.xong)).filter(x => !(chotLT.qua || []).includes(x.d.id)); // bỏ các dây đã chốt trong lượt này // nguồn: Tổng kết ngày (ngày ds) hoặc Việc cần làm (nhac)
window.chotMo = (ds, id) => { chotLT = { ds, id, n: S.kys.length }; chotLuu(); go('#/hot/' + id); };
window.chotTiep = () => { if (!chotLT) return; const L = chotSau(), ds = chotLT.ds; closeModal && document.querySelectorAll('.modal-bg').forEach(x => x.remove());
  chotLT.qua = [...(chotLT.qua || []), chotLT.id]; const L2 = chotSau(); L.splice(0, L.length, ...L2); if (L.length) { chotLT.n = S.kys.length; chotLT.id = L[0].d.id; chotLuu(); location.replace('#/hot/' + L[0].d.id); toast(`✅ Đã chốt · 👑 Chốt tiếp: ${L[0].d.ten || L[0].d.ma} (còn ${L.length} dây)`); }
  else { chotLT = null; chotLuu(); if (ds === 'nhac') { location.replace('#/home'); setTimeout(() => { nhacTab = 'chot'; xemNhac(); }, 300); toast('✅ Đã chốt hết các dây trễ chốt'); return; } const coBill = lichDongData(ds).length; lichTab = coBill ? 'bill' : 'chot'; lichTK = true; location.replace('#/lich/' + ds); toast(coBill ? '✅ Đã chốt hết – gửi bill đóng hụi cho hụi viên' : '✅ Đã chốt hết các dây trong ngày'); } };
const chotBanner = b => { if (!chotMoi() || b.dayId !== chotLT.id || S.kys.length <= chotLT.n) return ''; const L = chotSau().filter(x => x.d.id !== chotLT.id), ds = chotLT.ds, nhac = ds === 'nhac', dsL = nhac ? ymd(new Date()) : ds;
  const ve = nhac ? `chotLT=null;chotLuu();go('#/home');setTimeout(()=>{nhacTab='chot';xemNhac()},300)` : `chotLT=null;chotLuu();lichTab='chot';lichTK=true;go('#/lich/${ds}')`;
  return `<div class="chot-lt">${L.length ? `<button class="clt-b clt-next" onclick="chotTiep()"><i>👑</i>Tiếp <b>${esc(L[0].d.ten || L[0].d.ma)}</b></button>` : `<button class="clt-b clt-next xong" onclick="chotTiep()"><i>✅</i>Xong hết</button>`}<button class="clt-b clt-bill" onclick="chotLT=null;chotLuu();lichTab='bill';lichTK=true;go('#/lich/${dsL}')"><i>🧾</i>Bill</button><button class="clt-b clt-ds" onclick="${ve}"><i>📋</i>Danh sách</button></div>`; };
const chotNgayHtml = ds => { const L = lichKys(ds); if (!L.length) return `<div class="tkn"><div class="tkn-h">👑 Chốt hụi ngày ${fdate(new Date(ds + 'T00:00'))}</div><div class="empty" style="padding:8px">Không có dây nào khui ngày này</div></div>`;
  const chua = L.filter(x => !x.xong);
  return `<div class="tkn"><div class="tkn-h">👑 Chốt hụi ngày ${fdate(new Date(ds + 'T00:00'))} · ${L.length} dây</div><div class="f-note" style="margin:0 0 6px">${chua.length ? `⏰ Còn <b class="c-red">${chua.length}</b> dây chưa chốt – bấm vào dây để chốt người hốt` : '✅ Đã chốt hết các dây hôm nay'}</div>
    ${L.map(({ d, k, gio, xong }) => { const ky = kyOf(S, d.id, k), c = ky && S.chans.find(x => x.id === ky.chanId), rc = ky ? receiveOf(S, d, k, ky.chanId) : null, ma = esc(d.ten || d.ma);
      return xong ? `<div class="chot-r ok" onclick="go('#/day/${d.id}')"><span class="chot-c" style="background:${mauDay(d)}"></span><span class="chot-t"><b style="color:${mauDay(d)}">${ma}</b> <small>kỳ ${k}/${d.soKy} · ${gio}</small><br>✅ <b>${esc(c ? memberName(c) : '?')}</b> hốt · nhận <b class="c-green">${money(rc.net)}</b></span><b class="chot-go">›</b></div>`
        : `<div class="chot-r" onclick="chotMo('${ds}','${d.id}')"><span class="chot-c" style="background:${mauDay(d)}"></span><span class="chot-t"><b style="color:${mauDay(d)}">${ma}</b> <small>kỳ ${doneKy(S, d) + 1}/${d.soKy} · ${gio}</small><br><span class="c-red">⏰ Chưa chốt người hốt${doneKy(S, d) + 1 < k ? ` <small>(còn ${k - doneKy(S, d) - 1} kỳ trước chưa chốt)</small>` : ''}</span></span><span class="chot-btn">👑 Chốt</span></div>`; }).join('')}</div>`; };
// 📅 Tổng kết ngày: phải thu sống/chết, đã thu, còn thiếu, giao người hốt, thảo, dằn, còn lại
function tkNgay(ds) { const T = { nd: 0, song: 0, chet: 0, paid: 0, giao: 0, thao: 0, dan: 0, chua: [], nThieu: 0 }, kys = lichKys(ds), thieuM = new Set();
  kys.forEach(({ d, k }) => { T.nd++; daysChans(S, d.id).forEach(c => { const due = dueOf(S, d, c, k); if (!due) return; const w = wonKy(S, c), pd = Math.min(due, paidOf(S, c.id, k)); if (w && w < k) T.chet += due; else T.song += due; T.paid += pd; if (pd < due) thieuM.add(c.memberId); });
    const ky = kyOf(S, d.id, k); if (ky) { const r = receiveOf(S, d, k, ky.chanId); T.giao += r.net; T.thao += r.hoaHong; T.dan += r.dan; } else T.chua.push(d.ten || d.ma); });
  T.phai = T.song + T.chet; T.thieu = T.phai - T.paid; T.nThieu = thieuM.size; T.con = T.paid - T.giao; return T; }
const tkNgayHtml = ds => { const T = tkNgay(ds); if (!T.nd) return `<div class="tkn"><div class="tkn-h">📅 Tổng kết ngày ${fdate(new Date(ds + 'T00:00'))}</div><div class="empty" style="padding:8px">Không có dây nào khui ngày này</div></div>`;
  const r = (ic, t, v, cl, x) => `<div class="tkn-r${x ? ' ' + x : ''}"><span>${ic} ${t}</span><b class="${cl || ''}">${v}</b></div>`;
  return `<div class="tkn"><div class="tkn-h">📅 Tổng kết ngày ${fdate(new Date(ds + 'T00:00'))} · ${T.nd} dây khui</div>
    ${r('💵', 'Phải thu hụi sống', money(T.song))}${r('💀', 'Phải thu hụi chết', money(T.chet))}${r('➜', '<b>Tổng phải thu</b>', money(T.phai), '', 'tkn-sum')}
    ${r('✅', 'Đã thu', money(T.paid), 'c-green')}<div class="tkn-r" ${T.thieu > 0 ? `style="cursor:pointer" onclick="lichNhac('${ds}')"` : ''}><span>⏳ Còn thiếu${T.nThieu ? ` <small>(${T.nThieu} người ›)</small>` : ''}</span><b class="${T.thieu > 0 ? 'c-red' : 'c-green'}">${T.thieu > 0 ? money(T.thieu) : '✔ Đủ'}</b></div>
    <div class="tkn-line"></div>${r('👑', 'Giao người hốt', money(T.giao), 'c-blue')}${r('🎁', 'Tiền thảo (chủ hụi)', money(T.thao), 'c-green')}${T.dan ? r('🔒', 'Tiền dằn giữ lại', money(T.dan)) : ''}
    ${T.chua.length ? `<div class="tkn-note" style="cursor:pointer" onclick="lichTab='chot';render()">⏰ Chưa chốt người hốt: <b>${esc(T.chua.join(', '))}</b> – chưa tính tiền giao · <u>bấm để chốt ›</u></div>` : ''}
    <div class="tkn-line"></div><div class="tkn-r tkn-con"><span>💰 Còn lại <small>(đã thu − giao)</small></span><b class="${T.con < 0 ? 'c-red' : 'c-green'}">${T.con < 0 ? '−' + money(-T.con) : money(T.con)}</b></div>
    ${T.con < 0 ? '<div class="tkn-note">⚠️ Số âm: chủ hụi đang phải ứng tiền vì còn người chưa đóng</div>' : ''}</div>`; };
// 🖨️ In tất cả bill hụi viên phải đóng ngày ds – mỗi người 1 trang
window.inTatCa = ds => { const G = lichDongData(ds); if (!G.length) return toast('Không có ai phải đóng ngày này');
  const sv = [billNgay, billNgayM], tmp = document.createElement('div'); let html = '';
  G.forEach(x => { const mid = x.c.memberId; billNgayM = mid; billNgay = ds === ymd(new Date()) ? '' : ds; tmp.innerHTML = R.bill(mid); const bx = tmp.querySelector('#billBox'); if (bx) { bx.removeAttribute('id'); html += `<div class="ia-pg">${bx.outerHTML}</div>`; } });
  [billNgay, billNgayM] = sv; let box = $('#inAllBox'); if (!box) { box = document.createElement('div'); box.id = 'inAllBox'; document.body.appendChild(box); } box.innerHTML = html;
  document.body.classList.add('in-all'); const xong = () => { document.body.classList.remove('in-all'); box.innerHTML = ''; window.removeEventListener('afterprint', xong); };
  window.addEventListener('afterprint', xong); setTimeout(() => { window.print(); setTimeout(xong, 1500); }, 300); toast(`🖨️ In ${G.length} bill – chọn máy in hoặc "Lưu PDF"`); };
// danh sách bill từng hụi viên phải đóng ngày ds (gồm tất cả các dây)
let lbSort = 'tien';
const lichBillDs = (ds, kh) => { let G = kh && kh !== 'ngay' ? dongKhoang(ds, kh) : lichDongData(ds); if (!G.length) return '';
  const nd = fdate(new Date(ds + 'T00:00')), thieu = G.reduce((a, x) => a + Math.max(0, x.due - x.paid), 0), hom = ds === ymd(new Date());
  if (lbSort === 'ten') G = G.slice().sort((a, b) => memberName(a.c).localeCompare(memberName(b.c), 'vi'));
  const chuaGui = G.filter(x => !(hom && guiHN(x.c.memberId)));
  const b = (t, v) => `<button class="${lbSort === v ? 'on' : ''}" onclick="lbSort='${v}';render()">${t}</button>`;
  return `<div class="nh-note mt" style="font-weight:800">🧾 ${kh === 'truoc' ? `Nợ chưa đóng TRƯỚC ngày ${nd}` : kh === 'sau' ? `Phải đóng 7 ngày SAU ${nd}` : `Bill hụi viên ngày ${nd}`} (${G.length} người – tất cả các dây) · còn <span class="c-red">${money(thieu)}</span></div>
    <div class="lb-tool"><span>Xếp:</span><div class="seg">${b('💰 Số tiền', 'tien')}${b('🔤 Tên A→Z', 'ten')}</div></div>
    ${hom ? `<button class="btn btn-pink lb-loat" ${chuaGui.length ? '' : 'disabled'} onclick="guiLoatNgay('${ds}')">📤 Gửi hàng loạt qua Zalo – lần lượt từng người (${chuaGui.length}${chuaGui.length < G.length ? ` / ${G.length} · ✅ đã gửi ${G.length - chuaGui.length}` : ''})</button>` : `<div class="f-note">📤 Gửi hàng loạt dùng cho bill <b>hôm nay</b> – bấm "Hôm nay" ở trên.</div>`}
    <div class="lb-list">${G.map((x, i) => { const mid = x.c.memberId, du = x.paid >= x.due, dg = hom && guiHN(mid);
    return `<div class="nh-row${dg ? ' lb-dg' : ''}"><span class="lb-stt">${i + 1}</span><div class="nh-t" onclick="moBillNgay('${mid}','${ds}')"><b>${esc(memberName(x.c))}</b> <b class="${du ? 'c-green' : 'c-red'}">${du ? '✔ ' + money(x.due) : money(x.due - x.paid)}</b></div><button class="nh-b" onclick="moBillNgay('${mid}','${ds}')">Bill</button><button class="nh-b pk" onclick="nhacDongHV('${mid}')">${dg ? '✅ Gửi lại' : '💬 Gửi'}</button></div>`; }).join('')}</div>`; };
// 📤 gửi lần lượt bill hôm nay theo đúng thứ tự đang xếp, bỏ qua người đã gửi
window.guiLoatNgay = ds => { let G = lichDongData(ds); if (lbSort === 'ten') G = G.slice().sort((a, b) => memberName(a.c).localeCompare(memberName(b.c), 'vi'));
  const L = G.filter(x => !guiHN(x.c.memberId)).map(x => { const m = member(x.c.memberId), net = billData(m.id).net; return { id: m.id, ten: m.name, sub: net >= 0 ? 'phải đóng' : 'chủ hụi trả', tien: Math.abs(net), mau: net >= 0 ? 'c-red' : 'c-green', lam: () => hinhBillHV(m.id), nk: ['Gửi bill hụi viên (hàng loạt)', m.name] }; });
  if (!L.length) return toast('✅ Đã gửi bill cho tất cả'); guiLoat('dong', L); };
window.moBillNgay = (mid, ds) => { billNgayM = mid; billNgay = ds === ymd(new Date()) ? '' : ds; location.hash = '#/bill/' + mid; };
window.lichNhac = ds => { const G = lichDongData(ds).filter(x => x.paid < x.due); if (!G.length) return toast('✅ Mọi người đã đóng đủ');
  modal(`${cardH('🔔', 'Nhắc đóng hụi ' + fdate(new Date(ds + 'T00:00')))}<div style="max-height:55vh;overflow:auto">${G.map(x => `<div class="pay-line"><span><b>${esc(memberName(x.c))}</b><br><small>${esc(x.it.map(y => y.t).join(', '))} · còn ${money(x.due - x.paid)}</small></span><button class="btn btn-pink btn-sm" onclick="closeModal();nhacDongHV('${x.c.memberId}')">💬 Gửi bill</button></div>`).join('')}</div><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button></div>`); };
window.lichCSV = ds => { const q = v => `"${String(v).replace(/"/g, '""')}"`; let out;
  if (lichTab === 'khui') out = [['LỊCH KHUI HỤI', fdate(new Date(ds + 'T00:00'))], ['#', 'Giờ hốt', 'Mã số', 'Số tiền', 'Khui / lần', 'Ngày mở', 'Ngày mãn (dự kiến)', 'Kỳ / số chân', 'Trạng thái'], ...lichKys(ds).map((x, i) => [i + 1, x.gio, x.d.ma ? x.d.ma + ' - ' + x.d.ten : x.d.ten, x.d.gop, chuKyName(x.d), fdate(x.d.batDau), fdate(kyDate(x.d, x.d.soKy)), x.k + '/' + x.d.soKy, x.xong ? 'Đã hốt' : 'Chưa hốt'])];
  else out = [['LỊCH ĐÓNG HỤI', fdate(new Date(ds + 'T00:00'))], ['#', 'Hụi viên', 'SĐT', 'Dây đóng', 'Phải đóng', 'Đã đóng', 'Còn lại'], ...lichDongData(ds).map((x, i) => [i + 1, memberName(x.c), (member(x.c.memberId) || {}).phone || '', x.it.map(y => y.t).join(', '), x.due, x.paid, x.due - x.paid])];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + out.map(r => r.map(q).join(',')).join('\n')], { type: 'text/csv' })); a.download = `lich-${lichTab}-${ds}.csv`; a.click(); toast('📗 Đã xuất file Excel'); };
/* ---- Tất toán hụi viên (tới hôm nay / rút – đóng dứt giữa chừng) ---- */
let ttoMode = 'chet', ttoBo = new Set(), ttoDay = '', ttoNgay = '';
// Tất toán hụi chết: đóng dứt 1 lần các kỳ SAU ngày đóng (đủ tiền góp mỗi kỳ × số chân chết). Kỳ tới ngày đóng vẫn đóng theo bill thường.
// Rút hụi sống: chân chưa hốt nghỉ dây – chủ hụi hoàn lại tiền đã góp (trừ thảo, % phạt theo Cài đặt).
function ttoDays(mid, mode) { return [...new Set(S.chans.filter(c => c.memberId === mid && day(c.dayId) && !c.pass && (mode === 'chet' ? wonKy(S, c) : !wonKy(S, c))).map(c => c.dayId))]
  .filter(i => mode !== 'chet' || S.chans.some(c => c.dayId === i && c.memberId === mid && wonKy(S, c) && ttoKys(day(i), c).length)); }
function ttoKys(d, c, nd) { nd = nd || ttoNgay || ymd(new Date()); const out = []; for (let k = 1; k <= d.soKy; k++) { if (ymd(kyDate(d, k)) <= nd) continue; const a = dueOf(S, d, c, k) - paidOf(S, c.id, k); if (a > 0) out.push({ k, a }); } return out; }
function ttoRows(mid) { const d = day(ttoDay); if (!d) return [];
  return S.chans.filter(c => c.memberId === mid && c.dayId === d.id && !c.pass && (ttoMode === 'chet' ? wonKy(S, c) : !wonKy(S, c))).map(c => { const w = wonKy(S, c), done = doneKy(S, d);
    let due = 0; for (let k = 1; k <= done; k++) due += dueOf(S, d, c, k);
    const ks = w ? ttoKys(d, c) : [], pc = !w ? (ttoMode === 'sang' ? sangCalc(d, c) : passCalc(c)) : null;
    return { c, d, w, done, paid: paidOf(S, c.id), no: due - paidOf(S, c.id), hot: w ? receiveOf(S, d, w, c.id).net : 0, ks, fut: ks.reduce((a, x) => a + x.a, 0), pc }; }); }
function ttoCalc(R) { const chon = R.filter(r => !ttoBo.has(r.c.id)); const tra = ttoMode === 'chet' ? chon.reduce((a, r) => a + r.fut, 0) : ttoMode === 'sang' ? chon.reduce((a, r) => a + r.pc.gia, 0) : 0, hoan = ttoMode !== 'chet' ? chon.reduce((a, r) => a + r.pc.hoan, 0) : 0; return { chon, tra, hoan, net: tra - hoan }; }
// Sang hụi sống: người cũ mất thảo (hoàn lại tiền đã góp − thảo), người nhận đóng lại đúng số tiền chân đã góp và được MIỄN THẢO khi hốt
function sangCalc(d, c) { const gop = paidOf(S, c.id), thao = c.mienThao ? 0 : receiveOf(S, d, Math.min(d.soKy, doneKy(S, d) + 1), c.id).hoaHong; return { gop, thao, pct: 0, hoan: Math.max(0, gop - thao), gia: gop }; }
let ttoCho = '';
const kyRange = ks => { if (!ks.length) return ''; const a = []; let s0 = ks[0], p = ks[0]; ks.slice(1).concat([null]).forEach(k => { if (k === p + 1) { p = k; return; } a.push(s0 === p ? s0 : s0 + '→' + p); s0 = p = k; }); return a.join(', '); };
R.tattoan = (mid) => { const m = member(mid); if (!m) return R.members();
  const ds = ttoDays(mid, ttoMode); if (!ds.includes(ttoDay)) ttoDay = ds[0] || '';
  const d = day(ttoDay), Rw = ttoRows(mid), X = ttoCalc(Rw), mo = n => n ? n.toLocaleString('en-US') : '', b = (t, f, on) => `<button class="${on ? 'on' : ''}" onclick="${f}">${t}</button>`, L = luat(), nd = ttoNgay || ymd(new Date());
  const inner = !d ? '' : `<div class="tt-box"><div>Hụi viên: <b>${esc(m.name)}</b></div><div>SĐT: <b>${esc(m.phone || '')}</b></div><div>Dây hụi: <b style="color:${mauDay(d)}">${esc(d.ma ? d.ma + ' - ' + d.ten : d.ten)}</b></div><div>${ttoMode === 'sang' ? 'Ngày sang' : 'Ngày đóng'}: <b>${fdate(new Date(nd + 'T00:00'))}</b></div>
      <div>Số tiền: <b class="rd">${mo(d.gop)}</b> · ${esc(chuKyName(d))}</div><div>${ttoMode === 'chet' ? 'Tất toán hụi chết' : ttoMode === 'sang' ? 'Sang hụi sống' : 'Rút hụi sống'}: <b>${X.chon.length} chân</b></div>${ttoMode === 'sang' ? `<div>Sang cho: <b class="bl">${esc(ttoCho && ttoCho !== 'new' && member(ttoCho) ? member(ttoCho).name : ttoCho === 'new' ? 'Hụi viên mới' : '— chưa chọn —')}</b></div><div>Người nhận: <b class="gr">MIỄN THẢO khi hốt</b></div>` : ''}</div>
    ${ttoMode === 'sang' ? `<table class="tt-tb tt-g"><tr><th>#</th><th>Chân</th><th>Tình trạng</th><th>Đã góp</th><th>Mất thảo</th><th>Hoàn người cũ</th><th>Người mới đóng</th></tr>
      ${X.chon.map((r, i) => `<tr><td>${i + 1}</td><td>${r.c.stt}</td><td><span class="tt-b s">S</span></td><td class="r">${mo(r.pc.gop)}</td><td class="r rd">${mo(r.pc.thao)}</td><td class="r gr">${mo(r.pc.hoan)}</td><td class="r bl">${mo(r.pc.gia)}</td></tr>`).join('')}
      <tr class="tt-tong"><td></td><td colspan="3">TỔNG</td><td class="r rd">${mo(X.tra - X.hoan)}</td><td class="r gr">${mo(X.hoan)}</td><td class="r bl">${mo(X.tra)}</td></tr></table>
      <div class="tt-ngay" style="text-align:center;position:relative">Người nhận đóng lại số tiền chân đã góp, tiếp tục đóng các kỳ còn lại và được miễn thảo khi hốt. Người cũ mất tiền thảo.</div>`
    : ttoMode === 'chet' ? `<table class="tt-tb tt-g"><tr><th>#</th><th>Chân</th><th>Hốt kỳ</th><th>Tiền hốt</th><th>Kỳ tất toán</th><th>Số kỳ</th><th>Mỗi kỳ</th><th>Tiền tất toán</th></tr>
      ${X.chon.map((r, i) => `<tr class="dc"><td>${i + 1}</td><td>${r.c.stt}</td><td><span class="tt-b c">C</span> ${r.w}</td><td class="r">${mo(r.hot)}</td><td><b>${kyRange(r.ks.map(x => x.k))}</b></td><td>${r.ks.length}</td><td class="r">${mo(d.gop)}</td><td class="r rd">${mo(r.fut)}</td></tr>`).join('')}
      <tr class="tt-tong"><td></td><td colspan="4">TỔNG CỘNG</td><td>${X.chon.reduce((a, r) => a + r.ks.length, 0)}</td><td></td><td class="r rd">${mo(X.tra)}</td></tr></table>`
    : `<table class="tt-tb tt-g"><tr><th>#</th><th>Chân</th><th>Tình trạng</th><th>Đã góp</th>${L.matThao ? '<th>Mất thảo</th>' : ''}<th>Phạt ${L.passPct}%</th><th>Hoàn lại</th></tr>
      ${X.chon.map((r, i) => `<tr><td>${i + 1}</td><td>${r.c.stt}</td><td><span class="tt-b s">S</span></td><td class="r">${mo(r.pc.gop)}</td>${L.matThao ? `<td class="r">${mo(r.pc.thao)}</td>` : ''}<td class="r">${mo(r.pc.pct)}</td><td class="r gr">${mo(r.pc.hoan)}</td></tr>`).join('')}
      <tr class="tt-tong"><td></td><td colspan="${L.matThao ? 5 : 4}">TỔNG HOÀN LẠI</td><td class="r gr">${mo(X.hoan)}</td></tr></table>`}
    <div class="tto-kq ${ttoMode === 'sang' ? 'hoan' : X.net > 0 ? 'no' : X.net < 0 ? 'hoan' : ''}">${ttoMode === 'sang' ? `Người mới đóng: <b>${money(X.tra)}</b> · Hoàn lại ${esc(m.name)}: <b>${money(X.hoan)}</b><br>Chủ hụi giữ thảo: <b>${money(X.tra - X.hoan)}</b>` : X.net > 0 ? `Tổng tiền tất toán: <b>${money(X.net)}</b>` : X.net < 0 ? `Chủ hụi hoàn lại hụi viên: <b>${money(-X.net)}</b>` : 'Không còn kỳ nào cần tất toán'}</div>
    ${ttoMode === 'chet' && X.chon.some(r => r.no > 0) ? `<div class="tt-ngay" style="text-align:center;position:relative">Các kỳ tới ngày đóng (còn nợ ${money(X.chon.reduce((a, r) => a + Math.max(0, r.no), 0))}) vẫn đóng theo phiếu đóng hụi hằng ngày</div>` : ''}`;
  return `${header('App Chủ Hụi', ttoMode === 'chet' ? '⚖️ Tất Toán Hụi Chết' : ttoMode === 'sang' ? '🔁 Sang Hụi Sống' : '🚪 Rút Hụi Sống', esc(m.name))}
  <div class="wrap"><div class="card" style="padding:10px 8px">
    <div class="seg seg-nt tto-tabs" style="margin-bottom:8px">${b('⚖️ Tất toán hụi chết', "ttoMode='chet';ttoBo.clear();render()", ttoMode === 'chet').replace('class="', 'class="nt-r ')}${b('🚪 Rút hụi sống', "ttoMode='rut';ttoBo.clear();render()", ttoMode === 'rut').replace('class="', 'class="nt-y ')}${b('🔁 Sang hụi', "ttoMode='sang';ttoBo.clear();render()", ttoMode === 'sang').replace('class="', 'class="nt-c ')}${b('⏩ Đóng trước', `dongTruoc('${ttoDay || ''}','${mid}')`, false).replace('class="', 'class="nt-g ')}</div>
    <div class="tto-f"><label>👤 Chọn hụi viên<select class="inp" onchange="ttoBo.clear();ttoDay='';go('#/tattoan/'+this.value)">${S.members.filter(x => S.chans.some(c => c.memberId === x.id)).map(x => `<option value="${x.id}" ${x.id === mid ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
      <label class="req">📋 Chọn dây hụi<select class="inp" onchange="ttoDay=this.value;ttoBo.clear();render()">${ds.length ? ds.map(i => `<option value="${i}" ${ttoDay === i ? 'selected' : ''}>${esc(day(i).ma ? day(i).ma + ' - ' + day(i).ten : day(i).ten)}</option>`).join('') : `<option>— Không có ${ttoMode === 'chet' ? 'hụi chết cần tất toán' : 'chân sống'} —</option>`}</select></label>
      ${ttoMode === 'sang' ? `<label class="req">🔁 Sang cho hụi viên<select class="inp" onchange="ttoCho=this.value;render()"><option value="">— Chọn người nhận —</option>${S.members.filter(x => x.id !== mid && !x.trong).map(x => `<option value="${x.id}" ${x.id === ttoCho ? 'selected' : ''}>${esc(x.name)}${x.phone ? ' – ' + esc(x.phone) : ''}</option>`).join('')}<option value="new" ${ttoCho === 'new' ? 'selected' : ''}>＋ Hụi viên mới</option></select></label>${ttoCho === 'new' ? `<label>👤 Tên người nhận<input class="inp" id="tto_cn" placeholder="VD: Ngọc"></label><label>📞 SĐT<input class="inp" id="tto_cp" inputmode="tel" placeholder="09xx..."></label>` : ''}` : ''}
      <label>📅 ${ttoMode === 'sang' ? 'Ngày sang' : 'Ngày đóng'}<input type="date" class="inp" value="${nd}" onchange="ttoNgay=this.value;render()"></label>
      ${ttoMode === 'sang' ? `<label class="req">💰 Người mới đóng<b class="c-blue">${money(X.tra)}</b></label>` : `<label class="req">💰 Tổng tiền tất toán<b class="${X.net >= 0 ? 'c-red' : 'c-green'}">${X.net >= 0 ? money(X.net) : '−' + money(-X.net)}</b></label>`}</div>
    ${Rw.length > 1 ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0">${Rw.map(r => `<label class="tto-ch"><input type="checkbox" ${ttoBo.has(r.c.id) ? '' : 'checked'} onchange="this.checked?ttoBo.delete('${r.c.id}'):ttoBo.add('${r.c.id}');render()"> chân ${r.c.stt}${r.w ? ' · hốt kỳ ' + r.w : ''}</label>`).join('')}</div>` : ''}
    ${d ? `<div class="bill-fit mt"><div class="tt-sheet tt-v2" id="billBox">${lichWrap(ttoMode === 'chet' ? 'PHIẾU TẤT TOÁN HỤI CHẾT' : ttoMode === 'sang' ? 'PHIẾU SANG HỤI' : 'PHIẾU RÚT HỤI SỐNG', nd, inner)}</div></div>
    <div class="seg seg4 mt tto-acts">${b('📄 PDF / In', 'inBill()')}${b('💬 Zalo', `guiSheet('Tất toán – ${esc(m.name).replace(/'/g, '')}','tat-toan-${mid}')`)}${b('🧾 Phiếu đóng', `go('#/bill/${mid}')`)}${b(ttoMode === 'chet' ? '✅ Xác nhận đóng hụi' : ttoMode === 'sang' ? '✅ Xác nhận sang hụi' : '✅ Xác nhận rút', `ttoXacNhan('${mid}')`)}</div>` : `<div class="empty mt">${esc(m.name)} không có ${ttoMode === 'chet' ? 'hụi chết nào còn kỳ cần tất toán' : ttoMode === 'sang' ? 'chân sống nào để sang' : 'chân sống nào để rút'}.</div>`}
    ${(S.tatToan || []).filter(x => x.mid === mid).length ? `<div class="mt"><b>🕘 Lịch sử tất toán</b>${S.tatToan.filter(x => x.mid === mid).map(x => `<div class="pay-line" style="flex-wrap:wrap;align-items:center"><span style="flex:1">${fdate(x.t)} · ${esc(x.dayTen || '')} · ${x.mode === 'rut' ? 'Rút hụi sống' : x.mode === 'sang' ? 'Sang hụi → ' + esc(x.cho || '') : 'Tất toán hụi chết'}</span><b class="${x.mode === 'sang' || x.net <= 0 ? 'c-green' : 'c-red'}">${x.mode === 'sang' ? 'Hoàn ' + money(x.hoan) : x.net > 0 ? money(x.net) : x.net < 0 ? 'Hoàn ' + money(-x.net) : '0'}</b>${x.id ? `<span style="display:flex;gap:6px;width:100%;justify-content:flex-end;margin-top:4px"><button class="tt-mini" onclick="go('#/bienban/${x.id}')">📄 Biên bản</button><button class="tt-mini" style="color:#c62828" onclick="huyTT('${x.id}')">↩️ Hoàn tác</button></span>` : ''}</div>`).join('')}</div>` : ''}
  </div></div>`; };
window.ttoXacNhan = mid => { const m = member(mid), d = day(ttoDay), X = ttoCalc(ttoRows(mid)); if (!d || !X.chon.length) return toast('Chưa chọn chân nào');
  if (ttoMode === 'sang') { let cho = ttoCho; if (!cho) return toast('⚠️ Chọn hụi viên nhận chân'); const nn = cho === 'new' ? ($('#tto_cn') || {}).value?.trim() : '', np = cho === 'new' ? ($('#tto_cp') || {}).value?.trim() || '' : ''; if (cho === 'new' && !nn) return toast('⚠️ Nhập tên người nhận');
    return askConfirm(`Sang ${X.chon.length} chân sống – ${d.ten} của ${m.name} cho ${cho === 'new' ? nn : member(cho).name}? Người mới đóng ${money(X.tra)}, hoàn lại ${m.name} ${money(X.hoan)}.`, () => {
      if (cho === 'new') { const nm = { id: uid('m'), name: nn, phone: np, joined: new Date().toISOString() }; S.members.push(nm); cho = nm.id; }
      const nd = ttoNgay || ymd(new Date()), hn = new Date(), now = new Date(nd + 'T' + pad(hn.getHours()) + ':' + pad(hn.getMinutes()) + ':00').toISOString(), B = member(cho);
      X.chon.forEach(r => { r.c.passHist = (r.c.passHist || []).concat([{ t: now, tSang: now, tu: mid, cho, gop: r.pc.gop, thao: r.pc.thao, pct: 0, hoan: r.pc.hoan, gia: r.pc.gia, sangHui: true, mienCu: !!r.c.mienThao }]); r.c.memberId = cho; r.c.mienThao = true; });
      (S.tatToan = S.tatToan || []).unshift({ id: uid('tt'), t: now, mid, ten: m.name, phone: m.phone || '', cho: B.name, choPhone: B.phone || '', dayId: d.id, dayTen: d.ten || d.ma, mode: 'sang', n: X.chon.length, tra: X.tra, hoan: X.hoan, net: X.tra - X.hoan,
        items: X.chon.map(r => ({ day: d.ten || d.ma, mau: mauDay(d), stt: r.c.stt, w: 0, paid: r.pc.gop, hot: 0, no: 0, fut: 0, thao: r.pc.thao, hoan: r.pc.hoan, gia: r.pc.gia })) });
      log('Sang hụi sống', `${d.ten} – ${X.chon.map(r => 'chân ' + r.c.stt).join(', ')}: ${m.name} → ${B.name} – người mới đóng ${money(X.tra)}, hoàn ${money(X.hoan)}, miễn thảo`); ttoBo.clear(); ttoCho = ''; save(); const rid = S.tatToan[0].id; go('#/bienban/' + rid);
      toast(`🔁 Đã sang ${X.chon.length} chân cho ${B.name} (miễn thảo)`); }); } if (!X.tra && !X.hoan) return toast('✅ Không còn gì để tất toán');
  askConfirm(`${ttoMode === 'chet' ? 'Tất toán hụi chết' : 'Rút hụi sống'} cho ${m.name} – ${d.ten}: ${X.net >= 0 ? money(X.net) : 'hoàn ' + money(-X.net)}?`, () => { const nd = ttoNgay || ymd(new Date()), hn = new Date(), now = new Date(nd + 'T' + pad(hn.getHours()) + ':' + pad(hn.getMinutes()) + ':00').toISOString(); let kys = [];
    X.chon.forEach(r => { if (ttoMode === 'rut') { r.c.pass = { t: now, gop: r.pc.gop, thao: r.pc.thao, pct: r.pc.pct, hoan: r.pc.hoan, rut: true }; return; }
      r.ks.forEach(x => { S.pays.push({ id: uid('p'), dayId: d.id, chanId: r.c.id, k: x.k, amount: x.a, method: 'tm', note: 'Đóng dứt (tất toán)', t: now }); kys.push(x.k); }); });
    (S.tatToan = S.tatToan || []).unshift({ id: uid('tt'), t: now, mid, ten: m.name, phone: m.phone || '', dayId: d.id, dayTen: d.ten || d.ma, mode: ttoMode, n: X.chon.length, tra: X.tra, hoan: X.hoan, net: X.net,
      items: X.chon.map(r => ({ day: d.ten || d.ma, mau: mauDay(d), stt: r.c.stt, w: r.w, paid: r.paid, hot: r.hot, no: 0, fut: ttoMode === 'chet' ? r.fut : 0, hoan: ttoMode === 'rut' ? r.pc.hoan : 0, ky: kyRange(r.ks.map(x => x.k)) })) });
    log(ttoMode === 'chet' ? 'Tất toán hụi chết' : 'Rút hụi sống', `${m.name} – ${d.ten} – ${X.net >= 0 ? money(X.net) : 'hoàn ' + money(-X.net)}`); ttoBo.clear(); save(); render(); const rid = S.tatToan[0].id;
    modal(`<div style="text-align:center"><div class="tto-ok">✓</div><b style="font-size:20px">Thông báo tất toán thành công</b><div class="mt">Tất toán hụi cho: <b>${esc(m.name)}</b></div>
      <div class="mt">Dây hụi: <b style="color:${mauDay(d)}">${esc(d.ma ? d.ma + ' - ' + d.ten : d.ten)}</b></div>
      ${ttoMode === 'chet' ? `<div>Kỳ: <b>${kys.join(', ')}</b></div><div>Số tiền: <b>${money(X.tra)}</b></div>` : `<div>Rút ${X.chon.length} chân sống – hoàn lại <b>${money(X.hoan)}</b></div>`}
      <div class="mt" style="font-size:18px">Tổng cộng: <b class="${X.net >= 0 ? 'c-red' : 'c-green'}">${money(Math.abs(X.net))}</b></div></div>
      <div class="grid g2 mt"><button class="btn btn-white" onclick="closeModal();go('#/bienban/${rid}')">📄 Biên bản</button><button class="btn btn-pink" onclick="closeModal()">OK</button></div>`); }); };
/* ---- Tổng kết dây & Tất toán toàn bộ dây ---- */
let tkTab = 'tk';
function tkRows(d) { const done = doneKy(S, d); return daysChans(S, d.id).map(c => { const w = wonKy(S, c); let due = 0, all = 0, loi = 0;
  for (let k = 1; k <= d.soKy; k++) { const x = dueOf(S, d, c, k); all += x; if (k <= done) { due += x; if (!w || k < w) loi += Math.max(0, d.gop - x); } }
  const paid = paidOf(S, c.id), rcw = w ? receiveOf(S, d, w, c.id) : null, hot = rcw ? rcw.net + rcw.danKy : 0;
  const o = !w && !c.pass ? ctChanO(d, c) : null, wp = o ? o.wp : 0, ky = w ? kyOf(S, d.id, w) : null;
  return { c, w, wp, ngay: w ? new Date((ky && ky.date) || kyDate(d, w)) : wp ? kyDate(d, wp) : null, hotDK: wp ? o.nhan : 0, due, paid, no: due - paid, hot, lai: w ? hot - all : loi, pass: !!c.pass }; })
    .sort((a, b) => ((a.w || a.wp || 1e9) - (b.w || b.wp || 1e9)) || (a.c.stt - b.c.stt)); }
function tkRowsN(d) { const R = tkRows(d), done = doneKy(S, d), dung = new Set(R.map(r => r.w || r.wp).filter(Boolean)); let k = done + 1; // chân sống chưa biết ai hốt: chỉ hiện ngày các kỳ còn lại theo thứ tự
  R.forEach(r => { if (r.w || r.wp || r.pass) return; while (k <= d.soKy && dung.has(k)) k++; if (k <= d.soKy) { r.ngay = kyDate(d, k); r.kyTrong = k; if (hotMode(d) === 'xepky' && d.loai !== 'hotky1') { r.wp = k; r.hotDK = receiveOf(S, d, k, r.c.id).net + Math.max(0, k - 1 - done) * thamMD(d, k); } k++; } }); // hụi xếp kỳ: kỳ trống (lịch bị đổi) cũng tính sẵn tiền hốt
  return R.sort((a, b) => ((a.w || a.wp || a.kyTrong || 1e9) - (b.w || b.wp || b.kyTrong || 1e9)) || (a.c.stt - b.c.stt)); } // xếp theo thứ tự hốt: chết kỳ 1, 2, 3… rồi tới chân sống (hụi xếp kỳ theo lịch xếp)
function tkSum(d) { const R = tkRowsN(d), done = doneKy(S, d); let giao = 0; for (let k = 1; k <= done; k++) { const ky = kyOf(S, d.id, k); if (ky) giao += receiveOf(S, d, k, ky.chanId).net; }
  const due = R.reduce((a, r) => a + r.due, 0), paid = R.reduce((a, r) => a + Math.min(r.paid, r.due), 0), no = R.reduce((a, r) => a + Math.max(0, r.no), 0);
  return { R, done, due, paid, no, giao, thao: due - giao, quy: R.reduce((a, r) => a + r.paid, 0) - giao }; }
R.tongket = (id) => { const d = day(id); if (!d) return R.days(); const T = tkSum(d), mo = n => n ? n.toLocaleString('en-US') : '', b = (t, f, on) => `<button class="${on ? 'on' : ''}" onclick="${f}">${t}</button>`, xong = d.trangThai === 'ketthuc';
  let box = `<div class="tt-box"><div>Dây: <b style="color:${mauDay(d)}">${esc(d.ma ? d.ma + ' - ' + d.ten : d.ten)}</b></div><div>Loại: <b>${esc((LOAI_INFO[d.loai] || [])[1] || d.loai)}</b> · <b class="rd">${money(d.gop)}</b></div>
    <div>Mở: <b>${fdate(d.batDau)}</b> · Mãn: <b>${fdate(kyDate(d, d.soKy))}</b></div><div>Đã khui: <b>${T.done}/${d.soKy} kỳ</b> · ${daysChans(S, d.id).length} chân ${xong ? '· <b class="gr">ĐÃ KẾT THÚC</b>' : ''}</div></div>`;
  const thamSan = d.loai === 'dau' ? d.giaSan : d.tham || 0, box2 = `<div class="tt-box tk-box3"><div>Dây: <b style="color:${mauDay(d)}">${esc(d.ma ? d.ma + ' - ' + d.ten : d.ten)}</b></div><div>Kỳ hạn: <b class="bl">${esc(chuKyName(d))}</b></div><div>Thu thảo: <b class="rd">${d.kieuThao === 'ky1' ? 'Kỳ 1' : 'Khi hốt'}: ${money(thaoChan(d))}</b></div>
    <div>Số kỳ: <b>${d.soKy} kỳ</b> · ${daysChans(S, d.id).length} chân · khui <b>${T.done}</b></div><div>Mãn kỳ: <b class="bl">${fdate(kyDate(d, d.soKy))}</b></div><div>Hốt cuối: <b class="gr">${money(ttHotCuoi(d))}</b></div>
    <div>Ngày mở: <b class="bl">${fdate(d.batDau)}</b></div><div>${thamSan ? `Thăm sàn: <b class="rd">${money(thamSan)}</b>` : `Góp: <b class="rd">${money(d.gop)}</b>`}</div><div>Loại: <b class="rd">${esc(loaiTen(d))}</b>${xong ? ' · <b class="gr">KẾT THÚC</b>' : ''}</div></div>`;
  const kpi = tkTab === 'tk' ? '' : `<div class="tk-kpi"><div><span>Phải thu</span><b>${mo(T.due)}</b></div><div><span>Đã thu</span><b class="gr">${mo(T.paid)}</b></div>${tkTab === 'tk' ? '' : `<div><span>Còn nợ</span><b class="rd">${mo(T.no)}</b></div>`}<div><span>Đã giao hốt</span><b>${mo(T.giao)}</b></div><div><span>Thảo chủ hụi</span><b class="bl">${mo(T.thao)}</b></div><div><span>${T.quy < 0 ? 'Chủ hụi ứng trước' : 'Quỹ đang giữ'}</span><b class="${T.quy < 0 ? 'rd' : ''}">${mo(Math.abs(T.quy))}</b></div></div>`;
  const box0 = box; box = tkTab === 'tk' ? box2 : box0;
  const TR = new Map(ttRows(d).filter(x => x.k).map(x => [x.c.id, x])), xk = (r, f) => { const x = r.w && TR.get(r.c.id); return x ? x[f] : 0; };
  const tb = tkTab === 'tk' ? `<table class="tt-tb tt-g"><tr><th>STT</th><th>Hụi viên</th><th>S/C</th><th>Ngày</th><th>Kỳ</th><th>Thăm</th><th>Tiền đóng</th><th>Tiền hốt</th><th>Lãi / lỗ</th></tr>
      ${T.R.map((r, i) => `<tr class="${r.w ? 'dc' : ''}"><td>${i + 1}</td><td class="l">${esc(memberName(r.c))}</td><td>${r.pass ? 'Rút' : r.w ? '<span class="tt-b c">X</span>' : '<span class="tt-b s">V</span>'}</td><td style="white-space:nowrap">${r.ngay ? `<span${r.w ? ' class="rd"' : ''}>${fdate(r.ngay)}</span>` : ''}</td><td>${r.w || (r.wp ? `<span style="color:#888">${r.wp}</span>` : '')}</td><td class="r">${r.w ? mo(xk(r, 'tham')) : ''}</td><td class="r">${r.w ? mo(xk(r, 'dong')) : ''}</td><td class="r rd">${r.w ? mo(r.hot) : r.hotDK ? `<span style="color:#888;font-style:italic" title="Sẽ hốt">${mo(r.hotDK)}</span>` : ''}</td><td class="r ${r.lai < 0 ? 'rd' : 'gr'}">${r.lai ? (r.lai > 0 ? '+' : '') + mo(r.lai) : ''}</td></tr>`).join('')}
      <tr class="tt-tong"><td></td><td colspan="4">TỔNG</td><td class="r bl">${mo(T.R.reduce((a, r) => a + xk(r, 'tham'), 0))}</td><td class="r">${mo(T.R.reduce((a, r) => a + xk(r, 'dong'), 0))}</td><td class="r rd">${mo(T.giao)}</td><td></td></tr></table>
      <div class="tt-ngay" style="text-align:center;position:relative">X = chết (đã hốt) · V = sống · xếp theo thứ tự hốt · tiền <i>chữ nghiêng xám</i> = kỳ sẽ hốt theo lịch xếp · Lãi/lỗ: chân chết = tiền hốt − tổng phải đóng cả dây · chân sống = tiền được bớt nhờ thăm tới nay</div>`
    : `<table class="tt-tb tt-g"><tr><th>#</th><th>Hụi viên</th><th>Chân</th><th>Phải đóng</th><th>Đã đóng</th><th>Còn nợ</th></tr>
      ${T.R.filter(r => r.no > 0).map((r, i) => `<tr><td>${i + 1}</td><td class="l">${esc(memberName(r.c))}</td><td>${r.c.stt}</td><td class="r">${mo(r.due)}</td><td class="r gr">${mo(r.paid)}</td><td class="r rd">${mo(r.no)}</td></tr>`).join('') || '<tr><td colspan="6" style="padding:12px" class="gr">✅ Tất cả hụi viên đã đóng đủ</td></tr>'}
      <tr class="tt-tong"><td></td><td colspan="4">TỔNG CÒN NỢ</td><td class="r rd">${mo(T.no)}</td></tr></table>
      <div class="tto-kq ${T.no ? 'no' : ''}">${xong ? '🏁 Dây đã tất toán & kết thúc' : T.done < d.soKy ? `⚠️ Dây mới khui ${T.done}/${d.soKy} kỳ – tất toán sớm sẽ kết thúc dây` : 'Dây đã khui đủ kỳ – sẵn sàng tất toán'}${T.no ? `<br>Cần thu thêm: <b>${money(T.no)}</b>` : ''}</div>`;
  return `${header('App Chủ Hụi', tkTab === 'tk' ? '📊 Tổng Kết Dây' : '🏁 Tất Toán Dây', esc(d.ten))}
  <div class="wrap"><div class="card" style="padding:10px 8px">
    <div class="row" style="gap:8px;align-items:center;margin-bottom:8px"><b style="white-space:nowrap">📋 Dây:</b><div class="dsel" style="flex:1;min-width:0">${daySelect(id, '#/tongket/')}</div></div>
    <div class="seg seg4" style="margin-bottom:8px">${b('📊 Tổng kết dây', "tkTab='tk';render()", tkTab === 'tk')}${b('🏁 Tất toán toàn bộ dây', "tkTab='tt';render()", tkTab === 'tt')}</div>
    <div class="bill-fit"><div class="tt-sheet tt-v2" id="billBox">${lichWrap(tkTab === 'tk' ? 'TỔNG KẾT DÂY HỤI' : 'TẤT TOÁN DÂY HỤI', ymd(new Date()), box + kpi + tb)}</div></div>
    <div class="seg seg4 mt">${b('📄 PDF / In', 'inBill()')}${b('💬 Zalo', `guiSheet('${tkTab === 'tk' ? 'Tổng kết' : 'Tất toán'} ${esc(d.ten || d.ma).replace(/'/g, '')}','tong-ket-${id}')`)}${tkTab === 'tt' && !xong ? b('🏁 Xác nhận tất toán dây', `tkXacNhan('${id}')`) : ''}${tkTab === 'tt' && xong ? b('↩ Mở lại dây', `tkMoLai('${id}')`) : ''}</div>
  </div></div>`; };
window.tkXacNhan = id => { const d = day(id), T = tkSum(d);
  askConfirm(`Tất toán dây ${d.ten}? ${T.no ? 'Ghi nhận đã thu đủ ' + money(T.no) + ' còn nợ, ' : ''}dây chuyển sang Đã kết thúc.`, () => { const now = new Date().toISOString();
    T.R.forEach(r => { for (let k = 1; k <= T.done; k++) { const a = dueOf(S, d, r.c, k) - paidOf(S, r.c.id, k); if (a > 0) S.pays.push({ id: uid('p'), dayId: id, chanId: r.c.id, k, amount: a, method: 'tm', note: 'Tất toán dây', t: now }); } });
    d.trangThai = 'ketthuc'; d.tatToan = now;
    (S.tatToan = S.tatToan || []).unshift({ id: uid('tt'), t: now, type: 'day', dayId: id, ten: d.ma ? d.ma + ' - ' + d.ten : d.ten, mode: 'day', n: T.R.length, tra: T.no, hoan: 0, net: T.no, sum: { due: T.due, paid: T.paid + T.no, giao: T.giao, thao: T.thao, done: T.done, soKy: d.soKy },
      items: T.R.map(r => ({ day: memberName(r.c), mau: mauDay(d), stt: r.c.stt, w: r.w, paid: r.paid, hot: r.hot, no: r.no, fut: 0, hoan: 0 })) });
    log('Tất toán dây', `${d.ten} – thu thêm ${money(T.no)} – kết thúc dây`); save(); render(); toast('🏁 Đã tất toán dây'); }); };
window.tkMoLai = id => askConfirm('Mở lại dây (chuyển về Đang chạy)?', () => { const d = day(id); d.trangThai = 'chay'; delete d.tatToan; log('Mở lại dây', d.ten); save(); render(); });
/* ---- Biên bản & lịch sử tất toán ---- */
R.tatoanls = () => { const L = S.tatToan || [];
  return `${header('App Chủ Hụi', '📚 Lịch Sử Tất Toán', 'Biên bản tất toán hụi viên & dây hụi')}
  <div class="wrap narrow"><div class="card">${L.length ? L.map(x => `<div class="pay-line"><span>${x.type === 'day' ? '🏁' : '⚖️'} <b>${esc(x.ten || (member(x.mid) || {}).name || '?')}</b><br><small>${fdate(x.t)} · ${x.type === 'day' ? 'Tất toán dây' : ({ nay: 'Tất toán tới hôm nay', rut: 'Rút hụi sống', chet: 'Tất toán hụi chết' }[x.mode] || 'Rút / đóng dứt')} · ${x.n} chân · <b class="${x.net > 0 ? 'c-red' : 'c-green'}">${x.net > 0 ? 'thu ' + money(x.net) : x.net < 0 ? 'hoàn ' + money(-x.net) : '0'}</b></small></span>${x.id ? `<button class="btn btn-white btn-sm" onclick="go('#/bienban/${x.id}')">📄 Biên bản</button>` : ''}</div>`).join('') : '<div class="empty">Chưa có lần tất toán nào</div>'}</div></div>`; };
R.bienban = (rid) => { const x = (S.tatToan || []).find(y => y.id === rid); if (!x) return R.tatoanls(); const mo = n => n ? n.toLocaleString('en-US') : '', dd = x.type === 'day', t = new Date(x.t), b = (t2, f) => `<button onclick="${f}">${t2}</button>`;
  const inner = `<div class="tt-box"><div>${dd ? 'Dây hụi' : 'Hụi viên'}: <b>${esc(x.ten || '')}</b></div><div>${dd ? `Đã khui: <b>${x.sum.done}/${x.sum.soKy} kỳ</b>` : `SĐT: <b>${esc(x.phone || '')}</b>`}</div><div>Hình thức: <b class="rd">${dd ? 'Tất toán toàn bộ dây' : ({ nay: 'Tất toán tới ngày', rut: 'Rút hụi sống', chet: 'Tất toán hụi chết', sang: 'Sang hụi sống' }[x.mode] || 'Rút / đóng dứt')}</b></div><div>Thời gian: <b>${fdate(t)} ${pad(t.getHours())}:${pad(t.getMinutes())}</b></div></div>
    ${x.mode === 'sang' ? `<div class="tt-box"><div>Người nhận chân: <b class="bl">${esc(x.cho || '')}</b></div><div>SĐT: <b>${esc(x.choPhone || '')}</b></div><div style="grid-column:1/-1">Người nhận đóng lại tiền chân đã góp, tiếp tục đóng các kỳ còn lại và <b class="gr">được MIỄN THẢO khi hốt</b>. Người sang mất tiền thảo.</div></div>
    <table class="tt-tb tt-g"><tr><th>#</th><th>Dây</th><th>Chân</th><th>Đã góp</th><th>Mất thảo</th><th>Hoàn người cũ</th><th>Người mới đóng</th></tr>${(x.items || []).map((r, i) => `<tr><td>${i + 1}</td><td class="l" style="color:${r.mau}">${esc(r.day)}</td><td>${r.stt}</td><td class="r">${mo(r.paid)}</td><td class="r rd">${mo(r.thao)}</td><td class="r gr">${mo(r.hoan)}</td><td class="r bl">${mo(r.gia)}</td></tr>`).join('')}</table>`
    : x.mode === 'chet' ? `<table class="tt-tb tt-g"><tr><th>#</th><th>Dây</th><th>Chân</th><th>Hốt kỳ</th><th>Tiền hốt</th><th>Kỳ tất toán</th><th>Tiền tất toán</th></tr>${(x.items || []).map((r, i) => `<tr><td>${i + 1}</td><td class="l" style="color:${r.mau}">${esc(r.day)}</td><td>${r.stt}</td><td><span class="tt-b c">C</span> ${r.w}</td><td class="r">${mo(r.hot)}</td><td><b>${esc(r.ky || '')}</b></td><td class="r rd">${mo(r.fut)}</td></tr>`).join('')}</table>` : `<table class="tt-tb tt-g"><tr><th>#</th><th>${dd ? 'Hụi viên' : 'Dây'}</th><th>Chân</th><th>S/C</th><th>Đã đóng</th><th>Đã hốt</th><th>Nợ</th>${x.mode === 'rut' ? '<th>Đóng dứt</th><th>Hoàn lại</th>' : ''}</tr>
    ${(x.items || []).map((r, i) => `<tr><td>${i + 1}</td><td class="l" style="color:${dd ? '#222' : r.mau}">${esc(r.day)}</td><td>${r.stt}</td><td>${r.w ? '<span class="tt-b c">C</span> ' + r.w : '<span class="tt-b s">S</span>'}</td><td class="r">${mo(r.paid)}</td><td class="r">${mo(r.hot)}</td><td class="r rd">${r.no > 0 ? mo(r.no) : '✓'}</td>${x.mode === 'rut' ? `<td class="r rd">${mo(r.fut)}</td><td class="r gr">${mo(r.hoan)}</td>` : ''}</tr>`).join('')}</table>`}
    <div class="tto-kq ${x.mode === 'sang' ? 'hoan' : x.net > 0 ? 'no' : x.net < 0 ? 'hoan' : ''}">${x.mode === 'sang' ? `Người mới đóng: <b>${money(x.tra)}</b> · Hoàn lại ${esc(x.ten || '')}: <b>${money(x.hoan)}</b> · Chủ hụi giữ thảo: <b>${money(x.tra - x.hoan)}</b>` : x.net > 0 ? `${dd ? 'Đã thu thêm khi tất toán' : x.mode === 'chet' ? 'Tổng tiền tất toán' : 'Hụi viên đã trả chủ hụi'}: <b>${money(x.net)}</b>` : x.net < 0 ? `Chủ hụi đã hoàn lại hụi viên: <b>${money(-x.net)}</b>` : 'Hai bên không còn nợ nhau'}</div>
    <div class="bb-ky${x.mode === 'sang' ? ' k3' : ''}"><div><b>${dd ? 'NGƯỜI LẬP' : x.mode === 'sang' ? 'NGƯỜI SANG' : 'HỤI VIÊN'}</b><i>(Ký, ghi rõ họ tên)</i><span>${dd ? '' : esc(x.ten || '')}</span></div>${x.mode === 'sang' ? `<div><b>NGƯỜI NHẬN</b><i>(Ký, ghi rõ họ tên)</i><span>${esc(x.cho || '')}</span></div>` : ''}<div><b>CHỦ HỤI</b><i>(Ký, ghi rõ họ tên)</i><span>${esc(S.owner.name || '')}</span></div></div>`;
  return `${header('App Chủ Hụi', '📄 Biên Bản Tất Toán', esc(x.ten || ''))}
  <div class="wrap"><div class="card" style="padding:10px 8px">
    <div class="bill-fit"><div class="tt-sheet tt-v2" id="billBox">${lichWrap('BIÊN BẢN TẤT TOÁN', ymd(t), inner)}</div></div>
    <div class="seg seg4 mt">${b('📄 PDF / In', 'inBill()')}${b('💬 Zalo', `guiSheet('Biên bản tất toán','bien-ban-${rid}')`)}${b('📚 Lịch sử', "go('#/tatoanls')")}</div></div></div>`; };
/* ---- Đóng trước nhiều kỳ ---- */
window.dongTruoc = (id, mid) => { // hụi viên đóng trước nhiều kỳ: chọn hụi viên → dây → chân → số kỳ
  const mems = S.members.filter(m => S.chans.some(c => c.memberId === m.id && !c.pass && day(c.dayId) && day(c.dayId).trangThai !== 'ketthuc'));
  if (!mid) mid = id ? (daysChans(S, id).find(c => !c.pass) || {}).memberId : (mems[0] || {}).id; if (!mid) return toast('Chưa có hụi viên');
  const mm = modal(`${cardH('⏩', 'Đóng hụi trước nhiều kỳ')}
    <div class="field"><label>Hụi viên</label><select class="inp" id="dt_m">${mems.map(m => `<option value="${m.id}" ${m.id === mid ? 'selected' : ''}>${esc(m.name)}${m.phone ? ' – ' + esc(m.phone) : ''}</option>`).join('')}</select></div>
    <div class="field"><label>Dây hụi</label><select class="inp" id="dt_d"></select></div>
    <div class="field"><label>Chân</label><select class="inp" id="dt_c"></select></div>
    <div class="field"><label>Số kỳ đóng trước</label><input class="inp" id="dt_n" type="number" min="1" value="2" inputmode="numeric"></div>
    <div id="dt_x" class="pay-line" style="display:block"></div>
    <div class="f-note">Tính từ kỳ chưa khui kế tiếp. Hụi đấu chưa biết thăm nên tạm tính đủ tiền góp – khi khui, phần dư ghi dư cho hụi viên.</div>
    <div class="grid g2 mt"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="dt_ok">⏩ Xác nhận đóng trước</button></div>`);
  const fillD = () => { const m = $('#dt_m', mm).value, ds = [...new Set(S.chans.filter(c => c.memberId === m && !c.pass && day(c.dayId) && day(c.dayId).trangThai !== 'ketthuc').map(c => c.dayId))];
    $('#dt_d', mm).innerHTML = ds.map(x => `<option value="${x}" ${x === id ? 'selected' : ''} style="color:${mauDay(day(x))}">${esc(day(x).ma ? day(x).ma + ' - ' + day(x).ten : day(x).ten)}</option>`).join(''); fillC(); };
  const fillC = () => { const m = $('#dt_m', mm).value, d = $('#dt_d', mm).value, cs = S.chans.filter(c => c.memberId === m && c.dayId === d && !c.pass);
    $('#dt_c', mm).innerHTML = (cs.length > 1 ? `<option value="">Tất cả ${cs.length} chân</option>` : '') + cs.map(c => `<option value="${c.id}">Chân ${c.stt}${wonKy(S, c) ? ' (chết – hốt kỳ ' + wonKy(S, c) + ')' : ' (sống)'}</option>`).join(''); show(); };
  const plan = () => { const m = $('#dt_m', mm).value, d = day($('#dt_d', mm).value); if (!d) return { d, out: [] }; const done = doneKy(S, d), n = Math.max(1, +$('#dt_n', mm).value || 1), cid = $('#dt_c', mm).value;
    const cs = S.chans.filter(c => c.memberId === m && c.dayId === d.id && !c.pass && (!cid || c.id === cid)), out = [];
    cs.forEach(c => { let dem = 0; for (let k = done + 1; k <= d.soKy && dem < n; k++) { const a = dueOf(S, d, c, k) - paidOf(S, c.id, k); if (a > 0) { out.push({ c, k, a }); dem++; } } }); return { d, out }; };
  const show = () => { const { d, out } = plan(); const ks = [...new Set(out.map(o => o.k))].sort((a, b) => a - b);
    $('#dt_x', mm).innerHTML = out.length ? `Kỳ <b>${kyRange(ks)}</b>${ks.length ? ` (${fdate(kyDate(d, ks[0]))} → ${fdate(kyDate(d, ks[ks.length - 1]))})` : ''}<br>Tổng tiền: <b class="c-red" style="font-size:20px">${money(out.reduce((s2, o) => s2 + o.a, 0))}</b>` : 'Không còn kỳ nào cần đóng'; };
  $('#dt_m', mm).onchange = fillD; $('#dt_d', mm).onchange = fillC; $('#dt_c', mm).onchange = show; $('#dt_n', mm).oninput = show; fillD();
  $('#dt_ok', mm).onclick = () => { const { d, out } = plan(); if (!out.length) return toast('Không còn kỳ nào'); const now = new Date().toISOString();
    out.forEach(o => S.pays.push({ id: uid('p'), dayId: d.id, chanId: o.c.id, k: o.k, amount: o.a, method: 'tm', note: 'Đóng trước', t: now }));
    const tong = out.reduce((s2, o) => s2 + o.a, 0), ks = [...new Set(out.map(o => o.k))].sort((a, b) => a - b), m = member($('#dt_m', mm).value);
    log('Đóng trước', `${m.name} – ${d.ten} – kỳ ${kyRange(ks)} – ${money(tong)}`); save(); mm.remove(); render(); toast(`⏩ ${m.name} đã đóng trước kỳ ${kyRange(ks)} · ${money(tong)}`); }; };
window.guiTT = async id => { const d = day(id); if (await guiNgay(`thong-tin-day-${(d.ten || d.ma).replace(/\s+/g, '-')}.png`, 'Thông tin dây ' + d.ten)) return; toast('⏳ Đang tạo hình…'); let cv; try { cv = await billHinh(); } catch (e) { return toast('⚠️ Không tạo được hình'); }
  const blob = await new Promise(r => cv.toBlob(r, 'image/png')); const file = new File([blob], `thong-tin-day-${(d.ten || d.ma).replace(/\s+/g, '-')}.png`, { type: 'image/png' }), url = URL.createObjectURL(blob);
  window.__billFile = file; window.__billUrl = url; window.__billWhy = 'tt'; window.__billMid = '';
  modal(`${cardH('📋', 'Thông tin dây – ' + esc(d.ten))}<img src="${url}" style="width:100%;border-radius:10px;border:1px solid #ddd"><div class="grid g2 mt"><button class="btn btn-pink" onclick="shareBill()">💬 Gửi Zalo</button><button class="btn btn-white" onclick="taiBill()">🖼️ Lưu hình</button></div><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button></div>`); };
window.ttCSV = id => { const d = day(id), rows = ttRows(d); const out = [[`Chủ hụi: ${S.owner.name}`, `SĐT: ${S.owner.phone || ''}`], ['THÔNG TIN DÂY HỤI', 'Ngày: ' + fdate(new Date())], ['Dây', d.ten, 'Kỳ hạn', chuKyName(d), 'Thu thảo', ttThao(d)], ['Số kỳ', d.soKy, 'Mãn kỳ', fdate(kyDate(d, d.soKy)), 'Hốt cuối', ttHotCuoi(d)], ['Ngày mở', fdate(d.batDau), 'Thăm', isDau(d) ? d.giaSan || 0 : thamMD(d)], [],
    ['STT', 'Tên hụi viên', 'S/C', 'Ngày', 'Kỳ', 'Thăm', 'Tiền đóng', 'Tiền hốt']];
  rows.forEach((r, i) => out.push([i + 1, memberName(r.c), r.sc, r.dt ? fdate(r.dt) : 'Chờ hốt', r.k || '', r.k ? r.tham : '', r.k ? r.dong : '', r.k ? r.hot : '']));
  out.push(['TỔNG', '', '', '', '', rows.reduce((a, r) => a + (r.tham || 0), 0), rows.reduce((a, r) => a + (r.dong || 0), 0), rows.reduce((a, r) => a + (r.hot || 0), 0)]);
  const csv = '﻿' + out.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `thong-tin-day-${(d.ten || d.ma).replace(/\s+/g, '-')}.csv`; a.click(); toast('📗 Đã xuất file Excel'); };
window.exportCSV = (dayId) => {
  const ds = dayId ? [day(dayId)] : S.days; const rows = [['Dây', 'Chân', 'Hụi viên', 'SĐT', 'Đã đóng', 'Công nợ', 'Trạng thái']];
  ds.forEach(d => daysChans(S, d.id).forEach(c => { const s = chanStats(S, d, c); const m = member(c.memberId); rows.push([d.ten, c.stt, m.name, m.phone, s.paid, s.debt, s.song ? 'Sống' : 'Chết kỳ ' + (s.won || 1)]); }));
  const csv = '﻿' + rows.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'danh-sach-hui.csv'; a.click(); toast('📗 Đã xuất file Excel (CSV)');
};
window.exportData = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = 'sao-luu-hui.json'; a.click(); toast('☁️ Đã tải file sao lưu'); };

/* ---------------- ROUTER ---------------- */
function render(keepFocus) {
  const h = location.hash.replace(/^#\/?/, '') || 'home';
  const [name, arg] = h.split('/'); if (S) applyAppTheme();
  if (CLOUD && !fbReady) { $('#app').innerHTML = `<div class="wrap narrow"><div class="card" style="text-align:center;margin-top:80px"><div style="font-size:40px">☁️</div><b>Đang kết nối máy chủ…</b><div id="ketNoiLau"></div></div></div>`; ketNoiLau(); return; }
  if (!(CLOUD ? fbUser : localStorage.getItem('hui_login')) && name !== 'login') { location.hash = '#/login'; return; }
  if (CLOUD && fbUser && name === 'login') { location.hash = '#/home'; return; }
  if (CLOUD && fbUser && licKhoa()) { $('#app').innerHTML = licLockHtml('chu'); return; }
  const fn = ['collect', 'debt', 'hot', 'wheel', 'day', 'ttday'].includes(name) && !day(arg) ? () => `${header('App Chủ Hụi', '📋 Chưa có dây hụi')}<div class="wrap narrow"><div class="card" style="text-align:center"><div class="empty">Chưa có dây hụi nào (hoặc dây đã bị xóa).</div><button class="btn btn-pink mt" onclick="go('#/create')">＋ Tạo dây hụi</button></div></div>` : R[name] || R.home;
  const focusId = keepFocus && document.activeElement && document.activeElement.tagName === 'INPUT' ? document.activeElement : null;
  const pos = focusId ? focusId.selectionStart : 0; const ph = focusId && focusId.placeholder;
  $('#app').innerHTML = (HOTRO ? hotroBar() : CLOUD && fbUser ? licBar() : '') + fn(arg) + (name === 'home' ? `<div style="text-align:center;color:#666;font-size:12px;margin:10px 0 24px">${CLOUD && fbUser ? `<span id="fbState">${fbState}</span> · ${esc(fbUser.email || '')}<br>` : ''}${licDong()}Phiên bản ${window.APP_VER || ''}</div>` : '') + (name !== 'home' && name !== 'login' && name !== 'day' && name !== 'ttday' ? `<div class="go-home"><div class="seg seg4"><button onclick="go('#/home')">🏠 Về trang chủ</button></div></div>` : '');
  if (ph) { const el = $$('input').find(i => i.placeholder === ph); if (el) { el.focus(); el.setSelectionRange(pos, pos); } }
  $$('table.t').forEach(t => { if (!t.parentElement.classList.contains('scroll')) { const w = document.createElement('div'); w.className = 'scroll'; t.before(w); w.appendChild(t); } });
  drawFakeQR(); fitBill(); setTimeout(fitBill, 300); mauNut();
}
function mauNut() { let i = 0; $$('#app .seg:not(.seg-nt) button').forEach(b => { b.dataset.m = i++ % 7; }); } // mỗi nút 1 màu, chạy tiếp qua các hàng → nút cạnh nhau / hàng trên dưới không trùng màu
// Ô nhập tiền: tự thêm dấu chấm ngăn cách hàng nghìn khi gõ
// Máy tính (chuột): không sửa ô khi đang gõ để bộ gõ tiếng Việt không bị lỗi – hiện dòng nhắc có dấu chấm, rời ô mới định dạng. Điện thoại: định dạng ngay trong ô.
const COARSE = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); // chỉ điện thoại / máy tính bảng
// Máy tính: bàn phím số trên màn hình cho ô tiền (bấm chuột vẫn nhập được dù bàn phím / bộ gõ có trục trặc)
let kpT = null;
function kpShow(t) {
  if (COARSE) return; kpT = t; let k = $('#kpad');
  if (!k) { k = document.createElement('div'); k.id = 'kpad'; k.style.cssText = 'position:absolute;z-index:9999;background:#fff;border:2px solid #b98be0;border-radius:14px;padding:8px;box-shadow:0 8px 24px rgba(90,40,140,.25);display:grid;grid-template-columns:repeat(4,52px);gap:6px';
    k.innerHTML = ['7', '8', '9', '⌫', '4', '5', '6', 'C', '1', '2', '3', '000', '0', '00', '✔ Xong'].map(x => `<button type="button" data-k="${x}" style="height:44px;border-radius:10px;border:1.5px solid #d9c2f0;background:${x === '✔ Xong' ? '#e91e8c;color:#fff;grid-column:span 2' : '#faf5ff;color:#1a1a1a'};font-weight:800;font-size:18px;cursor:pointer">${x}</button>`).join('');
    k.addEventListener('mousedown', e => e.preventDefault());
    k.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !kpT) return; const x = b.dataset.k; let dg = kpT.value.replace(/\D/g, '');
      if (x === '✔ Xong') { kpT.blur(); return; }
      const sel = kpT.selectionStart === 0 && kpT.selectionEnd >= kpT.value.length && kpT.value.length; if (sel) dg = '';
      dg = x === '⌫' ? dg.slice(0, -1) : x === 'C' ? '' : (dg + x).replace(/^0+(?=\d)/, '');
      kpT.value = dg ? dg.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''; kpT.setSelectionRange(kpT.value.length, kpT.value.length);
      kpT.dispatchEvent(new Event('input', { bubbles: true })); if (kpT.getAttribute('oninput') === null && kpT.id && kpT.id.startsWith('f_') && $('#f_loai')) try { cfUpdate(); } catch (_) {} });
    document.body.appendChild(k); }
  const r = t.getBoundingClientRect(); k.style.display = 'grid'; k.style.top = (r.bottom + window.scrollY + 6) + 'px'; k.style.left = Math.max(8, r.right + window.scrollX - 244) + 'px';
}
document.addEventListener('focusin', e => { const t = e.target; if (t.matches && t.matches('input[data-money]')) kpShow(t); else if ($('#kpad')) $('#kpad').style.display = 'none'; });
document.addEventListener('focusout', e => { if (e.target === kpT) setTimeout(() => { if (document.activeElement !== kpT && $('#kpad')) $('#kpad').style.display = 'none'; }, 0); });
window.addEventListener('hashchange', () => { if ($('#kpad')) $('#kpad').style.display = 'none'; });
window.selMoney = t => { t.select(); const v0 = t.value; setTimeout(() => { try { if (document.activeElement === t && t.value === v0) t.select(); } catch (_) {} }, 0); }; // bấm vào ô là chọn xanh hết số, gõ số mới thay luôn
function fmtMoneyInput(t) {
  const after = t.value.slice(t.selectionEnd || t.value.length).replace(/\D/g, '').length;
  const dg = t.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  t.value = dg ? dg.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '';
  let pos = t.value.length, cnt = 0; while (cnt < after && pos > 0) { pos--; if (/\d/.test(t.value[pos])) cnt++; }
  try { t.setSelectionRange(pos, pos); } catch (_) {}
  if (t.id && t.id.startsWith('f_') && window.cfUpdate && $('#f_loai')) try { cfUpdate(); } catch (_) {}
}
// Bàn phím tiếng Việt trên máy tính (Telex/VNI, bộ gõ Windows) đang ghép chữ thì chưa định dạng, ghép xong mới định dạng
// Dòng nhắc số tiền có dấu chấm ngay dưới ô (khi bộ gõ chưa cho định dạng trong ô)
function moneyHint(t) {
  let h = t.nextElementSibling && t.nextElementSibling.classList.contains('mhint') ? t.nextElementSibling : null;
  const dg = t.value.replace(/\D/g, ''), f = dg ? dg.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '';
  const show = document.activeElement === t && dg.length >= 4 && t.value.replace(/đ/g, '').trim() !== f;
  if (!show) { if (h) h.remove(); return; }
  if (!h) { h = document.createElement('div'); h.className = 'mhint'; h.style.cssText = 'font-size:13px;font-weight:800;color:#1a1a1a;text-align:right;margin-top:2px'; t.after(h); }
  h.textContent = '= ' + f;
}
document.addEventListener('input', e => { const t = e.target; if (!t.matches || !t.matches('input[data-money]')) return; if (COARSE && !e.isComposing) fmtMoneyInput(t); else if (t.id && t.id.startsWith('f_') && $('#f_loai')) try { cfUpdate(); } catch (_) {} moneyHint(t); });
document.addEventListener('keyup', e => { const t = e.target; if (!t.matches || !t.matches('input[data-money]')) return; if (COARSE && !e.isComposing && /^\d+$/.test(t.value.replace(/\./g, '')) && t.value !== t.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')) fmtMoneyInput(t); moneyHint(t); });
document.addEventListener('compositionend', e => { const t = e.target; if (t.matches && t.matches('input[data-money]')) setTimeout(() => { if (COARSE) fmtMoneyInput(t); moneyHint(t); }, 0); });
document.addEventListener('focusout', e => { const t = e.target; if (!COARSE && t.matches && t.matches('input[data-money]') && t.value.trim() && !t.matches('#f_amNguong')) { const v = parseMoney(t.value); t.value = t.value.includes('đ') || t.matches('[id^=f_]') ? money(v) : String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); } });
document.addEventListener('focusout', e => { const t = e.target; if (t.matches && t.matches('input[data-money]')) setTimeout(() => moneyHint(t), 0); });
window.addEventListener('hashchange', () => { $$('.modal-bg').forEach(m => m.remove()); render(); window.scrollTo(0, 0); });
/* ---- ĐỒNG BỘ ĐIỆN THOẠI ↔ MÁY TÍNH (Firebase) ---- */
var CLOUD = !!(window.FB && window.FB_CONFIG);
var fbAuth, fbDb, fbUser = null, fbReady = !CLOUD, fbUnsub = null, fbTimer = null, fbState = '', fbLastT = 0, fbDefer = false;
const DEV_ID = localStorage.getItem('hui_dev') || (() => { const x = Math.random().toString(36).slice(2); localStorage.setItem('hui_dev', x); return x; })();
// 📴 dòng báo mất mạng / còn thay đổi chưa lưu lên mạng
function netBar() { let el = document.getElementById('netBar'); const off = !navigator.onLine, n = +localStorage.getItem('hui_off_n') || 0, hv = !!window.HV;
  const t = off ? (hv ? `📴 Không có mạng – số liệu cập nhật lúc ${window.hvCacheT ? new Date(hvCacheT).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : '…'}` : `📴 Không có mạng – vẫn nhập bình thường${n ? `, đã lưu trong máy <b>${n}</b> thay đổi` : ''}, có mạng sẽ tự lưu lên`) : (!hv && n ? `⏳ Đang lưu lên mạng ${n} thay đổi…` : '');
  if (!t) { if (el) el.remove(); return; } if (!el) { el = document.createElement('div'); el.id = 'netBar'; document.body.appendChild(el); } el.innerHTML = t; }
window.addEventListener('online', () => { netBar(); if (!window.HV && localStorage.getItem('hui_dirty')) cloudPush(); if (window.HV) toast('📶 Có mạng lại'); });
window.addEventListener('offline', () => { netBar(); toast('📴 Mất mạng – app vẫn dùng được'); });
setTimeout(netBar, 500);
function fbSet(x) { fbState = x; const el = $('#fbState'); if (el) el.textContent = x; }
// nén dữ liệu (gzip) để không vượt giới hạn 1MB của máy chủ – dữ liệu lớn trước đây không lưu lên được → tải lại app bị mất dây mới nhập
async function zipStr(str) { if (!window.CompressionStream) return ''; try { const buf = new Uint8Array(await new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let b = ''; for (let i = 0; i < buf.length; i += 0x8000) b += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000)); return btoa(b); } catch (e) { return ''; } }
async function unzipStr(z) { const bin = Uint8Array.from(atob(z), c => c.charCodeAt(0)); return await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
async function docData(x) { if (!x) return ''; if (x.z) try { return await unzipStr(x.z); } catch (e) { console.warn('unzip', e); } return x.data || ''; }
const coData = x => !!(x && (x.data || x.z));
function cloudPush() {
  if (!CLOUD || !fbUser) return; clearTimeout(fbTimer); fbSet('⏳ Đang lưu…');
  fbTimer = setTimeout(async () => { const raw = JSON.stringify(S), t = Date.now(), z = await zipStr(raw);
    const doc = { data: raw.length <= 600000 || !z ? raw : '', z, t, dev: DEV_ID };
    if (doc.data.length + z.length > 1000000) return fbSet('⚠️ Dữ liệu quá lớn (ảnh QR / hình nền) – chưa đồng bộ được, hãy dùng hình nhỏ hơn');
    try { await FB.setDoc(FB.doc(fbDb, 'owners', ownUid()), doc); if (HOTRO) HOTRO.t = t; else { fbLastT = t; if (JSON.stringify(S) === raw) { localStorage.removeItem('hui_dirty'); if (localStorage.getItem('hui_off_n')) { localStorage.removeItem('hui_off_n'); toast('☁️ Đã lưu lên mạng các thay đổi lúc mất mạng'); } } netBar(); } fbSet('☁️ Đã đồng bộ'); hvPublish(); } catch (e) { console.warn('push', e); fbSet('⚠️ Chưa lưu lên máy chủ – kiểm tra mạng'); } }, 600);
}
/* ---- APP HỤI VIÊN: gửi dữ liệu của từng hụi viên (theo SĐT) + nhận xác nhận / báo chuyển khoản ---- */
function normPhone(p) { let d = String(p || '').replace(/[^\dx+]/gi, ''); if (/x/i.test(d)) return ''; d = d.replace(/^\+/, ''); if (/^84\d{9}$/.test(d)) return '+' + d; if (/^0\d{9}$/.test(d)) return '+84' + d.slice(1); return ''; }
function hvSubset(mid) { // chỉ dữ liệu của 1 hụi viên: tên hụi viên khác được ẩn
  const m = member(mid); const myC = S.chans.filter(c => c.memberId === mid), dIds = new Set(myC.map(c => c.dayId)), myIds = new Set(myC.map(c => c.id));
  const days = S.days.filter(d => dIds.has(d.id)); const kys = S.kys.filter(k => dIds.has(k.dayId)).map(k => Object.assign({}, k, { bids: [] }));
  return { v: 1, hv: 1, owner: Object.assign({}, S.owner), banks: S.banks, plan: S.plan, members: [{ id: m.id, name: m.name, phone: m.phone }], days,
    chans: S.chans.filter(c => dIds.has(c.dayId)).map(c => myIds.has(c.id) ? c : { id: c.id, dayId: c.dayId, stt: c.stt, memberId: 'x' }),
    kys, pays: S.pays.filter(p => myIds.has(p.chanId)), phat: (S.phat || []).filter(x => x.memberId === mid),
    bills: (S.bills || []).filter(b => { const k = kyOf(S, b.dayId, b.k); return k && myIds.has(k.chanId) || b.hvPhone && normPhone(b.hvPhone) === normPhone(m.phone) && dIds.has(b.dayId); }), logs: [] };
}
let hvTimer = null;
function hvPublish() { if (!CLOUD || !fbUser || window.HV) return; clearTimeout(hvTimer); hvTimer = setTimeout(async () => {
  const ou = ownUid(), key = 'hui_hv_pub_' + ou; let old = {}; try { old = JSON.parse(localStorage.getItem(key)) || {}; } catch (e) {}
  const now = {}; S.members.forEach(m => { const ph = normPhone(m.phone); if (ph && S.chans.some(c => c.memberId === m.id)) now[ph] = m.id; });
  const hash = x => { let h = 0; for (let i = 0; i < x.length; i++) h = (h * 31 + x.charCodeAt(i)) | 0; return x.length + ':' + h; };
  const next = {};
  for (const [ph, mid] of Object.entries(now)) { const data = JSON.stringify(hvSubset(mid)), hs = hash(data); next[ph] = old[ph];
    if (old[ph] === hs || data.length > 950000) continue;
    try { await FB.setDoc(FB.doc(fbDb, 'hv', ph, 'chu', ou), { data, t: Date.now(), shop: S.owner.shop || '', mid }); next[ph] = hs; } catch (e) { console.warn('hv', e); } }
  for (const ph of Object.keys(old)) if (!now[ph]) try { await FB.deleteDoc(FB.doc(fbDb, 'hv', ph, 'chu', ou)); } catch (e) { next[ph] = old[ph]; }
  localStorage.setItem(key, JSON.stringify(next)); }, 1500); }
let hvActsUnsub = null;
function hvActsListen(ouid) { if (hvActsUnsub) hvActsUnsub(); hvPublish();
  hvActsUnsub = FB.onSnapshot(FB.collection(fbDb, 'owners', ouid, 'acts'), qs => { if (HOTRO) return; let ch = 0;
    qs.forEach(sn => { const a = sn.data() || {}; const m = S.members.find(x => normPhone(x.phone) === a.phone);
      if (a.type === 'nhan') { const b = (S.bills || []).find(x => x.id === a.bid); if (b && !b.xnNhan) { b.xnNhan = new Date(a.t || Date.now()).toISOString(); b.xnNhanApp = 1; log('Hụi viên xác nhận đã nhận (App Hụi Viên)', `${b.ten} – ${b.so} – ${b.hv} – ${money(b.giao)}`); ch++; toast(`📲 ${b.hv} xác nhận đã nhận ${money(b.giao)}`); } }
      if (a.type === 'ck' && m) { S.hvBao = S.hvBao || []; if (!S.hvBao.some(x => x.id === sn.id)) { S.hvBao.unshift({ id: sn.id, mid: m.id, tien: +a.tien || 0, note: String(a.note || '').slice(0, 200), t: a.t || Date.now() }); log('Hụi viên báo đã chuyển khoản', `${m.name} – ${money(+a.tien || 0)}`); ch++; toast(`💸 ${m.name} báo đã chuyển ${money(+a.tien || 0)}`); } }
      FB.deleteDoc(sn.ref).catch(() => {}); });
    if (ch) { save(); if (!fbBusy()) render(); } }, () => {}); }
window.xemBaoCK = () => { const ls = S.hvBao || [];
  modal(`${cardH('💸', 'Hụi viên báo đã chuyển khoản')}${ls.length ? ls.map(x => { const m = member(x.mid); return `<div class="pay-line"><span><b>${esc(m ? m.name : '?')}</b> · ${money(x.tien)}<br><small>${fdate(x.t)} ${ftime(x.t).slice(0, 5)}${x.note ? ' · ' + esc(x.note) : ''}</small></span><span class="row" style="gap:4px"><button class="btn btn-pink btn-sm" onclick="closeModal();go('#/bill/${x.mid}')">Xem</button><button class="btn btn-white btn-sm" onclick="S.hvBao=S.hvBao.filter(y=>y.id!=='${x.id}');save();closeModal();render();xemBaoCK()">✔ Xong</button></span></div>`; }).join('') : '<div class="empty">Chưa có báo chuyển khoản</div>'}
  <div class="f-note">Hụi viên bấm "Báo đã chuyển khoản" trong App Hụi Viên. Kiểm tra tài khoản rồi ghi nhận thu tiền như bình thường, sau đó bấm ✔ Xong.</div><button class="btn btn-white mt" style="width:100%" onclick="closeModal()">Đóng</button>`); };
function fbApply(x, data) { // nhận dữ liệu từ máy chủ (data: chuỗi đã giải nén)
  try { if (localStorage.getItem('hui_demo_v1') && !localStorage.getItem('hui_truoc_dong_bo')) localStorage.setItem('hui_truoc_dong_bo', localStorage.getItem('hui_demo_v1')); } catch (e) { localStorage.removeItem('hui_truoc_dong_bo'); } // giữ bản cũ của máy này phòng khi cần (bỏ qua nếu đầy bộ nhớ)
  S = JSON.parse(data); fixS(); localStorage.setItem('hui_demo_v1', data); localStorage.removeItem('hui_dirty'); fbLastT = x.t || 0;
}
const fbBusy = () => /^#\/create/.test(location.hash) || ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement && document.activeElement.tagName) || $('.modal-bg');
if (CLOUD && !window.HV) {
  const app = FB.initializeApp(FB_CONFIG); fbAuth = FB.getAuth(app); fbAuth.languageCode = 'vi'; fbDb = FB.initializeFirestore(app, {});
  if (FB_CONFIG.emulator) { FB.connectAuthEmulator(fbAuth, 'http://127.0.0.1:9099', { disableWarnings: true }); FB.connectFirestoreEmulator(fbDb, '127.0.0.1', 8080); }
  FB.onAuthStateChanged(fbAuth, async u => {
    if (fbUnsub) { fbUnsub(); fbUnsub = null; } fbUser = u;
    if (u) { const ref = FB.doc(fbDb, 'owners', u.uid); if (!navigator.onLine && S.uid === u.uid) fbSet('📴 Không có mạng – đang dùng dữ liệu trong máy'); else { fbSet('⏳ Đang tải dữ liệu…'); await resetNhan(fbDb, u, 'chu');
      try { const sn = await FB.getDoc(ref), x = sn.exists() ? sn.data() : null, dirty = +localStorage.getItem('hui_dirty') || 0;
        if (coData(x) && dirty > (x.t || 0) && S.uid === u.uid && (S.days || []).length) { fbLastT = x.t || 0; cloudPush(); fbSet('⏳ Đang lưu thay đổi chưa đồng bộ…'); } // máy này có thay đổi mới hơn máy chủ (chưa lưu lên được) → giữ, đẩy lên
        else if (coData(x)) { fbApply(x, await docData(x)); S.uid = u.uid; fbSet('☁️ Đã đồng bộ'); } else { if (S.uid !== u.uid) { S = emptyS(); S.uid = u.uid; } if ((u.email || '').endsWith(CHU_MAIL) && !S.owner.phone) S.owner.phone = u.email.replace(CHU_MAIL, ''); localStorage.setItem('hui_demo_v1', JSON.stringify(S)); cloudPush(); } } catch (e) { fbSet('⚠️ Không tải được dữ liệu – kiểm tra mạng'); } }
      fbUnsub = FB.onSnapshot(ref, async sn => { const x = sn.data(); if (HOTRO || !coData(x) || x.dev === DEV_ID) return;
        const dirty = +localStorage.getItem('hui_dirty') || 0; if (dirty > (x.t || 0) && S.uid === u.uid && (S.days || []).length) { if ((x.t || 0) > fbLastT) { fbLastT = x.t || 0; cloudPush(); } return; } // máy này còn thay đổi (lúc mất mạng) mới hơn → giữ, đẩy lên
        if ((x.t || 0) <= fbLastT) return; const dt = await docData(x); if ((x.t || 0) <= fbLastT) return; fbApply(x, dt); fbSet('☁️ Đã đồng bộ');
        if (fbBusy()) { fbDefer = true; toast('🔄 Có dữ liệu mới từ máy khác – sẽ hiện khi bạn xong thao tác'); } else { render(); toast('🔄 Đã cập nhật dữ liệu từ máy khác'); } });
    }
    if (u) hvActsListen(u.uid);
    licStart(fbDb, u, 'chu');
    fbReady = true; render();
  });
  window.addEventListener('hashchange', () => { fbDefer = false; });
  document.addEventListener('focusout', () => setTimeout(() => { if (fbDefer && !fbBusy()) { fbDefer = false; render(); } }, 300));
}
// 👁 nút hiện / ẩn mật khẩu cho mọi ô mật khẩu (cả App Chủ Hụi và App Hụi Viên)
function pwEyes(root) { (root || document).querySelectorAll('input[type=password]:not([data-eye])').forEach(i => { i.dataset.eye = 1; const w = document.createElement('span'); w.className = 'pw-wrap'; i.parentNode.insertBefore(w, i); w.appendChild(i);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'pw-eye'; b.title = 'Hiện mật khẩu'; b.textContent = '👁'; b.onclick = e => { e.preventDefault(); const an = i.type === 'password'; i.type = an ? 'text' : 'password'; b.textContent = an ? '🙈' : '👁'; b.title = an ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'; i.focus(); }; w.appendChild(b); }); }
new MutationObserver(() => pwEyes()).observe(document.documentElement, { childList: true, subtree: true });
if (!window.HV) { load(); setTimeout(render); }

window.lgKieu = () => { const i = document.getElementById('lgEmail'), b = document.getElementById('lgMailBtn'), lb = i.closest('.field').querySelector('label'), mail = i.inputMode !== 'email';
  i.inputMode = mail ? 'email' : 'tel'; i.type = mail ? 'email' : 'text'; i.placeholder = mail ? 'VD: ten@gmail.com' : 'VD: 0912 345 678'; i.value = ''; lb.textContent = mail ? '📧 Email' : '📞 Số điện thoại'; b.textContent = mail ? '📞 Quay lại nhập số điện thoại' : '📧 Bấm đây để nhập email'; i.blur(); setTimeout(() => i.focus(), 50); };

const gdRow = g => `<div class="gd-row"><span>Kỳ</span><input class="inp gd-tu" inputmode="numeric" value="${g.tu || ''}" placeholder="1" oninput="cfUpdate()"><span>–</span><input class="inp gd-den" inputmode="numeric" value="${g.den || ''}" placeholder="10" oninput="cfUpdate()"><span class="c-green">Sống</span><input class="inp gd-song" inputmode="numeric" data-money value="${g.song ? money(g.song) : ''}" placeholder="300.000" onfocus="selMoney(this)" onblur="this.value=this.value.trim()?money(parseMoney(this.value)):'';cfUpdate()"><button type="button" class="icon-btn ib-r" onclick="gdBo(this)">✖</button></div>`;
window.gdBo = b => { b.closest('.gd-row').outerHTML = ''; cfUpdate(); };
const gdRead = () => $$('#gd_rows .gd-row').map(r => ({ tu: parseInt(r.querySelector('.gd-tu').value) || 0, den: parseInt(r.querySelector('.gd-den').value) || 0, song: parseMoney(r.querySelector('.gd-song').value) })).filter(g => g.tu && g.den >= g.tu && g.song).sort((a, b) => a.tu - b.tu);

/* ---------- BẢN QUYỀN: dùng thử 7 ngày, PRO do quản lý cấp (lưu ở máy chủ: lic/{uid}) ---------- */
const ADMIN_PHONE = '0974040299', TRIAL_DAYS = 7;
let LIC = null, licUnsub = null, licDb = null;
const tsD = x => x ? (x.toDate ? x.toDate() : new Date(x)) : null;
const licAcc = u => (u && ((u.email || '').replace(/@(chu|hv)\.sohui\.vn$/, '') || (u.phoneNumber || '').replace('+84', '0'))) || '';
const licAdmin = () => !!(typeof fbUser !== 'undefined' && fbUser && fbUser.email === ADMIN_PHONE + '@chu.sohui.vn');
function licStart(db, u, app) { if (licUnsub) { licUnsub(); licUnsub = null; } LIC = null; licDb = db; if (!u || !CLOUD) return;
  const ref = FB.doc(db, 'lic', u.uid);
  licUnsub = FB.onSnapshot(ref, async sn => {
    if (!sn.exists()) { if (sn.metadata && sn.metadata.fromCache) return; try { await FB.setDoc(ref, { app, acc: licAcc(u), email: u.email || '', name: '', start: new Date(), extraDays: 0, pro: false, proUntil: null }); } catch (e) { console.warn('lic', e); LIC = { err: 1 }; } return; }
    const k0 = licKhoa(); LIC = sn.data(); if (typeof render === 'function' && (!document.querySelector('.modal-bg') || k0 !== licKhoa())) { if (k0 !== licKhoa()) document.querySelectorAll('.modal-bg').forEach(e => e.remove()); render(); } },
  e => { console.warn('lic', e); LIC = { err: 1 }; }); }
function licTinh(x) { if (!x || x.err) return null; const st = tsD(x.start) || new Date(), now = new Date(), trialEnd = new Date(+st + (TRIAL_DAYS + (x.extraDays || 0)) * 864e5);
  const pu = x.pro ? tsD(x.proUntil) : null, pro = !!x.pro && (!x.proUntil || pu > now);
  return { st, trialEnd, pro, vv: !!x.pro && !x.proUntil, proUntil: pu, proHet: !!x.pro && !!x.proUntil && pu <= now, proLeft: pro && pu ? Math.max(0, Math.ceil((pu - now) / 864e5)) : null, expired: !pro && now > trialEnd, left: Math.max(0, Math.ceil((trialEnd - now) / 864e5)), khoa: !!x.khoa }; }
const licInfo = () => licTinh(LIC);
const licKhoa = () => { const i = licInfo(); return !!i && !licAdmin() && (i.expired || i.khoa); };
const licTrangThai = () => { if (licAdmin()) return '🛡️ Quản lý – dùng không giới hạn'; const i = licInfo(); if (!i) return '⏳ Đang kiểm tra bản quyền…';
  return i.pro ? (i.vv ? '👑 PRO vĩnh viễn' : `👑 PRO đến ${fdate(i.proUntil)}`) : i.expired ? '⛔ Hết hạn dùng thử' : `🎁 FREE dùng thử – còn ${i.left} ngày (đến ${fdate(i.trialEnd)})`; };
const licDong = () => { const i = licInfo(); if (!i || licAdmin() || i.pro) return ''; return `<b style="color:${i.left <= 2 ? '#c62828' : '#7b2ff7'}">🎁 Dùng thử còn ${i.left} ngày</b> · `; };
function licLockHtml(app) { const i = licInfo() || {};
  return `<div style="max-width:460px;margin:60px auto;padding:0 14px"><div style="background:#fff;border:2px solid #e0c3ff;border-radius:22px;padding:20px;text-align:center;box-shadow:0 8px 24px rgba(90,40,140,.15)">
    <div style="font-size:54px">${i.khoa ? '🔒' : '⏰'}</div><div style="font-size:22px;font-weight:900;color:#c62828">${i.khoa ? 'Tài khoản đang bị khóa' : i.proHet ? 'Gói PRO đã hết hạn' : 'Đã hết thời gian dùng thử'}</div>
    <div style="margin:8px 0 14px;font-weight:700;color:#555">${i.khoa ? 'Liên hệ quản lý để mở lại.' : i.proHet ? `Gói PRO đã hết hạn ngày <b>${fdate(i.proUntil)}</b>. Dữ liệu của bạn <b>vẫn được giữ nguyên</b>.<br>Liên hệ quản lý để <b>gia hạn PRO</b>.` : `Bản dùng thử ${TRIAL_DAYS} ngày đã hết${i.trialEnd ? ' ngày ' + fdate(i.trialEnd) : ''}. Dữ liệu của bạn <b>vẫn được giữ nguyên</b>.<br>Liên hệ quản lý để <b>mua PRO</b> hoặc <b>xin thêm ngày dùng thử</b>.`}</div>
    ${i.khoa ? '' : licBangGia(app)}
    <a href="https://zalo.me/${ADMIN_PHONE}" target="_blank" style="display:block;background:#0068ff;color:#fff;border-radius:14px;padding:12px;font-weight:900;text-decoration:none;font-size:17px">💬 Nhắn Zalo quản lý ${ADMIN_PHONE}</a>
    <a href="tel:${ADMIN_PHONE}" style="display:block;margin-top:8px;background:#fff;color:#0068ff;border:2px solid #0068ff;border-radius:14px;padding:10px;font-weight:900;text-decoration:none">📞 Gọi ${ADMIN_PHONE}</a>
    <div style="font-size:13px;color:#777;margin-top:10px">Tài khoản: <b>${esc(licAcc(app === 'hv' ? hvUser : fbUser))}</b></div>
    <div style="display:flex;gap:8px;margin-top:12px"><button class="btn btn-white" style="flex:1" onclick="location.reload()">🔄 Kiểm tra lại</button><button class="btn btn-white" style="flex:1" onclick="${app === 'hv' ? 'hvOut()' : 'logout()'}">⇥ Đăng xuất</button></div></div></div>`; }

/* trang quản lý bản quyền (chỉ tài khoản quản lý) */
let ADM = { list: null, q: '', unsub: null };
function admListen() { if (ADM.unsub || !CLOUD || !fbDb) return; ADM.unsub = FB.onSnapshot(FB.collection(fbDb, 'lic'), qs => { const a = []; qs.forEach(d => a.push(Object.assign({ uid: d.id }, d.data()))); ADM.list = a; if (location.hash === '#/admin' && !document.querySelector('.modal-bg')) render(true); },
  e => { ADM.list = []; ADM.err = e.code || String(e); render(); }); }
R.admin = () => { if (!licAdmin()) return `${header('App Chủ Hụi', '🛡️ Quản lý bản quyền')}<div class="wrap narrow"><div class="card"><div class="empty">Chỉ tài khoản quản lý ${ADMIN_PHONE} mới vào được trang này.</div></div></div>`;
  admListen(); const q = ADM.q.replace(/\s/g, '').toLowerCase();
  const ls = (ADM.list || []).filter(x => !x.cu).filter(x => !q || (x.acc || '').includes(q) || (x.email || '').toLowerCase().includes(q) || (x.name || '').toLowerCase().includes(q)).sort((a, b) => (tsD(b.start) || 0) - (tsD(a.start) || 0));
  const st = x => { const i = licTinh(x); if (!i) return ''; return i.khoa ? '<b class="c-red">🔒 Đang khóa</b>' : i.proHet ? `<b class="c-red">⛔ PRO hết hạn ${fdate(i.proUntil)}</b>` : i.pro && i.proLeft != null && i.proLeft <= 5 ? `<b style="color:#e65100">⚠️ PRO sắp hết – còn ${i.proLeft} ngày (${fdate(i.proUntil)})</b>` : i.pro ? `<b style="color:#7b2ff7">👑 PRO ${i.vv ? 'vĩnh viễn' : 'đến ' + fdate(i.proUntil)}</b>` : i.expired ? `<b class="c-red">⛔ Hết dùng thử (${fdate(i.trialEnd)})</b>` : `<b class="c-green">🎁 Dùng thử còn ${i.left} ngày</b> <small>(đến ${fdate(i.trialEnd)})</small>`; };
  return `${header('App Chủ Hụi', '🛡️ Quản lý bản quyền', 'Cấp PRO • Thêm ngày dùng thử • Khóa tài khoản')}<div class="wrap narrow">
  <div class="card"><input class="inp" placeholder="🔍 Tìm số điện thoại / email / tên" value="${esc(ADM.q)}" oninput="ADM.q=this.value;render(true)">
  <div class="f-note" style="margin:6px 0 0">Tổng ${(ADM.list || []).filter(x => !x.cu).length} tài khoản · Đăng ký mới được dùng thử ${TRIAL_DAYS} ngày.${ADM.err ? ` <b class="c-red">⚠️ Chưa đọc được danh sách (${esc(ADM.err)}) – kiểm tra luật Firebase.</b>` : ''}</div></div>
  ${ADM.list == null ? '<div class="card mt"><div class="empty">⏳ Đang tải…</div></div>' : ls.map(x => `<div class="card mt" style="padding:10px 12px"><div class="row between" style="gap:6px;flex-wrap:wrap"><div><span class="tag" style="background:${x.app === 'hv' ? '#ffe0ef;color:#d81b78' : '#efe3ff;color:#6a1fd1'};font-weight:900">${x.app === 'hv' ? '🐷 Hụi viên' : '👑 Chủ hụi'}</span> <b style="font-size:17px">${esc(x.acc || x.email || x.uid)}</b>${x.name ? ` · ${esc(x.name)}` : ''}<div style="font-size:13px;color:#666">Đăng ký ${fdate(tsD(x.start))}${x.extraDays > 0 ? ` · đã thêm ${x.extraDays} ngày` : ''}</div><div>${st(x)}</div></div></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${x.app !== 'hv' ? `<button class="btn btn-green btn-sm" onclick="admVao('${x.uid}')">🔧 Vào sửa dữ liệu</button>` : ''}<button class="btn btn-white btn-sm" onclick="admThem('${x.uid}')">➕ Thêm ngày dùng thử</button><button class="btn btn-pink btn-sm" onclick="admPro('${x.uid}')">👑 Cấp PRO</button>${x.pro ? `<button class="btn btn-white btn-sm" onclick="admSet('${x.uid}',{pro:false,proUntil:null},'Đã hủy PRO')">✖ Hủy PRO</button>` : ''}${x.email ? `<button class="btn btn-white btn-sm" onclick="admReset('${x.uid}')">🔑 Đặt lại MK</button>` : ''}<button class="btn btn-white btn-sm" onclick="admSet('${x.uid}',{khoa:${!x.khoa}},'${x.khoa ? 'Đã mở khóa' : 'Đã khóa'}')">${x.khoa ? '🔓 Mở khóa' : '🔒 Khóa'}</button></div></div>`).join('') || '<div class="card mt"><div class="empty">Không có tài khoản phù hợp</div></div>'}</div>`; };
/* 🔧 Quản lý vào xem / sửa dữ liệu của chủ hụi (chủ hụi thấy dòng "Quản lý hỗ trợ" trong nhật ký) */
window.admVao = uid => { const x = (ADM.list || []).find(y => y.uid === uid); if (!x || !licAdmin()) return; const ten = x.acc || x.name || x.email || uid;
  askConfirm(`Vào xem và sửa dữ liệu của chủ hụi ${ten}? Mọi thay đổi lưu thẳng vào tài khoản của họ.`, async () => { toast('⏳ Đang tải dữ liệu chủ hụi…');
    try { const ref = FB.doc(fbDb, 'owners', uid), sn = await FB.getDoc(ref); if (!sn.exists() || !coData(sn.data())) return toast('⚠️ Tài khoản này chưa có dữ liệu');
      clearTimeout(fbTimer); HOTRO = { uid, ten, t: sn.data().t || 0 }; S = JSON.parse(await docData(sn.data())); fixS(); appThKey = '';
      HOTRO.unsub = FB.onSnapshot(ref, async s2 => { const d = s2.data(); if (!HOTRO || !coData(d) || d.dev === DEV_ID || (d.t || 0) <= HOTRO.t) return; HOTRO.t = d.t; const dt = await docData(d); if (!HOTRO) return; S = JSON.parse(dt); fixS(); render(); toast('🔄 Chủ hụi vừa cập nhật dữ liệu'); });
      log('Quản lý hỗ trợ', 'Vào kiểm tra / chỉnh sửa dữ liệu'); save(); go('#/home'); render(); toast('🔧 Đang sửa dữ liệu của ' + ten);
    } catch (e) { HOTRO = null; toast('⚠️ Không mở được (' + (e.code || e) + ') – cần cập nhật luật Firebase'); } }); };
window.admThoat = () => { if (!HOTRO) return; clearTimeout(fbTimer); const ten = HOTRO.ten, push = async () => { try { if (HOTRO.unsub) HOTRO.unsub(); } catch (e) {} location.hash = '#/admin'; location.reload(); };
  // lưu nốt rồi quay về tài khoản quản lý (tải lại trang để nạp đúng dữ liệu của mình)
  (async () => { try { await FB.setDoc(FB.doc(fbDb, 'owners', HOTRO.uid), { data: JSON.stringify(S), t: Date.now(), dev: DEV_ID }); } catch (e) {} toast('✔ Đã lưu và thoát khỏi dữ liệu của ' + ten); setTimeout(push, 600); })(); };
const hotroBar = () => `<div style="position:sticky;top:0;z-index:60;background:#ffe1e1;border-bottom:2px solid #e53935;padding:6px 10px;display:flex;align-items:center;gap:8px;font-size:13px"><span style="flex:1">🔧 Đang sửa dữ liệu của chủ hụi <b>${esc(HOTRO.ten)}</b> – thay đổi lưu thẳng vào tài khoản của họ</span><button class="btn btn-pink btn-sm" onclick="admThoat()">↩ Thoát</button></div>`;
window.admSet = async (uid, patch, msg) => { try { await FB.setDoc(FB.doc(fbDb, 'lic', uid), patch, { merge: true }); toast('✔ ' + msg); } catch (e) { toast('⚠️ Không lưu được: ' + (e.code || e)); } };
window.admThem = uid => { const x = (ADM.list || []).find(y => y.uid === uid); if (!x) return; const i = licTinh(x);
  const m = modal(`${cardH('➕', 'Thêm ngày dùng thử')}<div class="f-note" style="margin:0 0 8px"><b>${esc(x.acc || x.email)}</b> · hiện ${i.expired ? 'đã hết hạn ' + fdate(i.trialEnd) : 'dùng thử đến ' + fdate(i.trialEnd)}. Số ngày thêm tính từ ${i.expired ? 'hôm nay' : 'ngày hết hạn hiện tại'}.</div>
    <div class="grid g2">${[1, 3, 5, 7, 15, 30].map(n => `<button class="btn btn-white" data-n="${n}">+ ${n} ngày</button>`).join('')}</div>
    <div class="row mt" style="gap:6px"><input class="inp" id="admN" inputmode="numeric" placeholder="Số ngày khác"><button class="btn btn-pink" data-n="x">Thêm</button></div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button></div>`);
  m.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { const n = b.dataset.n === 'x' ? parseInt($('#admN', m).value) : +b.dataset.n; if (!n || n < 1) return toast('⚠️ Nhập số ngày');
    const base = Math.max(+i.trialEnd, Date.now()), end = base + n * 864e5, extra = Math.floor((end - +i.st) / 864e5 + 1e-6) - TRIAL_DAYS; m.remove(); admSet(uid, { extraDays: extra }, `Đã thêm ${n} ngày – dùng thử đến ${fdate(new Date(+i.st + (TRIAL_DAYS + extra) * 864e5))}`); }); };
window.admPro = uid => { const x = (ADM.list || []).find(y => y.uid === uid); if (!x) return; const i = licTinh(x);
  const m = modal(`${cardH('👑', 'Cấp PRO')}<div class="f-note" style="margin:0 0 8px"><b>${esc(x.acc || x.email)}</b> · ${x.app === 'hv' ? 'App Hụi Viên' : 'App Chủ Hụi'}${i.pro && !i.vv ? ` · đang PRO đến ${fdate(i.proUntil)} (cộng nối tiếp)` : ''}</div>
    <div class="grid g2">${GOI_PRO.map(([n, tg]) => `<button class="btn btn-white" style="line-height:1.25" data-m="${n + tg}"><b>${n} tháng${tg ? ` + tặng ${tg}` : ''}</b><br><small>${money(giaPro(x.app) * n)} · dùng ${n + tg} tháng</small></button>`).join('')}<button class="btn btn-pink" data-m="0">♾️ Vĩnh viễn</button></div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button></div>`);
  m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const n = +b.dataset.m; m.remove(); if (!n) return admSet(uid, { pro: true, proUntil: null, khoa: false }, 'Đã cấp PRO vĩnh viễn');
    const d = new Date(Math.max(Date.now(), i.pro && i.proUntil ? +i.proUntil : 0)); d.setMonth(d.getMonth() + n); admSet(uid, { pro: true, proUntil: d, khoa: false }, 'Đã cấp PRO đến ' + fdate(d)); }); };

/* cảnh báo sắp hết hạn: PRO còn ≤ 5 ngày, dùng thử còn ≤ 2 ngày – thanh trên cùng + bảng nhắc 1 lần mỗi ngày */
const PRO_NHAC = 5, THU_NHAC = 2;
function licSap() { const i = licInfo(); if (!i || licAdmin() || i.khoa || i.expired) return null;
  if (i.pro && !i.vv && i.proLeft != null && i.proLeft <= PRO_NHAC) return { pro: 1, left: i.proLeft, het: i.proUntil };
  if (!i.pro && i.left <= THU_NHAC) return { pro: 0, left: i.left, het: i.trialEnd }; return null; }
function licBar() { const x = licSap(); if (!x) return '';
  const t = x.pro ? `⚠️ Gói PRO sắp hết hạn – còn <b>${x.left} ngày</b> (hết ${fdate(x.het)})` : `⏰ Dùng thử sắp hết – còn <b>${x.left} ngày</b> (hết ${fdate(x.het)})`;
  setTimeout(licNhac, 600);
  return `<div style="position:sticky;top:0;z-index:40;background:${x.left <= 1 ? '#ffe1e1' : '#fff3d6'};border-bottom:2px solid ${x.left <= 1 ? '#e53935' : '#ffb300'};padding:6px 96px 6px 10px;display:flex;gap:8px;align-items:center;font:700 13px sans-serif;color:#5a3200"><span style="flex:1">${t}</span><a href="https://zalo.me/${ADMIN_PHONE}" target="_blank" style="background:#0068ff;color:#fff;border-radius:10px;padding:5px 10px;text-decoration:none;font-weight:800;white-space:nowrap">💬 ${x.pro ? 'Gia hạn' : 'Mua PRO'}</a></div>`; }
function licNhac() { const x = licSap(); if (!x || document.querySelector('.modal-bg')) return; const k = 'lic_nhac_' + new Date().toDateString(); if (localStorage.getItem(k)) return; localStorage.setItem(k, '1');
  modal(`${cardH(x.pro ? '⚠️' : '⏰', x.pro ? 'Gói PRO sắp hết hạn' : 'Dùng thử sắp hết')}<div style="text-align:center;font-weight:700;margin:4px 0 10px">${x.pro ? 'Gói PRO' : 'Bản dùng thử'} của bạn còn <b style="color:#c62828;font-size:20px">${x.left} ngày</b><br>Hết hạn ngày <b>${fdate(x.het)}</b>. Sau ngày này app sẽ tạm khóa (dữ liệu vẫn giữ nguyên).</div>${licBangGia(window.HV ? 'hv' : 'chu')}
    <a href="https://zalo.me/${ADMIN_PHONE}" target="_blank" style="display:block;text-align:center;background:#0068ff;color:#fff;border-radius:14px;padding:11px;font-weight:900;text-decoration:none">💬 Nhắn Zalo ${ADMIN_PHONE} để ${x.pro ? 'gia hạn' : 'mua PRO'}</a>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Để sau</button></div>`); }

/* bảng giá PRO: mua nhiều tháng được tặng thêm tháng */
const GIA_PRO = { chu: 149000, hv: 59000 }, GOI_PRO = [[1, 0], [3, 1], [6, 2], [12, 4]];
const giaPro = app => GIA_PRO[app === 'hv' ? 'hv' : 'chu'];
function licBangGia(app) { const g = giaPro(app);
  return `<div style="margin:10px 0;border:2px solid #e3d0f7;border-radius:14px;overflow:hidden;text-align:left;font:700 13px sans-serif"><div style="background:${app === 'hv' ? '#ffe0ef;color:#d81b78' : '#efe3ff;color:#6a1fd1'};padding:6px 10px;font-weight:900">👑 Bảng giá PRO ${app === 'hv' ? 'App Hụi Viên' : 'App Chủ Hụi'} · ${money(g)}/tháng</div>
    <div style="padding:4px 10px;background:#fff8e1;color:#a15c00;font-size:12px">👆 Bấm vào gói muốn mua → hiện mã QR, số tiền, nội dung chuyển khoản</div><table style="width:100%;border-collapse:collapse">${GOI_PRO.map(([n, tg]) => `<tr style="border-top:1px solid #eee;cursor:pointer" onclick="muaPro('${app}',${n})"><td style="padding:5px 10px">${n} tháng</td><td style="padding:5px 4px;text-align:right;color:#c62828;font-weight:900">${money(g * n)}</td><td style="padding:5px 4px;text-align:center;color:#1f9a48">${tg ? '🎁 +' + tg + ' tháng' : ''}</td><td style="padding:5px 10px;text-align:right">dùng <b>${n + tg} tháng</b></td><td style="padding:5px 8px 5px 0;text-align:right"><span style="background:#e91e63;color:#fff;border-radius:10px;padding:3px 8px;white-space:nowrap">Mua ›</span></td></tr>`).join('')}</table></div>`; }
// 👑 Mua PRO: bấm gói → QR chuyển khoản (đúng số tiền + nội dung) vào tài khoản nhận tiền PRO
const PRO_BANK = { bank: 'Techcombank', no: '6768683868', holder: 'TRAN THI THU LANH' };
const proPhone = () => String(window.HV && typeof hvPhone === 'function' ? hvPhone() : typeof fbUser !== 'undefined' && fbUser && (fbUser.email || '').endsWith(CHU_MAIL) ? fbUser.email.split('@')[0] : (S && S.owner && S.owner.phone) || '').replace(/^\+?84/, '0').replace(/\D/g, '');
window.chepPro = async (t, ten) => { try { await navigator.clipboard.writeText(t); toast('📋 Đã chép ' + ten); } catch (e) { toast(t); } };
window.muaPro = async (app, n) => { await loadQR(); const tg = (GOI_PRO.find(x => x[0] === n) || [0, 0])[1], tien = giaPro(app) * n, ten = app === 'hv' ? 'App Hụi Viên' : 'App Chủ Hụi', nd = `PRO ${app === 'hv' ? 'HV' : 'CHU'} ${proPhone()} ${n}T`, qr = vqrImg(PRO_BANK, tien, nd, 260);
  const D = (a, v, c) => `<div style="display:flex;align-items:center;gap:6px;padding:6px 0;border-top:1px dashed #eee"><span style="flex:0 0 92px;color:#666;font-weight:700">${a}</span><b style="flex:1;word-break:break-all">${v}</b>${c ? `<button class="btn btn-white btn-sm" onclick="chepPro('${c[0]}','${c[1]}')">📋 Chép</button>` : ''}</div>`;
  modal(`<div style="font-weight:900;font-size:19px;text-align:center">👑 Mua PRO ${ten}</div><div style="text-align:center;margin:2px 0 6px;font-weight:800">Gói <b>${n} tháng</b>${tg ? ` <span style="color:#1f9a48">🎁 +${tg} tháng</span>` : ''} · dùng <b>${n + tg} tháng</b></div>
    ${qr ? `<div style="text-align:center"><img src="${qr}" style="width:230px;max-width:70vw;border:1px solid #eee;border-radius:12px"><div class="f-note" style="margin:2px 0 6px">📲 Mở app ngân hàng → quét mã (đã có sẵn số tiền + nội dung)</div></div>` : ''}
    <div style="font-size:15px">${D('Ngân hàng', PRO_BANK.bank)}${D('Số TK', PRO_BANK.no, [PRO_BANK.no, 'số tài khoản'])}${D('Chủ TK', PRO_BANK.holder)}${D('Số tiền', `<span class="c-red" style="font-size:18px">${money(tien)}</span>`, [String(tien), 'số tiền'])}${D('Nội dung', `<span style="color:#6a1fd1">${nd}</span>`, [nd, 'nội dung'])}</div>
    <div class="f-note" style="margin:8px 0;background:#fff8e1;padding:6px 8px;border-radius:8px">⚠️ Ghi <b>đúng nội dung</b> để được cấp PRO đúng tài khoản <b>${proPhone() || '(số điện thoại đăng nhập)'}</b>. Chuyển xong bấm <b>Báo đã chuyển</b> – PRO được cấp sau khi kiểm tra tiền vào.</div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button><button class="btn btn-pink" onclick="chepPro('${nd}','nội dung');window.open('https://zalo.me/${ADMIN_PHONE}','_blank')">💬 Báo đã chuyển (Zalo)</button></div>`); };

// ===== Ngày kiểu Việt Nam (ngày/tháng/năm) cho mọi ô ngày – cả 2 app, máy tính & điện thoại =====
// Ô ngày vẫn trả về .value dạng yyyy-mm-dd cho code, nhưng hiển thị dd/mm/yyyy và mở lịch tiếng Việt.
(() => {
  const P = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  const z = n => String(n).padStart(2, '0');
  const chk = (y, mo, d) => { const t = new Date(y, mo - 1, d); return t.getFullYear() === y && t.getMonth() === mo - 1 && t.getDate() === d ? `${y}-${z(mo)}-${z(d)}` : null; };
  const iso2vn = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : ''; };
  const vn2iso = s => { s = String(s || '').trim(); let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s); if (m) return chk(+m[1], +m[2], +m[3]);
    m = /^(\d{1,2})[\/.\-\s](\d{1,2})[\/.\-\s](\d{2}|\d{4})$/.exec(s); if (m) return chk(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[2], +m[1]);
    m = /^(\d{2})(\d{2})(\d{4})$/.exec(s); if (m) return chk(+m[3], +m[2], +m[1]); return null; };
  window.vnNgay = iso2vn;
  function hook(el) {
    if (el._vn) return; el._vn = 1;
    let iso = vn2iso(P.get.call(el) || el.getAttribute('value') || '') || '';
    el.type = 'text'; el.classList.add('vn-date'); el.autocomplete = 'off'; if (!el.placeholder) el.placeholder = 'ngày/tháng/năm';
    el.setAttribute('inputmode', COARSE ? 'none' : 'numeric'); if (COARSE) el.readOnly = true;
    Object.defineProperty(el, 'value', { configurable: true, get: () => iso, set: v => { iso = vn2iso(v) || ''; P.set.call(el, iso2vn(iso)); } });
    P.set.call(el, iso2vn(iso));
    el.addEventListener('input', () => { const raw = P.get.call(el), t = vn2iso(raw); if (t) iso = t; else if (!raw.trim()) iso = ''; });
    el.addEventListener('change', () => { const raw = P.get.call(el), t = vn2iso(raw); if (t) iso = t; else if (!raw.trim()) iso = ''; P.set.call(el, iso2vn(iso)); }, true);
    el.addEventListener('click', () => vnCal(el));
    el.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Tab') vnCalHide(); });
  }
  const scan = r => { (r || document).querySelectorAll('input[type=date]').forEach(hook); };
  new MutationObserver(() => scan()).observe(document.documentElement, { childList: true, subtree: true });
  scan();
  const THU = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  let cur = null, ym = null;
  function vnCalHide() { const c = document.getElementById('vncal'); if (c) c.style.display = 'none'; const b = document.getElementById('vncalbg'); if (b) b.style.display = 'none'; cur = null; }
  window.vnCalHide = vnCalHide;
  function pick(iso) { const el = cur; vnCalHide(); if (!el) return; el.value = iso; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
  function draw() {
    const c = document.getElementById('vncal'), [y, m] = ym, first = new Date(y, m, 1), off = (first.getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate();
    const sel = cur && cur.value, hom = (t => `${t.getFullYear()}-${z(t.getMonth() + 1)}-${z(t.getDate())}`)(new Date());
    let h = `<div class="vc-top"><button type="button" data-n="-12">«</button><button type="button" data-n="-1">‹</button><b>Tháng ${m + 1}/${y}</b><button type="button" data-n="1">›</button><button type="button" data-n="12">»</button></div><div class="vc-g">${THU.map((t, i) => `<i class="${i === 6 ? 'cn' : ''}">${t}</i>`).join('')}`;
    for (let i = 0; i < off; i++) h += '<span></span>';
    for (let d = 1; d <= nd; d++) { const s = `${y}-${z(m + 1)}-${z(d)}`, cn = (off + d - 1) % 7 === 6; h += `<button type="button" data-d="${s}" class="${s === sel ? 'sel' : ''} ${s === hom ? 'hom' : ''} ${cn ? 'cn' : ''}">${d}</button>`; }
    h += `</div><div class="vc-bot"><button type="button" data-d="${hom}">📅 Hôm nay</button><button type="button" data-x="1">✖ Đóng</button></div>`;
    c.innerHTML = h;
  }
  function vnCal(el) {
    let c = document.getElementById('vncal');
    if (!c) { c = document.createElement('div'); c.id = 'vncal'; document.body.appendChild(c);
      let bg = document.getElementById('vncalbg'); if (!bg) { bg = document.createElement('div'); bg.id = 'vncalbg'; document.body.appendChild(bg); } bg.addEventListener('click', vnCalHide);
      c.addEventListener('mousedown', e => e.preventDefault());
      c.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) { const n = +b.dataset.n; ym = [ym[0], ym[1] + n]; const t = new Date(ym[0], ym[1], 1); ym = [t.getFullYear(), t.getMonth()]; draw(); } else if (b.dataset.d) pick(b.dataset.d); else if (b.dataset.x) vnCalHide(); });
      document.addEventListener('mousedown', e => { if (cur && e.target !== cur && !c.contains(e.target)) vnCalHide(); }, true);
      window.addEventListener('hashchange', vnCalHide);
    }
    if (cur === el && c.style.display !== 'none') return;
    cur = el; const v = el.value, t = v ? new Date(v + 'T00:00') : new Date(); ym = [t.getFullYear(), t.getMonth()]; draw();
    c.style.display = 'block';
    if (COARSE) { c.classList.add('mid'); document.getElementById('vncalbg').style.display = 'block'; return; }
    const r = el.getBoundingClientRect(), W = 272, H = c.offsetHeight || 300;
    let top = r.bottom + 4; if (top + H > innerHeight - 4 && r.top - H - 4 > 0) top = r.top - H - 4;
    c.style.top = Math.max(4, top) + 'px'; c.style.left = Math.max(4, Math.min(r.left, innerWidth - W - 4)) + 'px';
  }
  const st = document.createElement('style');
  st.textContent = `#vncal{position:fixed;z-index:80;width:272px;background:#fff;border:2px solid #d9c2f0;border-radius:14px;box-shadow:0 8px 28px rgba(80,30,120,.25);padding:8px;font:700 14px Nunito,sans-serif;color:#1a1a1a;display:none}
#vncal.mid{left:50%!important;top:50%!important;transform:translate(-50%,-50%);width:300px}
#vncalbg{position:fixed;inset:0;z-index:79;background:rgba(0,0,0,.25);display:none}
#vncal .vc-top{display:flex;align-items:center;gap:4px;margin-bottom:6px}#vncal .vc-top b{flex:1;text-align:center;font-size:15px;color:#6a3fb5}
#vncal .vc-top button{width:30px;height:30px;border:1px solid #e3d0f7;border-radius:8px;background:#faf5ff;color:#6a3fb5;font-weight:900;font-size:16px;cursor:pointer}
#vncal .vc-g{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center}
#vncal .vc-g i{font-style:normal;font-size:11px;color:#888;padding:2px 0}#vncal .cn{color:#e53935}
#vncal .vc-g button{height:34px;border:0;border-radius:8px;background:none;font:700 14px Nunito,sans-serif;cursor:pointer;color:#1a1a1a}
#vncal .vc-g button.cn{color:#e53935}#vncal .vc-g button:hover{background:#f3e8ff}
#vncal .vc-g button.hom{outline:2px solid #e91e8c;outline-offset:-2px}#vncal .vc-g button.sel{background:#7b4fd6;color:#fff}
#vncal .vc-bot{display:flex;gap:6px;margin-top:6px}#vncal .vc-bot button{flex:1;height:32px;border:1px solid #e3d0f7;border-radius:8px;background:#faf5ff;color:#6a3fb5;font-weight:800;cursor:pointer}
input.vn-date{cursor:pointer;font-variant-numeric:tabular-nums}`;
  document.head.appendChild(st);
})();

// ===== Giờ kiểu 24 giờ (19:00) cho mọi ô giờ – cả 2 app, máy tính & điện thoại =====
(() => {
  const P = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  const z = n => String(n).padStart(2, '0');
  const norm = s => { s = String(s || '').trim().toLowerCase().replace(/\s+/g, ''); if (!s) return '';
    let m = /^(\d{1,2})(?:[:h.g]|giờ)?(\d{1,2})?(?:p|phút)?$/.exec(s); if (!m && /^\d{3,4}$/.test(s)) m = [s, s.slice(0, -2), s.slice(-2)];
    if (!m) return null; const h = +m[1], mi = m[2] == null ? 0 : +m[2]; return h < 24 && mi < 60 ? `${z(h)}:${z(mi)}` : null; };
  let cur = null;
  function hide() { const c = document.getElementById('vntime'); if (c) c.style.display = 'none'; const b = document.getElementById('vncalbg'); if (b && COARSE) b.style.display = 'none'; cur = null; }
  function set(el, v) { P.set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
  function draw() { const c = document.getElementById('vntime'), [h, m] = (P.get.call(cur) || ':').split(':');
    let s = `<div class="vt-t">🕘 Chọn giờ <b>${P.get.call(cur) || '--:--'}</b></div><div class="vt-l">Giờ</div><div class="vt-g">`;
    for (let i = 0; i < 24; i++) s += `<button type="button" data-h="${z(i)}" class="${z(i) === h ? 'sel' : ''}">${i}</button>`;
    s += `</div><div class="vt-l">Phút</div><div class="vt-g">`;
    for (let i = 0; i < 60; i += 5) s += `<button type="button" data-m="${z(i)}" class="${z(i) === m ? 'sel' : ''}">${z(i)}</button>`;
    c.innerHTML = s + `</div><div class="vc-bot"><button type="button" data-x="1">✔ Xong</button></div>`; }
  function open(el) {
    let c = document.getElementById('vntime');
    if (!c) { c = document.createElement('div'); c.id = 'vntime'; document.body.appendChild(c);
      c.addEventListener('mousedown', e => e.preventDefault());
      c.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !cur) return; const [h, m] = (P.get.call(cur) || '').split(':');
        if (b.dataset.h) { set(cur, `${b.dataset.h}:${m || '00'}`); draw(); }
        else if (b.dataset.m) { set(cur, `${h || '00'}:${b.dataset.m}`); hide(); } else hide(); });
      document.addEventListener('mousedown', e => { if (cur && e.target !== cur && !c.contains(e.target)) hide(); }, true);
      window.addEventListener('hashchange', hide);
    }
    if (window.vnCalHide) vnCalHide();
    if (cur === el && c.style.display !== 'none') return;
    cur = el; draw(); c.style.display = 'block';
    if (COARSE) { c.classList.add('mid'); let bg = document.getElementById('vncalbg'); if (!bg) { bg = document.createElement('div'); bg.id = 'vncalbg'; document.body.appendChild(bg); } { bg.style.display = 'block'; bg.onclick = () => { hide(); if (window.vnCalHide) vnCalHide(); }; } return; }
    const r = el.getBoundingClientRect(), W = 272, H = c.offsetHeight || 300;
    let top = r.bottom + 4; if (top + H > innerHeight - 4 && r.top - H - 4 > 0) top = r.top - H - 4;
    c.style.top = Math.max(4, top) + 'px'; c.style.left = Math.max(4, Math.min(r.left, innerWidth - W - 4)) + 'px';
  }
  function hook(el) { if (el._vt) return; el._vt = 1;
    const v0 = norm(P.get.call(el) || el.getAttribute('value') || '') || '';
    el.type = 'text'; el.classList.add('vn-date'); el.autocomplete = 'off'; if (!el.placeholder) el.placeholder = 'VD: 19:00';
    el.setAttribute('inputmode', COARSE ? 'none' : 'numeric'); if (COARSE) el.readOnly = true; P.set.call(el, v0);
    let last = v0;
    el.addEventListener('focus', () => { last = P.get.call(el); });
    el.addEventListener('change', () => { const t = norm(P.get.call(el)); P.set.call(el, t == null ? last : t); last = P.get.call(el); }, true);
    el.addEventListener('click', () => open(el));
    el.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Tab' || e.key === 'Enter') hide(); });
  }
  const scan = () => document.querySelectorAll('input[type=time]').forEach(hook);
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true }); scan();
  const st = document.createElement('style');
  st.textContent = `#vntime{position:fixed;z-index:80;width:272px;background:#fff;border:2px solid #d9c2f0;border-radius:14px;box-shadow:0 8px 28px rgba(80,30,120,.25);padding:8px;font:700 14px Nunito,sans-serif;color:#1a1a1a;display:none}
#vntime.mid{left:50%!important;top:50%!important;transform:translate(-50%,-50%);width:300px}
#vntime .vt-t{text-align:center;color:#6a3fb5;font-size:15px;margin-bottom:4px}#vntime .vt-t b{color:#e91e8c}
#vntime .vt-l{font-size:12px;color:#888;margin:4px 2px}
#vntime .vt-g{display:grid;grid-template-columns:repeat(6,1fr);gap:3px}
#vntime .vt-g button{height:32px;border:1px solid #efe3fb;border-radius:8px;background:#faf5ff;font:700 14px Nunito,sans-serif;cursor:pointer;color:#1a1a1a}
#vntime .vt-g button:hover{background:#f3e8ff}#vntime .vt-g button.sel{background:#7b4fd6;color:#fff}
#vntime .vc-bot{display:flex;margin-top:6px}#vntime .vc-bot button{flex:1;height:32px;border:1px solid #e3d0f7;border-radius:8px;background:#e91e8c;color:#fff;font-weight:800;cursor:pointer}`;
  document.head.appendChild(st);
})();

// ===== QUÊN MẬT KHẨU (tài khoản bằng SĐT): quản lý xác minh → xóa đăng nhập cũ trên Firebase → người dùng tạo lại TK cùng SĐT → dữ liệu cũ tự chuyển về =====
window.quenMK = () => modal(`${cardH('🔑', 'Quên mật khẩu')}
  <div class="f-note" style="margin:0 0 8px">Làm theo 3 bước – <b>dữ liệu cũ vẫn giữ nguyên</b>, không mất dây hụi nào:</div>
  <ol style="margin:0 0 12px 20px;padding:0;font-weight:700;line-height:1.55;font-size:15px">
    <li>Nhắn Zalo hoặc gọi quản lý <b>${ADMIN_PHONE}</b>, báo <b>số điện thoại tài khoản</b> của bạn để xác minh.</li>
    <li>Chờ quản lý báo <b class="c-green">đã duyệt</b>.</li>
    <li>Quay lại màn hình này, bấm <b>Tạo tài khoản</b> với <b>đúng số điện thoại cũ</b> và <b>mật khẩu mới</b> → dữ liệu cũ tự chuyển về.</li></ol>
  <a href="https://zalo.me/${ADMIN_PHONE}" target="_blank" style="display:block;text-align:center;background:#0068ff;color:#fff;border-radius:14px;padding:11px;font-weight:900;text-decoration:none;font-size:16px">💬 Nhắn Zalo quản lý ${ADMIN_PHONE}</a>
  <a href="tel:${ADMIN_PHONE}" style="display:block;text-align:center;margin-top:8px;background:#fff;color:#0068ff;border:2px solid #0068ff;border-radius:14px;padding:9px;font-weight:900;text-decoration:none">📞 Gọi ${ADMIN_PHONE}</a>
  ${window.HV ? '' : `<div style="margin-top:14px;padding-top:10px;border-top:2px dashed #e3d0f7"><b>📧 Tài khoản tạo bằng email?</b><div class="f-note" style="margin:2px 0 6px">Nhập email → bấm Gửi → mở hộp thư (xem cả mục <b>Thư rác / Spam</b>) → bấm link trong thư để đặt mật khẩu mới.</div>
    <input class="inp" id="qmEmail" type="email" inputmode="email" autocomplete="email" placeholder="VD: ten@gmail.com" style="width:100%;box-sizing:border-box">
    <button class="btn btn-purple" style="width:100%;margin-top:6px" onclick="quenMail()">📧 Gửi link đặt lại mật khẩu</button></div>`}
  <div class="bottom-bar"><button class="btn btn-pink" onclick="closeModal()">Đã hiểu</button></div>`);
window.quenMail = async () => { const em = ($('#qmEmail').value || '').trim().toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return toast('⚠️ Email chưa đúng');
  if (/@(chu|hv)\.sohui\.vn$/.test(em)) return toast('⚠️ Tài khoản bằng SĐT – liên hệ quản lý như hướng dẫn trên');
  try { await FB.sendPasswordResetEmail(fbAuth, em); closeModal(); modal(`${cardH('📧', 'Đã gửi thư')}<div class="f-note" style="font-size:15px">Đã gửi link đặt lại mật khẩu tới <b>${esc(em)}</b>.<br>Mở hộp thư (xem cả <b>Thư rác / Spam</b>) → bấm link → nhập mật khẩu mới → quay lại app đăng nhập bằng email + mật khẩu mới.</div><div class="bottom-bar"><button class="btn btn-pink" onclick="closeModal()">Đã hiểu</button></div>`); }
  catch (e) { toast('⚠️ ' + fbErr(e)); } };
// Khi đăng nhập: nếu quản lý đã duyệt đặt lại mật khẩu cho email này → chép dữ liệu tài khoản cũ sang tài khoản mới
async function resetNhan(db, u, app) { if (!CLOUD || !u || !u.email) return null;
  try { const rr = FB.doc(db, 'reset', u.email), r = await FB.getDoc(rr); if (!r.exists()) return null; const x = r.data(); if (!x.old || x.old === u.uid || x.moi === u.uid) return null;
    const col = app === 'chu' ? 'owners' : 'hvself', o = await FB.getDoc(FB.doc(db, col, x.old)), me = await FB.getDoc(FB.doc(db, col, u.uid));
    if (o.exists() && !(me.exists() && coData(me.data()))) await FB.setDoc(FB.doc(db, col, u.uid), Object.assign({}, o.data(), { dev: 'reset', t: Date.now() }));
    try { const lo = await FB.getDoc(FB.doc(db, 'lic', x.old)), lm = FB.doc(db, 'lic', u.uid); if (lo.exists() && !lo.data().cu && !(await FB.getDoc(lm)).exists()) { await FB.setDoc(lm, lo.data()); await FB.setDoc(FB.doc(db, 'lic', x.old), { cu: true }, { merge: true }); } } catch (e) { console.warn('reset lic', e); }
    if (app === 'chu' && o.exists()) try { const S0 = JSON.parse(await docData(o.data())); for (const m of S0.members || []) { const ph = normPhone(m.phone); if (ph) try { await FB.deleteDoc(FB.doc(db, 'hv', ph, 'chu', x.old)); } catch (_) {} } } catch (e) { console.warn('reset hv', e); }
    await FB.setDoc(rr, { moi: u.uid }, { merge: true });
    setTimeout(() => toast('✅ Đã chuyển dữ liệu cũ về tài khoản mới'), 800); return x.old;
  } catch (e) { console.warn('reset', e); return null; } }
window.admReset = uid => { const x = (ADM.list || []).find(y => y.uid === uid); if (!x || !x.email) return toast('⚠️ Tài khoản này không đặt lại mật khẩu được');
  askConfirm(`Đặt lại mật khẩu cho ${x.acc || x.email}? Chỉ làm khi đã xác minh đúng chủ tài khoản.`, async () => {
    try { await FB.setDoc(FB.doc(fbDb, 'reset', x.email), { old: uid, app: x.app || '', acc: x.acc || '', at: new Date() }); } catch (e) { return toast('⚠️ Không lưu được: ' + (e.code || e) + ' – kiểm tra luật Firebase'); }
    const pj = (window.FB_CONFIG && FB_CONFIG.projectId) || '';
    modal(`${cardH('🔑', 'Bước cuối – xóa đăng nhập cũ')}
      <ol style="margin:0 0 10px 20px;padding:0;font-weight:700;line-height:1.6;font-size:15px">
        <li>Bấm nút dưới để mở <b>Firebase → Authentication</b>.</li>
        <li>Ô tìm kiếm dán: <b style="user-select:all;color:#6a1fd1">${esc(x.email)}</b> <button class="btn btn-white btn-sm" onclick="navigator.clipboard&&navigator.clipboard.writeText('${esc(x.email)}');toast('📋 Đã chép')">📋 Chép</button></li>
        <li>Bấm <b>⋮</b> cuối dòng → <b>Delete account</b> (Xóa tài khoản) → xác nhận.</li>
        <li>Báo khách: vào app bấm <b>Tạo tài khoản</b> với SĐT <b>${esc(x.acc || '')}</b> + mật khẩu mới → dữ liệu cũ tự chuyển về.</li></ol>
      <div class="f-note">Dữ liệu dây hụi và gói PRO / ngày dùng thử của khách được giữ nguyên.</div>
      <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button><a class="btn btn-pink" href="https://console.firebase.google.com/project/${pj}/authentication/users" target="_blank">🔥 Mở Firebase</a></div>`); }); };

// ===== VIDEO HƯỚNG DẪN (xem trong app + tải về điện thoại) =====
const HD_VIDEO = { chu: ['videos/hd-chu-hui.mp4', 'videos/hd-chu-hui.jpg', 'Hướng dẫn App Chủ Hụi', 'huong-dan-app-chu-hui.mp4'], hv: ['videos/hd-hui-vien.mp4', 'videos/hd-hui-vien.jpg', 'Hướng dẫn tạo dây hụi – App Hụi Viên', 'huong-dan-app-hui-vien.mp4'] };
const HD_LOAI = [['dau', '01-cach-tao-hui-dau', 'Hụi đấu'], ['gop', '02-cach-tao-hui-gop', 'Hụi góp'], ['codinh', '03-cach-tao-hui-xep-ky', 'Hụi xếp kỳ'], ['botham', '04-cach-tao-hui-tham-co-dinh', 'Hụi thăm cố định'], ['hotky1', '05-cach-tao-hui-hot-ky-1', 'Hụi hốt kỳ 1'], ['tuychinh', '06-cach-tao-hui-tuy-chinh', 'Hụi tùy chỉnh']];
window.hdChon = (src, poster, ten, fn, el) => { const v = $('#hdV'); v.pause(); v.src = src; v.poster = poster; $('#hdT').textContent = ten; const a = $('#hdA'); a.href = src; a.download = fn;
  $$('.hd-ls button').forEach(b => b.classList.toggle('on', b === el)); v.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); v.play().catch(() => {}); };
window.xemHD = app => { const key = app || (window.HV ? 'hv' : 'chu'), [src, poster, ten, fn] = HD_VIDEO[key];
  const ls = key === 'chu' ? [[src, poster, ten, fn, '👑']].concat(HD_LOAI.map(([k, f, t]) => [`videos/${f}.mp4`, `videos/${f}.jpg`, 'Cách tạo ' + t, f + '.mp4', LOAI_INFO[k][0]]), [['videos/07-doi-ngan-hang.mp4', 'videos/07-doi-ngan-hang.jpg', 'Đổi ngân hàng nhận tiền', '07-doi-ngan-hang.mp4', '🏦'], ['videos/08-vong-quay-hui.mp4', 'videos/08-vong-quay-hui.jpg', 'Vòng quay hụi – cách dùng & giải thích', '08-vong-quay-hui.mp4', '🎡'], ['videos/09-gop-hot-giao-hui.mp4', 'videos/09-gop-hot-giao-hui.jpg', 'Góp & hốt – ai đóng, ai chưa đóng, giao hụi', '09-gop-hot-giao-hui.mp4', '🤝'], ['videos/10-hui-vien-dong-tien.mp4', 'videos/10-hui-vien-dong-tien.jpg', 'Hụi viên – xác nhận đóng tiền, giao / thu bù cho người hốt', '10-hui-vien-dong-tien.mp4', '👭'], ['videos/11-pass-sang-tat-toan.mp4', 'videos/11-pass-sang-tat-toan.jpg', 'Pass hụi, sang hụi cho hụi viên khác, tất toán hụi viên', '11-pass-sang-tat-toan.mp4', '⚖️'], ['videos/12-tien-dan.mp4', 'videos/12-tien-dan.jpg', 'Tiền dằn – dằn kỳ cuối / số tiền cho người hốt', '12-tien-dan.mp4', '🔒'], ['videos/13-gui-bill-dong-tien.mp4', 'videos/13-gui-bill-dong-tien.jpg', 'Chốt xong gửi bill, ghi đã đóng, giao hụi – chọn hết / từng người', '13-gui-bill-dong-tien.mp4', '💬'], ['videos/14-mat-mang.mp4', 'videos/14-mat-mang.jpg', 'Không có mạng vẫn dùng được – nhập trong máy, có mạng tự lưu lên', '14-mat-mang.mp4', '📴'], ['videos/15-tong-ket-ngay.mp4', 'videos/15-tong-ket-ngay.jpg', 'Tổng kết ngày – chốt hụi, tổng kết, in tất cả, gửi bill hàng loạt', '15-tong-ket-ngay.mp4', '📊']]) : [[src, poster, ten, fn, '👭'], ['videos/14-mat-mang.mp4', 'videos/14-mat-mang.jpg', 'Không có mạng vẫn xem được bill, dây hụi', '14-mat-mang.mp4', '📴']];
  modal(`${cardH('🎬', 'Video hướng dẫn')}<div id="hdT" style="font-weight:900;font-size:16px;margin:0 0 6px;text-align:center">${ten}</div>
    <video id="hdV" src="${src}" poster="${poster}" controls playsinline preload="metadata" style="width:100%;max-height:62vh;border-radius:14px;background:#000"></video>
    <a id="hdA" class="btn btn-pink" href="${src}" download="${fn}" style="display:block;text-align:center;margin-top:8px;text-decoration:none">⬇️ Tải video về điện thoại</a>
    ${ls.length ? `<div style="font-weight:900;margin:12px 0 6px">📚 Chọn video</div><div class="hd-ls">${ls.map((x, i) => `<button type="button" class="${i ? '' : 'on'}" onclick="hdChon('${x[0]}','${x[1]}','${x[2]}','${x[3]}',this)"><i>${x[4]}</i><span>${x[2]}</span><b>▶</b></button>`).join('')}</div>` : ''}
    <div class="f-note" style="margin-top:6px">📱 iPhone: bấm Tải → mở app <b>Tệp (Files)</b> → mục Tải về → bấm video → nút Chia sẻ ⬆️ → <b>Lưu video</b> để vào Ảnh.<br>🤖 Android: bấm Tải → video nằm trong mục <b>Tải xuống</b>.</div>
    <div class="bottom-bar"><a class="btn btn-white" href="https://zalo.me/${ADMIN_PHONE}" target="_blank" style="text-decoration:none">💬 Hỏi hỗ trợ</a><button class="btn btn-pink" onclick="closeModal()">Đóng</button></div>`); };

/* ---- Dây hụi × Hụi viên: mỗi hụi viên chơi những dây nào, chân sống/chết, kỳ hốt, tiền hốt, lời/lỗ ---- */
function ctChanO(d, c) { const done = doneKy(S, d), hk1 = d.loai === 'hotky1', wr = wonKy(S, c); let wp = 0;
  if (!wr && !hk1 && !c.pass && hotMode(d) === 'xepky') { const xk = d.xepKy || [], k = xk.some(Boolean) ? xk.indexOf(c.stt) + 1 : c.stt; if (k > done && k <= d.soKy && !S.kys.some(y => y.dayId === d.id && y.k === k)) wp = k; }
  const w = hk1 ? 1 : wr || wp, chet = hk1 || !!wr, u = k => !w || hk1 || k < w ? dueOf(S, d, c, k) : k === w ? 0 : d.gop;
  let tong = 0, daDong = 0, con = 0, thamNay = 0; for (let k = 1; k <= d.soKy; k++) { const x = u(k); tong += x; if (k <= done) daDong += x; else con += x; if (!hk1 && k <= done && (!w || k < w)) thamNay += d.gop - x; if (!hk1 && wr && k > wr && k <= done) { const y = kyOf(S, d.id, k); thamNay -= y ? y.tham : thamMD(d, k); } }
  const fut = k => Math.max(0, k - 1 - done) * thamMD(d, k); // các kỳ chưa khui trước kỳ k: mỗi kỳ thêm 1 chân chết đóng đủ
  const nhan = hk1 ? hk1Tong(d) - hk1Thao(d) - (d.tienDan || 0) : wr ? (x => x.net + x.danKy)(receiveOf(S, d, wr, c.id)) : wp ? receiveOf(S, d, wp, c.id).net + fut(wp) : 0, dk = !w && !hk1 && !c.pass;
  let tongDK = 0; if (dk) for (let k = 1; k < d.soKy; k++) tongDK += dueOf(S, d, c, k);
  const nhanDK = dk ? receiveOf(S, d, d.soKy, c.id).net + fut(d.soKy) : nhan, dan = hk1 ? (d.tienDan || 0) : wr ? receiveOf(S, d, wr, c.id).dan - receiveOf(S, d, wr, c.id).danKy : wp ? receiveOf(S, d, wp, c.id).dan : 0, danDK = dk ? receiveOf(S, d, d.soKy, c.id).dan : dan, nhanL = nhan + dan, laiMan = c.pass ? 0 : dk ? nhanDK + danDK - tongDK : nhanL - tong; /* tiền dằn được trả lại 3 kỳ cuối → không tính là lỗ */
  const cs = chanStats(S, d, c); // Dương/Âm dùng chung 1 cách tính với bill, trang Hụi viên, vòng quay
  return { d, c, w, wp, hk1, chet, done, tong, daDong, con, nhan, nhanDK, dk, pass: !!c.pass, paid: paidOf(S, c.id), duong: cs.duong, am: cs.am, laiNay: c.pass ? 0 : hk1 || wr ? nhanL - tong : thamNay, /* còn sống: cộng thăm từng ngày · đã chết: chốt lời/lỗ luôn tới mãn */ laiMan, hoan: !chet && !c.pass ? passCalc(c).hoan : 0 }; }
function dhvRows(mid) { return S.days.filter(d => d.trangThai !== 'ketthuc').flatMap(d => daysChans(S, d.id).filter(c => c.memberId === mid).sort((a, b) => a.stt - b.stt).map(c => ctChanO(d, c))); }
function dhvSum(R) { const t = { duong: 0, am: 0, nay: 0, man: 0, paid: 0, s: 0, c: 0, hoan: 0 }; R.forEach(r => { t.duong += r.duong; t.am += r.am; t.nay += r.laiNay; t.man += r.laiMan; t.paid += r.paid; t.hoan += r.hoan; r.chet ? t.c++ : r.pass || t.s++; }); t.cb = t.duong - t.am; return t; }
let dhvLoc = 'all';
R.dayhv = (mid) => { const mo = n => n ? n.toLocaleString('en-US') : '0', sg = n => (n < 0 ? '−' : n > 0 ? '+' : '') + mo(Math.abs(n)), b = (t, f, on) => `<button class="${on ? 'on' : ''}" onclick="${f}">${t}</button>`;
  const mems = S.members.filter(x => !x.trong); // đủ hết hụi viên, kể cả chưa có chân
  const m = member(mid);
  if (!m) { const rows = mems.map((x, i) => { const R0 = dhvRows(x.id), T = dhvSum(R0), nd = new Set(R0.map(r => r.d.id)).size; let de = 0; S.days.forEach(d => { const r = memberInDay(S, d, x.id); if (r.chans.length) de += r.debt; });
      return `<tr class="dhv-r" data-q="${esc((x.name + ' ' + (x.phone || '')).toLowerCase())}" style="cursor:pointer" onclick="go('#/dayhv/${x.id}')"><td>${i + 1}</td><td class="l"><b>${esc(x.name)}</b><br><small>${esc(x.phone || '')}</small></td><td>${nd}</td><td>${R0.length}</td><td class="c-green"><b>${T.s}</b></td><td style="color:#8e2fd0"><b>${T.c}</b></td><td class="${de > 0 ? 'c-red' : ''}">${mo(de)}</td><td class="${T.cb < 0 ? 'c-red' : 'c-green'}">${sg(T.cb)}</td><td class="${T.nay < 0 ? 'c-red' : 'c-green'}">${sg(T.nay)}</td><td>›</td></tr>`; }).join('');
    return `${header('App Chủ Hụi', '🧑‍🤝‍🧑 Dây Hụi × Hụi Viên', 'Bấm vào hụi viên để xem từng dây: kỳ, sống/chết, tiền hốt, lời/lỗ')}
    <div class="wrap"><div class="card tbl-wrap">${cardH('👥', `Danh sách hụi viên (${mems.length})`)}
      <div class="row" style="gap:6px;flex-wrap:wrap;margin:4px 0"><button class="btn btn-green btn-sm" onclick="newMember()">＋ Thêm hụi viên</button><button class="btn btn-white btn-sm" onclick="chonDong()">☑️ Chọn đóng</button><button class="btn btn-white btn-sm" onclick="dsDan()">🔒 Dằn</button><button class="btn btn-white btn-sm" onclick="gopHV()">🔗 Gộp trùng</button></div>
      <input class="inp" placeholder="🔍 Tìm tên / SĐT hụi viên" style="margin:6px 0 8px" oninput="const q=this.value.toLowerCase();document.querySelectorAll('.dhv-r').forEach(r=>r.style.display=r.dataset.q.includes(q)?'':'none')">
      <table class="t"><tr><th>STT</th><th>Hụi viên</th><th>Số dây</th><th>Chân</th><th>Sống</th><th>Chết</th><th>Công nợ</th><th>Âm/Dương</th><th>Lời đến nay</th><th></th></tr>${rows || '<tr><td colspan="10" class="empty">Chưa có hụi viên</td></tr>'}</table></div></div>`; }
  const all = dhvRows(mid), R0 = all.filter(r => dhvLoc === 'song' ? !r.chet && !r.pass : dhvLoc === 'chet' ? r.chet : true), T = dhvSum(R0), nd = ymd(new Date());
  const tr = (r, i) => `<tr class="${r.chet ? 'dc' : ''}"><td>${i + 1}</td><td class="l" style="border-left:4px solid ${mauDay(r.d)}"><b style="color:${mauDay(r.d)}">${esc(r.d.ma ? r.d.ma + ' - ' + r.d.ten : r.d.ten)}</b><div class="dhv-sub">${esc((LOAI_INFO[r.d.loai] || [])[1] || r.d.loai)} · ${mo(r.d.gop)} · ${esc(chuKyName(r.d))} · mở ${fdate(r.d.batDau)}</div></td><td>${r.done}/${r.d.soKy}</td><td>${r.c.stt}</td><td class="sc">${r.chet ? '' : `<span class="sc-b s">S</span>${r.pass ? '<div class="dhv-sub">pass</div>' : ''}`}</td><td class="sc">${r.chet ? `<span class="sc-b c">C</span><div class="dhv-sub">hốt kỳ ${r.w}</div>` : ''}</td><td class="r gr">${r.chet ? (r.w && choGiao(r.d, r.w) ? `<small style="color:#e67e22">⏳ Giao ${fdate(ngayGiao(r.d, r.w)).slice(0, 5)}</small>` : mo(r.nhan)) : ''}</td><td class="r">${(x => x.k ? mo(x.dong) : '')(dhvKy(r))}</td><td class="r rd">${(x => x.tham ? mo(x.tham) : '')(dhvKy(r))}</td><td class="r ${r.laiNay < 0 ? 'rd' : 'gr'}">${sg(r.laiNay)}</td><td class="r ${r.laiMan < 0 ? 'rd' : 'gr'}">${sg(r.laiMan)}${r.dk || r.wp ? '<div class="dhv-sub" style="color:#e67e22">(dự kiến)</div>' : ''}</td></tr>`;
  const dhvKy = r => { const k = r.done; if (!k || r.pass || r.hk1) return { k: 0 }; const dong = r.w === k && r.chet ? 0 : dueOf(S, r.d, r.c, k); return { k, dong, tham: !r.chet || r.w > k ? Math.max(0, r.d.gop - dong) : 0 }; };
  const inner = `<div class="tt-box"><div>Hụi viên: <b>${esc(m.name)}</b></div><div>SĐT: <b>${esc(m.phone || '')}</b></div><div>Số dây: <b>${new Set(R0.map(r => r.d.id)).size}</b> · Số chân: <b>${R0.length}</b></div><div>Sống: <b class="gr">${T.s}</b> · Chết: <b class="rd">${T.c}</b></div></div>
    <div class="tk-kpi"><div><span>Hụi sống (Dương)</span><b class="gr">${mo(T.duong)}</b></div><div><span>Hụi chết (Âm)</span><b class="rd">${T.am ? '−' : ''}${mo(T.am)}</b></div><div><span>Cân bằng Âm/Dương</span><b class="${T.cb < 0 ? 'rd' : 'gr'}">${sg(T.cb)}</b></div><div><span>Lời đến hiện tại</span><b class="${T.nay < 0 ? 'rd' : 'gr'}">${sg(T.nay)}</b></div><div><span>Lời tới mãn dây</span><b class="${T.man < 0 ? 'rd' : 'gr'}">${sg(T.man)}</b></div></div>
    <table class="tt-tb tt-g dhv-tb"><tr><th>#</th><th>Dây hụi</th><th>Kỳ</th><th>Chân</th><th>Sống</th><th>Chết</th><th>Tiền hốt</th><th>Tiền đóng</th><th>Thăm</th><th>Lời đến nay</th><th>Lời tới mãn</th></tr>${R0.map(tr).join('') || '<tr><td colspan="11" style="padding:12px">Không có chân nào</td></tr>'}
    <tr class="tt-tong"><td></td><td colspan="5">TỔNG CỘNG</td><td class="r gr">${mo(R0.reduce((a, r) => a + (r.chet && !(r.w && choGiao(r.d, r.w)) ? r.nhan : 0), 0))}</td><td class="r">${mo(R0.reduce((a, r) => a + (dhvKy(r).dong || 0), 0))}</td><td class="r rd">${mo(R0.reduce((a, r) => a + (dhvKy(r).tham || 0), 0))}</td><td class="r ${T.nay < 0 ? 'rd' : 'gr'}">${sg(T.nay)}</td><td class="r ${T.man < 0 ? 'rd' : 'gr'}">${sg(T.man)}</td></tr></table>
    ${dhvLoc === 'song' && T.hoan ? `<div class="tto-kq hoan">Nếu pass hết chân sống – hoàn lại (đã trừ thảo / phạt): <b>${money(T.hoan)}</b></div>` : ''}
    <div class="tt-ngay" style="text-align:center;position:relative">Tiền đóng, thăm: theo kỳ hiện tại của từng dây · Lời đến nay: chân sống = tiền thăm được bớt, chân chết = tiền hốt − tổng phải đóng · Lời tới mãn: ước tính nếu hốt kỳ cuối</div>`;
  return `${header('App Chủ Hụi', '🧑‍🤝‍🧑 Dây Hụi × Hụi Viên', esc(m.name))}
  <div class="wrap"><div class="card" style="padding:10px 8px">
    <div class="tto-f"><label>👤 Chọn hụi viên<select class="inp" onchange="go('#/dayhv/'+this.value)">${mems.map(x => `<option value="${x.id}" ${x.id === mid ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label></div>
      <div class="hv-4nut">${[['🧾', 'Bill', `go('#/bill/${mid}')`], ['✏️', 'Sửa', `suaHV('${mid}')`], ['🗑️', 'Xóa', `xoaHV('${mid}')`], ['📇', 'Hồ sơ', `go('#/hoso/${mid}')`]].map(([i, t, f]) => `<button onclick="${f}"><i>${i}</i>${t}</button>`).join('')}</div>
    <div class="seg seg4" style="margin:8px 0">${b('📋 Tất cả chân', "dhvLoc='all';render()", dhvLoc === 'all')}${b('💚 Chân sống (pass)', "dhvLoc='song';render()", dhvLoc === 'song')}${b('💜 Chân chết', "dhvLoc='chet';render()", dhvLoc === 'chet')}</div>
    <div class="bill-fit"><div class="tt-sheet tt-v2" id="billBox">${lichWrap(dhvLoc === 'song' ? 'DANH SÁCH HỤI SỐNG' : 'CHI TIẾT DÂY HỤI', nd, inner)}</div></div>
    <div class="seg seg4 mt">${b('💬 Gửi Zalo', `guiSheet('Dây hụi – ${esc(m.name).replace(/'/g, '')}','day-hui-${mid}')`)}${b('📄 PDF / In', 'inBill()')}${b('🧾 Phiếu đóng', `go('#/bill/${mid}')`)}${b('👥 Danh sách', "go('#/dayhv')")}</div>
  </div></div>`; };

/* ---- Dây cũ nhập lại: ghi ĐÃ THU ĐỦ tất cả hụi viên từ kỳ 1 tới kỳ chủ hụi chọn ---- */
window.thuToi = id => { const d = day(id); if (!d) return; const done = doneKy(S, d), cs = daysChans(S, id).filter(c => !c.pass);
  let kd = 0; for (let k = 1; k <= d.soKy; k++) if (d0(kyDate(d, k)) <= d0(new Date())) kd = k; const kNay = Math.max(done, kd);
  const con = K => { let t = 0, n = 0; for (let k = 1; k <= K; k++) cs.forEach(c => { const a = dueOf(S, d, c, k) - paidOf(S, c.id, k); if (a > 0) { t += a; n++; } }); return { t, n }; };
  const opt = Array.from({ length: d.soKy }, (_, i) => i + 1).map(k => `<option value="${k}" ${k === Math.max(1, kNay) ? 'selected' : ''}>Kỳ ${pad(k)} · ${fdate(kyDate(d, k))}${k === kNay ? ' (kỳ hiện tại)' : k > kNay ? ' – thu trước' : ''}</option>`).join('');
  const m = modal(`${cardH('✅', 'Đã thu đủ tới – ' + esc(d.ten))}<div class="f-note" style="margin:0 0 8px">Dây có từ trước nhập vào app: ghi <b>đã thu đủ</b> tiền của <b>tất cả hụi viên</b> từ kỳ 01 tới kỳ bạn chọn (chân hốt kỳ nào thì kỳ đó không thu). Ghi sai thì vào <b>📜 Lịch sử thu tiền</b> để xóa.</div>
    <label class="chk" style="display:flex;gap:6px;margin:6px 0"><input type="radio" name="ttK" value="nay" ${kNay ? 'checked' : 'disabled'}> 📅 Tới kỳ hiện tại – <b>kỳ ${pad(kNay)}</b> ${kNay ? `<small>(khui ${fdate(kyDate(d, kNay))})</small>` : '<small>(chưa tới kỳ 1)</small>'}</label>
    <label class="chk" style="display:flex;gap:6px;align-items:center;margin:6px 0"><input type="radio" name="ttK" value="ky" ${kNay ? '' : 'checked'}> 🔢 Tới kỳ <select class="inp" id="ttSel" style="width:auto;flex:1">${opt}</select></label>
    ${kd > done ? `<div class="f-note c-red" style="margin:4px 0">⚠️ Dây mới ghi khui tới kỳ ${pad(done)}. Kỳ ${pad(done + 1)}–${pad(kd)} chưa ghi người hốt / thăm nên tạm tính theo thăm tối thiểu – nên ghi khui các kỳ đó trước cho đúng tiền.</div>` : ''}
    <div class="pay-line" id="ttXem" style="margin-top:8px"></div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="ttOk">✔ Ghi đã thu</button></div>`);
  const K = () => m.querySelector('input[name=ttK]:checked').value === 'nay' ? kNay : +$('#ttSel', m).value;
  const xem = () => { const k = K(), r = con(k); $('#ttXem', m).innerHTML = r.n ? `<span>Kỳ 01 → ${pad(k)} · ${cs.length} chân: còn <b>${r.n}</b> lượt chưa thu</span><b class="c-red">${money(r.t)}</b>` : `<span class="c-green">✅ Kỳ 01 → ${pad(k)} đã thu đủ</span>`; $('#ttOk', m).disabled = !r.n; };
  m.querySelectorAll('input[name=ttK]').forEach(i => i.onchange = xem); $('#ttSel', m).onchange = () => { m.querySelector('input[value=ky]').checked = true; xem(); }; xem();
  $('#ttOk', m).onclick = () => { const k0 = K(), r = con(k0), now = new Date();
    askConfirm(`Ghi đã thu đủ kỳ 01 → ${pad(k0)} cho ${cs.length} chân – ${money(r.t)}?`, () => {
      for (let k = 1; k <= k0; k++) { const t = kyDate(d, k), at = (t > now ? now : new Date(t.getFullYear(), t.getMonth(), t.getDate(), 12)).toISOString();
        cs.forEach(c => { const a = dueOf(S, d, c, k) - paidOf(S, c.id, k); if (a > 0) S.pays.push({ id: uid('p'), dayId: id, chanId: c.id, k, amount: a, method: 'tm', note: k > kNay ? 'Đóng trước' : 'Nhập lại – thu đủ tới kỳ ' + k0, t: at }); }); }
      log('Thu đủ tới kỳ', `${d.ten}: kỳ 1 → ${k0} · ${money(r.t)}`); save(); closeModal(); render(); toast(`✔ Đã ghi thu đủ tới kỳ ${pad(k0)}`); }); };
};

window.colBoDong = (did, k, cid) => { const c = S.chans.find(x => x.id === cid), m = c && member(c.memberId);
  askConfirm(`Bỏ xác nhận đã đóng kỳ ${k} của ${m ? m.name : ''} (chân ${c.stt})? Chân này sẽ về chưa đóng.`, () => { S.pays = S.pays.filter(p => !(p.chanId === cid && p.k === k)); log('Bỏ xác nhận đóng', `${day(did).ten} · kỳ ${k} · ${m ? m.name : ''} (chân ${c.stt})`); save(); render(); toast('↩ Đã chuyển về chưa đóng'); }); };
window.colBoDongN = (did, k, ids) => { const cs = ids.split(','), c0 = S.chans.find(x => x.id === cs[0]), m = c0 && member(c0.memberId);
  askConfirm(`Bỏ xác nhận đã đóng kỳ ${k} của ${m ? m.name : ''} (${cs.length} chân)? Các chân này sẽ về chưa đóng.`, () => { S.pays = S.pays.filter(p => !(cs.includes(p.chanId) && p.k === k)); log('Bỏ xác nhận đóng', `${day(did).ten} · kỳ ${k} · ${m ? m.name : ''} (${cs.length} chân)`); save(); render(); toast('↩ Đã chuyển về chưa đóng'); }); };
window.colBoHet = (did, k) => { const cs = daysChans(S, did).map(c => c.id), n = S.pays.filter(p => p.k === k && cs.includes(p.chanId)).length;
  askConfirm(`Đặt lại tất cả chân về chưa đóng cho kỳ ${k} – ${day(did).ten}? Sau đó bấm chọn người đã đóng rồi bấm Cập nhật.`, () => { S.pays = S.pays.filter(p => !(p.k === k && cs.includes(p.chanId))); collectSel.set.clear(); log('Đặt lại chưa đóng', `${day(did).ten} · kỳ ${k} · ${n} lượt`); save(); render(); toast('↩ Đã đặt lại – chọn người đã đóng rồi bấm Cập nhật'); }); };
/* ---- Danh sách thu tiền kỳ (gọn): STT · Hụi viên · Số tiền · Trạng thái + Cập nhật + gửi hình Zalo ---- */
function colRows(d, k, rows) { const L = lanOf(d, k); return rows.map(r => { const m = member(r.c.memberId) || { name: '?' }, ok = !r.due || r.paid >= r.due, lt = lateOf(S, d, r.c, k);
  const t = r.c.pass ? ['pass', '🚫 Đã pass', ''] : !r.due ? ['hot', '👑 Hốt kỳ này', ''] : L > 1 ? (ok ? ['ok', `✔ Đã góp đủ ${L}/${L}`, ''] : (n => n ? ['mot', `🪙 Đã góp ${n}/${L} lần`, ''] : ['chua', `✖ Chưa góp 0/${L}`, ''])(lanDone(d, r.due, r.paid, k))) : ok ? ['ok', d.loai === 'gop' ? '✔ Đã góp' : '✔ Đã đóng', ''] : r.paid ? ['mot', `🪙 Thiếu ${money(r.due - r.paid)}`, ''] : ['chua', d.loai === 'gop' ? '✖ Chưa góp' : '✖ Chưa đóng', ''];
  return Object.assign({}, r, { m, ok, st: t[0], tx: t[1], tre: lt && lt.tre, L }); }); }
function colGop(R) { const out = [], by = {}; R.forEach(r => { if (r.st === 'hot' || r.c.pass || !r.due) return out.push(r); const key = r.c.memberId; if (by[key]) return by[key].rs.push(r); by[key] = { gop: 1, m: r.m, rs: [r] }; out.push(by[key]); });
  return out.map(x => { if (!x.gop) return x; if (x.rs.length === 1) return x.rs[0]; const due = x.rs.reduce((a, r) => a + r.due, 0), paid = x.rs.reduce((a, r) => a + Math.min(r.paid, r.due), 0), ok = x.rs.every(r => r.ok); return Object.assign(x, { due, paid, ok, st: ok ? 'ok' : paid ? 'mot' : 'chua' }); }); }
function colSum(R) { const due = R.filter(r => r.due && !r.c.pass); return { da: due.filter(r => r.ok).length, chua: due.filter(r => !r.ok).length, hot: R.filter(r => r.st === 'hot').length, thu: due.reduce((a, r) => a + Math.min(r.paid, r.due), 0), con: due.reduce((a, r) => a + Math.max(0, r.due - r.paid), 0) }; }
function colList(d, k, rows, chans) { const R = colRows(d, k, rows), T = colSum(R), L = lanOf(d, k), n = T.da + T.chua, pct = n ? Math.round(T.da * 100 / n) : 100, gop = d.loai === 'gop';
  const moi = (rows.find(r => r.due && r.due !== d.gop) || rows.find(r => r.due) || { due: d.gop }).due;
  const tr = r => `<tr class="cl-r ${r.st} ${collectSel.set.has(r.c.id) ? 'on' : ''}" ${!r.ok && !r.c.pass ? `onclick="collectToggle('${r.c.id}',${!collectSel.set.has(r.c.id)})"` : r.ok && r.due && r.paid ? `onclick="colBoDong('${d.id}',${k},'${r.c.id}')"` : r.st === 'hot' ? `onclick="xemBillKy('${d.id}',${k})"` : r.c.pass ? `onclick="sangChan('${r.c.id}')"` : ''}>
    <td><b class="cl-stt">${r.c.stt}</b></td><td class="l" onclick="event.stopPropagation();thuHV('${r.c.memberId}')" style="cursor:pointer"><span class="cl-av">👤</span><b style="text-decoration:underline dotted">${esc(r.m.name)}</b>${r.c.pass ? '' : (w => ` <small class="cl-cs ${w ? 'chet' : 'song'}">${w ? 'Chết · K' + w : 'Sống'}</small>`)(wonKy(S, r.c))}${r.tre ? ' <small class="c-red">⏰ trễ</small>' : ''}</td>
    <td class="r"><b class="cl-tien">${r.due ? money(r.due) : '0'}</b>${L > 1 && r.due ? `<small>${money(Math.floor(r.due / L))}/lần</small>` : ''}</td><td><span class="cl-st ${r.st}">${collectSel.set.has(r.c.id) && !r.ok ? '☑ ' : ''}${r.tx}</span></td></tr>`;
  /* 1 hụi viên chơi nhiều chân: gộp thành 1 dòng (chân hốt kỳ này / pass vẫn tách riêng) */
  const trG = g => { const rs = g.rs, ids = rs.filter(r => !r.ok).map(r => r.c.id), on = ids.length && ids.every(id => collectSel.set.has(id)), chet = rs.filter(r => wonKy(S, r.c)).length, dd = rs.filter(r => r.ok).length, same = rs.every(r => r.due === rs[0].due);
    return `<tr class="cl-r ${g.st} ${on ? 'on' : ''}" onclick="${!g.ok ? `collectToggleN('${ids.join(',')}',${!on})` : `colBoDongN('${d.id}',${k},'${rs.map(r => r.c.id).join(',')}')`}">
    <td><b class="cl-stt">${rs.length}<small style="display:block;font-size:9px;line-height:1">chân</small></b></td><td class="l" onclick="event.stopPropagation();thuHV('${rs[0].c.memberId}')" style="cursor:pointer"><span class="cl-av">👤</span><b style="text-decoration:underline dotted">${esc(g.m.name)}</b> <small class="cl-cs ${chet ? 'chet' : 'song'}">${[chet ? chet + ' chết' : '', rs.length - chet ? (rs.length - chet) + ' sống' : ''].filter(Boolean).join(' · ')}</small><small style="display:block;color:#8a6d7a;font-size:11px">Chân ${rs.map(r => r.c.stt).join(', ')}</small>${rs.some(r => r.tre) ? ' <small class="c-red">⏰ trễ</small>' : ''}</td>
    <td class="r"><b class="cl-tien">${money(g.due)}</b>${same ? `<small>${rs.length} × ${money(rs[0].due)}</small>` : ''}</td><td><span class="cl-st ${g.st}">${on ? '☑ ' : ''}${g.ok ? (gop ? '✔ Đã góp' : '✔ Đã đóng') : dd ? `🪙 Đóng ${dd}/${rs.length} chân` : g.paid ? `🪙 Thiếu ${money(g.due - g.paid)}` : (gop ? '✖ Chưa góp' : '✖ Chưa đóng')}</span></td></tr>`; };
  const hb = (S.bills || []).find(x => x.dayId === d.id && x.k === k && !x.huy);
  return `<div class="card cl-card">
    <div class="cl-top"><span class="cl-ic">💰</span><div class="cl-ten"><b style="background:${mauDay(d)}">${esc(d.ten)}</b><small>${esc(loaiName(d))}</small></div><div class="cl-ky">🪙 ${gop ? 'Góp kỳ' : 'Kỳ'}: <b>${k}/${d.soKy}</b><br>🪙 Thu mỗi chân: <b class="c-red">${money(moi)}</b>${L > 1 ? `<br><small>${L} lần · ~${money(Math.floor(moi / L))}/lần</small>` : ''}</div></div>
    <div class="cl-3"><div class="g"><span>✅ ${gop ? 'Đã góp đủ' : 'Đã đóng'}</span><b>${T.da} chân</b></div><div class="r"><span>🕘 ${gop ? 'Chưa đủ' : 'Chưa đóng'}</span><b>${T.chua} chân</b></div><div class="p"><span>👥 Tổng cộng</span><b>${chans.length} chân</b></div></div>
    <div class="cl-bar"><i style="width:${pct}%"></i><b>${pct}%</b></div>
    <div class="tbl-wrap cl-w"><table class="cl-tb"><tr><th>STT</th><th>Hụi viên</th><th class="r">Số tiền</th><th>Trạng thái</th></tr>${colGop(R).map((r, i) => [r, i]).sort((a, b) => ((x => x.st === 'hot' ? 1 : x.ok ? 2 : 0)(a[0]) - (x => x.st === 'hot' ? 1 : x.ok ? 2 : 0)(b[0])) || a[1] - b[1]).map(x => x[0].gop ? trG(x[0]) : tr(x[0])).join('')}</table></div>
    ${T.hot ? `<div class="cl-hot">👑 Chân hốt kỳ này không phải đóng · ${hb && hb.xnGiao ? `<b class="c-green">✔ Đã giao ${fdate(hb.xnGiao)}</b>` : `<button class="btn btn-sm btn-green" onclick="giaoHuiDay('${d.id}')">🤝 Giao hụi</button>`} <button class="btn btn-sm btn-pink" onclick="xemBillKy('${d.id}',${k})">🧾 Xem bill</button></div>` : ''}
    ${R.some(r => r.tre) && coPhat(d) ? `<div class="cl-hot">⏰ Có chân đóng trễ – ${R.filter(r => r.tre).map(r => phatTag(d, r.c, k, lateOf(S, d, r.c, k))).join(' ')}</div>` : ''}
    <div class="cl-tong"><div><span>👛 Tổng đã thu:</span><b class="c-green">${money(T.thu)}</b></div><div><span>👛 Tổng còn thu:</span><b class="c-red">${money(T.con)}</b></div></div>
    <div class="f-note" style="margin:6px 0">👆 Bấm dòng <b>chưa đóng</b> để chọn → <b>Cập nhật</b> · bấm dòng <b>đã đóng</b> để bỏ xác nhận · Đã chọn <b>${collectSel.set.size}</b> chân${T.da ? ` · <a style="cursor:pointer;color:#c62828" onclick="colBoHet('${d.id}',${k})">↩ Đặt lại tất cả chưa đóng</a>` : ''}${T.chua ? ` · <a style="cursor:pointer;color:#7b1fa2" onclick="collectAll(${collectSel.set.size < T.chua})">${collectSel.set.size < T.chua ? 'Chọn hết' : 'Bỏ chọn hết'}</a>` : ''}</div>
    <div class="cl-btns"><button class="btn cl-cn" ${collectSel.set.size ? '' : 'disabled'} onclick="confirmCollect('${d.id}',${k})">💾 Cập nhật<small>${collectSel.set.size ? `ghi đã thu ${collectSel.set.size} chân` : 'chọn chân để ghi'}</small></button><button class="btn cl-zl" onclick="colZalo('${d.id}',${k})">💬 Gửi danh sách<small>hình qua nhóm Zalo</small></button></div>
  </div>`; }
window.colZalo = async (id, k) => { const d = day(id), rows = daysChans(S, id).map(c => ({ c, due: dueOf(S, d, c, k), paid: paidOf(S, c.id, k) })), R = colRows(d, k, rows), T = colSum(R), L = lanOf(d, k), gop = d.loai === 'gop', RG = colGop(R).map((r, i) => [r, i]).sort((a, b) => ((x => x.st === 'hot' ? 1 : x.ok ? 2 : 0)(a[0]) - (x => x.st === 'hot' ? 1 : x.ok ? 2 : 0)(b[0])) || a[1] - b[1]).map(x => x[0]);
  try { await document.fonts.ready; } catch (e) {} toast('⏳ Đang tạo hình…');
  const F = "Nunito, Arial, sans-serif", FB = "'Baloo 2', Nunito, sans-serif", W = 1000, P = 28, RH = 64, H = 330 + 60 + RG.length * RH + 150;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const tx = (t, x, y, f, c, al) => { g.font = f; g.fillStyle = c || '#222'; g.textAlign = al || 'left'; g.fillText(t, x, y); };
  const rr = (x, y, w, h, r, c, st) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fillStyle = c; g.fill(); if (st) { g.strokeStyle = st; g.lineWidth = 2; g.stroke(); } };
  const fit = (t, w, f) => { g.font = f; t = String(t); while (t.length > 1 && g.measureText(t).width > w) t = t.slice(0, -2) + '…'; return t; };
  g.fillStyle = '#fbf6ff'; g.fillRect(0, 0, W, H);
  tx(S.owner.shop || S.owner.name || 'Chủ hụi', P, 46, `800 26px ${F}`, '#4a148c'); tx((S.owner.phone ? 'ĐT: ' + S.owner.phone : ''), P, 80, `600 22px ${F}`, '#555');
  tx(gop ? 'DANH SÁCH GÓP HỤI' : 'DANH SÁCH ĐÓNG HỤI', W - P, 50, `800 36px ${FB}`, '#7b1fa2', 'right'); tx('Ngày ' + fdate(new Date()), W - P, 84, `700 22px ${F}`, '#333', 'right');
  rr(P, 104, W - 2 * P, 92, 18, '#fff', '#e3d2f3'); rr(P + 16, 118, 300, 44, 22, mauDay(d)); tx(fit(d.ten, 280, `800 26px ${F}`), P + 166, 149, `800 26px ${F}`, '#fff', 'center'); tx(loaiName(d), P + 166, 184, `700 18px ${F}`, '#7b1fa2', 'center');
  tx(`${gop ? 'Góp kỳ' : 'Kỳ'}: ${k}/${d.soKy} · khui ${fdate(kyDate(d, k))}`, P + 350, 146, `800 24px ${F}`, '#333');
  const moi = (rows.find(r => r.due && r.due !== d.gop) || rows.find(r => r.due) || { due: d.gop }).due; tx(`Thu mỗi chân: ${money(moi)}${L > 1 ? ` (${L} lần · ~${money(Math.floor(moi / L))}/lần)` : ''}`, P + 350, 180, `700 21px ${F}`, '#d32f2f');
  const bw = (W - 2 * P - 24) / 3; [[gop ? 'Đã góp đủ' : 'Đã đóng', T.da + ' chân', '#e8f7ec', '#1f9a48'], [gop ? 'Chưa đủ' : 'Chưa đóng', T.chua + ' chân', '#ffeef2', '#e53950'], ['Tổng cộng', R.length + ' chân', '#f1eaff', '#5e35b1']].forEach(([l, v, bg, c], i) => { const x = P + i * (bw + 12); rr(x, 212, bw, 84, 16, bg, c + '55'); tx(l, x + bw / 2, 244, `800 22px ${F}`, c, 'center'); tx(v, x + bw / 2, 282, `900 32px ${F}`, c, 'center'); });
  const n = T.da + T.chua, pct = n ? T.da / n : 1; rr(P, 306, W - 2 * P - 90, 14, 7, '#e9e1f3'); if (pct) rr(P, 306, (W - 2 * P - 90) * pct, 14, 7, '#2bb34f'); tx(Math.round(pct * 100) + '%', W - P, 320, `800 22px ${F}`, '#333', 'right');
  let y = 336; rr(P, y, W - 2 * P, 50, 12, '#efe3fb'); [['STT', P + 50, 'center'], ['Hụi viên', P + 110, 'left'], ['Số tiền', P + 680, 'right'], ['Trạng thái', W - P - 130, 'center']].forEach(([t, x, al]) => tx(t, x, y + 34, `800 22px ${F}`, '#4a148c', al)); y += 56;
  const SC = { ok: ['#e3f6e8', '#1f9a48'], chua: ['#ffe9ee', '#e53950'], mot: ['#fff3dc', '#c77700'], hot: ['#fff6c4', '#a67c00'], pass: ['#eceff1', '#666'] };
  RG.forEach((r, i) => { g.fillStyle = i % 2 ? '#ffffff' : '#fcf9ff'; g.fillRect(P, y, W - 2 * P, RH - 4); const c = SC[r.st];
    if (r.gop) { const rs = r.rs, chet = rs.filter(q => wonKy(S, q.c)).length, dd = rs.filter(q => q.ok).length, same = rs.every(q => q.due === rs[0].due);
      rr(P + 24, y + 8, 52, 44, 8, r.ok ? '#e3f6e8' : '#ffe9ee'); tx(String(rs.length), P + 50, y + 31, `800 22px ${F}`, r.ok ? '#1f9a48' : '#e53950', 'center'); tx('chân', P + 50, y + 47, `700 13px ${F}`, '#777', 'center');
      const nm = fit(r.m.name, 300, `700 25px ${F}`), lb = [chet ? chet + ' chết' : '', rs.length - chet ? (rs.length - chet) + ' sống' : ''].filter(Boolean).join(' · '); tx(nm, P + 110, y + 30, `700 25px ${F}`, '#222'); g.font = `700 25px ${F}`; const nx = P + 110 + g.measureText(nm).width + 10;
      g.font = `800 17px ${F}`; const bw2 = g.measureText(lb).width + 20; rr(nx, y + 8, bw2, 28, 14, chet ? '#ffe4e4' : '#e3f6e8'); tx(lb, nx + bw2 / 2, y + 28, `800 17px ${F}`, chet ? '#d32f2f' : '#1f9a48', 'center');
      tx(fit('Chân ' + rs.map(q => q.c.stt).join(', '), 450, `700 16px ${F}`), P + 110, y + 53, `700 16px ${F}`, '#8a6d7a');
      tx(money(r.due), P + 680, y + (same ? 30 : 40), `800 24px ${F}`, '#d32f2f', 'right'); if (same) tx(rs.length + ' × ' + money(rs[0].due), P + 680, y + 54, `600 16px ${F}`, '#777', 'right');
      const t = r.ok ? (gop ? '✔ Đã góp' : '✔ Đã đóng') : dd ? `Đóng ${dd}/${rs.length} chân` : r.paid ? 'Thiếu ' + money(r.due - r.paid) : (gop ? '✖ Chưa góp' : '✖ Chưa đóng'); rr(W - P - 250, y + 10, 240, 40, 20, c[0]); tx(fit(t, 228, `800 20px ${F}`), W - P - 130, y + 37, `800 20px ${F}`, c[1], 'center'); y += RH; return; }
    rr(P + 30, y + 12, 40, 36, 8, r.ok || r.st === 'hot' ? '#e3f6e8' : '#ffe9ee'); tx(String(r.c.stt), P + 50, y + 38, `800 22px ${F}`, r.ok || r.st === 'hot' ? '#1f9a48' : '#e53950', 'center');
    { const nm = fit(r.m.name, 320, `700 25px ${F}`), w = wonKy(S, r.c), lb = r.c.pass ? '' : w ? `Chết · K${w}` : 'Sống'; tx(nm, P + 110, y + 40, `700 25px ${F}`, '#222'); g.font = `700 25px ${F}`; const nx = P + 110 + g.measureText(nm).width + 10;
      if (lb) { g.font = `800 17px ${F}`; const bw2 = g.measureText(lb).width + 20; rr(nx, y + 16, bw2, 30, 15, w ? '#ffe4e4' : '#e3f6e8'); tx(lb, nx + bw2 / 2, y + 37, `800 17px ${F}`, w ? '#d32f2f' : '#1f9a48', 'center'); } } // chết (hốt kỳ nào) / sống
    tx(r.due ? money(r.due) : '0', P + 680, y + (L > 1 && r.due ? 30 : 40), `800 24px ${F}`, '#d32f2f', 'right'); if (L > 1 && r.due) tx(money(Math.floor(r.due / L)) + '/lần', P + 680, y + 54, `600 16px ${F}`, '#777', 'right');
    const t = r.tx.replace(/^[^\wÀ-ỹĐđ]+\s*/u, ''), ic = r.st === 'ok' ? '✔ ' : r.st === 'chua' ? '✖ ' : r.st === 'hot' ? '♛ ' : ''; rr(W - P - 250, y + 10, 240, 40, 20, c[0]); tx(fit(ic + t, 228, `800 20px ${F}`), W - P - 130, y + 37, `800 20px ${F}`, c[1], 'center'); y += RH; });
  y += 10; const hw = (W - 2 * P - 12) / 2; rr(P, y, hw, 80, 16, '#fff8dc', '#f0d98a'); rr(P + hw + 12, y, hw, 80, 16, '#fff0f3', '#f5b8c6');
  tx(gop ? 'Tổng đã góp:' : 'Tổng đã thu:', P + 24, y + 32, `800 22px ${F}`, '#333'); tx(money(T.thu), P + 24, y + 66, `900 30px ${F}`, '#1f9a48'); tx('Tổng còn thu:', P + hw + 36, y + 32, `800 22px ${F}`, '#333'); tx(money(T.con), P + hw + 36, y + 66, `900 30px ${F}`, '#e53950');
  tx('App Chủ Hụi · ' + fdate(new Date()) + ' ' + new Date().toTimeString().slice(0, 5), W / 2, y + 116, `600 17px ${F}`, '#aaa', 'center');
  const cvK = leKhung(cv, { tag: `${d.ten || d.ma} · kỳ ${k}` }); const blob = await new Promise(r2 => cvK.toBlob(r2, 'image/png')), file = new File([blob], `ds-${(d.ten || d.ma).replace(/\s+/g, '-')}-ky${k}.png`, { type: 'image/png' }), url = URL.createObjectURL(blob);
  window.__billFile = file; window.__billUrl = url; window.__billWhy = 'tt'; window.__billMid = '';
  modal(`${cardH('💬', 'Danh sách ' + esc(d.ten) + ' – kỳ ' + k)}<img src="${url}" style="width:100%;border-radius:10px;border:1px solid #ddd"><div class="grid g2 mt"><button class="btn btn-pink" onclick="shareBill()">💬 Gửi Zalo</button><button class="btn btn-white" onclick="taiBill()">🖼️ Lưu hình</button></div><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button></div>`); };
