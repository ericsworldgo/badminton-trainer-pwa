import { LEVELS, getLevelInfo } from './data/levels.js';
import { DRILLS } from './data/drills.js';
import { DEFAULT_VIDEOS, DEFAULT_VIDEOS_VERSION } from './data/videos.js';

const STORAGE_KEYS = {
  SETTINGS: 'bmt_settings_v1',
  VIDEOS: 'bmt_videos_v1',
  VIDEOS_VER: 'bmt_videos_ver',
  LOGS: 'bmt_logs_v1'
};

// 應用程式狀態
const state = {
  settings: {
    level: 6,
    duration: 35,
    venue: 'arcade',
    focus: 'balanced',
    sound: true,
    vibrate: true,
    voice: true
  },
  plan: [],
  activeIndex: 0,
  completedSets: {}, // { drillId: number }
  videos: [],
  videoFilter: '全部',
  logs: [],
  // 計時器狀態
  timer: {
    phase: 'work', // 'work' | 'rest'
    remainingSec: 45,
    running: false,
    intervalId: null
  },
  // 隨機 6 點方向燈
  coach: {
    running: false,
    intervalId: null,
    lastZone: null
  },
  deferredPrompt: null
};

const COURT_ZONES = [
  { id: 'FL', label: '左前網', hint: '右腳跨步・反手挑／放' },
  { id: 'FR', label: '右前網', hint: '右腳跨步・正手撲／挑' },
  { id: 'ML', label: '左中場', hint: '並步側移・反手平抽防' },
  { id: 'MR', label: '右中場', hint: '並步側移・正手平抽防' },
  { id: 'BL', label: '左後場', hint: '馬來步頭頂／反拍過渡' },
  { id: 'BR', label: '右後場', hint: '側身並步・正手殺／高' }
];

// ==================== Web Audio API 提示音 ====================
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function beep(freq = 880, durationMs = 120, volume = 0.18, type = 'sine') {
  if (!state.settings.sound) return;
  try {
    ensureAudio();
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + durationMs / 1000);
  } catch {
    // 忽略瀏覽器音訊限制錯誤
  }
}

function playPhaseCompleteSound() {
  beep(880, 140, 0.22);
  setTimeout(() => beep(1174, 220, 0.22), 160);
  triggerVibrate([120, 80, 180]);
}

// ==================== 震動、語音呼點與螢幕恆亮（PWA Native Feel） ====================
function triggerVibrate(pattern = 50) {
  if (!state.settings.vibrate) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // 忽略不支援震動之瀏覽器（如 iOS Safari）
  }
}

function speakZone(text) {
  if (!state.settings.voice) return;
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-TW';
    utter.rate = 1.25;
    window.speechSynthesis.speak(utter);
  } catch {
    // 忽略不支援語音合成環境
  }
}

let wakeLockSentinel = null;
async function updateWakeLock() {
  const shouldLock = state.timer.running || state.coach.running;
  if (!('wakeLock' in navigator)) return;
  try {
    if (shouldLock && !wakeLockSentinel && document.visibilityState === 'visible') {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => {
        wakeLockSentinel = null;
      });
    } else if (!shouldLock && wakeLockSentinel) {
      await wakeLockSentinel.release();
      wakeLockSentinel = null;
    }
  } catch {
    // 省電模式或權限拒絕時靜默降級
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && (state.timer.running || state.coach.running)) {
    updateWakeLock();
  }
});

// ==================== 儲存與載入 ====================
function loadStorage() {
  try {
    const savedSettings = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS));
    if (savedSettings) state.settings = { ...state.settings, ...savedSettings };
  } catch { /* ignore */ }

  try {
    const savedVideos = JSON.parse(localStorage.getItem(STORAGE_KEYS.VIDEOS));
    const savedVer = Number(localStorage.getItem(STORAGE_KEYS.VIDEOS_VER) || 1);
    if (Array.isArray(savedVideos) && savedVideos.length) {
      if (savedVer < DEFAULT_VIDEOS_VERSION) {
        // 升級到中文為主版本：保留使用者的 11 支 Reels 與自行新增的影片，替換舊版預設英文清單
        const oldAutoIds = /^vid-(yt|cur)-/;
        const userKept = savedVideos.filter((v) => !oldAutoIds.test(v.id));
        const keptIds = new Set(userKept.map((v) => v.id));
        const merged = [...userKept, ...DEFAULT_VIDEOS.filter((v) => !keptIds.has(v.id))];
        state.videos = merged;
        saveVideos();
      } else {
        const existingIds = new Set(savedVideos.map((v) => v.id));
        const newDefaults = DEFAULT_VIDEOS.filter((v) => !existingIds.has(v.id));
        state.videos = newDefaults.length ? [...savedVideos, ...newDefaults] : savedVideos;
        if (newDefaults.length) saveVideos();
      }
    } else {
      state.videos = structuredClone(DEFAULT_VIDEOS);
      localStorage.setItem(STORAGE_KEYS.VIDEOS_VER, String(DEFAULT_VIDEOS_VERSION));
    }
  } catch {
    state.videos = structuredClone(DEFAULT_VIDEOS);
  }

  try {
    const savedLogs = JSON.parse(localStorage.getItem(STORAGE_KEYS.LOGS));
    state.logs = Array.isArray(savedLogs) ? savedLogs : [];
  } catch {
    state.logs = [];
  }
}

