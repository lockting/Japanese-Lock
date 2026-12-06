/**
 * KAGI (鍵) — Adaptive Difficulty & Spaced Repetition (SRS) Engine
 */

import { BUILTIN_CURRICULUM } from './curriculum.js';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

export function getAllItems(state) {
  return [...(state.customItems || []), ...BUILTIN_CURRICULUM];
}

export function getItemRecord(state, itemId) {
  return (
    state.srs[itemId] || {
      ease: 2.5,
      intervalMins: 0,
      reps: 0,
      lapses: 0,
      dueAt: 0,
      status: 'new',
      lastReviewed: null
    }
  );
}

export function formatNextReview(intervalMins) {
  if (intervalMins < 5) return 'again in ~2 min';
  if (intervalMins < 60) return `next review in ${Math.round(intervalMins)} min`;
  const hours = intervalMins / 60;
  if (hours < 24) return `next review in ${Math.round(hours)} hr`;
  const days = Math.round(hours / 24);
  return days === 1 ? 'next review tomorrow' : `next review in ${days} days`;
}

export function recordAnswer(state, item, isCorrect) {
  const now = Date.now();
  const prev = getItemRecord(state, item.id);
  const next = { ...prev, lastReviewed: now };

  if (!isCorrect) {
    next.reps = 0;
    next.lapses = (prev.lapses || 0) + 1;
    next.ease = Math.max(1.3, (prev.ease || 2.5) - 0.2);
    next.intervalMins = 2; // Re-test very soon!
    next.dueAt = now + 2 * MINUTE;
    next.status = 'learning';
  } else {
    next.reps = (prev.reps || 0) + 1;
    next.ease = Math.min(3.0, (prev.ease || 2.5) + 0.08);
    if (next.reps === 1) {
      next.intervalMins = 12; // 12 minutes
      next.status = 'learning';
    } else if (next.reps === 2) {
      next.intervalMins = 24 * 60; // 1 day
      next.status = 'familiar';
    } else if (next.reps === 3) {
      next.intervalMins = 3 * 24 * 60; // 3 days
      next.status = 'familiar';
    } else {
      next.intervalMins = Math.round((prev.intervalMins || 3 * 24 * 60) * next.ease);
      next.status = next.intervalMins >= 7 * 24 * 60 ? 'mastered' : 'familiar';
    }
    next.dueAt = now + next.intervalMins * MINUTE;
  }

  state.srs[item.id] = next;

  // Update rolling adaptive difficulty (1.0 - 5.0)
  const recent = [...(state.adaptive.recentResults || []), isCorrect].slice(-12);
  state.adaptive.recentResults = recent;

  const currentLevel = state.adaptive.level || 1.5;
  const itemTier = item.tier || 2;
  if (isCorrect) {
    const boost = itemTier >= Math.floor(currentLevel) ? 0.14 : 0.06;
    state.adaptive.level = Math.min(5.0, +(currentLevel + boost).toFixed(2));
  } else {
    const drop = itemTier <= Math.ceil(currentLevel) ? 0.18 : 0.08;
    state.adaptive.level = Math.max(1.0, +(currentLevel - drop).toFixed(2));
  }

  return next;
}

export function getDueItems(state, now = Date.now()) {
  const all = getAllItems(state);
  return all.filter((item) => {
    const rec = state.srs[item.id];
    return rec && rec.dueAt > 0 && rec.dueAt <= now;
  });
}

export function getWeakItems(state) {
  const all = getAllItems(state);
  return all
    .filter((item) => {
      const rec = state.srs[item.id];
      return rec && (rec.lapses > 0 || rec.status === 'learning');
    })
    .sort((a, b) => {
      const ra = state.srs[a.id];
      const rb = state.srs[b.id];
      return (rb.lapses || 0) - (ra.lapses || 0);
    });
}

/**
 * Selects the best next item for adaptive continuous testing.
 */
