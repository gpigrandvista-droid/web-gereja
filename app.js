// ============================================================
// APP.JS - GPI SIDANG GRANDVISTA
// ============================================================
const API_URL = 'https://script.google.com/macros/s/AKfycby_KylfgmHn6mIEc4CfsyfgIO7YUOGU96SDIccLCj7KXwotFHVZCXjPpGqswSop16G0/exec';

async function apiPost(action, data = {}) {
  const body = new URLSearchParams();
  body.append('action', action);
  for (const k in data) {
    if (data[k] !== undefined && data[k] !== null) {
      body.append(k, typeof data[k] === 'object' ? JSON.stringify(data[k]) : data[k]);
    }
  }
  const res = await fetch(API_URL, { method: 'POST', body });
  return res.json();
}

async function apiGet(action) {
  const res = await fetch(API_URL + '?action=' + encodeURIComponent(action));
  return res.json();
}

function currentUser() {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); }
  catch { return null; }
}

function requireLogin() {
  if (!currentUser()) location.href = 'login.html';
}

function requireAdmin() {
  const u = currentUser();
  if (!u || u.role !== 'admin') {
    alert('Hanya admin yang bisa akses halaman ini.');
    location.href = 'beranda.html';
  }
}

function logout() {
  const u = currentUser();
  if (u) {
    apiPost('simpan_log', {
      nama: u.nama, aksi: 'logout', keterangan: 'Keluar',
      ip: '-', browser: navigator.userAgent
    });
  }
  localStorage.removeItem('user');
  location.href = 'login.html';
}

function bacaFileBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result.split(',')[1]);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

// ============ PROTEKSI SCREENSHOT + WATERMARK BESAR ============
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('selectstart', e => e.preventDefault());
document.addEventListener('dragstart', e => e.preventDefault());

document.addEventListener('touchmove', function(e) {
  if (e.touches.length > 1) e.preventDefault();
}, { passive: false });

let lastTouchEnd = 0;
document.addEventListener('touchend', function(e) {
  const now = Date.now();
  if (now - lastTouchEnd <= 300) e.preventDefault();
  lastTouchEnd = now;
}, false);

document.addEventListener('keydown', function(e) {
  if (e.key === 'PrintScreen' || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 's')) {
    e.preventDefault();
    tampilkanOverlay();
  }
});

document.addEventListener('visibilitychange', function() {
  if (document.hidden) tampilkanOverlay();
});

window.addEventListener('blur', function() {
  tampilkanOverlay();
});

function tampilkanOverlay() {
  if (document.getElementById('antiSSOverlay')) return;
  const overlay = document.createElement('div');
  overlay.id = 'antiSSOverlay';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.95);color:#fff;display:flex;align-items:center;justify-content:center;font-size:20px;z-index:999999;text-align:center;padding:20px;';
  overlay.textContent = '🚫 Screenshot tidak diizinkan.';
  document.body.appendChild(overlay);
  setTimeout(() => overlay.remove(), 2000);
}

// Watermark besar di tengah + pojok (nama + tanggal jam)
(function buatWatermark() {
  const u = currentUser();
  if (!u) return;
  const now = new Date();
  const waktu = now.toLocaleString('id-ID');
  const teks = `${u.nama} • ${waktu}`;

  // watermark pojok
  const wm = document.createElement('div');
  wm.textContent = teks;
  wm.style.cssText = 'position:fixed;bottom:8px;right:8px;font-size:10px;color:rgba(255,255,255,0.35);z-index:99998;pointer-events:none;font-weight:700;background:rgba(0,0,0,0.2);padding:2px 6px;border-radius:4px;';
  document.body.appendChild(wm);

  // watermark besar tengah
  const wmBig = document.createElement('div');
  wmBig.textContent = u.nama;
  wmBig.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-30deg);font-size:60px;color:rgba(0,0,0,0.06);z-index:99997;pointer-events:none;font-weight:800;white-space:nowrap;';
  document.body.appendChild(wmBig);
})();
