/* ====== APP HỤI VIÊN — đăng nhập SĐT + OTP, xem dây / bill / lịch đóng / phiếu giao (dữ liệu do chủ hụi gửi) ====== */
'use strict';
let HVL = [], hvUser = null, hvReady = !CLOUD, hvUnsub = null, ME = '', HVOWN = '', hvConf = null, hvRecap = null, hvAuth = null, hvDb = null;
const hvDemo = () => localStorage.getItem('hv_demo') === '1';
const hvPhone = () => hvDemo() ? '+84900000000' : (hvUser && hvUser.phoneNumber) || '';
const phoneVN = p => String(p || '').replace(/^\+84/, '0').replace(/(\d{4})(\d{3})(\d+)/, '$1 $2 $3');
nhacChot = () => []; // không nhắc việc của chủ hụi trong app hụi viên

function hvDemoData() { // dữ liệu mẫu: hụi viên "Ngọc Anh" của tiệm demo
  const s0 = S; S = seed(); const me = S.members[0];
  const _go = go; go = () => {}; try { S.kys.filter(k => S.chans.find(c => c.id === k.chanId).memberId === me.id).forEach(k => makeBill(day(k.dayId), k)); } catch (e) { console.warn(e); }
  setTimeout(() => { go = _go; }, 1500);
  const x = { uid: 'demo', shop: S.owner.shop, mid: me.id, data: JSON.stringify(S) }; S = s0; return x;
}
function hvPick() { // chọn chủ hụi đang xem → S = dữ liệu của mình ở tiệm đó
  const list = hvDemo() ? [window.__hvDemo || (window.__hvDemo = hvDemoData())] : HVL;
  const x = list.find(o => o.uid === localStorage.getItem('hv_sel')) || list[0]; if (!x) { S = null; return null; }
  if (x._S) S = x._S; else { S = JSON.parse(x.data); fixS(); x._S = S; }
  ME = x.mid; HVOWN = x.uid; const m = member(ME); if (!m) { ME = (S.members[0] || {}).id; } return x;
}
const hvHdr = (sub, note, back) => `<div class="hdr" style="height:${back ? 96 : 112}px">${back ? `<button class="back" onclick="history.length>1?history.back():go('#/home')">←</button>` : ''}
  <div class="titles"><div class="pill-title">💗 App Hụi Viên</div>${sub ? `<div class="pill-sub">${sub}</div>` : ''}${note ? `<div class="pill-note">${note}</div>` : ''}</div>
  ${back ? '' : `<div class="hdr-right"><button class="circle-btn" onclick="hvMenu()">👤</button></div>`}</div>`;

const H = {};
H.login = () => `${hvHdr('', 'Xem dây hụi · bill · lịch đóng · phiếu giao hụi')}
  <div class="wrap narrow"><div class="card login">${cardH('📱', 'Đăng nhập bằng số điện thoại')}
  ${hvConf ? `<div class="f-note" style="margin:0 0 6px">Đã gửi mã OTP tới <b>${esc(phoneVN(hvConf.phone))}</b></div>
    <div class="field"><label>🔢 Mã OTP (6 số)</label><input class="inp" id="hvCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" style="font-size:22px;letter-spacing:6px;text-align:center" onkeydown="if(event.key==='Enter')hvVerify()"></div>
    <button class="btn btn-purple btn-lg" style="width:100%" onclick="hvVerify()">Xác nhận</button>
    <button class="btn btn-white mt" style="width:100%" onclick="hvConf=null;render()">↩ Đổi số / gửi lại mã</button>`
  : `<div class="field"><label>📞 Số điện thoại</label><input class="inp" id="hvPh" type="tel" inputmode="tel" autocomplete="tel" placeholder="VD: 0974 123 456" value="${esc(localStorage.getItem('hv_ph') || '')}" onkeydown="if(event.key==='Enter')hvSend()"></div>
    <button class="btn btn-purple btn-lg" style="width:100%" id="hvSendBtn" onclick="hvSend()">Nhận mã OTP</button>
    <div class="f-note">Dùng <b>đúng số điện thoại chủ hụi đã lưu</b> cho bạn. Mã OTP gửi qua tin nhắn SMS.</div>`}
  <div style="text-align:center;margin:12px 0;font-weight:800;color:#555">— Hoặc —</div>
  <button class="btn btn-white" style="width:100%" onclick="hvXemThu()">👀 Xem thử bằng dữ liệu mẫu</button>
  </div></div>`;