function saveSettings() {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
}

function saveVideos() {
  localStorage.setItem(STORAGE_KEYS.VIDEOS, JSON.stringify(state.videos));
  localStorage.setItem(STORAGE_KEYS.VIDEOS_VER, String(DEFAULT_VIDEOS_VERSION));
}

function saveLogs() {
  localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(state.logs));
}

// ==================== 工具函式 ====================
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2400);
}

function formatSec(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function roundTo5(n) {
  return Math.max(15, Math.round(n / 5) * 5);
}

function parseVideoMeta(url) {
  const igMatch = url.match(/instagram\.com\/(?:reel|p)\/([A-Za-z0-9_-]+)/i);
  if (igMatch) {
    return { platform: 'Instagram', shortcode: igMatch[1] };
  }
  const fbMatch = url.match(/facebook\.com\/reel\/([0-9]+)/i);
  if (fbMatch) {
    return { platform: 'Facebook', shortcode: fbMatch[1] };
  }
  const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([A-Za-z0-9_-]+)/i);
  if (ytMatch) {
    return { platform: 'YouTube', shortcode: ytMatch[1] };
  }
  return { platform: '連結', shortcode: '' };
}

function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// ==================== 動態課表生成器（3–10 級 × 時間 × 場地 × 重心） ====================
function scaleDrillForLevel(drill, levelInfo, duration) {
  const mult = levelInfo.intensityMultiplier;
  let sets = drill.baseSets;
  let value = drill.baseValue;
  let rest = drill.baseRest;

  if (drill.category === 'warmup') {
    sets = duration <= 15 ? 1 : 2;
    value = duration <= 15 ? 60 : 60;
    rest = 15;
  } else if (drill.category === 'cooldown') {
    sets = 1;
    value = duration >= 45 ? 240 : 180;
    rest = 0;
  } else {
    // 依程度與時間微調組數
    if (duration >= 60) sets += 1;
    if (duration <= 15 && sets > 2) sets -= 1;
    if (levelInfo.level >= 9 && sets < 5) sets += 1;

    if (drill.mode === 'timer') {
      value = roundTo5(drill.baseValue * (0.85 + (mult - 0.75) * 0.45));
    } else {
      value = Math.max(8, Math.round((drill.baseValue * mult) / 2) * 2);
    }
    rest = Math.max(20, roundTo5(drill.baseRest + levelInfo.restBonusSec));
  }

  // 估算單項耗時（分鐘）
  const perSetSec = drill.mode === 'timer' ? value : value * 3.2;
  const totalSec = sets * perSetSec + Math.max(0, sets - 1) * rest + 25;
  const estMin = Math.max(2, Math.round(totalSec / 60));

  return {
    ...drill,
    sets,
    value,
    rest,
    estMin,
    prescriptionText:
      drill.mode === 'timer'
        ? `${sets} 組 × ${value} 秒${rest > 0 ? `｜休息 ${rest} 秒` : ''}`
        : `${sets} 組 × ${value} 次${rest > 0 ? `｜休息 ${rest} 秒` : ''}`
  };
}

function generatePlan() {
  const { level, duration, focus } = state.settings;
  const levelInfo = getLevelInfo(level);

  const eligible = DRILLS.filter((d) => level >= d.minLevel && level <= d.maxLevel);
  const byId = (id) => DRILLS.find((d) => d.id === id);

  const pickByCategory = (cat) =>
    eligible
      .filter((d) => d.category === cat)
      // 優先挑選更貼近目前等級的進階動作
      .sort((a, b) => b.minLevel - a.minLevel);

  const selected = [];
  const addUnique = (drill) => {
    if (drill && !selected.some((x) => x.id === drill.id)) {
      selected.push(drill);
    }
  };

  // 1. 必選熱身與啟動步
  addUnique(byId('warmup-dynamic'));
  addUnique(byId('split-step-rhythm'));

  const footworkPool = pickByCategory('footwork').filter((d) => d.id !== 'split-step-rhythm');
  const swingPool = pickByCategory('swing');
  const comboPool = pickByCategory('combo');
  const condPool = pickByCategory('conditioning');

  // 2. 依時間與重心決定主課表
  if (duration <= 15) {
    if (focus === 'footwork') {
      addUnique(footworkPool[0]);
    } else if (focus === 'swing') {
      addUnique(swingPool[0]);
    } else {
      addUnique(footworkPool[0]);
      addUnique(swingPool[0]);
    }
  } else if (duration <= 25) {
    if (focus === 'footwork') {
      addUnique(footworkPool[0]);
      addUnique(footworkPool[1]);
      addUnique(swingPool[0]);
    } else if (focus === 'swing') {
      addUnique(swingPool[0]);
      addUnique(swingPool[1]);
      addUnique(footworkPool[0]);
    } else {
      addUnique(footworkPool[0]);
      addUnique(swingPool[0]);
      if (comboPool[0]) addUnique(comboPool[0]);
      else addUnique(swingPool[1]);
    }
    addUnique(byId('cooldown-stretch'));
  } else if (duration <= 35) {
    if (focus === 'footwork') {
      addUnique(footworkPool[0]);
      addUnique(footworkPool[1]);
      addUnique(swingPool[0]);
      addUnique(comboPool[0] || footworkPool[2]);
    } else if (focus === 'swing') {
      addUnique(swingPool[0]);
      addUnique(swingPool[1]);
      addUnique(swingPool[2] || footworkPool[0]);
      addUnique(comboPool[0] || footworkPool[0]);
    } else {
      addUnique(footworkPool[0]);
      addUnique(swingPool[0]);
      addUnique(swingPool[1]);
      addUnique(comboPool[0] || footworkPool[1]);
    }
    addUnique(byId('cooldown-stretch'));
  } else if (duration <= 45) {
    if (focus === 'footwork') {
      footworkPool.slice(0, 3).forEach(addUnique);
      addUnique(swingPool[0]);
      addUnique(comboPool[0]);
      addUnique(condPool[0]);
    } else if (focus === 'swing') {
      swingPool.slice(0, 3).forEach(addUnique);
      addUnique(footworkPool[0]);
      addUnique(comboPool[0]);
    } else {
      addUnique(footworkPool[0]);
      addUnique(footworkPool[1]);
      addUnique(swingPool[0]);
      addUnique(swingPool[1]);
      addUnique(comboPool[0]);
      if (level >= 7 && comboPool[1]) addUnique(comboPool[1]);
    }
    addUnique(byId('cooldown-stretch'));
  } else {
    // 60 分鐘高量課表
    footworkPool.slice(0, 3).forEach(addUnique);
    swingPool.slice(0, 3).forEach(addUnique);
    comboPool.slice(0, 2).forEach(addUnique);
    addUnique(condPool[0]);
    addUnique(byId('cooldown-stretch'));
  }

  state.plan = selected.map((d) => scaleDrillForLevel(d, levelInfo, duration));
  if (state.activeIndex >= state.plan.length) {
    state.activeIndex = 0;
  }
}

