import { state } from './store.js';

let audioCtx = null;

export function ensureAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

export function beep(freq = 880, durationMs = 120, volume = 0.18, type = 'sine') {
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

export function triggerVibrate(pattern = 50) {
  if (!state.settings.vibrate) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // 忽略不支援震動之瀏覽器（如 iOS Safari）
  }
}

export function playPhaseCompleteSound() {
  beep(880, 140, 0.22);
  setTimeout(() => beep(1174, 220, 0.22), 160);
  triggerVibrate([120, 80, 180]);
}

export function speakZone(text) {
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

export function cancelSpeech() {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    /* ignore */
  }
}

let wakeLockSentinel = null;
export async function updateWakeLock() {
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
