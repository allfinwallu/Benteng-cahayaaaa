Benteng Cahaya (PWA)
Root proyek statis = folder yang berisi index.html dan vercel.json.
Deploy ke Vercel (Framework: Other). Build command sudah diatur di vercel.json
(node tools/update-sw.mjs) dan memperbarui versi cache service worker otomatis.
Wajib HTTPS (Vercel sudah menyediakan) untuk instal PWA dan unduhan tilawah offline.

MEMBUAT APK TANPA BILAH ALAMAT / TAUTAN (Trusted Web Activity, mis. PWABuilder/Bubblewrap)
- Manifest sudah display "fullscreen" (cadangan "standalone"); tidak ada tautan keluar di dalam game.
- Bilah alamat di TWA hanya hilang jika Digital Asset Links terverifikasi. Edit
  .well-known/assetlinks.json: isi package_name APK dan sha256 fingerprint kunci penandatangan
  (dari PWABuilder/Bubblewrap atau Play Console > Integritas aplikasi > Penandatanganan aplikasi).
  Deploy ulang, lalu cek: https://DOMAINANDA/.well-known/assetlinks.json
- Jika memakai APK berbasis WebView (bukan TWA), bilah alamat memang tidak ada.