export function selectNextItem(state, { lastItemId = null, focusWeakOnly = false, focusClassOnly = false } = {}) {
  const all = focusClassOnly
    ? getAllItems(state).filter((i) => i.isClassNote)
    : getAllItems(state);
  if (!all.length) return null;

  const now = Date.now();
  const candidates = all.filter((i) => i.id !== lastItemId);
  const pool = candidates.length ? candidates : all;

  if (focusWeakOnly) {
    const weak = pool.filter((item) => {
      const rec = state.srs[item.id];
      return rec && (rec.lapses > 0 || rec.status === 'learning');
    });
    if (weak.length) {
      weak.sort((a, b) => (state.srs[b.id].lapses || 0) - (state.srs[a.id].lapses || 0));
      return weak[Math.floor(Math.random() * Math.min(3, weak.length))];
    }
  }

  // 1. Overdue SRS items (highest priority, especially missed ones)
  const due = pool.filter((item) => {
    const rec = state.srs[item.id];
    return rec && rec.dueAt > 0 && rec.dueAt <= now;
  });
  if (due.length) {
    due.sort((a, b) => {
      const ra = state.srs[a.id];
      const rb = state.srs[b.id];
      // Prioritize items with lapses or older due dates
      const scoreA = (ra.lapses || 0) * 1000000 + (now - ra.dueAt);
      const scoreB = (rb.lapses || 0) * 1000000 + (now - rb.dueAt);
      return scoreB - scoreA;
    });
    return due[0];
  }

  // 2. Prioritize user's unseen custom cards first so personalization feels immediate
  const unseenCustom = pool.filter((i) => i.isCustom && !state.srs[i.id]);
  if (unseenCustom.length) {
    return unseenCustom[Math.floor(Math.random() * unseenCustom.length)];
  }

  // 3. New items near the user's adaptive level
  const targetTier = Math.max(1, Math.min(5, Math.round(state.adaptive.level || 1.5)));
  const unseenNear = pool.filter(
    (item) => !state.srs[item.id] && Math.abs(item.tier - targetTier) <= 1
  );
  if (unseenNear.length) {
    // Prefer exact targetTier first
    const exact = unseenNear.filter((i) => i.tier === targetTier);
    const pickFrom = exact.length ? exact : unseenNear;
    return pickFrom[Math.floor(Math.random() * pickFrom.length)];
  }

  // 4. Any remaining unseen item
  const anyUnseen = pool.filter((i) => !state.srs[i.id]);
  if (anyUnseen.length) {
    return anyUnseen[Math.floor(Math.random() * anyUnseen.length)];
  }

  // 5. Earliest upcoming review across all items
  const sorted = [...pool].sort((a, b) => {
    const da = (state.srs[a.id] && state.srs[a.id].dueAt) || 0;
    const db = (state.srs[b.id] && state.srs[b.id].dueAt) || 0;
    return da - db;
  });
  return sorted[0];
}

/**
 * Picks 5 diverse items for the Daily Lock Challenge.
 */
export function buildDailyLockSet(state) {
  const all = getAllItems(state);
  const picked = [];
  const usedIds = new Set();

  const tryAdd = (item) => {
    if (item && !usedIds.has(item.id) && picked.length < 5) {
      usedIds.add(item.id);
      picked.push(item);
    }
  };

  // Up to 2 due or weak items
  getDueItems(state).slice(0, 2).forEach(tryAdd);
  getWeakItems(state).slice(0, 2).forEach(tryAdd);

  // Fill remaining near user's adaptive tier
  const targetTier = Math.max(1, Math.min(5, Math.round(state.adaptive.level || 1.5)));
  const near = all
    .filter((i) => Math.abs(i.tier - targetTier) <= 1 && !usedIds.has(i.id))
    .sort(() => Math.random() - 0.5);
  near.forEach(tryAdd);

  // Fallback fill from anywhere
  all
    .filter((i) => !usedIds.has(i.id))
    .sort(() => Math.random() - 0.5)
    .forEach(tryAdd);

  return picked;
}

/**
 * Generates an interactive question (MCQ, Typing Recall, or Audio Listening)
 */
