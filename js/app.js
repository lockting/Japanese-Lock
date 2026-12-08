/**
 * KAGI (鍵) — Main Application Controller
 * Personal Japanese Lock, Daily Unlock Gate & Adaptive Spaced Repetition
 */

import { TIER_META } from './curriculum.js';
import {
  loadState,
  saveState as saveLocalState,
  hashPin,
  getTodayKey,
  getYesterdayKey,
  exportStateJson,
  importStateJson,
  getElevenLabsKey,
  setElevenLabsKey,
  resetAllData
} from './storage.js';
import {
  getAllItems,
  getItemRecord,
  recordAnswer,
  getDueItems,
  getWeakItems,
  selectNextItem,
  buildDailyLockSet,
  buildQuestion,
  checkTypedAnswer,
  checkWrongFieldMatch,
  checkDictationAnswer,
  scoreJapaneseSpeech,
  formatNextReview,
  getGrammarRecord,
  recordGrammarAnswer,
  getDueGrammarItems,
  getWeakGrammarItems,
  selectNextGrammarItem
} from './srs.js';
import {
  SENTENCE_BUILDERS,
  GRAMMAR_DRILLS,
  GRAMMAR_BLUEPRINT
} from './grammar.js';
import {
  initAudio,
  speakJapanese,
  stopSpeaking,
  playTone,
  PRESET_ELEVENLABS_VOICES,
  setActiveElevenLabsVoice,
  isElevenLabsConfigured,
  fetchElevenLabsVoices,
  clearAudioCache
} from './audio.js';
import { renderRubyHtml, renderKanjiChipsHtml, hasKanji } from './furigana.js';
import { KANJI_DATA } from './kanji_data.js';
import { CONJUGATION_DECK, WORD_TYPE_LABELS } from './conjugation.js';
import { PHRASE_BLOCK_DECK, PHRASE_BLOCK_GROUPS } from './phrase_blocks.js';
import {
  getSyncToken,
  setSyncToken,
  getLastSyncTime,
  isCloudSyncConfigured,
  mergeStates,
  syncWithGitHubGist,
  encodeSyncCode,
  decodeSyncCode
} from './sync.js';

// ============================================================================
// APP STATE
// ============================================================================

let state = loadState();
let isUnlocked = false;
let currentView = 'today';
let enteredPin = '';

// Study session state
let modeFilter = 'auto'; // 'auto' | 'class' | 'mcq' | 'typing' | 'listening' | 'dictation' | 'speaking' | 'weak'
let studyFocus = null; // { label: string, filterFn: (item) => boolean } | null
let currentQuestion = null;
let questionAnswered = false;
let lastItemId = null;
let recentStudyIds = [];
let activeRecognition = null;

// Daily Lock Challenge state
let dailyQueue = [];
let dailyIndex = 0;
let dailyPassedCount = 0;
let dailyCurrentQuestion = null;
let dailyAnswered = false;

// Grammar & Sentence Structuring state
let grammarMode = 'builder'; // 'builder' | 'blocks' | 'drill' | 'conjugation' | 'guide'
let grammarLevelFilter = 'all';
let grammarDueFirst = true;
let builderIndex = 0;
let blockIndex = 0;
let drillIndex = 0;
let lastBuilderId = null;
let lastBlockId = null;
let lastDrillId = null;
let blockGroupFilter = 'all'; // 'all' | 'stem' | 'te' | 'ta' | 'dict_nai'
let conjGroupFilter = 'all'; // 'all' | 'verb' | 'i_adj' | 'na_adj'
let conjInputMode = 'choice'; // 'choice' | 'typing'
let conjIndex = 0;
let lastConjId = null;
let recentGrammarIds = [];
let recentGrammarGroups = [];

function pushRecent(arr, value, maxLen = 5) {
  if (!value) return;
  const idx = arr.indexOf(value);
  if (idx !== -1) arr.splice(idx, 1);
  arr.push(value);
  while (arr.length > maxLen) arr.shift();
}

// Progress Heatmap state
let heatmapDim = 'topic'; // 'topic' | 'tier' | 'date'

// PWA install prompt & Cloud Sync timers
let deferredInstallPrompt = null;
let cloudSyncTimer = null;
let isCloudSyncing = false;

function saveState(nextState, opts = {}) {
  saveLocalState(nextState, opts);
  if (!opts.skipCloudSync) {
    scheduleCloudSync();
  }
}

// ============================================================================
// DOM HELPERS
// ============================================================================

const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let toastTimer = null;
function showToast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('visible'), 2600);
}

// ============================================================================
// INITIALIZATION
// ============================================================================

function init() {
  initAudio(state.prefs.elevenLabsVoiceId);
  applyTheme(state.prefs.theme || 'light');
  bindLockScreen();
  bindNavigation();
  bindStudyControls();
  bindGrammarControls();
  bindVaultControls();
  bindProgressSettings();
  bindGlobalInteractions();
  bindGlobalShortcuts();
  registerPwa();
  requestPersistentStorage();
  bindCloudSyncLifecycle();
  showLockScreen();
}

function requestPersistentStorage() {
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }
}

function bindCloudSyncLifecycle() {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && isUnlocked && isCloudSyncConfigured()) {
      runCloudSync({ silent: true });
    }
  });
}

function scheduleCloudSync() {
  if (!isCloudSyncConfigured()) return;
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => {
    runCloudSync({ silent: true });
  }, 2200);
}

async function runCloudSync({ silent = false, tokenOverride = '' } = {}) {
  if (isCloudSyncing) return false;
  if (!tokenOverride && !isCloudSyncConfigured()) return false;
  isCloudSyncing = true;
  renderSyncStatus('syncing');
  try {
    const res = await syncWithGitHubGist(state, { tokenOverride });
    state = res.state;
    saveLocalState(state, { preserveTimestamp: true });
    setActiveElevenLabsVoice(state.prefs.elevenLabsVoiceId);
    applyTheme(state.prefs.theme || 'light');
    if (isUnlocked) {
      renderHeaderAndStatus();
      if (currentView === 'today') renderTodayView();
      else if (currentView === 'progress') renderProgressView();
      else if (currentView === 'vault') renderVaultList();
    }
    renderSyncStatus('ok');
    if (!silent) {
      showToast(res.pulledRemote ? 'Cloud synced & merged!' : 'Private cloud vault created & synced!');
    }
    return true;
  } catch (err) {
    renderSyncStatus('error');
    if (!silent) {
      showToast(err.message || 'Cloud sync failed. Check your GitHub token (needs gist permission).');
    }
    return false;
  } finally {
    isCloudSyncing = false;
  }
}

function renderSyncStatus(overrideState = '') {
  const badge = $('sync-status-badge');
  const lastEl = $('sync-last-time');
  const input = $('sync-gh-token');
  const active = isCloudSyncConfigured();

  if (input && !input.value && active) {
    input.value = getSyncToken();
  }
  if (badge) {
    if (overrideState === 'syncing') {
      badge.textContent = 'Syncing...';
      badge.className = 'tag tag-srs-familiar';
    } else if (overrideState === 'error') {
      badge.textContent = 'Sync Error';
      badge.className = 'tag tag-srs-learning';
    } else if (active) {
      badge.textContent = 'Cloud Sync Active';
      badge.className = 'tag tag-srs-mastered';
    } else {
      badge.textContent = 'Local Only';
      badge.className = 'tag';
    }
  }
  if (lastEl) {
    const lastIso = getLastSyncTime();
    if (active && lastIso) {
      const dt = new Date(lastIso);
      const timeStr = isNaN(dt.getTime()) ? lastIso : dt.toLocaleString();
      lastEl.textContent = `Last synced: ${timeStr} · Auto-syncs across phone, iPad & desktop.`;
    } else if (active) {
      lastEl.textContent = 'Connected. Click "Sync Now" or answer a card to sync.';
    } else {
      lastEl.textContent = 'Not synced yet. Paste the same token on your phone & iPad to auto-sync.';
    }
  }
}

function registerPwa() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const btn = $('btn-install-pwa');
    if (btn) btn.classList.remove('hidden');
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    const btn = $('btn-install-pwa');
    if (btn) btn.classList.add('hidden');
    const badge = $('pwa-status-badge');
    if (badge) {
      badge.textContent = 'Installed App';
      badge.className = 'tag tag-srs-mastered';
    }
    showToast('KAGI installed for offline use!');
  });
}

function stopSpeechRecognition() {
  if (activeRecognition) {
    try {
      activeRecognition.onresult = null;
      activeRecognition.onerror = null;
      activeRecognition.onend = null;
      activeRecognition.abort();
    } catch {
      // Ignore stop errors
    }
    activeRecognition = null;
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
}

// ============================================================================
// PERSONAL LOCK SCREEN & ONBOARDING
// ============================================================================

function showLockScreen() {
  isUnlocked = false;
  stopSpeaking();
  stopSpeechRecognition();
  $('app-shell').classList.add('hidden');
  const overlay = $('lock-overlay');
  overlay.classList.remove('hidden', 'unlocking');
  $('lock-hanko').classList.remove('unlocked');

  if (!state.profile.pinHash) {
    $('onboarding-view').classList.remove('hidden');
    $('pin-unlock-view').classList.add('hidden');
    setTimeout(() => $('setup-name').focus(), 50);
  } else {
    $('onboarding-view').classList.add('hidden');
    $('pin-unlock-view').classList.remove('hidden');
    $('unlock-heading').textContent = state.profile.ownerName
      ? `Welcome back, ${state.profile.ownerName}`
      : 'Welcome back';
    enteredPin = '';
    updatePinDots();
    $('pin-feedback').textContent = '';
  }
}

function unlockVault() {
  isUnlocked = true;
  playTone('unlock', state.prefs.soundFx);
  $('lock-hanko').classList.add('unlocked');
  const overlay = $('lock-overlay');

  setTimeout(() => {
    overlay.classList.add('unlocking');
    setTimeout(() => {
      overlay.classList.add('hidden');
      $('app-shell').classList.remove('hidden');
      renderHeaderAndStatus();
      switchView('today');
      if (isCloudSyncConfigured()) {
        runCloudSync({ silent: true });
      }
    }, 260);
  }, 240);
}

function updatePinDots(isError = false) {
  const dots = document.querySelectorAll('#pin-dots .pin-dot');
  dots.forEach((dot, i) => {
    dot.classList.toggle('filled', i < enteredPin.length);
    dot.classList.toggle('error', isError);
  });
}

async function handlePinDigit(digit) {
  if (isUnlocked || !state.profile.pinHash) return;
  if (enteredPin.length >= 4) return;

  playTone('click', state.prefs.soundFx);
  enteredPin += digit;
  $('pin-feedback').textContent = '';
  updatePinDots();

  if (enteredPin.length === 4) {
    const attemptHash = await hashPin(enteredPin);
    if (attemptHash === state.profile.pinHash) {
      unlockVault();
    } else {
      playTone('wrong', state.prefs.soundFx);
      updatePinDots(true);
      const dotsEl = $('pin-dots');
      dotsEl.classList.remove('shake');
      void dotsEl.offsetWidth;
      dotsEl.classList.add('shake');
      $('pin-feedback').textContent = 'Incorrect PIN. Try again.';
      setTimeout(() => {
        enteredPin = '';
        updatePinDots();
      }, 420);
    }
  }
}

function bindLockScreen() {
  // First-time setup form
  $('onboarding-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('setup-name').value.trim();
    const level = parseFloat($('setup-level').value) || 2.0;
    const pin = $('setup-pin').value.trim();

    if (!name) {
      showToast('Please enter your name.');
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      showToast('Please choose a 4-digit numeric PIN.');
      return;
    }

    state.profile.ownerName = name;
    state.profile.pinHash = await hashPin(pin);
    state.profile.createdAt = new Date().toISOString();
    state.adaptive.level = level;
    saveState(state);
    unlockVault();
  });

  // Keypad clicks
  document.querySelectorAll('.pin-keypad [data-key]').forEach((btn) => {
    btn.addEventListener('click', () => handlePinDigit(btn.dataset.key));
  });

  $('pin-clear-btn').addEventListener('click', () => {
    enteredPin = '';
    $('pin-feedback').textContent = '';
    updatePinDots();
  });

  $('pin-back-btn').addEventListener('click', () => {
    enteredPin = enteredPin.slice(0, -1);
    $('pin-feedback').textContent = '';
    updatePinDots();
  });

  $('forgot-pin-btn').addEventListener('click', () => {
    const confirmed = window.confirm(
      'Resetting your PIN will clear your local KAGI vault data so you can set up fresh. Continue?'
    );
    if (!confirmed) return;
    resetAllData();
    state = loadState();
    showLockScreen();
  });

  // Restore existing vault right from First-Time Setup screen (for phone / iPad / PWA)
  const toggleRestoreBtn = $('btn-toggle-onboarding-restore');
  const restorePanel = $('onboarding-restore-panel');
  if (toggleRestoreBtn && restorePanel) {
    toggleRestoreBtn.addEventListener('click', () => {
      restorePanel.classList.toggle('hidden');
    });
  }

  const ghRestoreBtn = $('btn-onboarding-gh-restore');
  if (ghRestoreBtn) {
    ghRestoreBtn.addEventListener('click', async () => {
      const token = $('onboarding-gh-token').value.trim();
      if (!token) {
        showToast('Paste your GitHub token (gist scope) first.');
        return;
      }
      ghRestoreBtn.disabled = true;
      ghRestoreBtn.textContent = 'Restoring...';
      try {
        setSyncToken(token);
        const ok = await runCloudSync({ silent: true, tokenOverride: token });
        if (ok && state.profile && state.profile.pinHash) {
          showToast('Cloud vault restored! Enter your PIN to unlock.');
          showLockScreen();
        } else if (ok) {
          showToast('Token connected, but no cloud vault was found yet. Create your vault above to start syncing.');
        } else {
          setSyncToken('');
          showToast('Could not connect to GitHub. Check your token has gist permission.');
        }
      } finally {
        ghRestoreBtn.disabled = false;
        ghRestoreBtn.textContent = 'Restore';
      }
    });
  }

  const codeRestoreBtn = $('btn-onboarding-code-restore');
  if (codeRestoreBtn) {
    codeRestoreBtn.addEventListener('click', async () => {
      const raw = $('onboarding-sync-code').value.trim();
      if (!raw) {
        showToast('Paste your KAGI Sync Code first.');
        return;
      }
      try {
        const imported = await decodeSyncCode(raw);
        state = mergeStates(state, imported);
        saveLocalState(state, { preserveTimestamp: true });
        applyTheme(state.prefs.theme || 'light');
        showToast('Vault restored! Enter your PIN to unlock.');
        showLockScreen();
      } catch (err) {
        showToast(err.message || 'Invalid Sync Code.');
      }
    });
  }
}

// ============================================================================
// NAVIGATION & HEADER
// ============================================================================

function bindNavigation() {
  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchView(tab.dataset.view));
  });

  $('btn-go-daily').addEventListener('click', () => switchView('daily'));

  $('btn-toggle-audio').addEventListener('click', () => {
    state.prefs.autoAudio = !state.prefs.autoAudio;
    saveState(state);
    renderHeaderAndStatus();
    showToast(state.prefs.autoAudio ? 'Auto-spoken Japanese ON' : 'Auto-spoken Japanese OFF');
  });

  $('btn-toggle-theme').addEventListener('click', () => {
    state.prefs.theme = state.prefs.theme === 'dark' ? 'light' : 'dark';
    applyTheme(state.prefs.theme);
    saveState(state);
  });

  $('btn-lock-now').addEventListener('click', () => {
    showLockScreen();
  });
}

