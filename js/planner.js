import { getLevelInfo } from '../data/levels.js';
import { DRILLS } from '../data/drills.js';

function roundTo5(n) {
  return Math.max(15, Math.round(n / 5) * 5);
}

export function scaleDrillForLevel(drill, levelInfo, duration) {
  const mult = levelInfo.intensityMultiplier;
  let sets = drill.baseSets;
  let value = drill.baseValue;
  let rest = drill.baseRest;

  if (drill.category === 'warmup') {
    sets = duration <= 15 ? 1 : 2;
    value = 60;
    rest = 15;
  } else if (drill.category === 'cooldown') {
    sets = 1;
    value = duration >= 45 ? 240 : 180;
    rest = 0;
  } else {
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

export function buildPlan(settings) {
  const { level, duration, focus } = settings;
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

  const footworkPool = pickByCategory('footwork').filter((d) => d.id !== 'split-step-rhythm');
  const swingPool = pickByCategory('swing');
  const comboPool = pickByCategory('combo');
  const condPool = pickByCategory('conditioning');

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

  return selected.map((d) => scaleDrillForLevel(d, levelInfo, duration));
}
