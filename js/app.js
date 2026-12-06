/**
 * KAGI (鍵) — Main Application Controller
 * Personal Japanese Lock, Daily Unlock Gate & Adaptive Spaced Repetition
 */

import { TIER_META } from './curriculum.js';
import {
  loadState,
  saveState,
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
  formatNextReview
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

// ============================================================================
// APP STATE
// ============================================================================

let state = loadState();
let isUnlocked = false;
let currentView = 'study';
let enteredPin = '';

// Study session state
let modeFilter = 'auto'; // 'auto' | 'mcq' | 'typing' | 'listening' | 'weak'
let currentQuestion = null;
let questionAnswered = false;
let lastItemId = null;

// Daily Lock Challenge state
let dailyQueue = [];
let dailyIndex = 0;
let dailyPassedCount = 0;
let dailyCurrentQuestion = null;
let dailyAnswered = false;

// Grammar & Sentence Structuring state
let grammarMode = 'builder'; // 'builder' | 'drill' | 'guide'
let grammarLevelFilter = 'all';
let builderIndex = 0;
let drillIndex = 0;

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
  bindGlobalShortcuts();
  showLockScreen();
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
      switchView('study');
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

  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.view === viewName);
  });

  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('hidden', sec.id !== `view-${viewName}`);
  });

  if (viewName === 'study') {
    if (!currentQuestion) loadNextStudyQuestion();
    renderHeaderAndStatus();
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

function renderHeaderAndStatus() {
  const owner = state.profile.ownerName || 'You';
  $('header-owner').textContent = `${owner}'s Personal Vault`;

  // Audio button state
  $('btn-toggle-audio').classList.toggle('active', !!state.prefs.autoAudio);

  // Metrics
  const dueCount = getDueItems(state).length;
  $('stat-level').textContent = (state.adaptive.level || 1.5).toFixed(1);
  $('stat-streak').textContent = `${state.stats.streak || 0}d`;
  $('stat-today').textContent = state.stats.todayAnswered || 0;
  $('stat-due').textContent = dueCount;

  const badgeDue = $('badge-due');
  badgeDue.textContent = dueCount;
  badgeDue.classList.toggle('hidden', dueCount === 0);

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
  }
  state.stats.todayAnswered += 1;
  state.stats.totalAnswered += 1;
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
// STUDY VIEW (CONTINUOUS ADAPTIVE TESTING)
// ============================================================================

function bindStudyControls() {
  document.querySelectorAll('.mode-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      modeFilter = pill.dataset.modeFilter;
      document.querySelectorAll('.mode-pill').forEach((p) => {
        p.classList.toggle('active', p === pill);
      });
      loadNextStudyQuestion();
    });
  });
}