function switchView(viewName) {
  currentView = viewName;
  stopSpeaking();
  stopSpeechRecognition();

  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.view === viewName);
  });

  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('hidden', sec.id !== `view-${viewName}`);
  });

  if (viewName === 'today') {
    renderHeaderAndStatus();
    renderTodayView();
  } else if (viewName === 'study') {
    if (!currentQuestion) loadNextStudyQuestion();
    renderHeaderAndStatus();
    renderStudyFocusBanner();
  } else if (viewName === 'daily') {
    renderDailyLockView();
  } else if (viewName === 'grammar') {
    renderGrammarView();
  } else if (viewName === 'vault') {
    renderVaultList();
  } else if (viewName === 'progress') {
    renderProgressView();
  }
}

function getAllGrammarItems() {
  return [...SENTENCE_BUILDERS, ...PHRASE_BLOCK_DECK, ...GRAMMAR_DRILLS, ...CONJUGATION_DECK];
}

function renderHeaderAndStatus() {
  const owner = state.profile.ownerName || 'You';
  $('header-owner').textContent = `${owner}'s Personal Vault`;

  // Audio button state
  $('btn-toggle-audio').classList.toggle('active', !!state.prefs.autoAudio);

  // Metrics
  const dueCount = getDueItems(state).length;
  const grammarDueCount = getDueGrammarItems(state, getAllGrammarItems()).length;
  $('stat-level').textContent = (state.adaptive.level || 1.5).toFixed(1);
  $('stat-streak').textContent = `${state.stats.streak || 0}d`;
  $('stat-today').textContent = state.stats.todayAnswered || 0;
  $('stat-due').textContent = dueCount;

  const badgeDue = $('badge-due');
  badgeDue.textContent = dueCount;
  badgeDue.classList.toggle('hidden', dueCount === 0);

  const badgeGrammarDue = $('badge-grammar-due');
  if (badgeGrammarDue) {
    badgeGrammarDue.textContent = grammarDueCount;
    badgeGrammarDue.classList.toggle('hidden', grammarDueCount === 0);
  }

  // Daily Lock status
  const today = getTodayKey();
  const isDailyUnlocked = state.stats.dailyUnlockedDate === today;

  const badgeDaily = $('badge-daily');
  badgeDaily.textContent = isDailyUnlocked ? 'Open' : 'Locked';
  badgeDaily.classList.toggle('unlocked', isDailyUnlocked);

  const banner = $('study-daily-banner');
  banner.classList.toggle('unlocked', isDailyUnlocked);
  if (isDailyUnlocked) {
    $('study-daily-title').textContent = `Today's Japanese Lock is unlocked · ${state.stats.streak}-day streak`;
    $('study-daily-sub').textContent = 'Keep going below — adaptive mode will keep testing and reinforcing your weak spots.';
    $('btn-go-daily').classList.add('hidden');
  } else {
    $('study-daily-title').textContent = `Today's Japanese Lock is still sealed`;
    $('study-daily-sub').textContent = 'Pass 5 adaptive questions to unlock your daily streak seal.';
    $('btn-go-daily').classList.remove('hidden');
  }
}

function updateStreakOnAnswer() {
  const today = getTodayKey();
  if (state.stats.todayDate !== today) {
    state.stats.todayDate = today;
    state.stats.todayAnswered = 0;
    state.stats.todayMistakes = [];
  }
  state.stats.todayAnswered += 1;
  state.stats.totalAnswered += 1;
}

function logTodayMistake({ id, type = 'vocab', jp, reading = '', meaning = '', userResponse = '' }) {
  const today = getTodayKey();
  if (state.stats.todayDate !== today) {
    state.stats.todayDate = today;
    state.stats.todayAnswered = 0;
    state.stats.todayMistakes = [];
  }
  if (!Array.isArray(state.stats.todayMistakes)) {
    state.stats.todayMistakes = [];
  }
  // Keep latest entry per id so list stays focused
  state.stats.todayMistakes = state.stats.todayMistakes.filter((m) => !(m.id === id && m.type === type));
  state.stats.todayMistakes.unshift({
    id,
    type,
    jp,
    reading,
    meaning,
    userResponse: String(userResponse || '').slice(0, 80),
    at: Date.now()
  });
  state.stats.todayMistakes = state.stats.todayMistakes.slice(0, 40);
}

function markDailyLockUnlocked() {
  const today = getTodayKey();
  if (state.stats.dailyUnlockedDate !== today) {
    const yesterday = getYesterdayKey();
    if (state.stats.lastStudyDate === yesterday) {
      state.stats.streak = (state.stats.streak || 0) + 1;
    } else if (state.stats.lastStudyDate !== today) {
      state.stats.streak = 1;
    }
    state.stats.bestStreak = Math.max(state.stats.bestStreak || 0, state.stats.streak);
    state.stats.lastStudyDate = today;
    state.stats.dailyUnlockedDate = today;
    saveState(state);
    playTone('unlock', state.prefs.soundFx);
  }
}

// ============================================================================
// TODAY DASHBOARD (Review Queue, Today's Mistakes & Streak Goal)
// ============================================================================

function renderTodayView() {
  const container = $('today-dashboard');
  if (!container) return;

  const owner = state.profile.ownerName || 'Friend';
  const today = getTodayKey();
  const isDailyUnlocked = state.stats.dailyUnlockedDate === today;
  const todayCount = state.stats.todayAnswered || 0;
  const goal = state.prefs.dailyGoal || 15;
  const goalPct = Math.min(100, Math.round((todayCount / goal) * 100));
  const goalDone = todayCount >= goal;

  const allItems = getAllItems(state);
  const dueVocab = getDueItems(state);
  const weakVocab = getWeakItems(state);
  const classNotes = allItems.filter((i) => i.isClassNote);
  const dueGrammar = getDueGrammarItems(state, getAllGrammarItems());
  const weakGrammar = getWeakGrammarItems(state, getAllGrammarItems());
  const mistakes = Array.isArray(state.stats.todayMistakes) ? state.stats.todayMistakes : [];
  const vocabMistakes = mistakes.filter((m) => m.type === 'vocab');

  const lvl = state.adaptive.level || 3.2;
  const roundedTier = Math.max(1, Math.min(5, Math.round(lvl)));
  const tierName = (TIER_META[roundedTier] && TIER_META[roundedTier].short) || `Tier ${roundedTier}`;

  const mistakesHtml = mistakes.length
    ? `
      <div class="mistakes-list">
        ${mistakes
          .map(
            (m) => `
          <div class="mistake-row">
            <div class="mistake-main">
              <div class="mistake-jp jp-text">
                ${renderRubyHtml(m.jp, m.reading, { showByDefault: true, interactive: true })}
                <span class="tag ${m.type === 'grammar' ? 'tag-srs-familiar' : 'tag-tier'}" style="margin-left:6px;">
                  ${m.type === 'grammar' ? 'Grammar' : 'Vocab'}
                </span>
              </div>
              <div class="mistake-meaning">${escapeHtml(m.meaning)}</div>
              ${
                m.userResponse
                  ? `<div class="mistake-yours">You answered: <span class="mono">${escapeHtml(m.userResponse)}</span></div>`
                  : ''
              }
            </div>
            <div class="mistake-actions">
              <button type="button" class="btn btn-ghost btn-sm js-today-speak" data-kana="${escapeHtml(m.reading || m.jp)}" title="Listen">▶</button>
              <button type="button" class="btn btn-secondary btn-sm js-today-retry" data-id="${escapeHtml(m.id)}" data-type="${escapeHtml(m.type)}">Retry</button>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `
    : `<div class="today-empty">No mistakes logged today yet. Keep testing — any missed vocab or grammar will land here for fast review!</div>`;

  container.innerHTML = `
    <div class="today-hero">
      <div class="today-hero-top">
        <div>
          <div class="today-eyebrow">Today's Japanese Plan · Level ${lvl.toFixed(1)} (${escapeHtml(tierName)})</div>
          <h1 class="today-heading">おかえりなさい、${escapeHtml(owner)}</h1>
        </div>
        <div class="today-streak-pill ${isDailyUnlocked ? 'is-open' : ''}">
          <span class="today-streak-num">${state.stats.streak || 0}d</span>
          <span class="today-streak-label">${isDailyUnlocked ? 'Daily Lock Open' : 'Daily Lock Sealed'}</span>
        </div>
      </div>

      <div class="goal-block">
        <div class="goal-head">
          <span class="goal-title">${goalDone ? '✓ Daily Goal Reached!' : 'Daily Study Goal'}</span>
          <span class="mono">${todayCount} / ${goal} answers (${goalPct}%)</span>
        </div>
        <div class="progress-track goal-track">
          <div class="progress-fill ${goalDone ? 'matcha' : ''}" style="width:${goalPct}%"></div>
        </div>
      </div>

      <div class="today-hero-actions">
        ${
          !isDailyUnlocked
            ? `<button type="button" id="today-btn-daily" class="btn btn-primary">Unlock Today's 5-Card Seal</button>`
            : ''
        }
        <button type="button" id="today-btn-study" class="btn ${isDailyUnlocked ? 'btn-primary' : 'btn-secondary'}">
          ${dueVocab.length ? `Review ${dueVocab.length} Due Cards` : 'Start Adaptive Study'}
        </button>
        <button type="button" id="today-btn-grammar" class="btn btn-secondary">
          ${dueGrammar.length ? `Grammar Queue (${dueGrammar.length} Due)` : 'Grammar & Sentences'}
        </button>
      </div>
    </div>

    <div class="queue-grid">
      <button type="button" class="queue-card js-queue-action" data-action="due-vocab">
        <span class="queue-label">Vocab Due Now</span>
        <span class="queue-value ${dueVocab.length ? 'accent' : ''}">${dueVocab.length}</span>
        <span class="queue-sub">Spaced repetition queue →</span>
      </button>

      <button type="button" class="queue-card js-queue-action" data-action="due-grammar">
        <span class="queue-label">Grammar Due</span>
        <span class="queue-value ${dueGrammar.length ? 'indigo' : ''}">${dueGrammar.length}</span>
        <span class="queue-sub">${weakGrammar.length} weak patterns tracked →</span>
      </button>

      <button type="button" class="queue-card js-queue-action" data-action="weak">
        <span class="queue-label">Weak Spots</span>
        <span class="queue-value ${weakVocab.length ? 'brass' : ''}">${weakVocab.length}</span>
        <span class="queue-sub">Focus missed &amp; learning →</span>
      </button>

      <button type="button" class="queue-card js-queue-action" data-action="class">
        <span class="queue-label">Teacher's Class Notes</span>
        <span class="queue-value matcha">${classNotes.length}</span>
        <span class="queue-sub">Drill your lesson deck →</span>
      </button>
    </div>

    <div class="panel-card">
      <div class="today-panel-head">
        <h2 style="margin:0;">Quick Skill Modes</h2>
        <span class="setting-desc">Jump straight into active production</span>
      </div>
      <div class="quick-modes-grid">
        <button type="button" class="quick-mode-btn js-queue-action" data-action="blocks">
          <span class="quick-mode-title">Phrase Blocks (表現ブロック)</span>
          <span class="quick-mode-desc">Snap 食べ + に行きます, 〜てみます, 〜たいです</span>
        </button>
        <button type="button" class="quick-mode-btn js-queue-action" data-action="conjugation">
          <span class="quick-mode-title">Word Forms (Conjugation)</span>
          <span class="quick-mode-desc">Drill 食べる→食べて, u-verbs, い/な-adjectives</span>
        </button>
        <button type="button" class="quick-mode-btn js-queue-action" data-action="dictation">
          <span class="quick-mode-title">Listening Dictation</span>
          <span class="quick-mode-desc">Hear spoken Japanese, then type what you hear</span>
        </button>
        <button type="button" class="quick-mode-btn js-queue-action" data-action="speaking">
          <span class="quick-mode-title">Speaking Shadowing</span>
          <span class="quick-mode-desc">Speak aloud &amp; check pronunciation with ja-JP mic</span>
        </button>
        <button type="button" class="quick-mode-btn js-queue-action" data-action="builder">
          <span class="quick-mode-title">Sentence Builder</span>
          <span class="quick-mode-desc">Assemble natural SOV Japanese sentences</span>
        </button>
      </div>
    </div>

    <div class="panel-card">
      <div class="today-panel-head">
        <h2 style="margin:0;">Today's Mistakes (${mistakes.length})</h2>
        ${
          vocabMistakes.length
            ? `<button type="button" id="today-btn-review-mistakes" class="btn btn-primary btn-sm">Review Today's Mistakes</button>`
            : ''
        }
      </div>
      ${mistakesHtml}
    </div>
  `;

  const btnDaily = $('today-btn-daily');
  if (btnDaily) btnDaily.addEventListener('click', () => switchView('daily'));

  $('today-btn-study').addEventListener('click', () => {
    setStudyModeAndGo('auto');
  });

  $('today-btn-grammar').addEventListener('click', () => {
    switchView('grammar');
  });

  const btnRevMistakes = $('today-btn-review-mistakes');
  if (btnRevMistakes) {
    btnRevMistakes.addEventListener('click', () => {
      const ids = new Set(vocabMistakes.map((m) => m.id));
      studyFocus = {
        label: `Today's Mistakes (${ids.size} items)`,
        filterFn: (item) => ids.has(item.id)
      };
      setStudyModeAndGo('auto');
    });
  }

  container.querySelectorAll('.js-queue-action').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      if (action === 'due-vocab') {
        studyFocus = null;
        setStudyModeAndGo('auto');
      } else if (action === 'due-grammar') {
        grammarDueFirst = true;
        switchView('grammar');
      } else if (action === 'weak') {
        studyFocus = null;
        setStudyModeAndGo('weak');
      } else if (action === 'class') {
        studyFocus = null;
        setStudyModeAndGo('class');
      } else if (action === 'dictation') {
        studyFocus = null;
        setStudyModeAndGo('dictation');
      } else if (action === 'speaking') {
        studyFocus = null;
        setStudyModeAndGo('speaking');
      } else if (action === 'blocks') {
        grammarMode = 'blocks';
        document.querySelectorAll('[data-grammar-mode]').forEach((b) => {
          b.classList.toggle('active', b.dataset.grammarMode === 'blocks');
        });
        switchView('grammar');
      } else if (action === 'conjugation') {
        grammarMode = 'conjugation';
        document.querySelectorAll('[data-grammar-mode]').forEach((b) => {
          b.classList.toggle('active', b.dataset.grammarMode === 'conjugation');
        });
        switchView('grammar');
      } else if (action === 'builder') {
        grammarMode = 'builder';
        document.querySelectorAll('[data-grammar-mode]').forEach((b) => {
          b.classList.toggle('active', b.dataset.grammarMode === 'builder');
        });
        switchView('grammar');
      }
    });
  });

  container.querySelectorAll('.js-today-speak').forEach((btn) => {
    btn.addEventListener('click', () => speakJapanese(btn.dataset.kana));
  });

  container.querySelectorAll('.js-today-retry').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const type = btn.dataset.type;
      if (type === 'grammar') {
        const isBuilder = SENTENCE_BUILDERS.some((b) => b.id === id);
        const isBlock = PHRASE_BLOCK_DECK.some((p) => p.id === id);
        const isConj = CONJUGATION_DECK.some((c) => c.id === id);
        grammarMode = isBuilder ? 'builder' : isBlock ? 'blocks' : isConj ? 'conjugation' : 'drill';
        document.querySelectorAll('[data-grammar-mode]').forEach((b) => {
          b.classList.toggle('active', b.dataset.grammarMode === grammarMode);
        });
        switchView('grammar');
        if (isBuilder) renderSentenceBuilder(id);
        else if (isBlock) renderPhraseBlockBuilder(id);
        else if (isConj) renderConjugationQuiz(id);
        else renderGrammarDrill(id);
      } else {
        const target = getAllItems(state).find((i) => i.id === id);
        if (!target) return;
        switchView('study');
        loadNextStudyQuestion(target);
      }
    });
  });
}

