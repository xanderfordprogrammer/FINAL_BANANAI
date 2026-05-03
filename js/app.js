/* ══════════════════════════════════════════════════════
   app.js — BananAI v3
   · Cinematic intro screen with banana parade
   · Smooth Teachable Machine classifier
   · Live camera real-time prediction
   · File upload + drag-and-drop + clipboard paste
   · Nutrition + cooking tips in results
   · "No Banana Detected" threshold guard
   ══════════════════════════════════════════════════════ */

'use strict';

// ─── DOM refs ────────────────────────────────────────────
const get = id => document.getElementById(id);

// Intro
const introScreen   = get('introScreen');
const introCanvas   = get('introCanvas');
const introTapBtn   = get('introTapBtn');

// Status
const statusPill  = get('statusPill');
const statusText  = get('statusText');
const appShell    = get('appShell');

// Viewport states
const vpIdle      = get('vpIdle');
const vpCamera    = get('vpCamera');
const vpPreview   = get('vpPreview');
const videoEl     = get('videoEl');
const camCanvas   = get('camCanvas');
const previewImg  = get('previewImg');
const clearBtn    = get('clearBtn');

// Live label
const liveLabel   = get('liveLabel');
const llEmoji     = get('llEmoji');
const llName      = get('llName');
const llConf      = get('llConf');

// Result panel states
const rpIdle      = get('rpIdle');
const rpAnalyzing = get('rpAnalyzing');
const rpNone      = get('rpNone');
const rpResult    = get('rpResult');

// Result content
const resEmoji    = get('resEmoji');
const resName     = get('resName');
const resLocal    = get('resLocal');
const resConfFill = get('resConfFill');
const resConfPct  = get('resConfPct');
const resDesc     = get('resDesc');
const resNutrition = get('resNutrition');
const resTips     = get('resTips');
const resTags     = get('resTags');
const allBars     = get('allBars');

// Controls
const btnUpload   = get('btnUpload');
const btnCamera   = get('btnCamera');
const fileInput   = get('fileInput');
const mobileCamera = get('mobileCamera');
const camControls = get('camControls');
const ccSnap      = get('ccSnap');
const ccClose     = get('ccClose');
const ccFlip      = get('ccFlip');

// ─── State ───────────────────────────────────────────────
let model         = null;
let mediaStream   = null;
let liveLoop      = null;
let facingMode    = 'environment';
let isLive        = false;
let introShown    = false;

// ══════════════════════════════════════════════════════════
//  INTRO SCREEN
// ══════════════════════════════════════════════════════════

(function initIntro() {
  // Ambient glowing orbs on intro canvas
  const canvas = introCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, orbs;

  function resize() {
    w = canvas.width  = window.innerWidth;
    h = canvas.height = window.innerHeight;
    orbs = [
      { x: w*0.15, y: h*0.2,  r: 300, c:'52,107,40',  vx:0.4,  vy:0.25 },
      { x: w*0.85, y: h*0.35, r: 250, c:'240,190,42', vx:-0.3, vy:0.35 },
      { x: w*0.5,  y: h*0.8,  r: 200, c:'74,153,67',  vx:0.2,  vy:-0.3 },
      { x: w*0.9,  y: h*0.85, r: 180, c:'184,50,50',  vx:-0.35,vy:-0.15 },
    ];
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    orbs.forEach(b => {
      b.x += b.vx; b.y += b.vy;
      if (b.x < -b.r || b.x > w+b.r) b.vx *= -1;
      if (b.y < -b.r || b.y > h+b.r) b.vy *= -1;
      const g = ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r);
      g.addColorStop(0, `rgba(${b.c},0.45)`);
      g.addColorStop(1, `rgba(${b.c},0)`);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI*2);
      ctx.fillStyle = g;
      ctx.fill();
    });
    if (!introShown) requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', resize);
  draw();
})();