H.home = () => {
  const m = member(ME), { gs } = billGroups(ME), net = gs.reduce((a, g) => a + g.net, 0);
  const myDays = S.days.filter(d => memberInDay(S, d, ME).chans.length), list = hvDemo() ? [window.__hvDemo] : HVL;
  const pgCho = (S.bills || []).filter(b => !b.huy && !b.xnNhan && !hvDaNhan(b.id)).length;
  return `${hvHdr(esc(S.owner.shop), `Xin chào <b>${esc(m.name)}</b>${hvDemo() ? ' · bản xem thử' : ''}`)}
  <div class="wrap">${list.length > 1 ? `<div class="card" style="padding:8px 12px"><b>🏠 Chủ hụi:</b> <select class="inp" style="width:auto;display:inline-block;padding:4px 8px" onchange="localStorage.setItem('hv_sel',this.value);render()">${list.map(o => `<option value="${o.uid}" ${o.uid === HVOWN ? 'selected' : ''}>${esc(o.shop || 'Chủ hụi')}</option>`).join('')}</select></div>` : ''}
  <div class="card mt" style="text-align:center;padding:14px"><div style="font-weight:800;color:#555">${net >= 0 ? 'Tổng tiền cần đóng' : 'Chủ hụi trả cho bạn'}</div>
    <div style="font-size:32px;font-weight:900;color:${net >= 0 ? '#d32f2f' : '#2e7d32'}">${money(Math.abs(net))}</div>
    <small>${myDays.length} dây · ${gs.length > 1 ? gs.length + ' bill (theo tài khoản / buổi)' : '1 bill'}</small>
    <div class="grid g2 mt" style="gap:8px"><button class="btn btn-pink" onclick="go('#/bill')">🧾 Xem bill & mã QR</button><button class="btn btn-green" onclick="hvBaoCK()">💸 Báo đã chuyển khoản</button></div>
    ${hvDaBao() ? `<div class="f-note" style="margin-top:6px">✔ Đã báo chuyển ${money(hvDaBao().tien)} lúc ${ftime(hvDaBao().t).slice(0, 5)} ${fdate(hvDaBao().t)}</div>` : ''}</div>
  <div class="tiles mt" style="grid-template-columns:repeat(4,1fr)">${[['🧾', 'Bill<br>đóng hụi', "go('#/bill')"], ['📅', 'Lịch đóng<br>& đã đóng', "go('#/lich')"], ['🎁', `Phiếu<br>giao hụi${pgCho ? ` <b class="c-red">(${pgCho})</b>` : ''}`, "go('#/phieu')"], ['📞', 'Gọi<br>chủ hụi', `location.href='tel:${esc(String(S.owner.phone || '').replace(/[^\d+]/g, ''))}'`]].map(([e, t, f]) => `<button class="tile" onclick="${f}"><span class="em">${e}</span>${t}</button>`).join('')}</div>
  <div class="card mt">${cardH('📋', `Dây hụi đang tham gia (${myDays.length})`)}
    ${myDays.map(d => { const r = memberInDay(S, d, ME), k = doneKy(S, d), hot = r.chans.map(c => wonKy(S, c)).filter(Boolean);
      return `<div class="pay-line" style="border-left:5px solid ${mauDay(d)};padding-left:8px"><span>${tenDay(d)} ${loaiTag(d)}<br><small>${money(d.gop)} · ${esc(chuKyName(d))} · kỳ ${k}/${d.soKy} · ${r.chans.length} chân (<span class="c-green">${r.song} sống</span>${r.chet ? ` · <span class="c-red">${r.chet} chết</span>` : ''})${hot.length ? ` · 👑 đã hốt kỳ ${hot.join(', ')}` : ''}</small></span><b class="${r.debt > 0 ? 'c-red' : 'c-green'}" style="white-space:nowrap">${r.debt > 0 ? 'Nợ ' + money(r.debt) : '✔ Đủ'}</b></div>`; }).join('') || '<div class="empty">Chưa tham gia dây nào</div>'}</div>
  </div>`;
};
H.bill = () => R.bill(ME);
H.lich = () => {
  const now = new Date(); now.setHours(0, 0, 0, 0); const sap = [];
  S.days.forEach(d => { const cs = memberInDay(S, d, ME).chans; if (!cs.length || d.trangThai !== 'chay') return;
    for (let k = doneKy(S, d) + 1, n = 0; k <= d.soKy && n < 6; k++) { const dt = kyDate(d, k); if (dt < now) continue; n++; sap.push({ d, k, dt, tien: cs.reduce((a, c) => a + dueOf(S, d, c, k), 0) }); } });
  sap.sort((a, b) => a.dt - b.dt);
  const my = new Set(S.chans.filter(c => c.memberId === ME).map(c => c.id)), pays = S.pays.filter(p => my.has(p.chanId)).sort((a, b) => new Date(b.t) - new Date(a.t)).slice(0, 60);
  return `${hvHdr('📅 Lịch đóng hụi', esc(S.owner.shop), 1)}<div class="wrap narrow">
  <div class="card">${cardH('⏰', 'Sắp tới')}${sap.slice(0, 30).map(x => `<div class="pay-line"><span><b>${fdate(x.dt)}</b> · ${tenDay(x.d)}<br><small>Kỳ ${x.k}/${x.d.soKy}${x.d.gioChot ? ' · chốt ' + x.d.gioChot : ''}${x.d.loai === 'dau' ? ' · số tiền trừ thăm khi khui' : ''}</small></span><b class="c-red">${x.d.loai === 'dau' ? '≤ ' : ''}${money(x.tien)}</b></div>`).join('') || '<div class="empty">Không có kỳ nào sắp tới</div>'}
    <button class="btn btn-white mt" style="width:100%" onclick="hvLich()">🔔 Thêm nhắc vào lịch điện thoại</button></div>
  <div class="card mt">${cardH('✔', 'Đã đóng')}${pays.map(p => { const d = day(p.dayId); return `<div class="pay-line"><span>${d ? tenDay(d) : '?'} · kỳ ${p.k}<br><small>${fdate(p.t)} · ${p.method === 'ck' ? 'Chuyển khoản' : 'Tiền mặt'}</small></span><b class="c-green">${money(p.amount)}</b></div>`; }).join('') || '<div class="empty">Chưa có</div>'}</div></div>`;
};
H.phieu = () => { const bs = (S.bills || []).slice().sort((a, b) => new Date(b.t) - new Date(a.t));
  return `${hvHdr('🎁 Phiếu giao hụi', 'Phiếu chủ hụi giao tiền hốt cho bạn', 1)}<div class="wrap narrow"><div class="card">
  ${bs.map(b => { const ok = b.xnNhan || hvDaNhan(b.id); return `<div class="pay-line" style="cursor:pointer" onclick="go('#/pg/${b.id}')"><span><b>${esc(b.ten)}</b> · kỳ ${b.k} · ${b.so}<br><small>${fdate(b.ngayKhui || b.t)} · ${b.huy ? '❌ Đã hủy' : ok ? '✅ Đã nhận' : b.xnGiao ? '📤 Chủ hụi đã giao – bấm xác nhận' : '⏳ Chờ giao'}</small></span><b class="c-green">${money(b.giao)} ›</b></div>`; }).join('') || '<div class="empty">Chưa có phiếu giao hụi</div>'}</div></div>`; };
