// Cutscene pembuka "Gerbang Cahaya".
// Dipakai di dua tempat: (1) setelah layar muat sebelum menu pilih surat, (2) setiap level setelah ayat selesai dimuat.
// Aturan emas: cutscene TIDAK PERNAH boleh menghalangi game. Bila video gagal, langsung dilewati.
import {isMuted} from './audio.js';

const root = document.querySelector('#cutscene');
const video = root.querySelector('video');
const skipBtn = root.querySelector('#cutSkip');
const soundBtn = root.querySelector('#cutSound');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
const FADE = reduced ? 0 : 650;      // lama transisi (ms), samakan dengan CSS
const FADE_AUDIO = 0.9;              // detik terakhir: suara memudar halus
const START_TIMEOUT = 6000;          // video belum jalan setelah ini -> lewati saja

let session = 0;                     // naik tiap cutscene diputar (membatalkan prime yang basi)
let finish = null;                   // fungsi untuk mengakhiri cutscene yang sedang berjalan
let raf = 0;

export function preloadCutscene() {
  try { video.preload = 'auto'; video.load(); } catch {}
}

// Dipanggil di dalam ketukan pemain (kartu level) agar Safari/iOS mengizinkan suara saat cutscene diputar nanti.
export function primeCutscene() {
  if (isMuted() || finish) return;
  const mine = session;
  try {
    video.muted = false;
    video.volume = 0;
    const p = video.play();
    p?.then(() => {
      if (session !== mine || finish) return;
      video.pause();
      video.currentTime = 0;
      video.volume = 1;
    }).catch(() => { if (session === mine) video.volume = 1; });
  } catch {}
}

// Memutar cutscene. Selesai (resolve) saat video habis atau dilewati; layar TETAP tertutup
// supaya pemanggil bisa menyiapkan layar berikutnya di belakangnya, lalu memanggil hideCutscene().
export function playCutscene({onCovered} = {}) {
  if (finish) return Promise.resolve();
  const mine = ++session;
  return new Promise(resolve => {
    let done = false, started = false, guard = 0;

    const end = async () => {
      if (done) return;
      done = true;
      finish = null;
      cancelAnimationFrame(raf);
      clearTimeout(guard);
      document.removeEventListener('visibilitychange', onVisibility);
      removeEventListener('keydown', onKey, true);
      video.onended = video.onerror = video.onplaying = null;
      skipBtn.onclick = soundBtn.onclick = null;
      try { video.pause(); } catch {}
      video.volume = 1;
      root.classList.remove('needsSound');
      resolve();
    };
    finish = end;

    const fadeAudio = () => {
      if (done) return;
      const left = (video.duration || 0) - video.currentTime;
      if (left > 0 && left < FADE_AUDIO) video.volume = Math.min(1, Math.max(0, left / FADE_AUDIO));
      raf = requestAnimationFrame(fadeAudio);
    };

    const quickSkip = () => {           // dilewati pemain: suara dipudarkan cepat, bukan dipotong kasar
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      const from = video.volume, t0 = performance.now();
      const ramp = now => {
        const k = Math.min(1, (now - t0) / 220);
        video.volume = Math.min(1, Math.max(0, from * (1 - k)));
        if (k < 1) raf = requestAnimationFrame(ramp);
        else { done = false; end(); }
      };
      raf = requestAnimationFrame(ramp);
    };

    const onVisibility = () => {
      if (done) return;
      if (document.hidden) video.pause();
      else video.play().catch(() => {});
    };
    const onKey = e => {
      if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); e.stopPropagation(); quickSkip(); }
    };

    video.onended = end;
    video.onerror = end;
    video.onplaying = () => { started = true; clearTimeout(guard); };
    skipBtn.onclick = quickSkip;
    soundBtn.onclick = () => { video.muted = false; video.volume = 1; root.classList.remove('needsSound'); };
    document.addEventListener('visibilitychange', onVisibility);
    addEventListener('keydown', onKey, true);

    (async () => {
      try {
        // 1. Tampilkan lapisan dengan poster (bingkai pertama video) lalu pudar masuk.
        video.currentTime = 0;
        video.volume = 1;
        root.inert = false;
        root.classList.add('on');
        await wait(FADE + 30);
        if (done) return;
        await onCovered?.();

        // 2. Putar. Coba dengan suara; bila diblokir peramban, putar tanpa suara + tombol "Ketuk untuk suara".
        guard = setTimeout(() => { if (!started) end(); }, START_TIMEOUT);
        video.muted = isMuted();
        try {
          await video.play();
        } catch (err) {
          if (done) return;
          video.muted = true;
          await video.play();                       // bila ini pun gagal -> catch luar -> lewati
          if (!isMuted()) root.classList.add('needsSound');
        }
        if (done || session !== mine) return;
        raf = requestAnimationFrame(fadeAudio);
      } catch { end(); }
    })();
  });
}

// Memudarkan lapisan cutscene sampai layar di belakangnya terlihat, lalu membereskannya.
export async function hideCutscene() {
  if (finish) finish();
  root.classList.add('leaving');
  root.classList.remove('on');
  await wait(FADE + 30);
  root.classList.remove('leaving');
  root.inert = true;
  try { video.pause(); video.currentTime = 0; } catch {}
}
