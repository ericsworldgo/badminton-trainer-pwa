import { LEVELS, getLevelInfo } from './data/levels.js';
import { DRILLS } from './data/drills.js';
import {
  state,
  loadStorage,
  saveSettings,
  saveSession,
  resetSessionProgress,
  saveVideos,
  saveLogs,
  getTodayKey,
  computeStreak
} from './js/store.js';
import { buildPlan } from './js/planner.js';
import {
  ensureAudio,
  beep,
  triggerVibrate,
  playPhaseCompleteSound,
  speakZone,
  cancelSpeech,
  updateWakeLock
} from './js/feedback.js';

const RING_CIRCUMFERENCE = 2 * Math.PI * 96; // r=96 -> 603.1858

const COURT_ZONES = [
  { id: 'FL', label: '左前網', hint: '右腳跨步・反手挑／放' },
  { id: 'FR', label: '右前網', hint: '右腳跨步・正手撲／挑' },
  { id: 'ML', label: '左中場', hint: '並步側移・反手平抽防' },
  { id: 'MR', label: '右中場', hint: '並步側移・正手平抽防' },
  { id: 'BL', label: '左後場', hint: '馬來步頭頂／反拍過渡' },
  { id: 'BR', label: '右後場', hint: '側身並步・正手殺／高' }
];

// ==================== 通用工具 ====================
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2500);
}

function formatSec(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function parseVideoMeta(url) {
  const igMatch = url.match(/instagram\.com\/(?:reel|p)\/([A-Za-z0-9_-]+)/i);
  if (igMatch) return { platform: 'Instagram', shortcode: igMatch[1] };
  const fbMatch = url.match(/facebook\.com\/reel\/([0-9]+)/i);
  if (fbMatch) return { platform: 'Facebook', shortcode: fbMatch[1] };
  const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([A-Za-z0-9_-]+)/i);
  if (ytMatch) return { platform: 'YouTube', shortcode: ytMatch[1] };
  return { platform: '連結', shortcode: '' };
}

// 兩段式防誤觸確認器（3.2 秒內點第二次才執行）
function handleTwoStepConfirm(btn, confirmText, actionFn) {
  if (btn.dataset.armed === '1') {
    clearTimeout(Number(btn.dataset.armTimer));
    btn.dataset.armed = '0';
    btn.classList.remove('confirm-warn');
    if (btn.dataset.origText) btn.textContent = btn.dataset.origText;
    actionFn();
    return;
  }
  btn.dataset.origText = btn.textContent;
  btn.dataset.armed = '1';
  btn.textContent = confirmText;
  btn.classList.add('confirm-warn');
  triggerVibrate(35);
  const tid = setTimeout(() => {
    btn.dataset.armed = '0';
    btn.classList.remove('confirm-warn');
    if (btn.dataset.origText) btn.textContent = btn.dataset.origText;
  }, 3200);
  btn.dataset.armTimer = String(tid);
}

function resetArmedButton(btn) {
  if (!btn || btn.dataset.armed !== '1') return;
  clearTimeout(Number(btn.dataset.armTimer));
  btn.dataset.armed = '0';
  btn.classList.remove('confirm-warn');
  if (btn.dataset.origText) btn.textContent = btn.dataset.origText;
}

// ==================== 課表進度計算 ====================
function refreshPlan() {
  state.plan = buildPlan(state.settings);
  if (state.activeIndex >= state.plan.length) {
    state.activeIndex = 0;
  }
}

function getPlanProgressMetrics() {
  const totalDrills = state.plan.length;
  const totalSets = state.plan.reduce((sum, d) => sum + d.sets, 0);
  const estMin = state.plan.reduce((sum, d) => sum + d.estMin, 0);
  let cappedDoneSets = 0;
  let rawDoneSets = 0;
  let doneDrills = 0;

  state.plan.forEach((d) => {
    const s = state.completedSets[d.id] || 0;
    rawDoneSets += s;
    cappedDoneSets += Math.min(s, d.sets);
    if (s >= d.sets) doneDrills += 1;
  });

  const percent = totalSets > 0 ? Math.min(100, Math.round((cappedDoneSets / totalSets) * 100)) : 0;
  const firstIncompleteIdx = state.plan.findIndex((d) => (state.completedSets[d.id] || 0) < d.sets);

  return {
    totalDrills,
    totalSets,
    estMin,
    cappedDoneSets,
    rawDoneSets,
    doneDrills,
    percent,
    firstIncompleteIdx
  };
}

