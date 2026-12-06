/**
 * KAGI (鍵) — Cross-Device Cloud Sync (Private GitHub Gist) & Quick Sync Code
 * - Keeps your GitHub token strictly local on-device (never uploaded or exported).
 * - Automatically finds or creates a private Gist named `kagi-japanese-sync.json`.
 * - Smart conflict-free merge so phone, iPad, and desktop never overwrite each other.
 */

const GH_TOKEN_KEY = 'kagi_github_sync_token_v1';
const GH_GIST_ID_KEY = 'kagi_github_sync_gist_id_v1';
const GH_LAST_SYNC_KEY = 'kagi_github_last_sync_v1';
const GIST_FILENAME = 'kagi-japanese-sync.json';
const GIST_DESCRIPTION = 'KAGI Personal Japanese Lock — Private Sync Vault';

export function getSyncToken() {
  try {
    return localStorage.getItem(GH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setSyncToken(token) {
  try {
    const trimmed = String(token || '').trim();
    if (trimmed) {
      localStorage.setItem(GH_TOKEN_KEY, trimmed);
    } else {
      localStorage.removeItem(GH_TOKEN_KEY);
      localStorage.removeItem(GH_GIST_ID_KEY);
      localStorage.removeItem(GH_LAST_SYNC_KEY);
    }
  } catch (err) {
    console.error('Failed to save sync token:', err);
  }
}

export function getSyncGistId() {
  try {
    return localStorage.getItem(GH_GIST_ID_KEY) || '';
  } catch {
    return '';
  }
}

export function setSyncGistId(id) {
  try {
    if (id) localStorage.setItem(GH_GIST_ID_KEY, String(id).trim());
    else localStorage.removeItem(GH_GIST_ID_KEY);
  } catch {
    // ignore
  }
}

export function getLastSyncTime() {
  try {
    return localStorage.getItem(GH_LAST_SYNC_KEY) || '';
  } catch {
    return '';
  }
}

function setLastSyncTime(iso) {
  try {
    localStorage.setItem(GH_LAST_SYNC_KEY, iso || new Date().toISOString());
  } catch {
    // ignore
  }
}

export function isCloudSyncConfigured() {
  return Boolean(getSyncToken());
}

/**
 * Conflict-free merge of local and remote KAGI states.
 * Preserves the newest SRS review per item, unions custom cards, and keeps best streaks/stats.
 */
export function mergeStates(local, remote) {
  if (!remote || typeof remote !== 'object') return local;
  if (!local || typeof local !== 'object') return remote;

  const localUpdated = Number(local.updatedAt || 0);
  const remoteUpdated = Number(remote.updatedAt || 0);
  const remoteNewer = remoteUpdated >= localUpdated;

  const pickRecord = (a, b) => {
    if (!a) return b;
    if (!b) return a;
    const ta = Number(a.lastReviewed || 0);
    const tb = Number(b.lastReviewed || 0);
    if (tb > ta) return b;
    if (ta > tb) return a;
    return (b.reps || 0) >= (a.reps || 0) ? b : a;
  };

  const mergeSrsMap = (mapA = {}, mapB = {}) => {
    const keys = new Set([...Object.keys(mapA || {}), ...Object.keys(mapB || {})]);
    const merged = {};
    keys.forEach((k) => {
      merged[k] = pickRecord(mapA[k], mapB[k]);
    });
    return merged;
  };

  // Union custom items by id (newer list order preserved)
  const customMap = new Map();
  [...(remote.customItems || []), ...(local.customItems || [])].forEach((item) => {
    if (item && item.id && !customMap.has(item.id)) {
      customMap.set(item.id, item);
    }
  });

  // Merge stats
  const ls = local.stats || {};
  const rs = remote.stats || {};
  const newerDate = (d1, d2) => {
    if (!d1) return d2 || null;
    if (!d2) return d1 || null;
    return d1 >= d2 ? d1 : d2;
  };

  const latestTodayDate = newerDate(ls.todayDate, rs.todayDate);
  let todayAnswered = 0;
  let todayMistakes = [];
  if (ls.todayDate === latestTodayDate && rs.todayDate === latestTodayDate) {
    todayAnswered = Math.max(ls.todayAnswered || 0, rs.todayAnswered || 0);
    const mMap = new Map();
    [...(ls.todayMistakes || []), ...(rs.todayMistakes || [])].forEach((m) => {
      if (!m || !m.id) return;
      const key = `${m.type || 'vocab'}::${m.id}`;
      const existing = mMap.get(key);
      if (!existing || (m.at || 0) > (existing.at || 0)) mMap.set(key, m);
    });
    todayMistakes = [...mMap.values()].sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 40);
  } else if (rs.todayDate === latestTodayDate) {
    todayAnswered = rs.todayAnswered || 0;
    todayMistakes = Array.isArray(rs.todayMistakes) ? rs.todayMistakes : [];
  } else {
    todayAnswered = ls.todayAnswered || 0;
    todayMistakes = Array.isArray(ls.todayMistakes) ? ls.todayMistakes : [];
  }

  const localHasProfile = Boolean(local.profile && local.profile.pinHash);
  const remoteHasProfile = Boolean(remote.profile && remote.profile.pinHash);
  const chosenProfile =
    remoteHasProfile && (!localHasProfile || remoteNewer)
      ? { ...(local.profile || {}), ...(remote.profile || {}) }
      : { ...(remote.profile || {}), ...(local.profile || {}) };

  const chosenPrefs = remoteNewer
    ? {
        ...(local.prefs || {}),
        ...(remote.prefs || {}),
        modes: { ...((local.prefs && local.prefs.modes) || {}), ...((remote.prefs && remote.prefs.modes) || {}) }
      }
    : {
        ...(remote.prefs || {}),
        ...(local.prefs || {}),
        modes: { ...((remote.prefs && remote.prefs.modes) || {}), ...((local.prefs && local.prefs.modes) || {}) }
      };

  const chosenAdaptive = remoteNewer
    ? { ...(local.adaptive || {}), ...(remote.adaptive || {}) }
    : { ...(remote.adaptive || {}), ...(local.adaptive || {}) };

  return {
    version: Math.max(local.version || 1, remote.version || 1),
    updatedAt: Math.max(localUpdated, remoteUpdated, Date.now()),
    profile: chosenProfile,
    adaptive: chosenAdaptive,
    stats: {
      streak: Math.max(ls.streak || 0, rs.streak || 0),
      bestStreak: Math.max(ls.bestStreak || 0, rs.bestStreak || 0),
      lastStudyDate: newerDate(ls.lastStudyDate, rs.lastStudyDate),
      dailyUnlockedDate: newerDate(ls.dailyUnlockedDate, rs.dailyUnlockedDate),
      todayDate: latestTodayDate,
      todayAnswered,
      todayMistakes,
      totalAnswered: Math.max(ls.totalAnswered || 0, rs.totalAnswered || 0),
      totalCorrect: Math.max(ls.totalCorrect || 0, rs.totalCorrect || 0)
    },
    prefs: chosenPrefs,
    srs: mergeSrsMap(local.srs, remote.srs),
    grammarSrs: mergeSrsMap(local.grammarSrs, remote.grammarSrs),
    customItems: [...customMap.values()]
  };
}

// ============================================================================
// GITHUB PRIVATE GIST API
// ============================================================================

async function ghFetch(url, token, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  if (!res.ok) {
    let detail = `GitHub API error (${res.status})`;
    try {
      const errJson = await res.json();
      if (errJson && errJson.message) detail = errJson.message;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }
  return res.json();
}

async function findExistingGistId(token) {
  const savedId = getSyncGistId();
  if (savedId) {
    try {
      const gist = await ghFetch(`https://api.github.com/gists/${encodeURIComponent(savedId)}`, token);
      if (gist && gist.files && gist.files[GIST_FILENAME]) return savedId;
    } catch {
      // Saved gist no longer valid; search account gists below
      setSyncGistId('');
    }
  }

  const gists = await ghFetch('https://api.github.com/gists?per_page=100', token);
  if (Array.isArray(gists)) {
    const match = gists.find((g) => g && g.files && g.files[GIST_FILENAME]);
    if (match && match.id) {
      setSyncGistId(match.id);
      return match.id;
    }
  }
  return '';
}

async function fetchRemoteState(token, gistId) {
  const gist = await ghFetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, token);
  const file = gist && gist.files && gist.files[GIST_FILENAME];
  if (!file) return null;

  let content = file.content || '';
  if (file.truncated && file.raw_url) {
    const rawRes = await fetch(file.raw_url);
    content = await rawRes.text();
  }
  const parsed = JSON.parse(content);
  return parsed.data || parsed;
}

async function uploadStateToGist(token, gistId, state) {
  const payload = JSON.stringify(
    {
      app: 'KAGI Personal Japanese Lock',
      syncedAt: new Date().toISOString(),
      data: state
    },
    null,
    2
  );

  if (gistId) {
    await ghFetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, token, {
      method: 'PATCH',
      body: JSON.stringify({
        description: GIST_DESCRIPTION,
        files: { [GIST_FILENAME]: { content: payload } }
      })
    });
    return gistId;
  }

  const created = await ghFetch('https://api.github.com/gists', token, {
    method: 'POST',
    body: JSON.stringify({
      description: GIST_DESCRIPTION,
      public: false,
      files: { [GIST_FILENAME]: { content: payload } }
    })
  });
  if (created && created.id) {
    setSyncGistId(created.id);
    return created.id;
  }
  throw new Error('Could not create private sync Gist.');
}

/**
 * Full two-way cloud sync: pulls remote Gist (if it exists), merges conflict-free with local state,
 * and pushes the merged state back to the private Gist.
 */
export async function syncWithGitHubGist(localState, { tokenOverride = '' } = {}) {
  const token = String(tokenOverride || getSyncToken()).trim();
  if (!token) throw new Error('No GitHub sync token configured.');

  let gistId = await findExistingGistId(token);
  let merged = { ...localState, updatedAt: localState.updatedAt || Date.now() };
  let pulledRemote = false;

  if (gistId) {
    try {
      const remoteState = await fetchRemoteState(token, gistId);
      if (remoteState && typeof remoteState === 'object') {
        merged = mergeStates(merged, remoteState);
        pulledRemote = true;
      }
    } catch (err) {
      console.warn('Could not parse existing Gist, overwriting with local:', err);
    }
  }

  // Only push if we have a real profile (avoid overwriting a valid remote vault with a blank setup screen)
  if (merged.profile && merged.profile.pinHash) {
    gistId = await uploadStateToGist(token, gistId, merged);
    setLastSyncTime(new Date().toISOString());
  }

  return { state: merged, gistId, pulledRemote };
}

// ============================================================================
// QUICK SYNC CODE (Compact Copy-Paste Transfer Between Phone & iPad)
// ============================================================================

function bytesToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64) {
  const norm = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padded = norm + '='.repeat((4 - (norm.length % 4)) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

export async function encodeSyncCode(state) {
  const json = JSON.stringify({ v: 1, data: state });
  const rawBytes = new TextEncoder().encode(json);

  if (typeof CompressionStream !== 'undefined' && typeof Blob !== 'undefined') {
    try {
      const stream = new Blob([rawBytes]).stream().pipeThrough(new CompressionStream('gzip'));
      const compressed = new Uint8Array(await new Response(stream).arrayBuffer());
      if (compressed.length > 0) {
        return `KAGI1Z:${bytesToBase64Url(compressed)}`;
      }
    } catch {
      // fallback to plain base64url
    }
  }
  return `KAGI1:${bytesToBase64Url(rawBytes)}`;
}

export async function decodeSyncCode(rawCode) {
  const trimmed = String(rawCode || '').trim();
  if (!trimmed) throw new Error('Paste a KAGI Sync Code first.');

  // Helpful guard if user accidentally pasted a GitHub token into the Sync Code field
  if (/^(ghp_|github_pat_|gho_|ghu_)/i.test(trimmed)) {
    throw new Error('That looks like a GitHub token — paste it in the GitHub Personal Access Token box instead.');
  }

  // Strip line breaks / spaces introduced by Notes, Messages, or AirDrop
  const compact = trimmed.replace(/\s+/g, '');

  let jsonText = '';
  try {
    if (/^KAGI1Z:/i.test(compact)) {
      const bytes = base64UrlToBytes(compact.slice(7));
      if (typeof DecompressionStream === 'undefined') {
        throw new Error('This browser cannot decompress KAGI1Z codes. Use Export/Import Backup (.json) instead.');
      }
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      const decompressed = await new Response(stream).arrayBuffer();
      jsonText = new TextDecoder().decode(decompressed);
    } else if (/^KAGI1:/i.test(compact)) {
      const bytes = base64UrlToBytes(compact.slice(6));
      jsonText = new TextDecoder().decode(bytes);
    } else if (trimmed.startsWith('{')) {
      jsonText = trimmed;
    } else {
      throw new Error('Not a valid KAGI Sync Code. Copy it using "Copy My Sync Code" on your other device (starts with KAGI1Z:).');
    }
  } catch (err) {
    if (err && err.message && err.message.startsWith('Not a valid')) throw err;
    if (err && err.message && err.message.startsWith('This browser')) throw err;
    throw new Error('Sync Code looks incomplete or corrupted — try clicking "Copy My Sync Code" again.');
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Sync Code could not be read — make sure the entire KAGI1Z:... code was copied.');
  }

  const data = parsed && (parsed.data || parsed);
  if (!data || typeof data !== 'object' || !data.profile) {
    throw new Error('Invalid KAGI Sync Code.');
  }
  return data;
}
