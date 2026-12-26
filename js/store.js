import { DEFAULT_VIDEOS, DEFAULT_VIDEOS_VERSION } from '../data/videos.js';

export const STORAGE_KEYS = {
  SETTINGS: 'bmt_settings_v1',
  SESSION: 'bmt_session_v1',
  VIDEOS: 'bmt_videos_v1',
  VIDEOS_VER: 'bmt_videos_ver',
  LOGS: 'bmt_logs_v1'
};

export function getTodayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const state = {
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
  planSeed: 0,
  planOverrides: {}, // { [slotIndex]: drillId }
  drillAdjustments: {}, // { [drillId]: { setsDelta, valDelta } }
  extraDrillIds: [], // 自由動作庫或影片跳練暫時附加至今日課表的動作 ID
  activeIndex: 0,
  completedSets: {}, // { [drillId]: number }
  sessionDateKey: getTodayKey(),
  videos: [],
  videoFilter: '全部',
  videoSearch: '',
  drillLibFilter: '全部',
  drillLibSearch: '',
  logs: [],
  // 訓練頁單屏子視圖：'timer' | 'coach'
  trainToolMode: 'timer',
  // 時間戳精準計時器狀態
  timer: {
    phase: 'work', // 'work' | 'rest'
    totalSec: 45,
    remainingSec: 45,
    endAt: null, // 執行中目標毫秒時間戳
    lastBeepSec: null,
    running: false,
    intervalId: null
  },
  // 隨機 6 點方向燈
  coachMode: 'all6', // 'all6' | 'corners4' | 'front2' | 'back2'
  coachLinkTimer: true,
  coach: {
    running: false,
    intervalId: null,
    lastZone: null
  },
  deferredPrompt: null
};

export function loadStorage() {
  try {
    const savedSettings = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS));
    if (savedSettings) state.settings = { ...state.settings, ...savedSettings };
  } catch {
    /* ignore */
  }

  // 載入當日訓練進度與微調（同一天重整或更新不會遺失）
  const todayKey = getTodayKey();
  state.sessionDateKey = todayKey;
  try {
    const savedSession = JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION));
    if (savedSession && savedSession.dateKey === todayKey) {
      state.completedSets =
        savedSession.completedSets && typeof savedSession.completedSets === 'object'
          ? savedSession.completedSets
          : {};
      state.activeIndex = Number.isInteger(savedSession.activeIndex) ? savedSession.activeIndex : 0;
      state.planSeed = Number.isInteger(savedSession.planSeed) ? savedSession.planSeed : 0;
      state.planOverrides =
        savedSession.planOverrides && typeof savedSession.planOverrides === 'object'
          ? savedSession.planOverrides
          : {};
      state.drillAdjustments =
        savedSession.drillAdjustments && typeof savedSession.drillAdjustments === 'object'
          ? savedSession.drillAdjustments
          : {};
      state.extraDrillIds = Array.isArray(savedSession.extraDrillIds)
        ? savedSession.extraDrillIds.filter((id) => typeof id === 'string')
        : [];
    } else {
      state.completedSets = {};
      state.activeIndex = 0;
      state.planSeed = 0;
      state.planOverrides = {};
      state.drillAdjustments = {};
      state.extraDrillIds = [];
    }
  } catch {
    state.completedSets = {};
    state.activeIndex = 0;
    state.planSeed = 0;
    state.planOverrides = {};
    state.drillAdjustments = {};
    state.extraDrillIds = [];
  }

  try {
    const savedVideos = JSON.parse(localStorage.getItem(STORAGE_KEYS.VIDEOS));
    const savedVer = Number(localStorage.getItem(STORAGE_KEYS.VIDEOS_VER) || 1);
    if (Array.isArray(savedVideos) && savedVideos.length) {
      if (savedVer < DEFAULT_VIDEOS_VERSION) {
        const defaultMap = new Map(DEFAULT_VIDEOS.map((v) => [v.id, v]));
        const legacyAutoIds = /^vid-(yt|cur)-/;

        const migrated = [];
        const seenIds = new Set();

        for (const v of savedVideos) {
          if (!v || !v.id || seenIds.has(v.id)) continue;
          const def = defaultMap.get(v.id);
          if (!def) {
            // 僅淘汰 v1 時代已退役的自動影片，完整保留使用者自建影片
            if (savedVer < 2 && legacyAutoIds.test(v.id)) continue;
            migrated.push(v);
            seenIds.add(v.id);
          } else {
            // 既有預設影片：保留使用者自訂 title/notes；若未手動修改標題或無自訂筆記，同步最新 linkedDrillId
            const hasCustomTitle = Boolean((v.title || '').trim()) && v.title !== def.title;
            const hasCustomNotes = Boolean((v.notes || '').trim()) && v.notes !== def.notes;
            const shouldSyncLink = !hasCustomTitle || !hasCustomNotes;
            migrated.push({
              ...v,
              linkedDrillId: shouldSyncLink ? def.linkedDrillId : v.linkedDrillId
            });
            seenIds.add(v.id);
          }
        }

        // 合併新版本新增的預設中文影片
        const addedDefaults = DEFAULT_VIDEOS.filter((d) => !seenIds.has(d.id)).map((d) => structuredClone(d));
        state.videos = [...migrated, ...addedDefaults];
        saveVideos();
      } else {
        const existingIds = new Set(savedVideos.map((v) => v.id));
        const newDefaults = DEFAULT_VIDEOS.filter((v) => !existingIds.has(v.id)).map((d) => structuredClone(d));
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

export function saveSettings() {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
}

export function saveSession() {
  const payload = {
    dateKey: getTodayKey(),
    activeIndex: state.activeIndex,
    completedSets: state.completedSets,
    planSeed: state.planSeed,
    planOverrides: state.planOverrides,
    drillAdjustments: state.drillAdjustments,
    extraDrillIds: state.extraDrillIds
  };
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(payload));
}

export function resetSessionProgress() {
  state.completedSets = {};
  state.activeIndex = 0;
  saveSession();
}

export function saveVideos() {
  localStorage.setItem(STORAGE_KEYS.VIDEOS, JSON.stringify(state.videos));
  localStorage.setItem(STORAGE_KEYS.VIDEOS_VER, String(DEFAULT_VIDEOS_VERSION));
}

export function saveLogs() {
  localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(state.logs));
}

export function computeStreak(logs) {
  if (!logs.length) return 0;
  const uniqueDays = [...new Set(logs.map((l) => l.dateKey))].sort().reverse();
  let streak = 0;
  const cursor = new Date();
  if (!uniqueDays.includes(getTodayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (uniqueDays.includes(getTodayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
