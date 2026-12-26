import { getLevelInfo } from '../data/levels.js';
import { DRILLS } from '../data/drills.js';

function roundTo5(n) {
  return Math.max(15, Math.round(n / 5) * 5);
}

// 輕量確定性亂數產生器（Mulberry32），確保相同 seed 永遠產出相同輪換順序
function createSeededRng(seed) {
  let t = (seed >>> 0) || 1;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// 依 seed 對同分類候選池做確定性輪換（seed === 0 維持原始優先序）
function orderPoolWithSeed(pool, seed, salt = 0) {
  const list = pool.slice();
  const s = Number(seed) || 0;
  if (s === 0 || list.length <= 1) return list;

  // 長度為 2 時直接交替，確保每次換菜單都有明確切換
  if (list.length === 2) {
    return (Math.abs(s) + salt) % 2 === 1 ? [list[1], list[0]] : list;
  }

  // 先做確定性循環位移，再依 seed 做部分洗牌，讓前段精選動作穩定輪換
  const shift = (Math.abs(s) + salt) % list.length;
  const rotated = list.slice(shift).concat(list.slice(0, shift));

  const rng = createSeededRng(Math.abs(s) * 2654435761 + salt * 1013904223);
  for (let i = rotated.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [rotated[i], rotated[j]] = [rotated[j], rotated[i]];
  }

  // 若剛好洗回與原序首項相同且 seed > 0，則把第二項往前移一格確保「換菜單」有感
  if (rotated[0].id === list[0].id) {
    const first = rotated.shift();
    rotated.push(first);
  }
  return rotated;
}

export function scaleDrillForLevel(drill, levelInfo, duration = 30) {
  const info =
    levelInfo && typeof levelInfo === 'object' ? levelInfo : getLevelInfo(levelInfo);
  const dur = Number(duration) || 30;
  const mult = info.intensityMultiplier;
  let sets = drill.baseSets;
  let value = drill.baseValue;
  let rest = drill.baseRest;

  if (drill.category === 'warmup') {
    sets = dur <= 15 ? 1 : 2;
    value = 60;
    rest = 15;
  } else if (drill.category === 'cooldown') {
    sets = 1;
    value = dur >= 45 ? 240 : 180;
    rest = 0;
  } else {
    if (dur >= 60) sets += 1;
    if (dur <= 15 && sets > 2) sets -= 1;
    if (info.level >= 9 && sets < 5) sets += 1;

    if (drill.mode === 'timer') {
      value = roundTo5(drill.baseValue * (0.85 + (mult - 0.75) * 0.45));
    } else {
      value = Math.max(8, Math.round((drill.baseValue * mult) / 2) * 2);
    }
    rest = Math.max(20, roundTo5(drill.baseRest + info.restBonusSec));
  }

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
        ? `${sets} 組 × ${value} 秒${rest > 0 ? `｜組休 ${rest} 秒` : ''}`
        : `${sets} 組 × ${value} 次${rest > 0 ? `｜組休 ${rest} 秒` : ''}`
  };
}

export function buildPlan(settings, options = {}) {
  const { level, duration, focus } = settings;
  const { seed = 0, overrides = {} } = options || {};
  const levelInfo = getLevelInfo(level);

  const eligible = DRILLS.filter((d) => level >= d.minLevel && level <= d.maxLevel);
  const byId = (id) => DRILLS.find((d) => d.id === id);
  const pickByCategory = (cat) =>
    eligible
      .filter((d) => d.category === cat)
      .sort((a, b) => b.minLevel - a.minLevel);

  const selected = [];
  const addUnique = (drill) => {
    if (drill && !selected.some((x) => x.id === drill.id)) {
      selected.push(drill);
    }
  };

  addUnique(byId('warmup-dynamic'));
  addUnique(byId('split-step-rhythm'));

  const footworkPool = orderPoolWithSeed(
    pickByCategory('footwork').filter((d) => d.id !== 'split-step-rhythm'),
    seed,
    1
  );
  const swingPool = orderPoolWithSeed(pickByCategory('swing'), seed, 2);
  const comboPool = orderPoolWithSeed(pickByCategory('combo'), seed, 3);
  const condPool = orderPoolWithSeed(pickByCategory('conditioning'), seed, 4);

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
    footworkPool.slice(0, 3).forEach(addUnique);
    swingPool.slice(0, 3).forEach(addUnique);
    comboPool.slice(0, 2).forEach(addUnique);
    addUnique(condPool[0]);
    addUnique(byId('cooldown-stretch'));
  }

  // 套用單項替換（overrides: { [slotIndex]: drillId }）
  const finalSelected = selected.map((drill, idx) => {
    const overrideId = overrides[idx] ?? overrides[String(idx)];
    if (overrideId) {
      const replacement = byId(overrideId);
      if (replacement) return replacement;
    }
    return drill;
  });

  return finalSelected.map((d) => scaleDrillForLevel(d, levelInfo, duration));
}

export function getAlternativeDrills(currentDrillId, level, excludeIds = [], duration = 30) {
  const lvl = Number(level) || 6;
  const levelInfo = getLevelInfo(lvl);
  const current = DRILLS.find((d) => d.id === currentDrillId) || null;
  const currentCat = current ? current.category : null;

  const excluded = new Set([currentDrillId, ...(Array.isArray(excludeIds) ? excludeIds : [])]);
  const levelDist = (d) => {
    if (lvl >= d.minLevel && lvl <= d.maxLevel) return 0;
    return lvl < d.minLevel ? d.minLevel - lvl : lvl - d.maxLevel;
  };

  const candidates = DRILLS.filter((d) => !excluded.has(d.id));

  const sameCatMatch = [];
  const sameCatOther = [];
  const otherCatMatch = [];
  const otherCatRest = [];

  for (const d of candidates) {
    const isSameCat = currentCat !== null && d.category === currentCat;
    const isMatch = lvl >= d.minLevel && lvl <= d.maxLevel;

    if (isSameCat && isMatch) {
      sameCatMatch.push(d);
    } else if (isSameCat) {
      sameCatOther.push(d);
    } else if (isMatch) {
      otherCatMatch.push(d);
    } else {
      otherCatRest.push(d);
    }
  }

  sameCatMatch.sort((a, b) => b.minLevel - a.minLevel);
  sameCatOther.sort((a, b) => levelDist(a) - levelDist(b) || b.minLevel - a.minLevel);
  // 其他分類：將 warmup / cooldown 排在主訓練之後（除非當前動作本身即為 warmup/cooldown）
  const isEdgeCat = (c) => c === 'warmup' || c === 'cooldown';
  otherCatMatch.sort((a, b) => {
    const edgeDiff = (isEdgeCat(a.category) ? 1 : 0) - (isEdgeCat(b.category) ? 1 : 0);
    if (edgeDiff !== 0) return edgeDiff;
    return b.minLevel - a.minLevel;
  });
  otherCatRest.sort((a, b) => levelDist(a) - levelDist(b) || b.minLevel - a.minLevel);

  const ordered = [...sameCatMatch, ...sameCatOther, ...otherCatMatch, ...otherCatRest];

  return ordered.map((d) => ({
    ...scaleDrillForLevel(d, levelInfo, duration),
    isSameCategory: currentCat !== null && d.category === currentCat,
    isLevelMatch: lvl >= d.minLevel && lvl <= d.maxLevel
  }));
}