function setStudyModeAndGo(newMode) {
  modeFilter = newMode;
  document.querySelectorAll('[data-mode-filter]').forEach((p) => {
    p.classList.toggle('active', p.dataset.modeFilter === modeFilter);
  });
  switchView('study');
  loadNextStudyQuestion();
}

function renderStudyFocusBanner() {
  const banner = $('study-focus-banner');
  const label = $('study-focus-label');
  if (!banner || !label) return;
  if (studyFocus) {
    label.textContent = `Focused Queue: ${studyFocus.label}`;
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

// ============================================================================
// GLOBAL INTERACTIONS (Tap-to-Toggle Furigana & Kanji Detail Modal)
// ============================================================================

function bindGlobalInteractions() {
  document.addEventListener('click', (e) => {
    const ruby = e.target.closest('[data-furigana-toggle]');
    if (ruby) {
      ruby.classList.toggle('rt-visible');
      return;
    }

    const kanjiBtn = e.target.closest('.js-kanji-inspect');
    if (kanjiBtn) {
      openKanjiModal(kanjiBtn.dataset.kanji);
    }
  });

  const modal = $('kanji-modal');
  const closeBtn = $('kanji-modal-close');
  if (closeBtn) closeBtn.addEventListener('click', closeKanjiModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeKanjiModal();
    });
  }
}

function openKanjiModal(char) {
  const modal = $('kanji-modal');
  const body = $('kanji-modal-body');
  if (!modal || !body || !char) return;

  const info = KANJI_DATA[char];
  const allItems = getAllItems(state);
  const examples = allItems.filter((item) => item.jp && item.jp.includes(char)).slice(0, 6);

  const compHtml =
    info && info.c && info.c.length
      ? info.c
          .map((c) => {
            const hasDetail = !!KANJI_DATA[c] && c !== char;
            return hasDetail
              ? `<button type="button" class="kanji-comp-pill is-clickable js-kanji-inspect" data-kanji="${escapeHtml(c)}">${escapeHtml(c)}</button>`
              : `<span class="kanji-comp-pill">${escapeHtml(c)}</span>`;
          })
          .join('')
      : '<span class="setting-desc">Single standalone radical</span>';

  const radNamesHtml =
    info && info.r && info.r.length
      ? info.r.map((r) => `<span class="tag">${escapeHtml(r)}</span>`).join('')
      : '';

  const onHtml =
    info && info.on && info.on.length
      ? info.on.map((r) => `<span class="reading-pill on">${escapeHtml(r)}</span>`).join('')
      : '<span class="setting-desc">—</span>';

  const kunHtml =
    info && info.kun && info.kun.length
      ? info.kun.map((r) => `<span class="reading-pill kun">${escapeHtml(r)}</span>`).join('')
      : '<span class="setting-desc">—</span>';

  const examplesHtml = examples.length
    ? examples
        .map(
          (ex) => `
        <div class="kanji-example-row">
          <div>
            <div class="jp-text" style="font-weight:700; font-size:1rem;">
              ${renderRubyHtml(ex.jp, ex.kana, { showByDefault: true, interactive: true })}
              ${ex.isClassNote ? '<span class="tag tag-srs-familiar" style="margin-left:6px;">Class</span>' : ''}
            </div>
            <div class="setting-desc">${escapeHtml(ex.meaning)} · <span class="mono">${escapeHtml(ex.romaji)}</span></div>
          </div>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-ghost btn-sm js-km-speak" data-kana="${escapeHtml(getSpeakableText(ex))}" title="Listen">▶</button>
            <button type="button" class="btn btn-secondary btn-sm js-km-test" data-id="${escapeHtml(ex.id)}">Test</button>
          </div>
        </div>
      `
        )
        .join('')
    : '<p class="setting-desc">No matching cards in your deck yet.</p>';

  body.innerHTML = `
    <div class="kanji-modal-header">
      <div class="kanji-hero-glyph">${escapeHtml(char)}</div>
      <div class="kanji-hero-info">
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
          ${info && info.j ? `<span class="tag tag-tier">JLPT N${info.j}</span>` : ''}
          ${info && info.s ? `<span class="tag">${info.s} strokes</span>` : ''}
        </div>
        <h2 id="kanji-modal-title" class="kanji-modal-meanings">
          ${info && info.m && info.m.length ? escapeHtml(info.m.join(' · ')) : 'Kanji Details'}
        </h2>
      </div>
    </div>

    <div class="kanji-section">
      <div class="kanji-section-label">Readings</div>
      <div class="kanji-readings-grid">
        <div>
          <span class="kanji-sub-label">On'yomi (音読み)</span>
          <div class="reading-pill-row">${onHtml}</div>
        </div>
        <div>
          <span class="kanji-sub-label">Kun'yomi (訓読み)</span>
          <div class="reading-pill-row">${kunHtml}</div>
        </div>
      </div>
    </div>

    <div class="kanji-section">
      <div class="kanji-section-label">Radicals &amp; Visual Components</div>
      <div class="kanji-comp-row">${compHtml}</div>
      ${radNamesHtml ? `<div class="kanji-rad-names">${radNamesHtml}</div>` : ''}
    </div>

    <div class="kanji-section">
      <div class="kanji-section-label">In Your KAGI Deck (${examples.length})</div>
      <div class="kanji-examples-list">${examplesHtml}</div>
    </div>
  `;

  body.querySelectorAll('.js-km-speak').forEach((btn) => {
    btn.addEventListener('click', () => speakJapanese(btn.dataset.kana));
  });
  body.querySelectorAll('.js-km-test').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = allItems.find((i) => i.id === btn.dataset.id);
      if (!target) return;
      closeKanjiModal();
      switchView('study');
      loadNextStudyQuestion(target);
    });
  });

  modal.classList.remove('hidden');
}

function closeKanjiModal() {
  const modal = $('kanji-modal');
  if (modal) modal.classList.add('hidden');
}

// ============================================================================
// STUDY VIEW (CONTINUOUS ADAPTIVE TESTING)
// ============================================================================

function bindStudyControls() {
  document.querySelectorAll('[data-mode-filter]').forEach((pill) => {
    pill.addEventListener('click', () => {
      modeFilter = pill.dataset.modeFilter;
      document.querySelectorAll('[data-mode-filter]').forEach((p) => {
        p.classList.toggle('active', p === pill);
      });
      loadNextStudyQuestion();
    });
  });

  const clearFocusBtn = $('btn-clear-focus');
  if (clearFocusBtn) {
    clearFocusBtn.addEventListener('click', () => {
      studyFocus = null;
      renderStudyFocusBanner();
      loadNextStudyQuestion();
    });
  }
}

function loadNextStudyQuestion(specificItem = null) {
  questionAnswered = false;
  stopSpeechRecognition();
  renderStudyFocusBanner();

  const item =
    specificItem ||
    selectNextItem(state, {
      lastItemId,
      recentIds: recentStudyIds,
      focusWeakOnly: modeFilter === 'weak',
      focusClassOnly: modeFilter === 'class',
      filterFn: studyFocus ? studyFocus.filterFn : null
    });

  if (!item) return;
  lastItemId = item.id;
  pushRecent(recentStudyIds, item.id, 5);

  const forcedMode = ['mcq', 'typing', 'listening', 'dictation', 'speaking'].includes(modeFilter)
    ? modeFilter
    : null;
  currentQuestion = buildQuestion(item, state, forcedMode);
  renderQuestionCard($('study-question-card'), currentQuestion, {
    onAnswer: handleStudyAnswer,
    onNext: () => loadNextStudyQuestion()
  });

  if (state.prefs.autoAudio || currentQuestion.mode === 'listening' || currentQuestion.mode === 'dictation') {
    setTimeout(() => {
      if (currentView === 'study' && currentQuestion) {
        triggerSpeak(getSpeakableText(currentQuestion.item), false);
      }
    }, 180);
  }
}

function handleStudyAnswer(isCorrect, userResponseText) {
  if (questionAnswered || !currentQuestion) return;
  questionAnswered = true;
  stopSpeechRecognition();

  updateStreakOnAnswer();
  if (isCorrect) {
    state.stats.totalCorrect += 1;
  } else {
    logTodayMistake({
      id: currentQuestion.item.id,
      type: 'vocab',
      jp: currentQuestion.item.jp,
      reading: currentQuestion.item.kana,
      meaning: currentQuestion.item.meaning,
      userResponse: userResponseText
    });
  }

  const srsRec = recordAnswer(state, currentQuestion.item, isCorrect);
  saveState(state);
  renderHeaderAndStatus();

  playTone(isCorrect ? 'correct' : 'wrong', state.prefs.soundFx);
  renderFeedback($('study-question-card'), currentQuestion, isCorrect, srsRec, userResponseText, () =>
    loadNextStudyQuestion()
  );
}

// ============================================================================
// SHARED QUESTION CARD RENDERER (Used by Study & Daily Lock)
// ============================================================================

function getSpeakableText(item) {
  // Always prefer pure kana (Hiragana/Katakana) so ElevenLabs & browser TTS
  // never misdetect bare Kanji as Chinese and always use the exact Japanese reading.
  return (item && (item.kana || item.jp)) || '';
}

function triggerSpeak(text, slow = false) {
  const btns = document.querySelectorAll('.js-speak-btn, .js-listening-orb');
  speakJapanese(text, {
    slow,
    onStart: () => btns.forEach((b) => b.classList.add('speaking')),
    onEnd: () => btns.forEach((b) => b.classList.remove('speaking'))
  });
}

