// Mendaftarkan service worker (HTTPS atau localhost saja).
const secure = location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname);
if ('serviceWorker' in navigator && secure) {
  addEventListener('load', () => navigator.serviceWorker.register('./tilawah-worker.js').catch(() => {}));
}

// Mode aplikasi: tanpa menu konteks/tautan, tanpa seret-lepas, dan tidak ada navigasi keluar dari game.
addEventListener('contextmenu', e => { if (!e.target.closest?.('textarea,input')) e.preventDefault(); });
addEventListener('dragstart', e => e.preventDefault());
addEventListener('click', e => {
  const a = e.target.closest?.('a[href]');
  if (a) e.preventDefault();
}, true);
