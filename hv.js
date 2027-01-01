/* ====== APP HỤI VIÊN — đăng nhập SĐT + OTP · gộp dữ liệu nhiều chủ hụi (chủ hụi gửi theo SĐT) ====== */
'use strict';
// App hụi viên: mọi hình ảnh (vẽ canvas) chỉ ghi số tiền, bỏ chữ đ cho gọn
(() => { const P = CanvasRenderingContext2D.prototype, bo = t => typeof t === 'string' ? t.replace(/(\d)\s?đ(?![A-Za-zÀ-ỹ])/g, '$1') : t;
  for (const f of ['fillText', 'strokeText', 'measureText']) { const o = P[f]; P[f] = function (t, ...a) { return o.call(this, bo(t), ...a); }; } })();
// Dây xếp kỳ: chân STT k (hoặc theo bảng xếp) tự hốt kỳ k khi chưa ghi kỳ đó – dùng cho mọi tính tiền trong App Hụi Viên
const wonP = (s, c) => { const w = wonKy(s, c); if (w) return w; const d = s.days.find(y => y.id === c.dayId); if (!d || d.loai === 'hotky1' || hotMode(d) !== 'xepky' || (d.loai === 'gop' && !d.sttTay)) return 0; /* hụi góp: chỉ tự tính hốt theo STT khi hụi viên tự nhập STT */
  const xk = d.xepKy || [], k = xk.some(Boolean) ? xk.indexOf(c.stt) + 1 : c.stt; if (k < 1 || k > d.soKy) return 0; return s.kys.some(y => y.dayId === d.id && y.k === k) ? 0 : k; };
const thamTT = (d, k) => dauLike(d) ? d.giaSan || 0 : thamMD(d, k); // kỳ chưa nhập thăm: hụi đấu tính thăm tối thiểu
window.dueOf = (s, day, chan, k) => { if (day.loai === 'hotky1') return day.gop; const kk = kyOf(s, day.id, k); if (kk && kk.chanId === chan.id) return 0; const w = wonP(s, chan); if (w === k) return 0; if (w && w < k) return day.gop; const ky = kyOf(s, day.id, k); return day.gop - (ky ? ky.tham : thamTT(day, k)) + thaoK1(day, k); };
window.receiveOf = (s, day, k, chanId, thamOverride) => { let total = 0, nDong = 0;
  const cs = daysChans(s, day.id), th = thamOverride ?? (kyOf(s, day.id, k)?.tham ?? thamTT(day, k)); let songX = 0;
  cs.forEach(c => { if (c.id === chanId) return; nDong++; const w = wonP(s, c); if (w && w < k) total += day.gop; else { total += day.gop - th; songX++; } });
  /* kỳ trước chưa ghi người hốt (mặc định người khác hốt) → mỗi kỳ có thêm 1 chân chết đóng đủ tiền */
  if (day.loai !== 'hotky1') { let an = 0; for (let q = 1; q < k; q++) if (!kyOf(s, day.id, q) && !cs.some(c => wonP(s, c) === q)) an++; total += Math.min(an, Math.max(0, songX - cs.filter(c => c.memberId === 'me' && c.id !== chanId && !(wonP(s, c) && wonP(s, c) < k)).length)) * th; }
  const hh = (cs.find(c => c.id === chanId) || {}).mienThao ? 0 : day.kieuThao === 'ky1' && k !== 1 ? 0 : thaoK1(day, k) ? thaoK1(day, k) : thaoOf(day, total, nDong); return { total, hoaHong: hh, dan: day.tienDan || 0, net: total - hh - (day.tienDan || 0) }; };
