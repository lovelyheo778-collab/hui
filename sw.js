// Không lưu bộ nhớ đệm: luôn lấy bản mới nhất từ mạng (chỉ để điện thoại cho phép cài app ra màn hình)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