function renderQuestionCard(container, question, { onAnswer, onNext, headerPrefixHtml = '' }) {
  const { item, mode, instruction } = question;
  const rec = getItemRecord(state, item.id);
  const statusLabel = rec.status === 'new' ? 'New' : rec.status.charAt(0).toUpperCase() + rec.status.slice(1);
  const tierShort = (TIER_META[item.tier] && TIER_META[item.tier].short) || `Tier ${item.tier}`;

  // Determine whether to show ruby furigana / romaji hints on the prompt
  const hideReadings =
    mode === 'listening' ||
    mode === 'dictation' ||
    (mode === 'typing' && question.typingTarget === 'reading');
  const showRomajiHint = !hideReadings && state.prefs.showRomaji && item.romaji;
  const itemHasKanji = hasKanji(item.jp) && item.kana && item.kana !== item.jp;

  const subHintParts = [];
  if (showRomajiHint) subHintParts.push(`<span class="mono">${escapeHtml(item.romaji)}</span>`);
  if (!hideReadings && itemHasKanji && !state.prefs.showFurigana) {
    subHintParts.push(`<span class="furigana-hint-cue">Tap kanji to toggle furigana</span>`);
  }

  let promptBodyHtml = '';
  if (mode === 'listening' || mode === 'dictation') {
    promptBodyHtml = `
      <button type="button" class="listening-orb js-listening-orb" aria-label="Play Japanese audio">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
      </button>
      <div class="prompt-sub">Press <strong>R</strong> to replay · <strong>S</strong> for slow speed</div>
    `;
  } else if (mode === 'speaking') {
    promptBodyHtml = `
      <p class="prompt-japanese">${renderRubyHtml(item.jp, item.kana, { showByDefault: true, interactive: true })}</p>
      <div class="prompt-sub">
        <strong>${escapeHtml(item.meaning)}</strong>
        ${item.romaji ? ` · <span class="mono">${escapeHtml(item.romaji)}</span>` : ''}
      </div>
    `;
  } else {
    promptBodyHtml = `
      <p class="prompt-japanese">${renderRubyHtml(item.jp, item.kana, {
        showByDefault: !!state.prefs.showFurigana && !hideReadings,
        interactive: !hideReadings
      })}</p>
      <div class="prompt-sub">${subHintParts.join(' · ')}</div>
    `;
  }

  let interactionHtml = '';
  if (mode === 'typing' || mode === 'dictation') {
    const placeholder =
      mode === 'dictation'
        ? 'Type what you heard in kana, kanji, or romaji...'
        : question.typingTarget === 'reading'
        ? 'Type romaji or kana (e.g., mizu or みず)...'
        : 'Type the English meaning (e.g., goal)...';
    interactionHtml = `
      <form class="typing-form js-typing-form" autocomplete="off">
        <input type="text" class="typing-input js-typing-input" placeholder="${placeholder}" autocapitalize="none" spellcheck="false" required>
        <button type="submit" class="btn btn-primary">Check</button>
      </form>
      <div class="js-typing-nudge-slot"></div>
      <div class="typing-hint-row">
        <span>Press <strong>Enter</strong> to check</span>
        <button type="button" class="btn btn-ghost btn-sm js-dont-know-btn">I don't know yet</button>
      </div>
    `;
  } else if (mode === 'speaking') {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    interactionHtml = `
      <div class="speaking-panel">
        <div class="speaking-controls">
          ${
            SpeechRec
              ? `<button type="button" class="btn btn-primary speaking-mic-btn js-mic-btn">
                   <span aria-hidden="true">🎤</span>
                   <span class="js-mic-label">Tap &amp; Speak Japanese</span>
                 </button>`
              : `<div class="speaking-unsupported">Speech recognition isn't available in this browser — listen to the model, say it aloud, and self-grade below.</div>`
          }
          <button type="button" class="btn btn-secondary btn-sm js-speak-btn" data-slow="true">Listen Slow</button>
        </div>
        <div class="speaking-live js-speaking-live hidden">
          <div class="speaking-transcript-label">Heard:</div>
          <div class="speaking-transcript jp-text js-speaking-transcript">Listening...</div>
          <div class="speaking-score js-speaking-score"></div>
        </div>
        <div class="speaking-self-grade">
          <span class="setting-desc">Or self-check after shadowing:</span>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm js-speak-self-pass">✓ Said It Clearly</button>
            <button type="button" class="btn btn-ghost btn-sm js-speak-self-miss">Needs Practice</button>
          </div>
        </div>
      </div>
    `;
  } else {
    interactionHtml = `
      <div class="options-grid">
        ${question.options
          .map(
            (opt, idx) => `
          <button type="button" class="option-btn js-option-btn" data-opt-id="${escapeHtml(opt.id)}" data-opt-idx="${idx}">
            <span class="option-key">${idx + 1}</span>
            <span class="option-text">${escapeHtml(opt.label)}</span>
          </button>
        `
          )
          .join('')}
      </div>
    `;
  }

  const typingBadgeHtml =
    mode === 'typing'
      ? `<div class="prompt-target-badge ${question.typingTarget === 'reading' ? 'is-reading' : 'is-meaning'}">
          ${question.typingTarget === 'reading' ? 'Japanese Reading · Romaji or Kana' : 'English Meaning'}
        </div>`
      : mode === 'dictation'
      ? `<div class="prompt-target-badge is-reading">Listening Dictation · Type the Japanese</div>`
      : mode === 'speaking'
      ? `<div class="prompt-target-badge is-meaning">Speaking Shadowing · Say It Aloud</div>`
      : `<div class="prompt-instruction">${escapeHtml(instruction)}</div>`;

  container.classList.remove('enter');
  void container.offsetWidth;
  container.classList.add('enter');

  container.innerHTML = `
    ${headerPrefixHtml}
    <div class="question-meta">
      <div class="meta-tags">
        <span class="tag tag-tier">${escapeHtml(tierShort)}</span>
        <span class="tag tag-srs-${escapeHtml(rec.status)}">${escapeHtml(statusLabel)}</span>
        ${item.isClassNote ? '<span class="tag tag-srs-familiar">Class Note</span>' : ''}
        ${item.isCustom ? '<span class="tag">My Card</span>' : ''}
      </div>
      <div class="audio-controls">
        <button type="button" class="audio-btn js-speak-btn" data-slow="false" title="Listen in Japanese (R)">
          <span class="audio-play-icon" aria-hidden="true">▶</span><span>Listen</span>
        </button>
        <button type="button" class="audio-btn js-speak-btn" data-slow="true" title="Listen slowly (S)">
          <span>Slow</span>
        </button>
      </div>
    </div>

    <div class="prompt-area">
      ${typingBadgeHtml}
      ${promptBodyHtml}
    </div>

    <div class="interaction-area">
      ${interactionHtml}
    </div>

    <div class="js-feedback-slot"></div>
  `;

  // Wire audio buttons
  container.querySelectorAll('.js-speak-btn').forEach((btn) => {
    btn.addEventListener('click', () => triggerSpeak(getSpeakableText(item), btn.dataset.slow === 'true'));
  });
  const orb = container.querySelector('.js-listening-orb');
  if (orb) {
    orb.addEventListener('click', () => triggerSpeak(getSpeakableText(item), false));
  }

  // Wire MCQ / Listening options
  container.querySelectorAll('.js-option-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosenId = btn.dataset.optId;
      const isCorrect = chosenId === item.id;
      container.querySelectorAll('.js-option-btn').forEach((b) => {
        b.disabled = true;
        if (b.dataset.optId === item.id) b.classList.add('correct');
        else if (b === btn && !isCorrect) b.classList.add('wrong');
      });
      onAnswer(isCorrect, btn.querySelector('.option-text').textContent);
    });
  });

  // Wire Typing / Dictation form
  const form = container.querySelector('.js-typing-form');
  if (form) {
    const input = form.querySelector('.js-typing-input');
    const nudgeSlot = container.querySelector('.js-typing-nudge-slot');
    setTimeout(() => input.focus(), 40);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (input.disabled) return;
      const val = input.value.trim();
      if (!val) return;

      if (mode === 'typing') {
        // Smart guard: if user typed the right English meaning on a Reading prompt (or vice versa),
        // nudge them cleanly instead of marking them wrong!
        const wrongField = checkWrongFieldMatch(question, val);
        if (wrongField) {
          input.classList.remove('nudge');
          void input.offsetWidth;
          input.classList.add('nudge');
          if (nudgeSlot) {
            nudgeSlot.innerHTML = `<div class="typing-nudge">${
              wrongField === 'meaning'
                ? 'Right meaning! This prompt is asking for the <strong>Japanese reading</strong> (romaji or kana) — try typing how it sounds.'
                : 'Right reading! This prompt is asking for the <strong>English meaning</strong> — try typing what it means.'
            }</div>`;
          }
          input.select();
          return;
        }
      }

      if (nudgeSlot) nudgeSlot.innerHTML = '';
      const isCorrect =
        mode === 'dictation' ? checkDictationAnswer(question, val) : checkTypedAnswer(question, val);
      input.disabled = true;
      input.classList.remove('nudge');
      input.classList.add(isCorrect ? 'correct' : 'wrong');
      form.querySelector('button[type="submit"]').disabled = true;
      const dkBtn = container.querySelector('.js-dont-know-btn');
      if (dkBtn) dkBtn.disabled = true;
      onAnswer(isCorrect, val);
    });

    const dkBtn = container.querySelector('.js-dont-know-btn');
    if (dkBtn) {
      dkBtn.addEventListener('click', () => {
        if (input.disabled) return;
        input.disabled = true;
        input.classList.add('wrong');
        form.querySelector('button[type="submit"]').disabled = true;
        dkBtn.disabled = true;
        onAnswer(false, '(skipped)');
      });
    }
  }

  // Wire Speaking Shadowing controls
  if (mode === 'speaking') {
    let speakingDone = false;
    const micBtn = container.querySelector('.js-mic-btn');
    const micLabel = container.querySelector('.js-mic-label');
    const liveBox = container.querySelector('.js-speaking-live');
    const transcriptEl = container.querySelector('.js-speaking-transcript');
    const scoreEl = container.querySelector('.js-speaking-score');
    const passBtn = container.querySelector('.js-speak-self-pass');
    const missBtn = container.querySelector('.js-speak-self-miss');

    const lockSpeakingControls = () => {
      speakingDone = true;
      stopSpeechRecognition();
      if (micBtn) micBtn.disabled = true;
      if (passBtn) passBtn.disabled = true;
      if (missBtn) missBtn.disabled = true;
    };

    if (passBtn) {
      passBtn.addEventListener('click', () => {
        if (speakingDone) return;
        lockSpeakingControls();
        onAnswer(true, '(self-checked clear)');
      });
    }
    if (missBtn) {
      missBtn.addEventListener('click', () => {
        if (speakingDone) return;
        lockSpeakingControls();
        onAnswer(false, '(needs speaking practice)');
      });
    }

    if (micBtn) {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      micBtn.addEventListener('click', () => {
        if (speakingDone || !SpeechRec) return;
        if (activeRecognition) {
          stopSpeechRecognition();
          micBtn.classList.remove('is-recording');
          if (micLabel) micLabel.textContent = 'Tap & Speak Japanese';
          return;
        }

        stopSpeaking();
        const recObj = new SpeechRec();
        recObj.lang = 'ja-JP';
        recObj.interimResults = true;
        recObj.maxAlternatives = 3;
        activeRecognition = recObj;

        micBtn.classList.add('is-recording');
        if (micLabel) micLabel.textContent = 'Listening... Tap to stop';
        if (liveBox) liveBox.classList.remove('hidden');
        if (transcriptEl) transcriptEl.textContent = 'Listening (ja-JP)...';
        if (scoreEl) scoreEl.innerHTML = '';

        let finalTranscript = '';

        recObj.onresult = (event) => {
          let bestFinal = '';
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            if (res.isFinal) {
              // Pick highest-scoring alternative against target
              let topAlt = res[0].transcript;
              let topScore = -1;
              for (let a = 0; a < res.length; a++) {
                const candidate = res[a].transcript;
                const sc = scoreJapaneseSpeech(candidate, item).score;
                if (sc > topScore) {
                  topScore = sc;
                  topAlt = candidate;
                }
              }
              bestFinal += topAlt;
            } else {
              interim += res[0].transcript;
            }
          }
          if (bestFinal) finalTranscript = bestFinal;
          if (transcriptEl) transcriptEl.textContent = finalTranscript || interim || '...';
        };

        recObj.onerror = (ev) => {
          micBtn.classList.remove('is-recording');
          if (micLabel) micLabel.textContent = 'Try Speaking Again';
          if (transcriptEl) {
            transcriptEl.textContent =
              ev.error === 'not-allowed'
                ? 'Microphone access denied — use self-check below.'
                : `Mic error (${ev.error}) — try again or self-check below.`;
          }
          activeRecognition = null;
        };

        recObj.onend = () => {
          micBtn.classList.remove('is-recording');
          if (micLabel) micLabel.textContent = 'Tap & Speak Japanese';
          activeRecognition = null;
          if (speakingDone || !finalTranscript) return;

          const result = scoreJapaneseSpeech(finalTranscript, item);
          if (scoreEl) {
            scoreEl.innerHTML = `<span class="tag ${result.isPass ? 'tag-srs-mastered' : 'tag-srs-learning'}">Pronunciation Match: ${result.score}%</span>`;
          }
          lockSpeakingControls();
          onAnswer(result.isPass, `${result.transcript} (${result.score}%)`);
        };

        try {
          recObj.start();
        } catch {
          activeRecognition = null;
          micBtn.classList.remove('is-recording');
          if (micLabel) micLabel.textContent = 'Tap & Speak Japanese';
        }
      });
    }
  }
}

function renderFeedback(container, question, isCorrect, srsRec, userResponse, onNext) {
  const { item } = question;
  const slot = container.querySelector('.js-feedback-slot');
  if (!slot) return;

  // Reveal Japanese text in listening & dictation modes
  const orb = container.querySelector('.js-listening-orb');
  if (orb) {
    const promptArea = container.querySelector('.prompt-area');
    promptArea.innerHTML = `
      <div class="prompt-instruction">Spoken Japanese</div>
      <p class="prompt-japanese">${renderRubyHtml(item.jp, item.kana, { showByDefault: true, interactive: true })}</p>
      <div class="prompt-sub">
        <span class="mono">${escapeHtml(item.romaji)}</span>
      </div>
    `;
  }

  const nextReviewStr = formatNextReview(srsRec.intervalMins);
  const exampleHtml = item.exampleJp
    ? `
      <div class="feedback-example">
        <div class="feedback-example-jp">${escapeHtml(item.exampleJp)}</div>
        ${item.exampleEn ? `<div class="feedback-example-en">${escapeHtml(item.exampleEn)}</div>` : ''}
      </div>
    `
    : '';
  const kanjiChipsHtml = renderKanjiChipsHtml(item.jp, KANJI_DATA);

  slot.innerHTML = `
    <div class="feedback-panel ${isCorrect ? 'is-correct' : 'is-wrong'}">
      <div class="feedback-header">
        <span class="feedback-verdict">
          ${isCorrect ? '✓ Correct — locked in' : '✕ Not quite — we’ll re-test this soon'}
        </span>
      </div>
      <div class="feedback-detail">
        <strong class="jp-text">${renderRubyHtml(item.jp, item.kana, { showByDefault: true, interactive: true })}</strong>
        · <span class="mono">${escapeHtml(item.romaji)}</span> —
        <strong>${escapeHtml(item.meaning)}</strong>
      </div>
      ${exampleHtml}
      ${item.note ? `<div class="feedback-note">${escapeHtml(item.note)}</div>` : ''}
      ${kanjiChipsHtml}
      <div class="feedback-footer">
        <span class="srs-schedule-info">SRS: ${escapeHtml(nextReviewStr)}</span>
        <button type="button" class="btn btn-primary btn-sm js-next-btn">Next Question ↵</button>
      </div>
    </div>
  `;

  const nextBtn = slot.querySelector('.js-next-btn');
  nextBtn.addEventListener('click', onNext);
  nextBtn.focus();
}

// ============================================================================
// DAILY LOCK CHALLENGE (5-Question Unlock Gate)
// ============================================================================

function renderDailyLockView() {
  const container = $('daily-container');
  const today = getTodayKey();

  if (state.stats.dailyUnlockedDate === today) {
    container.innerHTML = `
      <div class="daily-lock-card">
        <div class="hanko-seal unlocked" aria-hidden="true">
          <span class="kanji-mark">開</span>
        </div>
        <h2 class="lock-title">Today's Japanese Lock is Open</h2>
        <p class="lock-subtitle">
          Well done, ${escapeHtml(state.profile.ownerName || 'friend')}! You unlocked today's seal and kept your
          <strong>${state.stats.streak}-day streak</strong> alive.
        </p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button type="button" id="btn-daily-continue-study" class="btn btn-primary">Keep Testing Me</button>
          <button type="button" id="btn-daily-replay" class="btn btn-secondary">Do Another 5-Card Lock Run</button>
        </div>
      </div>
    `;
    $('btn-daily-continue-study').addEventListener('click', () => switchView('study'));
    $('btn-daily-replay').addEventListener('click', () => startDailyLockSession());
    return;
  }

  startDailyLockSession();
}

function startDailyLockSession() {
  dailyQueue = buildDailyLockSet(state);
  dailyIndex = 0;
  dailyPassedCount = 0;
  loadDailyQuestion();
}

function loadDailyQuestion() {
  const container = $('daily-container');
  if (dailyPassedCount >= 5 || !dailyQueue.length) {
    markDailyLockUnlocked();
    renderHeaderAndStatus();
    renderDailyLockView();
    return;
  }

  dailyAnswered = false;
  const item = dailyQueue[dailyIndex % dailyQueue.length];
  dailyCurrentQuestion = buildQuestion(item, state);

  const pipsHtml = `
    <div style="text-align:center; margin-bottom:18px;">
      <div style="font-size:0.8rem; font-weight:700; letter-spacing:0.06em; text-transform:uppercase; color:var(--brass); margin-bottom:10px;">
        Daily Lock Gate · ${dailyPassedCount} / 5 Seals Unlocked
      </div>
      <div class="lock-progress-pips">
        ${[0, 1, 2, 3, 4]
          .map((i) => {
            const cls = i < dailyPassedCount ? 'done' : i === dailyPassedCount ? 'current' : '';
            return `<span class="lock-pip ${cls}"></span>`;
          })
          .join('')}
      </div>
    </div>
  `;

  container.innerHTML = `<article id="daily-question-card" class="question-card"></article>`;
  const card = $('daily-question-card');

  renderQuestionCard(card, dailyCurrentQuestion, {
    headerPrefixHtml: pipsHtml,
    onAnswer: (isCorrect, userResponse) => {
      if (dailyAnswered) return;
      dailyAnswered = true;

      updateStreakOnAnswer();
      if (isCorrect) {
        state.stats.totalCorrect += 1;
        dailyPassedCount += 1;
        dailyQueue.splice(dailyIndex % dailyQueue.length, 1);
      } else {
        logTodayMistake({
          id: dailyCurrentQuestion.item.id,
          type: 'vocab',
          jp: dailyCurrentQuestion.item.jp,
          reading: dailyCurrentQuestion.item.kana,
          meaning: dailyCurrentQuestion.item.meaning,
          userResponse
        });
        // Re-queue missed item so you master it before unlocking today's seal
        dailyIndex += 1;
      }

      const srsRec = recordAnswer(state, dailyCurrentQuestion.item, isCorrect);
      saveState(state);
      renderHeaderAndStatus();
      playTone(isCorrect ? 'correct' : 'wrong', state.prefs.soundFx);

      renderFeedback(card, dailyCurrentQuestion, isCorrect, srsRec, userResponse, () => {
        loadDailyQuestion();
      });
    },
    onNext: () => loadDailyQuestion()
  });

  if (state.prefs.autoAudio || dailyCurrentQuestion.mode === 'listening') {
    setTimeout(() => {
      if (currentView === 'daily' && dailyCurrentQuestion) {
        triggerSpeak(getSpeakableText(dailyCurrentQuestion.item), false);
      }
    }, 180);
  }
}

// ============================================================================
// GRAMMAR & SENTENCE STRUCTURING
// ============================================================================

function bindGrammarControls() {
  document.querySelectorAll('[data-grammar-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      grammarMode = btn.dataset.grammarMode;
      document.querySelectorAll('[data-grammar-mode]').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderGrammarView();
    });
  });

  const srsToggle = $('btn-grammar-srs-toggle');
  if (srsToggle) {
    srsToggle.addEventListener('click', () => {
      grammarDueFirst = !grammarDueFirst;
      srsToggle.classList.toggle('active', grammarDueFirst);
      srsToggle.textContent = grammarDueFirst ? 'SRS Queue: On' : 'SRS Queue: Sequential';
      renderGrammarView();
    });
  }

  const lvlSelect = $('grammar-level-filter');
  if (lvlSelect) {
    lvlSelect.addEventListener('change', (e) => {
      grammarLevelFilter = e.target.value;
      builderIndex = 0;
      blockIndex = 0;
      drillIndex = 0;
      lastBuilderId = null;
      lastBlockId = null;
      lastDrillId = null;
      renderGrammarView();
    });
  }
}

function getFilteredGrammarList(list) {
  if (grammarLevelFilter === 'all') return list;
  const filtered = list.filter((x) => x.level === grammarLevelFilter);
  return filtered.length ? filtered : list;
}

function renderGrammarView() {
  const srsToggle = $('btn-grammar-srs-toggle');
  if (srsToggle) {
    srsToggle.classList.toggle('active', grammarDueFirst);
    srsToggle.textContent = grammarDueFirst ? 'SRS Queue: On' : 'SRS Queue: Sequential';
  }
  if (grammarMode === 'builder') {
    renderSentenceBuilder();
  } else if (grammarMode === 'blocks') {
    renderPhraseBlockBuilder();
  } else if (grammarMode === 'drill') {
    renderGrammarDrill();
  } else if (grammarMode === 'conjugation') {
    renderConjugationQuiz();
  } else {
    renderGrammarBlueprint();
  }
}

function renderPhraseBlockBuilder(specificId = null) {
  const stage = $('grammar-stage');
  const levelPool = getFilteredGrammarList(PHRASE_BLOCK_DECK);
  let pool = levelPool;
  if (blockGroupFilter !== 'all') {
    const byGroup = levelPool.filter((x) => x.attachGroup === blockGroupFilter);
    if (byGroup.length) pool = byGroup;
  }

  const item = specificId
    ? PHRASE_BLOCK_DECK.find((x) => x.id === specificId) || pool[0]
    : grammarDueFirst
    ? selectNextGrammarItem(state, pool, {
        lastId: lastBlockId,
        recentIds: recentGrammarIds,
        recentGroupKeys: recentGrammarGroups,
        dueFirst: true
      })
    : pool[blockIndex % pool.length];
  if (!item) return;
  lastBlockId = item.id;
  pushRecent(recentGrammarIds, item.id, 5);
  pushRecent(recentGrammarGroups, item.patternId, 2);

  const gRec = getGrammarRecord(state, item.id);
  const gStatusLabel = gRec.status === 'new' ? 'New' : gRec.status.charAt(0).toUpperCase() + gRec.status.slice(1);
  const dueBlocksCount = getDueGrammarItems(state, pool).length;

  const verbFormChoices = [...item.verbFormOptions].sort(() => Math.random() - 0.5);
  const blockChoices = [...item.blockOptions].sort(() => Math.random() - 0.5);

  let step = 1; // 1 = pick verb form, 2 = pick phrase block
  let chosenVerb = null; // { key, jp, kana, label }
  let chosenBlock = null; // string
  let answered = false;

  const groupPillsHtml = PHRASE_BLOCK_GROUPS.map((g) => {
    const count = g.id === 'all' ? levelPool.length : levelPool.filter((x) => x.attachGroup === g.id).length;
    if (g.id !== 'all' && count === 0) return '';
    return `<button type="button" class="mode-pill ${blockGroupFilter === g.id ? 'active' : ''}" data-pb-group="${g.id}">${escapeHtml(g.label)} (${count})</button>`;
  }).join('');

  stage.innerHTML = `
    <div class="conj-filters">
      <div class="mode-pills" role="group" aria-label="Phrase block attachment form">
        ${groupPillsHtml}
      </div>
    </div>

    <article class="question-card enter">
      <div class="question-meta">
        <div class="meta-tags">
          <span class="tag tag-tier">${escapeHtml(item.level)}</span>
          <span class="tag tag-srs-${escapeHtml(gRec.status)}">${escapeHtml(gStatusLabel)}</span>
          <span class="tag">Phrase Block</span>
          ${item.isClassNote ? '<span class="tag tag-srs-familiar">Class Note</span>' : ''}
          ${dueBlocksCount ? `<span class="tag">${dueBlocksCount} due</span>` : ''}
        </div>
        <div class="audio-controls">
          <button type="button" class="audio-btn js-pb-speak-base" title="Hear dictionary form">
            <span class="audio-play-icon" aria-hidden="true">▶</span><span>Base</span>
          </button>
        </div>
      </div>

      <div class="prompt-area" style="padding-bottom:14px;">
        <div class="prompt-instruction">Build the Japanese phrase block</div>
        <p class="sentence-prompt-en" style="margin-bottom:6px;">${escapeHtml(item.en)}</p>
        <div class="pb-base-chip">
          <span class="pb-base-verb">
            ${renderRubyHtml(item.baseJp, item.baseKana, { showByDefault: !!state.prefs.showFurigana, interactive: true })}
          </span>
          <span>(${escapeHtml(item.baseEn)})</span>
        </div>

        <div class="pb-equation" aria-label="Phrase block builder">
          <button type="button" id="pb-slot-1" class="pb-slot is-active" title="Step 1: Connecting word form">
            <span class="pb-slot-caption">1 · Word Form</span>
            <span class="pb-slot-val">?</span>
          </button>
          <span class="pb-plus" aria-hidden="true">+</span>
          <button type="button" id="pb-slot-2" class="pb-slot" title="Step 2: Phrase block">
            <span class="pb-slot-caption">2 · Phrase Block</span>
            <span class="pb-slot-val">?</span>
          </button>
        </div>
      </div>

      <div id="pb-step-area" class="interaction-area"></div>
      <div id="pb-feedback"></div>
    </article>
  `;

  const slot1El = $('pb-slot-1');
  const slot2El = $('pb-slot-2');
  const stepAreaEl = $('pb-step-area');
  const feedbackEl = $('pb-feedback');

  stage.querySelectorAll('[data-pb-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      blockGroupFilter = btn.dataset.pbGroup;
      blockIndex = 0;
      lastBlockId = null;
      renderPhraseBlockBuilder();
    });
  });

  stage.querySelector('.js-pb-speak-base').addEventListener('click', () => {
    speakJapanese(item.baseKana, { slow: false });
  });

  slot1El.addEventListener('click', () => {
    if (answered || step === 1) return;
    playTone('click', state.prefs.soundFx);
    step = 1;
    chosenVerb = null;
    redrawStep();
  });

  function updateSlots() {
    slot1El.className = 'pb-slot';
    slot2El.className = 'pb-slot';

    if (answered) {
      slot1El.disabled = true;
      slot2El.disabled = true;
      const verbOk = chosenVerb && chosenVerb.jp === item.verbFormJp;
      const blockOk = chosenBlock === item.blockJp;
      slot1El.classList.add(verbOk ? 'is-correct' : 'is-wrong');
      slot2El.classList.add(blockOk ? 'is-correct' : 'is-wrong');
      slot1El.querySelector('.pb-slot-val').textContent = chosenVerb ? chosenVerb.jp : item.verbFormJp;
      slot2El.querySelector('.pb-slot-val').textContent = chosenBlock || item.blockJp;
      return;
    }

    if (step === 1) {
      slot1El.classList.add('is-active');
      slot1El.querySelector('.pb-slot-val').textContent = '?';
      slot2El.querySelector('.pb-slot-val').textContent = '?';
    } else {
      slot1El.classList.add('is-filled');
      slot1El.querySelector('.pb-slot-val').textContent = chosenVerb.jp;
      slot2El.classList.add('is-active');
      slot2El.querySelector('.pb-slot-val').textContent = '?';
    }
  }

  function redrawStep() {
    updateSlots();
    if (answered) {
      stepAreaEl.innerHTML = '';
      return;
    }

    if (step === 1) {
      stepAreaEl.innerHTML = `
        <div class="pb-step-bar">
          <span class="pb-step-title">Step 1 of 2 · Choose the connecting word form</span>
          <button type="button" class="btn btn-ghost btn-sm js-pb-skip">Show Answer</button>
        </div>
        <div class="options-grid">
          ${verbFormChoices
            .map(
              (opt, idx) => `
            <button type="button" class="option-btn js-pb-opt" data-opt-idx="${idx}" data-step="1">
              <span class="option-key">${idx + 1}</span>
              <span class="option-text jp-text">${escapeHtml(opt.jp)}</span>
            </button>
          `
            )
            .join('')}
        </div>
      `;

      stepAreaEl.querySelectorAll('.js-pb-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (answered) return;
          playTone('click', state.prefs.soundFx);
          chosenVerb = verbFormChoices[parseInt(btn.dataset.optIdx, 10)];
          step = 2;
          redrawStep();
        });
      });
    } else {
      stepAreaEl.innerHTML = `
        <div class="pb-step-bar">
          <span class="pb-step-title">Step 2 of 2 · Attach the phrase block to 「${escapeHtml(chosenVerb.jp)}」</span>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-ghost btn-sm js-pb-back">← Change Form</button>
            <button type="button" class="btn btn-ghost btn-sm js-pb-skip">Show Answer</button>
          </div>
        </div>
        <div class="options-grid">
          ${blockChoices
            .map(
              (blk, idx) => `
            <button type="button" class="option-btn js-pb-opt" data-opt-idx="${idx}" data-step="2">
              <span class="option-key">${idx + 1}</span>
              <span class="option-text jp-text">${escapeHtml(blk)}</span>
            </button>
          `
            )
            .join('')}
        </div>
      `;

      stepAreaEl.querySelector('.js-pb-back').addEventListener('click', () => {
        if (answered) return;
        playTone('click', state.prefs.soundFx);
        step = 1;
        chosenVerb = null;
        redrawStep();
      });

      stepAreaEl.querySelectorAll('.js-pb-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (answered) return;
          chosenBlock = blockChoices[parseInt(btn.dataset.optIdx, 10)];
          const isCorrect = chosenVerb.jp === item.verbFormJp && chosenBlock === item.blockJp;
          finishPhraseBlock(isCorrect, `${chosenVerb.jp}${chosenBlock}`);
        });
      });
    }

    const skipBtn = stepAreaEl.querySelector('.js-pb-skip');
    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        if (answered) return;
        finishPhraseBlock(false, '(shown answer)');
      });
    }
  }

  function finishPhraseBlock(isCorrect, userBuilt = '') {
    if (answered) return;
    answered = true;
    redrawStep();

    const verbOk = chosenVerb && chosenVerb.jp === item.verbFormJp;
    const blockOk = chosenBlock === item.blockJp;

    let verdictText = '✓ Natural Japanese phrase block!';
    if (!isCorrect) {
      if (blockOk && !verbOk) {
        verdictText = `✕ Right block (${item.blockJp}), but it attaches to the ${item.attachLabel} (${item.verbFormJp})!`;
      } else if (verbOk && !blockOk) {
        verdictText = `✕ Right verb form (${item.verbFormJp}), but "${item.en}" uses ${item.blockJp}!`;
      } else {
        verdictText = '✕ Here is how this phrase block snaps together:';
      }
    }

    updateStreakOnAnswer();
    if (isCorrect) {
      state.stats.totalCorrect += 1;
    } else {
      logTodayMistake({
        id: item.id,
        type: 'grammar',
        jp: item.fullJp,
        reading: item.fullKana,
        meaning: `${item.formula} — ${item.en}`,
        userResponse: userBuilt || '(shown answer)'
      });
    }
    const nextRec = recordGrammarAnswer(state, item.id, isCorrect);
    saveState(state);
    renderHeaderAndStatus();

    playTone(isCorrect ? 'correct' : 'wrong', state.prefs.soundFx);
    if (state.prefs.autoAudio) {
      setTimeout(() => speakJapanese(item.fullKana, { slow: false }), 220);
    }

    const siblingsHtml = item.siblings.length
      ? `
        <div class="pb-siblings-box">
          <div class="pb-siblings-label">Same block, other verbs (tap to hear)</div>
          <div class="pb-siblings-list">
            ${item.siblings
              .map(
                (s) => `
              <button type="button" class="pb-sibling-chip js-pb-sibling" data-kana="${escapeHtml(s.kana)}">
                <span class="jp-text" style="font-weight:700;">${escapeHtml(s.jp)}</span>
                <span class="pb-sibling-en">${escapeHtml(s.en)}</span>
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      `
      : '';

    const kanjiChipsHtml = renderKanjiChipsHtml(item.fullJp, KANJI_DATA);

    feedbackEl.innerHTML = `
      <div class="feedback-panel ${isCorrect ? 'is-correct' : 'is-wrong'}">
        <div class="feedback-header">
          <span class="feedback-verdict">${escapeHtml(verdictText)}</span>
        </div>
        <div class="feedback-detail jp-text" style="font-size:1.25rem; font-weight:700;">
          ${escapeHtml(item.verbFormJp)}<span style="color:var(--vermilion);">${escapeHtml(item.blockJp)}</span>
          <span style="font-size:0.9rem; font-weight:500; color:var(--ink-secondary); margin-left:8px;">(${escapeHtml(item.fullKana)})</span>
        </div>
        <div class="structure-strip">${escapeHtml(item.formula)}</div>
        <div class="feedback-note">${escapeHtml(item.explanation)}</div>
        ${siblingsHtml}
        <div class="pb-context-box">
          <div>
            <div class="pb-context-jp">${escapeHtml(item.sentenceJp)}</div>
            <div class="pb-context-en">${escapeHtml(item.sentenceEn)}</div>
          </div>
          <button type="button" class="audio-btn js-pb-speak-sentence">
            <span class="audio-play-icon" aria-hidden="true">▶</span><span>Sentence</span>
          </button>
        </div>
        ${kanjiChipsHtml}
        <div class="feedback-footer">
          <span class="srs-schedule-info">Grammar SRS: ${escapeHtml(formatNextReview(nextRec.intervalMins))}</span>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm js-pb-replay"><span class="audio-play-icon" aria-hidden="true">▶</span><span>Hear Phrase</span></button>
            <button type="button" class="btn btn-primary btn-sm js-pb-next">Next Block ↵</button>
          </div>
        </div>
      </div>
    `;

    feedbackEl.querySelectorAll('.js-pb-sibling').forEach((btn) => {
      btn.addEventListener('click', () => {
        speakJapanese(btn.dataset.kana, { slow: false });
      });
    });

    feedbackEl.querySelector('.js-pb-speak-sentence').addEventListener('click', () => {
      speakJapanese(item.sentenceKana, { slow: false });
    });

    feedbackEl.querySelector('.js-pb-replay').addEventListener('click', () => {
      speakJapanese(item.fullKana, { slow: false });
    });

    const nextBtn = feedbackEl.querySelector('.js-pb-next');
    nextBtn.addEventListener('click', () => {
      blockIndex += 1;
      renderPhraseBlockBuilder();
    });
    nextBtn.focus();
  }

  redrawStep();
}

function renderSentenceBuilder(specificId = null) {
  const stage = $('grammar-stage');
  const pool = getFilteredGrammarList(SENTENCE_BUILDERS);
  const item = specificId
    ? SENTENCE_BUILDERS.find((x) => x.id === specificId) || pool[0]
    : grammarDueFirst
    ? selectNextGrammarItem(state, pool, {
        lastId: lastBuilderId,
        recentIds: recentGrammarIds,
        recentGroupKeys: recentGrammarGroups,
        dueFirst: true
      })
    : pool[builderIndex % pool.length];
  if (!item) return;
  lastBuilderId = item.id;
  pushRecent(recentGrammarIds, item.id, 5);
  pushRecent(recentGrammarGroups, item.grammarPoint, 2);

  const gRec = getGrammarRecord(state, item.id);
  const gStatusLabel = gRec.status === 'new' ? 'New' : gRec.status.charAt(0).toUpperCase() + gRec.status.slice(1);
  const dueBuildersCount = getDueGrammarItems(state, pool).length;

  // Create shuffled tiles with unique indices
  const shuffled = item.chunks
    .map((text, origIdx) => ({ text, origIdx }))
    .sort(() => Math.random() - 0.5);

  // Ensure it doesn't accidentally start in exact solved order
  if (shuffled.length > 1 && shuffled.every((t, i) => t.origIdx === i)) {
    [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
  }

  let placed = []; // array of indices into `shuffled`
  let checked = false;

  stage.innerHTML = `
    <article class="question-card enter">
      <div class="question-meta">
        <div class="meta-tags">
          <span class="tag tag-tier">${escapeHtml(item.level)}</span>
          <span class="tag tag-srs-${escapeHtml(gRec.status)}">${escapeHtml(gStatusLabel)}</span>
          <span class="tag tag-srs-familiar">${escapeHtml(item.grammarPoint)}</span>
          ${dueBuildersCount ? `<span class="tag">${dueBuildersCount} due</span>` : ''}
        </div>
        <div class="audio-controls">
          <button type="button" class="audio-btn js-sb-speak" data-slow="false">
            <span class="audio-play-icon" aria-hidden="true">▶</span><span>Listen</span>
          </button>
          <button type="button" class="audio-btn js-sb-speak" data-slow="true"><span>Slow</span></button>
        </div>
      </div>

      <div class="prompt-area" style="padding-bottom:18px;">
        <div class="prompt-instruction">Build the Japanese sentence in order</div>
        <p class="sentence-prompt-en">${escapeHtml(item.en)}</p>
      </div>

      <div id="sb-tray" class="sentence-tray" aria-label="Your assembled Japanese sentence">
        <span class="tray-placeholder">Tap blocks below to assemble the Japanese sentence...</span>
      </div>

      <div id="sb-bank" class="tile-bank"></div>

      <div class="builder-actions">
        <button type="button" id="sb-clear-btn" class="btn btn-ghost btn-sm">Clear</button>
        <div style="display:flex; gap:8px;">
          <button type="button" id="sb-skip-btn" class="btn btn-secondary btn-sm">Show Answer</button>
          <button type="button" id="sb-check-btn" class="btn btn-primary btn-sm" disabled>Check Order</button>
        </div>
      </div>

      <div id="sb-feedback"></div>
    </article>
  `;

  const trayEl = $('sb-tray');
  const bankEl = $('sb-bank');
  const checkBtn = $('sb-check-btn');
  const clearBtn = $('sb-clear-btn');
  const skipBtn = $('sb-skip-btn');
  const feedbackEl = $('sb-feedback');

  stage.querySelectorAll('.js-sb-speak').forEach((btn) => {
    btn.addEventListener('click', () => {
      speakJapanese(item.kanaSentence, { slow: btn.dataset.slow === 'true' });
    });
  });

  function redrawTiles() {
    if (!placed.length) {
      trayEl.innerHTML = `<span class="tray-placeholder">Tap blocks below to assemble the Japanese sentence...</span>`;
    } else {
      trayEl.innerHTML = placed
        .map(
          (bankIdx, pos) =>
            `<button type="button" class="word-tile placed" data-pos="${pos}" ${checked ? 'disabled' : ''}>${escapeHtml(shuffled[bankIdx].text)}</button>`
        )
        .join('');
      trayEl.querySelectorAll('.word-tile').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (checked) return;
          playTone('click', state.prefs.soundFx);
          placed.splice(parseInt(btn.dataset.pos, 10), 1);
          redrawTiles();
        });
      });
    }

    bankEl.innerHTML = shuffled
      .map((tile, idx) => {
        const isUsed = placed.includes(idx);
        return `<button type="button" class="word-tile ${isUsed ? 'used' : ''}" data-bank-idx="${idx}" ${isUsed || checked ? 'disabled' : ''}>${escapeHtml(tile.text)}</button>`;
      })
      .join('');

    bankEl.querySelectorAll('.word-tile').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (checked) return;
        playTone('click', state.prefs.soundFx);
        placed.push(parseInt(btn.dataset.bankIdx, 10));
        redrawTiles();
      });
    });

    checkBtn.disabled = checked || placed.length !== shuffled.length;
  }

  function finishBuilder(isCorrect, userBuilt = '') {
    checked = true;
    trayEl.classList.add(isCorrect ? 'correct' : 'wrong');
    checkBtn.disabled = true;
    clearBtn.disabled = true;
    skipBtn.disabled = true;
    redrawTiles();

    const fullSentence = item.chunks.join('');
    updateStreakOnAnswer();
    if (isCorrect) {
      state.stats.totalCorrect += 1;
    } else {
      logTodayMistake({
        id: item.id,
        type: 'grammar',
        jp: fullSentence,
        reading: item.kanaSentence,
        meaning: `${item.grammarPoint}: ${item.en}`,
        userResponse: userBuilt || '(shown answer)'
      });
    }
    const nextRec = recordGrammarAnswer(state, item.id, isCorrect);
    saveState(state);
    renderHeaderAndStatus();

    playTone(isCorrect ? 'correct' : 'wrong', state.prefs.soundFx);
    if (state.prefs.autoAudio) {
      setTimeout(() => speakJapanese(item.kanaSentence, { slow: false }), 220);
    }

    const kanjiChipsHtml = renderKanjiChipsHtml(fullSentence, KANJI_DATA);

    feedbackEl.innerHTML = `
      <div class="feedback-panel ${isCorrect ? 'is-correct' : 'is-wrong'}">
        <div class="feedback-header">
          <span class="feedback-verdict">${isCorrect ? '✓ Natural Japanese word order!' : '✕ Here is the natural Japanese order:'}</span>
        </div>
        <div class="feedback-detail jp-text" style="font-size:1.1rem; font-weight:700;">
          ${escapeHtml(fullSentence)}
        </div>
        <div class="structure-strip">${escapeHtml(item.structure)}</div>
        <div class="feedback-note">${escapeHtml(item.explanation)}</div>
        ${kanjiChipsHtml}
        <div class="feedback-footer">
          <span class="srs-schedule-info">Grammar SRS: ${escapeHtml(formatNextReview(nextRec.intervalMins))}</span>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm js-sb-replay"><span class="audio-play-icon" aria-hidden="true">▶</span><span>Hear Sentence</span></button>
            <button type="button" class="btn btn-primary btn-sm js-sb-next">Next Sentence ↵</button>
          </div>
        </div>
      </div>
    `;

    feedbackEl.querySelector('.js-sb-replay').addEventListener('click', () => {
      speakJapanese(item.kanaSentence, { slow: false });
    });
    const nextBtn = feedbackEl.querySelector('.js-sb-next');
    nextBtn.addEventListener('click', () => {
      builderIndex += 1;
      renderSentenceBuilder();
    });
    nextBtn.focus();
  }

  clearBtn.addEventListener('click', () => {
    if (checked) return;
    placed = [];
    redrawTiles();
  });

  skipBtn.addEventListener('click', () => {
    if (checked) return;
    finishBuilder(false, '(skipped)');
  });

  checkBtn.addEventListener('click', () => {
    if (checked || placed.length !== shuffled.length) return;
    const built = placed.map((i) => shuffled[i].text).join('');
    const target = item.chunks.join('');
    finishBuilder(built === target, built);
  });

  redrawTiles();
}

