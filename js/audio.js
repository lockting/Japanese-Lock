/**
 * KAGI (鍵) — Japanese Speech Engine (ElevenLabs Multilingual v2 + Browser Fallback)
 * & Tactile Sound Effects
 *
 * ElevenLabs audio clips are cached locally in the browser (Memory + Cache API)
 * so replays, slow-speed playback, and future SRS reviews cost zero extra credits.
 */

import { getElevenLabsKey } from './storage.js';

const AUDIO_CACHE_NAME = 'kagi-elevenlabs-audio-v2';
const DEFAULT_VOICE_ID = 'EXAVITQu4vr4xnSDxMaL'; // Sarah (Multilingual v2)
const DEFAULT_MODEL_ID = 'eleven_multilingual_v2';

export const PRESET_ELEVENLABS_VOICES = [
  { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Sarah (Clear, natural multilingual)' },
  { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel (Calm, articulate multilingual)' },
  { id: 'pNInz6obpgDQGcFmaJgB', name: 'Adam (Deep male multilingual)' },
  { id: 'ErXwobaYiN019PkySvjV', name: 'Antoni (Warm male multilingual)' },
  { id: 'MF3mGyEYCl7XYWbV9V6O', name: 'Elli (Bright, expressive multilingual)' }
];

let cachedJaVoice = null;
let audioCtx = null;
let activeHtmlAudio = null;
let activeVoiceId = DEFAULT_VOICE_ID;
const memoryBlobUrlCache = new Map();

function getAudioContext() {
  if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function findBestJapaneseVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const jaVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('ja'));
  if (!jaVoices.length) return null;

  const preferred = jaVoices.find((v) =>
    /kyoko|otoya|haruka|nanami|keita|google/i.test(v.name)
  );
  return preferred || jaVoices[0];
}

export function initAudio(voiceId = DEFAULT_VOICE_ID) {
  if (voiceId) activeVoiceId = voiceId;
  if ('caches' in window) {
    caches.delete('kagi-elevenlabs-audio-v1').catch(() => {});
  }
  if ('speechSynthesis' in window) {
    cachedJaVoice = findBestJapaneseVoice();
    window.speechSynthesis.onvoiceschanged = () => {
      cachedJaVoice = findBestJapaneseVoice();
    };
  }
}

export function setActiveElevenLabsVoice(voiceId) {
  activeVoiceId = voiceId || DEFAULT_VOICE_ID;
}

export function isElevenLabsConfigured() {
  return Boolean(getElevenLabsKey());
}

export function isSpeechSupported() {
  return isElevenLabsConfigured() || 'speechSynthesis' in window;
}

export function stopSpeaking() {
  if (activeHtmlAudio) {
    try {
      activeHtmlAudio.pause();
      activeHtmlAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeHtmlAudio = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function buildCacheRequestUrl(voiceId, text) {
  return `https://kagi-cache.local/tts/${encodeURIComponent(voiceId)}/${encodeURIComponent(text)}`;
}

async function getElevenLabsBlobUrl(text, apiKey, voiceId) {
  const memKey = `${voiceId}::${text}`;
  if (memoryBlobUrlCache.has(memKey)) {
    return memoryBlobUrlCache.get(memKey);
  }

  const cacheUrl = buildCacheRequestUrl(voiceId, text);

  // 1. Check persistent browser Cache API first (zero API credits!)
  if ('caches' in window) {
    try {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const cachedResp = await cache.match(cacheUrl);
      if (cachedResp) {
        const blob = await cachedResp.blob();
        const url = URL.createObjectURL(blob);
        memoryBlobUrlCache.set(memKey, url);
        return url;
      }
    } catch {
      // Cache API unavailable in this context; continue to network
    }
  }

  // 2. Fetch from ElevenLabs API (eleven_multilingual_v2 speaks natural Japanese)
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg'
      },
      body: JSON.stringify({
        text,
        model_id: DEFAULT_MODEL_ID,
        voice_settings: {
          stability: 0.55,
          similarity_boost: 0.78
        }
      })
    }
  );

  if (!response.ok) {
    throw new Error(`ElevenLabs HTTP ${response.status}`);
  }

  const audioBuffer = await response.arrayBuffer();
  const blob = new Blob([audioBuffer], { type: 'audio/mpeg' });

  // Save in persistent Cache API for instant free replays
  if ('caches' in window) {
    try {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      await cache.put(
        cacheUrl,
        new Response(blob.slice(0), { headers: { 'Content-Type': 'audio/mpeg' } })
      );
    } catch {
      // ignore quota/cache errors
    }
  }

  const url = URL.createObjectURL(blob);
  memoryBlobUrlCache.set(memKey, url);
  return url;
}

function speakWithBrowserFallback(cleanText, { slow = false, onStart, onEnd } = {}) {
  if (!('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = 'ja-JP';
    utter.rate = slow ? 0.62 : 0.94;
    utter.pitch = 1.0;

    const voice = cachedJaVoice || findBestJapaneseVoice();
    if (voice) utter.voice = voice;

    utter.onstart = () => { if (onStart) onStart(); };
    utter.onend = () => { if (onEnd) onEnd(); };
    utter.onerror = () => { if (onEnd) onEnd(); };

    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    if (onEnd) onEnd();
    return false;
  }
}

export async function speakJapanese(text, { slow = false, onStart, onEnd, onError } = {}) {
  if (!text) {
    if (onEnd) onEnd();
    return false;
  }

  stopSpeaking();
  const cleanText = String(text).replace(/〜/g, '');
  const apiKey = getElevenLabsKey();

  if (apiKey) {
    try {
      if (onStart) onStart();
      const blobUrl = await getElevenLabsBlobUrl(cleanText, apiKey, activeVoiceId);
      const audio = new Audio(blobUrl);
      audio.playbackRate = slow ? 0.72 : 1.0;
      activeHtmlAudio = audio;

      audio.onended = () => {
        if (activeHtmlAudio === audio) activeHtmlAudio = null;
        if (onEnd) onEnd();
      };
      audio.onerror = () => {
        if (activeHtmlAudio === audio) activeHtmlAudio = null;
        if (onEnd) onEnd();
      };

      await audio.play();
      return true;
    } catch (err) {
      console.warn('ElevenLabs TTS failed, falling back to browser voice:', err);
      if (onError) onError(err);
      // Seamless fallback to browser speech synthesis
      return speakWithBrowserFallback(cleanText, { slow, onStart, onEnd });
    }
  }

  return speakWithBrowserFallback(cleanText, { slow, onStart, onEnd });
}

export async function fetchElevenLabsVoices(apiKey) {
  const key = String(apiKey || getElevenLabsKey() || '').trim();
  if (!key) throw new Error('Enter your ElevenLabs API key first.');

  const resp = await fetch('https://api.elevenlabs.io/v1/voices', {
    headers: { 'xi-api-key': key }
  });
  if (!resp.ok) {
    throw new Error(`ElevenLabs error (HTTP ${resp.status}). Check your API key.`);
  }
  const data = await resp.json();
  const voices = Array.isArray(data.voices) ? data.voices : [];
  return voices.map((v) => ({
    id: v.voice_id,
    name: v.labels && v.labels.accent ? `${v.name} (${v.labels.accent})` : v.name
  }));
}

export async function clearAudioCache() {
  memoryBlobUrlCache.forEach((url) => URL.revokeObjectURL(url));
  memoryBlobUrlCache.clear();
  if ('caches' in window) {
    try {
      await caches.delete(AUDIO_CACHE_NAME);
    } catch {
      // ignore
    }
  }
}

/**
 * Tactile Web Audio sound effects (gentle, non-intrusive)
 */
export function playTone(type, enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (type === 'click') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.035);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
    return;
  }

  if (type === 'correct') {
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.075);
      gain.gain.setValueAtTime(0.001, now + idx * 0.075);
      gain.gain.linearRampToValueAtTime(0.08, now + idx * 0.075 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.075);
      osc.stop(now + idx * 0.075 + 0.24);
    });
    return;
  }

  if (type === 'wrong') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(230, now);
    osc.frequency.linearRampToValueAtTime(175, now + 0.16);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
    return;
  }

  if (type === 'unlock') {
    [523.25, 587.33, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.085;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }
}
