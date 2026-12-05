// =====================================================================
// 淡江大學機器人研究社 (@tku_fnt) 全站共用腳本 (script.js - 穩定防衝突版)
// =====================================================================
(function() {
  // 防止重複載入或重複貼上造成變數衝突報錯
  if (window.__TKU_FNT_SCRIPT_LOADED__) return;
  window.__TKU_FNT_SCRIPT_LOADED__ = true;

  // -------------------------------------------------------------------
  // 0. 手機版漢堡選單自動生成
  // -------------------------------------------------------------------
  const headerEl = document.querySelector('header');
  const navEl = document.querySelector('header nav');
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

      if (data.status === 'ok' && data.items && data.items.length > 0) {
        liveStatusEl.textContent = `已自動同步最新 ${Math.min(data.items.length, 6)} 筆相關競賽動態：`;

        data.items.slice(0, 6).forEach(item => {
          const pubDate = item.pubDate ? item.pubDate.split(' ')[0] : '近期公告';
          const cleanTitle = item.title.replace(/\s-\s[^-]+$/, '');
          const sourceName = item.author || '競賽情報網';

          const card = document.createElement('a');
          card.href = item.link;
          card.target = '_blank';
          card.className = 'mech-card';
          card.innerHTML = `
            <div>
              <span class="module-id">AUTO-SYNC // ${pubDate}</span>
              <h3 style="font-size: 1.1rem;">${cleanTitle}</h3>
              <p style="font-size: 0.85rem; margin-top: 8px;">情報來源：${sourceName}</p>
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
        '自動雷達連線受限，可直接前往 <a href="https://bhuntr.com/tw/competitions?q=機器人" target="_blank" style="color:var(--primary);">獎金獵人機器人競賽專區 ↗</a> 查看最新比賽。';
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

        if (data.items && data.items.length > 0) {
          if (statusEl) statusEl.textContent = `已同步最新 ${data.items.length} 個 GitHub 機器人開源專案：`;
          data.items.forEach(repo => {
            const lang = repo.language || 'Hardware / Code';
            const desc = repo.description ? repo.description.slice(0, 85) + (repo.description.length > 85 ? '...' : '') : '開源機器人與嵌入式硬體專題專案';

            const card = document.createElement('a');
            card.href = repo.html_url;
            card.target = '_blank';
            card.className = 'mech-card';
            card.innerHTML = `
              <div>
                <span class="module-id">GITHUB // ★ ${repo.stargazers_count} · ${lang}</span>
                <h3 style="font-size: 1.1rem;">${repo.full_name}</h3>
                <p style="font-size: 0.85rem; margin-top: 8px;">${desc}</p>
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

      if (data.status === 'ok' && data.items && data.items.length > 0) {
        if (statusEl) statusEl.textContent = `已自動載入最新 ${Math.min(data.items.length, limit)} 篇「${config.label}」：`;

        data.items.slice(0, limit).forEach(item => {
          const pubDate = item.pubDate ? item.pubDate.split(' ')[0] : '近期發布';
          const cleanTitle = item.title.replace(/\s-\s[^-]+$/, '');
          const author = item.author || config.label;

          const card = document.createElement('a');
          card.href = item.link;
          card.target = '_blank';
          card.className = 'mech-card';
          card.innerHTML = `
            <div>
              <span class="module-id">INSPIRATION // ${pubDate}</span>
              <h3 style="font-size: 1.1rem;">${cleanTitle}</h3>
              <p style="font-size: 0.85rem; margin-top: 8px;">來源：${author}</p>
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
      const response = await fetch(GAS_API_URL);
      const data = await response.json();

      if (data.success && data.announcements && data.announcements.length > 0) {
        announcementBoard.innerHTML = '';

        data.announcements.forEach(item => {
          const isPinned = item.status === '置頂';
          const isLink = item.detail && (item.detail.startsWith('http') || item.detail.endsWith('.html'));

          const el = document.createElement(isLink ? 'a' : 'div');
          el.className = `notice-item ${isPinned ? 'pinned' : ''}`;
          if (isLink) {
            el.href = item.detail;
            if (item.detail.startsWith('http')) el.target = '_blank';
          }

          const badgeText = isPinned ? `置頂｜${item.tag}` : item.tag;
          const rightText = isLink
            ? '點擊查看詳情 →'
            : (item.detail && item.detail !== '—' ? item.detail : '');

          el.innerHTML = `
            <div class="notice-left">
              <span class="notice-badge">${badgeText}</span>
              <span class="notice-date">${item.date}</span>
              <span class="notice-title">${item.title}</span>
            </div>
            ${rightText ? `<span class="notice-sub" style="${isLink ? 'color:var(--primary);font-weight:bold;' : ''}">${rightText}</span>` : ''}
          `;
          announcementBoard.appendChild(el);
        });
      } else {
        announcementBoard.innerHTML = '<div style="color: var(--muted); font-size: 0.9rem;">目前暫無最新公告事項。</div>';
      }
    } catch (err) {
      announcementBoard.innerHTML = '<div style="color: var(--muted); font-size: 0.9rem;">最新消息亦可追蹤官方 IG <a href="https://www.instagram.com/tku_fnt" target="_blank" style="color:var(--primary);">@tku_fnt</a>。</div>';
    }
  }

  loadAnnouncements();

  // -------------------------------------------------------------------
  // 9. 首頁洞洞板 11x11 LED 節慶造型燈板（完全依日期自動切換）
  // -------------------------------------------------------------------
  const matrixGridEl = document.getElementById('led-matrix-grid');
  const ledReadoutEl = document.getElementById('led-readout');
  const ledCodeEl = document.getElementById('led-code-preview');
  let matrixTimer = null;

  const LED_PATTERNS = {
    xmas: {
      badge: 'AUTO // XMAS_TREE',
      caption: '🎄 12月限定：聖誕樹彩燈自動閃爍中',
      rows: [
        '.....Y.....',
        '....YYY....',
        '.....G.....',
        '....GRG....',
        '...GIGYG...',
        '....GGG....',
        '...GYGRG...',
        '..GIGGGBG..',
        '.GRGGYGGIG.',
        '....BBB....',
        '....BBB....'
      ]
    },
    firework: {
      badge: 'AUTO // NEW_YEAR',
      caption: '🎆 新年慶典：高空煙火彩燈自動閃爍中',
      rows: [
        '.....R.....',
        '..Y..R..Y..',
        '...I.Y.I...',
        '....RYR....',
        'RR.Y.Y.Y.RR',
        '...I.R.I...',
        '..Y..R..Y..',
        '.....I.....',
        '...........',
        '..Y.....Y..',
        '.Y.Y...Y.Y.'
      ]
    },
    pumpkin: {
      badge: 'AUTO // HALLOWEEN',
      caption: '🎃 萬聖節限定：微笑南瓜燈自動閃爍中',
      rows: [
        '.....G.....',
        '....GGG....',
        '..YYYYYYY..',
        '.YYPYYYPYY.',
        'YYYYYYYYYYY',
        'YYYYYPYYYYY',
        'YY.YYYYY.YY',
        '.YY.YYY.YY.',
        '..YYYYYYY..',
        '...........',
        '...........'
      ]
    },
    spark: {
      badge: 'AUTO // MAKER_SPARK',
      caption: '⚡ 創客實作季：高壓電弧與能量核心脈動中',
      rows: [
        '......YY...',
        '.....YYY...',
        '....YYY....',
        '...YYYY....',
        '..YYYYYY...',
        '.YYYYYYYY..',
        '....YYYY...',
        '....YYY....',
        '...YYY.....',
        '...YY......',
        '..Y........'
      ]
    },
    robot: {
      badge: 'AUTO // TKU_FNT_BOT',
      caption: '🤖 社團開學迎新季：TKU FNT 機器人燈板亮燈中',
      rows: [
        '.....R.....',
        '.....Y.....',
        '..GGGGGGG..',
        '.G.II.II.G.',
        '.G.II.II.G.',
        '.GGGGGGGGG.',
        '.G.YYYYY.G.',
        '..GGGGGGG..',
        '....Y.Y....',
        '...YY.YY...',
        '...........'
      ]
    }
  };

  const COLOR_CLASS_MAP = {
    G: 'led-green',
    R: 'led-red',
    Y: 'led-amber',
    B: 'led-brown',
    I: 'led-ice',
    P: 'led-purple'
  };

  function renderAutoLedPattern(patternKey) {
    if (!matrixGridEl || !LED_PATTERNS[patternKey]) return;
    const pattern = LED_PATTERNS[patternKey];

    if (matrixTimer) {
      clearInterval(matrixTimer);
      matrixTimer = null;
    }

    if (ledReadoutEl) ledReadoutEl.textContent = pattern.badge;
    if (ledCodeEl) ledCodeEl.textContent = pattern.caption;

    matrixGridEl.innerHTML = '';
    const ornamentDots = [];

    pattern.rows.forEach(rowStr => {
      for (let cIdx = 0; cIdx < rowStr.length; cIdx++) {
        const code = rowStr[cIdx];
        const dot = document.createElement('div');
        dot.className = 'matrix-dot';

        if (COLOR_CLASS_MAP[code]) {
          dot.classList.add(COLOR_CLASS_MAP[code]);
          if (code === 'R' || code === 'Y' || code === 'I' || code === 'P') {
            ornamentDots.push(dot);
          }
        }
        matrixGridEl.appendChild(dot);
      }
    });

    if (ornamentDots.length > 0) {
      let phase = 0;
      matrixTimer = setInterval(() => {
        phase = (phase + 1) % 2;
        ornamentDots.forEach((dot, idx) => {
          dot.classList.toggle('twinkle-dim', idx % 2 === phase);
        });
      }, 650);
    }
  }

  if (matrixGridEl) {
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDate();

    if (month === 12) {
      renderAutoLedPattern('xmas');
    } else if (month === 1 || month === 2) {
      renderAutoLedPattern('firework');
    } else if (month === 10 && day >= 20) {
      renderAutoLedPattern('pumpkin');
    } else if (month >= 5 && month <= 8) {
      renderAutoLedPattern('spark');
    } else {
      renderAutoLedPattern('robot');
    }
  }

// -------------------------------------------------------------------
  // 10. 全站右下角「FNT-BOT 精緻機甲向量小寵物」互動問答助理
  // -------------------------------------------------------------------
  if (!document.getElementById('fnt-pet-widget')) {
    const petStyle = document.createElement('style');
    petStyle.textContent = `
      #fnt-pet-widget {
        position: fixed;
        right: 24px;
        bottom: 24px;
        z-index: 9999;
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

      /* SVG 內部微動畫：眨眼與天線呼吸燈 */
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
    `;
    document.head.appendChild(petStyle);

    const widget = document.createElement('div');
    widget.id = 'fnt-pet-widget';
    widget.innerHTML = `
      <div class="fnt-chat-box" id="fnt-chat-box" role="dialog" aria-label="FNT-BOT 社團小助手">
        <div class="fnt-chat-header">
          <span>⚡ FNT-BOT // 社團機甲助理</span>
          <button type="button" class="fnt-chat-close" id="fnt-chat-close" aria-label="關閉對話">✕</button>
        </div>
        <div class="fnt-chat-messages" id="fnt-chat-messages">
          <div class="fnt-msg bot">
            系統啟動！我是淡江機器人研究社的機甲助理 <strong>FNT-BOT</strong> ⚡<br>
            想詢問入社方式、社課時間，或查詢開發環境安裝教學嗎？點下方快捷鍵或直接發問吧！
          </div>
        </div>
        <div class="fnt-quick-pills" id="fnt-quick-pills">
          <button type="button" class="fnt-pill" data-q="怎麼加入社團？">怎麼入社？</button>
          <button type="button" class="fnt-pill" data-q="沒有寫過程式可以參加嗎？">零基礎可以嗎？</button>
          <button type="button" class="fnt-pill" data-q="社課時間是什麼時候？">社課時間</button>
          <button type="button" class="fnt-pill" data-q="怎麼安裝課前開發環境？">環境安裝教學</button>
        </div>
        <form class="fnt-chat-form" id="fnt-chat-form">
          <input type="text" class="fnt-chat-input" id="fnt-chat-input" placeholder="輸入關鍵字（例如：驅動抓不到）..." autocomplete="off">
          <button type="submit" class="fnt-chat-send">送出</button>
        </form>
      </div>

      <button type="button" class="fnt-pet-btn" id="fnt-pet-toggle" aria-label="開啟機器人小助手">
        <span class="fnt-pet-badge">問我問題</span>
        <!-- 精緻 SVG 機甲小機器人圖示 -->
        <svg width="68" height="68" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- 頂部天線與呼吸訊號燈 -->
          <line x1="40" y1="16" x2="40" y2="7" stroke="#e5a93c" stroke-width="3" stroke-linecap="round"/>
          <circle class="fnt-svg-beacon" cx="40" cy="6" r="4" fill="#10b981"/>
          <!-- 左右機甲耳罩感測器 -->
          <rect x="8" y="34" width="6" height="16" rx="2" fill="#e5a93c"/>
          <rect x="66" y="34" width="6" height="16" rx="2" fill="#e5a93c"/>
          <!-- 機甲外殼頭盔 -->
          <rect x="14" y="18" width="52" height="44" rx="12" fill="#181a1f" stroke="#e5a93c" stroke-width="3"/>
          <!-- 額頭裝甲線條 -->
          <path d="M28 18L32 23H48L52 18" stroke="#e5a93c" stroke-width="2" stroke-linejoin="round"/>
          <!-- 黑色光學護目鏡面罩 -->
          <rect x="20" y="28" width="40" height="24" rx="7" fill="#0b0d10" stroke="#2e323b" stroke-width="1.5"/>
          <!-- 發光電子眼（含高光點） -->
          <g class="fnt-svg-eye">
            <rect x="26" y="34" width="9" height="11" rx="3" fill="#38bdf8"/>
            <circle cx="29" cy="37" r="1.5" fill="#ffffff"/>
          </g>
          <g class="fnt-svg-eye">
            <rect x="45" y="34" width="9" height="11" rx="3" fill="#38bdf8"/>
            <circle cx="48" cy="37" r="1.5" fill="#ffffff"/>
          </g>
          <!-- 底部表情微笑與能量條 -->
          <path d="M35 55Q40 58 45 55" stroke="#10b981" stroke-width="2.2" stroke-linecap="round"/>
          <!-- 懸浮推進器底座光暈 -->
          <ellipse cx="40" cy="69" rx="14" ry="3" fill="#38bdf8" fill-opacity="0.35"/>
        </svg>
      </button>
    `;
    document.body.appendChild(widget);

    const KNOWLEDGE_BASE = [
      {
        keys: ['入社', '加入', '報名', '社費', '費用', '多少錢'],
        reply: '歡迎加入我們！你可以直接私訊官方 IG <a href="https://www.instagram.com/tku_fnt" target="_blank">@tku_fnt</a> 詢問當學期入社與社費細節，或先到 <a href="faq.html">入社與常見問題</a> 查看完整說明！'
      },
      {
        keys: ['零基礎', '沒寫過', '不會', '新手', '文組', '商管', '非本科'],
        reply: '完全沒問題！社團超過一半的社員都是零基礎加入的。我們會從認識電阻、焊接 LED 開始帶起，詳情可看 <a href="faq.html">常見問題頁</a>。'
      },
      {
        keys: ['時間', '幾點', '星期', '週三', '教室', '課表', '行事曆'],
        reply: '社課主要安排在週間晚上（如週三 18:30–21:30），115-2 學期規劃了焊接、AI 視覺相機、機械手臂與手機小氣象站等課程，完整時段請看 <a href="schedule.html">社課行事曆</a>。'
      },
      {
        keys: ['安裝', '環境', 'arduino', 'esp32', '驅動', 'ch340', 'port', '連接埠', '燒錄'],
        reply: '我們準備了超詳細的圖文步驟！請前往 <a href="setup.html">課前開發環境詳細安裝教學</a>，裡面有 Arduino IDE 2.x、ESP32 網址一鍵複製與 CH340 驅動排錯。'
      },
      {
        keys: ['資料包', '講義', '程式碼', 'github', '密碼', '通行碼', '社員'],
        reply: '已入社的社員可以前往 <a href="resources.html">社務與資料庫</a>，輸入社員 LINE 群組公告的「社員通行碼」，就能解鎖各週課程資料包與教學 GitHub 喔！'
      },
      {
        keys: ['借用', '器材', '開發板', '3d列印', '烙鐵', '筆電'],
        reply: '社員可免費登記借用社辦的 Arduino / ESP32 開發板、感測器與 3D 列印機；如果沒有自己的筆電，社課現場也可以向幹部借用公用筆電實作！'
      },
      {
        keys: ['營隊', '暑期', '高中', '夏令營'],
        reply: '我們每年都會舉辦機器人暑期營隊，帶大家從零打造專屬機器人專題，最新梯次資訊請參考 <a href="camp.html">暑期營隊專區</a>。'
      },
      {
        keys: ['比賽', '競賽', '專題', '獎金'],
        reply: '社團會組隊參加全國大專院校機器人與創客競賽，也會補助期末分組專題材料費，可到 <a href="competitions.html">專題與競賽</a> 看看近期賽事倒數！'
      },
      {
        keys: ['ig', 'instagram', '聯絡', '粉專', '找人'],
        reply: '你可以透過官方 Instagram <a href="https://www.instagram.com/tku_fnt" target="_blank">@tku_fnt</a> 聯絡幹部群，我們通常很快就會回覆！'
      }
    ];

    const chatBox = document.getElementById('fnt-chat-box');
    const toggleBtn = document.getElementById('fnt-pet-toggle');
    const closeBtn = document.getElementById('fnt-chat-close');
    const form = document.getElementById('fnt-chat-form');
    const input = document.getElementById('fnt-chat-input');
    const messagesEl = document.getElementById('fnt-chat-messages');

    toggleBtn.addEventListener('click', () => {
      chatBox.classList.toggle('open');
      const badge = toggleBtn.querySelector('.fnt-pet-badge');
      if (badge) badge.style.display = 'none';
      if (chatBox.classList.contains('open')) input.focus();
    });

    closeBtn.addEventListener('click', () => {
      chatBox.classList.remove('open');
    });

    function appendMessage(html, sender) {
      const div = document.createElement('div');
      div.className = `fnt-msg ${sender}`;
      div.innerHTML = html;
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function getBotReply(question) {
      const q = question.toLowerCase();
      for (const item of KNOWLEDGE_BASE) {
        if (item.keys.some(k => q.includes(k))) {
          return item.reply;
        }
      }
      return '這個問題我還在學習中 🤖！你可以先看看 <a href="faq.html">入社與常見問題</a>，或是直接私訊社團官方 IG <a href="https://www.instagram.com/tku_fnt" target="_blank">@tku_fnt</a>，由真人幹部親自為你解答！';
    }

    function handleAsk(text) {
      const trimmed = text.trim();
      if (!trimmed) return;
      appendMessage(trimmed.replace(/</g, '&lt;'), 'user');
      setTimeout(() => {
        appendMessage(getBotReply(trimmed), 'bot');
      }, 280);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleAsk(input.value);
      input.value = '';
    });

    document.querySelectorAll('.fnt-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        handleAsk(btn.dataset.q);
      });
    });
  }
})();
})();