function renderGrammarDrill(specificId = null) {
  const stage = $('grammar-stage');
  const pool = getFilteredGrammarList(GRAMMAR_DRILLS);
  const item = specificId
    ? GRAMMAR_DRILLS.find((x) => x.id === specificId) || pool[0]
    : grammarDueFirst
    ? selectNextGrammarItem(state, pool, {
        lastId: lastDrillId,
        recentIds: recentGrammarIds,
        recentGroupKeys: recentGrammarGroups,
        dueFirst: true
      })
    : pool[drillIndex % pool.length];
  if (!item) return;
  lastDrillId = item.id;
  pushRecent(recentGrammarIds, item.id, 5);
  pushRecent(recentGrammarGroups, item.grammarPoint, 2);

  const gRec = getGrammarRecord(state, item.id);
  const gStatusLabel = gRec.status === 'new' ? 'New' : gRec.status.charAt(0).toUpperCase() + gRec.status.slice(1);
  const dueDrillsCount = getDueGrammarItems(state, pool).length;
  const options = [...item.options].sort(() => Math.random() - 0.5);
  let answered = false;

  stage.innerHTML = `
    <article class="question-card enter">
      <div class="question-meta">
        <div class="meta-tags">
          <span class="tag tag-tier">${escapeHtml(item.level)}</span>
          <span class="tag tag-srs-${escapeHtml(gRec.status)}">${escapeHtml(gStatusLabel)}</span>
          <span class="tag tag-srs-familiar">${escapeHtml(item.grammarPoint)}</span>
          ${dueDrillsCount ? `<span class="tag">${dueDrillsCount} due</span>` : ''}
        </div>
        <div class="audio-controls">
          <button type="button" class="audio-btn js-gd-speak" data-slow="false">
            <span class="audio-play-icon" aria-hidden="true">▶</span><span>Listen</span>
          </button>
          <button type="button" class="audio-btn js-gd-speak" data-slow="true"><span>Slow</span></button>
        </div>
      </div>

      <div class="prompt-area">
        <div class="prompt-instruction">Choose the correct particle or grammar form</div>
        <p class="drill-sentence">
          ${escapeHtml(item.before)}<span id="gd-blank" class="drill-blank">___</span>${escapeHtml(item.after)}
        </p>
        <div class="prompt-sub">${escapeHtml(item.en)}</div>
      </div>

      <div class="options-grid">
        ${options
          .map(
            (opt, idx) => `
          <button type="button" class="option-btn js-gd-opt" data-val="${escapeHtml(opt)}">
            <span class="option-key">${idx + 1}</span>
            <span class="option-text jp-text">${escapeHtml(opt)}</span>
          </button>
        `
          )
          .join('')}
      </div>

      <div id="gd-feedback"></div>
    </article>
  `;

  stage.querySelectorAll('.js-gd-speak').forEach((btn) => {
    btn.addEventListener('click', () => {
      speakJapanese(item.kanaSentence, { slow: btn.dataset.slow === 'true' });
    });
  });

  stage.querySelectorAll('.js-gd-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      const val = btn.dataset.val;
      const isCorrect = val === item.answer;

      const blank = $('gd-blank');
      blank.textContent = item.answer;
      if (isCorrect) blank.classList.add('filled-correct');

      stage.querySelectorAll('.js-gd-opt').forEach((b) => {
        b.disabled = true;
        if (b.dataset.val === item.answer) b.classList.add('correct');
        else if (b === btn && !isCorrect) b.classList.add('wrong');
      });

      const fullSentence = item.before + item.answer + item.after;
      updateStreakOnAnswer();
      if (isCorrect) {
        state.stats.totalCorrect += 1;
      } else {
        logTodayMistake({
          id: item.id,
          type: 'grammar',
          jp: fullSentence,
          reading: item.kanaSentence,
          meaning: `${item.grammarPoint}: ${item.en}`,
          userResponse: val
        });
      }
      const nextRec = recordGrammarAnswer(state, item.id, isCorrect);
      saveState(state);
      renderHeaderAndStatus();

      playTone(isCorrect ? 'correct' : 'wrong', state.prefs.soundFx);
      if (state.prefs.autoAudio) {
        setTimeout(() => speakJapanese(item.kanaSentence, { slow: false }), 220);
      }

      const kanjiChipsHtml = renderKanjiChipsHtml(fullSentence, KANJI_DATA);

      const fb = $('gd-feedback');
      fb.innerHTML = `
        <div class="feedback-panel ${isCorrect ? 'is-correct' : 'is-wrong'}">
          <div class="feedback-header">
            <span class="feedback-verdict">${isCorrect ? '✓ Spot on!' : `✕ Correct answer: ${escapeHtml(item.answer)}`}</span>
          </div>
          <div class="feedback-detail jp-text" style="font-size:1.05rem; font-weight:700;">
            ${escapeHtml(fullSentence)}
          </div>
          <div class="feedback-note">${escapeHtml(item.explanation)}</div>
          ${kanjiChipsHtml}
          <div class="feedback-footer">
            <span class="srs-schedule-info">Grammar SRS: ${escapeHtml(formatNextReview(nextRec.intervalMins))}</span>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm js-gd-replay"><span class="audio-play-icon" aria-hidden="true">▶</span><span>Hear Sentence</span></button>
              <button type="button" class="btn btn-primary btn-sm js-gd-next">Next Drill ↵</button>
            </div>
          </div>
        </div>
      `;

      fb.querySelector('.js-gd-replay').addEventListener('click', () => {
        speakJapanese(item.kanaSentence, { slow: false });
      });
      const nextBtn = fb.querySelector('.js-gd-next');
      nextBtn.addEventListener('click', () => {
        drillIndex += 1;
        renderGrammarDrill();
      });
      nextBtn.focus();
    });
  });
}