export function buildQuestion(item, state, forcedMode = null) {
  const all = getAllItems(state);
  const rec = getItemRecord(state, item.id);
  const prefs = state.prefs.modes || { mcq: true, typing: true, listening: true };

  const enabledModes = [];
  if (prefs.mcq) enabledModes.push('mcq');
  if (prefs.typing) enabledModes.push('typing');
  if (prefs.listening) enabledModes.push('listening');
  if (!enabledModes.length) enabledModes.push('mcq');

  let mode = forcedMode && enabledModes.includes(forcedMode) ? forcedMode : null;
  if (!mode) {
    // Adaptive mode selection:
    // New items favor MCQ or Listening; items with reps >= 1 bring in Typing Recall to lock in memory
    if (rec.reps === 0 && enabledModes.includes('mcq') && Math.random() < 0.65) {
      mode = 'mcq';
    } else if (rec.reps >= 1 && enabledModes.includes('typing') && Math.random() < 0.5) {
      mode = 'typing';
    } else {
      mode = enabledModes[Math.floor(Math.random() * enabledModes.length)];
    }
  }

  // Listening doesn't work well if the item has no Japanese text
  if (mode === 'listening' && !item.jp) {
    mode = 'mcq';
  }

  if (mode === 'typing') {
    // For kana, always type romaji. For words/kanji, alternate reading vs meaning.
    const askReading =
      item.category === 'kana' ||
      (item.romaji && item.kana && Math.random() < 0.55);

    return {
      item,
      mode: 'typing',
      typingTarget: askReading ? 'reading' : 'meaning',
      instruction: askReading
        ? 'Type the reading (romaji or kana)'
        : 'Type the English meaning'
    };
  }

  // Build 4 options for MCQ or Listening
  const distractors = pickDistractors(item, all, 3);
  const options = [item, ...distractors]
    .sort(() => Math.random() - 0.5)
    .map((opt) => ({
      id: opt.id,
      label: opt.meaning,
      sub: mode === 'listening' ? '' : ''
    }));

  return {
    item,
    mode,
    instruction:
      mode === 'listening'
        ? 'Listen carefully & choose the meaning'
        : 'Choose the correct meaning',
    options
  };
}

function pickDistractors(item, all, count) {
  // Prefer same category & close tier so distractors feel natural
  const sameCat = all.filter(
    (other) =>
      other.id !== item.id &&
      other.meaning.toLowerCase() !== item.meaning.toLowerCase() &&
      other.category === item.category
  );
  const rest = all.filter(
    (other) =>
      other.id !== item.id &&
      other.meaning.toLowerCase() !== item.meaning.toLowerCase() &&
      other.category !== item.category
  );

  const pool = [
    ...sameCat.sort(() => Math.random() - 0.5),
    ...rest.sort(() => Math.random() - 0.5)
  ];

  const picked = [];
  const seenMeanings = new Set([item.meaning.toLowerCase()]);
  for (const candidate of pool) {
    const key = candidate.meaning.toLowerCase();
    if (!seenMeanings.has(key)) {
      seenMeanings.add(key);
      picked.push(candidate);
    }
    if (picked.length >= count) break;
  }
  return picked;
}

function normalizeAnswer(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replace(/[.,!?'"~〜\-_/()]/g, ' ')
    .replace(/ō/g, 'ou')
    .replace(/ū/g, 'uu')
    .replace(/ā/g, 'aa')
    .replace(/ī/g, 'ii')
    .replace(/ē/g, 'ee')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchesReading(item, input) {
  const romajiNorm = normalizeAnswer(item.romaji);
  const valid = new Set([
    romajiNorm,
    romajiNorm.replace(/\s+/g, ''),
    romajiNorm.replace(/ou/g, 'o').replace(/uu/g, 'u'),
    romajiNorm.replace(/ou/g, 'o').replace(/uu/g, 'u').replace(/\s+/g, ''),
    normalizeAnswer(item.kana),
    normalizeAnswer(item.jp)
  ]);
  const inputCompact = input.replace(/\s+/g, '');
  return valid.has(input) || valid.has(inputCompact);
}

function matchesMeaning(item, input) {
  const candidates = new Set();
  const addMeaning = (m) => {
    const norm = normalizeAnswer(m);
    if (!norm) return;
    candidates.add(norm);
    candidates.add(norm.replace(/^to\s+/, ''));
  };

  addMeaning(item.meaning);
  item.meaning.split('/').forEach(addMeaning);
  (item.acceptedMeanings || []).forEach(addMeaning);

  const strippedInput = input.replace(/^to\s+/, '');
  return candidates.has(input) || candidates.has(strippedInput);
}

export function checkTypedAnswer(question, rawInput) {
  const input = normalizeAnswer(rawInput);
  if (!input) return false;

  const { item, typingTarget } = question;
  return typingTarget === 'reading'
    ? matchesReading(item, input)
    : matchesMeaning(item, input);
}

/**
 * Returns 'meaning' if the user typed the right English meaning when Reading was asked,
 * or 'reading' if they typed the right Japanese reading when Meaning was asked.
 * Returns null otherwise.
 */
export function checkWrongFieldMatch(question, rawInput) {
  const input = normalizeAnswer(rawInput);
  if (!input) return null;
  const { item, typingTarget } = question;
  if (typingTarget === 'reading' && matchesMeaning(item, input)) {
    return 'meaning';
  }
  if (typingTarget === 'meaning' && matchesReading(item, input)) {
    return 'reading';
  }
  return null;
}
