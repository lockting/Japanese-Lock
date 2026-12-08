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

function pickWeightedRandom(items, weightFn) {
  if (!items.length) return null;
  if (items.length === 1) return items[0];
  const weights = items.map((item) => Math.max(0.05, Number(weightFn(item)) || 1));
  const total = weights.reduce((sum, w) => sum + w, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function getWeaknessScore(rec, now) {
  if (!rec) return 0;
  const lapses = rec.lapses || 0;
  const easePenalty = Math.max(0, 2.5 - (rec.ease || 2.5)) * 3;
  const learningBoost = rec.status === 'learning' ? 2.5 : rec.status === 'familiar' ? 0.5 : 0.1;
  const overdueBoost = rec.dueAt > 0 && rec.dueAt <= now ? 3 + Math.min(5, (now - rec.dueAt) / (15 * MINUTE)) : 0;
  return 1 + lapses * 4 + easePenalty + learningBoost + overdueBoost;
}

/**
 * Selects the best next item for adaptive continuous testing.
 * Balances overdue SRS reviews, proactive weak-spot reinforcement, and shuffled unseen items.
 */
export function selectNextItem(
  state,
  { lastItemId = null, recentIds = [], focusWeakOnly = false, focusClassOnly = false, filterFn = null } = {}
) {
  let all = focusClassOnly
    ? getAllItems(state).filter((i) => i.isClassNote)
    : getAllItems(state);
  if (typeof filterFn === 'function') {
    const filtered = all.filter(filterFn);
    if (filtered.length) all = filtered;
  }
  if (!all.length) return null;

  const now = Date.now();
  const recentSet = new Set([...(recentIds || []), ...(lastItemId ? [lastItemId] : [])]);
  const nonRecent = all.filter((i) => !recentSet.has(i.id));
  const nonLast = all.filter((i) => i.id !== lastItemId);
  const pool = nonRecent.length ? nonRecent : nonLast.length ? nonLast : all;

  if (focusWeakOnly) {
    const weak = pool.filter((item) => {
      const rec = state.srs[item.id];
      return rec && (rec.lapses > 0 || rec.status === 'learning');
    });
    if (weak.length) {
      return pickWeightedRandom(weak, (item) => getWeaknessScore(state.srs[item.id], now));
    }
  }

  // 1. Overdue SRS items (highest priority — weighted toward weakest & most overdue, top 4 jittered)
  const due = pool.filter((item) => {
    const rec = state.srs[item.id];
    return rec && rec.dueAt > 0 && rec.dueAt <= now;
  });
  if (due.length) {
    due.sort((a, b) => getWeaknessScore(state.srs[b.id], now) - getWeaknessScore(state.srs[a.id], now));
    const topDue = due.slice(0, 4);
    return pickWeightedRandom(topDue, (item) => getWeaknessScore(state.srs[item.id], now));
  }

  // 2. Proactive weak-spot interleaving (~35% chance when you have struggling/learning items)
  //    Re-tests weak spots even before their full SRS timer expires, while respecting a 20s cooldown.
  const weakNotJustSeen = pool.filter((item) => {
    const rec = state.srs[item.id];
    if (!rec) return false;
    const isWeak = rec.lapses > 0 || rec.status === 'learning';
    const cooledDown = !rec.lastReviewed || now - rec.lastReviewed >= 20 * 1000;
    return isWeak && cooledDown;
  });
  const anyUnseen = pool.filter((i) => !state.srs[i.id]);
  if (weakNotJustSeen.length && (!anyUnseen.length || Math.random() < 0.35)) {
    return pickWeightedRandom(weakNotJustSeen, (item) => getWeaknessScore(state.srs[item.id], now));
  }

  // 3. Prioritize user's unseen custom cards first so personalization feels immediate
  const unseenCustom = anyUnseen.filter((i) => i.isCustom);
  if (unseenCustom.length) {
    return unseenCustom[Math.floor(Math.random() * unseenCustom.length)];
  }

  // 4. Shuffled unseen items near the user's adaptive level (slight boost for class notes)
  const targetTier = Math.max(1, Math.min(5, Math.round(state.adaptive.level || 1.5)));
  const unseenNear = anyUnseen.filter((item) => Math.abs((item.tier || 2) - targetTier) <= 1);
  if (unseenNear.length) {
    return pickWeightedRandom(unseenNear, (item) => {
      const exactBonus = item.tier === targetTier ? 2.2 : 1.0;
      const classBonus = item.isClassNote ? 1.5 : 1.0;
      return exactBonus * classBonus;
    });
  }

  // 5. Any remaining unseen item (shuffled)
  if (anyUnseen.length) {
    return anyUnseen[Math.floor(Math.random() * anyUnseen.length)];
  }

  // 6. All items seen: pick weighted among top 5 weakest / soonest-due items (avoiding mastered spam)
  const sorted = [...pool].sort((a, b) => {
    const ra = state.srs[a.id];
    const rb = state.srs[b.id];
    const sa = getWeaknessScore(ra, now) - ((ra && ra.dueAt) || 0) / (DAY * 10);
    const sb = getWeaknessScore(rb, now) - ((rb && rb.dueAt) || 0) / (DAY * 10);
    return sb - sa;
  });
  const topUpcoming = sorted.slice(0, 5);
  return pickWeightedRandom(topUpcoming, (item) => getWeaknessScore(state.srs[item.id], now));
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
 * Generates an interactive question (MCQ, Typing Recall, Listening, Dictation, or Speaking)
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

  let mode = null;
  if (forcedMode === 'dictation' || forcedMode === 'speaking') {
    mode = forcedMode;
  } else if (forcedMode && enabledModes.includes(forcedMode)) {
    mode = forcedMode;
  }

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

  // Listening / Dictation / Speaking need Japanese text
  if ((mode === 'listening' || mode === 'dictation' || mode === 'speaking') && !item.jp) {
    mode = 'mcq';
  }

  if (mode === 'dictation') {
    return {
      item,
      mode: 'dictation',
      instruction: 'Listen carefully & type the Japanese you hear (kana, kanji, or romaji)'
    };
  }

  if (mode === 'speaking') {
    return {
      item,
      mode: 'speaking',
      instruction: 'Listen to the model, then shadow aloud in Japanese'
    };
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

// ============================================================================
// LISTENING DICTATION & SPEAKING PRONUNCIATION SCORING
// ============================================================================

function katakanaToHiragana(str) {
  return String(str || '').replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

function cleanJapanese(str) {
  return katakanaToHiragana(String(str || ''))
    .replace(/[\s　。、．，！？!?,.'"`~〜ー\-()（）「」]/g, '')
    .toLowerCase();
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function similarity(a, b) {
  const ca = cleanJapanese(a);
  const cb = cleanJapanese(b);
  if (!ca || !cb) return 0;
  if (ca === cb) return 1;
  const dist = levenshtein(ca, cb);
  return Math.max(0, 1 - dist / Math.max(ca.length, cb.length));
}

export function checkDictationAnswer(question, rawInput) {
  const input = normalizeAnswer(rawInput);
  if (!input) return false;
  const { item } = question;
  if (matchesReading(item, input)) return true;
  const cleanIn = cleanJapanese(rawInput);
  if (!cleanIn) return false;
  if (cleanIn === cleanJapanese(item.jp) || cleanIn === cleanJapanese(item.kana)) return true;
  // Allow tiny 1-char tolerance on longer phrases (>= 6 chars)
  const sim = Math.max(similarity(rawInput, item.jp), similarity(rawInput, item.kana));
  return (cleanJapanese(item.kana || item.jp).length >= 6 && sim >= 0.88);
}

export function scoreJapaneseSpeech(transcript, item) {
  const raw = String(transcript || '').trim();
  if (!raw || !item) return { score: 0, isPass: false, transcript: raw };
  const simJp = similarity(raw, item.jp);
  const simKana = similarity(raw, item.kana || item.jp);
  const best = Math.max(simJp, simKana);
  const score = Math.round(best * 100);
  return {
    score,
    isPass: score >= 70,
    transcript: raw
  };
}

// ============================================================================
// GRAMMAR SRS ENGINE (Tracks Sentence Builders & Particle Drills)
// ============================================================================

export function getGrammarRecord(state, grammarId) {
  const map = state.grammarSrs || {};
  return (
    map[grammarId] || {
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

export function recordGrammarAnswer(state, grammarId, isCorrect) {
  if (!state.grammarSrs) state.grammarSrs = {};
  const now = Date.now();
  const prev = getGrammarRecord(state, grammarId);
  const next = { ...prev, lastReviewed: now };

  if (!isCorrect) {
    next.reps = 0;
    next.lapses = (prev.lapses || 0) + 1;
    next.ease = Math.max(1.3, (prev.ease || 2.5) - 0.2);
    next.intervalMins = 2;
    next.dueAt = now + 2 * MINUTE;
    next.status = 'learning';
  } else {
    next.reps = (prev.reps || 0) + 1;
    next.ease = Math.min(3.0, (prev.ease || 2.5) + 0.08);
    if (next.reps === 1) {
      next.intervalMins = 15;
      next.status = 'learning';
    } else if (next.reps === 2) {
      next.intervalMins = 24 * 60;
      next.status = 'familiar';
    } else if (next.reps === 3) {
      next.intervalMins = 3 * 24 * 60;
      next.status = 'familiar';
    } else {
      next.intervalMins = Math.round((prev.intervalMins || 3 * 24 * 60) * next.ease);
      next.status = next.intervalMins >= 7 * 24 * 60 ? 'mastered' : 'familiar';
    }
    next.dueAt = now + next.intervalMins * MINUTE;
  }

  state.grammarSrs[grammarId] = next;
  return next;
}

export function getDueGrammarItems(state, list, now = Date.now()) {
  const map = state.grammarSrs || {};
  return list.filter((item) => {
    const rec = map[item.id];
    return rec && rec.dueAt > 0 && rec.dueAt <= now;
  });
}

export function getWeakGrammarItems(state, list) {
  const map = state.grammarSrs || {};
  return list.filter((item) => {
    const rec = map[item.id];
    return rec && (rec.lapses > 0 || rec.status === 'learning');
  });
}

function getGrammarGroupKey(item) {
  return item.patternId || item.wordId || item.grammarPoint || null;
}

function preferDiverseGroup(candidates, recentGroupKeys) {
  if (!candidates.length || !recentGroupKeys || !recentGroupKeys.length) return candidates;
  const recentSet = new Set(recentGroupKeys);
  const diverse = candidates.filter((item) => {
    const key = getGrammarGroupKey(item);
    return !key || !recentSet.has(key);
  });
  return diverse.length ? diverse : candidates;
}

export function selectNextGrammarItem(
  state,
  list,
  { lastId = null, recentIds = [], recentGroupKeys = [], dueFirst = true } = {}
) {
  if (!list.length) return null;
  const recentSet = new Set([...(recentIds || []), ...(lastId ? [lastId] : [])]);
  const nonRecent = list.filter((x) => !recentSet.has(x.id));
  const nonLast = list.filter((x) => x.id !== lastId);
  const pool = nonRecent.length ? nonRecent : nonLast.length ? nonLast : list;

  const now = Date.now();
  const map = state.grammarSrs || {};

  if (dueFirst) {
    // 1. Overdue grammar items (weakest & most overdue first, weighted among top 4)
    const due = pool.filter((item) => {
      const rec = map[item.id];
      return rec && rec.dueAt > 0 && rec.dueAt <= now;
    });
    if (due.length) {
      const diverseDue = preferDiverseGroup(due, recentGroupKeys);
      diverseDue.sort((a, b) => getWeaknessScore(map[b.id], now) - getWeaknessScore(map[a.id], now));
      const topDue = diverseDue.slice(0, 4);
      return pickWeightedRandom(topDue, (item) => getWeaknessScore(map[item.id], now));
    }

    // 2. Proactive weak-spot interleaving (~40% chance when struggling/learning items exist)
    //    Surfaces missed/weak grammar items frequently even before their SRS timer expires.
    const weakNotJustSeen = pool.filter((item) => {
      const rec = map[item.id];
      if (!rec) return false;
      const isWeak = rec.lapses > 0 || rec.status === 'learning';
      const cooledDown = !rec.lastReviewed || now - rec.lastReviewed >= 20 * 1000;
      return isWeak && cooledDown;
    });
    const unseen = pool.filter((item) => !map[item.id]);
    if (weakNotJustSeen.length && (!unseen.length || Math.random() < 0.4)) {
      const diverseWeak = preferDiverseGroup(weakNotJustSeen, recentGroupKeys);
      return pickWeightedRandom(diverseWeak, (item) => getWeaknessScore(map[item.id], now));
    }

    // 3. Shuffled unseen grammar items (diverse across patterns/words, slight boost for Class Notes)
    if (unseen.length) {
      const diverseUnseen = preferDiverseGroup(unseen, recentGroupKeys);
      return pickWeightedRandom(diverseUnseen, (item) => (item.isClassNote ? 1.6 : 1.0));
    }

    // 4. All items seen: weighted pick among top 5 weakest / soonest-due items
    const diversePool = preferDiverseGroup(pool, recentGroupKeys);
    const sorted = [...diversePool].sort((a, b) => {
      const ra = map[a.id];
      const rb = map[b.id];
      const sa = getWeaknessScore(ra, now) - ((ra && ra.dueAt) || 0) / (DAY * 10);
      const sb = getWeaknessScore(rb, now) - ((rb && rb.dueAt) || 0) / (DAY * 10);
      return sb - sa;
    });
    const topUpcoming = sorted.slice(0, 5);
    return pickWeightedRandom(topUpcoming, (item) => getWeaknessScore(map[item.id], now));
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