function syncSegmentedControls() {
  const syncGroup = (groupId, currentVal) => {
    document.querySelectorAll(`#${groupId} .seg-btn`).forEach((btn) => {
      btn.classList.toggle('active', String(btn.dataset.val) === String(currentVal));
    });
  };
  syncGroup('segDuration', state.settings.duration);
  syncGroup('segVenue', state.settings.venue);
  syncGroup('segFocus', state.settings.focus);
  document.getElementById('selectLevel').value = String(state.settings.level);
}

// ==================== 渲染：課表頁（Tab 1） ====================
function renderPlan() {
  const levelInfo = getLevelInfo(state.settings.level);
  const venue = state.settings.venue;
  const metrics = getPlanProgressMetrics();

  document.getElementById('levelBanner').innerHTML = `
    <div><strong>${levelInfo.name}（${levelInfo.tier}）</strong>：${levelInfo.summary}</div>
    <div style="margin-top:4px;color:#dbeafe;">🎯 訓練重點：${levelInfo.focus}</div>
  `;

  document.getElementById('planDoneSets').textContent = metrics.cappedDoneSets;
  document.getElementById('planTotalSets').textContent = metrics.totalSets;
  document.getElementById('planDoneDrills').textContent = metrics.doneDrills;
  document.getElementById('planDrillCount').textContent = metrics.totalDrills;
  document.getElementById('planEstMin').textContent = metrics.estMin;
  document.getElementById('planPercentBadge').textContent = `${metrics.percent}%`;
  document.getElementById('planProgressBar').style.width = `${metrics.percent}%`;

  const startBtn = document.getElementById('btnStartSession');
  if (metrics.percent >= 100 && metrics.totalDrills > 0) {
    startBtn.textContent = '🏆 全部完成！前往儲存紀錄';
    startBtn.classList.add('cyan-cta');
  } else if (metrics.cappedDoneSets > 0 && metrics.firstIncompleteIdx !== -1) {
    startBtn.textContent = `▶ 繼續訓練（第 ${metrics.firstIncompleteIdx + 1} 項）`;
    startBtn.classList.remove('cyan-cta');
  } else {
    startBtn.textContent = '▶ 開始今日課表';
    startBtn.classList.remove('cyan-cta');
  }

  const listEl = document.getElementById('planList');
  listEl.innerHTML = state.plan
    .map((drill, idx) => {
      const doneSets = state.completedSets[drill.id] || 0;
      const isDone = doneSets >= drill.sets;
      const isCurrent = idx === state.activeIndex && !isDone;
      const venueTip = venue === 'arcade' ? `🏠 騎樓調整：${drill.arcadeTip}` : `🏟️ 空地建議：${drill.gymTip}`;
      const linkedVideos = state.videos.filter((v) => v.linkedDrillId === drill.id);

      return `
        <article class="drill-card ${isDone ? 'completed' : ''} ${isCurrent ? 'active-current' : ''}">
          <div class="drill-head">
            <div>
              <span class="badge ${drill.category}">${drill.categoryLabel}</span>
              ${drill.usesDirectionCoach ? '<span class="badge" style="margin-left:4px;">⚡ 支援 6 點燈</span>' : ''}
              <h3 class="drill-title">${idx + 1}. ${escapeHtml(drill.name)}</h3>
            </div>
            <span class="set-progress-pill">${isDone ? '✓ ' : ''}${doneSets} / ${drill.sets} 組</span>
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
            <p class="keypoint-line">💡 關鍵提醒：${escapeHtml(drill.keyPoint)}</p>
            <div class="tip-box">${escapeHtml(venueTip)}</div>
          </details>

          ${
            linkedVideos.length
              ? `<div class="linked-videos">
                  ${linkedVideos
                    .slice(0, 3)
                    .map(
                      (v) =>
                        `<a class="video-tag-link" href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">🎬 ${escapeHtml(v.title)}</a>`
                    )
                    .join('')}
                </div>`
              : ''
          }

          <div class="drill-footer">
            <span class="muted small">${isDone ? '✅ 本項已達標' : doneSets > 0 ? `進行中（已完成 ${doneSets} 組）` : '點擊進入專注訓練'}</span>
            <button class="${isDone ? 'ghost-btn' : 'primary-btn'} small-btn" type="button" data-start-drill="${idx}">
              ${isDone ? '再次練習' : doneSets > 0 ? '繼續這項' : '開始這項'}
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

// ==================== 專注訓練頁（Tab 2）與時間戳精準計時器 ====================
function getActiveDrill() {
  return state.plan[state.activeIndex] || null;
}

function getDefaultPhaseSeconds(drill, phase) {
  if (!drill) return 45;
  if (phase === 'work') {
    return drill.mode === 'timer' ? drill.value : 45;
  }
  return drill.rest > 0 ? drill.rest : 30;
}

function selectActiveDrill(index, resetTimer = true) {
  if (!state.plan.length) return;
  state.activeIndex = Math.max(0, Math.min(index, state.plan.length - 1));
  saveSession();
  stopTimer();

  const drill = getActiveDrill();
  if (resetTimer && drill) {
    state.timer.phase = 'work';
    const sec = getDefaultPhaseSeconds(drill, 'work');
    state.timer.totalSec = sec;
    state.timer.remainingSec = sec;
    state.timer.lastBeepSec = null;
  }
  renderActiveDrill();
  renderPlan();
}

function switchTrainTool(mode) {
  state.trainToolMode = mode === 'coach' ? 'coach' : 'timer';
  document.getElementById('btnToolTimer').classList.toggle('active', state.trainToolMode === 'timer');
  document.getElementById('btnToolCoach').classList.toggle('active', state.trainToolMode === 'coach');
  document.getElementById('panelToolTimer').classList.toggle('active', state.trainToolMode === 'timer');
  document.getElementById('panelToolCoach').classList.toggle('active', state.trainToolMode === 'coach');
}

function renderActiveDrill() {
  const drill = getActiveDrill();
  if (!drill) return;

  const doneSets = state.completedSets[drill.id] || 0;
  const metrics = getPlanProgressMetrics();

  const catEl = document.getElementById('activeDrillCategory');
  catEl.textContent = drill.categoryLabel;
  catEl.className = `badge ${drill.category}`;

  document.getElementById('activeDrillProgress').textContent = `第 ${state.activeIndex + 1} / ${state.plan.length} 項`;
  document.getElementById('trainMiniProgressBar').style.width = `${metrics.percent}%`;
  document.getElementById('activeDrillName').textContent = drill.name;
  document.getElementById('activeDrillPrescription').textContent = drill.prescriptionText;

  document.getElementById('coachRecommendBadge').classList.toggle('hidden', !drill.usesDirectionCoach);

  document.getElementById('currentSetNum').textContent = doneSets;
  document.getElementById('targetSetNum').textContent = drill.sets;
  document.getElementById('finishDoneSummary').textContent = metrics.rawDoneSets;

  document.getElementById('setDots').innerHTML = Array.from({ length: drill.sets })
    .map((_, i) => `<span class="set-dot ${i < doneSets ? 'done' : ''}"></span>`)
    .join('');

  // 智慧主行動按鈕狀態切換
  const smartBtn = document.getElementById('btnCompleteSetAndRest');
  if (doneSets < drill.sets) {
    smartBtn.classList.remove('cyan-cta');
    const nextSetNo = doneSets + 1;
    smartBtn.textContent =
      drill.rest > 0 && nextSetNo < drill.sets
        ? `✓ 完成第 ${nextSetNo} 組 → 休息 ${drill.rest} 秒`
        : `✓ 完成第 ${nextSetNo} 組（最後一組）`;
  } else if (metrics.firstIncompleteIdx !== -1 && metrics.firstIncompleteIdx !== state.activeIndex) {
    smartBtn.classList.add('cyan-cta');
    smartBtn.textContent = `🎉 本項達標！前往第 ${metrics.firstIncompleteIdx + 1} 項 →`;
  } else {
    smartBtn.classList.add('cyan-cta');
    smartBtn.textContent = '🏆 今日課表全數達標！展開打卡儲存 ↓';
  }

  // 折疊抽屜內容
  document.getElementById('activeDrillSteps').innerHTML = drill.steps
    .map((s) => `<li>${escapeHtml(s)}</li>`)
    .join('');
  document.getElementById('activeDrillKeyPoint').textContent = `💡 關鍵提醒：${drill.keyPoint}`;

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
            `<a class="video-tag-link" href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer">🎬 ${escapeHtml(v.title)}</a>`
        )
        .join('')
    : '<span class="muted small">可在「影片庫」將教學影片關聯到此動作。</span>';

  document.getElementById('btnPrevDrill').disabled = state.activeIndex === 0;
  document.getElementById('btnNextDrill').disabled = state.activeIndex === state.plan.length - 1;

  renderTimerUI();
}

function renderTimerUI() {
  const isWork = state.timer.phase === 'work';
  const modeWork = document.getElementById('btnModeWork');
  const modeRest = document.getElementById('btnModeRest');

  modeWork.classList.toggle('active', isWork);
  modeRest.classList.toggle('rest-active', !isWork);

  const wrap = document.getElementById('ringTimerWrap');
  wrap.classList.toggle('rest-mode', !isWork);
  const isUrgent = state.timer.running && state.timer.remainingSec > 0 && state.timer.remainingSec <= 3;
  wrap.classList.toggle('urgent', isUrgent);

  // 更新 SVG 圓環進度
  const total = Math.max(1, state.timer.totalSec || 1);
  const ratio = Math.max(0, Math.min(1, state.timer.remainingSec / total));
  const offset = RING_CIRCUMFERENCE * (1 - ratio);
  const ringEl = document.getElementById('timerRingProgress');
  ringEl.style.strokeDashoffset = offset.toFixed(2);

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

  const hintEl = document.getElementById('timerTapHint');
  const nextHint = state.timer.running ? '點擊圓環可暫停' : '點擊圓環開始計時';
  if (hintEl.textContent !== nextHint) hintEl.textContent = nextHint;

  const toggleBtn = document.getElementById('btnTimerToggle');
  const nextBtnText = state.timer.running ? '暫停' : '開始計時';
  if (toggleBtn.textContent !== nextBtnText) toggleBtn.textContent = nextBtnText;
}

// 時間戳驅動 tick（不受背景節流影響）
function tickTimer() {
  if (!state.timer.running || !state.timer.endAt) return;
  const msLeft = state.timer.endAt - Date.now();
  const nextSec = Math.max(0, Math.ceil(msLeft / 1000));

  if (nextSec !== state.timer.remainingSec) {
    state.timer.remainingSec = nextSec;
    if (nextSec > 0 && nextSec <= 3 && state.timer.lastBeepSec !== nextSec) {
      state.timer.lastBeepSec = nextSec;
      beep(660, 90, 0.16);
      triggerVibrate(35);
    }
    renderTimerUI();
  }

  if (msLeft <= 0) {
    state.timer.remainingSec = 0;
    stopTimer();
    playPhaseCompleteSound();
    handleTimerFinished();
  }
}

function startTimer() {
  if (state.timer.running) return;
  if (state.timer.remainingSec <= 0) {
    resetTimerToPhase(state.timer.phase);
  }
  ensureAudio();
  state.timer.running = true;
  state.timer.endAt = Date.now() + state.timer.remainingSec * 1000;
  state.timer.lastBeepSec = null;
  beep(740, 100, 0.16);
  triggerVibrate(45);
  updateWakeLock();
  renderTimerUI();

  state.timer.intervalId = setInterval(tickTimer, 250);
}

function stopTimer() {
  if (state.timer.running && state.timer.endAt) {
    state.timer.remainingSec = Math.max(0, Math.ceil((state.timer.endAt - Date.now()) / 1000));
  }
  state.timer.running = false;
  state.timer.endAt = null;
  if (state.timer.intervalId) {
    clearInterval(state.timer.intervalId);
    state.timer.intervalId = null;
  }
  updateWakeLock();
  renderTimerUI();
}

function resetTimerToPhase(phase) {
  state.timer.running = false;
  state.timer.endAt = null;
  if (state.timer.intervalId) {
    clearInterval(state.timer.intervalId);
    state.timer.intervalId = null;
  }
  const drill = getActiveDrill();
  state.timer.phase = phase;
  const sec = getDefaultPhaseSeconds(drill, phase);
  state.timer.totalSec = sec;
  state.timer.remainingSec = sec;
  state.timer.lastBeepSec = null;
  updateWakeLock();
  renderTimerUI();
}

function add15Seconds() {
  state.timer.remainingSec += 15;
  state.timer.totalSec = Math.max(state.timer.totalSec, state.timer.remainingSec);
  if (state.timer.running && state.timer.endAt) {
    state.timer.endAt += 15000;
  }
  triggerVibrate(25);
  renderTimerUI();
}

function handleTimerFinished() {
  const drill = getActiveDrill();
  if (!drill) return;

  if (state.timer.phase === 'work') {
    if (drill.mode === 'timer') {
      incrementSet(true);
    } else {
      showToast('⏱️ 動作計時結束！');
      resetTimerToPhase('work');
    }
  } else {
    showToast('🔥 休息結束，準備開始下一組！');
    speakZone('休息結束，準備下一組');
    resetTimerToPhase('work');
  }
}

function incrementSet(autoRest = false) {
  const drill = getActiveDrill();
  if (!drill) return;
  const next = (state.completedSets[drill.id] || 0) + 1;
  state.completedSets[drill.id] = next;
  saveSession();
  beep(988, 120, 0.18);
  triggerVibrate(50);
  renderActiveDrill();
  const numEl = document.getElementById('currentSetNum');
  if (numEl) {
    numEl.classList.remove('pop-bump');
    void numEl.offsetWidth;
    numEl.classList.add('pop-bump');
  }
  renderPlan();

  if (next >= drill.sets) {
    playPhaseCompleteSound();
    stopTimer();
    const heroCard = document.querySelector('.hero-workbench-card');
    if (heroCard) {
      heroCard.classList.remove('celebrate-glow');
      void heroCard.offsetWidth;
      heroCard.classList.add('celebrate-glow');
    }
    showToast(`🎉 已完成「${drill.name}」全部 ${drill.sets} 組！`);
  } else if (autoRest && drill.rest > 0) {
    switchTrainTool('timer');
    resetTimerToPhase('rest');
    startTimer();
    showToast(`✓ 完成第 ${next} 組，開始休息 ${drill.rest} 秒`);
  }
}

function decrementSet() {
  const drill = getActiveDrill();
  if (!drill) return;
  const cur = state.completedSets[drill.id] || 0;
  state.completedSets[drill.id] = Math.max(0, cur - 1);
  saveSession();
  triggerVibrate(25);
  renderActiveDrill();
  renderPlan();
}

function handleSmartPrimaryAction() {
  const drill = getActiveDrill();
  if (!drill) return;
  const doneSets = state.completedSets[drill.id] || 0;

  if (doneSets < drill.sets) {
    incrementSet(true);
    return;
  }

  const metrics = getPlanProgressMetrics();
  if (metrics.firstIncompleteIdx !== -1 && metrics.firstIncompleteIdx !== state.activeIndex) {
    selectActiveDrill(metrics.firstIncompleteIdx, true);
    showToast(`已切換至第 ${metrics.firstIncompleteIdx + 1} 項！`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    const finishDrawer = document.getElementById('drawerFinish');
    finishDrawer.open = true;
    finishDrawer.scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.getElementById('inputSessionNote').focus();
  }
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
    cancelSpeech();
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

// ==================== 影片庫管理（Tab 3） ====================
function renderVideos() {
  const listEl = document.getElementById('videoList');
  const q = (state.videoSearch || '').trim().toLowerCase();

  const filtered = state.videos.filter((v) => {
    // 分類 / 快捷篩選
    if (state.videoFilter === '__reels__') {
      if (v.platform !== 'Instagram' && v.platform !== 'Facebook') return false;
    } else if (state.videoFilter === '__embed__') {
      const canEmbed = (v.platform === 'Instagram' || v.platform.startsWith('YouTube')) && Boolean(v.shortcode);
      if (!canEmbed) return false;
    } else if (state.videoFilter !== '全部' && v.category !== state.videoFilter) {
      return false;
    }

    // 關鍵字搜尋
    if (q) {
      const hay = `${v.title} ${v.notes || ''} ${v.category} ${v.platform}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const countEl = document.getElementById('videoResultCount');
  if (countEl) countEl.textContent = `${filtered.length} 支`;

  if (!filtered.length) {
    listEl.innerHTML = `<div class="card"><p class="muted">找不到符合條件的影片，試著清空搜尋關鍵字或切換分類。</p></div>`;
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
        if (platform.startsWith('YouTube')) {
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
  resetArmedButton(deleteBtn);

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

// ==================== 訓練紀錄（Tab 4） ====================
function renderWeeklyChart() {
  const wrap = document.getElementById('weeklyChartWrap');
  const labelEl = document.getElementById('weeklyTotalSetsLabel');
  if (!wrap) return;

  const days = [];
  const now = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = getTodayKey(d);
    const sets = state.logs
      .filter((l) => l.dateKey === key)
      .reduce((s, l) => s + (l.completedSets || 0), 0);
    days.push({
      key,
      label: i === 0 ? '今天' : `${d.getMonth() + 1}/${d.getDate()}`,
      sets,
      isToday: i === 0
    });
  }

  const weekTotal = days.reduce((s, d) => s + d.sets, 0);
  if (labelEl) labelEl.textContent = `本週 ${weekTotal} 組`;

  const maxSets = Math.max(10, ...days.map((d) => d.sets));
  const chartW = 350;
  const chartH = 148;
  const barW = 28;
  const gap = (chartW - barW * 7) / 8;
  const baseLineY = 114;
  const maxBarH = 82;

  const barsSvg = days
    .map((d, idx) => {
      const x = gap + idx * (barW + gap);
      const h = d.sets > 0 ? Math.max(8, Math.round((d.sets / maxSets) * maxBarH)) : 4;
      const y = baseLineY - h;
      const fill = d.isToday ? '#a3e635' : d.sets > 0 ? '#38bdf8' : 'rgba(148,163,184,0.22)';
      const valText = d.sets > 0 ? String(d.sets) : '';
      return `
        <g>
          <rect x="${x.toFixed(1)}" y="${y}" width="${barW}" height="${h}" rx="7" fill="${fill}" />
          ${
            valText
              ? `<text x="${(x + barW / 2).toFixed(1)}" y="${y - 6}" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">${valText}</text>`
              : ''
          }
          <text x="${(x + barW / 2).toFixed(1)}" y="135" text-anchor="middle" fill="${d.isToday ? '#a3e635' : '#94a3b8'}" font-size="10.5" font-weight="${d.isToday ? '700' : '500'}">${d.label}</text>
        </g>
      `;
    })
    .join('');

  wrap.innerHTML = `
    <svg class="weekly-chart-svg" viewBox="0 0 ${chartW} ${chartH}" role="img" aria-label="近 7 天完成組數長條圖">
      <line x1="8" y1="${baseLineY}" x2="${chartW - 8}" y2="${baseLineY}" stroke="rgba(148,163,184,0.2)" stroke-width="1" />
      ${barsSvg}
    </svg>
  `;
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

  renderWeeklyChart();

  const listEl = document.getElementById('historyList');
  if (!state.logs.length) {
    listEl.innerHTML = `<p class="muted small">目前尚無訓練紀錄。完成訓練後，在「專注訓練」分頁展開「結束訓練並儲存紀錄」即可打卡！</p>`;
    return;
  }

  listEl.innerHTML = state.logs
    .map(
      (log) => `
      <div class="history-item">
        <div>
          <h4>${escapeHtml(log.dateText)}｜${log.level} 級（${log.venue === 'arcade' ? '門口騎樓' : '健身房空地'}）</h4>
          <p>⏱️ ${log.minutes} 分鐘 ・ 完成 ${log.completedSets} 組（${log.drillsCount} 個項目）</p>
          ${log.note ? `<p style="color:#dbeafe;">📝 ${escapeHtml(log.note)}</p>` : ''}
        </div>
        <button class="ghost-btn small-btn" type="button" data-del-log="${escapeHtml(log.id)}">刪除</button>
      </div>
    `
    )
    .join('');

  listEl.querySelectorAll('[data-del-log]').forEach((btn) => {
    btn.addEventListener('click', () => {
      handleTwoStepConfirm(btn, '確認刪除？', () => {
        state.logs = state.logs.filter((l) => l.id !== btn.dataset.delLog);
        saveLogs();
        renderHistory();
        showToast('已刪除該筆訓練紀錄');
      });
    });
  });
}

function commitWorkoutLog(setsToRecord) {
  const now = new Date();
  const dateKey = getTodayKey(now);
  const dateText = `${dateKey} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const estTotalMin = state.plan.reduce((sum, d) => sum + d.estMin, 0);
  const note = document.getElementById('inputSessionNote').value.trim();

  state.logs.unshift({
    id: `log-${Date.now()}`,
    dateKey,
    dateText,
    level: state.settings.level,
    venue: state.settings.venue,
    focus: state.settings.focus,
    minutes: estTotalMin,
    completedSets: setsToRecord,
    drillsCount: state.plan.length,
    note
  });

  saveLogs();
  document.getElementById('inputSessionNote').value = '';
  document.getElementById('drawerFinish').open = false;
  resetSessionProgress();
  renderPlan();
  selectActiveDrill(0, true);
  renderHistory();
  switchTab('history');
  showToast('✅ 已儲存今日訓練紀錄！');
}

function handleSaveWorkoutLogClick(btn) {
  const metrics = getPlanProgressMetrics();
  if (metrics.rawDoneSets === 0) {
    handleTwoStepConfirm(btn, `目前 0 組，再點一次以整套（${metrics.totalSets} 組）打卡`, () => {
      commitWorkoutLog(metrics.totalSets);
    });
    return;
  }
  resetArmedButton(btn);
  commitWorkoutLog(metrics.rawDoneSets);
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
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function renderLevelGuideModal() {
  const container = document.getElementById('levelGuideContent');
  container.innerHTML = LEVELS.map(
    (l) => `
      <div class="level-guide-item">
        <h4>${l.name}（${l.tier}）</h4>
        <p style="margin:0 0 4px;">${l.summary}</p>
        <p class="muted" style="margin:0 0 6px;">非球場重點：${l.focus}</p>
        <ul style="margin:0;padding-left:18px;color:#dbeafe;">
          ${l.keyGoals.map((g) => `<li>${g}</li>`).join('')}
        </ul>
      </div>
    `
  ).join('');
}

// ==================== 初始化與事件綁定 ====================
function init() {
  loadStorage();

  // 等級選單
  const levelSelect = document.getElementById('selectLevel');
  levelSelect.innerHTML = LEVELS.map((l) => `<option value="${l.level}">${l.name}</option>`).join('');

  syncSegmentedControls();
  document.getElementById('chkSound').checked = state.settings.sound;
  document.getElementById('chkVibrate').checked = state.settings.vibrate;
  document.getElementById('chkVoice').checked = state.settings.voice;

  refreshPlan();
  renderPlan();
  selectActiveDrill(state.activeIndex, true);
  renderVideos();
  renderHistory();
  renderLevelGuideModal();

  // 背景切回前景時：立刻校正時間戳倒數 & 恢復螢幕恆亮
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (state.timer.running) tickTimer();
      if (state.timer.running || state.coach.running) updateWakeLock();
    }
  });

  // 等級下拉與膠囊快選事件
  const applyNewConfig = () => {
    saveSettings();
    refreshPlan();
    renderPlan();
    selectActiveDrill(0, true);
  };

  levelSelect.addEventListener('change', () => {
    state.settings.level = Number(levelSelect.value);
    applyNewConfig();
  });

  const bindSegmentGroup = (groupId, settingKey, isNumeric = false) => {
    document.getElementById(groupId).addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      const val = isNumeric ? Number(btn.dataset.val) : btn.dataset.val;
      if (state.settings[settingKey] === val) return;
      state.settings[settingKey] = val;
      triggerVibrate(20);
      syncSegmentedControls();
      applyNewConfig();
    });
  };

  bindSegmentGroup('segDuration', 'duration', true);
  bindSegmentGroup('segVenue', 'venue', false);
  bindSegmentGroup('segFocus', 'focus', false);

  // 感官設定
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

  // 離線橫幅
  const updateOfflineBanner = () => {
    document.getElementById('offlineBanner').classList.toggle('hidden', navigator.onLine);
  };
  updateOfflineBanner();
  window.addEventListener('online', updateOfflineBanner);
  window.addEventListener('offline', updateOfflineBanner);

  // 底部導覽列
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // 課表頁：開始／繼續訓練 & 重設進度
  document.getElementById('btnStartSession').addEventListener('click', () => {
    const metrics = getPlanProgressMetrics();
    if (metrics.percent >= 100 && metrics.totalDrills > 0) {
      switchTab('timer');
      const finishDrawer = document.getElementById('drawerFinish');
      finishDrawer.open = true;
      finishDrawer.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const targetIdx = metrics.firstIncompleteIdx !== -1 ? metrics.firstIncompleteIdx : 0;
    selectActiveDrill(targetIdx, true);
    switchTab('timer');
    showToast(`已載入第 ${targetIdx + 1} 項課表！`);
  });

  document.getElementById('btnResetSession').addEventListener('click', (e) => {
    handleTwoStepConfirm(e.currentTarget, '確認重設？', () => {
      stopTimer();
      resetSessionProgress();
      selectActiveDrill(0, true);
      renderPlan();
      showToast('已重設今日訓練組數進度');
    });
  });

  // 專注訓練頁：工具視圖切換（環形計時 ↔ 6 點方向燈）
  document.getElementById('btnToolTimer').addEventListener('click', () => switchTrainTool('timer'));
  document.getElementById('btnToolCoach').addEventListener('click', () => switchTrainTool('coach'));

  // 上一項 / 下一項
  document.getElementById('btnPrevDrill').addEventListener('click', () => selectActiveDrill(state.activeIndex - 1, true));
  document.getElementById('btnNextDrill').addEventListener('click', () => selectActiveDrill(state.activeIndex + 1, true));

  // 組數控制與智慧主按鈕
  document.getElementById('btnSetPlus').addEventListener('click', () => incrementSet(false));
  document.getElementById('btnSetMinus').addEventListener('click', () => decrementSet());
  document.getElementById('btnCompleteSetAndRest').addEventListener('click', handleSmartPrimaryAction);

  // 環形計時器控制（點擊圓環或按鈕皆可開始／暫停）
  const toggleTimerRun = () => {
    if (state.timer.running) stopTimer();
    else startTimer();
  };
  document.getElementById('btnTimerToggle').addEventListener('click', toggleTimerRun);
  const ringWrap = document.getElementById('ringTimerWrap');
  ringWrap.addEventListener('click', toggleTimerRun);
  ringWrap.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleTimerRun();
    }
  });

  document.getElementById('btnModeWork').addEventListener('click', () => resetTimerToPhase('work'));
  document.getElementById('btnModeRest').addEventListener('click', () => resetTimerToPhase('rest'));
  document.getElementById('btnTimerReset').addEventListener('click', () => resetTimerToPhase(state.timer.phase));
  document.getElementById('btnTimerAdd15').addEventListener('click', add15Seconds);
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

  // 儲存訓練紀錄（含 0 組防誤觸確認）
  document.getElementById('btnSaveWorkoutLog').addEventListener('click', (e) => {
    handleSaveWorkoutLogClick(e.currentTarget);
  });

  // 影片搜尋、篩選與管理
  document.getElementById('inputVideoSearch').addEventListener('input', (e) => {
    state.videoSearch = e.target.value;
    renderVideos();
  });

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

  document.getElementById('btnDeleteVideo').addEventListener('click', (e) => {
    handleTwoStepConfirm(e.currentTarget, '確認刪除此影片？', () => {
      const id = document.getElementById('editVideoId').value;
      state.videos = state.videos.filter((v) => v.id !== id);
      saveVideos();
      renderVideos();
      renderPlan();
      renderActiveDrill();
      document.getElementById('videoModal').close();
      showToast('已刪除影片');
    });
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
        syncSegmentedControls();
        refreshPlan();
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

  // iOS Safari 安裝引導卡偵測
  const iosCard = document.getElementById('iosInstallCard');
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const iosDismissed = localStorage.getItem('bmt_ios_tip_dismissed') === '1';
  if (iosCard && isIos && !isStandalone && !iosDismissed) {
    iosCard.classList.remove('hidden');
  }
  document.getElementById('btnDismissIosTip')?.addEventListener('click', () => {
    iosCard.classList.add('hidden');
    localStorage.setItem('bmt_ios_tip_dismissed', '1');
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

          if (reg.waiting) showUpdateBanner(reg.waiting);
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
