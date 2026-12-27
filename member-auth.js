(function() {
  'use strict';
  const API = 'https://script.google.com/macros/s/AKfycbw3YuxxVYaIeTxjsRYNDSAsITzyfnBwJCwmk4i01exnys6NRI1nHYvcLWMvqApRPUS1hg/exec';
  const get = id => document.getElementById(id);
  const form = get('member-auth-form');
  if (!form) return;
  const idInput = get('member-id-input'), passwordInput = get('member-pass-input');
  const loginButton = get('member-login-btn'), errorBox = get('auth-error-msg');
  const lockScreen = get('member-lock-screen'), content = get('member-unlocked-content'), list = get('member-resource-list');
  const announcementList = get('member-announcement-list');
  let session = null, expirationTimer = null, generation = 0, officerLinked = false;
  try { sessionStorage.removeItem('tku_fnt_member_session_v1'); } catch (_) {}
  function message(text, error = false) {
    errorBox.style.display = text ? 'block' : 'none';
    errorBox.style.color = error ? '#ef4444' : 'var(--primary)';
    errorBox.style.borderColor = error ? '#ef4444' : 'var(--primary)';
    errorBox.textContent = text;
  }
  function reset(text = '') {
    const linked = officerLinked; officerLinked = false;
    if (linked) window.FntAdmin?.endMemberSession();
    generation++; session = null; clearTimeout(expirationTimer); expirationTimer = null;
    passwordInput.value = ''; list.replaceChildren(); announcementList?.replaceChildren(); content.style.display = 'none'; lockScreen.style.display = 'block'; loginButton.disabled = false;
    message(text, Boolean(text));
  }
  async function request(payload) {
    const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 60000);
    try {
      const response = await fetch(API, { method: 'POST', body: JSON.stringify(payload), signal: controller.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!response.ok) throw new Error('Request failed');
      const result = await response.json();
      if (!result || result.success !== true) throw new Error('Verification failed');
      return result;
    } finally { clearTimeout(timeout); }
  }
  function safeHref(value) {
    if (typeof value !== 'string' || /[\\\u0000-\u0020\u007f]/.test(value)) return null;
    if (!/^https:\/\//i.test(value) && !/^[a-z0-9_-]+\.html$/i.test(value)) return null;
    try { const url = new URL(value, window.location.href); return url.protocol === 'https:' && !url.username && !url.password ? url.href : null; } catch (_) { return null; }
  }
  function renderResources(resources) {
    list.replaceChildren();
    resources.slice(0, 500).forEach(item => {
      if (!item || typeof item.title !== 'string') return;
      const card = document.createElement('div'); card.className = 'mech-card';
      const heading = document.createElement('h3'); heading.textContent = item.title;
      const description = document.createElement('p'); description.textContent = typeof item.description === 'string' ? item.description : '';
      card.append(heading, description);
      if (item.download === true && typeof item.id === 'string' && /^[a-z0-9-]{1,80}$/.test(item.id)) {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'mode-btn resource-link-text'; button.textContent = '下載社員教材 ZIP';
        button.addEventListener('click', () => download(item.id, button)); card.appendChild(button);
      } else {
        const href = safeHref(item.href); if (!href) return;
        const link = document.createElement('a'); link.href = href; link.textContent = '查看詳情 →'; link.className = 'resource-link-text';
        if (new URL(href).origin !== window.location.origin) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
        card.appendChild(link);
      }
      list.appendChild(card);
    });
  }
  async function loadMemberAnnouncements(current, version) {
    if (!announcementList) return;
    announcementList.textContent = '正在讀取社員公告…';
    try {
      const data = await window.FntAnnouncements.list('memberAnnouncements', current.token);
      if (version !== generation || session !== current) return;
      if (!Array.isArray(data.announcements)) throw new Error('Invalid announcements');
      announcementList.replaceChildren();
      if (!data.announcements.length) { announcementList.textContent = '目前沒有社員專屬公告。'; return; }
      data.announcements.slice(0, 100).forEach(item => {
        if (!item || typeof item.title !== 'string') return;
        const card = document.createElement('article'); card.className = 'mech-card';
        const tag = document.createElement('span'); tag.className = 'hud-tag'; tag.textContent = [item.status === '置頂' ? '置頂' : '', item.tag, item.date].filter(x => typeof x === 'string' && x).join(' · ');
        const heading = document.createElement('h3'); heading.textContent = item.title;
        const detail = document.createElement('p'); detail.style.whiteSpace = 'pre-wrap'; detail.textContent = typeof item.detail === 'string' ? item.detail : '';
        card.append(tag, heading, detail); announcementList.appendChild(card);
        window.FntAnnouncements.mount(card,item,'memberAnnouncements',current.token,()=>version===generation&&session===current);
      });
    } catch (_) { if (version === generation && session === current) announcementList.textContent = '社員公告暫時無法載入，請按重新整理公告再試。'; }
  }
  get('member-announcements-refresh')?.addEventListener('click', () => { if (session) loadMemberAnnouncements(session, generation); });
  async function download(resourceId, button) {
    const current = session, version = generation;
    if (!current) { reset('登入已失效，請重新登入。'); return; }
    button.disabled = true; button.textContent = '正在驗證權限並準備檔案…';
    try {
      const result = await request({ action: 'download', token: current.token, resourceId });
      if (version !== generation || session !== current) return;
      if (result.mimeType !== 'application/zip' || typeof result.filename !== 'string' || !/^[a-z0-9_-]+\.zip$/i.test(result.filename) || typeof result.base64 !== 'string' || result.base64.length > 12000000 || !/^[a-f0-9]{64}$/.test(result.sha256)) throw new Error('Invalid file');
      const bytes = Uint8Array.from(atob(result.base64), char => char.charCodeAt(0));
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
      if (hex !== result.sha256 || version !== generation || session !== current) throw new Error('Invalid file digest');
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/zip' }));
      const link = document.createElement('a'); link.href = url; link.download = result.filename; document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000); button.textContent = '下載完成，可再次下載';
    } catch (_) { if (version === generation) button.textContent = '下載失敗，請重新登入後再試'; }
    finally { button.disabled = false; }
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const studentId = idInput.value.trim(), password = passwordInput.value;
    if (!/^[0-9]{9}$/.test(studentId) || !password || password.length > 256) return;
    const version = ++generation; loginButton.disabled = true; message('正在安全驗證身分，請稍候…');
    try {
      const result = await request({ action: 'login', studentId, password }); passwordInput.value = '';
      if (version !== generation) return;
      if (result.apiVersion !== 6 || typeof result.token !== 'string' || !/^[a-f0-9]{64}$/.test(result.token) || !Number.isFinite(result.expiresAt) || result.expiresAt <= Date.now()) throw new Error('Invalid session');
      const current = { token: result.token, expiresAt: result.expiresAt }; session = current;
      const data = await request({ action: 'resources', token: current.token });
      if (version !== generation || session !== current) return;
      if (!Array.isArray(data.resources)) throw new Error('Invalid resources');
      const identity = window.FntAdmin?.identifyMember ? await window.FntAdmin.identifyMember(current) : {role:'member'};
      if (version !== generation || session !== current) return;
      renderResources(data.resources); get('member-welcome-tag').textContent = '歡迎，' + (typeof data.name === 'string' ? data.name : '社員');
      lockScreen.style.display = 'none'; content.style.display = 'block';
      loadMemberAnnouncements(current, version); idInput.value = ''; message('');
      expirationTimer = setTimeout(() => reset('登入已逾時，請重新登入。'), Math.min(result.expiresAt - Date.now(), 1800000));
      if (identity.role === 'officer') {
        officerLinked = true;
        await window.FntAdmin.useMemberSession(current);
        if (version !== generation || session !== current) {window.FntAdmin.endMemberSession();return;}
      }
    } catch (_) { if (version === generation) reset('驗證未通過或暫時無法登入，請稍後再試或聯絡幹部。'); }
    finally { passwordInput.value = ''; if (version === generation) loginButton.disabled = false; }
  });
  get('member-logout-btn').addEventListener('click', () => { const previous = session; reset(); if (previous) request({ action: 'logout', token: previous.token }).catch(() => {}); });
  get('open-member-zone')?.addEventListener('click', () => document.querySelector('[data-target="member-zone"]')?.click());
  window.addEventListener?.('admin-session-ended', () => {
    if (!officerLinked) return;
    const previous = session; officerLinked = false; reset('管理登入已結束，請重新登入。');
    if (previous) request({action:'logout',token:previous.token}).catch(()=>{});
  });
  reset();
})();