// Floating banana parade
(function spawnParade() {
  const parade = document.querySelector('.intro-parade');
  if (!parade) return;

  const varieties = [
    { emoji: '🍌', color: '#F0BE2A' },
    { emoji: '⭐', color: '#FFD700' },
    { emoji: '🍋', color: '#E8C93A' },
    { emoji: '❤️', color: '#C84040' },
    { emoji: '👑', color: '#F0BE2A' },
  ];

  function spawn() {
    if (introShown) return;
    const v = varieties[Math.floor(Math.random() * varieties.length)];
    const el = document.createElement('span');
    el.className = 'parade-banana';
    el.textContent = v.emoji;
    el.style.left = (5 + Math.random() * 90) + '%';
    el.style.fontSize = (1.8 + Math.random() * 3) + 'rem';
    const dur = 6 + Math.random() * 8;
    el.style.animationDuration = dur + 's';
    el.style.animationDelay = '0s';
    el.style.filter = `drop-shadow(0 0 18px ${v.color}88)`;
    parade.appendChild(el);
    setTimeout(() => { el.remove(); }, dur * 1000);
  }

  // Spawn initial batch staggered
  for (let i = 0; i < 8; i++) {
    setTimeout(spawn, i * 400);
  }
  // Keep spawning
  const spawnInterval = setInterval(() => {
    if (introShown) { clearInterval(spawnInterval); return; }
    spawn();
  }, 900);
})();

// Cycle active highlight on variety items
(function cycleVarietyHighlight() {
  const items = document.querySelectorAll('.iv-item');
  if (!items.length) return;
  let cur = 0;
  function next() {
    if (introShown) return;
    items[cur].classList.remove('is-active');
    cur = (cur + 1) % items.length;
    items[cur].classList.add('is-active');
    setTimeout(next, 900);
  }
  items[0].classList.add('is-active');
  setTimeout(next, 900);
})();

// Dismiss intro
function dismissIntro(e) {
  if (e) e.stopPropagation();
  if (introShown) return;
  introShown = true;
  introScreen.style.transition = 'opacity 0.8s ease';
  introScreen.style.opacity = '0';
  introScreen.style.pointerEvents = 'none';
  appShell.style.opacity = '1';
  appShell.style.pointerEvents = 'all';
  setTimeout(() => {
    introScreen.style.display = 'none';
  }, 850);
}

// Button click
introTapBtn.addEventListener('click', dismissIntro);
// Tap anywhere on intro (but not the button double-firing)
introScreen.addEventListener('click', function(e) {
  dismissIntro(e);
});
// Also keyboard Enter/Space for accessibility
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && !introShown) dismissIntro();
});

// Auto-dismiss after 12 seconds
setTimeout(() => {
  if (!introShown) dismissIntro();
}, 12000);