// ==================== 渲染：今日課表 ====================
function renderPlan() {
  const levelInfo = getLevelInfo(state.settings.level);
  const venue = state.settings.venue;

  const banner = document.getElementById('levelBanner');
  banner.innerHTML = `
    <div><strong>${levelInfo.name}（${levelInfo.tier}）</strong>：${levelInfo.summary}</div>
    <div style="margin-top:4px;color:#cbd5e1;">🎯 訓練重點：${levelInfo.focus}</div>
  `;

  const totalMin = state.plan.reduce((sum, d) => sum + d.estMin, 0);
  const totalSets = state.plan.reduce((sum, d) => sum + d.sets, 0);
  document.getElementById('planDrillCount').textContent = state.plan.length;
  document.getElementById('planEstMin').textContent = totalMin;
  document.getElementById('planTotalSets').textContent = totalSets;

  const listEl = document.getElementById('planList');
  listEl.innerHTML = state.plan
    .map((drill, idx) => {
      const doneSets = state.completedSets[drill.id] || 0;
      const isDone = doneSets >= drill.sets;
      const venueTip = venue === 'arcade' ? `🏠 騎樓調整：${drill.arcadeTip}` : `🏟️ 空地建議：${drill.gymTip}`;
      const linkedVideos = state.videos.filter((v) => v.linkedDrillId === drill.id);

      return `
        <article class="drill-card ${isDone ? 'completed' : ''}">
          <div class="drill-head">
            <div>
              <span class="badge ${drill.category}">${drill.categoryLabel}</span>
              ${drill.usesDirectionCoach ? '<span class="badge" style="margin-left:4px;">支援隨機方向燈</span>' : ''}
              <h3 class="drill-title">${idx + 1}. ${escapeHtml(drill.name)}</h3>
            </div>
            <span class="muted small">${doneSets}/${drill.sets} 組</span>
          </div>

          <div class="prescription-pills">
            <span class="pill">組數：<strong>${drill.sets} 組</strong></span>
            <span class="pill">每組：<strong>${drill.mode === 'timer' ? `${drill.value} 秒` : `${drill.value} 次`}</strong></span>
            ${drill.rest > 0 ? `<span class="pill">組休：<strong>${drill.rest} 秒</strong></span>` : ''}
            <span class="pill">約 ${drill.estMin} 分</span>
          </div>

          <details class="drill-details">
            <summary>查看動作要領與場地提醒</summary>
            <ol class="steps-list">
              ${drill.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
            </ol>
            <p class="small" style="color:#a3e635;margin-top:4px;">💡 關鍵提醒：${escapeHtml(drill.keyPoint)}</p>
            <div class="tip-box">${escapeHtml(venueTip)}</div>
          </details>

          ${
            linkedVideos.length
              ? `<div class="linked-videos">
                  ${linkedVideos
                    .map(
                      (v) =>
                        `<a class="video-tag-link" href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">🎬 ${escapeHtml(v.title)}</a>`
                    )
                    .join('')}
                </div>`
              : ''
          }

          <div class="drill-footer">
            <span class="muted small">${isDone ? '✅ 已達目標組數' : '點擊進入組數與計時引導'}</span>
            <button class="primary-btn small-btn" type="button" data-start-drill="${idx}">
              ${isDone ? '再次練習' : '開始這項'}
            </button>
          </div>
        </article>
      `;
    })
    .join('');

  listEl.querySelectorAll('[data-start-drill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const index = Number(btn.dataset.startDrill);
      selectActiveDrill(index, true);
      switchTab('timer');
    });
  });
}

