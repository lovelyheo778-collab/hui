(function () {
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
  var evt = null, ios = /iphone|ipad|ipod/i.test(navigator.userAgent), name = window.HV ? 'App Hụi Viên' : 'App Chủ Hụi Quản Lý';
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); evt = e; show(); });
  function show() { if (standalone || document.getElementById('instBar') || localStorage.getItem('inst_off') === '1') return;
    var b = document.createElement('div'); b.id = 'instBar';
    b.style.cssText = 'position:fixed;left:10px;right:10px;bottom:12px;z-index:9999;background:#fff;border:2px solid #b27bff;border-radius:16px;box-shadow:0 6px 20px rgba(0,0,0,.2);padding:8px 10px;display:flex;align-items:center;gap:8px;font:700 13px sans-serif;color:#4a1a7a;max-width:520px;margin:0 auto';
    b.innerHTML = '<img src="icons/' + (window.HV ? 'hv' : 'chu') + '-192.png" style="width:40px;height:40px;border-radius:10px"><div style="flex:1">📲 Cài <b>' + name + '</b> ra màn hình điện thoại</div><button id="instOk" style="background:#7b2ff7;color:#fff;border:0;border-radius:10px;padding:8px 12px;font:800 13px sans-serif">Cài</button><button id="instX" style="background:none;border:0;font-size:18px;color:#999">✖</button>';
    document.body.appendChild(b);
    document.getElementById('instX').onclick = function () { b.remove(); localStorage.setItem('inst_off', '1'); };
    document.getElementById('instOk').onclick = function () { if (evt) { evt.prompt(); evt.userChoice.then(function () { b.remove(); }); evt = null; } else huongDan(); };
  }
  function huongDan() { var m = document.createElement('div');
    m.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center';
    m.innerHTML = '<div style="background:#fff;border-radius:18px 18px 0 0;padding:16px;max-width:520px;width:100%;font:600 14px/1.5 sans-serif;color:#333"><div style="font:900 17px sans-serif;color:#7b2ff7;margin-bottom:6px">📲 Cài ' + name + '</div>' +
      (ios ? '<b>iPhone (Safari):</b><br>1. Bấm nút <b>Chia sẻ</b> <span style="font-size:18px">⬆️</span> (ô vuông có mũi tên)<br>2. Kéo xuống, chọn <b>"Thêm vào MH chính"</b><br>3. Bấm <b>Thêm</b> → biểu tượng hiện trên màn hình.<br><small style="color:#c62828">Nếu đang mở bằng Chrome trên iPhone: bấm nút chia sẻ ⬆️ cạnh thanh địa chỉ → Thêm vào MH chính.</small>'
        : '<b>Android (Chrome):</b> bấm <b>⋮</b> góc trên → <b>"Cài đặt ứng dụng"</b> / <b>"Thêm vào màn hình chính"</b>.<br><b>Máy tính (Chrome):</b> bấm biểu tượng <b>cài đặt</b> 🖥️⬇ ở cuối thanh địa chỉ.') +
      '<button style="margin-top:12px;width:100%;background:#7b2ff7;color:#fff;border:0;border-radius:12px;padding:10px;font:800 14px sans-serif">Đã hiểu</button></div>';
    m.onclick = function (e) { if (e.target === m || e.target.tagName === 'BUTTON') m.remove(); }; document.body.appendChild(m); }
  window.caiApp = function () { if (evt) { evt.prompt(); evt = null; } else huongDan(); };
  function nut() { if (standalone || document.getElementById('instPill')) return; var p = document.createElement('button'); p.id = 'instPill'; p.textContent = '📲 Cài app';
    p.style.cssText = 'position:fixed;top:calc(8px + env(safe-area-inset-top));right:8px;z-index:45;background:#7b2ff7;color:#fff;border:2px solid #fff;border-radius:20px;padding:5px 10px;font:800 12px sans-serif;box-shadow:0 3px 10px rgba(0,0,0,.25);cursor:pointer';
    p.onclick = window.caiApp; document.body.appendChild(p); }
  if (document.body) nut(); else document.addEventListener('DOMContentLoaded', nut);
  if (/[?&]cai=1/.test(location.search)) setTimeout(window.caiApp, 800);
  else if (!standalone && ios) setTimeout(show, 2500);
})();