// ─── Ambient background canvas (main app) ──────────────
(function initBg() {
  const canvas = get('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, blobs;

  function resize() {
    w = canvas.width  = window.innerWidth;
    h = canvas.height = window.innerHeight;
    blobs = [
      { x: w*0.1,  y: h*0.1,  r: 340, c:'52,107,40',  vx:0.3,  vy:0.2  },
      { x: w*0.8,  y: h*0.3,  r: 280, c:'240,190,42', vx:-0.2, vy:0.3  },
      { x: w*0.5,  y: h*0.85, r: 220, c:'74,153,67',  vx:0.15, vy:-0.25 },
      { x: w*0.9,  y: h*0.9,  r: 190, c:'184,50,50',  vx:-0.3, vy:-0.1 },
    ];
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    blobs.forEach(b => {
      b.x += b.vx; b.y += b.vy;
      if (b.x < -b.r || b.x > w+b.r) b.vx *= -1;
      if (b.y < -b.r || b.y > h+b.r) b.vy *= -1;
      const g = ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r);
      g.addColorStop(0, `rgba(${b.c},0.35)`);
      g.addColorStop(1, `rgba(${b.c},0)`);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI*2);
      ctx.fillStyle = g;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', resize);
  draw();
})();

// ─── Status helpers ──────────────────────────────────────
function setStatus(state, text) {
  statusPill.className = 'status-pill ' + (state || '');
  statusText.textContent = text;
}

// ─── Show / hide viewport panels ─────────────────────────
function showVP(which) {
  vpIdle.classList.add('hidden');
  vpCamera.classList.add('hidden');
  vpPreview.classList.add('hidden');
  get('vp' + which).classList.remove('hidden');
}

// ─── Show result panel states ─────────────────────────────
function showRP(which) {
  [rpIdle, rpAnalyzing, rpNone, rpResult].forEach(el => el.classList.add('hidden'));
  get('rp' + which).classList.remove('hidden');
}

// ─── Model loading ────────────────────────────────────────
async function loadModel() {
  setStatus('', 'Loading model…');
  try {
    model = await tmImage.load('model/model.json', 'model/metadata.json');
    setStatus('ready', 'Model ready ✓');
  } catch (err) {
    console.error('Model load error:', err);
    setStatus('error', 'Model error');
  }
}

// ─── Classify a single image element ─────────────────────
async function classifyImage(imgEl) {
  if (!model) { alert('Model not ready yet — please wait.'); return; }

  showRP('Analyzing');

  let predictions;
  try {
    predictions = await model.predict(imgEl);
  } catch (err) {
    console.error('Prediction error:', err);
    showRP('Idle');
    return;
  }

  renderResult(predictions);
}

// ─── Render result ────────────────────────────────────────
function renderResult(predictions) {
  const sorted = [...predictions].sort((a, b) => b.probability - a.probability);
  const top    = sorted[0];
  const conf   = top.probability;
  const key    = normalizeKey(top.className);
  const info   = BANANA_DATA[key];

  // Threshold check
  if (conf < CONFIDENCE_THRESHOLD || !info) {
    showRP('None');
    return;
  }

  const pct = Math.round(conf * 100);

  resEmoji.textContent = info.emoji;
  resName.textContent  = info.display;
  resLocal.textContent = info.local;
  resDesc.textContent  = info.desc;

  // Nutrition grid
  if (info.nutrition && resNutrition) {
    const n = info.nutrition;
    resNutrition.innerHTML = `
      <div class="nut-item"><span class="nut-val">${n.calories}</span><span class="nut-label">Calories</span></div>
      <div class="nut-item"><span class="nut-val">${n.carbs}</span><span class="nut-label">Carbs</span></div>
      <div class="nut-item"><span class="nut-val">${n.potassium}</span><span class="nut-label">Potassium</span></div>
      <div class="nut-item"><span class="nut-val">${n.fiber}</span><span class="nut-label">Fiber</span></div>
      <div class="nut-item"><span class="nut-val">${n.sugar}</span><span class="nut-label">Sugar</span></div>
      <div class="nut-item"><span class="nut-val">${n.vitC}</span><span class="nut-label">Vit. C</span></div>`;
    resNutrition.classList.remove('hidden');
  }

  // Cook tips
  if (info.cookTips && resTips) {
    resTips.querySelector('.tips-text').textContent = info.cookTips;
    resTips.classList.remove('hidden');
  }

  // Tags
  if (info.tags && resTags) {
    resTags.innerHTML = info.tags.map(t => `<span class="res-tag">${t}</span>`).join('');
    resTags.classList.remove('hidden');
  }

  // Build all-class bars
  allBars.innerHTML = '';
  sorted.forEach((p, i) => {
    const pKey  = normalizeKey(p.className);
    const pInfo = BANANA_DATA[pKey] || { display: p.className, emoji: '🍌' };
    const pPct  = Math.round(p.probability * 100);
    const div   = document.createElement('div');
    div.className = 'ab-item' + (i === 0 ? ' is-top' : '');
    div.innerHTML = `
      <div class="ab-header">
        <span class="ab-name">${pInfo.emoji} ${pInfo.display}</span>
        <span class="ab-pct">${pPct}%</span>
      </div>
      <div class="ab-track">
        <div class="ab-fill" data-pct="${pPct}"></div>
      </div>`;
    allBars.appendChild(div);
  });

  showRP('Result');

  // Animate after paint
  requestAnimationFrame(() => {
    resConfFill.style.width = pct + '%';
    resConfPct.textContent  = pct + '%';
    document.querySelectorAll('.ab-fill').forEach(el => {
      el.style.width = el.dataset.pct + '%';
    });
  });
}

// ─── Normalize class key ──────────────────────────────────
function normalizeKey(name) {
  return (name || '').toLowerCase().trim().replace(/\s+/g, '_');
}

// ─── File upload flow ─────────────────────────────────────
function handleFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  stopCamera();
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      previewImg.src = e.target.result;
      showVP('Preview');
      showRP('Analyzing');
      camControls.classList.add('hidden');
      // Clear previous extras
      if (resNutrition) resNutrition.classList.add('hidden');
      if (resTips) resTips.classList.add('hidden');
      if (resTags) resTags.classList.add('hidden');
      classifyImage(img);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

btnUpload.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => {
  handleFile(fileInput.files[0]);
  fileInput.value = '';
});

// Mobile camera input
mobileCamera.addEventListener('change', () => {
  handleFile(mobileCamera.files[0]);
  mobileCamera.value = '';
});

// Clear / retry
clearBtn.addEventListener('click', () => {
  stopCamera();
  showVP('Idle');
  showRP('Idle');
  previewImg.src = '';
  fileInput.value = '';
  mobileCamera.value = '';
});

// ─── Drag & drop ─────────────────────────────────────────
const scannerCard = document.querySelector('.scanner-card');
scannerCard.addEventListener('dragover', e => {
  e.preventDefault();
  scannerCard.style.borderColor = 'var(--gold)';
});
scannerCard.addEventListener('dragleave', () => {
  scannerCard.style.borderColor = '';
});
scannerCard.addEventListener('drop', e => {
  e.preventDefault();
  scannerCard.style.borderColor = '';
  handleFile(e.dataTransfer.files[0]);
});

// ─── Clipboard paste ──────────────────────────────────────
document.addEventListener('paste', e => {
  const items = e.clipboardData?.items || [];
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      handleFile(item.getAsFile());
      break;
    }
  }
});