H.pg = bid => { const b = (S.bills || []).find(x => x.id === bid); if (b && hvDaNhan(b.id) && !b.xnNhan) b.xnNhan = new Date(hvDaNhan(b.id)).toISOString(); return R.phieu(bid); };

/* ---- hành động của hụi viên: gửi cho chủ hụi ---- */
const hvKey = k => 'hv_' + k + '_' + HVOWN + '_' + ME;
const hvDaNhan = bid => (JSON.parse(localStorage.getItem(hvKey('nhan')) || '{}'))[bid];
const hvDaBao = () => { const x = JSON.parse(localStorage.getItem(hvKey('bao')) || 'null'); return x && Date.now() - x.t < 3 * 864e5 ? x : null; };
async function hvAct(o) { if (hvDemo()) return true; try { await FB.addDoc(FB.collection(hvDb, 'owners', HVOWN, 'acts'), Object.assign({ phone: hvPhone(), t: Date.now() }, o)); return true; } catch (e) { toast('⚠️ Chưa gửi được – kiểm tra mạng'); return false; } }
xnBill = (bid, f) => { const b = S.bills.find(x => x.id === bid); if (!b || f !== 'xnNhan') return;
  askConfirm(`Xác nhận bạn đã nhận đủ ${money(b.giao)} (${b.ten} – kỳ ${b.k})?`, async () => { if (!await hvAct({ type: 'nhan', bid })) return;
    const x = JSON.parse(localStorage.getItem(hvKey('nhan')) || '{}'); x[bid] = Date.now(); localStorage.setItem(hvKey('nhan'), JSON.stringify(x)); b.xnNhan = new Date().toISOString(); render(); toast('✔ Đã gửi xác nhận cho chủ hụi'); }); };
