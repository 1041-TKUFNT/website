// =====================================================================
// 淡江大學機器人研究社 (@tku_fnt) 全站共用腳本 (script.js - 完整穩定版)
// =====================================================================
(function() {
  if (window.__TKU_FNT_SCRIPT_LOADED__) return;
  window.__TKU_FNT_SCRIPT_LOADED__ = true;


  // Treat remote data as text, and permit only HTTPS links or local HTML pages.
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function safeLink(value, allowLocal = false) {
    if (typeof value !== 'string' || /[\\\u0000-\u0020\u007f]/.test(value)) return null;
    try {
      const local = allowLocal && /^\/?[a-z0-9][a-z0-9/_-]*\.html(?:[?#].*)?$/i.test(value);
      if (!local && !/^https:\/\//i.test(value)) return null;
      const url = new URL(value, window.location.href);
      if (url.protocol !== 'https:' || url.username || url.password) return null;
      if (local && url.origin !== window.location.origin) return null;
      return url.href;
    } catch (_) { return null; }
  }

  // -------------------------------------------------------------------
  // 0. 手機版漢堡選單自動生成
  // -------------------------------------------------------------------
  const headerEl = document.querySelector('header');
  const navEl = document.querySelector('header nav');
  // Keep content below the actual header, including wrapped links and the mobile menu.
  if (headerEl) {
    const updateHeaderSpace = () => {
      document.documentElement.style.setProperty('--content-top',
        Math.ceil(headerEl.getBoundingClientRect().bottom + 24) + 'px');
    };
    updateHeaderSpace();
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(updateHeaderSpace).observe(headerEl);
    window.addEventListener('resize', updateHeaderSpace);
  }
  if (headerEl && navEl && !document.querySelector('.mobile-menu-btn')) {
    const menuBtn = document.createElement('button');
    menuBtn.className = 'mobile-menu-btn';
    menuBtn.setAttribute('aria-label', '切換導覽選單');
    menuBtn.textContent = '☰';
    headerEl.insertBefore(menuBtn, navEl);

    menuBtn.addEventListener('click', () => {
      const isOpen = navEl.classList.toggle('nav-open');
      menuBtn.textContent = isOpen ? '✕' : '☰';
    });
  }

  // -------------------------------------------------------------------
  // 1. 雙主題切換（PCB 銅箔工作台 <-> 工程製圖描圖紙）
  // -------------------------------------------------------------------
  const toggleBtn = document.getElementById('blueprint-toggle');
  if (localStorage.getItem('tku_paper_mode') === 'on') {
    document.body.classList.add('blueprint-mode');
    if (toggleBtn) toggleBtn.textContent = '返回銅箔工作台';
  } else {
    if (toggleBtn) toggleBtn.textContent = '切換製圖紙模式';
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      document.body.classList.toggle('blueprint-mode');
      const isPaper = document.body.classList.contains('blueprint-mode');
      localStorage.setItem('tku_paper_mode', isPaper ? 'on' : 'off');
      toggleBtn.textContent = isPaper ? '返回銅箔工作台' : '切換製圖紙模式';
    });
  }

  // -------------------------------------------------------------------
  // 2. 分頁切換（支援 schedule.html 當期 / 歷屆課表切換）
  // -------------------------------------------------------------------
  const tabBtns = document.querySelectorAll('.tab-btn');
  const zonePanels = document.querySelectorAll('.zone-panel');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      zonePanels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const target = document.getElementById(btn.dataset.target);
      if (target) target.classList.add('active');
    });
  });

  // -------------------------------------------------------------------
  // 3. FAQ 折疊手風琴
  // -------------------------------------------------------------------
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const isActive = item.classList.contains('active');
      document.querySelectorAll('.faq-item').forEach(el => el.classList.remove('active'));
      if (!isActive) item.classList.add('active');
    });
  });

  // -------------------------------------------------------------------
  // 4. 駭客解碼文字微互動
  // -------------------------------------------------------------------
  const scrambleChars = '01ABCDEF#$%';
  document.querySelectorAll('.scramble').forEach(el => {
    el.addEventListener('mouseenter', () => {
      const orig = el.dataset.text || el.textContent;
      let iter = 0;
      clearInterval(el.timer);
      el.timer = setInterval(() => {
        el.textContent = orig
          .split('')
          .map((c, i) => (i < iter ? orig[i] : scrambleChars[Math.floor(Math.random() * scrambleChars.length)]))
          .join('');
        if (iter >= orig.length) clearInterval(el.timer);
        iter += 0.5;
      }, 25);
    });
  });

  // -------------------------------------------------------------------
  // 5. 低干擾工程節點背景
  // -------------------------------------------------------------------
  const canvas = document.getElementById('circuit-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const nodes = [];
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    for (let i = 0; i < 36; i++) {
      nodes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45
      });
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isPaper = document.body.classList.contains('blueprint-mode');
      const color = isPaper ? '24, 24, 27' : '229, 169, 60';

      nodes.forEach((n, i) => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;

        ctx.fillStyle = `rgba(${color}, 0.7)`;
        ctx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);

        for (let j = i + 1; j < nodes.length; j++) {
          const dist = Math.hypot(n.x - nodes[j].x, n.y - nodes[j].y);
          if (dist < 110) {
            ctx.strokeStyle = `rgba(${color}, ${(1 - dist / 110) * 0.35})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  // -------------------------------------------------------------------
  // 6. 專題競賽頁面：截止日自動倒數 & 全網競賽情報自動抓取
  // -------------------------------------------------------------------
  document.querySelectorAll('.comp-card').forEach(card => {
    const deadlineStr = card.dataset.deadline;
    const badge = card.querySelector('.countdown-badge');
    if (!deadlineStr || !badge) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadline = new Date(deadlineStr);
    const diffDays = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      badge.textContent = '本屆已截止 / 關注下屆';
      badge.classList.add('expired');
    } else if (diffDays <= 30) {
      badge.textContent = `剩餘 ${diffDays} 天截止`;
      badge.classList.add('urgent');
    } else {
      badge.textContent = `開放中（剩 ${diffDays} 天）`;
    }
  });

  const liveFeedContainer = document.getElementById('live-comp-feed');
  const liveStatusEl = document.getElementById('live-feed-status');

  async function fetchLiveCompetitions(keyword = '台灣 機器人 競賽 報名') {
    if (!liveFeedContainer || !liveStatusEl) return;
    liveStatusEl.textContent = `正在掃描「${keyword}」最新公告...`;
    liveFeedContainer.innerHTML = '';

    const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(keyword)}&hl=zh-TW&gl=TW&ceid=TW:zh-Hant`;
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;

    try {
      const response = await fetch(apiUrl);
      const data = await response.json();

      if (data.status === 'ok' && Array.isArray(data.items) && data.items.length > 0) {
        liveStatusEl.textContent = `已自動同步最新 ${Math.min(data.items.length, 6)} 筆相關競賽動態：`;

        data.items.slice(0, 6).forEach(item => {
          if (!item || typeof item !== 'object') return;
          const href = safeLink(item.link);
          if (!href) return;
          const pubDate = item.pubDate ? String(item.pubDate).split(' ')[0] : '近期公告';
          const cleanTitle = String(item.title ?? '').replace(/\s-\s[^-]+$/, '');
          const sourceName = item.author || '競賽情報網';

          const card = document.createElement('a');
          card.href = href;
          card.target = '_blank';
          card.rel = 'noopener noreferrer';
          card.className = 'mech-card';
          card.innerHTML = `
            <div>
              <span class="module-id">AUTO-SYNC // ${escapeHtml(pubDate)}</span>
              <h3 style="font-size: 1.1rem;">${escapeHtml(cleanTitle)}</h3>
              <p style="font-size: 0.85rem; margin-top: 8px;">情報來源：${escapeHtml(sourceName)}</p>
            </div>
            <span class="resource-link-text">查看詳細公告與簡章 ↗</span>
          `;
          liveFeedContainer.appendChild(card);
        });
      } else {
        liveStatusEl.textContent = '目前暫無新的自動抓取結果，請參考上方精選賽事。';
      }
    } catch (err) {
      liveStatusEl.innerHTML =
        '自動雷達連線受限，可直接前往 <a href="https://bhuntr.com/tw/competitions?q=機器人" target="_blank" rel="noopener noreferrer" style="color:var(--primary);">獎金獵人機器人競賽專區 ↗</a> 查看最新比賽。';
    }
  }

  if (liveFeedContainer) {
    fetchLiveCompetitions();
    document.querySelectorAll('.feed-filters .mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.feed-filters .mode-btn').forEach(b => b.classList.remove('active-filter'));
        btn.classList.add('active-filter');
        fetchLiveCompetitions(btn.dataset.query);
      });
    });
  }

  // -------------------------------------------------------------------
  // 7. 創客靈感與開源專案自動雷達
  // -------------------------------------------------------------------
  async function loadMakerFeed(containerId, statusId, sourceType = 'hackaday', limit = 6) {
    const container = document.getElementById(containerId);
    const statusEl = document.getElementById(statusId);
    if (!container) return;

    container.innerHTML = '';

    if (sourceType === 'github') {
      if (statusEl) statusEl.textContent = '正在向 GitHub 檢索最新機器人與 ESP32 開源專案...';
      try {
        const ghUrl = 'https://api.github.com/search/repositories?q=topic:robotics+OR+topic:esp32+OR+topic:arduino&sort=updated&order=desc&per_page=' + limit;
        const res = await fetch(ghUrl);
        const data = await res.json();

        if (Array.isArray(data.items) && data.items.length > 0) {
          if (statusEl) statusEl.textContent = `已同步最新 ${data.items.length} 個 GitHub 機器人開源專案：`;
          data.items.slice(0, limit).forEach(repo => {
            if (!repo || typeof repo !== 'object') return;
            const href = safeLink(repo.html_url);
            if (!href) return;
            const lang = repo.language || 'Hardware / Code';
            const desc = repo.description ? String(repo.description).slice(0, 85) + (repo.description.length > 85 ? '...' : '') : '開源機器人與嵌入式硬體專題專案';

            const card = document.createElement('a');
            card.href = href;
            card.target = '_blank';
          card.rel = 'noopener noreferrer';
            card.className = 'mech-card';
            card.innerHTML = `
              <div>
                <span class="module-id">GITHUB // ★ ${escapeHtml(repo.stargazers_count)} · ${escapeHtml(lang)}</span>
                <h3 style="font-size: 1.1rem;">${escapeHtml(repo.full_name)}</h3>
                <p style="font-size: 0.85rem; margin-top: 8px;">${escapeHtml(desc)}</p>
              </div>
              <span class="resource-link-text">前往 GitHub 查看原始碼 ↗</span>
            `;
            container.appendChild(card);
          });
        }
      } catch (err) {
        if (statusEl) statusEl.textContent = 'GitHub API 連線受限，請稍後再試。';
      }
      return;
    }

    const feedConfigs = {
      hackaday: {
        label: 'Hackaday 機器人與硬體實作專題',
        rss: 'https://hackaday.com/category/robots-hacks/feed/'
      },
      arduino: {
        label: 'Arduino 官方創客專題',
        rss: 'https://blog.arduino.cc/feed/'
      },
      twnews: {
        label: '台灣機器人與 AI 應用動態',
        rss: 'https://news.google.com/rss/search?q=' + encodeURIComponent('機器人 專題 AI 自動化 台灣') + '&hl=zh-TW&gl=TW&ceid=TW:zh-Hant'
      }
    };

    const config = feedConfigs[sourceType] || feedConfigs.hackaday;
    if (statusEl) statusEl.textContent = `正在從「${config.label}」同步最新內容...`;

    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(config.rss)}`;

    try {
      const response = await fetch(apiUrl);
      const data = await response.json();

      if (data.status === 'ok' && Array.isArray(data.items) && data.items.length > 0) {
        if (statusEl) statusEl.textContent = `已自動載入最新 ${Math.min(data.items.length, limit)} 篇「${config.label}」：`;

        data.items.slice(0, limit).forEach(item => {
          if (!item || typeof item !== 'object') return;
          const href = safeLink(item.link);
          if (!href) return;
          const pubDate = item.pubDate ? String(item.pubDate).split(' ')[0] : '近期發布';
          const cleanTitle = String(item.title ?? '').replace(/\s-\s[^-]+$/, '');
          const author = item.author || config.label;

          const card = document.createElement('a');
          card.href = href;
          card.target = '_blank';
          card.rel = 'noopener noreferrer';
          card.className = 'mech-card';
          card.innerHTML = `
            <div>
              <span class="module-id">INSPIRATION // ${escapeHtml(pubDate)}</span>
              <h3 style="font-size: 1.1rem;">${escapeHtml(cleanTitle)}</h3>
              <p style="font-size: 0.85rem; margin-top: 8px;">來源：${escapeHtml(author)}</p>
            </div>
            <span class="resource-link-text">查看實作教學與細節 ↗</span>
          `;
          container.appendChild(card);
        });
      } else {
        if (statusEl) statusEl.textContent = '目前暫無新的自動抓取結果，請切換其他分類或稍後再試。';
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = '自動雷達連線受限，請檢查網路後重新整理。';
    }
  }

  if (document.getElementById('home-news-feed')) {
    loadMakerFeed('home-news-feed', 'home-news-status', 'github', 3);
  }

  if (document.getElementById('full-news-feed')) {
    loadMakerFeed('full-news-feed', 'full-news-status', 'hackaday', 6);
    document.querySelectorAll('.news-filters .mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.news-filters .mode-btn').forEach(b => b.classList.remove('active-filter'));
        btn.classList.add('active-filter');
        loadMakerFeed('full-news-feed', 'full-news-status', btn.dataset.source, 6);
      });
    });
  }

  // -------------------------------------------------------------------
  // 8. 首頁即時公告欄：自動向 Google 試算表 (Announcements) 同步公告
  // -------------------------------------------------------------------
  const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbw3YuxxVYaIeTxjsRYNDSAsITzyfnBwJCwmk4i01exnys6NRI1nHYvcLWMvqApRPUS1hg/exec';
  const announcementBoard = document.getElementById('announcement-list');

  async function loadAnnouncements() {
    if (!announcementBoard) return;

    try {
      const data = await window.FntAnnouncements.list('announcements');

      if (data.success && Array.isArray(data.announcements) && data.announcements.length > 0) {
        announcementBoard.innerHTML = '';

        data.announcements.slice(0, 100).forEach(item => {
          if (!item || typeof item !== 'object') return;
          const isPinned = item.status === '置頂';
          const href = safeLink(item.detail, true);
          const isLink = Boolean(href);

          const el = document.createElement('div');
          el.className = `notice-item ${isPinned ? 'pinned' : ''}`;
          const main = document.createElement(isLink ? 'a' : 'div');main.className='notice-main';
          if (isLink) {
            main.href = href;
            if (new URL(href).origin !== window.location.origin) {
              main.target = '_blank';
              main.rel = 'noopener noreferrer';
            }
          }

          const badgeText = isPinned ? `置頂｜${item.tag}` : item.tag;
          const rightText = isLink
            ? '點擊查看詳情 →'
            : (item.detail && item.detail !== '—' ? item.detail : '');

          main.innerHTML = `
            <div class="notice-left">
              <span class="notice-badge">${escapeHtml(badgeText)}</span>
              <span class="notice-date">${escapeHtml(item.date)}</span>
              <span class="notice-title">${escapeHtml(item.title)}</span>
            </div>
            ${rightText ? `<span class="notice-sub" style="${isLink ? 'color:var(--primary);font-weight:bold;' : ''}">${escapeHtml(rightText)}</span>` : ''}
          `;
          el.appendChild(main);announcementBoard.appendChild(el);window.FntAnnouncements.mount(el,item,'announcements');
        });
      } else {
        announcementBoard.innerHTML = '<div style="color: var(--muted); font-size: 0.9rem;">目前暫無最新公告事項。</div>';
      }
    } catch (err) {
      announcementBoard.innerHTML = '<div style="color: var(--muted); font-size: 0.9rem;">最新消息亦可追蹤官方 IG <a href="https://www.instagram.com/tku_fnt" target="_blank" rel="noopener noreferrer" style="color:var(--primary);">@tku_fnt</a>。</div>';
    }
  }

  loadAnnouncements();

  // -------------------------------------------------------------------
  // 9. 全站右下角「FNT-BOT 精緻機甲向量小寵物」互動問答助理（全頁面自動掛載）
  // -------------------------------------------------------------------
  function initFntBotWidget() {
    if (document.getElementById('fnt-pet-widget') || !document.body) return;

    const petStyle = document.createElement('style');
    petStyle.textContent = `
      #fnt-pet-widget {
        position: fixed;
        right: 24px;
        bottom: 24px;
        z-index: 99999;
        font-family: inherit;
      }
      .fnt-pet-btn {
        width: 72px;
        height: 72px;
        border: none;
        background: transparent;
        padding: 0;
        cursor: pointer;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.55));
        animation: fntHover 3.2s ease-in-out infinite;
        transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .fnt-pet-btn:hover {
        transform: scale(1.1) rotate(-4deg);
      }
      @keyframes fntHover {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-7px); }
      }
      .fnt-svg-eye {
        transform-origin: center;
        transform-box: fill-box;
        animation: fntSvgBlink 4.2s infinite;
      }
      @keyframes fntSvgBlink {
        0%, 92%, 100% { transform: scaleY(1); }
        96% { transform: scaleY(0.12); }
      }
      .fnt-svg-beacon {
        animation: fntBeaconPulse 1.8s ease-in-out infinite;
      }
      @keyframes fntBeaconPulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.35; }
      }
      .fnt-pet-badge {
        position: absolute;
        top: 2px;
        left: -68px;
        background: var(--primary, #e5a93c);
        color: #111215;
        font-size: 0.72rem;
        font-weight: 900;
        padding: 4px 10px;
        border-radius: 2px;
        white-space: nowrap;
        box-shadow: 2px 2px 0 rgba(0, 0, 0, 0.6);
        letter-spacing: 0.5px;
      }
      .fnt-pet-badge::after {
        content: "";
        position: absolute;
        right: -5px;
        top: 50%;
        transform: translateY(-50%);
        border-width: 5px 0 5px 6px;
        border-style: solid;
        border-color: transparent transparent transparent var(--primary, #e5a93c);
      }
      body.blueprint-mode .fnt-pet-badge { color: #ffffff; }

      .fnt-chat-box {
        position: absolute;
        right: 0;
        bottom: 84px;
        width: 335px;
        max-width: calc(100vw - 32px);
        background: var(--surface, #181a1f);
        border: 1.5px solid var(--border, #2e323b);
        border-top: 4px solid var(--primary, #e5a93c);
        border-radius: 3px;
        box-shadow: 0 14px 36px rgba(0,0,0,0.6);
        display: none;
        flex-direction: column;
        overflow: hidden;
      }
      .fnt-chat-box.open {
        display: flex;
      }
      .fnt-chat-header {
        padding: 11px 14px;
        background: var(--bg, #111215);
        border-bottom: 1px solid var(--border, #2e323b);
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.84rem;
        font-weight: 900;
        color: var(--primary, #e5a93c);
        letter-spacing: 0.4px;
      }
      .fnt-chat-close {
        background: none;
        border: none;
        color: var(--muted, #9ca3af);
        font-size: 1.1rem;
        cursor: pointer;
      }
      .fnt-chat-messages {
        padding: 12px;
        height: 250px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
        font-size: 0.85rem;
        line-height: 1.55;
      }
      .fnt-msg {
        padding: 8px 11px;
        border-radius: 3px;
        max-width: 86%;
        word-break: break-word;
      }
      .fnt-msg.bot {
        align-self: flex-start;
        background: var(--bg, #111215);
        color: var(--text, #f3f4f6);
        border: 1px solid var(--border, #2e323b);
      }
      .fnt-msg.user {
        align-self: flex-end;
        background: var(--primary, #e5a93c);
        color: #111215;
        font-weight: 700;
      }
      body.blueprint-mode .fnt-msg.user { color: #ffffff; }
      .fnt-msg a {
        color: var(--secondary, #10b981);
        font-weight: 800;
        text-decoration: underline;
      }

      .fnt-quick-pills {
        padding: 8px 10px;
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        border-top: 1px solid var(--border, #2e323b);
        background: var(--bg, #111215);
      }
      .fnt-pill {
        background: var(--surface, #181a1f);
        color: var(--text, #f3f4f6);
        border: 1px solid var(--border, #2e323b);
        border-radius: 2px;
        padding: 4px 9px;
        font-size: 0.74rem;
        font-weight: 700;
        cursor: pointer;
        font-family: inherit;
      }
      .fnt-pill:hover {
        border-color: var(--primary, #e5a93c);
        color: var(--primary, #e5a93c);
      }

      .fnt-chat-form {
        display: flex;
        border-top: 1px solid var(--border, #2e323b);
      }
      .fnt-chat-input {
        flex: 1;
        border: none;
        padding: 10px 12px;
        background: var(--surface, #181a1f);
        color: var(--text, #f3f4f6);
        font-family: inherit;
        font-size: 0.85rem;
        outline: none;
      }
      .fnt-chat-send {
        background: var(--primary, #e5a93c);
        color: #111215;
        border: none;
        padding: 0 14px;
        font-weight: 900;
        cursor: pointer;
        font-family: inherit;
        font-size: 0.82rem;
      }
      body.blueprint-mode .fnt-chat-send { color: #ffffff; }
      .fnt-chat-box { width: 390px; max-height: min(640px, calc(100dvh - 124px)); color: var(--text); }
      .fnt-chat-header { gap: 8px; flex-shrink: 0; }
      .fnt-chat-header > span { margin-right: auto; }
      .fnt-chat-close { min-width: 36px; min-height: 36px; }
      .fnt-chat-clear { color: var(--muted); background: transparent; border: 1px solid var(--border); padding: 7px; cursor: pointer; font: inherit; font-size: 12px; }
      .fnt-chat-messages { flex: 1 1 270px; min-height: 90px; height: auto; overscroll-behavior: contain; }
      .fnt-msg { white-space: pre-wrap; flex-shrink: 0; }
      .fnt-quick-pills { flex-shrink: 0; }
      .fnt-pill { min-height: 34px; }
      .fnt-chat-note, .fnt-chat-status { padding: 7px 12px; font-size: 11px; line-height: 1.5; color: var(--muted); flex-shrink: 0; }
      .fnt-chat-note { border-top: 1px solid var(--border); }
      .fnt-chat-status { font-size: 12px; padding-top: 2px; }
      .fnt-chat-status:empty { display: none; }
      .fnt-chat-form { flex-shrink: 0; min-height: 48px; }
      .fnt-chat-input { min-width: 0; font-size: 16px; }
      .fnt-chat-input:focus-visible { outline: 2px solid var(--primary); outline-offset: -3px; }
      .fnt-chat-send { min-width: 64px; min-height: 48px; }
      .fnt-chat-send:disabled, .fnt-pill:disabled { opacity: .6; cursor: wait; }
      .fnt-chat-links { display: flex; gap: 12px; flex-wrap: wrap; padding: 8px 12px; font-size: 11px; border-top: 1px solid var(--border); flex-shrink: 0; }
      .fnt-chat-links a { color: var(--text); text-decoration: underline; }
      @media (max-width: 700px) {
        #fnt-pet-widget { right: 12px; bottom: max(12px, env(safe-area-inset-bottom)); }
        .fnt-pet-btn { width: 58px; height: 58px; }
        .fnt-pet-btn svg { width: 56px; height: 56px; }
        .fnt-chat-box { bottom: 68px; width: calc(100vw - 40px); max-width: calc(100vw - 40px); max-height: calc(100dvh - 100px); }
        .fnt-chat-header { font-size: 13px; padding: 8px 10px; }
        .fnt-chat-messages { flex-basis: 230px; }
        .fnt-quick-pills { gap: 5px; padding: 6px 10px; }
        .fnt-pill { min-height: 36px; font-size: 12px; }
        .fnt-chat-clear, .fnt-chat-close { min-height: 44px; }
        .fnt-chat-note { padding: 5px 10px; }
      }
      @media (max-height: 500px) { .fnt-quick-pills, .fnt-chat-note, .fnt-chat-links { display: none; } }
      @media (prefers-reduced-motion: reduce) { .fnt-pet-btn, .fnt-svg-eye, .fnt-svg-beacon { animation: none; } }
    `;
    document.head.appendChild(petStyle);

    const widget = document.createElement('div');
    widget.id = 'fnt-pet-widget';
    widget.innerHTML = `
      <div class="fnt-chat-box" id="fnt-chat-box" role="dialog" aria-label="FNT-BOT 社團 AI 助手">
        <div class="fnt-chat-header">
          <span>FNT-BOT 社團 AI 助手</span>
          <button type="button" class="fnt-chat-clear" id="fnt-chat-clear">新對話</button>
          <button type="button" class="fnt-chat-close" id="fnt-chat-close" aria-label="關閉對話">✕</button>
        </div>
        <div class="fnt-chat-messages" id="fnt-chat-messages">
          <div class="fnt-msg bot">
            嗨！我是社團 AI 助手 FNT-BOT。可以問我入社、社課、活動或非社員報名，也可以接著追問。你想先了解什麼？
          </div>
        </div>
        <div class="fnt-quick-pills" id="fnt-quick-pills">
          <button type="button" class="fnt-pill" data-q="怎麼加入社團？">怎麼入社？</button>
          <button type="button" class="fnt-pill" data-q="零基礎可以參加嗎？">零基礎可以嗎？</button>
          <button type="button" class="fnt-pill" data-q="非社員可以報名社課嗎？">非社員報名</button>
          <button type="button" class="fnt-pill" data-q="怎麼安裝課前開發環境？">環境安裝教學</button>
        </div>
        <div class="fnt-chat-note">由 Cloudflare AI 回覆；訊息會送至 Cloudflare 處理，請勿輸入密碼或個人資料。</div>
        <div id="fnt-chat-status" class="fnt-chat-status" role="status" aria-live="polite"></div>
        <form class="fnt-chat-form" id="fnt-chat-form">
          <input type="text" class="fnt-chat-input" id="fnt-chat-input" placeholder="直接輸入問題，可以接著追問…" autocomplete="off">
          <button type="submit" class="fnt-chat-send">送出</button>
        </form>
        <div class="fnt-chat-links" role="navigation" aria-label="官網參考資訊"><a href="schedule.html">社課與報名</a><a href="faq.html">入社資訊</a><a href="camp.html">活動</a><a href="https://www.instagram.com/tku_fnt" target="_blank" rel="noopener noreferrer">聯絡幹部 ↗</a></div>
      </div>

      <button type="button" class="fnt-pet-btn" id="fnt-pet-toggle" aria-label="開啟社團 AI 助手">
        <span class="fnt-pet-badge">社團 AI</span>
        <svg width="68" height="68" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="40" y1="16" x2="40" y2="7" stroke="#e5a93c" stroke-width="3" stroke-linecap="round"/>
          <circle class="fnt-svg-beacon" cx="40" cy="6" r="4" fill="#10b981"/>
          <rect x="8" y="34" width="6" height="16" rx="2" fill="#e5a93c"/>
          <rect x="66" y="34" width="6" height="16" rx="2" fill="#e5a93c"/>
          <rect x="14" y="18" width="52" height="44" rx="12" fill="#181a1f" stroke="#e5a93c" stroke-width="3"/>
          <path d="M28 18L32 23H48L52 18" stroke="#e5a93c" stroke-width="2" stroke-linejoin="round"/>
          <rect x="20" y="28" width="40" height="24" rx="7" fill="#0b0d10" stroke="#2e323b" stroke-width="1.5"/>
          <g class="fnt-svg-eye">
            <rect x="26" y="34" width="9" height="11" rx="3" fill="#38bdf8"/>
            <circle cx="29" cy="37" r="1.5" fill="#ffffff"/>
          </g>
          <g class="fnt-svg-eye">
            <rect x="45" y="34" width="9" height="11" rx="3" fill="#38bdf8"/>
            <circle cx="48" cy="37" r="1.5" fill="#ffffff"/>
          </g>
          <path d="M35 55Q40 58 45 55" stroke="#10b981" stroke-width="2.2" stroke-linecap="round"/>
          <ellipse cx="40" cy="69" rx="14" ry="3" fill="#38bdf8" fill-opacity="0.35"/>
        </svg>
      </button>
    `;
    document.body.appendChild(widget);


    const chatBox = document.getElementById('fnt-chat-box');
    const toggleBtn = document.getElementById('fnt-pet-toggle');
    const closeBtn = document.getElementById('fnt-chat-close');
    const form = document.getElementById('fnt-chat-form');
    const input = document.getElementById('fnt-chat-input');
    const messagesEl = document.getElementById('fnt-chat-messages');
    const sendBtn = form.querySelector('button');
    const pills = widget.querySelectorAll('.fnt-pill');
    const status = document.getElementById('fnt-chat-status');
    const clearBtn = document.getElementById('fnt-chat-clear');
    const initial = messagesEl.firstElementChild.cloneNode(true);
    let history = [], busy = false, controller, generation = 0;
    const endpoint = location.origin === 'https://1041-tkufnt.github.io'
      ? 'https://website.1041.workers.dev/api/assistant' : '/api/assistant';
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-controls', 'fnt-chat-box');
    messagesEl.setAttribute('role', 'log');
    messagesEl.setAttribute('aria-live', 'polite');
    messagesEl.setAttribute('aria-label', '與社團 AI 助手的對話');
    input.setAttribute('aria-label', '輸入想問社團的問題');
    input.maxLength = 700;
    function openChat(open) {
      chatBox.classList.toggle('open', open);
      toggleBtn.setAttribute('aria-expanded', String(open));
      const badge = toggleBtn.querySelector('.fnt-pet-badge');
      if (badge) badge.style.display = 'none';
      if (open) input.focus(); else toggleBtn.focus();
    }
    toggleBtn.addEventListener('click', () => openChat(!chatBox.classList.contains('open')));
    closeBtn.addEventListener('click', () => openChat(false));
    widget.addEventListener('keydown', event => {
      if (event.key === 'Escape') openChat(false);
    });
    function appendMessage(value, sender) {
      const div = document.createElement('div');
      div.className = `fnt-msg ${sender}`;
      div.textContent = value;
      messagesEl.appendChild(div);
      while (messagesEl.children.length > 32) messagesEl.firstElementChild.remove();
      messagesEl.scrollTop = messagesEl.scrollHeight;
      return div;
    }
    function setBusy(value) {
      busy = value;
      sendBtn.disabled = value;
      pills.forEach(button => { button.disabled = value; });
      form.setAttribute('aria-busy', String(value));
      sendBtn.textContent = value ? '回覆中' : '送出';
    }
    clearBtn.addEventListener('click', () => {
      generation++;
      controller?.abort();
      history = [];
      messagesEl.replaceChildren(initial.cloneNode(true));
      status.textContent = '';
      input.value = '';
      setBusy(false);
      input.focus();
    });
    async function handleAsk(value) {
      const question = value.trim();
      if (!question || busy) return;
      if (question.length > 700) { status.textContent = '每次請輸入 700 字以內。'; return; }
      // History exists only in this page's memory, never localStorage or cookies.
      while (history.length > 8 || history.reduce((n, m) => n + m.content.length, 0) + question.length > 6500) history.splice(0, 2);
      const outgoing = [...history, { role: 'user', content: question }];
      const current = generation;
      appendMessage(question, 'user');
      input.value = '';
      status.textContent = '正在查閱公開資訊並回覆…';
      setBusy(true);
      controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 50000);
      try {
        const response = await fetch(endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: outgoing }), credentials: 'omit',
          cache: 'no-store', referrerPolicy: 'no-referrer', signal: controller.signal
        });
        const result = await response.json();
        if (current !== generation) return;
        if (!response.ok || typeof result.answer !== 'string' || !result.answer.trim()) throw Error(result.error || 'AI 助手暫時無法使用，請稍後再試。');
        const answer = result.answer.slice(0, 2200);
        appendMessage(answer, 'bot');
        history = [...outgoing, { role: 'assistant', content: answer }];
        status.textContent = Array.isArray(result.limitedSources) && result.limitedSources.length
          ? '部分公開資訊暫時無法讀取，請以官網公告與幹部確認為準。' : 'AI 回覆供參考，日期與報名結果請以官網為準。';
      } catch (error) {
        if (current !== generation) return;
        status.textContent = error.name === 'AbortError'
          ? '回覆逾時，請稍後再試；急事可聯絡官方 IG。'
          : (error.message && !/fetch|JSON|Unexpected|network/i.test(error.message) ? error.message.slice(0, 150) : '暫時無法連上 AI 助手，請稍後再試或聯絡官方 IG。');
      } finally {
        clearTimeout(timer);
        if (current === generation) setBusy(false);
      }
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!event.isComposing) handleAsk(input.value);
    });
    pills.forEach(button => button.addEventListener('click', () => handleAsk(button.dataset.q)));

  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFntBotWidget);
  } else {
    initFntBotWidget();
  }
})();