// ==================== 渲染：訓練計時與組數統計 ====================
function getActiveDrill() {
  return state.plan[state.activeIndex] || null;
}

function selectActiveDrill(index, resetTimer = true) {
  if (!state.plan.length) return;
  state.activeIndex = Math.max(0, Math.min(index, state.plan.length - 1));
  stopTimer();
  const drill = getActiveDrill();
  if (resetTimer && drill) {
    state.timer.phase = 'work';
    state.timer.remainingSec = drill.mode === 'timer' ? drill.value : Math.max(30, drill.rest || 45);
  }
  renderActiveDrill();
}

function renderActiveDrill() {
  const drill = getActiveDrill();
  if (!drill) return;

  const doneSets = state.completedSets[drill.id] || 0;
  document.getElementById('activeDrillCategory').textContent = drill.categoryLabel;
  document.getElementById('activeDrillCategory').className = `badge ${drill.category}`;
  document.getElementById('activeDrillProgress').textContent = `第 ${state.activeIndex + 1} / ${state.plan.length} 項`;
  document.getElementById('activeDrillName').textContent = drill.name;
  document.getElementById('activeDrillPrescription').textContent = `建議處方：${drill.prescriptionText}`;

  document.getElementById('currentSetNum').textContent = doneSets;
  document.getElementById('targetSetNum').textContent = drill.sets;

  const dotsEl = document.getElementById('setDots');
  dotsEl.innerHTML = Array.from({ length: drill.sets })
    .map((_, i) => `<span class="set-dot ${i < doneSets ? 'done' : ''}"></span>`)
    .join('');

  document.getElementById('activeDrillSteps').innerHTML = drill.steps
    .map((s) => `<li>${escapeHtml(s)}</li>`)
    .join('');

  const venueTip =
    state.settings.venue === 'arcade'
      ? `🏠 騎樓限高調整：${drill.arcadeTip}`
      : `🏟️ 健身房空地建議：${drill.gymTip}`;
  document.getElementById('activeDrillVenueTip').textContent = venueTip;

  const linkedVideos = state.videos.filter((v) => v.linkedDrillId === drill.id);
  document.getElementById('activeDrillVideos').innerHTML = linkedVideos.length
    ? linkedVideos
        .map(
          (v) =>
            `<a class="video-tag-link" href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">🎬 參考影片：${escapeHtml(v.title)}</a>`
        )
        .join('')
    : '<span class="muted small">可在「影片庫」將你的 IG / FB Reels 關聯到這個動作。</span>';

  document.getElementById('btnPrevDrill').disabled = state.activeIndex === 0;
  document.getElementById('btnNextDrill').disabled = state.activeIndex === state.plan.length - 1;

  renderTimerUI();
}

function renderTimerUI() {
  const isWork = state.timer.phase === 'work';
  const modeWork = document.getElementById('btnModeWork');
  const modeRest = document.getElementById('btnModeRest');
  if (modeWork.classList.contains('active') !== isWork) modeWork.classList.toggle('active', isWork);
  if (modeRest.classList.contains('active') === isWork) modeRest.classList.toggle('active', !isWork);

  const displayEl = document.getElementById('timerDisplay');
  const formatted = formatSec(state.timer.remainingSec);
  if (displayEl.textContent !== formatted) displayEl.textContent = formatted;

  const stateEl = document.getElementById('timerStateLabel');
  const nextStateText = state.timer.running
    ? isWork
      ? '🔥 動作進行中'
      : '😮‍💨 組間休息中'
    : isWork
    ? '準備進行動作'
    : '準備組間休息';
  if (stateEl.textContent !== nextStateText) stateEl.textContent = nextStateText;

  const toggleBtn = document.getElementById('btnTimerToggle');
  const nextBtnText = state.timer.running ? '暫停' : '開始';
  if (toggleBtn.textContent !== nextBtnText) toggleBtn.textContent = nextBtnText;
}

function startTimer() {
  if (state.timer.running) return;
  if (state.timer.remainingSec <= 0) {
    resetTimerToPhase(state.timer.phase);
  }
  ensureAudio();
  state.timer.running = true;
  beep(740, 100, 0.16);
  triggerVibrate(45);
  updateWakeLock();
  renderTimerUI();

  state.timer.intervalId = setInterval(() => {
    state.timer.remainingSec -= 1;
    if (state.timer.remainingSec > 0 && state.timer.remainingSec <= 3) {
      beep(660, 90, 0.15);
      triggerVibrate(30);
    }
    if (state.timer.remainingSec <= 0) {
      state.timer.remainingSec = 0;
      stopTimer();
      playPhaseCompleteSound();
      handleTimerFinished();
      return;
    }
    const displayEl = document.getElementById('timerDisplay');
    displayEl.textContent = formatSec(state.timer.remainingSec);
  }, 1000);
}

function stopTimer() {
  state.timer.running = false;
  if (state.timer.intervalId) {
    clearInterval(state.timer.intervalId);
    state.timer.intervalId = null;
  }
  updateWakeLock();
  renderTimerUI();
}

