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
  activeIndex: 0,
  completedSets: {}, // { [drillId]: number }
  sessionDateKey: getTodayKey(),
  videos: [],
  videoFilter: '全部',
  videoSearch: '',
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

  // 載入當日訓練進度（同一天重整或更新不會遺失組數）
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
    } else {
      state.completedSets = {};
      state.activeIndex = 0;
    }
  } catch {
    state.completedSets = {};
    state.activeIndex = 0;
  }

  try {
    const savedVideos = JSON.parse(localStorage.getItem(STORAGE_KEYS.VIDEOS));
    const savedVer = Number(localStorage.getItem(STORAGE_KEYS.VIDEOS_VER) || 1);
    if (Array.isArray(savedVideos) && savedVideos.length) {
      if (savedVer < DEFAULT_VIDEOS_VERSION) {
        const oldAutoIds = /^vid-(yt|cur)-/;
        const userKept = savedVideos.filter((v) => !oldAutoIds.test(v.id));
        const keptIds = new Set(userKept.map((v) => v.id));
        state.videos = [...userKept, ...DEFAULT_VIDEOS.filter((v) => !keptIds.has(v.id))];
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

export function saveSettings() {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
}

export function saveSession() {
  const payload = {
    dateKey: getTodayKey(),
    activeIndex: state.activeIndex,
    completedSets: state.completedSets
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
