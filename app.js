<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Viewer - Materi</title>
  <link rel="stylesheet" href="assets/css/dalam2.css">
  <style>
    body { background: #04241b; margin: 0; }
    .viewer-wrap {
      max-width: 1000px; margin: 16px auto; background: #fff;
      padding: 16px; border-radius: 12px; position: relative;
    }
    .toolbar {
      display: flex; justify-content: center; align-items: center;
      gap: 10px; margin-bottom: 12px; flex-wrap: wrap;
    }
    .toolbar button, .btn-kembali, .btn-fullscreen {
      background: #10b981; color: #fff; border: none;
      padding: 8px 14px; border-radius: 8px;
      font-weight: 700; cursor: pointer; font-size: 13px;
      text-decoration: none;
    }
    .toolbar button:disabled { opacity: 0.4; cursor: not-allowed; }
    .toolbar span { font-weight: 700; color: #064e3b; font-size: 14px; }
    .btn-fullscreen {
      position: fixed; bottom: 16px; left: 16px;
      background: #f4b400; color: #064e3b;
      z-index: 1001;
    }
    .canvas-container {
      position: relative;
      width: 100%;
      background: #e5e7eb;
      border-radius: 10px;
      overflow: auto;
      max-height: 80vh;
    }
    #pdfCanvas {
      display: block;
      margin: 0 auto;
      max-width: 100%;
      height: auto;
    }
    .watermark {
      position: fixed; top: 50%; left: 50%;
      transform: translate(-50%, -50%) rotate(-30deg);
      font-size: 60px; color: rgba(0,0,0,0.07);
      pointer-events: none; z-index: 999;
      white-space: nowrap; font-weight: 800;
    }
    .watermark-kecil {
      position: fixed; bottom: 8px; right: 8px;
      font-size: 10px; color: rgba(255,255,255,0.45);
      z-index: 999; pointer-events: none;
      background: rgba(0,0,0,0.25); padding: 2px 6px; border-radius: 4px;
    }
    .anti-ss {
      display: none; position: fixed; inset: 0;
      background: rgba(0,0,0,0.9); color: #fff;
      align-items: center; justify-content: center;
      font-size: 22px; z-index: 1000;
      text-align: center; padding: 20px;
    }
  </style>
</head>
<body>
  <div class="anti-ss" id="antiSS">🚫 Screenshot tidak diizinkan. Konten disembunyikan sementara.</div>
  <div class="watermark" id="watermark">GPI Sidang Grandvista</div>
  <div class="watermark-kecil" id="watermarkKecil"></div>

  <button class="btn-fullscreen" onclick="toggleFullscreen()">⛶ Fullscreen</button>

  <div class="viewer-wrap" id="konten">
    <h2 id="judulMateri" style="margin-bottom:12px;">Materi</h2>

    <div class="toolbar" id="toolbar" style="display:none;">
      <button id="btnPrev">❮ Sebelumnya</button>
      <span id="pageInfo">1 / 1</span>
      <button id="btnNext">Berikutnya ❯</button>
      <a href="pembinaan.html" class="btn-kembali">← Kembali</a>
    </div>

    <div class="canvas-container" id="canvasContainer" style="display:none;">
      <canvas id="pdfCanvas"></canvas>
    </div>

    <p id="loadingMsg" style="color:#064e3b; font-weight:600;">Memuat materi...</p>
  </div>

  <!-- PDF.js dari CDN -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
  <script src="app.js"></script>
  <script>
    requireLogin();
    const u = currentUser();
    document.getElementById('watermark').textContent = 'GPI Sidang Grandvista';
    document.getElementById('watermarkKecil').textContent =
      (u.nama || '') + ' • ' + new Date().toLocaleString('id-ID');

    const params = new URLSearchParams(location.search);
    const judul = params.get('judul') || 'Materi';
    const file = params.get('file') || '';

    document.getElementById('judulMateri').textContent = judul;

    // Ambil ID file dari URL Drive
    let fileId = '';
    const m = file.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (m) fileId = m[1];

    if (!fileId) {
      document.getElementById('loadingMsg').textContent = 'Link materi tidak valid.';
      return;
    }

    const pdfUrl = 'https://drive.google.com/uc?export=download&id=' + fileId;

    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    let pdfDoc = null;
    let pageNum = 1;
    let rendering = false;
    let pendingPage = null;

    const canvas = document.getElementById('pdfCanvas');
    const ctx = canvas.getContext('2d');

    function renderPage(num) {
      if (rendering) { pendingPage = num; return; }
      rendering = true;
      pdfDoc.getPage(num).then(page => {
        const viewport = page.getViewport({ scale: 1.5 });
        const containerWidth = document.getElementById('canvasContainer').clientWidth - 20;
        const scale = containerWidth / viewport.width;
        const scaledViewport = page.getViewport({ scale });

        canvas.width = scaledViewport.width;
        canvas.height = scaledViewport.height;

        const renderContext = {
          canvasContext: ctx,
          viewport: scaledViewport
        };

        page.render(renderContext).promise.then(() => {
          rendering = false;
          document.getElementById('pageInfo').textContent = num + ' / ' + pdfDoc.numPages;
          if (pendingPage !== null) {
            const next = pendingPage;
            pendingPage = null;
            renderPage(next);
          }
        });
      });
    }

    pdfjsLib.getDocument({ url: pdfUrl }).promise.then(pdf => {
      pdfDoc = pdf;
      document.getElementById('loadingMsg').style.display = 'none';
      document.getElementById('toolbar').style.display = 'flex';
      document.getElementById('canvasContainer').style.display = 'block';
      renderPage(1);
    }).catch(err => {
      document.getElementById('loadingMsg').textContent =
        'Gagal memuat materi. Pastikan file di-share "Anyone with the link".';
      console.error(err);
    });

    document.getElementById('btnPrev').addEventListener('click', () => {
      if (pageNum <= 1) return;
      pageNum--;
      renderPage(pageNum);
    });

    document.getElementById('btnNext').addEventListener('click', () => {
      if (!pdfDoc || pageNum >= pdfDoc.numPages) return;
      pageNum++;
      renderPage(pageNum);
    });

    // ==== PROTEKSI ====
    document.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey && (e.key === 's' || e.key === 'p' || e.key === 'S' || e.key === 'P')) || e.key === 'PrintScreen') {
        e.preventDefault();
        sembunyikanKonten();
      }
    });

    document.addEventListener('visibilitychange', function() {
      if (document.hidden) sembunyikanKonten();
    });

    window.addEventListener('blur', function() {
      sembunyikanKonten();
    });

    function sembunyikanKonten() {
      document.getElementById('konten').style.filter = 'blur(20px)';
      document.getElementById('antiSS').style.display = 'flex';
      setTimeout(() => {
        document.getElementById('konten').style.filter = 'none';
        document.getElementById('antiSS').style.display = 'none';
      }, 3000);
    }

    function toggleFullscreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
    }
  </script>
</body>
</html>