function resetTimerToPhase(phase) {
  stopTimer();
  const drill = getActiveDrill();
  state.timer.phase = phase;
  if (!drill) {
    state.timer.remainingSec = 45;
  } else if (phase === 'work') {
    state.timer.remainingSec = drill.mode === 'timer' ? drill.value : 45;
  } else {
    state.timer.remainingSec = drill.rest > 0 ? drill.rest : 30;
  }
  renderTimerUI();
}

function handleTimerFinished() {
  const drill = getActiveDrill();
  if (!drill) return;

  if (state.timer.phase === 'work') {
    if (drill.mode === 'timer') {
      incrementSet(true);
    } else {
      showToast('動作計時結束！');
    }
  } else {
    showToast('休息結束，準備開始下一組！');
    resetTimerToPhase('work');
  }
}

function incrementSet(autoRest = false) {
  const drill = getActiveDrill();
  if (!drill) return;
  const next = (state.completedSets[drill.id] || 0) + 1;
  state.completedSets[drill.id] = next;
  beep(988, 120, 0.18);
  renderActiveDrill();
  renderPlan();

  if (next >= drill.sets) {
    showToast(`🎉 已完成「${drill.name}」全部 ${drill.sets} 組！`);
    playPhaseCompleteSound();
    stopTimer();
  } else if (autoRest && drill.rest > 0) {
    resetTimerToPhase('rest');
    startTimer();
    showToast(`完成第 ${next} 組，開始休息 ${drill.rest} 秒`);
  }
}

function decrementSet() {
  const drill = getActiveDrill();
  if (!drill) return;
  const cur = state.completedSets[drill.id] || 0;
  state.completedSets[drill.id] = Math.max(0, cur - 1);
  renderActiveDrill();
  renderPlan();
}

// ==================== 隨機 6 點方向反應燈 ====================
function triggerNextCoachZone() {
  const candidates = COURT_ZONES.filter((z) => z.id !== state.coach.lastZone);
  const picked = candidates[Math.floor(Math.random() * candidates.length)];
  state.coach.lastZone = picked.id;

  document.querySelectorAll('.court-zone').forEach((el) => {
    el.classList.toggle('lit', el.dataset.zone === picked.id);
  });
  document.getElementById('coachCurrentCall').textContent = `⚡ ${picked.label}｜${picked.hint}`;
  beep(1046, 85, 0.15, 'triangle');
  triggerVibrate(40);
  speakZone(picked.label);
}

function toggleCoach() {
  const btn = document.getElementById('btnCoachToggle');
  if (state.coach.running) {
    clearInterval(state.coach.intervalId);
    state.coach.intervalId = null;
    state.coach.running = false;
    btn.textContent = '啟動燈號';
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    updateWakeLock();
    document.querySelectorAll('.court-zone').forEach((el) => el.classList.remove('lit'));
    document.getElementById('coachCurrentCall').textContent = '待機中：按「啟動燈號」開始隨機呼點';
  } else {
    ensureAudio();
    const paceMs = Number(document.getElementById('selectCoachPace').value) || 2500;
    state.coach.running = true;
    btn.textContent = '停止燈號';
    updateWakeLock();
    triggerNextCoachZone();
    state.coach.intervalId = setInterval(triggerNextCoachZone, paceMs);
  }
}