let HVL = [], hvUser = null, hvReady = !CLOUD, hvUnsub = null, ME = '', HVOWN = '', hvConf = null, hvRecap = null, hvAuth = null, hvDb = null;
const hvTest = () => localStorage.getItem('hv_test') || ''; // chế độ TEST: vào bằng SĐT không cần OTP, đọc dữ liệu App Chủ Hụi trên cùng máy
const HV_MAIL = '@hv.sohui.vn', hvMail = ph => normPhone(ph).replace('+84', '0') + HV_MAIL; // tài khoản hụi viên: SĐT + mật khẩu (Firebase email ẩn theo SĐT)
const hvSelfUser = () => !!(hvUser && hvUser.email && hvUser.email.endsWith(HV_MAIL));
const hvSelf = () => CLOUD ? hvSelfUser() : localStorage.getItem('hv_selfin') === '1' && !!(() => { try { return JSON.parse(localStorage.getItem('hv_self_v1')).acc; } catch (e) { return null; } })();
const hvDemo = () => localStorage.getItem('hv_demo') === '1' || !!hvTest() || hvSelf();
if (CLOUD) { localStorage.removeItem('hv_demo'); localStorage.removeItem('hv_test'); } // bản chính: bỏ chế độ xem thử / vào thử không đăng nhập
const hvPhone = () => hvSelf() ? normPhone(selfDB().acc.phone) : hvTest() ? hvTest() : hvDemo() ? '+84974040299' : (hvUser && hvUser.phoneNumber) || '';
const phoneVN = p => String(p || '').replace(/^\+84/, '0').replace(/(\d{4})(\d{3})(\d+)/, '$1 $2 $3');
const LS = (k, v) => v === undefined ? (() => { try { return JSON.parse(localStorage.getItem('hv_' + k)); } catch (e) { return null; } })() : localStorage.setItem('hv_' + k, JSON.stringify(v));
if (!LS('tet27')) { LS('theme', 'tethong'); LS('tet27', 1); } // 🧧 mặc định Tết hồng (1 lần – sau đó tự đổi được)
const D0 = () => { const x = new Date(); x.setHours(0, 0, 0, 0); return x; };
const dkey = d => { d = new Date(d); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const sameDay = (a, b) => dkey(a) === dkey(b);
const OWN_IC = ['👩', '👧', '👩‍🦰', '👱‍♀️', '🧕', '👵'];
nhacChot = () => []; // không nhắc việc của chủ hụi trong app hụi viên

/* ---------- dữ liệu mẫu: 3 chủ hụi ---------- */
function hvDemoList() {
  if (window.__hvDemo) return window.__hvDemo;
  const s0 = S, _go = go; go = () => {}; const out = [];
  const mk = (shop, name, phone, keep, fix) => {
    S = seed(); S.owner = Object.assign(S.owner, { shop, name, phone }); const me = S.members[0]; me.name = 'Ngọc Anh'; me.phone = '0974 040 299';
    S.days = S.days.filter((d, i) => keep.includes(i)); const ids = new Set(S.days.map(d => d.id));
    S.chans = S.chans.filter(c => ids.has(c.dayId)); S.kys = S.kys.filter(k => ids.has(k.dayId)); S.pays = S.pays.filter(p => ids.has(p.dayId));
    if (fix) fix(S);
    const t = D0(); S.days.forEach(d => { const n = Math.max(1, doneKy(S, d)); const st = new Date(d.batDau); const dk = kyDate(d, n); d.batDau = dkey(new Date(t - (dk - st) - (n > 1 ? 0 : 864e5))); }); // dời lịch cho khớp hôm nay
    S.kys.forEach(k => { k.date = kyDate(day(k.dayId), k.k).toISOString(); }); S.pays.forEach(p => { p.t = kyDate(day(p.dayId), p.k).toISOString(); });
    try { S.kys.filter(k => S.chans.find(c => c.id === k.chanId).memberId === me.id).forEach(k => makeBill(day(k.dayId), k)); } catch (e) { console.warn(e); }
    out.push({ uid: 'demo' + out.length, shop, mid: me.id, data: JSON.stringify(S), t: Date.now() - out.length * 36e5 });
  };
  mk('HỤI MINI NGỌC', 'Ngọc', '0974 040 299', [0, 1]);
  mk('HỤI THIÊN NHI', 'Thiên Nhi', '0988 123 456', [3, 1], s => { const d = s.days[0]; d.trangThai = 'chay'; d.ten = 'Hụi tháng 2tr'; const cs = daysChans(s, d.id);
    s.kys.filter(k => k.dayId === d.id).forEach((k, i) => { k.chanId = cs[i + 1].id; }); d.xepKy = [2, 3, 1, 4, 5, 6, 7, 8]; s.days[1].ten = 'Hụi N200'; });
  mk('HỤI MẸ RUBY', 'Mẹ Ruby', '0909 789 123', [2], s => { s.days[0].ten = 'Hụi tuần N1tr'; });
  setTimeout(() => { go = _go; }, 1500); S = s0; return (window.__hvDemo = out);
}
function hvChuLocal() { try { const x = JSON.parse(localStorage.getItem('hui_demo_v1')); return x && x.days ? x : null; } catch (e) { return null; } }
function hvTestList() { // dữ liệu của SĐT test lấy từ App Chủ Hụi trên máy này (chỉ phần của hụi viên đó, tên người khác vẫn ẩn)
  if (window.__hvTest) return window.__hvTest; const raw = hvChuLocal(), out = []; if (!raw) return (window.__hvTest = out);
  const s0 = S; try { S = raw; fixS(); S.members.filter(m => normPhone(m.phone) === hvTest() && S.chans.some(c => c.memberId === m.id)).forEach(m => out.push({ uid: 'test' + out.length, shop: S.owner.shop, mid: m.id, data: JSON.stringify(hvSubset(m.id)), t: Date.now() })); } catch (e) { console.warn(e); }
  S = s0; return (window.__hvTest = out);
}
addEventListener('focus', () => { if (hvTest()) { window.__hvTest = null; if (typeof render === 'function') render(); } }); // quay lại từ App Chủ Hụi → lấy dữ liệu mới
const OWN = () => hvSelf() ? hvSelfList() : hvTest() ? hvTestList() : hvDemo() ? hvDemoList() : HVL;
function ld(x) { if (!x._S) { S = JSON.parse(x.data); fixS(); x._S = S; } S = x._S; ME = x.mid; HVOWN = x.uid; if (!member(ME)) ME = (S.members[0] || {}).id; return x; }
const ldU = uid => ld(OWN().find(x => x.uid === uid));
const hvOff = () => new Set(LS('off') || []);
const ONS = () => { const off = hvOff(); return OWN().map((x, i) => Object.assign(x, { ci: i % 6 })).filter(x => !off.has(x.uid)); };
function hvAll(fn, all) { const out = []; (all ? OWN().map((x, i) => Object.assign(x, { ci: i % 6 })) : ONS()).forEach(x => { ld(x); const r = fn(x); if (Array.isArray(r)) out.push(...r); else if (r != null) out.push(r); }); return out; }
const chuChip = x => `<span class="hv-chip c${x.ci}">${esc(x._S.owner.name || x.shop)}</span>`;
const myName = () => { const x = OWN()[0]; if (!x) return ''; ld(x); return member(ME).name; };

/* ---------- tính cho hụi viên (trong ngữ cảnh 1 chủ hụi) ---------- */
const myDays = () => S.days.filter(d => memberInDay(S, d, ME).chans.length);
function kyList(x, from, to) { const t = D0(), out = [];
  myDays().forEach(d => { const cs = memberInDay(S, d, ME).chans, done = selfDone(d);
    for (let k = 1; k <= d.soKy; k++) { const dt = kyDate(d, k); if (dt < from || dt > to) continue; if (k > done && d.trangThai !== 'chay') continue;
      const due = cs.reduce((a, c) => a + dueOf(S, d, c, k), 0); if (!due) continue; const paid = cs.reduce((a, c) => a + Math.min(paidOf(S, c.id, k), dueOf(S, d, c, k)), 0);
      let st = paid >= due ? 'da' : sameDay(dt, t) ? 'nay' : dt < t ? (k <= done ? 'qua' : 'cho') : (dt - t <= 3 * 864e5 ? 'sap' : 'chua'), no = st === 'qua' || st === 'nay' ? due - paid : 0;
      const N = d.loai === 'gop' ? lanGopN(d, k) : 1; if (N > 1 && st !== 'da' && d0(dt) <= t) { // hụi góp: chỉ cần góp đủ tới hôm nay
        const ng = Math.min(N, Math.floor((t - d0(dt)) / 864e5) + 1), need = lanCum(due, N, ng), truoc = lanCum(due, N, ng - 1); no = Math.max(0, need - paid);
        st = ng >= N ? (paid >= need ? 'da' : sameDay(lanNgay(d, k, N), t) ? 'nay' : 'qua') : paid >= need ? 'dang' : paid >= truoc ? 'nay' : 'qua'; }
      out.push({ x, d, k, dt, due, paid, st, no, uoc: k > done && dauLike(d) }); } });
  return out; }
function hotList(x) { const out = [];
  myDays().forEach(d => { const done = doneKy(S, d); memberInDay(S, d, ME).chans.forEach(c => { const w = wonKy(S, c);
    if (w) { const ky = kyOf(S, d.id, w); out.push({ x, d, c, k: w, dt: new Date(ky.date || kyDate(d, w)), tien: receiveOf(S, d, w, c.id).net, st: 'dahot' }); return; }
    const xk = (d.xepKy || []).indexOf(c.stt) + 1;
    if (xk > done) out.push({ x, d, c, k: xk, dt: kyDate(d, xk), tien: receiveOf(S, d, xk, c.id).net, st: 'hot' });
    else if (d.trangThai === 'chay' && done < d.soKy && !out.some(h => h.d === d && h.st === 'cothe')) out.push({ x, d, c, k: done + 1, dt: kyDate(d, done + 1), tien: null, st: 'cothe' }); }); });
  return out; }
const HOT_TT = { dahot: ['Đã hốt', 'tt-da'], hot: ['Sắp hốt', 'tt-hot'], cothe: ['Có thể hốt', 'tt-sap'] };
const KY_TT = { da: ['Đã đóng', 'tt-da'], nay: ['Hạn hôm nay', 'tt-nay'], qua: ['Quá hạn', 'tt-qua'], sap: ['Sắp đến hạn', 'tt-sap'], chua: ['Chưa đến hạn', 'tt-chua'], cho: ['Chờ chủ hụi chốt', 'tt-cho'], dang: ['Đang góp – đủ tới hôm nay', 'tt-da'] };
const tt = (m, s) => `<span class="tt ${m[s][1]}">${m[s][0]}</span>`;
const baoKey = (uid, mid, k) => 'bao_' + uid + '_' + mid + '_' + k;
function billList(x) { const out = [], t = new Date(); const { gs } = billGroups(ME);
  gs.forEach((g, i) => { if (!g.lines.length || !g.net) return; const b = LS(baoKey(x.uid, ME, g.key)); const cho = b && Date.now() - b.t < 3 * 864e5 && b.net === g.net;
    out.push({ x, kind: 'dong', key: g.key, g, code: 'BD' + pad(t.getDate()) + pad(t.getMonth() + 1) + '-' + (x.ci + 1) + (i + 1), dt: t, tien: g.net, ten: g.lines.map(l => l.d.ten).join(', '), nd: gs.length > 1 ? g.ten : 'Bill đóng hụi hôm nay', st: g.net < 0 ? 'tra' : cho ? 'cho' : 'chua' }); });
  (S.bills || []).forEach(b => out.push({ x, kind: 'giao', b, code: b.so, dt: new Date(b.ngayKhui || b.t), tien: b.giao, ten: b.ten, nd: 'Hốt kỳ ' + b.k, st: b.huy ? 'huy' : (b.xnNhan || hvDaNhan(b.id)) ? 'nhan' : 'hot' }));
  const g = {}; const my = new Set(S.chans.filter(c => c.memberId === ME).map(c => c.id));
  S.pays.filter(p => my.has(p.chanId)).forEach(p => { const k = p.dayId + '|' + p.k; (g[k] = g[k] || { d: day(p.dayId), k: p.k, tien: 0, t: p.t }).tien += p.amount; });
  Object.values(g).forEach(y => y.d && out.push({ x, kind: 'thu', code: 'PT' + String(y.k).padStart(3, '0') + '-' + (y.d.ma || '').slice(0, 5), dt: new Date(y.t), tien: y.tien, ten: y.d.ten, nd: 'Đóng kỳ ' + y.k, st: 'dathu', d: y.d, k: y.k }));
  return out; }
const BILL_TT = { chua: ['Chưa đóng', 'tt-nay'], cho: ['Chờ xác nhận', 'tt-cho'], tra: ['Chủ hụi trả bạn', 'tt-da'], dathu: ['Đã đóng', 'tt-da'], hot: ['Phiếu hốt – chờ nhận', 'tt-hot'], nhan: ['Đã hốt', 'tt-da'], huy: ['Đã hủy', 'tt-chua'] };
const BILL_KIND = { dong: 'Bill đóng tiền', giao: 'Phiếu giao hụi (hốt)', thu: 'Phiếu thu (đã đóng)' };

/* ---------- thông báo ---------- */
const hvSet = () => Object.assign({ dong: 1, hot: 1, app: true, bill: true }, LS('set') || {});
function hvNoti() { const s = hvSet(), t = D0(), N = [];
  if (s.app) {
    const ky = hvAll(x => kyList(x, new Date(t - 30 * 864e5), new Date(+t + (s.dong + 1) * 864e5 - 1))).filter(i => i.st !== 'da' && i.st !== 'cho' && i.st !== 'dang');
    const by = {}; ky.forEach(i => { const k = dkey(i.dt); (by[k] = by[k] || []).push(i); });
    Object.entries(by).forEach(([k, a]) => { const dt = new Date(k + 'T00:00'), n = Math.round((dt - t) / 864e5);
      N.push({ id: 'd' + k + a.length, ty: 'dong', ic: '🔔', title: n < 0 ? 'Quá hạn đóng tiền' : 'Nhắc đóng tiền', tag: n < 0 ? 'Quá hạn' : n ? `Còn ${n} ngày` : 'Hôm nay', text: `Bạn có ${a.length} dây ${n < 0 ? 'chưa đóng' : 'đến hạn đóng'} ngày ${fdate(dt)}: ${[...new Set(a.map(i => i.d.ten))].join(', ')} – ${money(a.reduce((x, i) => x + i.due - i.paid, 0))}.`, t: n < 0 ? dt : new Date(+dt - s.dong * 864e5 + 8 * 36e5), go: '#/lich' }); });
    hvAll(x => hotList(x)).filter(h => h.st === 'hot' && h.dt >= t && h.dt - t <= (s.hot + 7) * 864e5).forEach(h => { const n = Math.round((h.dt - t) / 864e5);
      N.push({ id: 'h' + h.d.id + h.k, ty: 'hot', ic: '👑', title: 'Nhắc hốt hụi', tag: n ? `Còn ${n} ngày` : 'Hôm nay', text: `Bạn có dây hốt ngày ${fdate(h.dt)} (${h.d.ten} – ${h.x._S.owner.name}) – khoảng ${money(h.tien)}.`, t: new Date(+h.dt - s.hot * 864e5), go: '#/hot' }); });
  }
  if (s.bill) N.push(...hvAll(x => (S.bills || []).filter(b => !b.huy).map(b => ({ id: 'g' + b.id, ty: 'chu', ic: '📣', title: 'Thông báo từ chủ hụi: ' + x._S.owner.name, text: `Đã lập phiếu giao hụi ${b.ten} kỳ ${b.k}: ${money(b.giao)}${b.xnNhan || hvDaNhan(b.id) ? ' – bạn đã xác nhận nhận.' : ' – bấm để xem và xác nhận đã nhận.'}`, t: new Date(b.t), go: `#/pg/${x.uid}/${b.id}` }))));
  N.push(...hvAll(x => x.t ? { id: 'u' + x.uid + x.t, ty: 'chu', ic: '🔄', title: 'Chủ hụi ' + x._S.owner.name + ' cập nhật', text: 'Dữ liệu dây hụi, bill vừa được cập nhật.', t: new Date(x.t), go: '#/home' } : null));
  N.push({ id: 'he1', ty: 'he', ic: '⚙️', title: 'Thông báo hệ thống', text: 'Chào mừng bạn đến App Hụi Viên! Xem dây hụi, bill và lịch đóng của tất cả chủ hụi ở một nơi.', t: new Date(2026, 11, 14, 8) });
  return N.sort((a, b) => b.t - a.t); }
const hvRead = () => new Set(LS('read') || []);
const hvUnread = () => { const r = hvRead(); return hvNoti().filter(n => !r.has(n.id)).length; };

/* ---------- khung trang ---------- */
const TABS = [['home', '🏠', 'Trang chủ'], ['day', '📚', 'Dây hụi của tôi'], ['lich', '📅', 'Lịch đóng tiền'], ['hot', '👑', 'Lịch hốt hụi'], ['bill', '🧾', 'Bill / Phiếu thu'], ['tb', '🔔', 'Thông báo'], ['cd', '⚙️', 'Cài đặt'], ['pro', '👑', 'Bản quyền']];
const TITLE = { pro: ['Bản Quyền', 'Mua PRO App Hụi Viên · bảng giá · liên hệ'], tongday: ['Tổng Dây Hụi', 'Tất cả dây đã chơi theo từng chủ hụi · âm dương · lời lỗ'], dong: ['Đóng / Hốt Hụi', 'Bill ngày · phiếu từng kỳ · chân của tôi'], home: ['Trang Chủ', 'Quản lý dây hụi tham gia, theo dõi đóng tiền và lịch hốt'], day: ['Dây Hụi Của Tôi', 'Xem chi tiết các dây hụi đang tham gia, lịch đóng và lịch hốt'], lich: ['Lịch Đóng Tiền', 'Theo dõi lịch đóng tiền tất cả dây hụi đang tham gia'], hot: ['Lịch Hốt Hụi', 'Theo dõi lịch hốt, thứ tự và kết quả hốt của các dây hụi'], bill: ['Bill / Phiếu Thu', 'Xem, chọn và thanh toán bill đóng hụi nhanh – chính xác'], tb: ['Thông Báo & Nhắc Hạn', 'Nhận thông báo quan trọng, nhắc đóng – nhắc hốt đúng hạn'], cd: ['Cài Đặt & Cá Nhân', 'Quản lý tài khoản, cài đặt nhắc hạn và tùy chỉnh ứng dụng'], pg: ['Phiếu Giao Hụi', 'Phiếu chủ hụi giao tiền hốt cho bạn'] };
const hvTop = (t2, t3) => `<div class="hv-top"><img class="g" src="assets/hdr_girl.jpg" alt=""><span class="bag" onclick="go('#/home')">💰</span><span class="t1">👑 App Hụi Viên</span>${t2 ? `<span class="t2">${t2}</span>` : ''}${t3 ? `<span class="t3">${t3}</span>` : ''}</div>`;
const hvTabs = cur => { const n = hvUnread(); return `<div class="hv-tabs">${(hvSelf() ? [TABS[0], TABS[1], ['dong', '💵', 'Đóng / Hốt hụi'], ['tongday', '📊', 'Tổng dây hụi'], ...TABS.slice(2)] : [TABS[0], TABS[1], ['tongday', '📊', 'Tổng dây hụi'], ...TABS.slice(2)]).map(([k, i, t]) => `<button class="${k === cur ? 'on' : ''}" onclick="go('#/${k}')"><i>${i}</i>${t}${k === 'tb' && n ? `<b class="bd">${n}</b>` : ''}</button>`).join('')}</div>`; };
const card = (h, body) => `<div class="hv-card">${h ? `<div class="hv-h">${h}</div>` : ''}${body}</div>`;
const qk = list => `<div class="hv-qk">${list.map(([i, t, f]) => `<button onclick="${f}"><i>${i}</i>${t}</button>`).join('')}</div>`;
const two = (l, r) => `<div class="hv-main two"><div class="hv-col">${l}</div><div class="hv-col">${r}</div></div>`;
const duo = (...c) => `<div class="hv-main two" style="padding:0;grid-template-columns:repeat(auto-fit,minmax(270px,1fr))">${c.join('')}</div>`;
function chuFilter(cnt) { const off = hvOff(); return card('👥 Chọn chủ hụi', OWN().map((x, i) => { ld(x); return `<label class="hv-ck c${i % 6}"><input type="checkbox" ${off.has(x.uid) ? '' : 'checked'} onchange="hvTog('${x.uid}')"><span class="hv-sp">Chủ hụi: ${esc(S.owner.name || x.shop)}</span><span>(${cnt ? cnt(x) : myDays().length + ' dây'})</span></label>`; }).join('')); }
window.hvTog = uid => { const o = hvOff(); o.has(uid) ? o.delete(uid) : o.add(uid); if (o.size >= OWN().length) { toast('Cần chọn ít nhất 1 chủ hụi'); return render(); } LS('off', [...o]); render(); };
function cal(y, m, marks, sel, fn) { const f = new Date(y, m, 1), st = (f.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), t = dkey(new Date()); let h = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((x, i) => `<div class="hd ${i === 6 ? 'cn' : ''}">${x}</div>`).join('');
  for (let i = 0; i < st; i++) h += '<div class="dd e"></div>';
  for (let d = 1; d <= n; d++) { const k = y + '-' + pad(m + 1) + '-' + pad(d), mk = marks[k] || [], cn = (st + d - 1) % 7 === 6; const top = ['nay', 'qua', 'hot', 'sap', 'chua', 'cho', 'cothe', 'dang', 'da', 'dahot'].find(s => mk.includes(s));
    h += `<div class="dd ${cn ? 'cn' : ''} ${k === t ? 'today' : ''} ${k === sel ? 'sel' : ''} ${top ? 'f-' + (top === 'cho' || top === 'cothe' ? 'sap' : top === 'dang' ? 'da' : top) : ''}" onclick="${fn}('${k}')">${d}${mk.length ? `<span class="dots">${[...new Set(mk)].slice(0, 4).map(s => `<i class="dt-${s === 'cho' || s === 'cothe' ? 'sap' : s === 'dang' ? 'da' : s}"></i>`).join('')}</span>` : ''}</div>`; }
  return `<div class="hv-cal">${h}</div>`; }
const MON = { lich: { y: new Date().getFullYear(), m: new Date().getMonth() }, hot: { y: new Date().getFullYear(), m: new Date().getMonth() } };
const monNav = key => { const st = MON[key]; return `<div class="hv-mon"><button onclick="hvMon('${key}',-1)">‹</button><b>📅 Tháng ${st.m + 1} / ${st.y}</b><button onclick="hvMon('${key}',1)">›</button></div>`; };
window.hvMon = (k, s) => { const x = MON[k]; x.m += s; if (x.m < 0) { x.m = 11; x.y--; } if (x.m > 11) { x.m = 0; x.y++; } x.sel = null; render(); };
const LF = { lich: 'all', hot: 'all', bill: 'all' };
const radios = (k, opts) => opts.map(([v, t]) => `<label class="hv-rd"><input type="radio" name="rf_${k}" ${LF[k] === v ? 'checked' : ''} onchange="LF['${k}']='${v}';render()">${t}</label>`).join('');
const kv = (a, b) => `<div class="hv-kv"><span>${a}</span><b>${b}</b></div>`;

/* ---------- 1. Trang chủ ---------- */
const H = {};
H.home = () => {
  const ds = hvAll(x => myDays().map(d => ({ x, d, r: memberInDay(S, d, ME) })));
  const due = ds.reduce((a, y) => a + y.r.due, 0), paid = ds.reduce((a, y) => a + y.r.paid, 0), no = hvAll(x => kyList(x, new Date(2000, 0, 1), D0())).reduce((a, i) => a + i.no, 0);
  const t = D0(); const ky = hvAll(x => kyList(x, new Date(t - 60 * 864e5), new Date(+t + 60 * 864e5))).filter(i => i.st !== 'da').sort((a, b) => a.dt - b.dt);
  const hot = hvAll(x => hotList(x)).filter(h => h.st !== 'dahot' && h.dt >= t).sort((a, b) => (a.st === 'hot' ? 0 : 1) - (b.st === 'hot' ? 0 : 1) || a.dt - b.dt);
  const bills = hvAll(x => billList(x)).filter(b => b.kind !== 'thu').sort((a, b) => b.dt - a.dt).slice(0, 4);
  const h1 = hot[0], tk = dkey(t), homNay = ky.filter(i => dkey(i.dt) === tk).reduce((a, i) => a + i.due - i.paid, 0);
  const duKien = hvAll(x => myDays().filter(d => d.trangThai !== 'ketthuc' && d.loai !== 'hotky1').map(d => { const done = selfDone(d); return memberInDay(S, d, ME).chans.filter(c => !wonKy(S, c)).reduce((a, c) => { const xk = (d.xepKy || []).indexOf(c.stt) + 1; return a + Math.max(0, receiveOf(S, d, xk > done ? xk : Math.min(done + 1, d.soKy), c.id).net); }, 0); })).reduce((a, v) => a + v, 0);
  const sap = [], seen = {}; ky.filter(i => i.st !== 'dang' && (i.st === 'qua' || i.st === 'nay' || i.dt - t <= 7 * 864e5)).forEach(i => { const id = i.x.uid + i.d.id + (i.st === 'sap' || i.st === 'chua' ? 'f' : 'q'); if (seen[id]) { seen[id].them++; seen[id].tong += i.no || i.due - i.paid; return; } seen[id] = Object.assign({}, i, { them: 0, tong: i.no || i.due - i.paid }); sap.push(seen[id]); });
  const ORD = { qua: 0, nay: 1, cho: 2, sap: 3, chua: 4 }; sap.sort((a, b) => ORD[a.st] - ORD[b.st] || a.dt - b.dt); const chay = ds.filter(y => (y.d.trangThai || 'chay') === 'chay').length;
  let left = card('', `<div class="hv-row"><img src="assets/acct_girl.jpg" style="width:72px;height:72px;border-radius:50%;border:3px solid var(--h1);object-fit:cover"><div><div style="font-size:18px;font-weight:900">Hụi viên: <span style="color:var(--h2)">${esc(myName())}</span></div><div style="font-weight:800">📞 ${esc(phoneVN(hvPhone()))} ✅</div></div></div>`)
    + card(`👥 Chủ hụi đang tham gia (${OWN().length})`, (OWN().length > 1 ? `<input class="inp hv-q" placeholder="🔍 Tìm chủ hụi: tên / số điện thoại" oninput="hvLoc(this,'.hv-chu-ls')">` : '') + `<div class="hv-chu-ls">` + hvAll(x => `<div class="hv-it c${x.ci}" data-s="${esc((S.owner.name + ' ' + S.owner.shop + ' ' + (S.owner.phone || '') + ' ' + (S.owner.phone || '').replace(/\D/g, '')).toLowerCase())}" onclick="hvChiChu('${x.uid}')"><span class="av">${OWN_IC[x.ci]}</span><div class="tx"><b>Chủ hụi: ${esc(S.owner.name)}</b><br>🏠 ${esc(S.owner.shop)}<br>📞 ${esc(S.owner.phone || '—')} · Đang tham gia: ${myDays().length} dây</div><span class="ar">›</span></div>`, 1).join('') + '</div>'
      + `<button class="hv-btn o" style="width:100%;margin-top:8px" onclick="hvThemChu()">＋ Thêm chủ hụi</button>` + (hvSelf() ? `<button class="hv-btn w" style="width:100%;margin-top:8px" onclick="hvNhap()">📥 Nhập dây từ app khác</button>` : ''));
  const right = card('📊 Tổng quan tham gia', `<div class="hv-st hv-st6"><div class="s-purple" onclick="go('#/home')"><i>👥</i>Chủ hụi<b>${OWN().length}</b></div><div class="s-pink" onclick="go('#/day')"><i>📚</i>Dây đang chơi<b>${chay}/${ds.length}</b></div><div class="s-orange" onclick="go('#/lich')"><i>📅</i>Đóng hôm nay<b>${money(homNay)}</b></div><div class="s-blue"><i>✅</i>Đã đóng<b>${money(paid)}</b></div><div class="s-red" onclick="LF.lich='qua';go('#/lich')"><i>❗</i>Còn nợ<b>${money(no)}</b></div><div class="s-green" onclick="go('#/hot')"><i>👑</i>Dự kiến hốt<b>≈ ${money(duKien)}</b></div></div><div class="f-note" style="margin:6px 0 0">Tổng phải đóng tới nay ${money(due)} · Dự kiến hốt = tiền nhận nếu các chân sống hốt kỳ tới (dây đấu là ước tính).</div>`)
    + duo(card(`⏰ Sắp đến hạn / quá hạn (${sap.length})`, sap.length ? sap.map(i => `<div class="hv-due ${i.st}" onclick="go('#/lich')"><span><b>${fdate(i.dt).slice(0, 5)}</b> ${tt(KY_TT, i.st)}<br><small>${esc(i.d.ten)} – ${esc(i.x._S.owner.name)} · kỳ ${i.k}${i.them ? ` <b>+${i.them} kỳ nữa</b>` : ''}</small></span><b class="c-red">${i.uoc ? '≤ ' : ''}${money(i.tong)}</b></div>`).slice(0, 6).join('') : '<div class="empty">Không có khoản sắp đến hạn 🎉</div>'),
      card('👑 Lịch hốt hụi sắp tới', h1 ? `<div onclick="go('#/hot')" style="cursor:pointer">${kv('🗓️ Ngày ' + (h1.st === 'hot' ? 'hốt' : 'khui'), fdate(h1.dt) + ' ' + tt(HOT_TT, h1.st))}${kv('💰 Dây', esc(h1.d.ten) + ' – ' + esc(h1.x._S.owner.name))}${kv('🏆 ' + (h1.st === 'hot' ? 'Thứ tự' : 'Kỳ'), pad(h1.k) + '/' + pad(h1.d.soKy) + (h1.tien != null ? ' · ' + money(h1.tien) : ''))}</div>` : '<div class="empty">Chưa có lịch hốt</div>'))
    + card(`🧾 Bill mới nhận (${bills.length})`, bills.map(billItem).join('') || '<div class="empty">Chưa có bill</div>')
    + qk([['📅', 'Lịch<br>đóng tiền', "go('#/lich')"], ['🧾', 'Bill<br>đóng hụi', "LF.bill='all';go('#/bill')"], ['📋', 'Xem chi tiết<br>dây hụi', "go('#/day')"], ['🕘', 'Tra cứu<br>lịch sử đóng', "LF.bill='thu';go('#/bill')"], ['💸', 'Báo đã<br>chuyển khoản', "LF.bill='chua';go('#/bill')"], ['🔔', 'Thêm nhắc vào<br>lịch điện thoại', 'hvLich()']]);
  left = `<div class="hv-pro-bar" onclick="go('#/pro')"><span>👑</span><div><b>Mua PRO App Hụi Viên</b><small>Nhắc lịch đóng tự động · xem chi tiết công nợ</small></div><i>›</i></div>` + left;
  return two(left, right);
};
const billGo = b => b.kind === 'dong' ? `go('#/bill/${b.x.uid}/${encodeURIComponent(b.key)}')` : b.kind === 'giao' ? `go('#/pg/${b.x.uid}/${b.b.id}')` : `go('#/bill/${b.x.uid}/')`;
const billItem = b => `<div class="hv-it" onclick="${billGo(b)}"><span class="av" style="color:${b.kind === 'giao' ? '#e6a100' : '#e53935'};font-size:22px">${b.kind === 'giao' ? '👑' : '🧾'}</span><div class="tx"><b>${BILL_KIND[b.kind]} – ${fdate(b.dt)}</b><br>Chủ hụi: ${esc(b.x._S.owner.name)} – ${esc(b.ten)}</div><div style="text-align:right">${tt(BILL_TT, b.st)}<br><b>${money(Math.abs(b.tien))}</b></div><span class="ar">›</span></div>`;
window.hvLoc = (el, box) => { const q = el.value.trim().toLowerCase(), qd = q.replace(/\D/g, ''); document.querySelectorAll(box + ' > [data-s]').forEach(e => { const s = e.dataset.s; e.style.display = !q || s.includes(q) || (qd.length > 2 && s.includes(qd.replace(/^84/, '0'))) ? '' : 'none'; }); };
window.hvChiChu = uid => { LS('off', OWN().filter(o => o.uid !== uid).map(o => o.uid)); go('#/day'); };
window.hvThemChu = () => hvSelf() ? hvChuForm() : modal(`${cardH('➕', 'Thêm chủ hụi')}<div class="f-note" style="margin:0 0 8px">Chủ hụi chỉ cần lưu <b>đúng số điện thoại của bạn (${esc(phoneVN(hvPhone()))})</b> trong danh sách hụi viên ở App Chủ Hụi. Dây hụi, bill sẽ tự hiện ở đây – không cần nhập tay.</div><button class="hv-btn o" style="width:100%" onclick="hvShareSo()">📤 Gửi số điện thoại cho chủ hụi</button><button class="btn btn-white mt" style="width:100%" onclick="closeModal()">Đóng</button>`);
window.hvShareSo = () => shareText('Số điện thoại App Hụi Viên', `Chào chủ hụi, mình dùng App Hụi Viên với số ${phoneVN(hvPhone())}. Nhờ chủ hụi lưu đúng số này trong danh sách hụi viên để mình xem dây hụi và bill nhé!`);

/* ---------- 2. Dây hụi của tôi ---------- */
const DF = { loai: 'all', tt: 'all' };
const HINH_THUC = { dau: 'Đấu thăm', botham: 'Thăm cố định', xepky: 'Xếp kỳ', thamcd: 'Thăm cố định' };
H.day = (uid, did) => {
  const all = hvAll(x => myDays().map(d => { const cs = memberInDay(S, d, ME).chans, chet = cs.filter(c => wonKy(S, c)).length; return { x, d, song: cs.length - chet, chet, done: selfDone(d) }; }));
  const ttOf = d => d.trangThai === 'ketthuc' ? 'ketthuc' : d.trangThai === 'tamdung' ? 'tamdung' : 'chay';
  const ds = all.filter(y => (DF.loai === 'all' || y.d.loai === DF.loai) && (DF.tt === 'all' || ttOf(y.d) === DF.tt));
  const cur = all.find(y => y.x.uid === uid && y.d.id === did) || ds[0];
  const cnt = (k, v) => all.filter(y => (k === 'loai' ? y.d.loai : ttOf(y.d)) === v).length;
  const chip = (k, v, t) => { const n = v === 'all' ? all.length : cnt(k, v); return n || v === 'all' || DF[k] === v ? `<button class="${DF[k] === v ? 'on' : ''}" onclick="DF.${k}='${v}';render()">${t} <small>${n}</small></button>` : ''; };
  const TT_TAG = { tamdung: '<span class="sh-st vang">⏸ Tạm dừng</span>', ketthuc: '<span class="sh-st xam">🏁 Kết thúc</span>' };
  const left = chuFilter() + card(`📚 Danh sách dây hụi (${ds.length}/${all.length})`, `${hvSelf() ? `<button class="hv-btn day-add" onclick="hvDayForm()">➕ Tạo dây hụi mới</button><button class="hv-btn w" style="width:100%;margin-top:6px" onclick="hvXoaDong()">🧹 Xóa phần đã đóng (để nhập lại)</button>` : ''}<input class="inp hv-q" placeholder="🔍 Tìm tên dây / chủ hụi" oninput="hvLoc(this,'.hv-day-ls')">
      <div class="df-chips">${chip('tt', 'all', 'Tất cả')}${chip('tt', 'chay', '▶️ Đang chơi')}${chip('tt', 'tamdung', '⏸ Tạm dừng')}${chip('tt', 'ketthuc', '🏁 Kết thúc')}</div>
      <div class="df-chips">${chip('loai', 'all', 'Mọi loại')}${chip('loai', 'dau', 'Đấu')}${chip('loai', 'gop', 'Góp')}${chip('loai', 'codinh', 'Xếp kỳ')}${chip('loai', 'botham', 'Thăm CĐ')}${chip('loai', 'hotky1', 'Hốt kỳ 1')}${chip('loai', 'tuychinh', 'Tùy chỉnh')}</div>
      <div class="bg-w"><table class="bg hv-bg"><thead><tr><th class="l">Dây hụi</th><th>Số tiền</th><th>Kỳ</th><th>Của bạn</th><th>Khui tới</th><th>Mãn</th></tr></thead><tbody class="hv-day-ls">${ds.map(y => { ld(y.x); const hom = ymd(new Date()); let kt = ''; for (let k = Math.max(1, y.done); k <= y.d.soKy; k++) { const n = ymd(kyDate(y.d, k)); if (n >= hom) { kt = n; break; } }
        return `<tr class="${y === cur ? 'hl' : ''}" data-s="${esc((y.d.ten + ' ' + y.x._S.owner.name + ' ' + (y.x._S.owner.shop || '')).toLowerCase())}" onclick="window.hvCuon=1;go('#/day/${y.x.uid}/${y.d.id}')" style="cursor:pointer"><td class="l"><span class="n" style="color:${mauDay(y.d)}">${esc(y.d.ten || y.d.ma)}</span>${TT_TAG[ttOf(y.d)] ? ' ' + (ttOf(y.d) === 'tamdung' ? '⏸' : '🏁') : ''}${y.x.self ? ` <span class="ib-t" style="cursor:pointer;background:#fff5f9;border:1px solid #f3a6c4;border-radius:8px;padding:0 4px" onclick="event.stopPropagation();hvDayForm('${y.x.uid}','${y.d.id}')">✏️ Sửa</span>` : ''}<span class="s">${esc(y.x._S.owner.name)} · ${esc(loaiName(y.d))}</span></td><td>${money(y.d.gop)}</td><td>${y.done}/${y.d.soKy}</td><td>${y.song ? `<span class="c-green">${y.song} sống</span>` : ''}${y.song && y.chet ? '<br>' : ''}${y.chet ? `<span class="c-red">${y.chet} chết</span>` : ''}</td><td class="${kt === hom ? 'nay' : ''}">${kt ? fdate(kt).slice(0, 5) + (kt === hom ? ' (nay)' : '') : '–'}</td><td>${fdate(ymd(kyDate(y.d, y.d.soKy))).slice(0, 5)}</td></tr>`; }).join('') || '<tr><td colspan="6" class="empty">Không có dây phù hợp</td></tr>'}</tbody></table></div>`);
  const addBtn = hvSelf() ? `<button class="hv-btn o" style="width:100%;margin-top:8px" onclick="hvDayForm()">➕ Thêm dây hụi</button>` : '';
  if (!cur) return two(left + addBtn, card('', '<div class="empty">Chưa có dây nào</div>' + addBtn));
  ld(cur.x); const d = cur.d, r = memberInDay(S, d, ME), done = selfDone(d), cs = r.chans;
  let conLai = 0; for (let k = done + 1; k <= d.soKy; k++) conLai += cs.reduce((a, c) => a + dueOf(S, d, c, k), 0);
  const t = D0(), kl = kyList(cur.x, new Date(t - 400 * 864e5), new Date(+t + 400 * 864e5)).filter(i => i.d.id === d.id && i.st !== 'da'); const nx = kl.find(i => i.dt >= t) || kl[kl.length - 1];
  const hs = hotList(cur.x).filter(h => h.d.id === d.id); const nh = LS('nhac_' + d.id) !== false; const pct = Math.round(done / d.soKy * 100);
  if (window.hvCuon) { window.hvCuon = 0; setTimeout(() => { const e = document.getElementById('dayCt'); if (e && innerWidth < 900) e.scrollIntoView({ behavior: 'smooth' }); }, 60); }
  const right = `<div id="dayCt"></div><div class="ct-nav"><button onclick="go('#/home')">🏠 Trang chủ</button><button onclick="scrollTo({top:0,behavior:'smooth'})">📚 Danh sách dây</button></div>` + card('📄 Chi tiết dây hụi', `<div class="hv-row" style="flex-wrap:wrap;gap:12px"><span style="font-size:54px">💰</span><div style="flex:1;min-width:170px"><div style="font-size:22px;font-weight:900;color:${mauDay(d)}">${esc(d.ten)}${cur.x.self ? ` <button class="day-pen" title="Sửa dây" onclick="hvDayForm('${cur.x.uid}','${d.id}')">✏️ Sửa</button>${d.loai !== 'hotky1' ? ` <button class="day-pen tt-btn" title="Tất toán / Đóng trước" onclick="hvTatToan('${cur.x.uid}','${d.id}')">💯 Tất toán</button>` : ''}` : ''}</div>${loaiTag(d)}<div style="font-weight:800">👤 Chủ hụi: ${esc(S.owner.name)}</div><div style="font-weight:800">📞 ${esc(S.owner.phone || '—')}</div></div>
      <div style="min-width:170px;font-weight:800"><div>🗓️ Tổng số kỳ: ${d.soKy} kỳ</div><div>✅ Đã khui: ${done} kỳ</div><div>💗 Còn lại: ${d.soKy - done} kỳ</div><div>🦶 Bạn có: ${cs.length} chân (STT ${cs.map(c => c.stt).join(', ')})</div></div>
      <div style="text-align:center;min-width:120px"><div style="font-size:30px">💵</div><b>${gopLabel(d)}:</b><div style="font-size:22px;font-weight:900;color:#d32f2f">${money(d.gop)}</div></div></div>`)
    + (cur.x.self ? (autoKy(d) ? '' : selfViec(cur.x, d)) + soHuiCard(d, cur.x.uid) + selfDayBar(cur.x, d) : '')
    + card('💰 Tình trạng đóng tiền', `<div class="hv-st"><div class="s-green"><i>✅</i>Đã đóng<b>${money(r.paid)}</b></div><div class="s-pink"><i>📅</i>Cần đóng<b>${money(Math.max(0, r.debt))}</b></div><div class="s-blue"><i>⏳</i>Còn lại<b>${money(conLai)}</b></div><div class="s-purple"><i>📊</i>Tiến độ ${pct}%<div class="hv-prog"><i style="width:${pct}%"></i></div></div></div>`)
    + dayInfo(cur.x, d)
    + duo(card('📅 Lịch đóng tiền sắp tới', (nx ? kv('🗓️ Ngày đóng', fdate(nx.dt) + ' ' + tt(KY_TT, nx.st)) + kv('💰 Số tiền', `<span class="c-red">${nx.uoc ? '≤ ' : ''}${money(nx.due - nx.paid)}</span>`) : '<div class="empty">Đã đóng đủ</div>')
        + `<div class="hv-row hv-kv"><span class="hv-sp" style="min-width:0">🔔 Nhắc trước ${hvSet().dong} ngày</span><label class="hv-sw"><input type="checkbox" ${nh ? 'checked' : ''} onchange="LS('nhac_${d.id}',this.checked);toast(this.checked?'🔔 Đã bật nhắc':'🔕 Đã tắt nhắc')"><span></span></label></div>`),
      card('👑 Lịch hốt hụi', hs.map(h => kv('🏆 ' + (h.st === 'dahot' ? 'Ngày hốt' : h.st === 'hot' ? 'Ngày hốt (đã xếp)' : 'Kỳ khui tới'), fdate(h.dt) + ' ' + tt(HOT_TT, h.st)) + kv('💰 Kỳ / tiền', pad(h.k) + '/' + pad(d.soKy) + (h.tien != null ? ' · ' + money(h.tien) : ''))).join('') + kv('🎁 Hình thức', esc(HINH_THUC[hotMode(d)] || loaiName(d)))))
    + (cur.x.self ? '' : soHuiCard(d, ''))
    + qk([['🔍', 'Xem chân<br>của bạn', `hvChan('${cur.x.uid}','${d.id}')`], ['🕘', 'Lịch sử<br>đóng tiền', `hvLs('${cur.x.uid}','${d.id}')`], ['📜', 'Chi tiết<br>dây hụi', `hvCt('${cur.x.uid}','${d.id}')`], ['📝', 'Ghi chú<br>riêng', `hvNote('${d.id}')`], ['🧾', 'Xem bill<br>đóng hụi', `go('#/bill/${cur.x.uid}/')`]]);
  return two(left, right);
};
/* ---------- Thông tin dây · chân của tôi · tiền góp ---------- */
const giaoOf = (d, k) => d.loai === 'gop' ? ngayGiao(d, k) : kyDate(d, k);
const thaoTxt = d => d.thaoDV === 'pt' ? (d.thaoPt || 0) + '% tiền hốt' : d.thaoDV === 'chan' ? money(d.hoaHong || 0) + '/chân' : money(d.hoaHong || 0) + (d.kieuThao === 'ky1' ? ' (thu kỳ 1)' : '/kỳ');
const TT_NAME = { chay: '▶️ Đang hoạt động', tamdung: '⏸ Tạm dừng', ketthuc: '🏁 Đã kết thúc' };
function dayInfo(x, d) { const done = selfDone(d), cs = memberInDay(S, d, ME).chans, hk1 = d.loai === 'hotky1', kt = Math.min(done + 1, d.soKy), g = d.loai === 'gop';
  const tham = thamMD(d), chet = cs.filter(c => wonKy(S, c)), song = cs.filter(c => !wonKy(S, c));
  const info = card('📋 Thông tin dây', kv('🏷️ Tên dây', esc(d.ten)) + kv('👤 Chủ hụi', esc(S.owner.name)) + kv('💵 ' + (hk1 ? 'Góp mỗi ngày' : 'Mệnh giá'), money(d.gop)) + kv(hk1 ? '📆 Số ngày góp' : '🦶 Số chân / số kỳ', hk1 ? d.soKy + ' ngày' : d.soChan + ' chân · ' + d.soKy + ' kỳ') + kv('🔁 Chu kỳ', esc(chuKyName(d)))
    + kv('🎉 Ngày mở hụi', fdate(d.batDau)) + (done < d.soKy ? kv(hk1 ? `🗓️ Ngày góp thứ ${kt}` : `🗓️ Ngày khui kỳ ${pad(kt)}`, fdate(kyDate(d, kt))) + (g ? kv(`💰 Ngày giao tiền kỳ ${pad(kt)}`, fdate(giaoOf(d, kt)) + (d.giaoSau ? ` <small>(sau ${d.giaoSau} ngày)</small>` : ' <small>(cuối chu kỳ)</small>')) : '') : '')
    + (hk1 ? kv('🎁 Thực nhận (ngày đầu)', money(hk1Tong(d) - hk1Thao(d) - (d.tienDan || 0))) + kv('📅 Góp mỗi ngày', money(d.gop) + ' × ' + d.soKy + ' ngày') : kv('💚 Góp kỳ – chân sống', money(d.gop - (dauLike(d) ? 0 : tham)) + (dauLike(d) ? ' − thăm' : '')) + kv('❤️ Góp kỳ – chân chết', money(d.gop))) + kv('✂️ Thảo', hk1 ? money(hk1Thao(d)) + ' (trừ khi nhận)' : thaoTxt(d)) + (d.tienDan ? kv('➖ Tiền dằn', money(d.tienDan)) : '') + kv('🚦 Trạng thái', TT_NAME[d.trangThai || 'chay'] || d.trangThai));
  let tongPhai = 0, toiNay = 0, daGop = 0; cs.forEach(c => { for (let k = 1; k <= d.soKy; k++) { const a = dueOf(S, d, c, k); tongPhai += a; if (k <= done) toiNay += a; } daGop += paidOf(S, c.id); });
  let kyDu = 0; for (let k = 1; k <= done; k++) { const a = cs.reduce((t, c) => t + dueOf(S, d, c, k), 0), b = cs.reduce((t, c) => t + paidOf(S, c.id, k), 0); if (b >= a) kyDu++; }
  const chan = card('🦶 Chân của tôi', kv('🙋 Hụi viên', `<b>${esc(myName())}</b> · ${cs.length} chân`) + kv('💚 Chân sống (chưa hốt)', song.length ? song.length + ' · STT ' + song.map(c => c.stt).join(', ') : '0')
    + kv('❤️ Chân chết (đã hốt)', chet.length ? chet.map(c => `STT ${c.stt} <small>(kỳ ${wonKy(S, c)})</small>`).join(', ') : '0') + kv('✅ Kỳ đã góp đủ', kyDu + ' / ' + done + ' kỳ đã khui') + kv('⏳ Kỳ còn lại', Math.max(0, d.soKy - done) + ' kỳ'));
  const N = lanGopN(d, Math.min(done + 1, d.soKy)), next = done < d.soKy ? cs.reduce((t, c) => t + dueOf(S, d, c, done + 1), 0) : 0, lech = daGop - toiNay;
  const tien = card('💵 Theo dõi tiền góp', (next ? kv(`💰 Phải góp kỳ ${pad(done + 1)}`, money(next) + (dauLike(d) ? ' <small>(tối đa)</small>' : '')) : '') + (N > 1 ? kv('🔢 Số lần góp / kỳ', N + ' lần') + kv('➗ Mỗi lần góp', money(Math.ceil((next || d.gop) / N))) : '')
    + kv('📦 Tổng phải góp cả dây', money(tongPhai) + (dauLike(d) ? ' <small>(tạm tính)</small>' : '')) + kv('✅ Tổng đã góp', `<span class="c-green">${money(daGop)}</span>`) + kv('⏳ Còn phải góp', money(Math.max(0, tongPhai - daGop)))
    + kv(lech < 0 ? '❗ Góp thiếu (tới nay)' : lech > 0 ? '➕ Góp dư / đóng trước' : '⚖️ Tới nay', lech ? `<span class="${lech < 0 ? 'c-red' : 'c-blue'}">${money(Math.abs(lech))}</span>` : '<span class="c-green">Đủ</span>')
    + `<button class="hv-btn w" style="width:100%;margin-top:8px" onclick="hvLs('${x.uid}','${d.id}')">🕘 Lịch sử góp tiền</button>`);
  return duo(info, chan, tien); }
/* ---------- Sổ hụi của dây: từng kỳ ai hốt, thăm, mình đóng bao nhiêu + lời/lỗ ---------- */
const autoKy = d => d.loai !== 'hotky1' && !dauLike(d) && ['xepky', 'botham'].includes(hotMode(d)); // xếp kỳ + thăm cố định: tự khui theo lịch, không cần ghi kết quả
const selfDone = (d, D) => { const t = D ? d0(D) : D0(), qua = D && t < D0(); let n = 0; for (let k = 1; k <= d.soKy; k++) if (d0(kyDate(d, k)) <= t) n = k; // D: tính tới ngày chọn (phiếu theo ngày)
  if (d.loai === 'hotky1' || autoKy(d)) return qua ? n : Math.max(n, d.loai === 'hotky1' ? 0 : doneKy(S, d)); return qua ? Math.min(n, doneKy(S, d)) : doneKy(S, d); };
function soHui(d) { const r = memberInDay(S, d, ME), cs = r.chans, my = new Set(cs.map(c => c.id)), done = selfDone(d), all = daysChans(S, d.id), hk1 = d.loai === 'hotky1';
  const rows = []; for (let k = 1; k <= d.soKy; k++) { const ky = kyOf(S, d.id, k), c = ky ? all.find(x => x.id === ky.chanId) : cs.find(x => wonP(S, x) === k), mine = c && my.has(c.id);
    const due = cs.reduce((a, x) => a + dueOf(S, d, x, k), 0), paid = cs.reduce((a, x) => a + paidOf(S, x.id, k), 0);
    const rc = c && !hk1 ? receiveOf(S, d, k, c.id) : null, nhan = rc ? rc.net : null;
    const qua = d0(kyDate(d, k)) <= D0(); // ngày khui đã qua (dù chưa ghi kết quả)
    const st = mine ? ['👑 Hốt', 'hot'] : k > done && !qua ? (paid >= due && due ? ['Đóng trước', 'xanh'] : ['Chưa tới', 'xam']) : !due ? ['—', 'xam'] : paid >= due ? ['Đã đóng', 'xanh'] : paid ? ['Còn ' + money(due - paid), 'do'] : ['Chưa đóng', 'do'];
    rows.push({ k, ky, c, mine, due, paid, nhan, rc, st, uoc: k > done && !hk1 && dauLike(d) && cs.some(c => !wonKy(S, c)) }); }
  return { cs, done, rows, hk1 };
}
function soHuiCard(d, su) { const { cs, done, rows, hk1 } = soHui(d), g = d.loai === 'gop';
  const tb = `<div class="hv-scroll sh-wrap"><table class="hv-tb sh-tb"><tr>${su && !hk1 ? '<th>☑</th>' : ''}<th>Kỳ</th><th>${g ? 'Ngày góp' : 'Khui'}</th>${g ? '<th class="o">Giao</th>' : ''}<th>Người hốt</th><th class="r o">Thăm</th><th class="r o">Tiền hốt</th>${hk1 ? '' : '<th class="r o">Thảo</th>'}<th class="r">Thực nhận</th><th class="r">Bạn đóng</th>${g && lanGopN(d) > 1 ? '<th>Đã góp</th>' : ''}<th>Tình trạng</th></tr>${rows.map(x => `<tr class="${x.mine ? 'sh-me' : x.k === done + 1 ? 'sh-now' : x.k > done ? 'sh-fut' : ''}${su && !hk1 ? ' sh-click' : ''}" ${su && !hk1 ? `onclick="hvPhieu('${su}','${d.id}',${x.k})"` : ''}>${su && !hk1 ? `<td>${!x.mine && x.due > x.paid ? `<input type="checkbox" class="sh-ck" data-k="${x.k}" data-t="${x.due - x.paid}" onclick="event.stopPropagation()" onchange="hvShTong()">` : x.mine ? '👑' : x.due && x.paid >= x.due ? '✅' : ''}</td>` : ''}<td><b>${pad(x.k)}</b></td><td>${fdate(kyDate(d, x.k)).slice(0, 5)}${g && lanGopN(d, x.k) > 1 ? `<small class="sh-den">–${fdate(lanNgay(d, x.k, lanGopN(d, x.k))).slice(0, 5)}</small>` : ''}</td>${g ? `<td class="o">${fdate(giaoOf(d, x.k)).slice(0, 5)}</td>` : ''}<td>${hk1 && x.k === 1 ? '<b class="c-red">👑 Bạn nhận hụi</b>' : x.ky ? (x.mine ? `<b class="c-red">👑 Bạn (C${x.c.stt})</b>` : `Chân ${x.c ? x.c.stt : '?'}`) : x.k === done + 1 ? '<i class="c-blue">Kỳ tới</i>' : '—'}</td><td class="r o">${x.ky ? money(x.ky.tham || 0) : ''}</td><td class="r o">${x.rc ? money(x.rc.total) : ''}</td>${hk1 ? '' : `<td class="r o">${x.rc && (x.rc.hoaHong + x.rc.dan) ? '−' + money(x.rc.hoaHong + x.rc.dan) : ''}</td>`}<td class="r"><b>${x.nhan != null ? money(x.nhan) : ''}</b></td><td class="r"><b>${x.due ? (x.uoc ? '≤ ' : '') + money(x.due) : '0'}</b></td>${g && lanGopN(d) > 1 ? `<td>${x.due && !x.mine ? lanDoneN(x.due, lanGopN(d, x.k), x.paid) + '/' + lanGopN(d, x.k) : ''}</td>` : ''}<td><span class="sh-st ${x.st[1]}">${x.st[0]}</span></td></tr>`).join('')}</table></div>
  ${su && !hk1 ? `<button class="hv-btn o sh-gop" id="shGop" style="width:100%;margin-top:8px" disabled onclick="hvGopKy('${su}','${d.id}')">☑ Tích chọn kỳ để góp</button><button class="hv-btn w" style="width:100%;margin-top:6px" onclick="hvLs('${su}','${d.id}')">🕘 Lịch sử đóng tiền (xem / bỏ)</button>` : ''}
  <div class="hv-lg"><span><i class="sh-dot me"></i> Kỳ bạn hốt</span><span><i class="sh-dot now"></i> Kỳ tới</span><span>Tên hụi viên khác được ẩn, chỉ hiện số chân</span>${su && !hk1 ? '<span>👆 Bấm vào 1 kỳ để đóng tiền / xem phiếu</span>' : ''}</div>`;
  const ll = cs.map(c => { const w = wonKy(S, c); let tong = 0; for (let k = 1; k <= d.soKy; k++) tong += dueOf(S, d, c, k); const da = paidOf(S, c.id);
    if (hk1) { const nhan = hk1Tong(d) - hk1Thao(d) - (d.tienDan || 0), lai = nhan - tong; return `<div class="sh-ll chet"><b>Chân ${c.stt} · <span class="c-red">Hốt kỳ 1 (nhận ngày ${fdate(d.batDau)})</span></b><div>Tiền hụi: (${money(d.gop)} − thăm ${money(d.thamCD || 0)}) × ${d.soKy} ngày = <b>${money(hk1Tong(d))}</b></div>${hk1Thao(d) ? `<div>Trừ thảo: <b class="c-red">−${money(hk1Thao(d))}</b></div>` : ''}${d.tienDan ? `<div>Trừ tiền dằn: <b class="c-red">−${money(d.tienDan)}</b></div>` : ''}<div>Thực nhận: <b class="c-green">${money(nhan)}</b></div><div>Tổng phải đóng: ${money(d.gop)} × ${d.soKy} ngày = <b>${money(tong)}</b> (đã đóng ${money(da)}, còn ${money(Math.max(0, tong - da))})</div><div>${lai >= 0 ? 'Lời' : 'Lỗ'}: <b class="${lai >= 0 ? 'c-green' : 'c-red'}">${money(Math.abs(lai))}</b></div></div>`; }
    if (!w) { const daDong = rows.filter(x => x.k <= done).reduce((a, x) => a + dueOf(S, d, c, x.k), 0); return `<div class="sh-ll song"><b>Chân ${c.stt} · <span class="c-green">Hụi sống</span></b><div>Đã góp tới kỳ ${done}: <b>${money(daDong)}</b> (đã đóng ${money(da)})</div><div>Nếu hốt kỳ tới (${pad(done + 1)}) dự kiến nhận khoảng: <b class="c-blue">${money(receiveOf(S, d, done + 1, c.id).net)}</b></div><small>Lời/lỗ chốt khi bạn hốt – thăm càng cao, người hốt sau càng lời.</small></div>`; }
    const nhan = receiveOf(S, d, w, c.id).net, lai = nhan - tong; return `<div class="sh-ll chet"><b>Chân ${c.stt} · <span class="c-red">Hụi chết (hốt kỳ ${w})</span></b><div>Tiền hốt nhận: <b class="c-green">${money(nhan)}</b></div><div>Tổng phải đóng cả dây: <b>${money(tong)}</b> (đã đóng ${money(da)}, còn ${money(Math.max(0, tong - da))})</div><div>${lai >= 0 ? 'Lời' : 'Lỗ'}: <b class="${lai >= 0 ? 'c-green' : 'c-red'}">${money(Math.abs(lai))}</b></div></div>`; }).join('');
  return card('📖 Sổ hụi dây – từng kỳ', tb) + card('📈 Lời / lỗ của bạn', ll || '<div class="empty">Chưa có chân</div>');
}
window.hvChan = (uid, did) => { ldU(uid); const d = day(did), all = daysChans(S, did);
  modal(`${cardH('🦶', 'Chân của bạn – ' + esc(d.ten))}<div class="f-note" style="margin:0 0 6px">Dây có ${all.length} chân · ${all.filter(c => wonKy(S, c)).length} chân đã hốt. Tên hụi viên khác được ẩn.</div>${memberInDay(S, d, ME).chans.map(c => { const w = wonKy(S, c), st = chanStats(S, d, c); return `<div class="pay-line"><span><b>Chân ${c.stt}</b> · ${w ? `<span class="c-red">chết – hốt kỳ ${w}</span>` : '<span class="c-green">sống</span>'}<br><small>Đã đóng ${money(st.paid)}${st.debt > 0 ? ' · nợ ' + money(st.debt) : ''}</small></span><b>${w ? 'Âm ' + money(st.am) : 'Dương ' + money(st.duong)}</b></div>`; }).join('')}<button class="btn btn-white mt" style="width:100%" onclick="closeModal()">Đóng</button>`); };
window.hvLs = (uid, did) => { ldU(uid); const d = day(did), my = new Set(memberInDay(S, d, ME).chans.map(c => c.id));
  const ps = S.pays.filter(p => p.dayId === did && my.has(p.chanId)).sort((a, b) => new Date(b.t) - new Date(a.t));
  modal(`${cardH('🕘', 'Lịch sử đóng – ' + esc(d.ten))}${ps.map(p => `<div class="pay-line"><span>Kỳ ${p.k} · chân ${S.chans.find(c => c.id === p.chanId).stt}<br><small>Ghi lúc ${fdate(p.t)} ${new Date(p.t).toTimeString().slice(0, 5)} · ${p.method === 'ck' ? 'Chuyển khoản' : 'Tiền mặt'}</small><br><small class="c-blue">Từ: ${esc(lsNguon(p.note))}</small></span><span style="text-align:right"><b class="c-green">${money(p.amount)}</b>${isSelf(uid) ? `<br><button class="btn-sm" onclick="hvLsXoa('${uid}','${did}','${p.id}')">↩ Bỏ</button>` : ''}</span></div>`).join('') || '<div class="empty">Chưa có</div>'}${ps.length > 1 && isSelf(uid) ? `<button class="btn btn-white mt" style="width:100%;color:#d32f2f" onclick="hvLsXoa('${uid}','${did}','*')">↩ Bỏ hết tiền đóng của dây này</button>` : ''}<button class="btn btn-white mt" style="width:100%" onclick="closeModal()">Đóng</button>`); };
const lsNguon = n => ({ 'Bill ngày': 'Nút «Tổng phải đóng» ở Bill ngày', 'Góp kỳ': 'Tích chọn kỳ để góp', 'Tự ghi': 'Đánh dấu đã đóng / ghi kỳ', 'Tất toán': 'Tất toán', 'Đóng trước': 'Đóng trước' })[n] || n || 'Phiếu đóng tiền';
window.hvLsXoa = (uid, did, pid) => askConfirm(pid === '*' ? 'Bỏ HẾT tiền đã đóng của dây này?' : 'Bỏ khoản đã đóng này?', () => selfEdit(uid, s => { const my = new Set(s.chans.filter(c => c.dayId === did && c.memberId === 'me').map(c => c.id)); s.pays = s.pays.filter(p => !(p.dayId === did && my.has(p.chanId) && (pid === '*' || p.id === pid))); setTimeout(() => { document.querySelectorAll('.modal-bg').forEach(e => e.remove()); hvLs(uid, did); }, 0); }, '↩ Đã bỏ'));
window.hvCt = (uid, did) => { ldU(uid); const d = day(did);
  modal(`${cardH('📜', esc(d.ten))}${kv('Loại', esc(loaiName(d)))}${kv('Chu kỳ', esc(chuKyName(d)))}${kv('Mở hụi', fdate(d.batDau) + ' · ' + esc((d.gioKhui || []).join(', ')))}${kv('Số chân / kỳ', d.soChan + ' / ' + d.soKy)}${kv(gopLabel(d), money(d.gop))}${kv('Thảo', money(thaoChan(d)))}${d.gioChot ? kv('Giờ chốt', d.gioChot) : ''}${d.quyDinh ? `<div class="f-note"><b>📜 Nội quy:</b><br>${esc(d.quyDinh).replace(/\n/g, '<br>')}</div>` : ''}<button class="btn btn-white mt" style="width:100%" onclick="closeModal()">Đóng</button>`); };
window.hvNote = did => { const m = modal(`${cardH('📝', 'Ghi chú riêng')}<div class="f-note" style="margin:0 0 6px">Chỉ mình bạn thấy, chủ hụi không xem được.</div><textarea class="inp" id="hvNt" rows="5">${esc(LS('note_' + did) || '')}</textarea><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="hvNtOk">✔ Lưu</button></div>`);
  $('#hvNtOk', m).onclick = () => { LS('note_' + did, $('#hvNt', m).value); m.remove(); toast('✔ Đã lưu ghi chú'); }; };

/* ---------- 3. Lịch đóng tiền ---------- */
H.lich = () => { const st = MON.lich, f = new Date(st.y, st.m, 1), l = new Date(st.y, st.m + 1, 0, 23, 59);
  const all = hvAll(x => kyList(x, f, l)).sort((a, b) => a.dt - b.dt); let ky = all;
  if (LF.lich === 'sap') ky = ky.filter(i => ['sap', 'nay', 'chua', 'cho', 'dang'].includes(i.st)); if (LF.lich === 'qua') ky = ky.filter(i => i.st === 'qua');
  const mk = {}; ky.forEach(i => (mk[dkey(i.dt)] = mk[dkey(i.dt)] || []).push(i.st));
  const show = st.sel ? ky.filter(i => dkey(i.dt) === st.sel) : ky; const t = D0(); const gan = all.filter(i => i.st !== 'da' && i.dt >= t)[0] || all.filter(i => i.st !== 'da')[0];
  const sum = (a, fn) => a.reduce((x, i) => x + fn(i), 0);
  const left = chuFilter() + card('🔽 Lọc hiển thị', radios('lich', [['all', 'Tất cả lịch đóng'], ['sap', 'Chỉ dây sắp đến hạn'], ['qua', 'Chỉ dây quá hạn']]));
  const right = duo(card('', monNav('lich') + cal(st.y, st.m, mk, st.sel, 'hvSelL') + `<div class="hv-lg"><span><i class="dt-nay"></i>Hạn hôm nay</span><span><i class="dt-sap"></i>Sắp / chưa đến hạn</span><span><i class="dt-da"></i>Đã đóng</span><span><i class="dt-qua"></i>Quá hạn</span></div>`),
      `<div class="hv-col">${card(`📊 Tổng quan tháng ${st.m + 1}`, kv('💰 Tổng phải đóng', `<span class="c-red">${money(sum(all, i => i.due))}</span>`) + kv('✅ Đã đóng', `<span class="c-green">${money(sum(all, i => i.paid))}</span>`) + kv('❗ Còn nợ', `<span class="c-red">${money(sum(all.filter(i => i.dt <= new Date()), i => i.due - i.paid))}</span>`))}
      ${card('📅 Lịch gần nhất', gan ? kv('Ngày đóng', fdate(gan.dt)) + kv('Dây', esc(gan.d.ten) + ' – ' + esc(gan.x._S.owner.name)) + kv('Số tiền', `<span class="c-red">${money(gan.due - gan.paid)}</span>`) : '<div class="empty">Không có</div>')}<button class="hv-btn" style="width:100%" onclick="hvLich()">🔔 Nhắc đóng tiền (thêm vào lịch)</button></div>`)
    + card(`📄 Chi tiết lịch đóng ${st.sel ? 'ngày ' + fdate(st.sel + 'T00:00') : 'trong tháng'} (${show.length})${st.sel ? ` <a style="color:#fff;cursor:pointer" onclick="MON.lich.sel=null;render()">✖</a>` : ''}`, `<div class="hv-scroll"><table class="hv-tb"><tr><th>Ngày đóng</th><th>Dây hụi</th><th>Chủ hụi</th><th>Kỳ</th><th class="r">Số tiền</th><th>Trạng thái</th></tr>${show.map(i => `<tr onclick="go('#/bill/${i.x.uid}/')"><td>🗓️ ${fdate(i.dt)}</td><td style="color:${mauDay(i.d)}">${esc(i.d.ten)}</td><td>${chuChip(i.x)}</td><td>${i.k}/${i.d.soKy}</td><td class="r">${i.uoc ? '≤ ' : ''}${money(i.st === 'da' ? i.due : i.due - i.paid)}</td><td>${tt(KY_TT, i.st)}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">Không có lịch</td></tr>'}</table></div>`)
    + qk([['➕', 'Thêm lịch đóng<br>vào điện thoại', 'hvLich()'], ['🔄', 'Đồng bộ từ<br>chủ hụi', "toast('🔄 Dữ liệu tự cập nhật khi chủ hụi thay đổi')"], ['📋', 'Xem theo<br>dây hụi', "go('#/day')"], ['🧾', 'Bill<br>cần đóng', "LF.bill='chua';go('#/bill')"]]);
  return two(left, right); };
window.hvSelL = k => { MON.lich.sel = MON.lich.sel === k ? null : k; render(); };

/* ---------- 4. Lịch hốt hụi ---------- */
H.hot = () => { const st = MON.hot, f = new Date(st.y, st.m, 1), l = new Date(st.y, st.m + 1, 0, 23, 59);
  const all = hvAll(x => hotList(x)); const ls = LF.hot === 'all' ? all : all.filter(h => LF.hot === 'sap' ? h.st !== 'dahot' : LF.hot === 'da' ? h.st === 'dahot' : doneKy(h.x._S, h.d) >= h.d.soKy);
  const inM = ls.filter(h => h.dt >= f && h.dt <= l).sort((a, b) => a.dt - b.dt); const mk = {}; inM.forEach(h => (mk[dkey(h.dt)] = mk[dkey(h.dt)] || []).push(h.st));
  const show = st.sel ? inM.filter(h => dkey(h.dt) === st.sel) : inM; const t = D0(); const nx = all.filter(h => h.st === 'hot' && h.dt >= t).sort((a, b) => a.dt - b.dt)[0] || all.filter(h => h.st === 'cothe').sort((a, b) => a.dt - b.dt)[0];
  const nDay = fn => new Set(all.filter(fn).map(h => h.x.uid + h.d.id)).size;
  const left = chuFilter() + card('🔽 Lọc hiển thị', radios('hot', [['all', 'Tất cả lịch hốt'], ['sap', 'Chỉ sắp hốt / kỳ khui tới'], ['da', 'Chỉ đã hốt'], ['xong', 'Chỉ dây đã kết thúc']]));
  const right = duo(card('', monNav('hot') + cal(st.y, st.m, mk, st.sel, 'hvSelH') + `<div class="hv-lg"><span><i class="dt-hot"></i>Sắp hốt (đã xếp)</span><span><i class="dt-sap"></i>Kỳ khui – có thể hốt</span><span><i class="dt-da"></i>Đã hốt</span></div>`),
      `<div class="hv-col">${card('👑 Thông tin hốt sắp tới', nx ? `<div style="font-size:18px;font-weight:900;color:${mauDay(nx.d)}">💰 ${esc(nx.d.ten)}</div>${kv('👤 Chủ hụi', esc(nx.x._S.owner.name))}${kv('🗓️ ' + (nx.st === 'hot' ? 'Ngày hốt' : 'Ngày khui'), fdate(nx.dt))}${kv('🏆 Thứ tự', pad(nx.k) + '/' + pad(nx.d.soKy))}${kv('💰 Số tiền hốt', `<span class="c-red">${nx.tien != null ? '~' + money(nx.tien) : dauLike(nx.d) ? 'Đấu thăm – biết khi khui' : 'Quay / đăng ký'}</span>`)}` : '<div class="empty">Chưa có lịch hốt</div>')}
      ${card('📊 Tổng quan hốt hụi', `<div class="hv-st"><div class="s-green"><i>✅</i>Đã hốt<b>${nDay(h => h.st === 'dahot')} dây</b></div><div class="s-pink"><i>⏳</i>Sắp hốt<b>${nDay(h => h.st === 'hot')} dây</b></div><div class="s-blue"><i>🔄</i>Còn chân sống<b>${nDay(h => h.st !== 'dahot')} dây</b></div></div>`)}</div>`)
    + card(`📄 Danh sách lịch hốt ${st.sel ? 'ngày ' + fdate(st.sel + 'T00:00') : 'trong tháng'} (${show.length})`, `<div class="hv-scroll"><table class="hv-tb"><tr><th>Ngày</th><th>Dây hụi</th><th>Chủ hụi</th><th>Thứ tự</th><th class="r">Số tiền hốt</th><th>Trạng thái</th></tr>${show.map(h => `<tr onclick="go('#/day/${h.x.uid}/${h.d.id}')"><td>🗓️ ${fdate(h.dt)}</td><td style="color:${mauDay(h.d)}">${esc(h.d.ten)}</td><td>${chuChip(h.x)}</td><td>${pad(h.k)}/${pad(h.d.soKy)}</td><td class="r">${h.tien != null ? money(h.tien) : '—'}</td><td>${tt(HOT_TT, h.st)}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">Không có trong tháng này</td></tr>'}</table></div>`)
    + qk([['👑', 'Kết quả hốt<br>& phiếu giao', "LF.bill='giao';go('#/bill')"], ['📋', 'Chi tiết<br>dây hụi', "go('#/day')"], ['🔔', 'Thêm nhắc<br>vào lịch', 'hvLich()']]);
  return two(left, right); };
window.hvSelH = k => { MON.hot.sel = MON.hot.sel === k ? null : k; render(); };

/* ---------- 5. Bill / Phiếu thu ---------- */
const PICK = new Set(); let BSEL = '';
H.bill = (uid, key) => { if (hvSelf()) { DONG.tab = 'bill'; return H.dong(); }
  if (uid) { const x = OWN().find(o => o.uid === uid); if (x) { ld(x); if (key) billSel[ME] = decodeURIComponent(key);
    return `<div class="hv-main"><div class="hv-col">${card('', `<div class="hv-row" style="flex-wrap:wrap;gap:8px"><button class="hv-btn w" onclick="go('#/bill')">← Danh sách bill</button><span class="hv-sp"></span><button class="hv-btn g" onclick="hvBaoCK('${uid}')">💸 Báo đã chuyển khoản</button></div>`)}<div class="hv-card bill">${R.bill(ME)}</div></div></div>`; } }
  const all = hvAll(x => billList(x)).sort((a, b) => b.dt - a.dt); const f = LF.bill;
  const ls = all.filter(b => f === 'all' || b.kind === f || (f === 'chua' && b.st === 'chua'));
  const cur = ls.find(b => b.code + b.x.uid === BSEL) || ls[0]; const pick = all.filter(b => PICK.has(b.code + b.x.uid) && b.st === 'chua');
  const left = chuFilter(x => billList(x).length + ' bill') + card('🔽 Lọc bill / phiếu thu', radios('bill', [['all', 'Tất cả'], ['chua', 'Chỉ bill chưa đóng'], ['dong', 'Bill đóng tiền'], ['thu', 'Phiếu thu (đã đóng)'], ['giao', 'Phiếu giao hụi (hốt)']]));
  const tbl = card(`🧾 Danh sách bill / phiếu thu (${ls.length})`, `<div class="hv-row" style="margin:-2px 0 8px;flex-wrap:wrap;gap:6px"><button class="hv-btn w" style="font-size:13px;padding:5px 12px" onclick="hvPickAll(1)">☑ Chọn tất cả chưa đóng</button><button class="hv-btn w" style="font-size:13px;padding:5px 12px" onclick="hvPickAll(0)">☐ Bỏ chọn</button></div>
    <div class="hv-scroll"><table class="hv-tb"><tr><th></th><th>Mã bill</th><th>Ngày</th><th>Dây hụi</th><th>Chủ hụi</th><th>Nội dung</th><th class="r">Số tiền</th><th>Trạng thái</th></tr>${ls.map(b => { const id = b.code + b.x.uid; return `<tr class="${cur === b ? 'ck' : ''}" onclick="BSEL='${id}';render()"><td onclick="event.stopPropagation()">${b.st === 'chua' ? `<input type="checkbox" style="width:20px;height:20px;accent-color:#2e7d32" ${PICK.has(id) ? 'checked' : ''} onchange="PICK.has('${id}')?PICK.delete('${id}'):PICK.add('${id}');render()">` : ''}</td><td>${b.kind === 'giao' ? '👑' : '🧾'} ${esc(b.code)}</td><td>${fdate(b.dt)}</td><td style="max-width:180px;overflow:hidden;text-overflow:ellipsis">${esc(b.ten)}</td><td>${chuChip(b.x)}</td><td>${esc(b.nd)}</td><td class="r">${money(Math.abs(b.tien))}</td><td>${tt(BILL_TT, b.st)}</td></tr>`; }).join('') || '<tr><td colspan="8" class="empty">Không có</td></tr>'}</table></div>
    <div class="hv-row" style="flex-wrap:wrap;gap:8px;margin-top:10px"><div class="hv-card" style="padding:6px 12px;font-weight:800">✅ Đã chọn: <b class="c-red">${pick.length}</b> bill · Tổng tiền: <b class="c-red" style="font-size:18px">${money(pick.reduce((a, b) => a + b.tien, 0))}</b></div><span class="hv-sp"></span><button class="hv-btn" onclick="hvThanhToan()">💳 Thanh toán đã chọn</button></div>`);
  const det = cur ? card('📄 Chi tiết bill / phiếu thu', `<div style="text-align:center;font-weight:900;font-size:19px;color:var(--h2)">${cur.kind === 'giao' ? '👑 PHIẾU GIAO HỤI' : cur.kind === 'thu' ? '🌸 PHIẾU THU' : '🌸 PHIẾU ĐÓNG HỤI'}</div><div style="text-align:center;font-weight:800">Chủ hụi: <span style="color:#c2185b">${esc(cur.x._S.owner.name)}</span> · 📞 ${esc(cur.x._S.owner.phone || '')}</div>
    ${kv('Mã bill', esc(cur.code))}${kv('Dây hụi', esc(cur.ten))}${kv('Nội dung', esc(cur.nd))}${kv('Ngày', fdate(cur.dt))}${kv('Số tiền', `<span class="c-red" style="font-size:18px">${money(Math.abs(cur.tien))}</span>`)}${kv('Trạng thái', tt(BILL_TT, cur.st))}
    <div style="text-align:center;font-weight:800;color:#c2185b;margin-top:6px">💗 Cảm ơn bạn đã tham gia! 💗</div>`) : '';
  const fn = cur ? card('⚙️ Chức năng', qk([['👁️', 'Xem bill', billGo(cur)], ['🖼️', 'Lưu hình /<br>Chia sẻ', cur.kind === 'giao' ? billGo(cur) : `hvHinh('${cur.x.uid}','${cur.kind === 'dong' ? encodeURIComponent(cur.key) : ''}')`], ...(cur.st === 'chua' ? [['💸', 'Báo đã<br>chuyển khoản', `hvBaoCK('${cur.x.uid}')`]] : [])])) : '';
  const sum = card('📊 Tổng quan bill', kv('🧾 Tổng số bill', all.length) + kv('❗ Cần đóng', `<span class="c-red">${money(all.filter(b => b.st === 'chua').reduce((a, b) => a + b.tien, 0))}</span>`) + kv('✅ Tổng tiền đã đóng', `<span class="c-green">${money(all.filter(b => b.kind === 'thu').reduce((a, b) => a + b.tien, 0))}</span>`) + kv('🏆 Tổng tiền đã hốt', money(all.filter(b => b.kind === 'giao' && b.st !== 'huy').reduce((a, b) => a + b.tien, 0))));
  return two(left, tbl + duo(det, `<div class="hv-col">${fn}${sum}</div>`));
};
window.hvPickAll = on => { PICK.clear(); if (on) hvAll(x => billList(x)).filter(b => b.st === 'chua').forEach(b => PICK.add(b.code + b.x.uid)); render(); };
window.hvHinh = (uid, key) => { go('#/bill/' + uid + '/' + key); setTimeout(() => { ldU(uid); guiBill(ME); }, 500); };
window.hvThanhToan = () => { const pick = hvAll(x => billList(x)).filter(b => PICK.has(b.code + b.x.uid) && b.st === 'chua'); if (!pick.length) return toast('⚠️ Chọn bill chưa đóng để thanh toán');
  const by = {}; pick.forEach(b => { const k = b.x.uid + '|' + b.g.bank.id; (by[k] = by[k] || { x: b.x, bank: b.g.bank, ls: [] }).ls.push(b); });
  const gs = Object.values(by), tong = pick.reduce((a, b) => a + b.tien, 0);
  const m = modal(`${cardH('🏦', 'Tổng hợp thanh toán theo ngân hàng')}${gs.map(g => `<div class="hv-pay c${g.x.ci}"><div style="flex:1;min-width:0"><b>Chủ hụi: ${esc(g.x._S.owner.name)} (${g.ls.length} bill)</b><br>Tổng tiền: <b class="c-red" style="font-size:18px">${money(g.ls.reduce((a, b) => a + b.tien, 0))}</b><br><small>🏦 ${esc(g.bank.bank)} · STK: <b>${esc(g.bank.no)}</b> · ${esc(g.bank.holder || '')}</small><br><small>Nội dung: <b>${esc(myName().toUpperCase())} ${g.ls.map(b => b.code).join(' ')}</b></small></div><div class="hv-qr">${g.bank.qr ? qrHtml(g.bank, 84) : `<button class="btn btn-white btn-sm" onclick="closeModal();go('#/bill/${g.x.uid}/${encodeURIComponent(g.ls[0].key)}')">Mở QR</button>`}</div></div>`).join('')}
    ${kv('Tổng cộng: ' + pick.length + ' bill', `<span class="c-red" style="font-size:20px">${money(tong)}</span>`)}
    <div class="f-note">Chuyển khoản theo từng tài khoản ở trên, rồi bấm "Đã chuyển khoản" để báo cho chủ hụi kiểm tra.</div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Để sau</button><button class="btn btn-green" id="ttOk">💸 Đã chuyển khoản</button></div>`);
  $('#ttOk', m).onclick = async () => { for (const g of gs) { const tien = g.ls.reduce((a, b) => a + b.tien, 0); if (!await hvAct(g.x.uid, { type: 'ck', tien, note: 'Bill ' + g.ls.map(b => b.code).join(', ') })) return; ld(g.x); g.ls.forEach(b => LS(baoKey(g.x.uid, ME, b.key), { t: Date.now(), net: b.g.net, tien: b.tien })); }
    PICK.clear(); m.remove(); render(); toast('📨 Đã báo ' + gs.length + ' chủ hụi'); }; };

/* ---------- Phiếu giao hụi ---------- */
H.pg = (uid, bid) => { const x = OWN().find(o => o.uid === uid); if (!x) return H.home(); ld(x); const b = (S.bills || []).find(y => y.id === bid); if (b && hvDaNhan(b.id) && !b.xnNhan) b.xnNhan = new Date(hvDaNhan(b.id)).toISOString();
  return `<div class="hv-main"><div class="hv-col"><div class="hv-card bill">${R.phieu(bid)}</div></div></div>`; };

/* ---------- 7. Thông báo ---------- */
const NT_C = { dong: ['#e91e63', 'Nhắc đóng tiền'], hot: ['#43a047', 'Nhắc hốt hụi'], chu: ['#1e88e5', 'Thông báo từ chủ hụi'], he: ['#ff9800', 'Thông báo hệ thống'] };
let NTF = 'all';
const selN = (k, v) => `<select class="inp" style="width:auto;padding:2px 6px" onchange="hvSetK('${k}',+this.value)">${[0, 1, 2, 3].map(n => `<option value="${n}" ${v === n ? 'selected' : ''}>${n ? n + ' ngày' : 'Đúng ngày'}</option>`).join('')}</select>`;
const swK = (k, v, dis) => `<label class="hv-sw"><input type="checkbox" ${v ? 'checked' : ''} ${dis ? 'disabled' : ''} onchange="hvSetK('${k}',this.checked)"><span></span></label>`;
const setRow = (t, c) => `<div class="hv-row hv-kv"><span class="hv-sp" style="min-width:0">${t}</span>${c}</div>`;
H.tb = () => { const all = hvNoti(), rd = hvRead(), s = hvSet(); const ls = NTF === 'all' ? all : all.filter(n => n.ty === NTF);
  const left = card('🔔 Loại thông báo', [['all', 'Tất cả thông báo', 'c4']].concat(Object.entries(NT_C).map(([k, v], i) => [k, v[1], 'c' + [0, 2, 1, 4][i]])).map(([k, t, c]) => `<label class="hv-ck ${c}"><input type="radio" name="ntf" ${NTF === k ? 'checked' : ''} onchange="NTF='${k}';render()"><span class="hv-sp">${t}</span>(${k === 'all' ? all.length : all.filter(n => n.ty === k).length})</label>`).join(''))
    + card('⚙️ Cài đặt nhắc hạn', setRow('✔ Nhắc trước hạn đóng', selN('dong', s.dong)) + setRow('✔ Nhắc trước hạn hốt', selN('hot', s.hot)) + setRow('🔔 Nhận thông báo trên App', swK('app', s.app)) + setRow('🧾 Thông báo phiếu / bill mới', swK('bill', s.bill)) + setRow('📲 Thông báo đẩy (khi tắt app)<br><small style="color:#999">Sắp có – chờ bật trên máy chủ</small>', swK('push', false, 1)));
  const t = D0(), up = hvAll(x => kyList(x, t, new Date(+t + 14 * 864e5))).filter(i => i.st !== 'da').map(i => ({ dt: i.dt, nd: 'Đến hạn đóng tiền', d: i.d, x: i.x, tien: i.due - i.paid })).concat(hvAll(x => hotList(x)).filter(h => h.st === 'hot' && h.dt >= t && h.dt - t < 30 * 864e5).map(h => ({ dt: h.dt, nd: 'Đến ngày hốt hụi', d: h.d, x: h.x, tien: h.tien }))).sort((a, b) => a.dt - b.dt).slice(0, 12);
  const right = card(`📄 Danh sách thông báo (${ls.length})`, ls.map(n => `<div class="hv-nt ${rd.has(n.id) ? 'doc' : ''}" style="background:${NT_C[n.ty][0]}14" onclick="hvOpenNt('${n.id}','${n.go || ''}')"><span class="ic" style="background:${NT_C[n.ty][0]}">${n.ic}</span><div class="tx"><b style="color:${NT_C[n.ty][0]}">${esc(n.title)}</b>${n.tag ? ` <span class="tt tt-nay">${n.tag}</span>` : ''}<br>${esc(n.text)}</div><small>${fdate(n.t)}<br>${ftime(n.t).slice(0, 5)}</small></div>`).join('') || '<div class="empty">Không có thông báo</div>')
    + card('📅 Lịch nhắc sắp tới', `<div class="hv-scroll"><table class="hv-tb"><tr><th>Ngày</th><th>Nội dung nhắc</th><th>Dây hụi</th><th>Chủ hụi</th><th class="r">Số tiền</th></tr>${up.map(u => `<tr><td>🗓️ ${fdate(u.dt)}</td><td>🔔 ${u.nd}</td><td>${esc(u.d.ten)}</td><td>${chuChip(u.x)}</td><td class="r">${u.tien != null ? money(u.tien) : '—'}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">Không có</td></tr>'}</table></div>`)
    + qk([['✅', 'Đánh dấu<br>đã xem hết', 'hvReadAll()'], ['📅', 'Thêm lịch nhắc<br>vào điện thoại', 'hvLich()'], ['📣', 'Gửi phản hồi<br>cho chủ hụi', 'hvPhanHoi()']]);
  return two(left, right); };
window.hvSetK = (k, v) => { LS('set', Object.assign(hvSet(), { [k]: v })); render(); };
window.hvOpenNt = (id, g) => { const r = hvRead(); r.add(id); LS('read', [...r]); if (g) go(g); else render(); };
window.hvReadAll = () => { LS('read', hvNoti().map(n => n.id)); render(); toast('✔ Đã đánh dấu đã xem'); };
window.hvPhanHoi = () => { const m = modal(`${cardH('📣', 'Gửi phản hồi cho chủ hụi')}<div class="field"><label>Chủ hụi</label><select class="inp" id="phC">${OWN().map(x => { ld(x); return `<option value="${x.uid}">${esc(S.owner.name)} – ${esc(S.owner.shop)}</option>`; }).join('')}</select></div><div class="field"><label>Nội dung</label><textarea class="inp" id="phN" rows="4" maxlength="200"></textarea></div><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="phOk">📨 Gửi</button></div>`);
  $('#phOk', m).onclick = async () => { const n = $('#phN', m).value.trim(); if (!n) return toast('⚠️ Nhập nội dung'); if (!await hvAct($('#phC', m).value, { type: 'ck', tien: 0, note: '💬 ' + n })) return; m.remove(); toast('📨 Đã gửi chủ hụi'); }; };

/* ---------- Bản quyền / mua PRO ---------- */
H.pro = () => card('👑 Bản quyền App Hụi Viên', `${CLOUD && hvUser ? `<div style="text-align:center;font-size:16px;font-weight:900;color:#7b2ff7;margin:2px 0 6px">${licTrangThai()}</div>` : ''}
  ${['✅ Xem thông tin các dây hụi đang tham gia', '✅ Xem lịch đóng và số tiền cần đóng', '👑 Nhắc lịch đóng tự động (PRO)', '👑 Xem chi tiết công nợ (PRO)'].map(x => `<div class="hv-it" style="padding:6px 10px"><div class="tx"><b style="font-size:14px">${x}</b></div></div>`).join('')}
  ${licBangGia('hv')}
  <a class="hv-btn o" style="display:block;text-align:center;margin-top:10px;text-decoration:none" href="https://zalo.me/${ADMIN_PHONE}" target="_blank">💬 Liên hệ mua / gia hạn PRO (Zalo ${ADMIN_PHONE})</a>
  <div class="f-note">Đăng ký mới dùng thử miễn phí ${TRIAL_DAYS} ngày. Bản quyền App Hụi Viên riêng với App Chủ Hụi – mua PRO app nào chỉ mở khóa app đó.</div>`);
/* ---------- 8. Cài đặt ---------- */
const HC = [['', '#ff9800', 'Vàng'], ['hong', '#f06292', 'Hồng'], ['tim', '#ab47bc', 'Tím'], ['xanh', '#42a5f5', 'Xanh dương'], ['la', '#66bb6a', 'Xanh lá']];
H.cd = () => { const s = hvSet(), mau = LS('mau') || '', fs = LS('fs') || '';
  const line = (i, t, f) => `<div class="hv-it" style="padding:6px 10px" onclick="${f}"><span style="font-size:22px">${i}</span><div class="tx"><b style="font-size:14px">${t}</b></div><span class="ar">›</span></div>`;
  const left = card('👤 Thông tin tài khoản', `<div class="hv-row"><img src="assets/acct_girl.jpg" style="width:70px;height:70px;border-radius:50%;border:3px solid var(--h1);object-fit:cover"><div><div style="font-size:19px;font-weight:900;color:#c2185b">${esc(myName())}</div><div style="font-weight:800">📞 ${esc(phoneVN(hvPhone()))}</div><div style="font-weight:700;font-size:13px">👥 ${OWN().length} chủ hụi đã liên kết</div></div></div>`)
    + (CLOUD && hvUser ? card('👑 Bản quyền App Hụi Viên', `<div style="text-align:center;font-size:16px;font-weight:900;color:#7b2ff7;margin:2px 0 6px">${licTrangThai()}</div><div class="f-note">Đăng ký mới dùng thử miễn phí ${TRIAL_DAYS} ngày. Hết hạn liên hệ quản lý để mua PRO hoặc xin thêm ngày dùng thử. Gói PRO sắp hết hạn app nhắc trước ${PRO_NHAC} ngày.</div>${licBangGia('hv')}<a class="hv-btn o" style="display:block;text-align:center;margin-top:8px;text-decoration:none" href="https://zalo.me/${ADMIN_PHONE}" target="_blank">💬 Liên hệ mua / gia hạn PRO (Zalo ${ADMIN_PHONE})</a>`) : '')
    + card('🛡️ Bảo mật tài khoản', hvSelf() ? kv('🔐 Đăng nhập', CLOUD ? 'Số điện thoại + mật khẩu' : 'Mã PIN trên máy này') + `<div class="f-note">${CLOUD ? 'Sổ hụi tự ghi lưu trên máy chủ – đăng nhập máy khác vẫn thấy đủ.' : 'Sổ hụi lưu trên máy này.'}</div>${CLOUD ? `<div class="self-st" id="selfSt">${selfSt}</div>` : ''}` : kv('🔐 Đăng nhập', 'Số điện thoại + mã OTP') + `<div class="f-note">Không cần mật khẩu – đăng nhập máy mới sẽ nhận mã OTP qua SMS.</div>`)
    + card('🎨 Giao diện app & hình gửi Zalo', line('🎉', 'Chủ đề: ' + (BILL_LE[LS('theme')] ? BILL_LE[LS('theme')][0] : 'Không trang trí'), 'hvTheme()')) + card('🎧 Hỗ trợ', line('🎬', 'Video hướng dẫn tạo dây hụi (xem / tải về)', "xemHD('hv')") + OWN().map(x => { ld(x); return line('📞', 'Gọi chủ hụi ' + esc(S.owner.name), `location.href='tel:${esc(String(S.owner.phone || '').replace(/[^\d+]/g, ''))}'`); }).join('') + line('📤', 'Gửi số của tôi cho chủ hụi mới', 'hvShareSo()'));
  const right = card('🔔 Cài đặt nhắc hạn', setRow('🗓️ Nhắc trước hạn đóng tiền', selN('dong', s.dong)) + setRow('🗓️ Nhắc trước hạn hốt hụi', selN('hot', s.hot)) + setRow('🔔 Nhắc khi có bill / phiếu mới', swK('bill', s.bill)) + setRow('🔔 Thông báo trên App', swK('app', s.app)) + `<button class="hv-btn o" style="width:100%;margin-top:8px" onclick="hvLich()">📅 Thêm lịch nhắc vào điện thoại</button>`)
    + card('🎨 Tùy chỉnh hiển thị', setRow('🎨 Giao diện màu sắc', `<span style="display:flex;gap:4px">${HC.map(([k, c, t]) => `<button title="${t}" onclick="LS('mau','${k}');render()" style="width:30px;height:30px;border-radius:10px;border:3px solid ${mau === k ? '#333' : '#fff'};background:${c};cursor:pointer;color:#fff;font-weight:900;box-shadow:0 1px 3px rgba(0,0,0,.3)">${mau === k ? '✔' : ''}</button>`).join('')}</span>`)
      + setRow('🔠 Cỡ chữ', `<span style="display:flex;gap:4px">${[['s', 'Nhỏ'], ['', 'Vừa'], ['l', 'Lớn']].map(([k, t]) => `<button class="hv-btn ${fs === k ? '' : 'w'}" style="padding:4px 12px;font-size:14px" onclick="LS('fs','${k}');render()">${t}</button>`).join('')}</span>`))
    + card('ℹ️ Thông tin ứng dụng', kv('Phiên bản', window.APP_VER || '') + line('🔄', 'Kiểm tra cập nhật', 'location.reload()') + line('👑', 'Mở App Chủ Hụi', "location.href='app.html'") + `<button class="hv-btn" style="width:100%;margin-top:8px" onclick="hvOut()">🚪 Đăng xuất</button>`);
  return two(left, right); };

/* ---------- gửi cho chủ hụi ---------- */
const hvKey = k => 'hv_' + k + '_' + HVOWN + '_' + ME;
const hvDaNhan = bid => (JSON.parse(localStorage.getItem(hvKey('nhan')) || '{}'))[bid];
async function hvAct(uid, o) { if (hvDemo()) return true; try { await FB.addDoc(FB.collection(hvDb, 'owners', uid, 'acts'), Object.assign({ phone: hvPhone(), t: Date.now() }, o)); return true; } catch (e) { toast('⚠️ Chưa gửi được – kiểm tra mạng'); return false; } }
xnBill = (bid, f) => { const b = S.bills.find(x => x.id === bid); if (!b || f !== 'xnNhan') return; const uid = HVOWN;
  askConfirm(`Xác nhận bạn đã nhận đủ ${money(b.giao)} (${b.ten} – kỳ ${b.k})?`, async () => { if (!await hvAct(uid, { type: 'nhan', bid })) return; ldU(uid);
    const x = JSON.parse(localStorage.getItem(hvKey('nhan')) || '{}'); x[bid] = Date.now(); localStorage.setItem(hvKey('nhan'), JSON.stringify(x)); b.xnNhan = new Date().toISOString(); render(); toast('✔ Đã gửi xác nhận cho chủ hụi'); }); };
window.hvBaoCK = uid => { ldU(uid); const gs = billGroups(ME).gs.filter(g => g.net > 0), net = gs.reduce((a, g) => a + g.net, 0);
  const mm = modal(`${cardH('💸', 'Báo đã chuyển khoản – ' + esc(S.owner.name))}<div class="field"><label>Số tiền đã chuyển</label><input class="inp" id="ck_t" inputmode="numeric" data-money value="${money(net)}" style="text-align:right;font-size:20px;font-weight:800" onfocus="selMoney(this)"></div>
  <div class="field"><label>Ghi chú (không bắt buộc)</label><input class="inp" id="ck_n" maxlength="200" placeholder="VD: chuyển từ TK Vietcombank"></div>
  <div class="f-note">Chủ hụi sẽ nhận thông báo và kiểm tra tài khoản.</div><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-green" id="ck_ok">📨 Gửi báo</button></div>`);
  $('#ck_ok', mm).onclick = async () => { const tien = parseMoney($('#ck_t', mm).value); if (!tien) return toast('⚠️ Nhập số tiền'); if (!await hvAct(uid, { type: 'ck', tien, note: $('#ck_n', mm).value.trim() })) return;
    ldU(uid); gs.forEach(g => LS(baoKey(uid, ME, g.key), { t: Date.now(), net: g.net, tien })); mm.remove(); render(); toast('📨 Đã báo chủ hụi'); }; };
window.hvLich = () => { // file lịch .ics: nhắc trước hạn đóng / hốt
  const ics = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''); const s = hvSet(), t = D0(), ev = [];
  hvAll(x => kyList(x, t, new Date(+t + 120 * 864e5))).filter(i => i.st !== 'da' && LS('nhac_' + i.d.id) !== false).slice(0, 250).forEach(i => { const dt = new Date(i.dt); const [h, mi] = String(i.d.gioChot || (i.d.gioKhui || ['08:00'])[0]).split(':').map(Number); dt.setHours(h || 8, mi || 0);
    ev.push(`BEGIN:VEVENT\nUID:hv-${i.d.id}-${i.k}@hui\nDTSTAMP:${ics(new Date())}\nDTSTART:${ics(dt)}\nDURATION:PT15M\nSUMMARY:Đóng hụi ${i.d.ten} – kỳ ${i.k}\nDESCRIPTION:${i.x._S.owner.shop} – ${money(i.due - i.paid)}\nBEGIN:VALARM\nTRIGGER:-P${s.dong}DT1H\nACTION:DISPLAY\nDESCRIPTION:Sắp tới hạn đóng hụi\nEND:VALARM\nEND:VEVENT`); });
  hvAll(x => hotList(x)).filter(h => h.st === 'hot' && h.dt >= t).forEach(h => ev.push(`BEGIN:VEVENT\nUID:hvhot-${h.d.id}-${h.k}@hui\nDTSTAMP:${ics(new Date())}\nDTSTART:${ics(new Date(+h.dt + 8 * 36e5))}\nDURATION:PT15M\nSUMMARY:Hốt hụi ${h.d.ten} – kỳ ${h.k}\nBEGIN:VALARM\nTRIGGER:-P${s.hot}DT1H\nACTION:DISPLAY\nDESCRIPTION:Sắp tới ngày hốt hụi\nEND:VALARM\nEND:VEVENT`));
  if (!ev.length) return toast('Không có lịch nào sắp tới');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([`BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//hui//hv//VI\n${ev.join('\n')}\nEND:VCALENDAR`.replace(/\n/g, '\r\n')], { type: 'text/calendar' })); a.download = 'lich-dong-hui.ics'; a.click(); toast('📅 Mở file vừa tải để thêm vào lịch'); };
window.hvOut = async () => { closeModal(); hvTkMode = 'vao'; if (CLOUD && hvSelfUser()) { const db = selfDB(); if (db.synced && db.synced >= (db.t || 0)) localStorage.removeItem(SELF_K); window.__hvSelf = null; selfLastT = 0; await FB.signOut(hvAuth); go('#/login'); render(); return; }
  if (hvDemo()) { localStorage.removeItem('hv_selfin'); window.__hvSelf = null; localStorage.removeItem('hv_demo'); localStorage.removeItem('hv_test'); window.__hvDemo = null; window.__hvTest = null; } else if (hvAuth) await FB.signOut(hvAuth); go('#/login'); render(); };
window.hvXemThu = () => { localStorage.removeItem('hv_test'); window.__hvTest = null; localStorage.setItem('hv_demo', '1'); go('#/home'); render(); };

/* ---------- đăng nhập OTP ---------- */
const H_LOGIN = () => `${hvTop('Đăng Nhập', 'Xem dây hụi · bill · lịch đóng · lịch hốt của tất cả chủ hụi')}
  <div class="hv-main" style="max-width:520px;margin:0 auto">${selfLoginCard()}${card('📱 Đăng nhập OTP – dây chủ hụi gửi qua App Chủ Hụi',
  hvConf ? `<div class="f-note" style="margin:0 0 6px">Đã gửi mã OTP tới <b>${esc(phoneVN(hvConf.phone))}</b></div>
    <div class="field"><label>🔢 Mã OTP (6 số)</label><input class="inp" id="hvCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" style="font-size:22px;letter-spacing:6px;text-align:center" onkeydown="if(event.key==='Enter')hvVerify()"></div>
    <button class="hv-btn o" style="width:100%" onclick="hvVerify()">Xác nhận</button><button class="hv-btn w" style="width:100%;margin-top:8px" onclick="hvConf=null;render()">↩ Đổi số / gửi lại mã</button>`
  : `<div class="field"><label>📞 Số điện thoại</label><input class="inp" id="hvPh" type="tel" inputmode="tel" autocomplete="tel" placeholder="VD: 0974 123 456" value="${esc(localStorage.getItem('hv_ph') || '')}" onkeydown="if(event.key==='Enter')hvSend()"></div>
    <button class="hv-btn o" style="width:100%" id="hvSendBtn" onclick="hvSend()">Nhận mã OTP</button><div class="f-note">Dùng <b>đúng số điện thoại chủ hụi đã lưu</b> cho bạn. Mã OTP gửi qua tin nhắn SMS.</div>`)
  + (CLOUD ? '' : card('🧪 Vào thử bằng SĐT (không cần OTP – chỉ để test)', hvTestPick())
  + card('', `<button class="hv-btn w" style="width:100%" onclick="hvXemThu()">👀 Xem thử bằng dữ liệu mẫu</button>`))}</div>`;
function hvTestPick() { const raw = hvChuLocal(); const ms = raw ? raw.members.filter(m => normPhone(m.phone) && (raw.chans || []).some(c => c.memberId === m.id)) : [];
  return `<div class="f-note" style="margin:0 0 6px">Lấy dữ liệu từ <b>App Chủ Hụi đang đăng nhập trên máy này</b> (cùng trình duyệt). Chủ hụi nhập SĐT cho hụi viên, thêm vào dây → ở đây nhập SĐT đó để xem như hụi viên thấy.</div>
    <div class="field"><label>📞 SĐT hụi viên</label><input class="inp" id="hvTPh" type="tel" inputmode="tel" placeholder="VD: 0974 123 456" onkeydown="if(event.key==='Enter')hvVaoTest()"></div>
    <button class="hv-btn o" style="width:100%" onclick="hvVaoTest()">🧪 Vào thử</button>
    ${ms.length ? `<div class="f-note" style="margin:8px 0 4px">Hoặc chọn nhanh hụi viên có SĐT (${ms.length}):</div><div class="hv-tpick">${ms.map(m => `<button onclick="hvVaoTest('${esc(m.phone)}')"><b>${esc(m.name)}</b><small>${esc(m.phone)}</small></button>`).join('')}</div>` : raw ? '<div class="f-note">Trên máy này App Chủ Hụi chưa có hụi viên nào có SĐT đầy đủ và đang ở trong dây.</div>' : '<div class="f-note">Máy này chưa mở App Chủ Hụi – mở và tạo dây trước.</div>'}`; }
window.hvVaoTest = ph => { const raw = ph || ($('#hvTPh') || {}).value, p = normPhone(raw); if (!p) return toast('⚠️ Số điện thoại chưa đúng (10 số, bắt đầu bằng 0)');
  localStorage.setItem('hv_test', p); window.__hvTest = null; if (!hvTestList().length) { localStorage.removeItem('hv_test'); window.__hvTest = null; return toast('⚠️ Không tìm thấy hụi viên có SĐT này trong dây nào của App Chủ Hụi trên máy này'); }
  toast('🧪 Đang xem như hụi viên ' + phoneVN(p)); go('#/home'); render(); };
window.hvSend = async () => {
  const raw = $('#hvPh').value, ph = normPhone(raw); if (!ph) return toast('⚠️ Số điện thoại chưa đúng (10 số, bắt đầu bằng 0)');
  if (!CLOUD) return toast('Bản này chưa nối máy chủ – bấm "Xem thử"'); localStorage.setItem('hv_ph', raw.trim());
  const btn = $('#hvSendBtn'); btn.disabled = true; btn.textContent = '⏳ Đang gửi mã…';
  try { if (!hvRecap) hvRecap = new FB.RecaptchaVerifier(hvAuth, 'recap', { size: 'invisible' });
    const c = await FB.signInWithPhoneNumber(hvAuth, ph, hvRecap); hvConf = { c, phone: ph }; render(); setTimeout(() => $('#hvCode') && $('#hvCode').focus(), 100); }
  catch (e) { console.warn(e); btn.disabled = false; btn.textContent = 'Nhận mã OTP'; try { hvRecap && hvRecap.clear(); } catch (_) {} hvRecap = null; $('#recap').innerHTML = '';
    toast('⚠️ ' + ({ 'auth/invalid-phone-number': 'Số điện thoại không đúng', 'auth/too-many-requests': 'Gửi quá nhiều lần – thử lại sau', 'auth/operation-not-allowed': 'Chủ hệ thống chưa bật đăng nhập bằng SĐT', 'auth/billing-not-enabled': 'Chủ hệ thống chưa bật gói gửi SMS', 'auth/quota-exceeded': 'Hết lượt gửi SMS hôm nay' }[e.code] || 'Không gửi được mã (' + (e.code || e.message) + ')')); } };
window.hvVerify = async () => { const code = ($('#hvCode').value || '').replace(/\D/g, ''); if (code.length !== 6) return toast('⚠️ Nhập đủ 6 số');
  try { await hvConf.c.confirm(code); hvConf = null; localStorage.removeItem('hv_demo'); toast('🎉 Đăng nhập thành công'); go('#/home'); }
  catch (e) { toast('⚠️ ' + (e.code === 'auth/invalid-verification-code' ? 'Mã OTP không đúng' : e.code === 'auth/code-expired' ? 'Mã hết hạn – gửi lại mã' : 'Không xác nhận được')); } };

/* ---------- nhận dữ liệu từ chủ hụi ---------- */
if (CLOUD) {
  const app = FB.initializeApp(FB_CONFIG, 'hv'); hvAuth = FB.getAuth(app); hvDb = FB.initializeFirestore(app, {}); hvAuth.languageCode = 'vi';
  if (FB_CONFIG.emulator) { FB.connectAuthEmulator(hvAuth, 'http://127.0.0.1:9099', { disableWarnings: true }); hvAuth.settings.appVerificationDisabledForTesting = true; FB.connectFirestoreEmulator(hvDb, '127.0.0.1', 8080); }
  FB.onAuthStateChanged(hvAuth, async u => { if (hvUnsub) { hvUnsub(); hvUnsub = null; } hvUser = u; HVL = []; if (u && (u.email || '').endsWith(HV_MAIL)) await resetNhan(hvDb, u, 'hv'); licStart(hvDb, u, 'hv');
    if (u && u.phoneNumber) { hvReady = false; const CK = 'hv_cache_' + u.phoneNumber; let snap1 = true;
      try { const c = JSON.parse(localStorage.getItem(CK) || 'null'); if (c && c.L && c.L.length) { HVL = c.L; window.hvCacheT = c.t; hvReady = true; render(); netBar(); } } catch (e) {} // 📴 số liệu lần cuối – mở được khi mất mạng
      hvUnsub = FB.onSnapshot(FB.collection(hvDb, 'hv', u.phoneNumber, 'chu'), qs => { if (qs.metadata && qs.metadata.fromCache && !qs.size) return; HVL = []; qs.forEach(sn => { const x = sn.data(); if (x && x.data) HVL.push({ uid: sn.id, shop: x.shop, mid: x.mid, data: x.data, t: x.t }); });
        window.hvCacheT = Date.now(); try { localStorage.setItem(CK, JSON.stringify({ t: hvCacheT, L: HVL })); } catch (e) {} netBar();
        const first = !hvReady || snap1; snap1 = false; hvReady = true; if (first || !$('.modal-bg')) render(); if (!first) toast('🔄 Chủ hụi vừa cập nhật'); }, e => { console.warn(e); hvReady = true; render(); toast('⚠️ Không tải được dữ liệu'); });
    } else if (hvSelfUser()) { hvReady = false; selfListen(u); } else { hvReady = true; render(); } });
}

/* ---------- SỔ HỤI TỰ GHI: hụi viên tự tạo tài khoản, tự thêm chủ hụi + dây, ghi kỳ khui, đánh dấu đã đóng (lưu trên máy) ---------- */
const SELF_K = 'hv_self_v1';
function selfDB() { try { const x = JSON.parse(localStorage.getItem(SELF_K)); if (x && x.list) return x; } catch (e) {} return { acc: null, list: [] }; }
function selfSave(db, noPush) { if (!noPush) db.t = Date.now(); localStorage.setItem(SELF_K, JSON.stringify(db)); window.__hvSelf = null; if (!noPush) selfPush(); }
const HV_DEV = Math.random().toString(36).slice(2, 10); let selfTimer = null, selfLastT = 0, selfSt = '';
function selfPush() { if (!CLOUD || !hvSelfUser()) return; clearTimeout(selfTimer); selfTimer = setTimeout(async () => { const db = selfDB(), u = hvUser;
  const data = JSON.stringify({ acc: { name: db.acc && db.acc.name, phone: db.acc && db.acc.phone }, list: db.list }); if (data.length > 950000) return selfStatus('⚠️ Sổ quá lớn – chưa lưu lên máy chủ được');
  try { await FB.setDoc(FB.doc(hvDb, 'hvself', u.uid), { data, t: db.t, dev: HV_DEV }); selfLastT = db.t; db.synced = db.t; localStorage.setItem(SELF_K, JSON.stringify(db)); selfStatus('☁️ Đã lưu lên máy chủ'); }
  catch (e) { console.warn(e); selfStatus(/permission/i.test(e.code || e.message) ? '⚠️ Chưa lưu lên máy chủ (máy chủ chưa cho phép) – vẫn lưu trên máy này' : '⚠️ Chưa lưu lên máy chủ – kiểm tra mạng, vẫn lưu trên máy này'); } }, 700); }
function selfStatus(t) { selfSt = t; const el = $('#selfSt'); if (el) el.textContent = t; }
function selfListen(u) { let first = true; const ref = FB.doc(hvDb, 'hvself', u.uid);
  hvUnsub = FB.onSnapshot(ref, sn => { const x = sn.data(), loc = selfDB();
    if (x && x.data) { if (x.dev !== HV_DEV && (x.t || 0) > selfLastT && (first ? (x.t || 0) >= (loc.uid === u.uid ? loc.t || 0 : 0) : true)) { const r = JSON.parse(x.data); selfSave({ uid: u.uid, acc: Object.assign({}, r.acc), list: r.list || [], t: x.t, synced: x.t }, true); selfLastT = x.t; selfStatus('☁️ Đã đồng bộ');
        if (!first && !$('.modal-bg')) render(); }
      else if (first && loc.uid === u.uid && (loc.t || 0) > (x.t || 0)) selfPush(); }
    else if (first) { if (loc.uid && loc.uid !== u.uid) { loc.list = []; loc.acc = null; } loc.uid = u.uid; loc.acc = loc.acc || { name: u.displayName || 'Hụi viên', phone: hvMail2ph(u.email) }; selfSave(loc); } // tài khoản mới: đưa sổ đang có trên máy lên
    if (first) { first = false; hvReady = true; render(); } },
  e => { console.warn(e); selfStatus('⚠️ Chưa tải được sổ từ máy chủ – đang dùng dữ liệu trên máy'); if (first) { first = false; const loc = selfDB(); if (loc.uid !== u.uid) { loc.uid = u.uid; loc.acc = loc.acc || { name: u.displayName || 'Hụi viên', phone: hvMail2ph(u.email) }; selfSave(loc, true); } hvReady = true; render(); } }); }
const hvMail2ph = m => String(m || '').replace(HV_MAIL, '');
function hvSelfList() { if (window.__hvSelf) return window.__hvSelf; const db = selfDB();
  return (window.__hvSelf = db.list.map(x => ({ uid: 'self_' + x.id, shop: x.S.owner.shop || x.S.owner.name, mid: 'me', data: JSON.stringify(x.S), t: x.t, self: true }))); }
const isSelf = uid => /^self_/.test(uid || '');
function selfEdit(uid, fn, msg) { const db = selfDB(), x = db.list.find(y => 'self_' + y.id === uid); if (!x) return toast('⚠️ Không tìm thấy chủ hụi');
  const s0 = S; let ok; try { S = x.S; fixS(); ok = fn(S, x, db); } finally { S = s0; }
  if (ok === false) return false; x.t = Date.now(); selfSave(db); closeModal(); if (msg) toast(msg); render(); return true; }
const val = id => (($('#' + id) || {}).value || '').trim();
const num = id => +String(val(id)).replace(/[^\d]/g, '') || 0;
const moneyIn = (id, v, ph) => `<input class="inp" id="${id}" inputmode="numeric" value="${v ? Number(v).toLocaleString('vi-VN') : ''}" placeholder="${ph || ''}" data-money autocomplete="off" onfocus="selMoney(this)">`; // định dạng do bộ xử lý chung (an toàn với bộ gõ tiếng Việt trên máy tính)

// đăng ký / đăng nhập tài khoản hụi viên trên máy
let hvTkMode = 'vao';
function selfCloudCard() { const db = selfDB(), moi = hvTkMode === 'tao', b = (k, t) => `<button class="${hvTkMode === k ? 'on' : ''}" onclick="hvTkMode='${k}';render()">${t}</button>`;
  return card('👤 Tài khoản hụi viên', `<div class="tk-seg">${b('vao', '🔓 Đăng nhập')}${b('tao', '✨ Tạo tài khoản')}</div>
    <div class="f-note" style="margin:0 0 6px">${moi ? 'Tự ghi & theo dõi các dây hụi của chủ hụi bạn đang chơi. Sổ hụi <b>lưu trên máy chủ</b> – đổi máy, cài lại vẫn còn.' : 'Đăng nhập bằng số điện thoại + mật khẩu đã tạo – trên mọi máy đều thấy sổ hụi của bạn.'}</div>
    ${moi ? `<div class="field"><label>Họ tên</label><input class="inp" id="saTen" value="${esc(db.acc && !db.uid ? db.acc.name : '')}" placeholder="VD: Ngọc Anh"></div>` : ''}
    <div class="field"><label>📞 Số điện thoại</label><input class="inp" id="saPh" type="tel" inputmode="tel" value="${esc(localStorage.getItem('hv_sph') || (db.acc && !db.uid ? db.acc.phone : '') || '')}" placeholder="VD: 0974 123 456"></div>
    <div class="field"><label>🔒 Mật khẩu ${moi ? '(ít nhất 6 ký tự)' : ''}</label><input class="inp" id="saPw" type="password" placeholder="${moi ? 'VD: 6 số dễ nhớ' : 'Mật khẩu'}" onkeydown="if(event.key==='Enter')${moi ? 'hvDangKy' : 'hvDangNhap'}()"></div>
    ${moi ? '<div class="field"><label>🔒 Nhập lại mật khẩu</label><input class="inp" id="saPw2" type="password"></div>' : ''}
    <button class="hv-btn o" style="width:100%" id="saBtn" onclick="${moi ? 'hvDangKy' : 'hvDangNhap'}()">${moi ? '✨ Tạo tài khoản' : '🔓 Đăng nhập'}</button>
    ${moi ? '' : '<a style="display:block;text-align:center;margin-top:10px;font-weight:800;color:#0068ff;cursor:pointer;text-decoration:underline" onclick="quenMK()">🔑 Quên mật khẩu?</a>'}
    ${db.list.length && !db.uid ? `<div class="f-note">📦 Máy này có sổ tự ghi (${db.list.length} chủ hụi) – tạo tài khoản sẽ đưa sổ này lên máy chủ.</div>` : ''}`); }
const hvFbErr = e => ({ 'auth/invalid-credential': 'Sai số điện thoại hoặc mật khẩu', 'auth/wrong-password': 'Sai mật khẩu', 'auth/user-not-found': 'Số này chưa có tài khoản – bấm Tạo tài khoản', 'auth/email-already-in-use': 'Số này đã có tài khoản – bấm Đăng nhập', 'auth/weak-password': 'Mật khẩu ít nhất 6 ký tự', 'auth/too-many-requests': 'Thử sai nhiều lần – đợi ít phút', 'auth/network-request-failed': 'Không có mạng' })[e.code] || (e.code || e.message);
window.hvDangKy = async () => { const name = val('saTen'), ph = val('saPh'), pw = $('#saPw').value;
  if (!name) return toast('⚠️ Nhập họ tên'); if (!normPhone(ph)) return toast('⚠️ Số điện thoại chưa đúng (10 số)'); if (pw.length < 6) return toast('⚠️ Mật khẩu ít nhất 6 ký tự'); if (pw !== $('#saPw2').value) return toast('⚠️ Nhập lại mật khẩu chưa khớp');
  const db = selfDB(); if (db.uid) { db.list = []; delete db.uid; } db.acc = { name, phone: ph }; selfSave(db, true); localStorage.setItem('hv_sph', ph); localStorage.removeItem('hv_demo'); localStorage.removeItem('hv_test');
  const bt = $('#saBtn'); bt.disabled = true; bt.textContent = '⏳ Đang tạo…';
  try { await FB.createUserWithEmailAndPassword(hvAuth, hvMail(ph), pw); toast('🎉 Đã tạo tài khoản – sổ hụi lưu trên máy chủ'); go('#/home'); } catch (e) { bt.disabled = false; bt.textContent = '✨ Tạo tài khoản'; toast('⚠️ ' + hvFbErr(e)); } };
window.hvDangNhap = async () => { const ph = val('saPh'), pw = $('#saPw').value; if (!normPhone(ph)) return toast('⚠️ Số điện thoại chưa đúng (10 số)'); if (!pw) return toast('⚠️ Nhập mật khẩu');
  localStorage.setItem('hv_sph', ph); localStorage.removeItem('hv_demo'); localStorage.removeItem('hv_test'); const bt = $('#saBtn'); bt.disabled = true; bt.textContent = '⏳ Đang đăng nhập…';
  try { await FB.signInWithEmailAndPassword(hvAuth, hvMail(ph), pw); toast('🎉 Đăng nhập thành công'); go('#/home'); } catch (e) { bt.disabled = false; bt.textContent = '🔓 Đăng nhập'; toast('⚠️ ' + hvFbErr(e)); } };
function selfLoginCard() { if (CLOUD) return selfCloudCard(); const db = selfDB(), a = db.acc;
  if (!a) return card('👤 Tạo tài khoản hụi viên', `<div class="f-note" style="margin:0 0 6px">Tự ghi & theo dõi các dây hụi của chủ hụi bạn đang chơi – kể cả chủ hụi không dùng app. Dữ liệu lưu trên máy này.</div>
    <div class="field"><label>Họ tên</label><input class="inp" id="saTen" placeholder="VD: Ngọc Anh"></div>
    <div class="field"><label>📞 Số điện thoại</label><input class="inp" id="saPh" type="tel" inputmode="tel" placeholder="VD: 0974 123 456"></div>
    <div class="field"><label>🔒 Mã PIN 4 số (để mở app)</label><input class="inp" id="saPin" type="password" inputmode="numeric" maxlength="4" placeholder="VD: 1234"></div>
    <button class="hv-btn o" style="width:100%" onclick="hvTaoTK()">✨ Tạo tài khoản</button>`);
  return card('👤 Tài khoản trên máy này', `<div class="hv-row" style="gap:10px;margin-bottom:8px"><span style="font-size:36px">🙋‍♀️</span><div><b style="font-size:17px">${esc(a.name)}</b><br><small>📞 ${esc(a.phone)} · ${db.list.length} chủ hụi · ${db.list.reduce((n, x) => n + x.S.days.length, 0)} dây</small></div></div>
    <div class="field"><label>🔒 Mã PIN</label><input class="inp" id="saPin" type="password" inputmode="numeric" maxlength="4" placeholder="4 số" onkeydown="if(event.key==='Enter')hvVaoTK()" style="font-size:20px;letter-spacing:6px;text-align:center"></div>
    <button class="hv-btn o" style="width:100%" onclick="hvVaoTK()">🔓 Vào sổ hụi</button>
    <button class="hv-btn w" style="width:100%;margin-top:8px;font-size:13px" onclick="hvQuenPin()">Quên PIN / xóa tài khoản</button>`);
}
window.hvTaoTK = () => { const name = val('saTen'), phone = val('saPh'), pin = val('saPin');
  if (!name) return toast('⚠️ Nhập họ tên'); if (!normPhone(phone)) return toast('⚠️ Số điện thoại chưa đúng (10 số)'); if (!/^\d{4}$/.test(pin)) return toast('⚠️ Mã PIN gồm 4 số');
  const db = selfDB(); db.acc = { name, phone, pin, t: Date.now() }; selfSave(db); localStorage.removeItem('hv_demo'); localStorage.removeItem('hv_test'); localStorage.setItem('hv_selfin', '1');
  toast('🎉 Đã tạo tài khoản – thêm chủ hụi & dây đầu tiên nhé'); go('#/home'); render(); };
window.hvVaoTK = () => { const db = selfDB(); if (!db.acc) return; if (val('saPin') !== db.acc.pin) return toast('⚠️ Sai mã PIN');
  localStorage.removeItem('hv_demo'); localStorage.removeItem('hv_test'); localStorage.setItem('hv_selfin', '1'); window.__hvSelf = null; go('#/home'); render(); };
window.hvQuenPin = () => askConfirm('Xóa tài khoản và TOÀN BỘ sổ hụi đã ghi trên máy này để tạo lại? Không khôi phục được.', () => { localStorage.removeItem(SELF_K); localStorage.removeItem('hv_selfin'); window.__hvSelf = null; render(); toast('🗑 Đã xóa – tạo tài khoản mới'); });

// chủ hụi
window.hvChuForm = uid => { const db = selfDB(), x = uid && db.list.find(y => 'self_' + y.id === uid), o = x ? x.S.owner : {}, b = x && x.S.banks[0] || {};
  const m = modal(`${cardH(x ? '✏️' : '➕', x ? 'Sửa chủ hụi' : 'Thêm chủ hụi')}
    <div class="field"><label>Tên chủ hụi *</label><input class="inp" id="chTen" value="${esc(o.name || '')}" placeholder="VD: Cô Ba"></div>
    <div class="field"><label>Tên tiệm hụi</label><input class="inp" id="chShop" value="${esc(x ? o.shop : '')}" placeholder="VD: Hụi Cô Ba"></div>
    <div class="field"><label>📞 SĐT chủ hụi</label><input class="inp" id="chPh" type="tel" value="${esc(o.phone || '')}" placeholder="để gọi / Zalo nhanh"></div>
    <div class="grid g2"><div class="field"><label>Ngân hàng</label>${bankInp('chBank', b.bank)}</div><div class="field"><label>Số tài khoản</label><input class="inp" id="chNo" value="${esc(b.no || '')}"></div></div>
    <div class="field"><label>Chủ tài khoản</label><input class="inp" id="chHold" value="${esc(b.holder || '')}"></div>
    <div class="bottom-bar">${x ? `<button class="btn btn-white" onclick="hvChuXoa('${uid}')">🗑 Xóa</button>` : ''}<button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="chOk">✔ Lưu</button></div>`);
  $('#chOk', m).onclick = () => { const name = val('chTen'); if (!name) return toast('⚠️ Nhập tên chủ hụi');
    const owner = { name, shop: val('chShop') || 'Hụi ' + name, phone: val('chPh'), address: '' }, banks = val('chNo') ? [{ id: 'b1', bank: val('chBank'), no: val('chNo'), holder: val('chHold'), def: true }] : [];
    if (x) return selfEdit(uid, s => { s.owner = owner; s.banks = banks; s.days.forEach(d => { d.bankId = banks[0] ? 'b1' : ''; }); }, '✔ Đã lưu chủ hụi');
    const db2 = selfDB(), a = db2.acc || {}, id = uid0('ch');
    db2.list.push({ id, t: Date.now(), S: { v: 1, hv: 1, self: 1, owner, banks, plan: 'PRO', members: [{ id: 'me', name: a.name || 'Tôi', phone: a.phone || '' }], days: [], chans: [], kys: [], pays: [], bills: [], logs: [], phat: [] } });
    selfSave(db2); closeModal(); toast('✔ Đã thêm chủ hụi – thêm dây hụi nhé'); hvDayForm('self_' + id); };
};
const uid0 = p => p + Math.random().toString(36).slice(2, 8);
window.hvChuXoa = uid => { const db = selfDB(), x = db.list.find(y => 'self_' + y.id === uid); if (!x) return;
  askConfirm(`Xóa chủ hụi ${x.S.owner.name} và ${x.S.days.length} dây đã ghi?`, () => { db.list = db.list.filter(y => y !== x); selfSave(db); closeModal(); toast('🗑 Đã xóa'); go('#/home'); render(); }); };

// dây hụi
const SELF_LOAI = [['dau', '⚖️ Hụi đấu (thăm thay đổi mỗi kỳ)'], ['botham', '🎟️ Hụi thăm cố định'], ['gop', '👛 Hụi góp / xếp kỳ (không thăm)']];
window.hvDayForm = (uid, did) => { const db = selfDB(); if (!db.list.length) return hvChuForm();
  const x = uid && db.list.find(y => 'self_' + y.id === uid) || db.list[db.list.length - 1]; uid = 'self_' + x.id;
  const d = did ? x.S.days.find(y => y.id === did) : null, coKy = d && (x.S.kys.some(k => k.dayId === d.id) || x.S.pays.some(p => p.dayId === d.id));
  const v = (k, df) => d && d[k] != null ? d[k] : df;
  const myStt = d ? x.S.chans.filter(c => c.dayId === d.id && c.memberId === 'me').map(c => c.stt).join(', ') : '';
  const opt = (arr, cur) => arr.map(([k, t]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${t}</option>`).join('');
  const F = (id, lb, ctl, cls) => `<div class="field ${cls || ''}" id="w_${id}"><label id="lb_${id}">${lb}</label>${ctl}</div>`;
  const m = modal(`${cardH(d ? '✏️' : '➕', d ? 'Sửa dây hụi' : 'Thêm dây hụi')}
    ${F('chu', 'Chủ hụi', `<div style="width:100%"><select class="inp" id="dfChu" style="width:100%">${db.list.map(y => `<option value="self_${y.id}" ${y === x ? 'selected' : ''}>${esc(y.S.owner.name)} – ${esc(y.S.owner.shop)}</option>`).join('')}</select>${d ? `<div class="f-note" style="margin:4px 0 0">Nhập nhầm chủ hụi? Chọn lại – dây và các kỳ, tiền đã đóng chuyển sang chủ hụi mới.</div>` : `<a class="c-blue" style="display:block;margin-top:4px;font-size:12px;font-weight:800;cursor:pointer" onclick="closeModal();hvChuForm()">＋ Thêm chủ hụi khác</a>`}</div>`)}
    ${F('ten', 'Tên dây *', `<input class="inp" id="dfTen" value="${esc(v('ten', ''))}" placeholder="VD: Dây 1 triệu tháng">`)}
    ${F('loai', 'Loại hụi', `<div style="width:100%"><select class="inp" id="dfLoai" style="width:100%" ${coKy && d.loai === 'hotky1' ? 'disabled' : ''}>${opt(Object.entries(LOAI_INFO).filter(([k]) => !coKy || d.loai === 'hotky1' || k !== 'hotky1').map(([k, [e, t]]) => [k, e + ' ' + t]), v('loai', 'dau'))}</select><div class="f-note" id="dfLoaiNote" style="margin:4px 0 0"></div></div>`)}
    ${F('tenLoai', 'Tên loại (tùy chỉnh)', `<input class="inp" id="dfTenLoai" value="${esc(v('tenLoai', ''))}" placeholder="VD: Hụi thảo rẻ">`)}
    ${F('congThuc', 'Cách tính (tùy chỉnh)', `<select class="inp" id="dfCT">${opt([['khong', 'Đóng đủ (không trừ thăm)'], ['codinh', 'Trừ thăm cố định'], ['dau', 'Đấu thăm'], ['giaidoan', 'Sống đóng theo giai đoạn (bắt so cố định)']], v('congThuc', 'khong'))}</select>`)}
    <div class="field" id="w_gd"><label>📊 Giai đoạn tiền đóng</label><div style="width:100%"><div class="f-note" style="margin:0 0 4px">Chân <b class="c-green">sống</b> đóng theo từng giai đoạn, chân <b class="c-red">chết</b> đóng đủ tiền hụi.</div><div id="gd_rows">${(v('giaiDoan', null) && v('giaiDoan').length ? v('giaiDoan') : [{ tu: 1, den: v('soKy', ''), song: '' }]).map(g => gdRow(g)).join('')}</div><button type="button" class="btn btn-white btn-sm" style="margin-top:4px" onclick="$('#gd_rows').insertAdjacentHTML('beforeend',gdRow({}))">➕ Thêm giai đoạn</button></div></div>
    ${F('cachHot', 'Cách chọn người hốt', `<select class="inp" id="dfCH">${opt(GOPHOT.map(([k, t]) => [k, t]), v('cachHot', 'xepky') === 'botham' ? 'thamcd' : v('cachHot', 'xepky'))}</select>`)}
    <div class="grid g2">${F('gop', 'Tiền hụi (1 chân/kỳ) *', moneyIn('dfGop', v('gop'), 'VD: 1.000.000'))}${F('tham', 'Mức thăm mỗi kỳ', moneyIn('dfTham', v('thamCD'), '0 = không trừ'))}</div>
    <div class="grid g2">${F('tienDan', 'Tiền dằn (trừ khi hốt, nếu có)', moneyIn('dfDan', v('tienDan'), 'VD: 0'))}${F('lanGop', 'Số ngày góp / kỳ', `<input class="inp" id="dfLG" inputmode="numeric" value="${+v('lanGop', 0) > 1 ? v('lanGop') : ''}" placeholder="Trống = tự theo số ngày của kỳ">`)}${F('giaSan', 'Thăm kêu tối thiểu', moneyIn('dfGS', v('giaSan'), 'VD: 400.000'))}${F('giaoSau', 'Giao tiền sau khui (ngày)', `<input class="inp" id="dfGiao" inputmode="numeric" value="${v('giaoSau', '') || ''}" placeholder="Trống = ngày cuối chu kỳ">`)}</div>
    <div class="grid g2">${F('chan', 'Tổng số chân *', `<input class="inp" id="dfChan" inputmode="numeric" value="${v('soKy', '')}" placeholder="VD: 12" ${coKy && d.loai === 'hotky1' ? 'disabled' : ''}>`)}${F('soMy', 'Số chân của tôi *', `<input class="inp" id="dfSoMy" inputmode="numeric" value="${d ? x.S.chans.filter(c => c.dayId === d.id && c.memberId === 'me').length : 1}" placeholder="VD: 2">`)}</div>
    ${F('my', 'STT chân của tôi (không bắt buộc)', `<input class="inp" id="dfMy" value="${esc(myStt)}" placeholder="Trống = tự xếp. VD: 3, 7">`)}
    ${coKy ? '<div class="f-note" style="margin:-4px 0 6px">Dây đã có kỳ / tiền đóng – vẫn đổi được loại hụi, tổng số chân. <b>Thêm chân</b>: tăng ô "Số chân của tôi".</div>' : ''}
    <div class="grid g2">${F('ck', 'Chu kỳ khui', `<select class="inp" id="dfCk">${opt(CHUKY_OPTS, v('chuKy', 'thang'))}</select>`)}${F('soNg', 'Số ngày / lần', `<input class="inp" id="dfSoNg" inputmode="numeric" value="${v('soNgay', '') || ''}">`)}${F('ngK', 'Ngày khui trong tháng', `<input class="inp" id="dfNgK" value="${esc(v('ngayKhui', '5'))}" placeholder="VD: 5 hoặc 5, 20">`)}</div>
    <div class="grid g2">${F('bd', 'Ngày khui kỳ 1 *', `<input class="inp" id="dfBd" type="date" value="${v('batDau', ymd(new Date()))}">`)}${F('gio', 'Giờ khui', `<input class="inp" id="dfGio" type="time" value="${(v('gioKhui', ['19:00'])[0]) || ''}">`)}</div>
    <div class="f-sec" style="margin-top:4px">💰 Tiền thảo</div>
    <div class="grid g2">${F('kt', 'Cách thu thảo', `<select class="inp" id="dfKT">${opt([['khihot', 'Thu khi hốt'], ['ky1', 'Thu thảo kỳ 1']], v('kieuThao', 'khihot'))}</select>`)}${F('tdv', 'Tính thảo theo', `<select class="inp" id="dfTDV">${opt([['d', 'Số tiền'], ['pt', '% tiền hụi'], ['chan', 'Mỗi chân']], v('thaoDV', 'd'))}</select>`)}</div>
    <div class="grid g2">${F('thao', 'Tiền thảo', moneyIn('dfThao', v('hoaHong'), 'VD: 100.000'))}${F('thaoPt', '% thảo', `<input class="inp" id="dfThaoPt" inputmode="decimal" value="${v('thaoPt', '') || ''}" placeholder="VD: 5">`)}</div>
    <div class="f-sec" id="w_phatH" style="margin-top:4px">⏰ Hạn đóng & phạt trễ</div>
    <div class="grid g2" id="w_phatG">${F('gioChot', 'Giờ chốt đóng', `<input class="inp" id="dfGioChot" type="time" value="${v('gioChot', '20:00')}">`)}${F('phat', 'Phạt trễ / ngày', moneyIn('dfPhat', v('phatTre', 0), '0 = không phạt'))}</div>
    ${F('qd', 'Ghi chú / nội quy', `<textarea class="inp" id="dfQd" rows="2">${esc(v('quyDinh', ''))}</textarea>`)}
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="dfOk">✔ Lưu dây</button></div>`);
  m.classList.add('dfw');
  const show = (id, on) => { const e = $('#w_' + id, m); if (e) e.style.display = on ? '' : 'none'; };
  const upd = () => { const lo = val('dfLoai'), ch = val('dfCH'), ct = val('dfCT'), ck = val('dfCk'), dv = val('dfTDV'), hk = lo === 'hotky1';
    show('lanGop', lo === 'gop'); /* số ngày góp chỉ cho hụi góp */ show('giaoSau', lo === 'gop'); show('giaSan', lo === 'dau' || (lo === 'gop' && ch === 'dau') || (lo === 'tuychinh' && ct === 'dau')); show('tenLoai', lo === 'tuychinh'); show('congThuc', lo === 'tuychinh'); show('gd', lo === 'tuychinh' && ct === 'giaidoan'); show('cachHot', lo === 'gop'); show('my', !hk);
    show('tham', ['codinh', 'botham', 'hotky1'].includes(lo) || (lo === 'gop' && ch !== 'dau') || (lo === 'tuychinh' && ct === 'codinh'));
    $('#lb_tham', m).textContent = hk ? 'Thăm mỗi ngày' : lo === 'botham' || ch === 'thamcd' ? 'Thăm cố định' : 'Mức thăm mỗi kỳ';
    $('#lb_gop', m).textContent = hk ? 'Góp mỗi ngày *' : lo === 'gop' ? 'Tiền góp / kỳ *' : 'Tiền hụi (1 chân/kỳ) *';
    $('#lb_chan', m).textContent = hk ? 'Số ngày góp *' : 'Tổng số chân *'; $('#lb_bd', m).textContent = hk ? 'Ngày nhận hụi (bắt đầu góp) *' : 'Ngày khui kỳ 1 *';
    show('ck', !hk); show('soNg', !hk && ck === 'tuychon'); show('ngK', !hk && ck === 'ngaythang'); show('kt', !hk); show('thao', dv !== 'pt'); show('thaoPt', dv === 'pt');
    const ph = ['gop', 'codinh', 'hotky1'].includes(lo); show('phatH', ph); show('phatG', ph);
    $('#dfLoaiNote', m).textContent = { dau: 'Mỗi kỳ đấu thăm – chân sống đóng (tiền hụi − thăm), chân đã hốt đóng đủ.', gop: 'Góp tiền theo kỳ – chọn cách hốt bên dưới.', codinh: 'Chủ hụi xếp sẵn người hốt từng kỳ.', botham: 'Thăm cố định mỗi kỳ, quay / đăng ký chọn người hốt.', hotky1: 'Bạn nhận hụi ngay ngày đầu, sau đó góp mỗi ngày đủ số ngày.', tuychinh: ct === 'giaidoan' ? 'Bắt so cố định: chân sống đóng theo giai đoạn, chân chết đóng đủ. STT chân = kỳ bạn hốt.' : 'Tự đặt tên loại và cách tính.' }[lo] || ''; };
  m.addEventListener('change', upd); upd();
  $('#dfOk', m).onclick = () => { const u = d ? uid : val('dfChu'), lo = coKy && d.loai === 'hotky1' ? d.loai : val('dfLoai'), hk = lo === 'hotky1', ch = val('dfCH'), ct = val('dfCT'), ten = val('dfTen'), gop = num('dfGop'), soKy = coKy && hk ? d.soKy : num('dfChan');
    if (!ten) return toast('⚠️ Nhập tên dây'); if (!gop) return toast('⚠️ Nhập tiền hụi'); if (soKy < (hk ? 1 : 2) || soKy > 400) return toast(hk ? '⚠️ Nhập số ngày góp' : '⚠️ Số chân từ 2 đến 400'); if (!val('dfBd')) return toast('⚠️ Chọn ngày');
    const my = hk ? [1] : [...new Set(val('dfMy').split(/[^\d]+/).filter(Boolean).map(Number))]; if (my.some(n => n < 1 || n > soKy)) return toast(`⚠️ STT chân của tôi phải từ 1 đến ${soKy}`);
    if (!hk) { const eSo = $('#dfSoMy', m), nMy = eSo.value !== eSo.defaultValue || !my.length ? num('dfSoMy') || 1 : my.length; if (nMy > soKy) return toast(`⚠️ Số chân của tôi tối đa ${soKy}`);
      const csX = d ? x.S.chans.filter(c => c.dayId === d.id) : [], ok = i => { const c = csX.find(y => y.stt === i); return !c || c.memberId === 'me' || !x.S.kys.some(k => k.chanId === c.id); };
      if (my.length > nMy) my.splice(nMy); for (let i = 1; i <= soKy && my.length < nMy; i++) if (!my.includes(i) && ok(i)) my.push(i); if (my.length < nMy) return toast('⚠️ Không đủ chân trống'); }
    if (coKy && !hk) { const csA = x.S.chans.filter(c => c.dayId === d.id), maxK = Math.max(0, ...x.S.kys.filter(k => k.dayId === d.id).map(k => k.k));
      if (soKy < maxK) return toast(`⚠️ Dây đã có kỳ ${maxK} – số chân phải từ ${maxK} trở lên`);
      if (csA.some(c => c.stt > soKy && (c.memberId === 'me' || x.S.kys.some(k => k.chanId === c.id) || x.S.pays.some(p => p.chanId === c.id)))) return toast('⚠️ Không giảm được: chân số lớn đã có tiền đóng / đã hốt / là chân của bạn'); }
    if (coKy && !hk) { const cs = x.S.chans.filter(c => c.dayId === d.id), old = cs.filter(c => c.memberId === 'me'), bo = old.filter(c => !my.includes(c.stt));
      if (bo.some(c => x.S.kys.some(k => k.chanId === c.id) || x.S.pays.some(p => p.chanId === c.id))) return toast('⚠️ Không bỏ được chân đã có tiền đóng / đã hốt');
      if (my.some(n => { const c = cs.find(y => y.stt === n); return c && c.memberId !== 'me' && x.S.kys.some(k => k.chanId === c.id); })) return toast('⚠️ Chân này người khác đã hốt – chọn STT khác'); }
    const thamOn = $('#w_tham', m).style.display !== 'none', tham = thamOn ? num('dfTham') : 0; if (tham >= gop) return toast('⚠️ Thăm phải nhỏ hơn tiền hụi');
    if ((lo === 'botham' || (lo === 'gop' && ch === 'thamcd')) && !tham) return toast('⚠️ Nhập thăm cố định');
    const gd = lo === 'tuychinh' && ct === 'giaidoan' ? gdRead() : null; if (gd && !gd.length) return toast('⚠️ Nhập giai đoạn tiền đóng (từ kỳ – đến kỳ – sống đóng)'); if (gd && gd.some(g => g.song > gop)) return toast('⚠️ Tiền sống đóng phải ≤ tiền hụi');
    const dv = val('dfTDV'), ck = val('dfCk'); if (ck === 'ngaythang' && !val('dfNgK')) return toast('⚠️ Nhập ngày khui trong tháng');
    const o = { ten, loai: lo, gop, soChan: soKy, soKy, chuKy: hk ? 'ngay' : ck, soNgay: num('dfSoNg') || 1, ngayKhui: val('dfNgK') || '5', thieuNgay: 'cuoi', batDau: val('dfBd'), gioKhui: val('dfGio') ? [val('dfGio')] : [], quyDinh: val('dfQd'),
      sttTay: (() => { const e = $('#dfMy', m); return e.value !== e.defaultValue ? !!e.value.trim() : d ? !!d.sttTay : !!e.value.trim(); })(),
      thamCD: tham, cachHot: lo === 'gop' ? ch : lo === 'botham' ? 'thamcd' : lo === 'dau' || (lo === 'tuychinh' && ct === 'dau') ? 'dau' : 'xepky', congThuc: lo === 'tuychinh' ? ct : undefined, tenLoai: lo === 'tuychinh' ? val('dfTenLoai') : undefined, giaiDoan: gd,
      kieuThao: hk ? 'ky1' : val('dfKT'), tienDan: num('dfDan') || 0, thaoDV: dv, thaoPt: dv === 'pt' ? +String(val('dfThaoPt')).replace(',', '.') || 0 : 0, hoaHong: dv === 'pt' ? 0 : num('dfThao'),
      lanGop: lo === 'gop' ? Math.max(1, num('dfLG') || 1) : 1, giaoSau: lo === 'gop' ? num('dfGiao') || 0 : 0, giaSan: $('#w_giaSan', m).style.display !== 'none' ? num('dfGS') : 0, gioChot: val('dfGioChot') || '20:00', phatTre: ['gop', 'codinh', 'hotky1'].includes(lo) ? num('dfPhat') : 0, soPhan: 1, giaoHui: hk ? 'da' : undefined };
    const toChu = d ? val('dfChu') : u;
    const okE = selfEdit(u, s => { let dd = d && s.days.find(y => y.id === d.id);
      if (!dd) { dd = Object.assign({ id: uid0('d'), ma: '', buoi: ['chieu'], phiThamGia: 0, buoc: 10000, giaSan: 0, tienDan: 0, trangThai: 'chay', bankId: s.banks[0] ? 'b1' : '' }, o); s.days.push(dd); }
      else Object.assign(dd, o);
      if (coKy && !hk) { s.chans = s.chans.filter(c => c.dayId !== dd.id || c.stt <= soKy); for (let i = 1; i <= soKy; i++) if (!s.chans.some(c => c.dayId === dd.id && c.stt === i)) s.chans.push({ id: uid0('c'), dayId: dd.id, memberId: 'x', stt: i });
        s.chans.filter(c => c.dayId === dd.id).forEach(c => { c.memberId = my.includes(c.stt) ? 'me' : 'x'; }); }
      if (!coKy) { s.chans = s.chans.filter(c => c.dayId !== dd.id); if (hk) { const c = { id: uid0('c'), dayId: dd.id, memberId: 'me', stt: 1 }; s.chans.push(c); dd.nguoiNhan = c.id; dd.ngayGiao = new Date(dd.batDau + 'T08:00').toISOString(); }
        else for (let i = 1; i <= soKy; i++) s.chans.push({ id: uid0('c'), dayId: dd.id, memberId: my.includes(i) ? 'me' : 'x', stt: i }); }
      setTimeout(() => go('#/day/' + u + '/' + dd.id), 0); }, d ? '✔ Đã lưu dây' : hk ? '🎉 Đã thêm dây HK1 – mỗi ngày bấm Đánh dấu đã đóng' : (autoKy(o) ? '🎉 Đã thêm dây – app tự khui theo lịch' : '🎉 Đã thêm dây – ghi kỳ khui mỗi lần chủ hụi khui nhé'))
    if (okE && d && toChu && toChu !== u) hvDoiChu(u, toChu, d.id); };
};
// chuyển dây sang chủ hụi khác (hụi viên nhập nhầm chủ hụi)
window.hvDoiChu = (from, to, did) => { const db = selfDB(), x = db.list.find(y => 'self_' + y.id === from), y = db.list.find(z => 'self_' + z.id === to); if (!x || !y || x === y) return;
  Object.keys(x.S).forEach(k => { const a = x.S[k]; if (!Array.isArray(a)) return; const mv = a.filter(r => r && (k === 'days' ? r.id === did : r.dayId === did)); if (!mv.length) return;
    x.S[k] = a.filter(r => !mv.includes(r)); y.S[k] = (Array.isArray(y.S[k]) ? y.S[k] : []).concat(mv); });
  const dd = y.S.days.find(z => z.id === did); if (dd && !(y.S.banks || []).some(b => b.id === dd.bankId)) dd.bankId = (y.S.banks || [])[0] ? y.S.banks[0].id : '';
  x.t = y.t = Date.now(); selfSave(db); toast('✔ Đã chuyển dây sang chủ hụi ' + y.S.owner.name); setTimeout(() => { go('#/day/' + to + '/' + did); render(); }, 0); };
window.hvDayXoa = (uid, did) => askConfirm('Xóa dây này và mọi kỳ, tiền đóng đã ghi?', () => selfEdit(uid, s => { s.days = s.days.filter(d => d.id !== did); s.chans = s.chans.filter(c => c.dayId !== did); s.kys = s.kys.filter(k => k.dayId !== did); s.pays = s.pays.filter(p => p.dayId !== did); setTimeout(() => go('#/day'), 0); }, '🗑 Đã xóa dây'));

// ghi kỳ khui
window.hvGhiKy = (uid, did) => { ldU(uid); const d = day(did), done = doneKy(S, d), k = done + 1; if (k > d.soKy) return toast('✔ Dây đã khui đủ ' + d.soKy + ' kỳ');
  const cs = daysChans(S, did), mine = cs.filter(c => c.memberId === ME && !wonKy(S, c)), others = cs.filter(c => c.memberId !== ME && !wonKy(S, c));
  if (d.loai === 'hotky1') return toast('Dây HK1: bạn đã nhận hụi – mỗi ngày bấm ✅ Đánh dấu đã đóng');
  const thFix = !dauLike(d) && !(d.loai === 'gop' && d.cachHot === 'dau'), thamDf = thFix ? thamMD(d) : (d.giaSan || ''), thOn = !(thFix && !thamMD(d));
  const m = modal(`${cardH('✍️', `Ghi kỳ khui ${pad(k)}/${pad(d.soKy)} – ${esc(d.ten)}`)}
    <div class="field"><label>Ngày khui</label><input class="inp" id="gkNg" type="date" value="${ymd(kyDate(d, k))}"></div>
    <div class="field"><label>Ai hốt kỳ này?</label>${others.length ? `<label class="hv-rd"><input type="radio" name="gkAi" value="x" ${mine.some(c => wonP(S, c) === k) ? '' : 'checked'}> 👥 Người khác</label>` : ''}${mine.map((c, i) => `<label class="hv-rd"><input type="radio" name="gkAi" value="${c.id}" ${wonP(S, c) === k || (!others.length && !i && !mine.some(y => wonP(S, y) === k)) ? 'checked' : ''}> 👑 Tôi hốt – chân ${c.stt}${wonP(S, c) === k ? ' <small>(đến lượt theo xếp kỳ)</small>' : ''}</label>`).join('')}</div>
    ${thOn ? `<div class="field"><label>Thăm${thFix ? ' (cố định – sửa nếu kỳ này khác)' : ' (tiền bỏ thăm)'}</label>${moneyIn('gkTham', thamDf, 'VD: 150.000')}</div>` : ''}
    <label class="hv-rd"><input type="checkbox" id="gkDong"> ✅ Tôi đã đóng tiền kỳ này</label>
    <div class="f-note" id="gkTien"></div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="gkOk">✔ Lưu kỳ ${pad(k)}</button></div>`);
  const tinh = () => { const ai = ($('input[name=gkAi]:checked', m) || {}).value, tham = thOn ? num('gkTham') : 0, my = cs.filter(c => c.memberId === ME);
    const due = my.reduce((a, c) => { const w = wonKy(S, c); return a + (c.id === ai ? 0 : w && w < k ? d.gop : d.gop - tham + thaoK1(d, k)); }, 0);
    $('#gkTien', m).innerHTML = `Kỳ này bạn đóng: <b class="c-red">${money(due)}</b>${ai && ai !== 'x' ? ` · Bạn hốt, nhận khoảng <b class="c-green">${money(receiveOf(S, d, k, ai, tham).net)}</b>` : ''}`; };
  m.addEventListener('input', tinh); m.addEventListener('change', tinh); tinh();
  $('#gkOk', m).onclick = () => { const ai = ($('input[name=gkAi]:checked', m) || {}).value; if (!ai) return toast('⚠️ Chọn người hốt');
    const tham = thOn ? num('gkTham') : 0; if (tham >= d.gop) return toast('⚠️ Thăm phải nhỏ hơn tiền hụi'); const ng = val('gkNg') || ymd(kyDate(d, k)), dong = $('#gkDong', m).checked;
    selfEdit(uid, s => { const dd = s.days.find(y => y.id === did), fr = daysChans(s, did).filter(c => c.memberId !== 'me' && !wonKy(s, c)), cid = ai === 'x' ? (fr.find(c => wonP(s, c) === k) || fr[0]).id : ai;
      if (ng !== ymd(kyDate(dd, k))) { dd.lich = dd.lich || {}; dd.lich[k] = ng; }
      s.kys.push({ id: uid0('k'), dayId: did, k, chanId: cid, tham, cach: dauLike(dd) || dd.cachHot === 'dau' ? 'dau' : 'xepky', date: new Date(ng + 'T08:00').toISOString(), bids: [] });
      if (dong) daysChans(s, did).filter(c => c.memberId === 'me').forEach(c => { const a = dueOf(s, dd, c, k) - paidOf(s, c.id, k); if (a > 0) s.pays.push({ id: uid0('p'), dayId: did, chanId: c.id, k, amount: a, method: 'tm', note: 'Tự ghi', t: new Date(ng + 'T12:00').toISOString() }); });
    }, `✔ Đã ghi kỳ ${pad(k)}`); };
};
function hotRow(uid, d, k, p) { if (!autoKy(d) || !isSelf(uid)) return ''; const cs = daysChans(S, d.id), w = p.ky ? cs.find(c => c.id === p.ky.chanId) : cs.find(c => wonP(S, c) === k);
  const t = w && w.memberId === ME ? `<b class="c-green">👑 Tôi hốt – chân ${w.stt}</b>` : '<b>👥 Người khác</b>';
  return `<div class="hv-kv hot-pick" onclick="hvChonHot('${uid}','${d.id}',${k})"><span>👑 Người hốt</span><span>${t} <small class="c-blue">đổi ›</small></span></div>`; }
window.hvChonHot = (uid, did, k) => { ldU(uid); const d = day(did), ky = kyOf(S, did, k), cs = daysChans(S, did), cur = ky ? ky.chanId : (cs.find(c => wonP(S, c) === k) || {}).id;
  const mine = cs.filter(c => c.memberId === ME && (!wonKy(S, c) || wonKy(S, c) === k)), curMe = cs.some(c => c.id === cur && c.memberId === ME);
  const m = modal(`${cardH('👑', `Người hốt kỳ ${pad(k)} – ${esc(d.ten)}`)}<div class="f-note" style="margin:0 0 6px">Thăm cố định <b>${money(thamMD(d))}</b>. Người khác hốt thì không cần chọn.</div>
    <button class="hv-btn ${curMe ? 'w' : 'o'}" style="width:100%;margin-top:6px" onclick="hvDatHot('${uid}','${did}',${k},'x')">👥 Người khác${curMe ? '' : ' ✔'}</button>
    ${mine.map(c => `<button class="hv-btn ${c.id === cur ? 'o' : 'w'}" style="width:100%;margin-top:6px" onclick="hvDatHot('${uid}','${did}',${k},'${c.id}')">👑 Tôi hốt – chân ${c.stt}${c.id === cur ? ' ✔' : ''}</button>`).join('') || '<div class="empty">Các chân của bạn đã hốt hết</div>'}
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button></div>`); };
window.hvDatHot = (uid, did, k, ai) => selfEdit(uid, s => { const dd = s.days.find(y => y.id === did); let kk = s.kys.find(y => y.dayId === did && y.k === k);
  const fr = daysChans(s, did).filter(c => c.memberId !== 'me' && (!wonKy(s, c) || wonKy(s, c) === k)), cc = kk && s.chans.find(c => c.id === kk.chanId);
  const cid = ai !== 'x' ? ai : cc && cc.memberId !== 'me' ? cc.id : (fr.find(c => wonP(s, c) === k) || fr.find(c => !wonP(s, c)) || fr[0] || {}).id;
  if (!cid) return toast('⚠️ Không còn chân người khác');
  if (!kk) { kk = { id: uid0('k'), dayId: did, k, chanId: cid, tham: thamMD(dd, k), cach: 'xepky', date: kyDate(dd, k).toISOString(), bids: [] }; s.kys.push(kk); } else kk.chanId = cid;
  setTimeout(() => { document.querySelectorAll('.modal-bg').forEach(e => e.remove()); hvPhieu(uid, did, k); }, 0); }, ai === 'x' ? '✔ Kỳ ' + pad(k) + ': người khác hốt' : '👑 Kỳ ' + pad(k) + ': bạn hốt');
window.hvSuaKy = (uid, did, k) => { ldU(uid); const d = day(did), ky = kyOf(S, did, k) || (autoKy(d) ? { k, chanId: (daysChans(S, did).find(c => wonP(S, c) === k) || {}).id, tham: thamMD(d, k) } : null); if (!ky) return toast('Kỳ này chưa ghi');
  const cs = daysChans(S, did), w0 = c => { const w = wonKy(S, c); return !w || w === k; }, mine = cs.filter(c => c.memberId === ME && w0(c)), others = cs.filter(c => c.memberId !== ME && w0(c)), cur = cs.find(c => c.id === ky.chanId);
  const thOn = !(!dauLike(d) && !(d.loai === 'gop' && d.cachHot === 'dau') && !thamMD(d) && !ky.tham);
  const m = modal(`${cardH('✏️', `Sửa kỳ ${pad(k)} – ${esc(d.ten)}`)}
    <div class="field"><label>Ngày khui</label><input class="inp" id="skNg" type="date" value="${ymd(kyDate(d, k))}"></div>
    <div class="field"><label>Ai hốt kỳ này?</label>${others.length ? `<label class="hv-rd"><input type="radio" name="skAi" value="x" ${cur && cur.memberId !== ME ? 'checked' : ''}> 👥 Người khác</label>` : ''}${mine.map(c => `<label class="hv-rd"><input type="radio" name="skAi" value="${c.id}" ${c.id === ky.chanId ? 'checked' : ''}> 👑 Tôi hốt – chân ${c.stt}</label>`).join('')}</div>
    ${thOn ? `<div class="field"><label>Thăm</label>${moneyIn('skTham', ky.tham || 0)}</div>` : ''}
    <div class="f-note">Tiền đã đóng kỳ này giữ nguyên – app tự tính lại còn thiếu / dư.</div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="skOk">✔ Lưu</button></div>`);
  $('#skOk', m).onclick = () => { const ai = ($('input[name=skAi]:checked', m) || {}).value; if (!ai) return toast('⚠️ Chọn người hốt');
    const tham = thOn ? num('skTham') : 0; if (tham >= d.gop) return toast('⚠️ Thăm phải nhỏ hơn tiền hụi'); const ng = val('skNg');
    selfEdit(uid, s => { const dd = s.days.find(y => y.id === did), kk = s.kys.find(y => y.dayId === did && y.k === k) || (o => (s.kys.push(o), o))({ id: uid0('k'), dayId: did, k, chanId: ky.chanId || '', tham: 0, cach: 'xepky', date: kyDate(dd, k).toISOString(), bids: [] }), cc = s.chans.find(c => c.id === kk.chanId);
      kk.chanId = ai === 'x' ? (cc && cc.memberId !== 'me' ? cc.id : daysChans(s, did).find(c => c.memberId !== 'me' && (!wonKy(s, c) || wonKy(s, c) === k)).id) : ai; kk.tham = tham;
      if (ng) { dd.lich = dd.lich || {}; if (ng !== ymd(kyDate(dd, k))) dd.lich[k] = ng; kk.date = new Date(ng + 'T08:00').toISOString(); }
      setTimeout(() => { document.querySelectorAll('.modal-bg').forEach(e => e.remove()); hvPhieu(uid, did, k, 1); }, 0); }, '✔ Đã sửa kỳ ' + pad(k)); };
};
window.hvXoaKy = (uid, did) => { ldU(uid); const d = day(did), k = doneKy(S, d); if (!k) return toast('Chưa có kỳ nào');
  askConfirm(`Xóa kỳ ${pad(k)} vừa ghi (và tiền đóng kỳ đó)?`, () => selfEdit(uid, s => { s.kys = s.kys.filter(x => !(x.dayId === did && x.k === k)); s.pays = s.pays.filter(p => !(p.dayId === did && p.k === k)); const dd = s.days.find(y => y.id === did); if (dd.lich) delete dd.lich[k]; }, '↩ Đã xóa kỳ ' + pad(k))); };

// 💯 Tất toán (đóng xong cả dây) / Đóng trước đến kỳ N
const myDue = (d, k) => daysChans(S, d.id).filter(c => c.memberId === ME).reduce((a, c) => a + Math.max(0, dueOf(S, d, c, k) - paidOf(S, c.id, k)), 0);
const paidToK = (d, k0) => { let q = Math.max(1, k0); for (; q <= d.soKy; q++) { const p = phieuOf(d, q); if (p.due > 0 && p.paid < p.due) break; } return q - 1; };
window.hvTatToan = (uid, did) => { ldU(uid); const d = day(did), done = selfDone(d), t0 = paidToK(d, 1);
  const tong = k => { let a = 0; for (let q = 1; q <= k; q++) a += myDue(d, q); return a; }, conHet = tong(d.soKy);
  const opts = []; for (let k = Math.max(done + 1, 1); k < d.soKy; k++) opts.push(`<option value="${k}">Kỳ ${pad(k)} · ${fdate(kyDate(d, k))} · ${money(tong(k))}</option>`);
  const coTT = S.pays.some(p => p.dayId === did && ['Tất toán', 'Đóng trước'].includes(p.note));
  const m = modal(`${cardH('💯', 'Tất toán / Đóng trước – ' + esc(d.ten))}
    <div class="f-note" style="margin:0 0 8px">${d.tatToan ? `✅ Dây đã <b>tất toán</b> ngày ${fdate(d.tatToan)}.` : t0 > done ? `🟣 Đã đóng trước đến <b>kỳ ${pad(t0)}</b> (${fdate(kyDate(d, t0))}).` : 'Kỳ tới chưa khui tạm tính theo thăm cố định / thăm tối thiểu.'}</div>
    <button class="hv-btn o" style="width:100%" ${conHet ? '' : 'disabled'} onclick="hvTTLuu('${uid}','${did}',${d.soKy},1)">💯 Tất toán – đóng xong cả dây<br><b>${money(conHet)}</b> <small>(tới kỳ ${pad(d.soKy)} · mãn ${fdate(kyDate(d, d.soKy))})</small></button>
    ${opts.length ? `<div class="field" style="margin-top:10px"><label>📅 Đóng trước đến kỳ</label><select class="inp" id="ttK">${opts.join('')}</select></div><button class="hv-btn w" style="width:100%" onclick="hvTTLuu('${uid}','${did}',+document.getElementById('ttK').value,0)">✅ Đóng trước đến kỳ đã chọn</button>` : ''}
    ${coTT ? `<button class="hv-btn w" style="width:100%;margin-top:8px" onclick="hvTTBo('${uid}','${did}')">↩ Bỏ tất toán / đóng trước</button>` : ''}
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button></div>`); };
window.hvTTLuu = (uid, did, K, het) => { ldU(uid); const d = day(did), done = selfDone(d); let tien = 0; for (let q = 1; q <= K; q++) tien += myDue(d, q);
  askConfirm(het ? `Tất toán dây ${d.ten} – đóng ${money(tien)}?` : `Đóng trước đến kỳ ${pad(K)} (${fdate(kyDate(d, K))}) – ${money(tien)}?`, () => selfEdit(uid, s => { const dd = s.days.find(y => y.id === did), t = new Date().toISOString(), g = uid0('g');
    s.chans.filter(c => c.dayId === did && c.memberId === 'me').forEach(c => { for (let q = 1; q <= K; q++) { const a = dueOf(s, dd, c, q) - paidOf(s, c.id, q); if (a > 0) s.pays.push({ id: uid0('p'), dayId: did, chanId: c.id, k: q, amount: a, method: 'ck', note: q > done ? (het ? 'Tất toán' : 'Đóng trước') : 'Tự ghi', g, t }); } });
    if (het) dd.tatToan = t; setTimeout(() => document.querySelectorAll('.modal-bg').forEach(e => e.remove()), 0); }, het ? '💯 Đã tất toán dây' : '✅ Đã đóng trước đến kỳ ' + pad(K))); };
window.hvTTBo = (uid, did) => askConfirm('Bỏ tất toán / đóng trước (xóa các khoản đóng trước của dây này)?', () => selfEdit(uid, s => { s.pays = s.pays.filter(p => !(p.dayId === did && ['Tất toán', 'Đóng trước'].includes(p.note))); delete s.days.find(y => y.id === did).tatToan; setTimeout(() => document.querySelectorAll('.modal-bg').forEach(e => e.remove()), 0); }, '↩ Đã bỏ'));
// đánh dấu đã đóng
window.hvDanhDau = (uid, did) => { ldU(uid); const d = day(did), done = selfDone(d), my = daysChans(S, did).filter(c => c.memberId === ME);
  const rows = []; for (let k = 1; k <= Math.min(d.soKy, done + 1); k++) { const due = my.reduce((a, c) => a + dueOf(S, d, c, k), 0), paid = my.reduce((a, c) => a + paidOf(S, c.id, k), 0); if (due) rows.push({ k, due, paid }); }
  const m = modal(`${cardH('✅', 'Đánh dấu đã đóng – ' + esc(d.ten))}<div class="f-note" style="margin:0 0 6px">Tick các kỳ bạn đã đóng cho chủ hụi. Kỳ tới (chưa khui) tạm tính đủ tiền.</div>
    <div class="hv-scroll" style="max-height:50vh">${rows.map(r => `<label class="hv-rd"><input type="checkbox" value="${r.k}" ${r.paid >= r.due ? 'checked' : ''}> Kỳ ${pad(r.k)}${r.k > done ? ' <small>(kỳ tới)</small>' : ''} · ${fdate(kyDate(d, r.k)).slice(0, 5)} · <b>${money(r.due)}</b>${r.paid && r.paid < r.due ? ` <small class="c-red">(đã đóng ${money(r.paid)})</small>` : ''}</label>`).join('') || '<div class="empty">Chưa có kỳ cần đóng</div>'}</div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="ddOk">✔ Lưu</button></div>`);
  $('#ddOk', m).onclick = () => { const on = new Set([...m.querySelectorAll('input[type=checkbox]:checked')].map(i => +i.value));
    selfEdit(uid, s => { const dd = s.days.find(y => y.id === did); rows.forEach(r => { const cs = s.chans.filter(c => c.dayId === did && c.memberId === 'me');
      if (on.has(r.k)) cs.forEach(c => { const a = dueOf(s, dd, c, r.k) - paidOf(s, c.id, r.k); if (a > 0) s.pays.push({ id: uid0('p'), dayId: did, chanId: c.id, k: r.k, amount: a, method: 'tm', note: r.k > done ? 'Đóng trước' : 'Tự ghi', t: new Date().toISOString() }); });
      else { const ids = new Set(cs.map(c => c.id)); s.pays = s.pays.filter(p => !(ids.has(p.chanId) && p.k === r.k)); } }); }, '✔ Đã cập nhật tiền đóng'); };
};
// ⏩ Dây chơi lâu nhập lại: ghi đã đóng hết các kỳ tới hôm nay hoặc tới kỳ hụi viên chọn
window.hvDongToi = (uid, did) => { ldU(uid); const d = day(did), done = (() => { let n = 0; for (let k = 1; k <= d.soKy; k++) if (d0(kyDate(d, k)) <= D0()) n = k; return n; })(), my = daysChans(S, did).filter(c => c.memberId === ME);
  const con = K => { let t = 0, n = 0; for (let k = 1; k <= K; k++) { const a = my.reduce((s2, c) => s2 + Math.max(0, dueOf(S, d, c, k) - paidOf(S, c.id, k)), 0); if (a > 0) { t += a; n++; } } return { t, n }; };
  const opt = Array.from({ length: d.soKy }, (_, i) => i + 1).map(k => `<option value="${k}" ${k === Math.max(1, done) ? 'selected' : ''}>Kỳ ${pad(k)} · ${fdate(kyDate(d, k))}${k === done ? ' (kỳ hiện tại)' : k > done ? ' – đóng trước' : ''}</option>`).join('');
  const m = modal(`${cardH('⏩', 'Đã đóng tới – ' + esc(d.ten))}<div class="f-note" style="margin:0 0 8px">Dây chơi lâu nhập lại: app ghi <b>đã đóng đủ</b> tất cả các kỳ từ kỳ 01 tới kỳ bạn chọn (kỳ bạn hốt không tính). Ghi sai thì vào <b>🕘 Lịch sử đóng tiền</b> bấm Bỏ.</div>
    <label class="hv-rd"><input type="radio" name="dtK" value="nay" ${done ? 'checked' : 'disabled'}> 📅 Tới hôm nay ${done ? `– kỳ <b>${pad(done)}</b> <small>(khui ${fdate(kyDate(d, done))})</small>` : '<small>(chưa tới kỳ 1)</small>'}</label>
    <label class="hv-rd"><input type="radio" name="dtK" value="ky" ${done ? '' : 'checked'}> 🔢 Tới kỳ <select class="inp" id="dtSel" style="width:auto;display:inline-block;margin-left:6px">${opt}</select></label>
    <div class="pay-line" id="dtXem" style="margin-top:8px"></div>
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-pink" id="dtOk">✔ Ghi đã đóng</button></div>`);
  const K = () => m.querySelector('input[name=dtK]:checked').value === 'nay' ? done : +$('#dtSel', m).value;
  const xem = () => { const k = K(), r = con(k); $('#dtXem', m).innerHTML = r.n ? `<span>Kỳ 01 → ${pad(k)}: còn <b>${r.n}</b> kỳ chưa ghi đóng</span><b class="c-red">${money(r.t)}</b>` : `<span class="c-green">✅ Kỳ 01 → ${pad(k)} đã ghi đóng đủ</span>`; $('#dtOk', m).disabled = !r.n; };
  m.querySelectorAll('input[name=dtK]').forEach(i => i.onchange = xem); $('#dtSel', m).onchange = () => { m.querySelector('input[value=ky]').checked = true; xem(); }; xem();
  $('#dtOk', m).onclick = () => { const k0 = K(), now = new Date();
    selfEdit(uid, s => { const dd = s.days.find(y => y.id === did), cs = s.chans.filter(c => c.dayId === did && c.memberId === 'me'), g = uid0('g');
      for (let k = 1; k <= k0; k++) { const t = kyDate(dd, k), at = (t > now ? now : new Date(t.getFullYear(), t.getMonth(), t.getDate(), 12)).toISOString();
        cs.forEach(c => { const a = dueOf(s, dd, c, k) - paidOf(s, c.id, k); if (a > 0) s.pays.push({ id: uid0('p'), dayId: did, chanId: c.id, k, amount: a, method: 'tm', note: k > done ? 'Đóng trước' : 'Nhập lại – đã đóng tới kỳ ' + k0, g, t: at }); }); } }, `✔ Đã ghi đóng tới kỳ ${pad(k0)}`); };
};
function selfViec(x, d) { if (d.loai === 'hotky1') return card('🚀 Việc cần làm', `<div class="f-note" style="margin:0">Dây hốt kỳ 1: bạn đã nhận hụi kỳ đầu. Mỗi ngày đóng xong bấm <b>✅ Đánh dấu đã đóng</b> bên dưới.</div>`);
  const done = selfDone(d), no = [], u = x.uid; for (let k = 1; k <= done; k++) { const p = phieuOf(d, k); if (p.con > 0) no.push(p); }
  const kt = done < d.soKy && d.trangThai !== 'ketthuc' ? done + 1 : 0;
  const hb = (cls, t, f) => `<button class="hv-btn ${cls}" style="width:100%;margin-top:7px" onclick="${f}">${t}</button>`;
  return card('🚀 Việc cần làm', (no.length ? no.slice(0, 4).map(p => `<div class="hv-due qua" onclick="hvPhieu('${u}','${d.id}',${p.k})"><span><b>Kỳ ${pad(p.k)}</b> · ${fdate(kyDate(d, p.k)).slice(0, 5)} ${p.hot ? '<b class="c-green">👑 Bạn hốt</b>' : ''}<br><small>${p.hot ? 'Còn nhận / đóng' : 'Còn phải đóng'} · đã góp ${p.lan.length} lần</small></span><b class="c-red">${money(p.con)} ›</b></div>`).join('')
      + hb('o', `💵 Đóng tiền kỳ ${pad(no[0].k)}`, `hvPhieu('${u}','${d.id}',${no[0].k})`) : (done ? `<div class="hv-due"><span>✅ <b>Đã đóng đủ</b> các kỳ đã khui (${done}/${d.soKy})</span></div>` : `<div class="hv-due"><span>🕐 Dây <b>chưa khui kỳ nào</b> – chưa cần đóng tiền</span></div>`))
    + (kt && autoKy(d) ? `<div class="hv-buoc"><b>Kỳ tới: ${pad(kt)}</b> – ngày ${fdate(kyDate(d, kt))}<br>Dây xếp kỳ – thăm cố định <b>${money(thamMD(d, kt))}</b>: app <b>tự khui theo lịch</b>, chân số mấy hốt kỳ đó. Chỉ cần bấm <b>Đóng tiền</b> mỗi kỳ.</div>` : '')
    + (kt && !autoKy(d) ? `<div class="hv-buoc"><b>Kỳ tới: ${pad(kt)}</b> – ngày ${fdate(kyDate(d, kt))}<br>Khi chủ hụi khui xong, bấm nút dưới để ghi <b>ai hốt, thăm bao nhiêu</b>. App tự tính tiền bạn phải đóng.</div>${hb('w', `👑 Ghi kết quả khui kỳ ${pad(kt)}`, `hvGhiKy('${u}','${d.id}')`)}` : '')
    + (autoKy(d) ? '' : `<div class="f-note" style="margin:8px 0 0">💡 Cách dùng: <b>1.</b> Chủ hụi khui → Ghi kết quả khui · <b>2.</b> Đóng tiền → bấm Đóng tiền (góp nhiều lần được) · <b>3.</b> Kỳ bạn hốt → chọn "Tôi hốt" khi ghi kết quả.</div>`)); }
function selfDayBar(x, d) { const done = selfDone(d), hk = d.loai === 'hotky1', kt = d.trangThai === 'ketthuc', b = (ic, t, f, cls, dis) => `<button class="${cls || ''}" onclick="${f}" ${dis ? 'disabled' : ''}><i>${ic}</i>${t}</button>`;
  return `<div class="hv-card self-bar"><div class="hv-h">✍️ Sổ tự ghi – ${esc(S.owner.name)}</div>
    <div class="f-note" style="margin:0 0 6px">📆 Mãn kỳ (dự kiến): <b>${fdate(kyDate(d, d.soKy))}</b> · Góp <b>${lanGopN(d)} ${d.loai === 'gop' && !(+d.lanGop > 1) ? 'ngày' : 'lần'}/kỳ</b>${d.giaSan ? ` · Thăm kêu tối thiểu <b>${money(d.giaSan)}</b>` : ''} · ${kt ? '<b class="c-green">🏁 Đã kết thúc</b>' : '<b>Đang hoạt động</b>'}</div>
    <div class="self-btns">${hk || autoKy(d) ? '' : b('✍️', 'Ghi kỳ khui ' + (done < d.soKy ? pad(done + 1) : ''), `hvGhiKy('${x.uid}','${d.id}')`, 'pri', kt)}
    ${b('🧾', 'Phiếu đóng / góp', `DONG.tab='phieu';DONG.sel='${x.uid}/${d.id}';go('#/dong')`)}${b('✅', 'Đánh dấu đã đóng', `hvDanhDau('${x.uid}','${d.id}')`, hk ? 'pri' : '')}${b('⏩', 'Đã đóng tới…', `hvDongToi('${x.uid}','${d.id}')`)}
    ${hk || autoKy(d) ? '' : b('↩️', 'Xóa kỳ cuối', `hvXoaKy('${x.uid}','${d.id}')`, '', !done)}${b('✏️', 'Sửa dây / thêm chân', `hvDayForm('${x.uid}','${d.id}')`)}${b(kt ? '🏁' : d.trangThai === 'tamdung' ? '⏸' : '🚦', 'Trạng thái dây', `hvKetThuc('${x.uid}','${d.id}')`)}
    ${b('👤', 'Sửa chủ hụi', `hvChuForm('${x.uid}')`)}${b('🗑️', 'Xóa dây', `hvDayXoa('${x.uid}','${d.id}')`)}</div>${CLOUD ? `<div class="self-st" id="selfSt">${selfSt || '☁️ Sổ lưu trên máy chủ'}</div>` : '<div class="self-st">💾 Sổ lưu trên máy này</div>'}</div>`; }
const selfEmpty = () => `${hvTop('Sổ hụi của tôi', esc((selfDB().acc || {}).name || '') + ' · ' + esc(phoneVN(hvPhone())))}<div class="hv-main" style="max-width:560px;margin:0 auto">${card('👋 Bắt đầu ghi sổ hụi', `<div style="font-weight:700;line-height:1.6">1️⃣ Thêm <b>chủ hụi</b> bạn đang chơi<br>2️⃣ Thêm <b>dây hụi</b>: tiền hụi, số chân, chu kỳ, ngày khui, chân của bạn<br>3️⃣ Mỗi lần khui: bấm <b>Ghi kỳ khui</b> (ai hốt, thăm bao nhiêu)<br>→ App tự tính tiền phải đóng, lịch đóng, lịch hốt, lời / lỗ, nhắc hạn.</div><button class="hv-btn o" style="width:100%;margin-top:10px" onclick="hvChuForm()">➕ Thêm chủ hụi & dây đầu tiên</button><button class="hv-btn w" style="width:100%;margin-top:8px" onclick="xemHD('hv')">🎬 Xem video hướng dẫn</button><button class="hv-btn w" style="width:100%;margin-top:8px" onclick="hvNhap()">📥 Nhập dây từ app khác</button><button class="hv-btn w" style="width:100%;margin-top:8px" onclick="hvOut()">🚪 Đăng xuất</button>`)}</div>`;

// nhập dữ liệu từ app khác vào sổ tự ghi
window.hvNhap = () => { const m = modal(`${cardH('📥', 'Nhập dây hụi từ app khác')}${NHAP_HD}<div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-white" id="nhXemBtn">👁 Xem trước</button><button class="btn btn-pink" id="nhOk" disabled>📥 Nhập</button></div>`);
  const thu = () => { const o = nhapDocMa($('#nhMa', m).value); if (!o || !Array.isArray(o.chu)) throw new Error('Mã chưa đúng – kiểm tra lại đã dán đủ'); const db = selfDB(), a = db.acc || {}, out = [];
    o.chu.forEach(c => { let x = db.list.find(y => y.S.owner.name.toLowerCase() === String(c.ten || '').toLowerCase());
      if (!x) { x = { id: uid0('ch'), t: Date.now(), S: { v: 1, hv: 1, self: 1, owner: { name: c.ten || 'Chủ hụi', shop: c.shop || 'Hụi ' + (c.ten || ''), phone: c.sdt || '', address: '' }, banks: c.stk ? [{ id: 'b1', bank: c.bank || '', no: c.stk, holder: c.chuTk || '', def: true }] : [], plan: 'PRO', members: [{ id: 'me', name: a.name || 'Tôi', phone: a.phone || '' }], days: [], chans: [], kys: [], pays: [], bills: [], logs: [], phat: [] } }; db.list.push(x); }
      (c.day || []).forEach(dd => { const my = (dd.my || [1]).map(Number); out.push({ chu: x.S.owner.name, d: nhapDay(x.S, dd, i => my.includes(i) ? 'me' : 'x'), s: x.S }); }); });
    return { db, out }; };
  $('#nhXemBtn', m).onclick = () => { try { const r = thu(); $('#nhXem', m).innerHTML = `✅ Đọc được <b>${r.out.length} dây</b>:<br>` + r.out.map(y => `• ${esc(y.chu)} – ${esc(y.d.ten)} · ${money(y.d.gop)} · ${y.d.soChan} chân · đã khui ${y.s.kys.filter(k => k.dayId === y.d.id).length}/${y.d.soKy} kỳ`).join('<br>'); $('#nhOk', m).disabled = false; } catch (e) { $('#nhXem', m).innerHTML = `<span class="c-red">⚠️ ${esc(e.message)}</span>`; $('#nhOk', m).disabled = true; } };
  $('#nhOk', m).onclick = () => { try { const r = thu(); selfSave(r.db); closeModal(); toast(`📥 Đã nhập ${r.out.length} dây`); go('#/day'); render(); } catch (e) { toast('⚠️ ' + e.message); } };
};

/* ---------- ĐÓNG / HỐT HỤI (sổ tự ghi): phiếu từng kỳ, góp nhiều lần · chân của tôi · tổng kết chủ hụi ---------- */
const DONG = { tab: 'bill', sel: '', q: '' };
window.hvShTong = () => { const ck = [...document.querySelectorAll('.sh-ck:checked')], t = ck.reduce((a, e) => a + +e.dataset.t, 0), b = $('#shGop'); if (b) { b.disabled = !ck.length; b.innerHTML = ck.length ? `💵 Góp ${ck.length} kỳ đã chọn: <b>${money(t)}</b>` : '☑ Tích chọn kỳ để góp'; } };
window.hvGopKy = (uid, did) => { const ks = [...document.querySelectorAll('.sh-ck:checked')].map(e => +e.dataset.k); if (!ks.length) return; ldU(uid); const d = day(did), t = ks.reduce((a, k) => a + phieuOf(d, k).con, 0);
  askConfirm(`Ghi đã góp ${ks.length} kỳ (${ks.join(', ')}) – ${money(t)}?`, () => selfEdit(uid, s => { const dd = s.days.find(y => y.id === did), g = uid0('g'), tm = new Date().toISOString();
    ks.forEach(k => { const my = s.chans.filter(c => c.dayId === did && c.memberId === 'me'); my.forEach(c => { const a = Math.max(0, dueOf(s, dd, c, k) - paidOf(s, c.id, k)); if (a > 0 && wonP(s, c) !== k) s.pays.push({ id: uid0('p'), dayId: did, chanId: c.id, k, amount: a, method: 'tm', note: 'Góp kỳ', g, t: tm }); }); }); }, `✔ Đã góp ${ks.length} kỳ – ${money(t)}`)); };
const dauLike = d => hotMode(d) === 'dau'; // đấu thăm (kể cả hụi góp hốt kiểu đấu) – thăm chỉ biết khi khui
const lanAmtI = (due, N, i) => { const per = Math.floor(due / N); return i < N ? per : due - per * (N - 1); };
const lanCum = (due, N, i) => i <= 0 ? 0 : i >= N ? due : Math.floor(due / N) * i;
const lanNgay = (d, k, i) => addDays(kyDate(d, k), i - 1);
const lanGopN = (d, k) => { if (d.loai !== 'gop') return 1; /* chỉ hụi góp mới góp nhiều lần */ if (+d.lanGop > 1) return +d.lanGop; k = k || 1; return Math.max(1, Math.round((d0(kyDate(d, k + 1)) - d0(kyDate(d, k))) / 864e5)); };
function phieuOf(d, k) { const my = daysChans(S, d.id).filter(c => c.memberId === ME), done = selfDone(d), ky = kyOf(S, d.id, k), hot = ky ? my.find(c => c.id === ky.chanId) : my.find(c => wonP(S, c) === k);
  let song = 0, chet = 0, nSong = 0, nChet = 0;
  my.forEach(c => { const w = wonP(S, c), a = dueOf(S, d, c, k); if (w === k || (ky && ky.chanId === c.id)) return; if (w && w < k) { chet += a; nChet++; } else { song += a; nSong++; } });
  const ids = new Set(my.map(c => c.id)), ps = S.pays.filter(p => p.dayId === d.id && p.k === k && ids.has(p.chanId)), paid = ps.reduce((a, p) => a + p.amount, 0), G = {};
  ps.forEach(p => { const g = p.g || p.id; G[g] = G[g] || { g, t: p.t, amount: 0, note: p.note || '' }; G[g].amount += p.amount; });
  const due = song + chet, N = lanGopN(d, k);
  return { d, k, ky, hot, nhan: hot && d.loai !== 'hotky1' ? receiveOf(S, d, k, hot.id).net : 0, tham: ky ? ky.tham : thamTT(d, k), song, chet, nSong, nChet, due, paid, con: Math.max(0, due - paid), lan: Object.values(G).sort((a, b) => new Date(a.t) - new Date(b.t)), N, moiLan: Math.floor(due / N), uoc: k > done, done, date: kyDate(d, k) };
}
const phieuSt = p => p.hot && !p.due ? ['👑 Hốt', 'hot'] : !p.due ? ['—', 'xam'] : p.paid >= p.due ? ['Đã xong', 'xanh'] : p.paid ? [`Góp ${p.lan.length}/${p.N}`, 'vang'] : p.uoc ? ['Chưa tới', 'xam'] : ['Chưa đóng', 'do'];
const selfDays = () => hvAll(x => x.self ? S.days.filter(d => memberInDay(S, d, ME).chans.length).map(d => ({ x, d })) : []);
H.tongday = () => `<div class="hv-main" style="max-width:1200px;margin:0 auto">${dongChu() || card('', '<div class="empty">Chưa có chủ hụi</div>')}</div>`; // tổng các dây đã chơi theo từng chủ hụi
H.dong = () => { if (!hvSelf()) { setTimeout(() => go('#/home'), 0); return ''; }
  const seg = `<div class="tk-seg dong-seg">${[['bill', '🧾 Bill ngày'], ['phieu', '💵 Phiếu từng kỳ'], ['chan', '🦶 Chân của tôi']].map(([k, t]) => `<button class="${DONG.tab === k ? 'on' : ''}" onclick="DONG.tab='${k}';render()">${t}</button>`).join('')}</div>`;
  if (DONG.tab === 'bill') return `<div class="hv-main" style="max-width:1200px;margin:0 auto">${card('', seg)}${dongBillNgay()}</div>`;
  if (DONG.tab === 'chan') return `<div class="hv-main" style="max-width:1200px;margin:0 auto">${card('', seg)}${dongChan()}</div>`;
  if (DONG.tab === 'chu') { DONG.tab = 'bill'; setTimeout(() => go('#/tongday'), 0); return ''; }
  const ds = selfDays(), q = DONG.q.toLowerCase(), list = ds.filter(y => !q || (y.d.ten + ' ' + y.x._S.owner.name).toLowerCase().includes(q));
  const noOf = y => { ld(y.x); let n = 0; for (let k = 1; k <= Math.min(y.d.soKy, selfDone(y.d)); k++) { const p = phieuOf(y.d, k); if (p.due && p.paid < p.due) n++; } return n; };
  let cur = ds.find(y => y.x.uid + '/' + y.d.id === DONG.sel) || list[0];
  const left = card('', seg + `<input class="inp" placeholder="🔍 Tìm dây / chủ hụi" value="${esc(DONG.q)}" oninput="DONG.q=this.value;clearTimeout(window.__dq);window.__dq=setTimeout(()=>{render();const e=document.querySelector('.dong-q');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}},350)" style="margin:8px 0" class="inp dong-q">`)
    + card(`📚 Dây hụi (${list.length})`, list.map(y => { const n = noOf(y); return `<div class="hv-it c${y.x.ci} ${y === cur ? 'on' : ''}" onclick="DONG.sel='${y.x.uid}/${y.d.id}';render()"><span class="av" style="color:${mauDay(y.d)}">💵</span><div class="tx"><b style="color:${mauDay(y.d)}">${esc(y.d.ten)}</b>${y.d.trangThai === 'ketthuc' ? ' <small class="c-green">· Đã kết thúc</small>' : ''}<br>${esc(y.x._S.owner.name)} · Kỳ ${selfDone(y.d)}/${y.d.soKy}</div>${n ? `<b class="bd-no">${n}</b>` : '<span class="ar">›</span>'}</div>`; }).join('') || '<div class="empty">Chưa có dây – thêm ở tab Dây hụi của tôi</div>');
  if (!cur) return two(left, card('', '<div class="empty">Chưa có dây</div>'));
  ld(cur.x); const d = cur.d, rows = []; for (let k = 1; k <= d.soKy; k++) rows.push(phieuOf(d, k));
  const right = card(`🧾 Phiếu từng kỳ – ${esc(d.ten)}`, `<div class="f-note" style="margin:0 0 6px">Bấm vào kỳ để <b>góp tiền</b> (góp nhiều lần trong kỳ: ${lanGopN(d)} lần/kỳ), xem ngày góp, góp xong.</div>
    <div class="hv-scroll sh-wrap"><table class="hv-tb sh-tb"><tr><th>Kỳ</th><th>Ngày</th><th>Đóng / Hốt</th><th class="r">Thăm</th><th class="r">Phải đóng</th><th class="r">Đã góp</th><th>Tình trạng</th></tr>${rows.map(p => { const st = phieuSt(p);
      return `<tr class="${p.hot ? 'sh-me' : p.k === p.done + 1 ? 'sh-now' : p.uoc ? 'sh-fut' : ''}" onclick="hvPhieu('${cur.x.uid}','${d.id}',${p.k})"><td><b>${pad(p.k)}</b></td><td>${fdate(p.date).slice(0, 5)}</td><td>${p.hot ? `<b class="c-red">👑 Hốt ${p.nhan ? money(p.nhan) : ''}</b>` : 'Đóng hụi'}</td><td class="r">${p.ky || !dauLike(d) ? money(p.tham || 0) : ''}</td><td class="r"><b>${p.uoc && dauLike(d) && p.nSong ? '≤ ' : ''}${money(p.due)}</b></td><td class="r">${p.paid ? money(p.paid) : ''}${p.N > 1 && p.due ? `<br><small>${p.lan.length}/${p.N} lần</small>` : ''}</td><td><span class="sh-st ${st[1]}">${st[0]}</span></td></tr>`; }).join('')}</table></div>`);
  return two(left, right);
};
window.hvLanTick = (i, on, due, N, paid) => { document.querySelectorAll('.lan-ck').forEach(e => { const j = +e.dataset.i; if (on && j <= i) e.checked = true; if (!on && j >= i) e.checked = false; });
  const ck = [...document.querySelectorAll('.lan-ck:checked')].map(e => +e.dataset.i), b = $('#lanOk'); if (!b) return; const mx = ck.length ? Math.max(...ck) : 0, t = Math.max(0, lanCum(due, N, mx) - paid);
  b.disabled = !ck.length; b.dataset.t = t; b.dataset.l = ck.length ? Math.min(...ck) + (ck.length > 1 ? '–' + mx : '') : ''; b.innerHTML = ck.length ? `✅ Góp ${ck.length} ${b.closest('.modal-bg') && b.closest('.modal-bg').querySelector('.gd-ls') ? 'ngày' : 'lần'} đã chọn: <b>${money(t)}</b>` : (b.closest('.modal-bg') && b.closest('.modal-bg').querySelector('.gd-ls') ? '☑ Tích chọn ngày để góp' : '☑ Tích chọn lần để góp'); };
window.hvChonLan = (ng, tien) => { const a = $('#gpNg'), b = $('#gpTien'); if (a) a.value = ng; if (b) { b.value = Number(tien).toLocaleString('vi-VN'); b.dispatchEvent(new Event('input')); } toast('Đã chọn ngày ' + ng.split('-').reverse().join('/') + ' – bấm ➕ Góp'); };
window.hvDaNhan2 = (uid, did, k) => selfEdit(uid, s => { const ky = s.kys.find(y => y.dayId === did && y.k === k); ky.daNhan = ky.daNhan ? null : new Date().toISOString(); setTimeout(() => hvPhieu(uid, did, k), 0); }, '✔ Đã cập nhật nhận tiền');
function cachTinh(d, k, p, cS, cC, N, th1) { const nS = cS.length, nC = cC.length, nA = nS + nC; if (!nA) return ''; const gw = d.loai === 'gop' || N > 1 ? 'góp' : 'đóng';
  const tham = p.tham || 0, hui = d.gop * nA, tru = tham * nS, thuc = hui - tru, thao = th1 * nS, tong = thuc + thao, f = v => money(Math.round(v / N));
  const row = (a, v, cls) => `<tr class="${cls || ''}"><td>${a}</td><td>${money(v)}</td>${N > 1 ? `<td>${f(v)}/ngày</td>` : ''}</tr>`;
  return `${nA === 1 ? `<div class="f-note">Bạn đang có <b>1 chân</b> trong dây này. Chơi nhiều chân: bấm <b>✏️ Sửa</b> dây → ô <b>Số chân của tôi</b>.</div>` : ''}<div class="hv-sub">🧮 Cách tính kỳ ${k}${nA > 1 ? ` (${nA} chân${nC ? `: ${nS} sống, ${nC} chết` : ''})` : ''}</div><table class="ct-tb"><tr><th>Khoản tiền</th><th>${nA > 1 ? 'Tổng ' + nA + ' chân' : '1 chân'}</th>${N > 1 ? `<th>Chia ${N} ngày</th>` : ''}</tr>
    ${row('Tiền hụi' + (nA > 1 ? ` (${nA} × ${money(d.gop)})` : ''), hui)}${nS && tham ? row('Trừ thăm' + (nS > 1 ? ` (${nS} chân sống)` : ''), -tru) : ''}${row(`Tiền ${gw} thực tế`, thuc, 'b')}${thao ? row('Thảo kỳ 1' + (nS > 1 ? ` (${nS} × ${money(th1)})` : ''), thao) : ''}${row(`Tổng ${gw} kỳ ` + k, tong, 'tong')}</table>
    ${Math.abs(tong - p.due) > 1 ? `<div class="f-note">Số phải góp thực tế: <b>${money(p.due)}</b></div>` : ''}${k === 1 && th1 ? `<div class="f-note" style="margin:4px 0 0">Từ kỳ 2: hết thảo kỳ 1 → mỗi chân sống góp <b>${money(d.gop - tham)}</b> ${lanGopN(d, 2) > 1 ? ` (${money(Math.round((d.gop - tham) / lanGopN(d, 2)))}/ngày)` : ''}.</div>` : ''}${dauLike(d) && !p.ky ? `<div class="f-note">Kỳ chưa nhập thăm – <b>tạm tính theo thăm tối thiểu ${money(d.giaSan || 0)}</b>. Chủ hụi khui xong bấm <b>🎯 Nhập thăm</b> để tính đúng.</div>` : ''}`; }
function hvPhieuGop(uid, did, k) { const d = day(did), p = phieuOf(d, k), N = p.N, td = d0(new Date()), bd = d0(lanNgay(d, k, 1)), kt = d0(lanNgay(d, k, N));
  const ngayN = Math.max(0, Math.min(N, Math.floor((td - bd) / 864e5) + 1)), daN = lanDoneN(p.due, N, p.paid), thieu = Math.max(0, lanCum(p.due, N, ngayN) - p.paid), songG = p.due ? Math.round(thieu * p.song / p.due) : 0, mot = Math.max(0, Math.min(p.con, lanCum(p.due, N, daN + 1) - p.paid));
  const my = daysChans(S, did).filter(c => c.memberId === ME), cS = my.filter(c => { const w = wonP(S, c); return !w || w > k; }), cC = my.filter(c => { const w = wonP(S, c); return w && w < k; }), nm = cs => cs.length ? 'TÔI' + (my.length > 1 ? ' (C' + cs.map(c => c.stt).join(', C') + ')' : '') : '—';
  const r = (a, b, cls) => `<div class="ps-r"><span>${a}</span><b class="${cls || ''}">${b}</b></div>`, th1 = k === 1 ? thaoK1(d, 1) : 0;
  const badge = !p.con ? ['Đã xong', 'xong'] : td < bd ? ['Chưa tới', 'cho'] : td > kt ? ['Quá hạn', 'tre'] : ['Đang góp', 'nay'];
  const days = Array.from({ length: N }, (_, j) => { const i = j + 1, ng = d0(lanNgay(d, k, i)), amt = lanAmtI(p.due, N, i), lo = lanCum(p.due, N, i - 1), xong = p.paid >= lanCum(p.due, N, i), mot1 = !xong && p.paid > lo;
    const st = xong ? ['✅ Đã góp', 'xong'] : mot1 ? ['Thiếu ' + money(lanCum(p.due, N, i) - p.paid), 'tre'] : ng < td ? ['❗ Trễ', 'tre'] : +ng === +td ? ['🔔 Hôm nay', 'nay'] : ['⏳ Chờ góp', 'cho'];
    return `<label class="gd-it ${st[1]}">${xong ? '<i></i>' : `<input type="checkbox" class="lan-ck" data-i="${i}" onchange="hvLanTick(${i},this.checked,${p.due},${N},${p.paid})">`}<div><b>${fdate(ng).slice(0, 5)}</b><small>Ngày ${i}</small></div><b class="gd-t">${money(amt)}</b><span class="gd-st">${st[0]}</span></label>`; }).join('');
  const m = modal(`${cardH('🧾', esc(d.ten))}
    <div class="gd-hd"><div><b>KỲ ${k}/${d.soKy} – ${N} NGÀY GÓP</b><span class="gd-bd ${badge[1]}">${badge[0]}</span></div><div class="gd-2"><div><small>Ngày bắt đầu</small><b>${fdate(bd)}</b></div><div><small>Ngày kết thúc</small><b>${fdate(kt)}</b></div></div></div>
    ${p.hot ? `<div class="phieu-top hot">👑 Kỳ này bạn hốt (chân ${p.hot.stt}) · thực nhận <b>${money(p.nhan)}</b><br><small>Giao tiền ${fdate(giaoOf(d, k))} · ${p.ky && p.ky.daNhan ? '✅ Đã nhận ' + fdate(p.ky.daNhan) : td < d0(giaoOf(d, k)) ? '⏳ Chờ giao' : '💰 Tới ngày giao – chưa nhận'}</small> ${p.ky ? `<button class="btn-sm" onclick="hvDaNhan2('${uid}','${did}',${k})">${p.ky && p.ky.daNhan ? '↩ Chưa nhận' : '✅ Đã nhận tiền'}</button>` : '<br><small>(theo thứ tự xếp kỳ)</small>'}</div>` : ''}
    <div class="ps">${hotRow(uid, d, k, p).replace('class="hv-kv hot-pick"', 'class="ps-r hot-pick"')}
    <div class="ps-r"><span>Đóng phí</span><b class="ps-big ${p.con ? 'c-red' : 'c-green'}">${p.con ? 'Chưa đóng' : 'Đã xong'}</b>${p.con ? `<button class="ps-x" title="Góp xong" onclick="hvGopNhanh('${uid}','${did}',${k},${p.con},'Góp xong')">$</button>` : ''}</div>
    ${r('Chân sống', nm(cS) + (cS.length > 1 ? ` · ${cS.length} chân` : ''))}${cC.length ? r('Chân chết', nm(cC) + (cC.length > 1 ? ` · ${cC.length} chân` : '')) : ''}
    ${r('Tổng phải góp', money(p.due), 'c-red')}${r('Tổng đã góp', money(p.paid), 'c-green')}${p.paid > p.due ? r('Góp dư', money(p.paid - p.due), 'c-blue') : ''}
    ${r('Số ngày đã góp', daN + '/' + N + ' ngày')}${r('Số ngày còn lại', (N - daN) + ' ngày')}${r('Ngày góp (tới hôm nay)', ngayN + '/' + N)}
    ${r('Sống góp', money(songG), songG ? 'c-red' : '')}${cC.length || thieu - songG ? r('Chết góp', money(thieu - songG), thieu - songG ? 'c-red' : '') : ''}
    ${r('Tiền góp mỗi ngày', money(p.moiLan), 'ps-tien')}</div>${cachTinh(d, k, p, cS.filter(c => wonP(S, c) !== k), cC, N, th1)}
    ${p.con ? `<button class="hv-btn o" style="width:100%;margin-top:8px;font-size:16px" onclick="hvGopNhanh('${uid}','${did}',${k},${mot},'Góp')">➕ Góp 1 ngày (hôm nay) · ${money(mot)}</button>${thieu > mot ? `<button class="hv-btn w" style="width:100%;margin-top:6px" onclick="hvGopNhanh('${uid}','${did}',${k},${thieu},'Góp ${ngayN - daN} ngày')">⏩ Góp đủ tới hôm nay (${ngayN - daN} ngày) · ${money(thieu)}</button>` : ''}` : ''}
    <div class="hv-sub">📅 Lịch góp từng ngày</div><div class="gd-ls">${days}</div>
    ${p.con ? `<button class="hv-btn o" id="lanOk" style="width:100%;margin-top:6px" disabled>☑ Tích chọn ngày để góp</button>` : ''}
    ${p.lan.length ? `<details class="ps-more"><summary>🧾 Các lần đã góp (${p.lan.length})</summary>${p.lan.slice().reverse().map(g => `<div class="hv-row" style="justify-content:space-between;border-bottom:1px dashed #ecd9a8;padding:4px 2px"><span>${fdate(g.t)}${g.note && g.note !== 'Góp' ? ` <small>(${esc(g.note)})</small>` : ''}</span><span><b class="c-green">${money(g.amount)}</b> <button class="x-btn" onclick="hvXoaGop('${uid}','${did}',${k},'${g.g}')">✕</button></span></div>`).join('')}</details>` : ''}
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button><button class="btn btn-white" onclick="closeModal();hvPhieu('${uid}','${did}',${k},1)">✏️ Góp số khác</button>${(p.ky || autoKy(d)) && isSelf(uid) ? `<button class="btn btn-white" onclick="hvSuaKy('${uid}','${did}',${k})">✏️ Sửa kỳ</button>` : ''}${p.con ? `<button class="btn btn-pink" onclick="hvGopNhanh('${uid}','${did}',${k},${p.con},'Góp xong')">✅ Góp xong</button>` : ''}</div>`);
  const lo = $('#lanOk', m); if (lo) lo.onclick = () => hvGopNhanh(uid, did, k, +lo.dataset.t, 'Ngày ' + lo.dataset.l);
  const t0 = m.querySelector('.gd-it.nay, .gd-it.tre, .gd-it.cho'); if (t0) setTimeout(() => { const box = m.querySelector('.gd-ls'); box.scrollTop = Math.max(0, t0.offsetTop - box.offsetTop - 60); }, 30); }
window.hvGopNhanh = (uid, did, k, tien, note) => { if (!(tien > 0)) return; selfEdit(uid, s => { const dd = s.days.find(y => y.id === did), my = s.chans.filter(c => c.dayId === did && c.memberId === 'me' && wonP(s, c) !== k).sort((a, b) => a.stt - b.stt), g = uid0('g'), t = new Date().toISOString(); let r = tien;
    my.forEach((c, i) => { if (r <= 0) return; const con = Math.max(0, dueOf(s, dd, c, k) - paidOf(s, c.id, k)), a = i === my.length - 1 ? r : Math.min(r, con); if (a > 0) { s.pays.push({ id: uid0('p'), dayId: did, chanId: c.id, k, amount: a, method: 'tm', note, g, t }); r -= a; } });
    setTimeout(() => hvPhieu(uid, did, k), 0); }, '✔ Đã góp ' + money(tien)); };
window.hvPhieu = (uid, did, k, full) => { ldU(uid); const d = day(did), p = phieuOf(d, k), today = ymd(new Date()), isG = d.loai === 'gop' || p.N > 1, G = isG ? 'Góp' : 'Đóng', g = isG ? 'góp' : 'đóng';
  if (!full && p.N > 1 && p.due > 0) return hvPhieuGop(uid, did, k);
  const m = modal(`${cardH('🧾', `Phiếu kỳ ${pad(k)}/${pad(d.soKy)} – ${esc(d.ten)}`)}
    <div class="phieu-top ${p.hot ? 'hot' : ''}">${p.hot ? `👑 <b>HỐT HỤI</b>${p.ky ? '' : ' <small>(theo xếp kỳ)</small>'} – chân ${p.hot.stt}${p.nhan ? ` · nhận <b>${money(p.nhan)}</b>` : ''}` : `💵 <b>ĐÓNG HỤI</b>${p.uoc ? ' <small>(kỳ chưa khui – tạm tính)</small>' : ''}`}</div>
    ${kv('🗓️ Ngày khui', fdate(p.date))}${hotRow(uid, d, k, p)}${d.loai === 'gop' ? kv('💰 Ngày giao tiền', fdate(giaoOf(d, k))) : ''}${p.hot && d.loai !== 'hotky1' ? (rc => kv('👑 Tiền hốt', money(rc.total)) + (rc.hoaHong ? kv('✂️ Thảo trừ', '−' + money(rc.hoaHong)) : '') + (rc.dan ? kv('➖ Tiền dằn', '−' + money(rc.dan)) : '') + kv('🎁 Thực nhận', `<span class="c-green">${money(rc.net)}</span>`) + (t => kv(t.laiMan >= 0 ? '📈 Lời' : '📉 Lỗ', `<b class="${t.laiMan >= 0 ? 'c-green' : 'c-red'}">${t.laiMan >= 0 ? '+' : '−'}${money(Math.abs(t.laiMan))}</b><br><small>thực nhận ${money(t.nhan)} − tổng phải đóng cả dây ${money(t.tong)}</small>`))(chanCT(d, p.hot))
      + kv('📦 Giao tiền', p.ky && p.ky.daNhan ? `<span class="c-green">✅ Đã nhận ${fdate(p.ky.daNhan)}</span>` : d0(new Date()) < d0(giaoOf(d, k)) ? `⏳ Chờ giao (${fdate(giaoOf(d, k))})` : '<span class="c-red">💰 Đã tới ngày giao – chưa nhận</span>')
      + `<div class="f-note" style="margin:4px 0">Kỳ bạn hốt: chân ${p.hot.stt} <b>không phải góp</b> kỳ này. Các kỳ sau góp đủ ${money(d.gop)}/kỳ.${d.loai === 'gop' ? ` Tiền nhận chỉ tính vào ngày giao ${fdate(giaoOf(d, k))}.` : ''}</div>`)(receiveOf(S, d, k, p.hot.id)) : ''}${kv('🎯 Thăm kêu', p.ky || !dauLike(d) ? money(p.tham || 0) : `${money(p.tham || 0)} <small>(tối thiểu – tạm tính)</small>`)}
    ${p.nSong ? kv(`💚 Tiền sống (${p.nSong} chân)`, money(p.song)) : ''}${p.nChet ? kv(`❤️ Tiền chết (${p.nChet} chân)`, money(p.chet)) : ''}
    ${kv('💰 Tổng phải đóng', `<span class="c-red">${money(p.due)}</span>`)}${kv('🧮 Đã ' + g, `${p.N > 1 ? lanDoneN(p.due, p.N, p.paid) + '/' + p.N + ' lần · ' : ''}<span class="c-green">${money(p.paid)}</span>`)}${kv('⏳ Còn lại', money(p.con))}${p.paid > p.due ? kv('➕ Góp dư', `<span class="c-blue">${money(p.paid - p.due)}</span>`) : ''}${p.N > 1 ? kv('➗ Mỗi lần góp', money(p.moiLan)) : ''}
    ${p.due && d.loai !== 'hotky1' ? (my => cachTinh(d, k, p, my.filter(c => { const w = wonP(S, c); return !w || w > k; }), my.filter(c => { const w = wonP(S, c); return w && w < k; }), p.N, k === 1 ? thaoK1(d, 1) : 0))(daysChans(S, did).filter(c => c.memberId === ME)) : ''}
    ${p.N > 1 && p.due ? `<div class="hv-sub">📅 Lịch góp từng lần (${p.N} lần · từ ${fdate(lanNgay(d, k, 1)).slice(0, 5)} đến ${fdate(lanNgay(d, k, p.N)).slice(0, 5)})</div><div class="lan-ls">${Array.from({ length: p.N }, (_, j) => { const i = j + 1, ng = lanNgay(d, k, i), xong = p.paid >= lanCum(p.due, p.N, i), td = d0(new Date()), st = xong ? ['✅', 'xong'] : d0(ng) < td ? ['❗ Trễ', 'tre'] : +d0(ng) === +td ? ['🔔 Hôm nay', 'nay'] : ['⏳', 'cho'];
      return `<label class="lan-it ${st[1]}">${xong ? '<i></i>' : `<input type="checkbox" class="lan-ck" data-i="${i}" onchange="hvLanTick(${i},this.checked,${p.due},${p.N},${p.paid})">`}<span>Lần ${i}</span><span>${fdate(ng).slice(0, 5)}</span><b>${money(lanAmtI(p.due, p.N, i))}</b><span>${st[0]}</span></label>`; }).join('')}</div><button class="hv-btn o" id="lanOk" style="width:100%;margin-top:6px" disabled>☑ Tích chọn lần để góp</button><div class="hv-sub">🧾 Đã góp</div>` : ''}
    <div class="phieu-lan">${p.lan.map((g, i) => `<div class="hv-row" style="justify-content:space-between;border-bottom:1px dashed #ecd9a8;padding:4px 2px"><span>${i + 1}. ${fdate(g.t)}${g.note && g.note !== 'Góp' ? ` <small>(${esc(g.note)})</small>` : ''}</span><span><b class="c-green">${money(g.amount)}</b> <button class="x-btn" onclick="hvXoaGop('${uid}','${did}',${k},'${g.g}')">✕</button></span></div>`).join('') || `<div class="empty" style="padding:6px">Chưa ${g} lần nào</div>`}</div>
    ${p.due ? (f => isG ? f : `<details class="dk-khac"><summary>✏️ Đóng số khác / ngày khác</summary>${f}<button class="hv-btn o" id="gpOk" style="width:100%">➕ Ghi đóng</button></details>`)(`<div class="grid g2" style="margin-top:8px"><div class="field"><label>Ngày ${g}</label><input class="inp" id="gpNg" type="date" value="${today}"></div><div class="field"><label>Số tiền</label>${moneyIn('gpTien', Math.min(p.moiLan, p.con) || p.moiLan)}</div></div>`) : ''}
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button>${p.hot && p.ky && d.loai !== 'hotky1' && isSelf(uid) ? `<button class="btn btn-white" onclick="hvDaNhan2('${uid}','${did}',${k})">${p.ky && p.ky.daNhan ? '↩ Chưa nhận' : '✅ Đã nhận tiền'}</button>` : ''}${(p.ky || autoKy(d)) && isSelf(uid) ? `<button class="btn btn-white" onclick="hvSuaKy('${uid}','${did}',${k})">${dauLike(d) ? '🎯 Sửa thăm' : '✏️ Sửa kỳ'}</button>` : ''}${!p.ky && dauLike(d) && isSelf(uid) && d.loai !== 'hotky1' ? `<button class="btn btn-white" onclick="${k === doneKy(S, d) + 1 ? `closeModal();hvGhiKy('${uid}','${did}')` : `toast('⚠️ Nhập thăm kỳ ${pad(doneKy(S, d) + 1)} trước')`}">🎯 Nhập thăm</button>` : ''}${p.due ? (isG ? `<button class="btn btn-white" id="gpOk">➕ Góp</button><button class="btn btn-pink" id="gpXong" ${p.con ? '' : 'disabled'}>✅ Góp xong</button>` : `<button class="btn btn-pink" id="gpXong" ${p.con ? '' : 'disabled'}>${p.con ? `✅ Đóng kỳ ${pad(k)} · ${money(p.con)}` : '✔ Đã đóng đủ'}</button>`) : ''}</div>`);
  const gop = (tien, note) => { const ng = val('gpNg') || today; if (!(tien > 0)) return toast('⚠️ Nhập số tiền');
    selfEdit(uid, s => { const dd = s.days.find(y => y.id === did), my = s.chans.filter(c => c.dayId === did && c.memberId === 'me').sort((a, b) => a.stt - b.stt), g = uid0('g'); let r = tien;
      my.forEach((c, i) => { if (r <= 0) return; const con = Math.max(0, dueOf(s, dd, c, k) - paidOf(s, c.id, k)), a = i === my.length - 1 ? r : Math.min(r, con); if (a > 0) { s.pays.push({ id: uid0('p'), dayId: did, chanId: c.id, k, amount: a, method: 'tm', note, g, t: new Date(ng + 'T12:00').toISOString() }); r -= a; } });
      setTimeout(() => hvPhieu(uid, did, k, full), 0); }, '✔ Đã ghi ' + g + ' ' + money(tien)); };
  if ($('#gpOk', m)) $('#gpOk', m).onclick = () => gop(num('gpTien'), G);
  if ($('#lanOk', m)) $('#lanOk', m).onclick = e => { const b = e.currentTarget; gop(+b.dataset.t, 'Lần ' + b.dataset.l); };
  if ($('#gpXong', m)) $('#gpXong', m).onclick = () => gop(p.con, isG ? 'Góp xong' : 'Đóng kỳ');
};
window.hvXoaGop = (uid, did, k, g) => askConfirm('Xóa lần góp này?', () => selfEdit(uid, s => { s.pays = s.pays.filter(p => !(p.dayId === did && p.k === k && (p.g || p.id) === g)); setTimeout(() => hvPhieu(uid, did, k), 0); }, '↩ Đã xóa lần góp'));
// Chi tiết 1 chân: sống/chết, kỳ hốt, tiền hốt, âm/dương, lời/lỗ (đến hiện tại & tới mãn dây)
const thamKy = (d, k) => { const y = kyOf(S, d.id, k); return y ? y.tham : thamMD(d, k); }; // tiền thăm kỳ k: chân chết mất khoản này mỗi kỳ (đóng đủ thay vì đóng trừ thăm)
function chanCT(d, c, D) { const done = selfDone(d, D), hk1 = d.loai === 'hotky1', w = hk1 ? 1 : wonP(S, c), chet = hk1 || (!!w && w <= done);
  let tong = 0, daDong = 0, con = 0, thamNay = 0; for (let k = 1; k <= d.soKy; k++) { const u = dueOf(S, d, c, k); tong += u; if (k <= done) daDong += u; else con += u; if (!hk1 && k <= done && (!w || k < w)) thamNay += d.gop - u; if (!hk1 && w && k > w && k <= done) thamNay -= thamKy(d, k); }
  if (d.loai === 'gop' && !chet) { const t = D ? d0(D) : D0(); for (let k = 1; k <= done; k++) { const N = lanOf(d, k); if (N <= 1) continue; const u = dueOf(S, d, c, k); let i = 0; for (let j = 1; j <= N; j++) if (d0(lanNgay(d, k, j)) < t) i = j; if (i < N) { const bot = u - lanCum(u, N, i); daDong -= bot; con += bot; } } } // hụi góp: kỳ đang góp dở chỉ tính các lần đã tới (như cách tính từng lần)
  const nhan = hk1 ? hk1Tong(d) - hk1Thao(d) - (d.tienDan || 0) : w ? receiveOf(S, d, w, c.id).net : 0, dk = !w && !hk1;
  const nhanDK = dk ? receiveOf(S, d, d.soKy, c.id).net : nhan, dan = hk1 ? (d.tienDan || 0) : w ? receiveOf(S, d, w, c.id).dan : receiveOf(S, d, d.soKy, c.id).dan, laiMan = dk ? nhanDK + dan - (tong - dueOf(S, d, c, d.soKy)) : nhan + dan - tong; /* tiền dằn được trả lại → không tính là lỗ */
  return { d, c, w, hk1, chet, done, tong, daDong, con, nhan, nhanDK, dk, paid: paidOf(S, c.id), duong: chet ? 0 : daDong, am: chet ? con : 0, laiNay: chet ? laiMan : thamNay, laiMan }; } // còn sống: cộng thăm từng ngày · đã chết: chốt lời/lỗ tới mãn
function adSum(x, D) { ld(x); const r = { duong: 0, am: 0, nay: 0, man: 0, paid: 0, recv: 0, s: 0, c: 0, d: 0, n: 0 };
  myDays().filter(d => d.trangThai !== 'ketthuc').forEach(d => { const cs = memberInDay(S, d, ME).chans; if (cs.length) { r.d++; r.n += cs.length; } cs.forEach(c => { const t = chanCT(d, c, D); r.duong += t.duong; r.am += t.am; r.nay += t.laiNay; r.man += t.laiMan; r.paid += t.paid; if (t.chet) { r.recv += t.nhan; r.c++; } else r.s++; }); });
  r.cb = r.duong - r.am; return r; }
const sgn = v => (v < 0 ? '−' : v > 0 ? '+' : '') + money(Math.abs(v)), sgC = v => v < 0 ? 'c-red' : 'c-green';
window.hvCT = (uid, did, cid) => { ldU(uid); const d = day(did), c = S.chans.find(y => y.id === cid), t = chanCT(d, c), L = (a, b) => `<div class="pay-line"><span>${a}</span><b>${b}</b></div>`;
  modal(`${cardH('🔎', esc(d.ten) + ' · Chân ' + c.stt)}<div class="f-note" style="margin:0 0 6px">${esc(loaiName(d))} · ${money(d.gop)} · ${t.done}/${d.soKy} kỳ · mãn ${fdate(kyDate(d, d.soKy))}</div>
    ${L('Tình trạng', t.chet ? '<span class="sc-c">C · Hụi chết</span>' : '<span class="sc-s">S · Hụi sống</span>')}
    ${L('Kỳ hốt của bạn', t.hk1 ? 'Kỳ 1 (' + fdate(d.batDau) + ')' : t.w ? `Kỳ ${t.w} · ${fdate(kyDate(d, t.w))}${t.chet ? '' : ' <small class="c-blue">(sắp tới)</small>'}` : '<span class="c-blue">Chưa hốt</span>')}
    ${t.w || t.hk1 ? L(t.chet ? 'Tiền hốt đã nhận' : `Tới kỳ ${t.w} hốt được`, `<span class="c-green">${money(t.nhan)}</span>`) : L('Nếu hốt kỳ cuối (ước tính)', `<span class="c-blue">${money(t.nhanDK)}</span>`)}
    ${L('Tổng phải đóng cả dây', money(t.tong))}${L(`Theo lịch đã góp tới kỳ ${t.done}`, money(t.daDong))}${L('Bạn đã ghi đóng', money(t.paid))}${L('Còn phải đóng các kỳ sau', money(t.con))}
    ${t.chet ? L('Âm (hụi chết còn đóng)', `<span class="sc-c">−${money(t.am)}</span>`) : L('Dương (hụi sống đã góp)', `<span class="sc-s">${money(t.duong)}</span>`)}
    ${L(t.chet ? 'Lời / lỗ (chốt khi hốt)' : 'Lời tới hiện tại (tiền thăm)', `<span class="${sgC(t.laiNay)}">${sgn(t.laiNay)}</span>`)}
    ${L('Lời / lỗ tới mãn dây' + (t.dk ? ' <small>(ước tính nếu hốt cuối)</small>' : ''), `<span class="${sgC(t.laiMan)}">${sgn(t.laiMan)}</span>`)}
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Đóng</button><button class="btn btn-pink" onclick="closeModal();go('#/day/${uid}/${did}')">📖 Mở dây</button></div>`); };
function chanRows() { return hvAll(x => S.days.flatMap(d => daysChans(S, d.id).filter(c => c.memberId === ME).map(c => { const st = chanStats(S, d, c), w = st.won; let tong = 0; for (let k = 1; k <= d.soKy; k++) tong += dueOf(S, d, c, k);
  return { x, d, c, w, done: selfDone(d), paid: st.paid, recv: w ? st.recv : 0, tong, lai: w && d.loai !== 'hotky1' ? st.recv - tong : null, song: st.duong, am: st.am }; }))); }
function dongChan() { const rs = chanRows();
  return card(`🦶 Chân hụi của tôi (${rs.length})`, `<div class="hv-scroll"><table class="hv-tb"><tr><th>Dây hụi</th><th>Chủ hụi</th><th>Chân</th><th>Trạng thái</th><th>Kỳ</th><th class="r">Đã đóng</th><th class="r">Tiền hốt</th><th class="r">Lời / lỗ</th></tr>${rs.map(r => `<tr onclick="go('#/day/${r.x.uid}/${r.d.id}')"><td><b style="color:${mauDay(r.d)}">${esc(r.d.ten)}</b></td><td>${esc(r.x._S.owner.name)}</td><td>${r.c.stt}</td><td>${r.w ? `<span class="sh-st do">Chết · kỳ ${r.w}</span>` : '<span class="sh-st xanh">Sống</span>'}</td><td>${r.done}/${r.d.soKy}</td><td class="r">${money(r.paid)}</td><td class="r">${r.recv ? money(r.recv) : '0'}</td><td class="r">${r.lai == null ? '—' : `<b class="${r.lai >= 0 ? 'c-green' : 'c-red'}">${r.lai >= 0 ? '+' : '−'}${money(Math.abs(r.lai))}</b>`}</td></tr>`).join('') || '<tr><td colspan="8" class="empty">Chưa có chân</td></tr>'}</table></div>`); }
function dongChu() {
  return hvAll(x => { const A = adSum(x), st = (cl, ic, t, v, vc) => `<div class="${cl}"><i>${ic}</i>${t}<b class="${vc || ''}">${v}</b></div>`;
    const rows = myDays().flatMap(d => memberInDay(S, d, ME).chans.map(c => chanCT(d, c))), other = S.days.filter(d => !myDays().includes(d));
    const tr = t => `<tr class="chu-ct${t.chet ? ' chet' : ''}" onclick="hvCT('${x.uid}','${t.d.id}','${t.c.id}')"><td style="border-left:4px solid ${mauDay(t.d)}"><b style="color:${mauDay(t.d)}">${esc(t.d.ten)}</b><div class="sub">${esc(loaiName(t.d))} · ${money(t.d.gop)}</div></td><td>${t.done}/${t.d.soKy}${t.d.trangThai === 'ketthuc' ? '<div class="sub">Kết thúc</div>' : ''}</td><td><b>C${t.c.stt}</b></td><td>${t.chet ? '<b class="sc-c">C</b>' : '<b class="sc-s">S</b>'}<div class="sub">${t.hk1 ? 'hốt kỳ 1' : t.w ? (t.chet ? 'hốt kỳ ' : 'tới kỳ ') + t.w : 'chưa hốt'}</div></td><td class="r">${t.w || t.hk1 ? `<b class="c-green">${money(t.nhan)}</b><div class="sub">kỳ ${t.w}</div>` : '<span class="sub">—</span>'}</td><td class="r">${t.chet ? `<b class="sc-c">−${money(t.am)}</b><div class="sub">Âm</div>` : `<b class="sc-s">${money(t.duong)}</b><div class="sub">Dương</div>`}</td><td class="r"><b class="${sgC(t.laiNay)}">${sgn(t.laiNay)}</b></td><td class="r"><b class="${sgC(t.laiMan)}">${t.dk ? '~' : ''}${sgn(t.laiMan)}</b></td></tr>`;
    return card(`👤 ${esc(S.owner.name)} – ${esc(S.owner.shop)}`, `<div class="hv-st chu-st">${st('s-blue', '💵', 'Tổng tiền đóng', money(A.paid))}${st('s-purple', '👑', 'Tổng hốt hụi', money(A.recv))}${st('s-green', '💚', 'Hụi sống (Dương)', money(A.duong), 'sc-s')}${st('s-pink', '💜', 'Hụi chết (Âm)', (A.am ? '−' : '') + money(A.am), 'sc-c')}${st(A.cb >= 0 ? 's-green' : 's-pink', '⚖️', 'Cân bằng Âm/Dương', sgn(A.cb), sgC(A.cb))}${st(A.nay >= 0 ? 's-green' : 's-pink', '📈', 'Lời đến hiện tại', sgn(A.nay), sgC(A.nay))}${st(A.man >= 0 ? 's-green' : 's-pink', '🏁', 'Lời tới mãn dây', sgn(A.man), sgC(A.man))}${st('s-blue', '🦶', 'Chân sống / chết', `<span class="sc-s">${A.s}S</span> · <span class="sc-c">${A.c}C</span>`)}</div>
      <div class="hv-scroll" style="margin-top:8px"><table class="hv-tb chu-tb"><tr><th>Dây hụi (${myDays().length})</th><th>Kỳ</th><th>Chân</th><th>S/C</th><th class="r">Hốt được</th><th class="r">Âm/Dương</th><th class="r">Lời hiện tại</th><th class="r">Lời tới mãn</th></tr>${rows.map(tr).join('') || '<tr><td colspan="8" class="empty">Chưa có chân</td></tr>'}${other.map(d => `<tr onclick="go('#/day/${x.uid}/${d.id}')"><td style="border-left:4px solid ${mauDay(d)}"><b style="color:${mauDay(d)}">${esc(d.ten)}</b><div class="sub">${esc(loaiName(d))}</div></td><td>${selfDone(d)}/${d.soKy}</td><td colspan="6" class="sub">Chưa có chân của bạn</td></tr>`).join('')}</table></div>
      <div class="f-note" style="margin:6px 0 0">👆 Bấm vào 1 dòng để xem chi tiết. <b class="sc-s">S</b> = sống · <b class="sc-c">C</b> = chết. Dương = tiền đã góp vào chân sống · Âm = tiền chân chết còn phải đóng. Lời hiện tại: chân sống = tiền thăm được trừ tới nay, chân chết = tiền hốt − tổng phải đóng. <b>~</b> = ước tính nếu hốt kỳ cuối (hụi đấu chưa hốt).</div>
      <button class="hv-btn o" style="width:100%;margin-top:8px" onclick="hvChuGui('${x.uid}')">📤 Gửi hình bảng này (Zalo)</button>
      ${x.self ? `<button class="hv-btn w" style="width:100%;margin-top:8px" onclick="hvChuForm('${x.uid}')">✏️ Sửa chủ hụi</button>` : ''}`); }).join(''); }
window.hvKetThuc = (uid, did) => { ldU(uid); const d = day(did), cu = d.trangThai || 'chay';
  const o = [['chay', '▶️ Đang chơi', 'Tính lịch đóng, nhắc hạn bình thường'], ['tamdung', '⏸ Tạm dừng', 'Chủ hụi tạm ngưng khui – không nhắc đóng kỳ mới'], ['ketthuc', '🏁 Kết thúc', 'Dây đã mãn / ngưng – vẫn xem được lịch sử']];
  modal(`${cardH('🚦', 'Trạng thái dây – ' + esc(d.ten))}${o.map(([v, t, n]) => `<button class="hv-tt-b ${v === cu ? 'on' : ''}" onclick="hvDatTT('${uid}','${did}','${v}')"><b>${t}</b><small>${n}</small></button>`).join('')}<button class="btn btn-white mt" style="width:100%" onclick="closeModal()">Đóng</button>`); };
window.hvDatTT = (uid, did, v) => selfEdit(uid, s => { s.days.find(y => y.id === did).trangThai = v; }, v === 'chay' ? '▶️ Dây đang chơi' : v === 'tamdung' ? '⏸ Đã tạm dừng dây' : '🏁 Đã kết thúc dây');

/* ---------- Bill ngày (hụi viên tự ghi): tất cả dây của 1 chủ hụi trong 1 ngày ---------- */
const BN = { ngay: '', chu: '', off: new Set() };
const bnDate = () => BN.ngay ? new Date(BN.ngay + 'T12:00') : new Date();
function bnRows(x, D) { ld(x); const end = new Date(D); end.setHours(23, 59, 59, 999); const day0 = d0(D), out = [];
  const paidBy = (d, k, cs) => S.pays.filter(p => p.dayId === d.id && p.k === k && cs.some(c => c.id === p.chanId) && (!p.t || new Date(p.t) <= end)).reduce((a, p) => a + p.amount, 0);
  myDays().forEach(d => { if (d.trangThai === 'ketthuc') return; const cs = memberInDay(S, d, ME).chans, hk1 = d.loai === 'hotky1';
    let k = 0; const kmax = d.soKy; /* xem được bill cả ngày tương lai; hụi đấu chưa nhập thăm tạm tính thăm tối thiểu */ for (let q = 1; q <= kmax; q++) if (kyDate(d, q) <= end) k = q; const N = lanGopN(d, k || 1);
    let hot = 0, hotK = 0; if (!hk1) cs.forEach(c => { const w = wonP(S, c); if (w && +d0(giaoOf(d, w)) === +day0) { hot += receiveOf(S, d, w, c.id).net; hotK = w; } });
    if (!k && !hot) return;
    const prev = 0, prevK = []; /* bill ngày: chỉ tính tiền của đúng ngày đang xem, không cộng nợ kỳ trước */
    const p = k ? phieuOf(d, k) : null, due = p ? p.due : 0, paidK = p ? paidBy(d, k, cs) : 0;
    const khuiNay = k && +d0(kyDate(d, k)) === +day0, iRaw = k ? Math.floor((day0 - d0(kyDate(d, k))) / 864e5) + 1 : 0, i = N > 1 ? Math.min(N, Math.max(1, iRaw)) : 1, lanNay = N > 1 && k && iRaw >= 1 && iRaw <= N;
    const homNay = (dc, pc, pn) => N > 1 ? (lanNay ? Math.max(0, Math.min(lanCum(dc, N, i) - lanCum(dc, N, i - 1) - (pn || 0), lanCum(dc, N, i) - pc)) : 0) /* pn: đã đóng trong ngày này – lần trước còn thiếu không làm mất tiền đóng hôm nay */ : (khuiNay ? Math.max(0, dc - pc) : 0);
    const ky = k && kyOf(S, d.id, k), hotNay = ky && cs.some(c => c.id === ky.chanId);
    let amtS = 0, amtC = 0; const parts = []; cs.forEach(c => { const w = wonP(S, c), dead = w && w < k; const o = k ? homNay(dueOf(S, d, c, k), paidBy(d, k, [c]), S.pays.filter(p => p.dayId === d.id && p.k === k && p.chanId === c.id && p.t && +d0(new Date(p.t)) === +day0).reduce((a, p) => a + p.amount, 0)) : 0; dead ? amtC += o : amtS += o; if (o > 0) parts.push([c.id, o]); });
    const now = amtS + amtC, amt = now, no = 0;
    const iRef = N > 1 && k ? Math.min(N, Math.max(0, Math.floor((Math.min(+day0, +D0()) - d0(kyDate(d, k))) / 864e5) + 1)) : 0, du = N > 1 && k ? cs.reduce((a, c) => a + Math.max(0, paidBy(d, k, [c]) - lanCum(dueOf(S, d, c, k), N, iRef)), 0) : 0; /* hụi góp: tiền đã ghi vượt quá lần tới hôm nay */
    const pTo = k ? paidToK(d, k) : 0, tt = !!d.tatToan && pTo >= d.soKy, dt = !tt && pTo > k;
    const boPays = k ? S.pays.filter(p => p.dayId === d.id && p.k === k && cs.some(c => c.id === p.chanId) && (N > 1 ? p.t && +d0(new Date(p.t)) === +day0 : true)) : [], bo = boPays.reduce((a, p) => a + p.amount, 0);
    if (!amt && !hot && !khuiNay && !lanNay) return;
    const chet = cs.filter(c => { const w = wonP(S, c); return w && w < k; }).length, song = cs.length - chet - (hotNay ? 1 : 0);
    const man = (() => { const t = new Date(kyDate(d, d.soKy)); if (d.loai === 'gop') t.setDate(t.getDate() + lanGopN(d, d.soKy) - 1); return t; })();
    out.push({ x, d, k, cs, parts, du, iRef, N, i, due, paidK, prev, prevK, now, amt, hot, hotK, hotNay, khuiNay, chet, song, no, tham: ky ? ky.tham || 0 : k && dauLike(d) ? thamTT(d) : 0, tamTham: !ky && k && dauLike(d), amtS, amtC, man, bo, pTo, tt, dt, k1: k === 1 && khuiNay, id: x.uid + '/' + d.id, gop: d.loai === 'gop', hk: hk1 ? [] : cs.map(c => wonP(S, c)).filter(Boolean).sort((a, b) => a - b).map(w => ({ w, chet: w <= k })) });
  });
  return out; }
const lanDoneN = (due, N, paid) => { if (paid >= due) return N; let n = 0; while (n < N && lanCum(due, N, n + 1) <= paid) n++; return n; };
function hvBill2(x, D, rows) { try { ld(x); if (!member(x.mid)) return ''; billNgayM = x.mid; billNgay = ymd(D) === ymd(new Date()) ? '' : ymd(D); const tam = document.createElement('div'); tam.innerHTML = R.bill(x.mid); const b = tam.querySelector('.bill-fit'); if (!b) return '';
  // khung giống bill chủ hụi, số liệu lấy từ app hụi viên (khớp với nút Tổng phải đóng / Tổng thực nhận)
  ld(x); const A = adSum(x, D); ld(x); const dd = t => fdate(t).replace(/\/\d\d(\d\d)$/, '/$1'), sm = v => `<td class="${v < 0 ? 'c-red' : v > 0 ? 'c-green' : ''}">${sgn(v)}</td>`;
  const lai = r => r.cs.reduce((a, c) => a + chanCT(r.d, c, D).laiNay, 0);
  const tong = rows.reduce((a, r) => a + r.amt, 0), hotT = rows.reduce((a, r) => a + r.hot, 0), thamT = rows.reduce((a, r) => a + (r.tham || 0) * Math.max(1, r.song || 0), 0), laiT = rows.reduce((a, r) => a + lai(r), 0), net = tong - hotT, ten = esc((member(x.mid).name || '').toUpperCase());
  const sum = `<table class="b2 b2-sum"><tr><th>Số dây</th><th>Số chân</th><th>Chết</th><th>Sống</th><th>Hụi sống<br><small>(Dương)</small></th><th>Hụi chết<br><small>(Âm)</small></th><th>Cân bằng<br><small>(Âm/Dương)</small></th><th>Lợi nhuận<br><small>(${ymd(D) === ymd(new Date()) ? 'đến hiện tại' : 'đến ' + dd(D).slice(0, 5)})</small></th><th>Lợi nhuận<br><small>(tới mãn dây)</small></th></tr><tr><td>${A.d}</td><td>${A.n}</td><td class="c-red">${A.c}</td><td class="c-green">${A.s}</td><td class="c-green">${money(A.duong)}</td><td class="c-red">${money(A.am)}</td><td class="${A.cb < 0 ? 'c-red' : 'c-blue'}">${sgn(A.cb)}</td>${sm(A.nay)}${sm(A.man)}</tr></table>`;
  const daD = r => !r.amt && r.bo > 0 ? r.bo : 0, daT = rows.reduce((a, r) => a + daD(r), 0); // đã đóng hôm nay: ghi số tiền + tổng đã đóng
  let n = 0; const row = r => { if (r.hot && !r.tach) { const hi = r.cs.filter(c => wonP(S, c) === r.hotK), rest = r.cs.filter(c => !hi.includes(c)); // chân hốt hôm nay → tách 1 hàng riêng cho dễ nhìn
      if (hi.length) { const y = kyOf(S, r.d.id, r.hotK) || {}, h2 = { ...r, tach: 1, hotRow: 1, thamHot: y.tham || 0, danHot: r.d.loai === 'hotky1' ? 0 : hi.reduce((a, c) => a + receiveOf(S, r.d, r.hotK, c.id).dan, 0), cs: hi, hk: [], k: r.hotK, bo: 0, amt: 0, amtS: 0, amtC: 0, now: 0, tham: 0, chet: 0, song: 0, k1: 0 };
        if (!rest.length) return row({ ...h2, amt: r.amt, amtS: r.amtS, amtC: r.amtC, now: r.now });
        return row({ ...r, tach: 1, hot: 0, cs: rest, hotNay: r.hotNay && !hi.some(c => c.id === (kyOf(S, r.d.id, r.k) || {}).chanId), hk: r.hk.filter(h => h.w !== r.hotK), chet: Math.max(0, r.chet - hi.filter(c => r.hotK < r.k).length) }) + row(h2); } }
    const l = lai(r), note = [r.k1 ? '🆕 Nay khui kỳ 1' : '', r.hot ? `<b class="c-green">Hốt kỳ ${r.hotK}</b>` : r.hotNay ? '<b class="c-red">Hốt kỳ này</b>' : '', r.hotRow && r.thamHot ? `Thăm: ${money(r.thamHot)}` : '', r.hotRow && r.danHot ? `<b class="c-red">🔒 Dằn: ${money(r.danHot)}</b>` : '', hkH(r.hk.filter(h => !(r.hot && h.w === r.hotK)).map(h => ({ w: h.w, chet: h.chet })), 'h'), r.gop && r.N > 1 && r.now ? `Lần: ${r.i}/${r.N}` : '', r.tt ? `💯 Tất toán ${dd(r.d.tatToan)}` : r.dt ? `Đóng đến kỳ ${r.pTo}` : '', `<span class="sub-man">Mãn ${dd(r.man)}</span>`].filter(Boolean).join('<br>');
    return `<tr class="${r.hot || (r.hotNay && r.khuiNay) ? 'b2-hot' : ''}" style="cursor:pointer" onclick="hvPhieu('${r.x.uid}','${r.d.id}',${r.k || 1})"><td>${++n}</td><td class="l" style="border-left:5px solid ${mauDay(r.d)}"><b style="color:${mauDay(r.d)}">${esc(r.d.ten)}</b><div class="sub">${esc(loaiName(r.d))}</div>${hkH(r.hk.map(h => ({ w: h.w, chet: h.chet })), 'x')}</td><td><b>${money(r.d.gop)}</b><div class="sub sub-k1">(K1: ${dd(r.d.batDau)})</div></td><td><b>${r.k}</b>/${r.d.soKy}${r.gop && r.N > 1 ? `<div class="sub sub-l">L.${r.i}</div>` : ''}</td><td>${r.k ? dd(kyDate(r.d, r.k)) : '—'}</td><td>${r.tham ? money(r.tham * Math.max(1, r.song || 0)) + (r.song > 1 ? `<div class="sub c-blue">(${money(r.tham)}/c)</div>` : '') : ''}</td><td class="c-red">${r.chet || ''}</td><td class="c-green">${r.song || ''}</td><td class="${r.amtC && !r.amtS ? 'c-red' : 'c-green'} b">${r.amt ? money(r.amt) : daD(r) ? `${money(daD(r))}<div class="sub c-green">✔ Đã đóng</div>` : '0'}${r.prev ? `<div class="sub c-red">gồm nợ kỳ ${r.prevK.map(q => q[0]).join(', ')}</div>` : ''}</td><td class="c-green b">${r.hot ? money(r.hot) : ''}</td>${sm(l)}<td class="note">${note}</td></tr>`; };
  const hui = rows.filter(r => !r.gop), gop = rows.filter(r => r.gop);
  const main = `<table class="b2 b2-main"><tr><th>#</th><th>Dây hụi</th><th>Số tiền</th><th>Kỳ</th><th>Ngày</th><th>Thăm</th><th>Chết</th><th>Sống</th><th>Tiền đóng</th><th>Tiền hốt</th><th>Lời / lỗ</th><th>Ghi chú</th></tr>${hui.map(row).join('')}${gop.length ? `<tr class="sec"><td colspan="12">HỤI GÓP</td></tr>${gop.map(row).join('')}` : ''}
    <tr class="cong"><td colspan="5">CỘNG</td><td class="c-blue b2-tt"><small>Tổng thăm</small>${money(thamT)}</td><td></td><td></td><td class="c-red">${money(tong)}</td><td class="c-green">${hotT ? money(hotT) : ''}</td>${sm(laiT)}<td></td></tr>
    <tr class="tong"><td colspan="8">${net >= 0 ? 'TỔNG SỐ TIỀN HỤI VIÊN PHẢI ĐÓNG' : 'CHỦ HỤI TRẢ CHO HỤI VIÊN'}<br><span>${ten}</span></td><td colspan="4" class="amt">${money(Math.abs(net))}</td></tr>${daT ? `<tr class="tong-ct b2-dgr"><td colspan="12"><div class="b2-dg">${!hotT ? `<span>✔ Tổng đã đóng: <b class="c-green">${money(daT)}</b></span>` : hotT >= daT ? `<span>Tiền hốt: <b class="c-green">${money(hotT)}</b></span><span>Đã thu (trừ vào tiền hốt): <b class="c-red">${money(daT)}</b></span><span>👉 Phải giao: <b class="c-blue">${money(hotT - daT)}</b></span>` : `<span>Tiền đóng: <b class="c-red">${money(daT)}</b></span><span>Trừ tiền hốt: <b class="c-green">${money(hotT)}</b></span><span>👉 Còn phải đóng: <b class="c-red">${money(daT - hotT)}</b></span>`}</div></td></tr>` : ''}<tr class="tong-ct"><td colspan="12"><div class="b2-tk"><span>Tổng tiền đóng <small>(1)</small>: <b class="c-red">${money(tong)}</b></span><span>Tổng tiền hốt <small>(2)</small>: <b class="c-green">${money(hotT)}</b></span><span></span><span class="b2-tk-kq">${net > 0 ? `Hụi viên phải đóng <small>(1)−(2)</small>: <b class="c-red">${money(net)}</b>` : net < 0 ? `Hụi viên được nhận <small>(2)−(1)</small>: <b class="c-green">${money(-net)}</b>` : 'Không phải đóng / nhận'}</span></div></td></tr></table>`;
  const s1 = b.querySelector('.b2-sum'), m1 = b.querySelector('.b2-main'); if (s1) s1.outerHTML = sum; if (m1) m1.outerHTML = main;
  b.querySelectorAll('.b2-vqr-s').forEach(e => { e.innerHTML = net > 0 ? `Số tiền: <b class="c-red">${money(net)}</b>` : ''; });
  return boDBill(b.outerHTML); } catch (e) { console.warn(e); return ''; } } // bill giống app chủ hụi
function dongBillNgay() { const D = bnDate(), ds = OWN(); if (!ds.length) return card('', '<div class="empty">Chưa có chủ hụi</div>');
  if (!ds.some(x => x.uid === BN.chu)) BN.chu = ds[0].uid;
  const all = ds.map(x => ({ x, rows: bnRows(x, D) })), cur = all.find(a => a.x.uid === BN.chu); ld(cur.x);
  const chips = `<div class="df-chips">${all.map((a, i) => { ld(a.x); const t = a.rows.reduce((s, r) => s + r.amt, 0); return `<button class="${a.x.uid === BN.chu ? 'on' : ''}" onclick="BN.chu='${a.x.uid}';BN.off.clear();render()">${OWN_IC[i % 6]} ${esc(S.owner.name)} <small>${money(t)}</small></button>`; }).join('')}</div>`; ld(cur.x);
  const nav = `<div class="bill-ngay"><button class="btn-sm" onclick="bnDoi(-1)">◀</button><input type="date" value="${ymd(D)}" onchange="BN.ngay=this.value;BN.off.clear();render()"><button class="btn-sm" onclick="bnDoi(1)">▶</button><button class="btn-sm ${BN.ngay ? 'pri' : ''}" onclick="BN.ngay='';BN.off.clear();render()">Hôm nay</button></div>`;
  const rows = cur.rows, on = r => r.amt > 0 && !BN.off.has(r.id), selT = rows.filter(on).reduce((a, r) => a + r.amt, 0), tong = rows.reduce((a, r) => a + r.amt, 0), hotT = rows.reduce((a, r) => a + r.hot, 0);
  const A = adSum(cur.x, D); ld(cur.x);
  const st = `<div class="bn-st"><div><small>Số dây</small><b>${A.d}</b></div><div><small>Số chân</small><b>${A.n}</b></div><div><small>Chết</small><b class="c-red">${A.c}</b></div><div><small>Sống</small><b class="c-green">${A.s}</b></div><div><small>Tiền đóng</small><b class="c-red">${money(tong)}</b></div><div><small>Tiền hốt</small><b class="c-green">${money(hotT)}</b></div></div>`;
  const homNay = ymd(D) === ymd(new Date()); const ad = `<div class="bn-st bn-ad"><div><small>Hụi sống<br>(Dương)</small><b class="sc-s">${money(A.duong)}</b></div><div><small>Hụi chết<br>(Âm)</small><b class="sc-c">${A.am ? '−' : ''}${money(A.am)}</b></div><div><small>Cân bằng<br>(Âm/Dương)</small><b class="${sgC(A.cb)}">${sgn(A.cb)}</b></div><div><small>Lợi nhuận<br>(${homNay ? 'đến hiện tại' : 'đến ' + ymd(D).slice(8) + '/' + ymd(D).slice(5, 7)})</small><b class="${sgC(A.nay)}">${sgn(A.nay)}</b></div><div><small>Lợi nhuận<br>(tới mãn dây)</small><b class="${sgC(A.man)}">${sgn(A.man)}</b></div></div>`;
  let n = 0; const tr = r => { n++; const ck = r.amt > 0 ? `<input type="checkbox" ${on(r) ? 'checked' : ''} onclick="event.stopPropagation()" onchange="bnTog('${r.id}')">` : '';
    const note = r.hot ? `<b class="c-green">👑 Nhận hốt kỳ ${r.hotK}</b>` : r.hotNay ? '<b class="c-red">👑 Hốt kỳ này</b>' : r.gop && r.N > 1 ? (r.now ? `Lần: <b>${r.i}/${r.N}</b>${r.no > 1 ? `<br><small class="c-red">thiếu ${r.no} lần</small>` : ''}` : r.paidK >= r.due && r.due ? `<span class="c-green">✅ Đủ ${r.N}/${r.N}</span>` : `<span class="c-green">✅ Đã góp lần ${r.i}</span>`) + (r.du ? `<div class="sub c-red">Đóng dư ${money(r.du)} <button class="btn-sm" onclick="event.stopPropagation();bnBoDu('${r.x.uid}','${r.d.id}',${r.k})">↩ Bỏ phần dư</button></div>` : r.bo && !r.now ? `<div class="sub">Ngày này đã ghi ${money(r.bo)} <button class="btn-sm" onclick="event.stopPropagation();bnBo('${r.x.uid}','${r.d.id}',${r.k})">↩ Bỏ</button></div>` : '') : r.now ? '' : r.tt ? `<b class="c-tt">💯 Đã tất toán ${fdate(r.d.tatToan)}</b>` : r.dt ? `<b class="c-dt">🟣 Đã đóng đến ${fdate(kyDate(r.d, r.pTo))}</b><div class="sub">(tới kỳ ${r.pTo}/${r.d.soKy})</div>` : r.bo ? `<span class="c-green">✅ Đã đóng ${money(r.bo)}</span> <button class="btn-sm" onclick="event.stopPropagation();bnBo('${r.x.uid}','${r.d.id}',${r.k})">↩ Bỏ</button>` : ''; /* đã ghi 1 phần mà vẫn còn tiền (ghi nhầm chân) → cho bỏ để ghi lại */ const boX = r.now && r.bo ? `<div class="sub">Đã ghi ${money(r.bo)} <button class="btn-sm" onclick="event.stopPropagation();bnBo('${r.x.uid}','${r.d.id}',${r.k})">↩ Bỏ</button></div>` : ''; const ttN = (r.hot || r.hotNay || r.now) && (r.tt || r.dt) ? (r.tt ? `<div class="sub c-tt">💯 Đã tất toán ${fdate(r.d.tatToan)}</div>` : `<div class="sub c-dt">🟣 Đã đóng đến ${fdate(kyDate(r.d, r.pTo))}</div>`) : '';
    const note2 = (r.k1 ? '<b class="c-blue">🆕 Nay khui kỳ 1</b><br>' : '') + note + boX + ttN + `<div class="sub">Mãn ${fdate(r.man)}</div>`;
    return `<tr class="${r.amt ? '' : 'bn-xong'}${r.hot || (r.hotNay && r.khuiNay) ? ' bn-hot' : ''}${r.k1 ? ' bn-k1' : ''}${r.tt ? ' bn-tt' : r.dt ? ' bn-dt' : ''}" onclick="hvPhieu('${r.x.uid}','${r.d.id}',${r.k || 1})"><td>${ck}</td><td>${n}</td><td class="l" style="border-left:4px solid ${mauDay(r.d)}"><b style="color:${mauDay(r.d)}">${esc(r.d.ten)}</b><div class="sub">${esc(loaiName(r.d))}</div></td><td><b>${money(r.d.gop)}</b><div class="sub">K1: ${fdate(r.d.batDau).slice(0, 5)}</div></td><td><b>${r.k}</b>/${r.d.soKy}<div class="sub">${r.song ? `<b class="sc-s">${r.song}S</b>` : ''}${r.chet ? ` <b class="sc-c">${r.chet}C</b>` : ''}${r.hotNay ? ' <b class="c-red">1👑</b>' : ''}${r.gop && r.N > 1 ? ' L.' + r.i : ''}</div>${r.hk.length ? `<div class="sub bn-hk">${r.hk.map(h => h.chet ? `<b class="sc-c">k${h.w}</b>` : `<b class="c-red">k${h.w}</b>`).join(', ')}</div>` : ''}</td><td class="o">${r.k ? fdate(kyDate(r.d, r.k)).slice(0, 5) : '—'}</td><td class="o">${r.tham ? money(r.tham) : ''}${r.tamTham ? '<div class="sub">tạm (tối thiểu)</div>' : ''}</td><td class="o c-red">${r.chet || ''}</td><td class="o c-green">${r.song || ''}</td><td class="r">${!r.amt ? '' : r.amtS && r.amtC ? `<b class="c-red">${money(r.amt)}</b><div class="sub sc-s">S: ${money(r.amtS)}</div><div class="sub sc-c">C: ${money(r.amtC)}</div>` : `<b class="${r.amtC ? 'sc-c' : 'sc-s'}">${money(r.amt)}</b>`}${r.tamTham && r.tham && r.now ? `<div class="sub" style="color:#b06a00">tạm · thăm ${money(r.tham)}</div>` : ''}${r.prev ? `<div class="sub c-red">gồm nợ kỳ ${r.prevK.map(q => q[0]).join(', ')}: ${money(r.prev)}</div>` : ''}</td><td class="r hc"><b class="c-green">${r.hot ? money(r.hot) : ''}</b></td><td>${note2}</td></tr>`; };
  const hui = rows.filter(r => !r.gop), gop = rows.filter(r => r.gop), sec = t => `<tr class="bn-sec"><td colspan="12">${t}</td></tr>`;
  const b = S.banks && S.banks[0], net = tong - hotT;
  const tb = rows.length ? `<div class="hv-scroll"><table class="hv-tb bn-tb ${hotT ? '' : 'nohot'}"><tr><th></th><th>#</th><th>Dây hụi</th><th>Số tiền</th><th>Kỳ</th><th class="o">Ngày khui</th><th class="o">Thăm</th><th class="o">Chết</th><th class="o">Sống</th><th class="r">Tiền đóng</th><th class="r hc">Tiền hốt</th><th>Ghi chú</th></tr>${hui.length ? sec('HỤI') + hui.map(tr).join('') : ''}${gop.length ? sec('HỤI GÓP') + gop.map(tr).join('') : ''}<tr class="bn-tot"><td colspan="5">CỘNG</td><td class="o" colspan="4"></td><td class="r">${money(tong)}</td><td class="r hc">${money(hotT)}</td><td></td></tr></table></div>` : '<div class="empty">Ngày này không có khoản phải đóng 🎉</div>';
  const foot = `<div class="bn-foot ${net >= 0 ? '' : 'nhan'}"><div>${net >= 0 ? '💸 TỔNG PHẢI ĐÓNG' : '👑 TỔNG THỰC NHẬN'} <b>${money(Math.abs(net))}</b></div>${hotT ? `<small>${net >= 0 ? `(Đóng ${money(tong)} − nhận hốt ${money(hotT)})` : `(Tiền hốt ${money(hotT)} − tiền đóng ${money(tong)})`}</small>` : ''}</div>
    ${b && b.no ? `<div class="bn-bank">${b.qr ? `<img src="${b.qr}">` : ''}<div>🏦 <b>${esc(b.bank)}</b><br>${esc(b.holder || '')}<br><b style="font-size:16px">${esc(b.no)}</b> <button class="btn-sm" onclick="navigator.clipboard&&navigator.clipboard.writeText('${esc(b.no)}');toast('📋 Đã chép số tài khoản')">📋 Chép</button></div></div>` : ''}
    ${tong || hotT ? `<div class="bn-btns">${tong ? `<button class="hv-btn bn-do" ${selT ? '' : 'disabled'} onclick="bnDong(0)">✅ Tổng phải đóng<br><b>${money(selT)}</b>${selT < tong ? `<small>(đã chọn ${rows.filter(on).length}/${rows.filter(r => r.amt > 0).length} dây)</small>` : '<small>bấm để ghi đã đóng</small>'}</button>` : '<div></div>'}<button class="hv-btn bn-xanh" ${hotT && tong ? '' : 'disabled'} onclick="bnDong(1, ${hotT})">👑 Tổng thực nhận<br><b>${money(Math.max(0, hotT - tong))}</b><small>${hotT ? `hốt ${money(hotT)} − đóng ${money(tong)}${tong ? '<br>bấm để nhận & ghi đã đóng' : ''}` : 'hôm nay không hốt'}</small></button></div>` : ''}
    <button class="hv-btn w" style="width:100%;margin-top:8px" onclick="bnGui()">📤 Gửi hình bill (Zalo)</button>`;
  const b2 = rows.length ? hvBill2(cur.x, D, rows) : ''; ld(cur.x); const bi = foot.indexOf('<div class="bn-btns">'), btns = bi >= 0 ? foot.slice(bi) : foot.slice(foot.indexOf('<button class="hv-btn w"'));
  if (b2) return card('', chips + nav) + card('', b2 + btns) + `<details class="card bn-ct"><summary>📋 Chi tiết từng dây – chọn dây đã đóng, xem phiếu kỳ</summary>${st + ad + tb}<div class="f-note" style="margin:8px 0 0">☑ Bỏ chọn dây chưa muốn đóng rồi bấm <b>Tổng phải đóng</b> ở trên · Bấm vào dòng để xem phiếu kỳ.</div></details>`;
  return card('', chips + nav) + card(`🧾 Phiếu đóng hụi – ${esc(S.owner.name)} · ${fdate(D)}`, st + ad + tb + (rows.length ? foot : '') + `<div class="bn-cg">📌 <b>Chú thích:</b> <b class="sc-s">S</b> = chân sống (chưa hốt) · <b class="sc-c">C</b> = chân chết (đã hốt) · <b class="sc-c">k3</b> (tím) = đã hốt kỳ 3 · <b class="c-red">k9</b> (đỏ) = tới kỳ 9 hốt · <b>7/12</b> = kỳ 7 / tổng 12 kỳ · <b>K1</b> = ngày khui kỳ 1 · <b>L.2</b> = lần góp thứ 2 · Tiền đóng <b class="sc-s">S:</b> phần chân sống, <b class="sc-c">C:</b> phần chân chết · <b>Dương</b> = tiền đã góp vào chân sống · <b>Âm</b> = tiền chân chết còn phải đóng</div><div class="f-note" style="margin:8px 0 0">☑ Bỏ chọn dây chưa muốn đóng · Bấm vào dòng để xem phiếu kỳ (lịch góp từng lần).</div>`); }
window.bnDoi = s => { const d = bnDate(); d.setDate(d.getDate() + s); BN.ngay = ymd(d); BN.off.clear(); render(); };
window.bnTog = id => { BN.off.has(id) ? BN.off.delete(id) : BN.off.add(id); render(); };
window.bnDong = (het, hotT) => { if (d0(bnDate()) > D0()) return toast('⚠️ Chưa tới ngày này – không ghi đóng trước được'); const D = bnDate(), rows = bnRows(OWN().find(x => x.uid === BN.chu), D).filter(r => r.amt > 0 && (het || !BN.off.has(r.id))); if (!rows.length) return;
  const tong = rows.reduce((a, r) => a + r.amt, 0), t = BN.ngay && BN.ngay !== ymd(new Date()) ? new Date(BN.ngay + 'T12:00').toISOString() : new Date().toISOString();
  askConfirm(hotT ? `Đã nhận ${money(Math.max(0, hotT - tong))} (hốt ${money(hotT)} − đóng ${money(tong)})?\nTiền đóng đã trừ vào tiền hốt → tự ghi đã đóng ${rows.length} dây (ngày ${fdate(D)}).` : `Ghi đã đóng ${rows.length} dây – ${money(tong)} (ngày ${fdate(D)})?`, () => selfEdit(BN.chu, s => { const g = uid0('g');
    const pay = (dd, k, tien) => { const my = s.chans.filter(c => c.dayId === dd.id && c.memberId === 'me').sort((a, b) => a.stt - b.stt); let r = tien;
      my.forEach((c, i) => { if (r <= 0) return; const con = Math.max(0, dueOf(s, dd, c, k) - paidOf(s, c.id, k)), a = i === my.length - 1 ? r : Math.min(r, con); if (a > 0) { s.pays.push({ id: uid0('p'), dayId: dd.id, chanId: c.id, k, amount: a, method: 'ck', note: 'Bill ngày', g, t }); r -= a; } }); };
    rows.forEach(r => { const dd = s.days.find(y => y.id === r.d.id); r.prevK.forEach(([q, a]) => pay(dd, q, a)); if (!r.now) return; /* ghi đúng phần của từng chân (chân sống / chân chết đóng khác nhau) */ if (r.parts.every(([cid]) => s.chans.some(c => c.id === cid))) r.parts.forEach(([cid, a]) => s.pays.push({ id: uid0('p'), dayId: dd.id, chanId: cid, k: r.k, amount: a, method: 'ck', note: 'Bill ngày', g, t })); else pay(dd, r.k, r.now); });
    BN.off.clear(); }, `✔ Đã ghi đóng ${money(tong)}`)); };
window.bnBoDu = (u, did, k) => { const x = OWN().find(y => y.uid === u); ld(x); const r = bnRows(x, bnDate()).find(y => y.d.id === did); if (!r || !r.du) return;
  askConfirm(`Bỏ phần đóng dư ${money(r.du)} – ${r.d.ten} kỳ ${k}? Chỉ giữ tiền góp tới lần ${r.iRef}/${r.N} (hôm nay).`, () => selfEdit(u, s => { const dd = s.days.find(y => y.id === did);
    s.chans.filter(c => c.dayId === did && c.memberId === 'me').forEach(c => { let du = paidOf(s, c.id, k) - lanCum(dueOf(s, dd, c, k), r.N, r.iRef); if (du <= 0) return;
      s.pays.filter(p => p.chanId === c.id && p.k === k).sort((a, b) => String(b.t || '').localeCompare(String(a.t || ''))).forEach(p => { if (du <= 0) return; const bot = Math.min(du, p.amount); p.amount -= bot; du -= bot; });
      s.pays = s.pays.filter(p => p.amount > 0); }); }, '↩ Đã bỏ phần đóng dư')); };
window.bnBo = (u, did, k) => { const D = bnDate(), x = OWN().find(y => y.uid === u); ld(x); const d = S.days.find(y => y.id === did), N = lanGopN(d, k), my = S.chans.filter(c => c.dayId === did && c.memberId === 'me').map(c => c.id);
  const ps = S.pays.filter(p => p.dayId === did && p.k === k && my.includes(p.chanId) && (N > 1 ? p.t && +d0(new Date(p.t)) === +d0(D) : true)), ids = ps.map(p => p.id), tien = ps.reduce((a, p) => a + p.amount, 0); if (!ids.length) return;
  askConfirm(`Bỏ đã đóng ${money(tien)} – ${d.ten} kỳ ${k}${N > 1 ? ' (ngày ' + fdate(D) + ')' : ''}?`, () => selfEdit(u, s => { s.pays = s.pays.filter(p => !ids.includes(p.id)); }, '↩ Đã bỏ đã đóng')); };
// 📤 Gửi bill ngày: vẽ thành HÌNH để gửi Zalo (không có chia sẻ hình thì lưu hình về máy)
window.hvTheme = () => { const k = LS('theme'), b = (key, ic, ten) => `<button class="${(k || '') === key ? 'on' : ''}" onclick="LS('theme',${key ? `'${key}'` : 'null'});closeModal();render();hvTheme()"><i style="background:${key ? BILL_LE[key][7] : '#fff'};font-size:20px;line-height:34px">${ic}</i>${ten}</button>`;
  modal(`${cardH('🎨', 'Giao diện app & hình gửi Zalo')}<div class="f-note" style="margin:0 0 6px">Chọn chủ đề – giao diện app và mọi hình bill / phiếu gửi đi sẽ có khung trang trí (đầu, cuối và chỗ trống).</div>
  <div class="th-sw mt">${b('', '⬜', 'Không trang trí')}</div><b class="mt" style="display:block;margin-top:12px">🎉 Lễ, Tết</b><div class="th-sw mt">${Object.entries(BILL_LE).filter(([, t]) => t[12] !== 'cute').map(([key, t]) => b(key, t[8].map(tokH).join(''), t[0])).join('')}</div>
  <b class="mt" style="display:block;margin-top:12px">🧸 Dễ thương</b><div class="th-sw mt">${Object.entries(BILL_LE).filter(([, t]) => t[12] === 'cute').map(([key, t]) => b(key, t[8].map(tokH).join(''), t[0])).join('')}</div>
  <div class="bottom-bar"><button class="btn btn-pink" onclick="closeModal()">✔ Xong</button></div>`); };
async function bnCanvas(x, D) { try { await document.fonts.ready; } catch (e) {}
  const ten = myName(), rows = bnRows(x, D); ld(x); const F = "Nunito, sans-serif", FB = "'Baloo 2', Nunito, sans-serif", W = 1080, P = 30;
  const tong = rows.reduce((a, r) => a + r.amt, 0), hotT = rows.reduce((a, r) => a + r.hot, 0), net = tong - hotT, b = S.banks && S.banks[0];
  const hui = rows.filter(r => !r.gop), gop = rows.filter(r => r.gop), RH = 104, cols = [[P, 40, '#'], [P + 40, 290, 'DÂY HỤI'], [P + 330, 150, 'SỐ TIỀN'], [P + 480, 110, 'KỲ'], [P + 590, 160, 'TIỀN ĐÓNG'], [P + 750, 140, 'TIỀN HỐT'], [P + 890, W - 2 * P - 890, 'GHI CHÚ']];
  const A = adSum(x, D); ld(x); const H = 450 + 64 + (hui.length + gop.length) * RH + (hui.length ? 52 : 0) + (gop.length ? 52 : 0) + 70 + 140 + (b && b.no ? 120 : 0) + 60 + 96;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const tx = (t, x0, y0, f, c, al) => { g.font = f; g.fillStyle = c || '#222'; g.textAlign = al || 'left'; g.fillText(t, x0, y0); };
  const fit = (t, w, f) => { g.font = f; t = String(t); while (t.length > 1 && g.measureText(t).width > w) t = t.slice(0, -2) + '…'; return t; };
  g.fillStyle = '#fffaf2'; g.fillRect(0, 0, W, H);
  tx('Chủ hụi: ' + S.owner.name, P, 50, `800 28px ${F}`, '#333'); tx('Điện thoại: ' + (S.owner.phone || '—'), P, 88, `600 24px ${F}`, '#555');
  tx('PHIẾU ĐÓNG HỤI', W - P, 54, `800 40px ${FB}`, '#1565c0', 'right'); tx('Ngày ' + fdate(D), W - P, 92, `700 26px ${F}`, '#333', 'right');
  g.fillStyle = '#eceff1'; g.fillRect(P, 112, W - 2 * P, 50); tx('Hụi viên: ', P + 14, 146, `700 26px ${F}`, '#333'); g.font = `700 26px ${F}`; tx(ten, P + 14 + g.measureText('Hụi viên: ').width, 146, `800 28px ${F}`, '#d32f2f');
  const st = [['SỐ DÂY', A.d, '#333'], ['SỐ CHÂN', A.n, '#333'], ['CHẾT', A.c, '#7b2fd0'], ['SỐNG', A.s, '#1f9a48'], ['TIỀN ĐÓNG', money(tong), '#d32f2f'], ['TIỀN HỐT', money(hotT), '#1f9a48']];
  const sw = (W - 2 * P) / 6; st.forEach(([l, v, c], i) => { const x0 = P + i * sw; g.fillStyle = i % 2 ? '#e8f5e9' : '#fff3e0'; g.fillRect(x0 + 3, 180, sw - 6, 110); tx(l, x0 + sw / 2, 218, `800 20px ${F}`, '#555', 'center'); tx(String(v), x0 + sw / 2, 266, `800 ${String(v).length > 10 ? 24 : 30}px ${F}`, c, 'center'); });
  { const ad = [['HỤI SỐNG (DƯƠNG)', money(A.duong), '#1f9a48'], ['HỤI CHẾT (ÂM)', (A.am ? '−' : '') + money(A.am), '#7b2fd0'], ['CÂN BẰNG', sgn(A.cb), A.cb < 0 ? '#d32f2f' : '#1f9a48'], ['LỜI ĐẾN NAY', sgn(A.nay), A.nay < 0 ? '#d32f2f' : '#1f9a48'], ['LỜI TỚI MÃN', sgn(A.man), A.man < 0 ? '#d32f2f' : '#1f9a48']], aw = (W - 2 * P) / 5;
    ad.forEach(([l, v, c], i) => { const x0 = P + i * aw; g.fillStyle = '#f3ecff'; g.fillRect(x0 + 3, 300, aw - 6, 110); tx(l, x0 + aw / 2, 338, `800 18px ${F}`, '#555', 'center'); tx(v, x0 + aw / 2, 386, `800 ${v.length > 11 ? 22 : 27}px ${F}`, c, 'center'); }); }
  let y = 430; g.fillStyle = '#ffd59a'; g.fillRect(P, y, W - 2 * P, 56); cols.forEach(([x0, w, t]) => tx(t, x0 + w / 2, y + 37, `800 20px ${F}`, '#5a3a00', 'center')); y += 64;
  let n = 0; const sec = t => { g.fillStyle = '#ffe9d6'; g.fillRect(P, y, W - 2 * P, 46); tx(t, P + 14, y + 33, `800 26px ${FB}`, '#c2185b'); y += 52; };
  const row = r => { n++; const bg = r.tt ? '#ffe2c6' : r.dt ? '#efe3ff' : r.hot || (r.hotNay && r.khuiNay) ? '#fff6c4' : r.k1 ? '#eef1ff' : n % 2 ? '#ffffff' : '#fbf7ff';
    g.fillStyle = bg; g.fillRect(P, y, W - 2 * P, RH - 4); g.fillStyle = mauDay(r.d); g.fillRect(P + 40, y, 6, RH - 4);
    tx(String(n), P + 20, y + 50, `800 24px ${F}`, '#555', 'center');
    const nm = fit(r.d.ten, 270, `800 26px ${F}`); tx(nm, P + 54, y + 36, `800 26px ${F}`, mauDay(r.d)); if (r.tt) { g.font = `800 26px ${F}`; g.fillStyle = '#c25a00'; g.fillRect(P + 54, y + 27, g.measureText(nm).width, 3); }
    tx(loaiName(r.d), P + 54, y + 68, `600 20px ${F}`, '#777');
    tx(money(r.d.gop), P + 405, y + 36, `800 24px ${F}`, '#222', 'center'); tx('K1: ' + fdate(r.d.batDau).slice(0, 5), P + 405, y + 68, `600 19px ${F}`, '#777', 'center');
    tx(`${r.k}/${r.d.soKy}`, P + 535, y + 36, `800 24px ${F}`, '#1565c0', 'center');
    if (r.hk.length) { const f = `800 17px ${F}`, pr = r.hk.slice(0, 4).map(h => ['k' + h.w + ',', h.chet ? '#7b2fd0' : '#d32f2f']); pr[pr.length - 1][0] = pr[pr.length - 1][0].slice(0, -1); if (r.hk.length > 4) pr.push(['…', '#555']); g.font = f; const ws = pr.map(q => g.measureText(q[0]).width), tw = ws.reduce((a2, w) => a2 + w, 0) + 5 * (pr.length - 1); let xx = P + 535 - tw / 2; pr.forEach((q, i) => { tx(q[0], xx, y + 92, f, q[1]); xx += ws[i] + 5; }); }
    { const pr = [[r.song ? r.song + 'S' : '', '#1f9a48'], [r.chet ? r.chet + 'C' : '', '#7b2fd0'], [r.gop && r.N > 1 ? 'L.' + r.i : '', '#555']].filter(q => q[0]); g.font = `800 19px ${F}`; const ws = pr.map(q => g.measureText(q[0]).width), tw = ws.reduce((a, w) => a + w, 0) + 8 * (pr.length - 1); let xx = P + 535 - tw / 2; pr.forEach((q, i) => { tx(q[0], xx, y + 68, `800 19px ${F}`, q[1]); xx += ws[i] + 8; }); }
    const ca = r.amtC && !r.amtS ? '#7b2fd0' : r.amtS && !r.amtC ? '#1f9a48' : '#d32f2f';
    if (r.amt) { const two = r.amtS && r.amtC; tx(money(r.amt), P + 740, y + (two ? 28 : 50), `800 24px ${F}`, ca, 'right'); if (two) { tx('S: ' + money(r.amtS), P + 740, y + 52, `700 16px ${F}`, '#1f9a48', 'right'); tx('C: ' + money(r.amtC), P + 740, y + 74, `700 16px ${F}`, '#7b2fd0', 'right'); } }
    if (r.hot) { let z = 24; g.font = `800 ${z}px ${F}`; while (z > 15 && g.measureText(money(r.hot)).width > 122) { z--; g.font = `800 ${z}px ${F}`; } tx(money(r.hot), P + 882, y + 50, `800 ${z}px ${F}`, '#1f9a48', 'right'); }
    const gc = r.tt ? ['Đã tất toán', '#c25a00'] : r.dt ? ['Đã đóng đến ' + fdate(kyDate(r.d, r.pTo)).slice(0, 5), '#7b2fd0'] : r.hot ? ['👑 Nhận hốt', '#1f9a48'] : r.hotNay ? ['👑 Hốt kỳ này', '#d32f2f'] : r.k1 ? ['Khui kỳ 1', '#3b5bdb'] : r.gop && r.N > 1 ? ['Lần ' + r.i + '/' + r.N, '#333'] : !r.amt ? ['Đã đóng', '#1f9a48'] : ['', '#333'];
    tx(fit(gc[0], 124, `800 17px ${F}`), P + 955, y + 36, `800 17px ${F}`, gc[1], 'center'); tx('Mãn ' + fdate(r.man), P + 955, y + 66, `600 16px ${F}`, '#888', 'center');
    g.strokeStyle = '#eadcc8'; g.lineWidth = 1; g.beginPath(); g.moveTo(P, y + RH - 3); g.lineTo(W - P, y + RH - 3); g.stroke(); y += RH; };
  if (hui.length) { sec('HỤI'); hui.forEach(row); } if (gop.length) { sec('HỤI GÓP'); gop.forEach(row); }
  g.fillStyle = '#f3ead9'; g.fillRect(P, y, W - 2 * P, 60); tx('CỘNG', P + 280, y + 40, `800 26px ${F}`, '#333', 'center'); const fz = (t, w) => { let z = 24; g.font = `800 ${z}px ${F}`; while (z > 15 && g.measureText(t).width > w) { z--; g.font = `800 ${z}px ${F}`; } return `800 ${z}px ${F}`; }; tx(money(tong), P + 740, y + 40, fz(money(tong), 145), '#d32f2f', 'right'); if (hotT) tx(money(hotT), P + 882, y + 40, fz(money(hotT), 122), '#1f9a48', 'right'); y += 76;
  const nhan = net < 0; g.fillStyle = nhan ? '#dbe8ff' : '#ffe6e6'; g.fillRect(P, y, W - 2 * P, 120);
  tx(nhan ? 'TỔNG THỰC NHẬN' : 'TỔNG PHẢI ĐÓNG', P + 30, y + 72, `800 40px ${FB}`, nhan ? '#17469c' : '#b71c1c'); tx(money(Math.abs(net)), W - P - 30, y + 72, `800 46px ${F}`, nhan ? '#1e5fd0' : '#d32f2f', 'right');
  if (hotT) tx(`(Tiền hốt ${money(hotT)} − tiền đóng ${money(tong)})`, W / 2, y + 108, `600 20px ${F}`, '#555', 'center'); y += 140;
  if (b && b.no) { tx('🏦 ' + (b.bank || ''), P, y + 30, `800 26px ${F}`, '#333'); tx((b.no || '') + (b.holder ? ' – ' + b.holder : ''), P, y + 70, `800 28px ${F}`, '#1565c0'); y += 110; }
  { const ly = H - 118; g.fillStyle = '#f6f1e6'; g.fillRect(P, ly, W - 2 * P, 84); const segs = l => { g.font = `700 18px ${F}`; const ws = l.map(q => g.measureText(q[0]).width), tw = ws.reduce((a2, w) => a2 + w, 0); let xx = W / 2 - tw / 2; return y0 => l.forEach((q, i) => { tx(q[0], xx, y0, `700 18px ${F}`, q[1]); xx += ws[i]; }); };
    segs([['Chú thích:  ', '#333'], ['S', '#1f9a48'], [' = chân sống  ·  ', '#555'], ['C', '#7b2fd0'], [' = chân chết  ·  ', '#555'], ['k3', '#7b2fd0'], [' = đã hốt kỳ 3  ·  ', '#555'], ['k9', '#d32f2f'], [' = tới kỳ 9 hốt', '#555']])(ly + 32);
    segs([['7/12', '#1565c0'], [' = kỳ 7/tổng 12  ·  K1 = ngày khui kỳ 1  ·  L.2 = lần góp thứ 2  ·  ', '#555'], ['S:', '#1f9a48'], ['/', '#555'], ['C:', '#7b2fd0'], [' tiền chân sống/chết', '#555']])(ly + 64); }
  tx('App Hụi Viên · ' + fdate(new Date()) + ' ' + ftime(new Date()).slice(0, 5), W / 2, H - 22, `600 18px ${F}`, '#999', 'center');
  return cv; }
window.bnGui = async () => { const D = bnDate(), x = OWN().find(y => y.uid === BN.chu); toast('🖼️ Đang tạo hình bill…'); ld(x);
  const cv = document.querySelector('.bill2') ? await billHinh() : leKhung(await bnCanvas(x, D), { info: false }), blob = await new Promise(r => cv.toBlob(r, 'image/png')), file = new File([blob], `bill-hui-${ymd(D)}.png`, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Phiếu đóng hụi ' + fdate(D) }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
  toast('🖼️ Đã lưu hình bill – mở Zalo, chọn hình vừa lưu để gửi'); };

render = function () {
  const h = location.hash.replace(/^#\/?/, '') || 'home'; const [name, a1, a2] = h.split('/');
  if (name === 'app') { location.href = 'app.html'; return; }
  document.body.className = 'hvapp' + (LS('mau') ? ' hc-' + LS('mau') : '') + (LS('fs') ? ' fs-' + LS('fs') : ''); try { appThKey = ''; applyAppTheme(); } catch (e) { }
  const inOk = hvDemo() || (CLOUD && hvUser);
  if (!inOk && name !== 'login') { location.hash = '#/login'; return; }
  if (CLOUD && !hvReady && (hvSelfUser() || !hvDemo())) { $('#app').innerHTML = hvTop('Đang tải dữ liệu…'); return; }
  if (inOk && name === 'login') { location.hash = '#/home'; return; }
  if (CLOUD && hvUser && licKhoa()) { $('#app').innerHTML = licLockHtml('hv'); return; }
  let html;
  if (name === 'login') { S = null; html = H_LOGIN(); }
  else if (!OWN().length && hvSelf()) html = selfEmpty();
  else if (!OWN().length) html = `${hvTop('Chưa có dữ liệu', 'Số ' + esc(phoneVN(hvPhone())))}<div class="hv-main" style="max-width:560px;margin:0 auto">${card('📭 Chưa có dây hụi', `<b>Chưa có dây hụi nào gắn với số điện thoại này.</b><div class="f-note">Nhờ chủ hụi nhập <b>đúng số điện thoại</b> của bạn trong danh sách hụi viên của App Chủ Hụi, dữ liệu sẽ tự hiện ở đây.</div><button class="hv-btn o" style="width:100%" onclick="hvShareSo()">📤 Gửi số cho chủ hụi</button><button class="hv-btn w" style="width:100%;margin-top:8px" onclick="hvOut()">🚪 Đăng xuất</button>`)}</div>`;
  else { const key = H[name] ? name : 'home'; const tl = TITLE[key]; let body; try { body = H[key](a1, a2); } catch (e) { console.error(e); body = card('', '<div class="empty">⚠️ Lỗi hiển thị – thử tải lại</div>'); }
    html = hvTop(tl[0], tl[1]) + (hvTest() ? `<div class="hv-testbar">🧪 Đang TEST bằng SĐT <b>${esc(phoneVN(hvTest()))}</b> (dữ liệu App Chủ Hụi trên máy này) <button onclick="hvOut()">Thoát</button></div>` : '') + hvTabs(key === 'pg' ? 'bill' : key) + body + '<span class="hv-cat">😺</span>'; }
  $('#app').innerHTML = (CLOUD && hvUser && name !== 'login' ? licBar() : '') + html + `<div style="text-align:center;color:#7a5a20;font-size:12px;margin:14px 0 24px">${CLOUD && hvUser ? licDong() : ''}App Hụi Viên · Phiên bản ${window.APP_VER || ''}</div>`;
  // bỏ các phần chỉ chủ hụi dùng
  $$('.hv-card.bill .hdr, .hv-card.bill .go-home').forEach(x => x.remove());
  $$('select[onchange*="billChia"]').forEach(x => { const c = x.closest('.card'); x.closest('.row.between').remove(); if (c && !c.textContent.trim()) c.remove(); });
  $$('.hv-card.bill [onclick*="xnGiao"],.hv-card.bill [onclick^="nhuongHot"],.hv-card.bill [onclick^="go(\'#/day/"],.hv-card.bill [onclick^="soon(\'Gửi tin"],.hv-card.bill [onclick^="soon(\'In"]').forEach(x => x.tagName === 'BUTTON' && x.remove());
  if ((name === 'bill' || name === 'pg') && a1 && OWN().some(x => x.uid === a1)) ldU(a1); // nút trong bill / phiếu dùng dữ liệu của chủ hụi đang xem
  drawFakeQR(); fitBill(); setTimeout(fitBill, 300);
  if (name === 'day' && a1 && innerWidth < 900) { const c = $$('.hv-col')[1]; if (c) c.scrollIntoView(); }
};
render();

window.hvXoaDong = () => { const db = selfDB(), rs = [];
  db.list.forEach(x => x.S.days.forEach(d => { const my = new Set(x.S.chans.filter(c => c.dayId === d.id && c.memberId === 'me').map(c => c.id)), ps = x.S.pays.filter(p => p.dayId === d.id && my.has(p.chanId)); if (ps.length) rs.push({ x, d, n: ps.length, t: ps.reduce((a, p) => a + p.amount, 0) }); }));
  const m = modal(`${cardH('🧹', 'Xóa phần đã đóng')}<div class="f-note" style="margin:0 0 6px">Chọn dây muốn xóa hết tiền đã đóng để nhập lại cho đúng. Kỳ khui, người hốt, thăm vẫn giữ.</div>
    ${rs.length ? `<label class="hv-rd"><input type="checkbox" id="xdAll" checked onchange="document.querySelectorAll('.xd-ck').forEach(e=>e.checked=this.checked)"> <b>Chọn tất cả (${rs.length} dây)</b></label><div class="hv-scroll" style="max-height:50vh">${rs.map((r, i) => `<label class="hv-rd"><input type="checkbox" class="xd-ck" value="${i}" checked> <b style="color:${mauDay(r.d)}">${esc(r.d.ten)}</b> · ${esc(r.x.S.owner.name)} · ${r.n} khoản · <b class="c-green">${money(r.t)}</b></label>`).join('')}</div>` : '<div class="empty">Chưa có dây nào ghi đã đóng</div>'}
    <div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button>${rs.length ? '<button class="btn btn-pink" id="xdOk">🧹 Xóa đã đóng</button>' : ''}</div>`);
  const ok = $('#xdOk', m); if (ok) ok.onclick = () => { const on = [...m.querySelectorAll('.xd-ck:checked')].map(e => rs[+e.value]); if (!on.length) return toast('⚠️ Chưa chọn dây');
    askConfirm(`Xóa hết tiền đã đóng của ${on.length} dây?`, () => { const db2 = selfDB(); on.forEach(r => { const x = db2.list.find(y => y.id === r.x.id), my = new Set(x.S.chans.filter(c => c.dayId === r.d.id && c.memberId === 'me').map(c => c.id)); x.S.pays = x.S.pays.filter(p => !(p.dayId === r.d.id && my.has(p.chanId))); const dd = x.S.days.find(y => y.id === r.d.id); delete dd.tatToan; x.t = Date.now(); });
      selfSave(db2); document.querySelectorAll('.modal-bg').forEach(e => e.remove()); toast(`🧹 Đã xóa đã đóng của ${on.length} dây`); render(); }); }; };

// 📤 Bảng chi tiết dây của 1 chủ hụi → HÌNH gửi Zalo
async function hvChuCanvas(x) { try { await document.fonts.ready; } catch (e) {}
  const A = adSum(x); ld(x); const rows = myDays().flatMap(d => memberInDay(S, d, ME).chans.map(c => chanCT(d, c)));
  const F = "Nunito, sans-serif", FB = "'Baloo 2', Nunito, sans-serif", W = 1080, P = 30, RH = 84, D = new Date();
  const cols = [[40, '#'], [205, 'DÂY HỤI'], [70, 'KỲ'], [60, 'CHÂN'], [90, 'S / C'], [150, 'HỐT ĐƯỢC'], [150, 'ÂM/DƯƠNG'], [127, 'LỜI ĐẾN NAY'], [127, 'TỚI MÃN DÂY']];
  const H = 310 + 62 + rows.length * RH + 66 + 90;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const tx = (t, x0, y0, f, c, al) => { g.font = f; g.fillStyle = c || '#222'; g.textAlign = al || 'left'; g.fillText(t, x0, y0); };
  const fit = (t, w, f) => { g.font = f; t = String(t); while (t.length > 1 && g.measureText(t).width > w) t = t.slice(0, -2) + '…'; return t; };
  const sg = v => (v < 0 ? '−' : v > 0 ? '+' : '') + money(Math.abs(v)), gc = v => v < 0 ? '#d32f2f' : '#1f9a48', SC = '#1f9a48', CC = '#7b2fd0';
  g.fillStyle = '#fffaf2'; g.fillRect(0, 0, W, H);
  tx('Chủ hụi: ' + S.owner.name, P, 50, `800 28px ${F}`, '#333'); tx('Điện thoại: ' + (S.owner.phone || '—'), P, 88, `600 24px ${F}`, '#555');
  tx('CHI TIẾT DÂY HỤI', W - P, 54, `800 40px ${FB}`, '#1565c0', 'right'); tx('Ngày ' + fdate(D), W - P, 92, `700 26px ${F}`, '#333', 'right');
  g.fillStyle = '#eceff1'; g.fillRect(P, 112, W - 2 * P, 50); tx('Hụi viên: ', P + 14, 146, `700 26px ${F}`, '#333'); g.font = `700 26px ${F}`; const wx = P + 14 + g.measureText('Hụi viên: ').width; tx(myName(), wx, 146, `800 28px ${F}`, '#d32f2f');
  tx(`${new Set(rows.map(r => r.d.id)).size} dây · ${rows.length} chân · `, W - P - 14 - 150, 146, `700 24px ${F}`, '#333', 'right'); tx(`${A.s}S`, W - P - 14 - 90, 146, `800 26px ${F}`, SC, 'right'); tx(`${A.c}C`, W - P - 14, 146, `800 26px ${F}`, CC, 'right');
  const st = [['HỤI SỐNG (DƯƠNG)', money(A.duong), SC], ['HỤI CHẾT (ÂM)', (A.am ? '−' : '') + money(A.am), CC], ['CÂN BẰNG', sg(A.cb), gc(A.cb)], ['LỜI ĐẾN NAY', sg(A.nay), gc(A.nay)], ['LỜI TỚI MÃN', sg(A.man), gc(A.man)]], aw = (W - 2 * P) / 5;
  st.forEach(([l, v, c], i) => { const x0 = P + i * aw; g.fillStyle = i % 2 ? '#e8f5e9' : '#f3ecff'; g.fillRect(x0 + 3, 180, aw - 6, 110); tx(l, x0 + aw / 2, 218, `800 18px ${F}`, '#555', 'center'); tx(v, x0 + aw / 2, 266, `800 ${v.length > 11 ? 22 : 27}px ${F}`, c, 'center'); });
  let y = 310, xs = []; { let xx = P; cols.forEach(([w]) => { xs.push(xx); xx += w; }); }
  g.fillStyle = '#ffd59a'; g.fillRect(P, y, W - 2 * P, 56); cols.forEach(([w, t], i) => tx(t, xs[i] + w / 2, y + 37, `800 17px ${F}`, '#5a3a00', 'center')); y += 62;
  const R = (i, t, f, c, dy) => tx(t, xs[i] + cols[i][0] - 8, y + (dy || 48), f, c, 'right'), C = (i, t, f, c, dy) => tx(t, xs[i] + cols[i][0] / 2, y + (dy || 48), f, c, 'center');
  rows.forEach((r, n) => { g.fillStyle = r.chet ? '#f7f0ff' : n % 2 ? '#ffffff' : '#f4fbf4'; g.fillRect(P, y, W - 2 * P, RH - 4); g.fillStyle = mauDay(r.d); g.fillRect(xs[1], y, 6, RH - 4);
    C(0, String(n + 1), `800 24px ${F}`, '#555'); tx(fit(r.d.ten, 185, `800 25px ${F}`), xs[1] + 14, y + 36, `800 25px ${F}`, mauDay(r.d)); tx(fit(loaiName(r.d) + ' · ' + money(r.d.gop), 185, `600 18px ${F}`), xs[1] + 14, y + 66, `600 18px ${F}`, '#777');
    C(2, `${r.done}/${r.d.soKy}`, `800 23px ${F}`, '#1565c0'); C(3, 'C' + r.c.stt, `800 23px ${F}`, '#333');
    C(4, r.chet ? 'C' : 'S', `900 28px ${F}`, r.chet ? CC : SC, 38); C(4, r.hk1 ? 'hốt kỳ 1' : r.w ? (r.chet ? 'hốt kỳ ' : 'tới kỳ ') + r.w : 'chưa hốt', `700 17px ${F}`, '#777', 66);
    if (r.w || r.hk1) { R(5, money(r.nhan), `800 20px ${F}`, SC, 38); C(5, 'kỳ ' + r.w, `700 17px ${F}`, '#777', 66); } else C(5, '—', `700 22px ${F}`, '#999');
    R(6, r.chet ? '−' + money(r.am) : money(r.duong), `800 20px ${F}`, r.chet ? CC : SC, 38); C(6, r.chet ? 'Âm' : 'Dương', `700 17px ${F}`, '#777', 66);
    R(7, sg(r.laiNay), `800 20px ${F}`, gc(r.laiNay)); R(8, (r.dk ? '~' : '') + sg(r.laiMan), `800 20px ${F}`, gc(r.laiMan)); y += RH; });
  g.fillStyle = '#f3e6d0'; g.fillRect(P, y, W - 2 * P, 60); tx('TỔNG CỘNG', xs[1] + 14, y + 40, `800 26px ${F}`, '#333');
  { const yy = y; y = y - 6; R(5, money(rows.reduce((a, r) => a + (r.w || r.hk1 ? r.nhan : 0), 0)), `800 20px ${F}`, SC, 46); R(6, sg(A.cb), `800 20px ${F}`, gc(A.cb), 46); R(7, sg(A.nay), `800 20px ${F}`, gc(A.nay), 46); R(8, sg(A.man), `800 20px ${F}`, gc(A.man), 46); y = yy; }
  y += 66; tx('S = sống · C = chết · Dương = đã góp vào chân sống · Âm = chân chết còn phải đóng · ~ = ước tính nếu hốt kỳ cuối', W / 2, y + 30, `600 17px ${F}`, '#777', 'center');
  tx('App Hụi Viên · ' + fdate(D) + ' ' + D.toTimeString().slice(0, 5), W / 2, y + 62, `600 17px ${F}`, '#aaa', 'center');
  return cv; }
window.hvChuGui = async uid => { const x = OWN().find(y => y.uid === uid); if (!x) return; toast('🖼️ Đang tạo hình…');
  const cv = leKhung(await hvChuCanvas(x), { info: false }), blob = await new Promise(r => cv.toBlob(r, 'image/png')), file = new File([blob], `chi-tiet-day-hui-${ymd(new Date())}.png`, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Chi tiết dây hụi' }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); toast('🖼️ Đã lưu hình – mở Zalo, chọn hình vừa lưu để gửi'); };