function renderConjugationQuiz(specificId = null) {
  const stage = $('grammar-stage');
  let pool = getFilteredGrammarList(CONJUGATION_DECK);
  if (conjGroupFilter !== 'all') {
    const byGroup = pool.filter((x) => x.wordGroup === conjGroupFilter);
    if (byGroup.length) pool = byGroup;
  }

  const item = specificId
    ? CONJUGATION_DECK.find((x) => x.id === specificId) || pool[0]
    : grammarDueFirst
    ? selectNextGrammarItem(state, pool, {
        lastId: lastConjId,
        recentIds: recentGrammarIds,
        recentGroupKeys: recentGrammarGroups,
        dueFirst: true
      })
    : pool[conjIndex % pool.length];
  if (!item) return;
  lastConjId = item.id;
  pushRecent(recentGrammarIds, item.id, 5);
  pushRecent(recentGrammarGroups, item.wordId, 2);

  const gRec = getGrammarRecord(state, item.id);
  const gStatusLabel = gRec.status === 'new' ? 'New' : gRec.status.charAt(0).toUpperCase() + gRec.status.slice(1);
  const dueConjCount = getDueGrammarItems(state, pool).length;
  const typeLabel = WORD_TYPE_LABELS[item.wordType] || item.wordType;
  const options = [...item.options].sort(() => Math.random() - 0.5);
  let answered = false;

  const interactionHtml =
    conjInputMode === 'typing'
      ? `
        <form class="typing-form js-conj-form" autocomplete="off">
          <input type="text" class="typing-input jp-text js-conj-input" placeholder="Type the ${escapeHtml(item.formShort)} in kana or kanji (e.g., たべて or 食べて)..." autocapitalize="none" spellcheck="false" required>
          <button type="submit" class="btn btn-primary">Check</button>
        </form>
        <div class="typing-hint-row">
          <span>Press <strong>Enter</strong> to check</span>
          <button type="button" class="btn btn-ghost btn-sm js-conj-skip">Show Answer</button>
        </div>
      `
      : `
        <div class="options-grid">
          ${options
            .map(
              (opt, idx) => `
            <button type="button" class="option-btn js-conj-opt" data-val="${escapeHtml(opt)}">
              <span class="option-key">${idx + 1}</span>
              <span class="option-text jp-text">${escapeHtml(opt)}</span>
            </button>
          `
            )
            .join('')}
        </div>
      `;

  stage.innerHTML = `
    <div class="conj-filters">
      <div class="mode-pills" role="group" aria-label="Word type filter">
        <button type="button" class="mode-pill ${conjGroupFilter === 'all' ? 'active' : ''}" data-conj-group="all">All (${CONJUGATION_DECK.length})</button>
        <button type="button" class="mode-pill ${conjGroupFilter === 'verb' ? 'active' : ''}" data-conj-group="verb">Verbs (Ru &amp; U)</button>
        <button type="button" class="mode-pill ${conjGroupFilter === 'i_adj' ? 'active' : ''}" data-conj-group="i_adj">い-Adj</button>
        <button type="button" class="mode-pill ${conjGroupFilter === 'na_adj' ? 'active' : ''}" data-conj-group="na_adj">な-Adj</button>
      </div>
      <div class="mode-pills" role="group" aria-label="Answer style">
        <button type="button" class="mode-pill ${conjInputMode === 'choice' ? 'active' : ''}" data-conj-input="choice">Choices</button>
        <button type="button" class="mode-pill ${conjInputMode === 'typing' ? 'active' : ''}" data-conj-input="typing">Type It</button>
      </div>
    </div>

    <article class="question-card enter">
      <div class="question-meta">
        <div class="meta-tags">
          <span class="tag tag-tier">${escapeHtml(item.level)}</span>
          <span class="tag tag-srs-${escapeHtml(gRec.status)}">${escapeHtml(gStatusLabel)}</span>
          <span class="tag">${escapeHtml(typeLabel)}</span>
          ${item.isClassNote ? '<span class="tag tag-srs-familiar">Class Note</span>' : ''}
          ${dueConjCount ? `<span class="tag">${dueConjCount} due</span>` : ''}
        </div>
        <div class="audio-controls">
          <button type="button" class="audio-btn js-conj-speak-base" data-slow="false" title="Hear dictionary form">
            <span class="audio-play-icon" aria-hidden="true">▶</span><span>Base</span>
          </button>
        </div>
      </div>

      <div class="prompt-area">
        <div class="prompt-target-badge is-reading">${escapeHtml(item.formLabel)}</div>
        <div class="conj-base-row">
          <span class="prompt-japanese" style="margin:0;">
            ${renderRubyHtml(item.baseJp, item.baseKana, { showByDefault: !!state.prefs.showFurigana, interactive: true })}
          </span>
          <span class="conj-arrow" aria-hidden="true">→</span>
          <span id="conj-blank" class="drill-blank">?</span>
        </div>
        <div class="prompt-sub">
          <strong>${escapeHtml(item.en)}</strong> · <span>${escapeHtml(item.formHint)}</span>
        </div>
      </div>

      <div class="interaction-area">
        ${interactionHtml}
      </div>

      <div id="conj-feedback"></div>
    </article>
  `;

  stage.querySelectorAll('[data-conj-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      conjGroupFilter = btn.dataset.conjGroup;
      conjIndex = 0;
      lastConjId = null;
      renderConjugationQuiz();
    });
  });

  stage.querySelectorAll('[data-conj-input]').forEach((btn) => {
    btn.addEventListener('click', () => {
      conjInputMode = btn.dataset.conjInput;
      renderConjugationQuiz(item.id);
    });
  });

  stage.querySelector('.js-conj-speak-base').addEventListener('click', () => {
    speakJapanese(item.baseKana, { slow: false });
  });

  const finishConjugation = (isCorrect, userResponse) => {
    if (answered) return;
    answered = true;

    const blank = $('conj-blank');
    if (blank) {
      blank.textContent = item.answerJp;
      if (isCorrect) blank.classList.add('filled-correct');
    }

    updateStreakOnAnswer();
    if (isCorrect) {
      state.stats.totalCorrect += 1;
    } else {
      logTodayMistake({
        id: item.id,
        type: 'grammar',
        jp: `${item.baseJp} → ${item.answerJp}`,
        reading: item.answerKana,
        meaning: `${item.formShort} of ${item.baseJp} (${item.en})`,
        userResponse
      });
    }

    const nextRec = recordGrammarAnswer(state, item.id, isCorrect);
    saveState(state);
    renderHeaderAndStatus();

    playTone(isCorrect ? 'correct' : 'wrong', state.prefs.soundFx);
    if (state.prefs.autoAudio) {
      setTimeout(() => speakJapanese(item.answerKana, { slow: false }), 200);
    }

    const chainHtml = item.chain
      .map((step) => {
        const isCurrent = step === item.answerJp;
        return `<span class="conj-chain-step ${isCurrent ? 'is-active' : ''}">${escapeHtml(step)}</span>`;
      })
      .join('<span class="conj-chain-sep">→</span>');

    const kanjiChipsHtml = renderKanjiChipsHtml(item.baseJp, KANJI_DATA);
    const fb = $('conj-feedback');
    fb.innerHTML = `
      <div class="feedback-panel ${isCorrect ? 'is-correct' : 'is-wrong'}">
        <div class="feedback-header">
          <span class="feedback-verdict">
            ${isCorrect ? '✓ Exact form!' : `✕ Correct form: ${escapeHtml(item.answerJp)} (${escapeHtml(item.answerKana)})`}
          </span>
        </div>
        <div class="conj-chain">${chainHtml}</div>
        <div class="feedback-note">${escapeHtml(item.rule)}</div>
        ${kanjiChipsHtml}
        <div class="feedback-footer">
          <span class="srs-schedule-info">Grammar SRS: ${escapeHtml(formatNextReview(nextRec.intervalMins))}</span>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm js-conj-replay">
              <span class="audio-play-icon" aria-hidden="true">▶</span><span>Hear Form</span>
            </button>
            <button type="button" class="btn btn-primary btn-sm js-conj-next">Next Form ↵</button>
          </div>
        </div>
      </div>
    `;

    fb.querySelector('.js-conj-replay').addEventListener('click', () => {
      speakJapanese(item.answerKana, { slow: false });
    });
    const nextBtn = fb.querySelector('.js-conj-next');
    nextBtn.addEventListener('click', () => {
      conjIndex += 1;
      renderConjugationQuiz();
    });
    nextBtn.focus();
  };

  // Wire choice options
  stage.querySelectorAll('.js-conj-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (answered) return;
      const val = btn.dataset.val;
      const isCorrect = val === item.answerJp;
      stage.querySelectorAll('.js-conj-opt').forEach((b) => {
        b.disabled = true;
        if (b.dataset.val === item.answerJp) b.classList.add('correct');
        else if (b === btn && !isCorrect) b.classList.add('wrong');
      });
      finishConjugation(isCorrect, val);
    });
  });

  // Wire typing form
  const form = stage.querySelector('.js-conj-form');
  if (form) {
    const input = form.querySelector('.js-conj-input');
    setTimeout(() => input.focus(), 40);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (answered || input.disabled) return;
      const val = input.value.trim();
      if (!val) return;
      const clean = (s) => String(s || '').trim().replace(/\s+/g, '');
      const isCorrect = clean(val) === clean(item.answerJp) || clean(val) === clean(item.answerKana);
      input.disabled = true;
      input.classList.add(isCorrect ? 'correct' : 'wrong');
      form.querySelector('button[type="submit"]').disabled = true;
      const skipBtn = stage.querySelector('.js-conj-skip');
      if (skipBtn) skipBtn.disabled = true;
      finishConjugation(isCorrect, val);
    });

    const skipBtn = stage.querySelector('.js-conj-skip');
    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        if (answered || input.disabled) return;
        input.disabled = true;
        input.classList.add('wrong');
        form.querySelector('button[type="submit"]').disabled = true;
        skipBtn.disabled = true;
        finishConjugation(false, '(skipped)');
      });
    }
  }
}