// ─── Camera flow ──────────────────────────────────────────
btnCamera.addEventListener('click', async () => {
  const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (isMobile) {
    mobileCamera.click();
  } else {
    await openLiveCamera();
  }
});

async function openLiveCamera() {
  try {
    showVP('Camera');
    showRP('Idle');
    camControls.classList.remove('hidden');

    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode, width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false,
    });
    videoEl.srcObject = mediaStream;
    await videoEl.play();
    isLive = true;
    startLivePrediction();
  } catch (err) {
    console.error('Camera error:', err);
    alert('Camera access denied or unavailable.\nUse "Upload Photo" instead.');
    resetToIdle();
  }
}

function stopCamera() {
  isLive = false;
  if (liveLoop) { clearTimeout(liveLoop); liveLoop = null; }
  if (mediaStream) {
    mediaStream.getTracks().forEach(t => t.stop());
    mediaStream = null;
  }
  videoEl.srcObject = null;
}

function resetToIdle() {
  stopCamera();
  showVP('Idle');
  showRP('Idle');
  camControls.classList.add('hidden');
}

ccClose.addEventListener('click', resetToIdle);

ccFlip.addEventListener('click', async () => {
  stopCamera();
  facingMode = facingMode === 'environment' ? 'user' : 'environment';
  await openLiveCamera();
});

// ─── Snap photo from live feed ────────────────────────────
ccSnap.addEventListener('click', () => {
  if (!isLive || !videoEl.videoWidth) return;
  const w = videoEl.videoWidth;
  const h = videoEl.videoHeight;
  camCanvas.width = w;
  camCanvas.height = h;
  camCanvas.getContext('2d').drawImage(videoEl, 0, 0, w, h);
  const dataUrl = camCanvas.toDataURL('image/jpeg', 0.92);

  stopCamera();
  camControls.classList.add('hidden');

  const img = new Image();
  img.onload = () => {
    previewImg.src = dataUrl;
    showVP('Preview');
    showRP('Analyzing');
    if (resNutrition) resNutrition.classList.add('hidden');
    if (resTips) resTips.classList.add('hidden');
    if (resTags) resTags.classList.add('hidden');
    classifyImage(img);
  };
  img.src = dataUrl;
});

// ─── Live real-time prediction loop ──────────────────────
async function startLivePrediction() {
  if (!model || !isLive) return;

  try {
    const preds  = await model.predict(videoEl);
    const sorted = [...preds].sort((a, b) => b.probability - a.probability);
    const top    = sorted[0];
    const conf   = top.probability;
    const key    = normalizeKey(top.className);
    const info   = BANANA_DATA[key];

    if (conf >= CONFIDENCE_THRESHOLD && info) {
      llEmoji.textContent = info.emoji;
      llName.textContent  = info.display;
      llConf.textContent  = Math.round(conf * 100) + '%';
    } else {
      llEmoji.textContent = '🔍';
      llName.textContent  = 'No Banana Detected';
      llConf.textContent  = '';
    }
  } catch (_) { /* stream may have ended */ }

  if (isLive) {
    liveLoop = setTimeout(startLivePrediction, 500);
  }
}

// ─── Init ─────────────────────────────────────────────────
loadModel();
