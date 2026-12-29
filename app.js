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

document.addEventListener('keydown', function(e) {
  if (e.key === 'PrintScreen' || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 's')) {
    e.preventDefault();
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.9);color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px;z-index:99999;text-align:center;padding:20px;';
    overlay.textContent = '🚫 Screenshot tidak diizinkan di halaman ini.';
    document.body.appendChild(overlay);
    setTimeout(() => overlay.remove(), 2500);
  }
});
document.addEventListener('contextmenu', e => e.preventDefault());