function renderGrammarBlueprint() {
  const stage = $('grammar-stage');
  stage.innerHTML = `
    <div class="blueprint-grid">
      ${GRAMMAR_BLUEPRINT.map(
        (card) => `
        <div class="blueprint-card">
          <h3 class="blueprint-title">${escapeHtml(card.title)}</h3>
          <div class="blueprint-formula">${escapeHtml(card.formula)}</div>
          <div class="blueprint-example">${escapeHtml(card.example)}</div>
          <div class="blueprint-tip">${escapeHtml(card.tip)}</div>
        </div>
      `
      ).join('')}
    </div>
  `;
}

// ============================================================================
// MY VAULT (Personal Curriculum & Custom Cards)
// ============================================================================

function bindVaultControls() {
  $('btn-toggle-add-card').addEventListener('click', () => {
    $('add-card-form').classList.toggle('hidden');
    if (!$('add-card-form').classList.contains('hidden')) {
      $('custom-jp').focus();
    }
  });

  $('btn-cancel-add-card').addEventListener('click', () => {
    $('add-card-form').classList.add('hidden');
    $('add-card-form').reset();
  });

  $('add-card-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const jp = $('custom-jp').value.trim();
    const kana = $('custom-kana').value.trim() || jp;
    const romaji = $('custom-romaji').value.trim();
    const meaning = $('custom-meaning').value.trim();
    const exampleJp = $('custom-example').value.trim();
    const note = $('custom-note').value.trim();

    if (!jp || !romaji || !meaning) return;

    const newCard = {
      id: `custom_${Date.now()}`,
      tier: Math.max(1, Math.min(5, Math.round(state.adaptive.level || 2))),
      category: 'vocab',
      jp,
      kana,
      romaji,
      meaning,
      acceptedMeanings: meaning.split(/[\/,]/).map((s) => s.trim()).filter(Boolean),
      exampleJp,
      exampleEn: '',
      note,
      isCustom: true
    };

    state.customItems.unshift(newCard);
    saveState(state);
    $('add-card-form').reset();
    $('add-card-form').classList.add('hidden');
    renderVaultList();
    showToast(`Added "${jp}" to your personal vault!`);
  });

  $('vault-search').addEventListener('input', renderVaultList);
  $('vault-filter-status').addEventListener('change', renderVaultList);
  $('vault-filter-tier').addEventListener('change', renderVaultList);
}

