// =====================================================================
// 淡江大學機器人研究社 (@tku_fnt) 全站共用腳本 (script.js)
// =====================================================================

// 0. 手機版漢堡選單自動生成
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

// 1. 雙主題切換（PCB 銅箔工作台 <-> 工程製圖描圖紙）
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

// 2. 分頁切換（支援 schedule.html 當期 / 歷屆課表切換）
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

// 3. FAQ 折疊手風琴
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const isActive = item.classList.contains('active');
    document.querySelectorAll('.faq-item').forEach(el => el.classList.remove('active'));
    if (!isActive) item.classList.add('active');
  });
});

// 4. 駭客解碼文字微互動
const scrambleChars = '01ABCDEF#$%';
document.querySelectorAll('.scramble').forEach(el => {
  el.addEventListener('mouseenter', () => {
    const orig = el.dataset.text;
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

// 5. 低干擾工程節點背景
const canvas = document.getElementById('circuit-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let nodes = [];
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

// 6. 專題競賽頁面：截止日自動倒數 & 全網競賽情報自動抓取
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

// 7. 創客靈感與開源專案自動雷達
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

// 8. 首頁即時公告欄：自動向 Google 試算表 (Announcements) 同步公告
const GAS_API_URL = "https://script.google.com/macros/s/AKfycbw3YuxxVYaIeTxjsRYNDSAsITzyfnBwJCwmk4i01exnys6NRI1nHYvcLWMvqApRPUS1hg/exec";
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

// =====================================================================
// 9. 首頁 5mm 砲彈型 LED 節慶感應與氛圍燈飾引擎
// =====================================================================
const ledWorkbenchEl = document.querySelector('.led-workbench');
const ledUnits = document.querySelectorAll('.led-unit');
const ledReadoutEl = document.getElementById('led-readout');
const ledCodeEl = document.getElementById('led-code-preview');
let ledTimer = null;

function setLedColors(colors) {
  ledUnits.forEach((unit, idx) => {
    unit.dataset.color = colors[idx % colors.length];
  });
}

function updateLedReadout(customLabel = null) {
  if (!ledUnits.length || !ledReadoutEl) return;
  let binaryStr = '';

  ledUnits.forEach(unit => {
    const isOn = unit.classList.contains('on');
    binaryStr += isOn ? '1' : '0';
    const tag = unit.querySelector('.led-state-tag');
    if (tag) tag.textContent = isOn ? 'ON' : 'OFF';
  });

  if (customLabel) {
    ledReadoutEl.textContent = customLabel;
  } else {
    const decValue = parseInt(binaryStr, 2);
    const hexValue = '0x' + decValue.toString(16).toUpperCase().padStart(2, '0');
    ledReadoutEl.textContent = `BIN: 0b${binaryStr} | DEC: ${decValue} | HEX: ${hexValue}`;
  }
}

function stopLedAnimation() {
  if (ledTimer) {
    clearInterval(ledTimer);
    ledTimer = null;
  }
  if (ledWorkbenchEl) ledWorkbenchEl.classList.remove('breathing');
  document.querySelectorAll('[data-led-mode]').forEach(btn => btn.classList.remove('active-filter'));
}

function activateLedMode(mode) {
  if (!ledUnits.length) return;
  stopLedAnimation();

  const activeBtn = document.querySelector(`[data-led-mode="${mode}"]`);
  if (activeBtn) activeBtn.classList.add('active-filter');

  // 模式 1：聖誕節彩燈（紅、綠、暖金、星光冰藍交錯閃爍）
  if (mode === 'xmas') {
    setLedColors(['red', 'green', 'amber', 'ice']);
    let step = 0;
    if (ledCodeEl) ledCodeEl.textContent = '🎄 聖誕節彩燈模式：紅綠暖金與冰藍交錯閃爍';
    ledUnits.forEach((u, idx) => u.classList.toggle('on', idx % 2 === 0));
    updateLedReadout('DECO // XMAS_LIGHTS');

    ledTimer = setInterval(() => {
      step = (step + 1) % 4;
      ledUnits.forEach((u, idx) => {
        if (step < 2) {
          u.classList.toggle('on', idx % 2 === step);
        } else {
          u.classList.add('on');
        }
      });
      updateLedReadout('DECO // XMAS_LIGHTS');
    }, 650);
    return;
  }

  // 模式 2：跨年煙火 / 慶典星閃（隨機星光閃爍）
  if (mode === 'twinkle') {
    setLedColors(['amber', 'ice', 'red', 'amber']);
    if (ledCodeEl) ledCodeEl.textContent = '🎆 慶典星閃模式：隨機 PWM 星光點綴';
    ledUnits.forEach(u => u.classList.add('on'));
    updateLedReadout('DECO // STAR_TWINKLE');

    ledTimer = setInterval(() => {
      const targetIdx = Math.floor(Math.random() * ledUnits.length);
      ledUnits[targetIdx].classList.toggle('on');
      // 確保至少亮兩顆維持裝飾感
      const onCount = document.querySelectorAll('.led-unit.on').length;
      if (onCount < 2) ledUnits[(targetIdx + 1) % ledUnits.length].classList.add('on');
      updateLedReadout('DECO // STAR_TWINKLE');
    }, 320);
    return;
  }

  // 模式 3：暖光呼吸燈（PWM 漸亮漸暗）
  if (mode === 'breathe') {
    setLedColors(['amber', 'amber', 'green', 'amber']);
    ledUnits.forEach(u => u.classList.add('on'));
    if (ledWorkbenchEl) ledWorkbenchEl.classList.add('breathing');
    if (ledCodeEl) ledCodeEl.textContent = '✨ 暖光呼吸燈：analogWrite(PIN, PWM_WAVE);';
    updateLedReadout('DECO // WARM_BREATHE');
    return;
  }

  // 模式 4：跑馬燈掃描
  if (mode === 'knight') {
    setLedColors(['amber', 'amber', 'green', 'red']);
    let pos = 0;
    let dir = 1;
    if (ledCodeEl) ledCodeEl.textContent = '⚡ 跑馬燈掃描：digitalWrite(D3..D0, HIGH);';
    ledTimer = setInterval(() => {
      ledUnits.forEach((u, idx) => u.classList.toggle('on', idx === pos));
      updateLedReadout();
      pos += dir;
      if (pos >= ledUnits.length - 1 || pos <= 0) dir *= -1;
    }, 180);
  }
}

if (ledUnits.length) {
  // 點擊單顆 LED 切換亮滅（進入手動控制）
  ledUnits.forEach(unit => {
    unit.addEventListener('click', () => {
      stopLedAnimation();
      const isNowOn = unit.classList.toggle('on');
      const pinName = unit.dataset.pin || 'D0';
      if (ledCodeEl) {
        ledCodeEl.textContent = `手動控制：digitalWrite(${pinName}, ${isNowOn ? 'HIGH' : 'LOW'});`;
      }
      updateLedReadout();
    });
  });

  // 綁定燈效按鈕
  document.querySelectorAll('[data-led-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      activateLedMode(btn.dataset.ledMode);
    });
  });

  // 根據當下月份自動套用應景節慶燈效
  const currentMonth = new Date().getMonth() + 1; // 1 ~ 12
  if (currentMonth === 12) {
    activateLedMode('xmas');      // 12月自動開啟聖誕彩燈
  } else if (currentMonth === 1 || currentMonth === 2) {
    activateLedMode('twinkle');   // 1-2月跨年與新春星閃
  } else {
    activateLedMode('breathe');   // 平常日自動開啟暖光呼吸燈飾
  }
}