// ==================== 影片庫管理 ====================
function renderVideos() {
  const listEl = document.getElementById('videoList');
  const filtered =
    state.videoFilter === '全部'
      ? state.videos
      : state.videos.filter((v) => v.category === state.videoFilter);

  if (!filtered.length) {
    listEl.innerHTML = `<div class="card"><p class="muted">此分類目前沒有影片，可點右上角「＋ 新增影片」加入。</p></div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((v) => {
      const linkedDrill = DRILLS.find((d) => d.id === v.linkedDrillId);
      const canEmbedIg = v.platform === 'Instagram' && v.shortcode;
      const canEmbedYt = v.platform.startsWith('YouTube') && v.shortcode;
      const canEmbed = canEmbedIg || canEmbedYt;
      return `
        <article class="video-card" data-vid-card="${escapeHtml(v.id)}">
          <div class="video-card-head">
            <div>
              <div class="video-meta">
                <span class="badge">${escapeHtml(v.platform)}</span>
                <span class="badge swing">${escapeHtml(v.category)}</span>
                ${linkedDrill ? `<span class="badge footwork">關聯：${escapeHtml(linkedDrill.name.slice(0, 12))}...</span>` : ''}
              </div>
              <h3 style="margin:0 0 4px;">${escapeHtml(v.title)}</h3>
              ${v.notes ? `<p class="muted small">${escapeHtml(v.notes)}</p>` : ''}
            </div>
          </div>

          <div class="video-actions">
            <a class="primary-btn small-btn" style="text-decoration:none;" href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">開啟原影片 ↗</a>
            ${
              canEmbed
                ? `<button class="ghost-btn small-btn" type="button" data-embed-platform="${escapeHtml(v.platform)}" data-embed-code="${escapeHtml(v.shortcode)}" data-target-id="${escapeHtml(v.id)}">站內預覽</button>`
                : ''
            }
            <button class="ghost-btn small-btn" type="button" data-edit-video="${escapeHtml(v.id)}">編輯標籤／筆記</button>
          </div>
          <div class="embed-slot" id="embed-${escapeHtml(v.id)}"></div>
        </article>
      `;
    })
    .join('');

  listEl.querySelectorAll('[data-edit-video]').forEach((btn) => {
    btn.addEventListener('click', () => openVideoModal(btn.dataset.editVideo));
  });

  listEl.querySelectorAll('[data-embed-code]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = document.getElementById(`embed-${btn.dataset.targetId}`);
      if (slot.innerHTML) {
        slot.innerHTML = '';
        btn.textContent = '站內預覽';
      } else {
        const sc = btn.dataset.embedCode;
        const platform = btn.dataset.embedPlatform;
        if (platform === 'YouTube') {
          slot.innerHTML = `
            <div class="embed-wrap yt">
              <iframe src="https://www.youtube.com/embed/${encodeURIComponent(sc)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
            </div>
          `;
        } else {
          slot.innerHTML = `
            <div class="embed-wrap">
              <iframe src="https://www.instagram.com/reel/${encodeURIComponent(sc)}/embed/" allowtransparency="true" allowfullscreen loading="lazy"></iframe>
            </div>
            <p class="muted small" style="margin-top:6px;">若 IG 限制內嵌顯示，請直接點「開啟原影片 ↗」於 Instagram App 觀看。</p>
          `;
        }
        btn.textContent = '收合預覽';
      }
    });
  });
}

function openVideoModal(videoId = null) {
  const modal = document.getElementById('videoModal');
  const drillSelect = document.getElementById('editVideoDrill');
  drillSelect.innerHTML =
    `<option value="">（不指定動作）</option>` +
    DRILLS.map((d) => `<option value="${d.id}">${escapeHtml(d.name)}</option>`).join('');

  const deleteBtn = document.getElementById('btnDeleteVideo');
  if (videoId) {
    const v = state.videos.find((x) => x.id === videoId);
    if (!v) return;
    document.getElementById('videoModalTitle').textContent = '編輯影片資訊';
    document.getElementById('editVideoId').value = v.id;
    document.getElementById('editVideoUrl').value = v.url;
    document.getElementById('editVideoTitle').value = v.title;
    document.getElementById('editVideoCategory').value = v.category;
    document.getElementById('editVideoDrill').value = v.linkedDrillId || '';
    document.getElementById('editVideoNotes').value = v.notes || '';
    deleteBtn.classList.remove('hidden');
  } else {
    document.getElementById('videoModalTitle').textContent = '新增訓練影片';
    document.getElementById('editVideoId').value = '';
    document.getElementById('editVideoUrl').value = '';
    document.getElementById('editVideoTitle').value = '';
    document.getElementById('editVideoCategory').value = '步伐';
    document.getElementById('editVideoDrill').value = '';
    document.getElementById('editVideoNotes').value = '';
    deleteBtn.classList.add('hidden');
  }

  modal.showModal();
}

// ==================== 訓練紀錄 ====================
function computeStreak(logs) {
  if (!logs.length) return 0;
  const uniqueDays = [...new Set(logs.map((l) => l.dateKey))].sort().reverse();
  const today = new Date();
  const toKey = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  let streak = 0;
  const cursor = new Date(today);
  // 若今天還沒練，但昨天有練，也算連續中
  if (!uniqueDays.includes(toKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (uniqueDays.includes(toKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function renderHistory() {
  const totalSessions = state.logs.length;
  const totalMinutes = state.logs.reduce((s, l) => s + (l.minutes || 0), 0);
  const totalSets = state.logs.reduce((s, l) => s + (l.completedSets || 0), 0);
  const streak = computeStreak(state.logs);

  document.getElementById('statTotalSessions').textContent = totalSessions;
  document.getElementById('statTotalMinutes').textContent = totalMinutes;
  document.getElementById('statStreak').textContent = streak;
  document.getElementById('statTotalSets').textContent = totalSets;

  const listEl = document.getElementById('historyList');
  if (!state.logs.length) {
    listEl.innerHTML = `<p class="muted small">目前尚無訓練紀錄。完成課表後，在「計時統計」分頁最下方點擊「儲存到訓練紀錄」即可記錄！</p>`;
    return;
  }

  listEl.innerHTML = state.logs
    .map(
      (log) => `
      <div class="history-item">
        <div>
          <h4>${escapeHtml(log.dateText)}｜${log.level} 級（${log.venue === 'arcade' ? '門口騎樓' : '健身房空地'}）</h4>
          <p>⏱️ ${log.minutes} 分鐘 ・ 完成 ${log.completedSets} 組（${log.drillsCount} 個動作）</p>
          ${log.note ? `<p style="color:#cbd5e1;">📝 ${escapeHtml(log.note)}</p>` : ''}
        </div>
        <button class="ghost-btn small-btn" type="button" data-del-log="${escapeHtml(log.id)}">刪除</button>
      </div>
    `
    )
    .join('');

  listEl.querySelectorAll('[data-del-log]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.logs = state.logs.filter((l) => l.id !== btn.dataset.delLog);
      saveLogs();
      renderHistory();
      showToast('已刪除該筆訓練紀錄');
    });
  });
}

function saveCurrentWorkoutLog() {
  const now = new Date();
  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const dateText = `${dateKey} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const completedSets = state.plan.reduce((sum, d) => sum + (state.completedSets[d.id] || 0), 0);
  const planTotalSets = state.plan.reduce((sum, d) => sum + d.sets, 0);
  const estTotalMin = state.plan.reduce((sum, d) => sum + d.estMin, 0);
  const actualSets = completedSets > 0 ? completedSets : planTotalSets;
  const note = document.getElementById('inputSessionNote').value.trim();

  state.logs.unshift({
    id: `log-${Date.now()}`,
    dateKey,
    dateText,
    level: state.settings.level,
    venue: state.settings.venue,
    focus: state.settings.focus,
    minutes: estTotalMin,
    completedSets: actualSets,
    drillsCount: state.plan.length,
    note
  });

  saveLogs();
  document.getElementById('inputSessionNote').value = '';
  state.completedSets = {};
  renderPlan();
  renderActiveDrill();
  renderHistory();
  switchTab('history');
  showToast('✅ 已儲存今日訓練紀錄！');
}

// ==================== 分頁與 Modal ====================
function switchTab(tabName) {
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-${tabName}`);
  });
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  if (tabName === 'timer') {
    renderActiveDrill();
  }
}

function renderLevelGuideModal() {
  const container = document.getElementById('levelGuideContent');
  container.innerHTML = LEVELS.map(
    (l) => `
      <div class="level-guide-item">
        <h4>${l.name}（${l.tier}）</h4>
        <p style="margin:0 0 4px;">${l.summary}</p>
        <p class="muted" style="margin:0 0 6px;">非球場重點：${l.focus}</p>
        <ul style="margin:0;padding-left:18px;color:#cbd5e1;">
          ${l.keyGoals.map((g) => `<li>${g}</li>`).join('')}
        </ul>
      </div>
    `
  ).join('');
}

// ==================== 初始化與事件綁定 ====================
function init() {
  loadStorage();

  // 填充 3–10 級選單
  const levelSelect = document.getElementById('selectLevel');
  levelSelect.innerHTML = LEVELS.map(
    (l) => `<option value="${l.level}">${l.name}</option>`
  ).join('');
  levelSelect.value = String(state.settings.level);
  document.getElementById('selectDuration').value = String(state.settings.duration);
  document.getElementById('selectVenue').value = state.settings.venue;
  document.getElementById('selectFocus').value = state.settings.focus;
  document.getElementById('chkSound').checked = state.settings.sound;
  document.getElementById('chkVibrate').checked = state.settings.vibrate;
  document.getElementById('chkVoice').checked = state.settings.voice;

  generatePlan();
  renderPlan();
  selectActiveDrill(0, true);
  renderVideos();
  renderHistory();
  renderLevelGuideModal();

  // 設定變動
  const onConfigChange = () => {
    state.settings.level = Number(document.getElementById('selectLevel').value);
    state.settings.duration = Number(document.getElementById('selectDuration').value);
    state.settings.venue = document.getElementById('selectVenue').value;
    state.settings.focus = document.getElementById('selectFocus').value;
    saveSettings();
    generatePlan();
    renderPlan();
    selectActiveDrill(0, true);
  };

  ['selectLevel', 'selectDuration', 'selectVenue', 'selectFocus'].forEach((id) => {
    document.getElementById(id).addEventListener('change', onConfigChange);
  });

  document.getElementById('chkSound').addEventListener('change', (e) => {
    state.settings.sound = e.target.checked;
    saveSettings();
  });
  document.getElementById('chkVibrate').addEventListener('change', (e) => {
    state.settings.vibrate = e.target.checked;
    saveSettings();
    if (e.target.checked) triggerVibrate(40);
  });
  document.getElementById('chkVoice').addEventListener('change', (e) => {
    state.settings.voice = e.target.checked;
    saveSettings();
    if (e.target.checked) speakZone('語音呼點已開啟');
  });

  // 離線狀態橫幅偵測
  const updateOfflineBanner = () => {
    document.getElementById('offlineBanner').classList.toggle('hidden', navigator.onLine);
  };
  updateOfflineBanner();
  window.addEventListener('online', updateOfflineBanner);
  window.addEventListener('offline', updateOfflineBanner);

  // 底部導覽
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // 一鍵開始課表
  document.getElementById('btnStartSession').addEventListener('click', () => {
    selectActiveDrill(0, true);
    switchTab('timer');
    showToast('已載入今日第 1 項課表，開始熱身！');
  });

  // 上一項 / 下一項
  document.getElementById('btnPrevDrill').addEventListener('click', () => selectActiveDrill(state.activeIndex - 1, true));
  document.getElementById('btnNextDrill').addEventListener('click', () => selectActiveDrill(state.activeIndex + 1, true));

  // 組數統計器
  document.getElementById('btnSetPlus').addEventListener('click', () => incrementSet(false));
  document.getElementById('btnSetMinus').addEventListener('click', () => decrementSet());
  document.getElementById('btnCompleteSetAndRest').addEventListener('click', () => incrementSet(true));

  // 計時器控制
  document.getElementById('btnModeWork').addEventListener('click', () => resetTimerToPhase('work'));
  document.getElementById('btnModeRest').addEventListener('click', () => resetTimerToPhase('rest'));
  document.getElementById('btnTimerToggle').addEventListener('click', () => {
    if (state.timer.running) stopTimer();
    else startTimer();
  });
  document.getElementById('btnTimerReset').addEventListener('click', () => resetTimerToPhase(state.timer.phase));
  document.getElementById('btnTimerAdd15').addEventListener('click', () => {
    state.timer.remainingSec += 15;
    renderTimerUI();
  });
  document.getElementById('btnSkipPhase').addEventListener('click', () => {
    resetTimerToPhase(state.timer.phase === 'work' ? 'rest' : 'work');
  });

  // 隨機 6 點方向燈
  document.getElementById('btnCoachToggle').addEventListener('click', toggleCoach);
  document.getElementById('selectCoachPace').addEventListener('change', () => {
    if (state.coach.running) {
      toggleCoach();
      toggleCoach();
    }
  });

  // 儲存訓練紀錄
  document.getElementById('btnSaveWorkoutLog').addEventListener('click', saveCurrentWorkoutLog);

  // 影片篩選與管理
  document.getElementById('videoFilterRow').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-chip');
    if (!btn) return;
    state.videoFilter = btn.dataset.cat;
    document.querySelectorAll('.filter-chip').forEach((c) => c.classList.toggle('active', c === btn));
    renderVideos();
  });

  document.getElementById('btnAddVideo').addEventListener('click', () => openVideoModal(null));
  document.getElementById('btnCloseVideoModal').addEventListener('click', () => document.getElementById('videoModal').close());

  document.getElementById('videoForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('editVideoId').value;
    const url = document.getElementById('editVideoUrl').value.trim();
    const title = document.getElementById('editVideoTitle').value.trim();
    const category = document.getElementById('editVideoCategory').value;
    const linkedDrillId = document.getElementById('editVideoDrill').value;
    const notes = document.getElementById('editVideoNotes').value.trim();
    const meta = parseVideoMeta(url);

    if (id) {
      const idx = state.videos.findIndex((v) => v.id === id);
      if (idx !== -1) {
        state.videos[idx] = { ...state.videos[idx], url, title, category, linkedDrillId, notes, ...meta };
      }
    } else {
      state.videos.unshift({
        id: `vid-${Date.now()}`,
        url,
        title,
        category,
        linkedDrillId,
        notes,
        ...meta
      });
    }

    saveVideos();
    renderVideos();
    renderPlan();
    renderActiveDrill();
    document.getElementById('videoModal').close();
    showToast('已儲存影片設定');
  });

  document.getElementById('btnDeleteVideo').addEventListener('click', () => {
    const id = document.getElementById('editVideoId').value;
    state.videos = state.videos.filter((v) => v.id !== id);
    saveVideos();
    renderVideos();
    renderPlan();
    renderActiveDrill();
    document.getElementById('videoModal').close();
    showToast('已刪除影片');
  });

  // 分級表 Modal
  document.getElementById('btnOpenLevelGuide').addEventListener('click', () => {
    document.getElementById('levelGuideModal').showModal();
  });
  document.getElementById('btnCloseLevelModal').addEventListener('click', () => {
    document.getElementById('levelGuideModal').close();
  });

  // 匯出／匯入備份
  document.getElementById('btnExportData').addEventListener('click', () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings: state.settings,
      videos: state.videos,
      logs: state.logs
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `badminton-trainer-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('已匯出訓練紀錄與影片庫備份');
  });

  document.getElementById('inputImportData').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (Array.isArray(data.videos)) state.videos = data.videos;
        if (Array.isArray(data.logs)) state.logs = data.logs;
        if (data.settings) state.settings = { ...state.settings, ...data.settings };
        saveSettings();
        saveVideos();
        saveLogs();
        generatePlan();
        renderPlan();
        renderVideos();
        renderHistory();
        showToast('✅ 已成功匯入備份資料');
      } catch {
        showToast('❌ 匯入失敗：檔案格式不正確');
      }
    };
    reader.readAsText(file);
  });

  // PWA Service Worker 註冊與新版更新提示條
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js')
        .then((reg) => {
          const showUpdateBanner = (worker) => {
            const banner = document.getElementById('updateBanner');
            const applyBtn = document.getElementById('btnApplyUpdate');
            banner.classList.remove('hidden');
            applyBtn.onclick = () => {
              worker.postMessage({ type: 'SKIP_WAITING' });
              banner.classList.add('hidden');
            };
          };

          if (reg.waiting) {
            showUpdateBanner(reg.waiting);
          }
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                showUpdateBanner(newWorker);
              }
            });
          });
        })
        .catch(() => {});

      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredPrompt = e;
    const installBtn = document.getElementById('btnInstallPwa');
    installBtn.classList.remove('hidden');
    installBtn.addEventListener(
      'click',
      async () => {
        if (!state.deferredPrompt) return;
        state.deferredPrompt.prompt();
        await state.deferredPrompt.userChoice;
        state.deferredPrompt = null;
        installBtn.classList.add('hidden');
      },
      { once: true }
    );
  });
}

init();