function renderVaultList() {
  const query = $('vault-search').value.trim().toLowerCase();
  const statusFilter = $('vault-filter-status').value;
  const tierFilter = $('vault-filter-tier').value;

  const all = getAllItems(state);
  const filtered = all.filter((item) => {
    const rec = getItemRecord(state, item.id);
    if (statusFilter === 'class' && !item.isClassNote) return false;
    if (statusFilter === 'custom' && !item.isCustom) return false;
    if (statusFilter === 'weak' && !(rec.status === 'learning' || rec.lapses > 0)) return false;
    if (['familiar', 'mastered', 'new'].includes(statusFilter) && rec.status !== statusFilter) return false;
    if (tierFilter !== 'all' && String(item.tier) !== tierFilter) return false;

    if (query) {
      const hay = `${item.jp} ${item.kana} ${item.romaji} ${item.meaning}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const listEl = $('vault-list');
  if (!filtered.length) {
    listEl.innerHTML = `<p style="color:var(--ink-muted); grid-column:1/-1; text-align:center; padding:32px 0;">No matching items in your vault yet.</p>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((item) => {
      const rec = getItemRecord(state, item.id);
      const statusLabel = rec.status === 'new' ? 'Unseen' : rec.status.charAt(0).toUpperCase() + rec.status.slice(1);
      const kanjiChipsHtml = renderKanjiChipsHtml(item.jp, KANJI_DATA);
      return `
        <div class="vault-item">
          <div class="vault-item-top">
            <div>
              <div class="vault-jp">${renderRubyHtml(item.jp, item.kana, {
                showByDefault: !!state.prefs.showFurigana,
                interactive: true
              })}</div>
              <div class="vault-reading">
                ${item.kana && item.kana !== item.jp ? `<span class="jp-text">${escapeHtml(item.kana)}</span> · ` : ''}
                <span class="mono">${escapeHtml(item.romaji)}</span>
              </div>
            </div>
            <span class="tag tag-srs-${escapeHtml(rec.status)}">${escapeHtml(statusLabel)}</span>
          </div>
          <div class="vault-meaning">${escapeHtml(item.meaning)}</div>
          ${kanjiChipsHtml}
          <div class="vault-item-footer">
            <span>Tier ${item.tier}${item.isClassNote ? ' · Class' : ''}${item.isCustom ? ' · Personal' : ''}</span>
            <div style="display:flex; gap:6px;">
              <button type="button" class="btn btn-ghost btn-sm js-vault-speak" data-jp="${escapeHtml(getSpeakableText(item))}" title="Listen">▶</button>
              <button type="button" class="btn btn-secondary btn-sm js-vault-test" data-id="${escapeHtml(item.id)}">Test</button>
              ${
                item.isCustom
                  ? `<button type="button" class="btn btn-ghost btn-sm js-vault-del" data-id="${escapeHtml(item.id)}" title="Delete">✕</button>`
                  : ''
              }
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  listEl.querySelectorAll('.js-vault-speak').forEach((btn) => {
    btn.addEventListener('click', () => speakJapanese(btn.dataset.jp));
  });

  listEl.querySelectorAll('.js-vault-test').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = getAllItems(state).find((i) => i.id === btn.dataset.id);
      if (!target) return;
      switchView('study');
      loadNextStudyQuestion(target);
    });
  });

  listEl.querySelectorAll('.js-vault-del').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.customItems = state.customItems.filter((i) => i.id !== btn.dataset.id);
      delete state.srs[btn.dataset.id];
      saveState(state);
      renderVaultList();
      showToast('Removed personal card.');
    });
  });
}

// ============================================================================
// PROGRESS & PERSONALIZATION SETTINGS
// ============================================================================

function bindProgressSettings() {
  document.querySelectorAll('[data-heatmap-dim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      heatmapDim = btn.dataset.heatmapDim;
      document.querySelectorAll('[data-heatmap-dim]').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderWeakHeatmap();
    });
  });

  const dailyGoalSel = $('pref-daily-goal');
  if (dailyGoalSel) {
    dailyGoalSel.addEventListener('change', (e) => {
      state.prefs.dailyGoal = parseInt(e.target.value, 10) || 15;
      saveState(state);
      showToast(`Daily goal set to ${state.prefs.dailyGoal} answers.`);
    });
  }

  // Cross-Device Cloud Sync (Private GitHub Gist)
  const btnSyncConnect = $('btn-sync-connect');
  if (btnSyncConnect) {
    btnSyncConnect.addEventListener('click', async () => {
      const token = $('sync-gh-token').value.trim();
      if (!token) {
        showToast('Paste your GitHub token (gist scope) first.');
        return;
      }
      btnSyncConnect.disabled = true;
      btnSyncConnect.textContent = 'Connecting...';
      try {
        setSyncToken(token);
        const ok = await runCloudSync({ silent: false, tokenOverride: token });
        if (!ok) setSyncToken('');
        renderSyncStatus();
      } finally {
        btnSyncConnect.disabled = false;
        btnSyncConnect.textContent = 'Connect & Sync';
      }
    });
  }

  const btnSyncNow = $('btn-sync-now');
  if (btnSyncNow) {
    btnSyncNow.addEventListener('click', async () => {
      const token = $('sync-gh-token').value.trim() || getSyncToken();
      if (!token) {
        showToast('Enter your GitHub token first.');
        return;
      }
      setSyncToken(token);
      btnSyncNow.disabled = true;
      btnSyncNow.textContent = 'Syncing...';
      try {
        await runCloudSync({ silent: false, tokenOverride: token });
      } finally {
        btnSyncNow.disabled = false;
        btnSyncNow.textContent = 'Sync Now';
      }
    });
  }

  const btnSyncDisconnect = $('btn-sync-disconnect');
  if (btnSyncDisconnect) {
    btnSyncDisconnect.addEventListener('click', () => {
      setSyncToken('');
      const inp = $('sync-gh-token');
      if (inp) inp.value = '';
      renderSyncStatus();
      showToast('Disconnected cloud sync (your local progress is kept).');
    });
  }

  // Quick Sync Code (Copy-Paste Transfer)
  const btnCopyCode = $('btn-copy-sync-code');
  if (btnCopyCode) {
    btnCopyCode.addEventListener('click', async () => {
      try {
        const code = await encodeSyncCode(state);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(code);
          showToast('Sync Code copied! Paste it on your phone or iPad.');
        } else {
          const inp = $('sync-code-input');
          if (inp) {
            inp.value = code;
            inp.select();
          }
          showToast('Sync Code generated in the box — copy & paste it to your other device.');
        }
      } catch {
        showToast('Could not generate Sync Code.');
      }
    });
  }

  const btnApplyCode = $('btn-apply-sync-code');
  if (btnApplyCode) {
    btnApplyCode.addEventListener('click', async () => {
      const inp = $('sync-code-input');
      const raw = inp ? inp.value.trim() : '';
      if (!raw) {
        showToast('Paste a KAGI Sync Code first.');
        return;
      }
      try {
        const incoming = await decodeSyncCode(raw);
        state = mergeStates(state, incoming);
        saveState(state);
        setActiveElevenLabsVoice(state.prefs.elevenLabsVoiceId);
        applyTheme(state.prefs.theme || 'light');
        if (inp) inp.value = '';
        renderHeaderAndStatus();
        renderProgressView();
        showToast('Sync Code merged cleanly across devices!');
      } catch (err) {
        showToast(err.message || 'Invalid Sync Code.');
      }
    });
  }

  $('pref-romaji').addEventListener('change', (e) => {
    state.prefs.showRomaji = e.target.checked;
    saveState(state);
  });
  $('pref-furigana').addEventListener('change', (e) => {
    state.prefs.showFurigana = e.target.checked;
    saveState(state);
  });
  $('pref-auto-audio').addEventListener('change', (e) => {
    state.prefs.autoAudio = e.target.checked;
    saveState(state);
    renderHeaderAndStatus();
  });
  $('pref-sound-fx').addEventListener('change', (e) => {
    state.prefs.soundFx = e.target.checked;
    saveState(state);
  });
  $('pref-level-select').addEventListener('change', (e) => {
    state.adaptive.level = parseFloat(e.target.value) || 2.0;
    saveState(state);
    renderHeaderAndStatus();
    renderProgressView();
    showToast(`Adaptive level set to ${state.adaptive.level.toFixed(1)}`);
  });

  // PWA Install button
  const installBtn = $('btn-install-pwa');
  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      installBtn.classList.add('hidden');
    });
  }

  // ElevenLabs Natural Japanese Voice controls
  populateVoiceSelect(PRESET_ELEVENLABS_VOICES);

  $('btn-save-el-key').addEventListener('click', () => {
    const key = $('el-api-key').value.trim();
    if (!key) {
      showToast('Paste your ElevenLabs API key first.');
      return;
    }
    setElevenLabsKey(key);
    renderElevenLabsStatus();
    showToast('ElevenLabs key saved privately on this device!');
  });

  $('btn-clear-el-key').addEventListener('click', async () => {
    setElevenLabsKey('');
    $('el-api-key').value = '';
    await clearAudioCache();
    renderElevenLabsStatus();
    showToast('ElevenLabs key cleared — using browser voice.');
  });

  $('el-voice-select').addEventListener('change', (e) => {
    state.prefs.elevenLabsVoiceId = e.target.value;
    setActiveElevenLabsVoice(e.target.value);
    saveState(state);
    showToast('Voice updated.');
  });

  $('btn-load-el-voices').addEventListener('click', async () => {
    const btn = $('btn-load-el-voices');
    const key = $('el-api-key').value.trim() || getElevenLabsKey();
    if (!key) {
      showToast('Enter your ElevenLabs API key first.');
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Loading...';
    try {
      setElevenLabsKey(key);
      const voices = await fetchElevenLabsVoices(key);
      if (voices.length) {
        populateVoiceSelect(voices);
        renderElevenLabsStatus();
        showToast(`Loaded ${voices.length} voices from your ElevenLabs account.`);
      } else {
        showToast('No voices found on this account.');
      }
    } catch (err) {
      showToast(err.message || 'Could not load voices.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Load My Voices';
    }
  });

  $('btn-test-el-voice').addEventListener('click', () => {
    const key = $('el-api-key').value.trim();
    if (key) {
      setElevenLabsKey(key);
      renderElevenLabsStatus();
    }
    speakJapanese('こんにちは、今日も少しずつ日本語を練習しましょう！', {
      onError: () => showToast('ElevenLabs error — fell back to browser voice. Check your API key/credits.')
    });
  });

  $('btn-change-pin').addEventListener('click', async () => {
    const newPin = window.prompt('Enter your new 4-digit numeric PIN:');
    if (newPin === null) return;
    if (!/^\d{4}$/.test(newPin.trim())) {
      showToast('PIN must be exactly 4 digits.');
      return;
    }
    state.profile.pinHash = await hashPin(newPin.trim());
    saveState(state);
    showToast('Personal PIN updated.');
  });

  $('btn-export-data').addEventListener('click', () => {
    const json = exportStateJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kagi-japanese-backup-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup downloaded.');
  });

  $('btn-import-data').addEventListener('click', () => $('import-file-input').click());
  $('import-file-input').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        state = importStateJson(reader.result);
        setActiveElevenLabsVoice(state.prefs.elevenLabsVoiceId);
        applyTheme(state.prefs.theme || 'light');
        renderHeaderAndStatus();
        renderProgressView();
        showToast('Personal backup restored!');
      } catch {
        showToast('Could not read backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  $('btn-reset-vault').addEventListener('click', async () => {
    const ok = window.confirm('Reset all progress, custom cards, and your PIN? This cannot be undone.');
    if (!ok) return;
    await clearAudioCache();
    resetAllData();
    state = loadState();
    currentQuestion = null;
    showLockScreen();
  });
}

function populateVoiceSelect(voices) {
  const select = $('el-voice-select');
  if (!select) return;
  const savedId = state.prefs.elevenLabsVoiceId || PRESET_ELEVENLABS_VOICES[0].id;
  select.innerHTML = voices
    .map((v) => `<option value="${escapeHtml(v.id)}">${escapeHtml(v.name)}</option>`)
    .join('');

  if (voices.some((v) => v.id === savedId)) {
    select.value = savedId;
  } else if (voices.length) {
    select.value = voices[0].id;
    state.prefs.elevenLabsVoiceId = voices[0].id;
    setActiveElevenLabsVoice(voices[0].id);
  }
}

function renderElevenLabsStatus() {
  const badge = $('el-status-badge');
  if (!badge) return;
  const active = isElevenLabsConfigured();
  badge.textContent = active ? 'ElevenLabs Active' : 'Browser Voice Active';
  badge.className = active ? 'tag tag-srs-mastered' : 'tag';
  const input = $('el-api-key');
  if (input && !input.value && active) {
    input.value = getElevenLabsKey();
  }
}

function getItemTopicLabel(item) {
  if (item.topic) return item.topic;
  if (item.isCustom) return 'My Custom Cards';
  const map = {
    kana: 'Kana Foundations',
    vocab: 'Core Vocabulary',
    kanji: 'Kanji Compounds',
    phrase: 'Everyday Phrases',
    grammar: 'Grammar Expressions'
  };
  return map[item.category] || 'General';
}

function renderWeakHeatmap() {
  const container = $('weak-heatmap');
  if (!container) return;

  const all = getAllItems(state);
  const groups = new Map();

  const addToGroup = (key, label, item, filterFn) => {
    if (!groups.has(key)) {
      groups.set(key, { key, label, items: [], filterFn });
    }
    groups.get(key).items.push(item);
  };

  if (heatmapDim === 'topic') {
    all.forEach((item) => {
      const label = getItemTopicLabel(item);
      addToGroup(label, label, item, (x) => getItemTopicLabel(x) === label);
    });
  } else if (heatmapDim === 'tier') {
    [1, 2, 3, 4, 5].forEach((tier) => {
      const label = (TIER_META[tier] && TIER_META[tier].name) || `Tier ${tier}`;
      all
        .filter((i) => i.tier === tier)
        .forEach((item) => addToGroup(`t${tier}`, label, item, (x) => x.tier === tier));
    });
  } else {
    // By Class-Note Date / Batch
    all.forEach((item) => {
      const label = item.lessonDate || (item.isCustom ? 'My Custom Cards' : 'Core Curriculum');
      addToGroup(
        label,
        label,
        item,
        (x) => (x.lessonDate || (x.isCustom ? 'My Custom Cards' : 'Core Curriculum')) === label
      );
    });
  }

  const cells = [...groups.values()].map((g) => {
    let seen = 0;
    let weak = 0;
    let lapses = 0;
    let strong = 0;
    g.items.forEach((item) => {
      const rec = state.srs[item.id];
      if (!rec) return;
      seen += 1;
      lapses += rec.lapses || 0;
      if (rec.lapses > 0 || rec.status === 'learning') weak += 1;
      if (rec.status === 'familiar' || rec.status === 'mastered') strong += 1;
    });

    let heat = 'heat-neutral';
    let statusText = 'Unseen';
    if (seen > 0) {
      const weakRatio = weak / seen;
      if (weakRatio >= 0.45 || lapses >= 3) {
        heat = 'heat-hot';
        statusText = `${weak} weak · ${lapses} misses`;
      } else if (weak > 0) {
        heat = 'heat-warm';
        statusText = `${weak} learning`;
      } else {
        heat = 'heat-cool';
        statusText = `${strong}/${g.items.length} strong`;
      }
    }

    return { ...g, seen, weak, lapses, strong, heat, statusText };
  });

  // Sort hottest weak spots first in topic/date views
  if (heatmapDim !== 'tier') {
    cells.sort((a, b) => b.lapses - a.lapses || b.weak - a.weak || b.items.length - a.items.length);
  }

  container.innerHTML = cells
    .map(
      (c, idx) => `
      <button type="button" class="heatmap-cell ${c.heat} js-heatmap-cell" data-idx="${idx}">
        <div class="heatmap-cell-top">
          <span class="heatmap-cell-title">${escapeHtml(c.label)}</span>
          <span class="heatmap-cell-count mono">${c.items.length}</span>
        </div>
        <div class="heatmap-cell-status">${escapeHtml(c.statusText)}</div>
      </button>
    `
    )
    .join('');

  container.querySelectorAll('.js-heatmap-cell').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cell = cells[parseInt(btn.dataset.idx, 10)];
      if (!cell) return;
      studyFocus = {
        label: cell.label,
        filterFn: cell.filterFn
      };
      setStudyModeAndGo('auto');
      showToast(`Focused Study on: ${cell.label}`);
    });
  });
}

function renderProgressView() {
  const all = getAllItems(state);
  const masteredOrFamiliar = all.filter((i) => {
    const s = state.srs[i.id] && state.srs[i.id].status;
    return s === 'mastered' || s === 'familiar';
  }).length;
  const weakCount = getWeakItems(state).length;

  $('prog-streak').textContent = `${state.stats.streak || 0}d`;
  $('prog-best-streak').textContent = `Best: ${state.stats.bestStreak || 0} days`;

  const lvl = state.adaptive.level || 1.5;
  const roundedTier = Math.max(1, Math.min(5, Math.round(lvl)));
  $('prog-level').textContent = lvl.toFixed(1);
  $('prog-level-name').textContent = TIER_META[roundedTier].short;

  const total = state.stats.totalAnswered || 0;
  const acc = total > 0 ? Math.round(((state.stats.totalCorrect || 0) / total) * 100) : null;
  $('prog-accuracy').textContent = acc !== null ? `${acc}%` : '—';
  $('prog-total').textContent = `${total} answers logged`;

  $('prog-mastered').textContent = `${masteredOrFamiliar}/${all.length}`;
  $('prog-weak-count').textContent = `${weakCount} weak spots tracked`;

  renderWeakHeatmap();

  // Tier bars
  const barsEl = $('tier-bars');
  barsEl.innerHTML = [1, 2, 3, 4, 5]
    .map((tier) => {
      const itemsInTier = all.filter((i) => i.tier === tier);
      const learned = itemsInTier.filter((i) => {
        const s = state.srs[i.id] && state.srs[i.id].status;
        return s === 'familiar' || s === 'mastered';
      }).length;
      const pct = itemsInTier.length ? Math.round((learned / itemsInTier.length) * 100) : 0;
      return `
        <div class="tier-row">
          <div class="tier-row-head">
            <span>${escapeHtml(TIER_META[tier].name)}</span>
            <span class="mono">${learned}/${itemsInTier.length} (${pct}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${pct >= 70 ? 'matcha' : ''}" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    })
    .join('');

  // Sync settings controls
  const dailyGoalSel = $('pref-daily-goal');
  if (dailyGoalSel) dailyGoalSel.value = String(state.prefs.dailyGoal || 15);
  $('pref-romaji').checked = !!state.prefs.showRomaji;
  $('pref-furigana').checked = !!state.prefs.showFurigana;
  $('pref-auto-audio').checked = !!state.prefs.autoAudio;
  $('pref-sound-fx').checked = !!state.prefs.soundFx;

  const levelSelect = $('pref-level-select');
  const closestOption = [1.2, 2.0, 3.0, 4.0, 5.0].reduce((prev, curr) =>
    Math.abs(curr - lvl) < Math.abs(prev - lvl) ? curr : prev
  );
  levelSelect.value = String(closestOption);

  renderSyncStatus();
  renderElevenLabsStatus();
}

// ============================================================================
// KEYBOARD SHORTCUTS (Lock Keypad + Fast Study Flow)
// ============================================================================

function bindGlobalShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeKanjiModal();
      return;
    }

    // PIN keypad shortcuts when locked
    if (!isUnlocked && state.profile.pinHash) {
      if (/^[0-9]$/.test(e.key)) {
        handlePinDigit(e.key);
      } else if (e.key === 'Backspace') {
        enteredPin = enteredPin.slice(0, -1);
        updatePinDots();
      }
      return;
    }

    if (!isUnlocked) return;

    // Ignore shortcuts when typing inside an input/textarea/select
    const tag = document.activeElement && document.activeElement.tagName;
    const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if (!isInput && currentView === 'grammar' && grammarMode === 'blocks') {
      const stage = $('grammar-stage');
      if (stage) {
        if (['1', '2', '3', '4'].includes(e.key)) {
          const idx = parseInt(e.key, 10) - 1;
          const btn = stage.querySelector(`.js-pb-opt[data-opt-idx="${idx}"]`);
          if (btn && !btn.disabled) btn.click();
        } else if (e.key === 'Backspace') {
          const backBtn = stage.querySelector('.js-pb-back');
          if (backBtn) backBtn.click();
        } else if (e.key === 'Enter') {
          const nextBtn = stage.querySelector('.js-pb-next');
          if (nextBtn) {
            e.preventDefault();
            nextBtn.click();
          }
        }
      }
      return;
    }

    const activeContainer =
      currentView === 'study'
        ? $('study-question-card')
        : currentView === 'daily'
        ? $('daily-question-card')
        : null;
    const activeQ =
      currentView === 'study'
        ? currentQuestion
        : currentView === 'daily'
        ? dailyCurrentQuestion
        : null;
    const isAnswered = currentView === 'study' ? questionAnswered : dailyAnswered;

    if (!activeContainer || !activeQ) return;

    if (!isInput) {
      if (['1', '2', '3', '4'].includes(e.key) && !isAnswered) {
        const idx = parseInt(e.key, 10) - 1;
        const btn = activeContainer.querySelector(`.js-option-btn[data-opt-idx="${idx}"]`);
        if (btn && !btn.disabled) btn.click();
      } else if (e.key.toLowerCase() === 'r') {
        triggerSpeak(getSpeakableText(activeQ.item), false);
      } else if (e.key.toLowerCase() === 's') {
        triggerSpeak(getSpeakableText(activeQ.item), true);
      } else if (e.key === 'Enter' && isAnswered) {
        const nextBtn = activeContainer.querySelector('.js-next-btn');
        if (nextBtn) nextBtn.click();
      }
    }
  });
}

// Boot
init();
