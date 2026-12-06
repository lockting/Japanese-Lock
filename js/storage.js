/**
 * KAGI (鍵) — Personal Storage, PIN Security & Backup Engine
 * Everything is stored locally on your device under your personal profile.
 */

const STORAGE_KEY = 'kagi_personal_japanese_v1';

export function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export async function hashPin(pin) {
  const salted = `kagi-vault-salt::${String(pin)}`;
  if (window.crypto && window.crypto.subtle) {
    try {
      const data = new TextEncoder().encode(salted);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      // Fallback below for restricted contexts
    }
  }
  let hash = 2166136261;
  for (let i = 0; i < salted.length; i++) {
    hash ^= salted.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv_${(hash >>> 0).toString(16)}`;
}

export function createDefaultState() {
  return {
    version: 1,
    updatedAt: Date.now(),
    profile: {
      ownerName: '',
      pinHash: null,
      createdAt: null
    },
    adaptive: {
      level: 3.2, // Calibrated from placement test (N4-N3 bridge)
      recentResults: [] // last 12 booleans
    },
    stats: {
      streak: 0,
      bestStreak: 0,
      lastStudyDate: null,
      dailyUnlockedDate: null,
      todayAnswered: 0,
      todayDate: getTodayKey(),
      todayMistakes: [], // { id, type: 'vocab'|'grammar', jp, reading, meaning, userResponse, at }
      totalAnswered: 0,
      totalCorrect: 0
    },
    prefs: {
      theme: 'light',
      showRomaji: false,
      showFurigana: false,
      autoAudio: true,
      soundFx: true,
      dailyGoal: 15,
      elevenLabsVoiceId: 'EXAVITQu4vr4xnSDxMaL', // Sarah (Multilingual v2)
      modes: {
        mcq: true,
        typing: true,
        listening: true,
        dictation: true,
        speaking: true
      }
    },
    srs: {}, // itemId -> { ease, intervalMins, reps, lapses, dueAt, status, lastReviewed }
    grammarSrs: {}, // grammarId -> { ease, intervalMins, reps, lapses, dueAt, status, lastReviewed }
    customItems: [] // user's own Japanese cards
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const defaults = createDefaultState();
    const state = {
      ...defaults,
      ...parsed,
      updatedAt: Number(parsed.updatedAt || 0) || Date.now(),
      profile: { ...defaults.profile, ...(parsed.profile || {}) },
      adaptive: { ...defaults.adaptive, ...(parsed.adaptive || {}) },
      stats: {
        ...defaults.stats,
        ...(parsed.stats || {}),
        todayMistakes: Array.isArray(parsed.stats && parsed.stats.todayMistakes)
          ? parsed.stats.todayMistakes
          : []
      },
      prefs: {
        ...defaults.prefs,
        ...(parsed.prefs || {}),
        modes: { ...defaults.prefs.modes, ...((parsed.prefs && parsed.prefs.modes) || {}) }
      },
      srs: parsed.srs || {},
      grammarSrs: parsed.grammarSrs || {},
      customItems: Array.isArray(parsed.customItems) ? parsed.customItems : []
    };

    // Reset daily counter if day rolled over
    const today = getTodayKey();
    if (state.stats.todayDate !== today) {
      state.stats.todayDate = today;
      state.stats.todayAnswered = 0;
      state.stats.todayMistakes = [];
    }

    // Check if streak expired (missed yesterday and not studied today)
    if (
      state.stats.lastStudyDate &&
      state.stats.lastStudyDate !== today &&
      state.stats.lastStudyDate !== getYesterdayKey()
    ) {
      state.stats.streak = 0;
    }

    return state;
  } catch {
    return createDefaultState();
  }
}

export function saveState(state, { preserveTimestamp = false } = {}) {
  try {
    if (!preserveTimestamp) {
      state.updatedAt = Date.now();
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save KAGI state:', err);
  }
}

export function exportStateJson(state) {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: 'KAGI Personal Japanese Lock',
    data: state
  };
  return JSON.stringify(payload, null, 2);
}

export function importStateJson(jsonText) {
  const parsed = JSON.parse(jsonText);
  const data = parsed.data || parsed;
  if (!data || typeof data !== 'object' || !data.profile) {
    throw new Error('Invalid KAGI backup file.');
  }
  saveState(data);
  return loadState();
}

const ELEVENLABS_KEY_STORAGE = 'kagi_elevenlabs_api_key_v1';

export function getElevenLabsKey() {
  try {
    return localStorage.getItem(ELEVENLABS_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setElevenLabsKey(key) {
  try {
    const trimmed = String(key || '').trim();
    if (trimmed) {
      localStorage.setItem(ELEVENLABS_KEY_STORAGE, trimmed);
    } else {
      localStorage.removeItem(ELEVENLABS_KEY_STORAGE);
    }
  } catch (err) {
    console.error('Failed to save ElevenLabs key:', err);
  }
}

export function resetAllData() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(ELEVENLABS_KEY_STORAGE);
}