window.hvBaoCK = () => { const net = billGroups(ME).gs.reduce((a, g) => a + Math.max(0, g.net), 0);
  const mm = modal(`${cardH('💸', 'Báo đã chuyển khoản')}<div class="field"><label>Số tiền đã chuyển</label><input class="inp" id="ck_t" inputmode="numeric" data-money value="${money(net)}" style="text-align:right;font-size:20px;font-weight:800" onfocus="selMoney(this)"></div>
  <div class="field"><label>Ghi chú (không bắt buộc)</label><input class="inp" id="ck_n" maxlength="200" placeholder="VD: chuyển từ TK Vietcombank"></div>
  <div class="f-note">Chủ hụi sẽ nhận thông báo và kiểm tra tài khoản.</div><div class="bottom-bar"><button class="btn btn-white" onclick="closeModal()">Hủy</button><button class="btn btn-green" id="ck_ok">📨 Gửi báo</button></div>`);
  $('#ck_ok', mm).onclick = async () => { const tien = parseMoney($('#ck_t', mm).value); if (!tien) return toast('⚠️ Nhập số tiền'); if (!await hvAct({ type: 'ck', tien, note: $('#ck_n', mm).value.trim() })) return;
    localStorage.setItem(hvKey('bao'), JSON.stringify({ tien, t: Date.now() })); mm.remove(); render(); toast('📨 Đã báo chủ hụi'); }; };
window.hvLich = () => { // file lịch .ics: nhắc trước giờ chốt / giờ khui
  const ics = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''); const now = new Date(); now.setHours(0, 0, 0, 0); const ev = [];
  S.days.forEach(d => { const cs = memberInDay(S, d, ME).chans; if (!cs.length || d.trangThai !== 'chay') return;
    for (let k = doneKy(S, d) + 1; k <= d.soKy && ev.length < 200; k++) { const dt = kyDate(d, k); if (dt < now) continue; const [h, mi] = String(d.gioChot || (d.gioKhui || ['08:00'])[0]).split(':').map(Number); dt.setHours(h || 8, mi || 0);
      ev.push(`BEGIN:VEVENT\nUID:hv-${d.id}-${k}@hui\nDTSTAMP:${ics(new Date())}\nDTSTART:${ics(dt)}\nDURATION:PT15M\nSUMMARY:Đóng hụi ${d.ten} – kỳ ${k}\nDESCRIPTION:${S.owner.shop} – ${money(cs.reduce((a, c) => a + dueOf(S, d, c, k), 0))}\nBEGIN:VALARM\nTRIGGER:-PT60M\nACTION:DISPLAY\nDESCRIPTION:Sắp tới giờ đóng hụi\nEND:VALARM\nEND:VEVENT`); } });
  if (!ev.length) return toast('Không có kỳ nào sắp tới');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([`BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//hui//hv//VI\n${ev.join('\n')}\nEND:VCALENDAR`.replace(/\n/g, '\r\n')], { type: 'text/calendar' })); a.download = 'lich-dong-hui.ics'; a.click(); toast('📅 Mở file vừa tải để thêm vào lịch'); };
window.hvMenu = () => modal(`${cardH('👤', 'Tài khoản')}<div class="pay-line"><span>Số điện thoại</span><b>${esc(phoneVN(hvPhone()))}</b></div><div class="pay-line"><span>Chủ hụi</span><b>${esc(S ? S.owner.shop : '')}</b></div>
  <button class="btn btn-white mt" style="width:100%" onclick="closeModal();go('#/app')">👑 Mở App Chủ Hụi</button>
  <button class="btn btn-pink mt" style="width:100%" onclick="hvOut()">🚪 Đăng xuất</button><button class="btn btn-white mt" style="width:100%" onclick="closeModal()">Đóng</button>`);