function loadNextStudyQuestion(specificItem = null) {
  questionAnswered = false;
  const item =
    specificItem ||
    selectNextItem(state, {
      lastItemId,
      focusWeakOnly: modeFilter === 'weak',
      focusClassOnly: modeFilter === 'class'
    });

  if (!item) return;
  lastItemId = item.id;

  const forcedMode = ['mcq', 'typing', 'listening'].includes(modeFilter) ? modeFilter : null;
  currentQuestion = buildQuestion(item, state, forcedMode);
  renderQuestionCard($('study-question-card'), currentQuestion, {
    onAnswer: handleStudyAnswer,
    onNext: () => loadNextStudyQuestion()
  });

  if (state.prefs.autoAudio || currentQuestion.mode === 'listening') {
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

  updateStreakOnAnswer();
  if (isCorrect) state.stats.totalCorrect += 1;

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

  // Determine whether to show kana/romaji hints on the prompt
  const hideReadings = mode === 'listening' || (mode === 'typing' && question.typingTarget === 'reading');
  const showKanaHint = !hideReadings && state.prefs.showFurigana && item.kana && item.kana !== item.jp;
  const showRomajiHint = !hideReadings && state.prefs.showRomaji && item.romaji;

  const subHintParts = [];
  if (showKanaHint) subHintParts.push(`<span class="jp-text">${escapeHtml(item.kana)}</span>`);
  if (showRomajiHint) subHintParts.push(`<span class="mono">${escapeHtml(item.romaji)}</span>`);

  let promptBodyHtml = '';
  if (mode === 'listening') {
    promptBodyHtml = `
      <button type="button" class="listening-orb js-listening-orb" aria-label="Play Japanese audio">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
      </button>
      <div class="prompt-sub">Press <strong>R</strong> to replay · <strong>S</strong> for slow speed</div>
    `;
  } else {
    promptBodyHtml = `
      <p class="prompt-japanese">${escapeHtml(item.jp)}</p>
      <div class="prompt-sub">${subHintParts.join(' · ')}</div>
    `;
  }

  let interactionHtml = '';
  if (mode === 'typing') {
    const placeholder =
      question.typingTarget === 'reading'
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
          ▶ Listen
        </button>
        <button type="button" class="audio-btn js-speak-btn" data-slow="true" title="Listen slowly (S)">
          Slow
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

  // Wire Typing recall form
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

      if (nudgeSlot) nudgeSlot.innerHTML = '';
      const isCorrect = checkTypedAnswer(question, val);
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
}

function renderFeedback(container, question, isCorrect, srsRec, userResponse, onNext) {
  const { item } = question;
  const slot = container.querySelector('.js-feedback-slot');
  if (!slot) return;

  // Reveal Japanese text in listening mode
  const orb = container.querySelector('.js-listening-orb');
  if (orb) {
    const promptArea = container.querySelector('.prompt-area');
    promptArea.innerHTML = `
      <div class="prompt-instruction">Spoken Japanese</div>
      <p class="prompt-japanese">${escapeHtml(item.jp)}</p>
      <div class="prompt-sub">
        ${item.kana && item.kana !== item.jp ? `<span class="jp-text">${escapeHtml(item.kana)}</span> · ` : ''}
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

  slot.innerHTML = `
    <div class="feedback-panel ${isCorrect ? 'is-correct' : 'is-wrong'}">
      <div class="feedback-header">
        <span class="feedback-verdict">
          ${isCorrect ? '✓ Correct — locked in' : '✕ Not quite — we’ll re-test this soon'}
        </span>
      </div>
      <div class="feedback-detail">
        <strong class="jp-text">${escapeHtml(item.jp)}</strong>
        ${item.kana && item.kana !== item.jp ? `(${escapeHtml(item.kana)})` : ''}
        · <span class="mono">${escapeHtml(item.romaji)}</span> —
        <strong>${escapeHtml(item.meaning)}</strong>
      </div>
      ${exampleHtml}
      ${item.note ? `<div class="feedback-note">${escapeHtml(item.note)}</div>` : ''}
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

  const lvlSelect = $('grammar-level-filter');
  if (lvlSelect) {
    lvlSelect.addEventListener('change', (e) => {
      grammarLevelFilter = e.target.value;
      builderIndex = 0;
      drillIndex = 0;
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
  if (grammarMode === 'builder') {
    renderSentenceBuilder();
  } else if (grammarMode === 'drill') {
    renderGrammarDrill();
  } else {
    renderGrammarBlueprint();
  }
}

function renderSentenceBuilder() {
  const stage = $('grammar-stage');
  const pool = getFilteredGrammarList(SENTENCE_BUILDERS);
  const item = pool[builderIndex % pool.length];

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
          <span class="tag tag-srs-familiar">${escapeHtml(item.grammarPoint)}</span>
          <span class="tag">${(builderIndex % pool.length) + 1} / ${pool.length}</span>
        </div>
        <div class="audio-controls">
          <button type="button" class="audio-btn js-sb-speak" data-slow="false">▶ Listen</button>
          <button type="button" class="audio-btn js-sb-speak" data-slow="true">Slow</button>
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

  function finishBuilder(isCorrect) {
    checked = true;
    trayEl.classList.add(isCorrect ? 'correct' : 'wrong');
    checkBtn.disabled = true;
    clearBtn.disabled = true;
    skipBtn.disabled = true;
    redrawTiles();

    updateStreakOnAnswer();
    if (isCorrect) state.stats.totalCorrect += 1;
    saveState(state);
    renderHeaderAndStatus();

    playTone(isCorrect ? 'correct' : 'wrong', state.prefs.soundFx);
    if (state.prefs.autoAudio) {
      setTimeout(() => speakJapanese(item.kanaSentence, { slow: false }), 220);
    }

    feedbackEl.innerHTML = `
      <div class="feedback-panel ${isCorrect ? 'is-correct' : 'is-wrong'}">
        <div class="feedback-header">
          <span class="feedback-verdict">${isCorrect ? '✓ Natural Japanese word order!' : '✕ Here is the natural Japanese order:'}</span>
        </div>
        <div class="feedback-detail jp-text" style="font-size:1.1rem; font-weight:700;">
          ${escapeHtml(item.chunks.join(''))}
        </div>
        <div class="structure-strip">${escapeHtml(item.structure)}</div>
        <div class="feedback-note">${escapeHtml(item.explanation)}</div>
        <div class="feedback-footer">
          <button type="button" class="btn btn-secondary btn-sm js-sb-replay">▶ Hear Sentence</button>
          <button type="button" class="btn btn-primary btn-sm js-sb-next">Next Sentence ↵</button>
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
    finishBuilder(false);
  });

  checkBtn.addEventListener('click', () => {
    if (checked || placed.length !== shuffled.length) return;
    const built = placed.map((i) => shuffled[i].text).join('');
    const target = item.chunks.join('');
    finishBuilder(built === target);
  });

  redrawTiles();
}

function renderGrammarDrill() {
  const stage = $('grammar-stage');
  const pool = getFilteredGrammarList(GRAMMAR_DRILLS);
  const item = pool[drillIndex % pool.length];
  const options = [...item.options].sort(() => Math.random() - 0.5);
  let answered = false;

  stage.innerHTML = `
    <article class="question-card enter">
      <div class="question-meta">
        <div class="meta-tags">
          <span class="tag tag-tier">${escapeHtml(item.level)}</span>
          <span class="tag tag-srs-familiar">${escapeHtml(item.grammarPoint)}</span>
          <span class="tag">${(drillIndex % pool.length) + 1} / ${pool.length}</span>
        </div>
        <div class="audio-controls">
          <button type="button" class="audio-btn js-gd-speak" data-slow="false">▶ Listen</button>
          <button type="button" class="audio-btn js-gd-speak" data-slow="true">Slow</button>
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

      updateStreakOnAnswer();
      if (isCorrect) state.stats.totalCorrect += 1;
      saveState(state);
      renderHeaderAndStatus();

      playTone(isCorrect ? 'correct' : 'wrong', state.prefs.soundFx);
      if (state.prefs.autoAudio) {
        setTimeout(() => speakJapanese(item.kanaSentence, { slow: false }), 220);
      }

      const fb = $('gd-feedback');
      fb.innerHTML = `
        <div class="feedback-panel ${isCorrect ? 'is-correct' : 'is-wrong'}">
          <div class="feedback-header">
            <span class="feedback-verdict">${isCorrect ? '✓ Spot on!' : `✕ Correct answer: ${escapeHtml(item.answer)}`}</span>
          </div>
          <div class="feedback-detail jp-text" style="font-size:1.05rem; font-weight:700;">
            ${escapeHtml(item.before + item.answer + item.after)}
          </div>
          <div class="feedback-note">${escapeHtml(item.explanation)}</div>
          <div class="feedback-footer">
            <button type="button" class="btn btn-secondary btn-sm js-gd-replay">▶ Hear Sentence</button>
            <button type="button" class="btn btn-primary btn-sm js-gd-next">Next Drill ↵</button>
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
      return `
        <div class="vault-item">
          <div class="vault-item-top">
            <div>
              <div class="vault-jp">${escapeHtml(item.jp)}</div>
              <div class="vault-reading">
                ${item.kana && item.kana !== item.jp ? `<span class="jp-text">${escapeHtml(item.kana)}</span> · ` : ''}
                <span class="mono">${escapeHtml(item.romaji)}</span>
              </div>
            </div>
            <span class="tag tag-srs-${escapeHtml(rec.status)}">${escapeHtml(statusLabel)}</span>
          </div>
          <div class="vault-meaning">${escapeHtml(item.meaning)}</div>
          <div class="vault-item-footer">
            <span>Tier ${item.tier}${item.isCustom ? ' · Personal' : ''}</span>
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
  $('pref-romaji').checked = !!state.prefs.showRomaji;
  $('pref-furigana').checked = !!state.prefs.showFurigana;
  $('pref-auto-audio').checked = !!state.prefs.autoAudio;
  $('pref-sound-fx').checked = !!state.prefs.soundFx;

  const levelSelect = $('pref-level-select');
  const closestOption = [1.2, 2.0, 3.0, 4.0, 5.0].reduce((prev, curr) =>
    Math.abs(curr - lvl) < Math.abs(prev - lvl) ? curr : prev
  );
  levelSelect.value = String(closestOption);

  renderElevenLabsStatus();
}

// ============================================================================
// KEYBOARD SHORTCUTS (Lock Keypad + Fast Study Flow)
// ============================================================================

function bindGlobalShortcuts() {
  document.addEventListener('keydown', (e) => {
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
