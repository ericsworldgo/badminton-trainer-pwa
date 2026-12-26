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
import { buildPlan, scaleDrillForLevel, getAlternativeDrills } from './js/planner.js';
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

const COACH_MODE_ZONES = {
  all6: ['FL', 'FR', 'ML', 'MR', 'BL', 'BR'],
  corners4: ['FL', 'FR', 'BL', 'BR'],
  front2: ['FL', 'FR'],
  back2: ['BL', 'BR']
};

const FOCUS_LABELS = {
  balanced: '綜合',
  footwork: '步伐',
  swing: '揮拍'
};

// ==================== 通用工具 ====================
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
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

function getVideoPlatformClass(platform = '') {
  if (platform.startsWith('YouTube')) return 'plat-yt';
  if (platform === 'Instagram') return 'plat-ig';
  if (platform === 'Facebook') return 'plat-fb';
  return '';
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

// ==================== 課表計算、處方微調與進度 ====================
function applyDrillAdjustment(drill) {
  const adj = state.drillAdjustments[drill.id];
  const baseScaledSets = drill.sets;
  const baseScaledValue = drill.value;
  if (!adj) {
    return { ...drill, baseScaledSets, baseScaledValue };
  }

  const sets = Math.max(1, Math.min(12, baseScaledSets + (Number(adj.setsDelta) || 0)));
  const minVal = drill.mode === 'timer' ? 10 : 4;
  const maxVal = drill.mode === 'timer' ? 600 : 120;
  const value = Math.max(minVal, Math.min(maxVal, baseScaledValue + (Number(adj.valDelta) || 0)));

  const perSetSec = drill.mode === 'timer' ? value : value * 3.2;
  const totalSec = sets * perSetSec + Math.max(0, sets - 1) * drill.rest + 25;
  const estMin = Math.max(2, Math.round(totalSec / 60));

  return {
    ...drill,
    baseScaledSets,
    baseScaledValue,
    sets,
    value,
    estMin,
    prescriptionText:
      drill.mode === 'timer'
        ? `${sets} 組 × ${value} 秒${drill.rest > 0 ? `｜組休 ${drill.rest} 秒` : ''}`
        : `${sets} 組 × ${value} 次${drill.rest > 0 ? `｜組休 ${drill.rest} 秒` : ''}`
  };
}

function refreshPlan() {
  const basePlan = buildPlan(state.settings, {
    seed: state.planSeed,
    overrides: state.planOverrides
  });

  const existingIds = new Set(basePlan.map((d) => d.id));
  const extraScaled = [];
  for (const extraId of state.extraDrillIds || []) {
    if (existingIds.has(extraId)) continue;
    const raw = DRILLS.find((d) => d.id === extraId);
    if (!raw) continue;
    const scaled = scaleDrillForLevel(raw, state.settings.level, state.settings.duration);
    extraScaled.push({ ...scaled, isExtra: true });
    existingIds.add(extraId);
  }

  state.plan = [...basePlan, ...extraScaled].map(applyDrillAdjustment);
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

function syncSummaryChips() {
  const levelChip = document.getElementById('summaryLevelChip');
  const durChip = document.getElementById('summaryDurationChip');
  const venueChip = document.getElementById('summaryVenueChip');
  const focusChip = document.getElementById('summaryFocusChip');

  if (levelChip) levelChip.textContent = `${state.settings.level} 級`;
  if (durChip) durChip.textContent = `${state.settings.duration} 分鐘`;
  if (venueChip) {
    venueChip.textContent =
      state.settings.venue === 'arcade' ? '🏠 門口騎樓（狹長平地）' : '🏟️ 健身房空地';
  }
  if (focusChip) focusChip.textContent = FOCUS_LABELS[state.settings.focus] || '綜合';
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
  syncSummaryChips();
}

// ==================== 渲染：課表頁（Tab 1） ====================
function renderPlan() {
  const levelInfo = getLevelInfo(state.settings.level);
  const venue = state.settings.venue;
  const metrics = getPlanProgressMetrics();

  syncSummaryChips();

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
      const venueTip =
        venue === 'arcade'
          ? `🏠 騎樓場地建議：${drill.arcadeTip}`
          : `🏟️ 空地建議：${drill.gymTip}`;
      const linkedVideos = state.videos.filter((v) => v.linkedDrillId === drill.id);

      return `
        <article class="drill-card ${isDone ? 'completed' : ''} ${isCurrent ? 'active-current' : ''}">
          <div class="drill-head">
            <div>
              <span class="badge ${drill.category}">${drill.categoryLabel}</span>
              ${drill.usesDirectionCoach ? '<span class="badge" style="margin-left:4px;">⚡ 支援 6 點燈</span>' : ''}
              ${drill.isExtra ? '<span class="badge swing" style="margin-left:4px;">📚 自選加入</span>' : ''}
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
            <div class="drill-footer-actions">
              <button class="ghost-btn small-btn btn-swap-drill" type="button" data-swap-slot="${idx}">🔄 換動作</button>
              <button class="${isDone ? 'ghost-btn' : 'primary-btn'} small-btn" type="button" data-start-drill="${idx}">
                ${isDone ? '再次練習' : doneSets > 0 ? '繼續這項' : '開始這項'}
              </button>
            </div>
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

  listEl.querySelectorAll('[data-swap-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slotIdx = Number(btn.dataset.swapSlot);
      openSwapDrillModal(slotIdx);
    });
  });
}

// ==================== 單項換動作 Modal ====================
function openSwapDrillModal(slotIndex) {
  const currentDrill = state.plan[slotIndex];
  if (!currentDrill) return;

  const modal = document.getElementById('swapDrillModal');
  const titleEl = document.getElementById('swapModalTitle');
  const listEl = document.getElementById('swapDrillList');

  titleEl.textContent = `🔄 替換第 ${slotIndex + 1} 項：${currentDrill.name}`;

  const excludeIds = state.plan.map((d) => d.id);
  const alternatives = getAlternativeDrills(
    currentDrill.id,
    state.settings.level,
    excludeIds,
    state.settings.duration
  );

  if (!alternatives.length) {
    listEl.innerHTML = '<p class="muted small">目前沒有其他可替換的候選動作。</p>';
  } else {
    listEl.innerHTML = alternatives
      .map(
        (alt) => `
          <div class="swap-drill-item">
            <div class="swap-drill-head">
              <div>
                <span class="badge ${alt.category}">${alt.categoryLabel}</span>
                ${alt.isSameCategory ? '<span class="badge swing" style="margin-left:4px;">同分類推薦</span>' : ''}
                <span class="badge" style="margin-left:4px;">${alt.minLevel}–${alt.maxLevel} 級</span>
                <h4 class="swap-drill-title">${escapeHtml(alt.name)}</h4>
                <p class="swap-drill-meta">${escapeHtml(alt.prescriptionText)} ・ 約 ${alt.estMin} 分</p>
              </div>
            </div>
            <p class="swap-drill-meta">💡 ${escapeHtml(alt.keyPoint)}</p>
            <div class="swap-drill-actions">
              <button class="primary-btn small-btn" type="button" data-pick-swap="${escapeHtml(alt.id)}">替換成此動作</button>
            </div>
          </div>
        `
      )
      .join('');

    listEl.querySelectorAll('[data-pick-swap]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const newDrillId = btn.dataset.pickSwap;
        if (currentDrill.isExtra) {
          const extraIdx = state.extraDrillIds.indexOf(currentDrill.id);
          if (extraIdx !== -1) state.extraDrillIds[extraIdx] = newDrillId;
        } else {
          state.planOverrides[slotIndex] = newDrillId;
        }
        saveSession();
        refreshPlan();
        renderPlan();
        if (state.activeIndex === slotIndex) {
          selectActiveDrill(slotIndex, true);
        } else {
          renderActiveDrill();
        }
        const picked = DRILLS.find((d) => d.id === newDrillId);
        modal.close();
        showToast(`🔄 已將第 ${slotIndex + 1} 項換為「${picked ? picked.name : newDrillId}」`);
      });
    });
  }

  modal.showModal();
}

// ==================== 自由動作庫 Modal & 跨頁跳練 ====================
function jumpToDrillInTrainer(drillId, prefix = '') {
  const raw = DRILLS.find((d) => d.id === drillId);
  if (!raw) {
    showToast('找不到指定的訓練動作');
    return;
  }

  let idx = state.plan.findIndex((d) => d.id === drillId);
  let addedExtra = false;
  if (idx === -1) {
    if (!state.extraDrillIds.includes(drillId)) {
      state.extraDrillIds.push(drillId);
      saveSession();
    }
    refreshPlan();
    idx = state.plan.findIndex((d) => d.id === drillId);
    addedExtra = true;
  }

  if (idx === -1) return;
  selectActiveDrill(idx, true);
  switchTab('timer');
  showToast(
    addedExtra
      ? `${prefix}已暫時加入今日課表並載入「${raw.name}」`
      : `${prefix}已切換至「${raw.name}」`
  );
}

function renderDrillLibrary() {
  const listEl = document.getElementById('drillLibraryList');
  if (!listEl) return;

  const q = (state.drillLibSearch || '').trim().toLowerCase();
  const cat = state.drillLibFilter || '全部';

  const filtered = DRILLS.filter((d) => {
    if (cat !== '全部' && d.category !== cat) return false;
    if (q) {
      const hay = `${d.name} ${d.categoryLabel} ${d.keyPoint} ${d.steps.join(' ')} ${d.id}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (!filtered.length) {
    listEl.innerHTML = '<p class="muted small">找不到符合條件的動作，試著清空搜尋字詞或切換分類。</p>';
    return;
  }

  const inPlanIds = new Set(state.plan.map((d) => d.id));

  listEl.innerHTML = filtered
    .map((d) => {
      const scaled = applyDrillAdjustment(
        scaleDrillForLevel(d, state.settings.level, state.settings.duration)
      );
      const isInPlan = inPlanIds.has(d.id);
      return `
        <div class="lib-drill-item">
          <div class="lib-drill-head">
            <div>
              <span class="badge ${d.category}">${d.categoryLabel}</span>
              <span class="badge" style="margin-left:4px;">${d.minLevel}–${d.maxLevel} 級</span>
              ${d.usesDirectionCoach ? '<span class="badge" style="margin-left:4px;">⚡ 6點燈</span>' : ''}
              ${isInPlan ? '<span class="badge swing" style="margin-left:4px;">✓ 今日課表</span>' : ''}
              <h4 class="lib-drill-title">${escapeHtml(d.name)}</h4>
              <p class="lib-drill-meta">${escapeHtml(scaled.prescriptionText)} ・ 約 ${scaled.estMin} 分</p>
            </div>
          </div>
          <p class="lib-drill-meta">💡 ${escapeHtml(d.keyPoint)}</p>
          <div class="lib-drill-actions">
            ${
              !isInPlan
                ? `<button class="ghost-btn small-btn" type="button" data-lib-add="${escapeHtml(d.id)}">＋ 加入課表</button>`
                : ''
            }
            <button class="primary-btn small-btn" type="button" data-lib-go="${escapeHtml(d.id)}">
              ${isInPlan ? '直接去練 →' : '立即單練 →'}
            </button>
          </div>
        </div>
      `;
    })
    .join('');

  listEl.querySelectorAll('[data-lib-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.libAdd;
      const raw = DRILLS.find((d) => d.id === id);
      if (!raw) return;
      if (!state.extraDrillIds.includes(id)) {
        state.extraDrillIds.push(id);
        saveSession();
        refreshPlan();
        renderPlan();
        renderActiveDrill();
      }
      renderDrillLibrary();
      showToast(`📚 已將「${raw.name}」加入今日課表`);
    });
  });

  listEl.querySelectorAll('[data-lib-go]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.libGo;
      document.getElementById('drillLibraryModal').close();
      jumpToDrillInTrainer(id, '📚 ');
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
  if (state.coach.running) stopCoach(false);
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

function adjustActiveDrillPrescription(field, delta) {
  const drill = getActiveDrill();
  if (!drill) return;

  const curAdj = state.drillAdjustments[drill.id] || { setsDelta: 0, valDelta: 0 };

  if (field === 'sets') {
    const nextSets = Math.max(1, Math.min(12, drill.sets + delta));
    const newSetsDelta = nextSets - (drill.baseScaledSets ?? drill.sets);
    if (nextSets === drill.sets) return;
    state.drillAdjustments[drill.id] = { ...curAdj, setsDelta: newSetsDelta };
  } else if (field === 'value') {
    const minVal = drill.mode === 'timer' ? 10 : 4;
    const maxVal = drill.mode === 'timer' ? 600 : 120;
    const nextVal = Math.max(minVal, Math.min(maxVal, drill.value + delta));
    const newValDelta = nextVal - (drill.baseScaledValue ?? drill.value);
    if (nextVal === drill.value) return;
    state.drillAdjustments[drill.id] = { ...curAdj, valDelta: newValDelta };

    // 若是計時型且目前在動作階段，即時同步計時器秒數
    if (drill.mode === 'timer' && state.timer.phase === 'work') {
      const diff = nextVal - drill.value;
      if (state.timer.running && state.timer.endAt) {
        state.timer.totalSec = Math.max(10, nextVal);
        const nextRem = Math.max(1, state.timer.remainingSec + diff);
        state.timer.remainingSec = nextRem;
        state.timer.endAt = Date.now() + nextRem * 1000;
      } else {
        state.timer.totalSec = nextVal;
        state.timer.remainingSec = nextVal;
      }
    }
  }

  triggerVibrate(20);
  saveSession();
  refreshPlan();
  renderActiveDrill();
  renderPlan();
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

  // 同步處方微調列數值
  const adjSetsEl = document.getElementById('adjustSetsVal');
  const adjWorkEl = document.getElementById('adjustWorkVal');
  const adjUnitEl = document.getElementById('adjustWorkUnit');
  if (adjSetsEl) adjSetsEl.textContent = String(drill.sets);
  if (adjWorkEl) adjWorkEl.textContent = String(drill.value);
  if (adjUnitEl) adjUnitEl.textContent = drill.mode === 'timer' ? '秒' : '次';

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
      ? `🏠 騎樓場地建議：${drill.arcadeTip}`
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

  // 同步方向燈迷你倒數條
  const miniWrap = document.getElementById('coachMiniTimer');
  if (miniWrap) {
    const showMini = state.coachLinkTimer && (state.coach.running || state.timer.running);
    miniWrap.classList.toggle('hidden', !showMini);
    miniWrap.classList.toggle('rest-mode', !isWork);
    const miniText = document.getElementById('coachMiniTimerText');
    const miniFill = document.getElementById('coachMiniTimerFill');
    const label = isWork ? formatted : `休 ${formatted}`;
    if (miniText && miniText.textContent !== label) miniText.textContent = label;
    if (miniFill) miniFill.style.width = `${(ratio * 100).toFixed(1)}%`;
  }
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

  const wasCoachRunning = state.coach.running;
  if (wasCoachRunning) {
    stopCoach(false);
  }

  if (state.timer.phase === 'work') {
    if (drill.mode === 'timer' || wasCoachRunning) {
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
    if (state.coach.running) stopCoach(false);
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

// ==================== 隨機 6 點方向反應燈（含 4 區模式與計時聯動） ====================
function syncCoachModeUI() {
  const allowed = COACH_MODE_ZONES[state.coachMode] || COACH_MODE_ZONES.all6;
  document.querySelectorAll('#segCoachMode .seg-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.val === state.coachMode);
  });
  document.querySelectorAll('#courtGrid .court-zone').forEach((el) => {
    const enabled = allowed.includes(el.dataset.zone);
    el.classList.toggle('dimmed', !enabled);
    if (!enabled) el.classList.remove('lit');
  });
}

function triggerNextCoachZone() {
  const allowedIds = COACH_MODE_ZONES[state.coachMode] || COACH_MODE_ZONES.all6;
  const activePool = COURT_ZONES.filter((z) => allowedIds.includes(z.id));
  const candidates =
    activePool.length > 1 ? activePool.filter((z) => z.id !== state.coach.lastZone) : activePool;
  const picked = candidates[Math.floor(Math.random() * candidates.length)];
  if (!picked) return;
  state.coach.lastZone = picked.id;

  document.querySelectorAll('#courtGrid .court-zone').forEach((el) => {
    el.classList.toggle('lit', el.dataset.zone === picked.id);
  });
  document.getElementById('coachCurrentCall').textContent = `⚡ ${picked.label}｜${picked.hint}`;
  beep(1046, 85, 0.15, 'triangle');
  triggerVibrate(40);
  speakZone(picked.label);
}

function stopCoach(syncPauseTimer = true) {
  if (state.coach.intervalId) {
    clearInterval(state.coach.intervalId);
    state.coach.intervalId = null;
  }
  state.coach.running = false;
  const btn = document.getElementById('btnCoachToggle');
  if (btn) btn.textContent = '啟動燈號';
  cancelSpeech();
  document.querySelectorAll('#courtGrid .court-zone').forEach((el) => el.classList.remove('lit'));
  const callEl = document.getElementById('coachCurrentCall');
  if (callEl) callEl.textContent = '待機中：按「啟動燈號」開始隨機呼點';

  if (syncPauseTimer && state.coachLinkTimer && state.timer.running) {
    stopTimer();
  } else {
    updateWakeLock();
    renderTimerUI();
  }
}

function toggleCoach() {
  if (state.coach.running) {
    stopCoach(true);
    return;
  }

  ensureAudio();
  const paceMs = Number(document.getElementById('selectCoachPace').value) || 2500;
  state.coach.running = true;
  document.getElementById('btnCoachToggle').textContent = '停止燈號';

  if (state.coachLinkTimer) {
    if (state.timer.phase !== 'work' || state.timer.remainingSec <= 0) {
      resetTimerToPhase('work');
    }
    if (!state.timer.running) {
      startTimer();
    }
  }

  updateWakeLock();
  renderTimerUI();
  triggerNextCoachZone();
  state.coach.intervalId = setInterval(triggerNextCoachZone, paceMs);
}

// ==================== 影片庫管理（Tab 3） ====================
function renderVideos() {
  const listEl = document.getElementById('videoList');
  const q = (state.videoSearch || '').trim().toLowerCase();

  const totalBadge = document.getElementById('videoTotalBadge');
  if (totalBadge) totalBadge.textContent = `共 ${state.videos.length} 支`;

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
      const platClass = getVideoPlatformClass(v.platform);

      return `
        <article class="video-card ${platClass}" data-vid-card="${escapeHtml(v.id)}">
          <div class="video-card-head">
            <div>
              <div class="video-meta">
                <span class="badge">${escapeHtml(v.platform)}</span>
                <span class="badge swing">${escapeHtml(v.category)}</span>
                ${linkedDrill ? `<span class="badge footwork">關聯：${escapeHtml(linkedDrill.name.slice(0, 12))}${linkedDrill.name.length > 12 ? '...' : ''}</span>` : ''}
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
            ${
              linkedDrill
                ? `<button class="btn-jump-drill" type="button" data-jump-drill="${escapeHtml(linkedDrill.id)}">直接去練這項 →</button>`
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

  listEl.querySelectorAll('[data-jump-drill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      jumpToDrillInTrainer(btn.dataset.jumpDrill, '🎬 ');
    });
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

function renderHeatmap28() {
  const gridEl = document.getElementById('heatmapGrid');
  const summaryEl = document.getElementById('heatmapSummary');
  if (!gridEl) return;

  const setsByDay = new Map();
  for (const log of state.logs) {
    if (!log || !log.dateKey) continue;
    setsByDay.set(log.dateKey, (setsByDay.get(log.dateKey) || 0) + (Number(log.completedSets) || 0));
  }

  const now = new Date();
  let activeDays = 0;
  const cellsHtml = [];

  for (let i = 27; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = getTodayKey(d);
    const sets = setsByDay.get(key) || 0;
    if (sets > 0) activeDays += 1;

    let lv = 0;
    if (sets >= 17) lv = 3;
    else if (sets >= 9) lv = 2;
    else if (sets >= 1) lv = 1;

    const isToday = i === 0;
    const dayLabel = isToday ? '今' : String(d.getDate());
    cellsHtml.push(`
      <div class="heatmap-cell hm-lv${lv}${isToday ? ' is-today' : ''}" data-level="${lv}" role="gridcell" title="${key}：${sets} 組" aria-label="${key} 完成 ${sets} 組">
        <span>${dayLabel}</span>
      </div>
    `);
  }

  gridEl.innerHTML = cellsHtml.join('');
  if (summaryEl) summaryEl.textContent = `${activeDays} / 28 天`;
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
  renderHeatmap28();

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
  } else if (tabName === 'history') {
    renderHistory();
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
  document.getElementById('chkCoachLinkTimer').checked = state.coachLinkTimer;
  syncCoachModeUI();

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
    syncSummaryChips();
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

  // 課表頁：開始／繼續訓練、換菜單、動作庫 & 重設進度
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

  document.getElementById('btnShufflePlan').addEventListener('click', () => {
    state.planSeed = (state.planSeed || 0) + 1;
    state.planOverrides = {};
    state.extraDrillIds = [];
    triggerVibrate(30);
    saveSession();
    refreshPlan();
    selectActiveDrill(0, true);
    showToast(`🎲 已換新課表組合（變化 #${state.planSeed}）`);
  });

  document.getElementById('btnOpenDrillLibrary').addEventListener('click', () => {
    renderDrillLibrary();
    document.getElementById('drillLibraryModal').showModal();
  });
  document.getElementById('btnCloseDrillLib').addEventListener('click', () => {
    document.getElementById('drillLibraryModal').close();
  });
  document.getElementById('btnCloseSwapModal').addEventListener('click', () => {
    document.getElementById('swapDrillModal').close();
  });

  document.getElementById('inputDrillSearch').addEventListener('input', (e) => {
    state.drillLibSearch = e.target.value;
    renderDrillLibrary();
  });

  document.getElementById('drillLibFilterRow').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-chip');
    if (!btn) return;
    state.drillLibFilter = btn.dataset.cat;
    document.querySelectorAll('#drillLibFilterRow .filter-chip').forEach((c) => {
      c.classList.toggle('active', c === btn);
    });
    renderDrillLibrary();
  });

  document.getElementById('btnResetSession').addEventListener('click', (e) => {
    handleTwoStepConfirm(e.currentTarget, '確認重設？', () => {
      if (state.coach.running) stopCoach(false);
      stopTimer();
      resetSessionProgress();
      selectActiveDrill(0, true);
      renderPlan();
      showToast('已重設今日訓練組數進度');
    });
  });

  // 專注訓練頁：處方微調開關與增減按鈕
  const toggleAdjustBtn = document.getElementById('btnToggleAdjust');
  const adjustBar = document.getElementById('adjustBar');
  toggleAdjustBtn.addEventListener('click', () => {
    const isHidden = adjustBar.classList.toggle('hidden');
    const isOpen = !isHidden;
    toggleAdjustBtn.classList.toggle('active', isOpen);
    toggleAdjustBtn.setAttribute('aria-expanded', String(isOpen));
  });

  document.getElementById('btnAdjustSetsMinus').addEventListener('click', () => {
    adjustActiveDrillPrescription('sets', -1);
  });
  document.getElementById('btnAdjustSetsPlus').addEventListener('click', () => {
    adjustActiveDrillPrescription('sets', 1);
  });
  document.getElementById('btnAdjustValMinus').addEventListener('click', () => {
    const drill = getActiveDrill();
    if (!drill) return;
    adjustActiveDrillPrescription('value', drill.mode === 'timer' ? -5 : -2);
  });
  document.getElementById('btnAdjustValPlus').addEventListener('click', () => {
    const drill = getActiveDrill();
    if (!drill) return;
    adjustActiveDrillPrescription('value', drill.mode === 'timer' ? 5 : 2);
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

  // 隨機 6 點方向燈：4 區模式、聯動開關、節奏與啟動
  document.getElementById('segCoachMode').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    const mode = btn.dataset.val;
    if (!COACH_MODE_ZONES[mode] || state.coachMode === mode) return;
    state.coachMode = mode;
    triggerVibrate(20);
    syncCoachModeUI();
  });

  document.getElementById('chkCoachLinkTimer').addEventListener('change', (e) => {
    state.coachLinkTimer = e.target.checked;
    renderTimerUI();
  });

  document.getElementById('btnCoachToggle').addEventListener('click', toggleCoach);
  document.getElementById('selectCoachPace').addEventListener('change', () => {
    if (state.coach.running) {
      clearInterval(state.coach.intervalId);
      const paceMs = Number(document.getElementById('selectCoachPace').value) || 2500;
      state.coach.intervalId = setInterval(triggerNextCoachZone, paceMs);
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
    document.querySelectorAll('#videoFilterRow .filter-chip').forEach((c) => {
      c.classList.toggle('active', c === btn);
    });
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
        selectActiveDrill(0, true);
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