window.hvOut = async () => { closeModal(); if (hvDemo()) localStorage.removeItem('hv_demo'); else if (hvAuth) await FB.signOut(hvAuth); go('#/login'); render(); };
window.hvXemThu = () => { localStorage.setItem('hv_demo', '1'); go('#/home'); render(); };

/* ---- đăng nhập OTP ---- */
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

/* ---- nhận dữ liệu từ chủ hụi ---- */
if (CLOUD) {
  const app = FB.initializeApp(FB_CONFIG, 'hv'); hvAuth = FB.getAuth(app); hvDb = FB.initializeFirestore(app, {}); hvAuth.languageCode = 'vi';
  if (FB_CONFIG.emulator) { FB.connectAuthEmulator(hvAuth, 'http://127.0.0.1:9099', { disableWarnings: true }); hvAuth.settings.appVerificationDisabledForTesting = true; FB.connectFirestoreEmulator(hvDb, '127.0.0.1', 8080); }
  FB.onAuthStateChanged(hvAuth, u => { if (hvUnsub) { hvUnsub(); hvUnsub = null; } hvUser = u; HVL = [];
    if (u && u.phoneNumber) { hvReady = false;
      hvUnsub = FB.onSnapshot(FB.collection(hvDb, 'hv', u.phoneNumber, 'chu'), qs => { HVL = []; qs.forEach(sn => { const x = sn.data(); if (x && x.data) HVL.push({ uid: sn.id, shop: x.shop, mid: x.mid, data: x.data, t: x.t }); });
        const first = !hvReady; hvReady = true; if (first || !$('.modal-bg')) render(); if (!first) toast('🔄 Chủ hụi vừa cập nhật'); }, e => { console.warn(e); hvReady = true; render(); toast('⚠️ Không tải được dữ liệu'); });
    } else { hvReady = true; render(); } });
}

render = function () {
  const h = location.hash.replace(/^#\/?/, '') || 'home'; let [name, arg] = h.split('/');
  if (name === 'app') { location.href = 'app.html'; return; }
  const inOk = hvDemo() || (CLOUD && hvUser);
  if (!inOk && name !== 'login') { location.hash = '#/login'; return; }
  if (CLOUD && !hvReady && !hvDemo()) { $('#app').innerHTML = `<div class="wrap narrow"><div class="card" style="text-align:center;margin-top:80px"><div style="font-size:40px">☁️</div><b>Đang tải dữ liệu…</b></div></div>`; return; }
  if (inOk && name === 'login') { location.hash = '#/home'; return; }
  let html;
  if (name === 'login') { S = null; html = H.login(); }
  else if (!hvPick()) html = `${hvHdr('', 'Số ' + esc(phoneVN(hvPhone())))}<div class="wrap narrow"><div class="card" style="text-align:center"><div style="font-size:40px">📭</div><b>Chưa có dây hụi nào gắn với số điện thoại này.</b>
    <div class="f-note">Nhờ chủ hụi nhập <b>đúng số điện thoại</b> của bạn trong danh sách hụi viên của App Chủ Hụi, dữ liệu sẽ tự hiện ở đây.</div><button class="btn btn-white mt" onclick="hvOut()">🚪 Đăng xuất</button></div></div>`;
  else { applyAppTheme(); html = (H[name] || H.home)(arg); }
  $('#app').innerHTML = html + `<div style="text-align:center;color:#666;font-size:12px;margin:10px 0 24px">${name !== 'home' && name !== 'login' && S ? `<button class="btn btn-white btn-sm" onclick="go('#/home')">🏠 Về trang chính</button><br><br>` : ''}App Hụi Viên · Phiên bản ${window.APP_VER || ''}</div>`;
  // bỏ các nút chỉ chủ hụi dùng
  $$('select[onchange*="billChia"]').forEach(x => { const c = x.closest('.card'); x.closest('.row.between').remove(); if (c && !c.textContent.trim()) c.remove(); });
  $$('.pill-title').forEach(x => { if (/App Chủ Hụi/.test(x.textContent)) x.textContent = '💗 App Hụi Viên'; });
  $$('[onclick*="xnGiao"],[onclick^="nhuongHot"],[onclick^="go(\'#/day/"],[onclick^="soon(\'Gửi tin"],[onclick^="soon(\'In"]').forEach(x => x.tagName === 'BUTTON' && x.remove());
  drawFakeQR(); fitBill(); setTimeout(fitBill, 300);
};
render();
