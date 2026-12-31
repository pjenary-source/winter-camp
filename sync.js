import {debug,simulation,saveSimulation,localParentPassword,useParentPasswordStore} from './debug.js';
import {SYNC_URL} from './sync-config.js';
import {applyProgress, mergeProgress} from './progress-merge.js';
import {fetchAnswerVoice} from './answer-voice.js';

const key = 'winter-camp-2026:' + new URL('.', import.meta.url).pathname;
export const syncAvailable = !!SYNC_URL && !debug;
const sessionKey = key + ':session';
const cacheKey = key + ':sync';
const passwordField = 'parentPasswordRecord';
let token = syncAvailable ? read(sessionKey, '') : '';
let cache = token ? read(cacheKey, null) : null;
let serverCopy = cache?.base ?? {};
let progress = debug ? simulation : cache?.progress ?? read(key, {})?.winterCamp2026 ?? {};
if (!progress || typeof progress !== 'object' || Array.isArray(progress)) progress = {};
let settings = null, timer, running, change = () => {};
let expired = false;
let status = token ? '正在同步…' : '未登录';

function read(name, fallback) {
  try { return JSON.parse(localStorage.getItem(name)) ?? fallback; }
  catch { return fallback; }
}

function put(name, value) {
  try {
    if (value === null) localStorage.removeItem(name);
    else localStorage.setItem(name, JSON.stringify(value));
    return true;
  } catch { return false; }
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const clone = obj => JSON.parse(JSON.stringify(obj));
export const signedIn = () => !!token;
export const needsLogin = () => !token || expired;
export const currentSettings = () => settings;
export const currentProgress = () => progress;
export const syncStatus = () => status;
export const onSyncChange = callback => { change = callback; };

export function sharedAnswerVoice() {
  if (needsLogin()) return null;
  return (text, signal) => fetchAnswerVoice(SYNC_URL.replace(/\/+$/, '') + '/qa-voice', text, signal, token);
}

function passwordRecord(progress) {
  const record = progress?.[passwordField];
  return typeof record === 'string' && /^[a-f0-9]{32}:[a-f0-9]{64}$/.test(record) ? record : '';
}

function localPasswordRecord() {
  try { return localParentPassword.read(); }
  catch { return ''; }
}

const debugAccount = debug && !!read(sessionKey, '');
useParentPasswordStore({
  read() {
    if (debugAccount) return passwordRecord(read(cacheKey, null)?.base);
    return token ? passwordRecord(serverCopy) : localParentPassword.read();
  },
  async write(value, previous) {
    if (debugAccount) throw Error('请先退出调试模式，再修改家庭账号的家长密码。');
    if (!token) return localParentPassword.write(value);
    while (running) await running;
    if (needsLogin()) throw Error('请重新登录后再修改家长密码。');
    running = exchange({value, previous}).finally(() => { running = null; });
    await running;
  },
  description() {
    if (debugAccount) return '当前使用该账号上次同步的家长密码。';
    return token ? '家长密码会同步到同一家庭账号的设备。' : '登录家庭账号后可以同步家长密码。';
  }
});

async function api(path, method = 'GET', payload, timeout = 12000) {
  if(debug)throw Error("调试模式下账号服务已停用");
  let response;
  try {
    response = await fetch(SYNC_URL.replace(/\/+$/, '') + path, {
      method, credentials: 'omit', redirect: 'error', cache: 'no-store',
      signal: AbortSignal.timeout(timeout),
      headers: {...(token && {Authorization: 'Bearer ' + token}), ...(payload && {'Content-Type': 'application/json'})},
      body: payload && JSON.stringify(payload)
    });
  } catch { throw Error('无法连接同步服务，请稍后再试。'); }
  const data = await response.json().catch(() => ({}));
  if (!response.ok && response.status !== 409) {
    if (response.status === 401 && path !== '/login') {
      expired = true;
      status = '登录已过期，请重新登录';
      change(false);
    }
    throw Object.assign(Error(data.error || '同步请求未成功（HTTP ' + response.status + '）'),
      {status: response.status, modelStatus: data.modelStatus});
  }
  return data;
}

function persist() {
  if(debug)return saveSimulation();
  return token ? put(cacheKey, {progress, base: serverCopy}) : put(key, {winterCamp2026: progress});
}

export function queueProgress() {
  const stored = persist();
  if (token && syncAvailable && !expired) {
    status = '等待同步…';
    clearTimeout(timer);
    timer = setTimeout(() => syncNow().catch(() => {}), 650);
  }
  return stored;
}

export async function syncNow() {
  if (!token || !syncAvailable || expired) return;
  if (running) return running;
  running = exchange().finally(() => { running = null; });
  return running;
}

async function exchange(passwordChange) {
  status = '正在同步…';
  const before = clone(progress);
  try {
    let remote = await api('/profile');
    for (let attempt = 0; attempt < 4; attempt++) {
      const serverPassword = passwordRecord(remote.progress);
      if (passwordChange && serverPassword !== passwordChange.previous) {
        serverCopy = {...serverCopy, [passwordField]: serverPassword};
        throw Error('家长密码已在另一台设备更新，请用新密码重试。');
      }
      const merged = {...mergeProgress(serverCopy, clone(progress), remote.progress)};
      // 已有账号密码优先，本机旧密码只在账号尚未设置时迁入。
      const nextPassword = passwordChange?.value || serverPassword || localPasswordRecord();
      if (nextPassword) merged[passwordField] = nextPassword;
      else delete merged[passwordField];
      if (same(merged, remote.progress)) {
        applyProgress(progress, merged);
        serverCopy = remote.progress;
        settings = remote.settings;
        persist();
        put(key, null);
        if (serverPassword) {
          try { localParentPassword.clear(); } catch { /* Browser storage can be disabled. */ }
        }
        status = '进度已同步';
        change(!same(before, progress));
        return;
      }
      const local = clone(progress);
      const result = await api('/progress', 'PUT', {revision: remote.revision, progress: merged});
      if (result.conflict) { remote = result; continue; }
      passwordChange = undefined;
      applyProgress(progress, mergeProgress(local, clone(progress), result.progress));
      serverCopy = result.progress;
      remote = result;
    }
    throw Error('另一台设备正在保存，请稍后重试。');
  } catch (error) {
    if (status !== '登录已过期，请重新登录') status = '同步暂未完成，进度已留在此设备';
    persist();
    change(false);
    throw error;
  }
}

export async function signIn(username, password) {
  const {session} = await api('/login', 'POST', {username, password});
  token = session;
  expired = false;
  put(sessionKey, session);
  persist();
  await syncNow();
}

export async function signOut() {
  await syncNow();
  await api('/logout', 'POST');
  put(sessionKey, null);
  put(cacheKey, null);
  location.reload();
}

export async function saveSharedSettings(value, initializeOnly = false) {
  const result = await api('/settings', 'PUT', {settings: value, initializeOnly});
  settings = result.settings;
}

export async function gradeShared(messages) {
  const result = await api('/grade', 'POST', {messages}, 185000);
  if (!result.job) return result.text;
  const deadline = Date.now() + 185000;
  while (Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 3000));
    const job = await api('/grade/' + result.job);
    if (job.state === 'done') return job.text;
    if (job.state === 'failed') throw Object.assign(Error('点评请求未成功，请检查模型设置，稍后可以补评。'),
      {modelStatus: job.modelStatus});
  }
  throw Error('点评请求未成功，请稍后重试。');
}

if (syncAvailable) {
  const refresh = () => syncNow().catch(() => {});
  window.addEventListener('online', refresh);
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !same(progress, serverCopy)) refresh();
  });
  setInterval(() => { if (!document.hidden) refresh(); }, 60000);
}
