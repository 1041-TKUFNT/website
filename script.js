// =====================================================================
// 淡江機器人研究社 (@tku_fnt) 全站共用互動與功能腳本 (script.js)
// =====================================================================

// 0. 自動為手機版導覽列加入「漢堡收合按鈕 (☰)」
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

// 1. 三種視覺主題循環切換（機甲夜視 -> 藍圖視角 -> 明亮實驗室）
const THEMES = [
  { id: 'dark', className: '', nextLabel: '📐 切換藍圖視角' },
  { id: 'blueprint', className: 'blueprint-mode', nextLabel: '☀️ 切換明亮實驗室' },
  { id: 'light', className: 'lab-light-mode', nextLabel: '🌑 返回機甲夜視' }
];

const toggleBtn = document.getElementById('blueprint-toggle');
let currentThemeIndex = parseInt(localStorage.getItem('tku_theme_index') || '0', 10);
if (isNaN(currentThemeIndex) || currentThemeIndex < 0 || currentThemeIndex >= THEMES.length) {
  currentThemeIndex = 0;
}

function applyTheme(index) {
  document.body.classList.remove('blueprint-mode', 'lab-light-mode');
  const theme = THEMES[index];
  if (theme.className) {
    document.body.classList.add(theme.className);
  }
  if (toggleBtn) {
    toggleBtn.textContent = theme.nextLabel;
  }
  localStorage.setItem('tku_theme_index', index.toString());
}

applyTheme(currentThemeIndex);

if (toggleBtn) {
  toggleBtn.addEventListener('click', () => {
    currentThemeIndex = (currentThemeIndex + 1) % THEMES.length;
    applyTheme(currentThemeIndex);
  });
}

// 2. 終端機打字機（僅在有 #typewriter 的首頁執行）
const typeEl = document.getElementById('typewriter');
if (typeEl) {
  const lines = [
    "Initializing TKU FNT Robotics Core v2.6... [OK]",
    "機構 × 電控 × AI 演算法 —— 親手把想像變成會動的實體。",
    "不用害羞、不用怕沒基礎，帶著想來玩看看的心就可以！"
  ];
  let lineIdx = 0, charIdx = 0, isDeleting = false;
  function typeLoop() {
    const current = lines[lineIdx];
    typeEl.textContent = current.substring(0, charIdx);
    if (!isDeleting && charIdx < current.length) {
      charIdx++;
      setTimeout(typeLoop, 55);
    } else if (!isDeleting && charIdx === current.length) {
      isDeleting = true;
      setTimeout(typeLoop, 2200);
    } else if (isDeleting && charIdx > 0) {
      charIdx--;
      setTimeout(typeLoop, 25);
    } else {
      isDeleting = false;
      lineIdx = (lineIdx + 1) % lines.length;
      setTimeout(typeLoop, 400);
    }
  }
  typeLoop();
}

// 3. FAQ 折疊手風琴（僅在 FAQ 頁面執行）
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const isActive = item.classList.contains('active');
    document.querySelectorAll('.faq-item').forEach(el => el.classList.remove('active'));
    if (!isActive) item.classList.add('active');
  });
});

// 4. 3D 機甲卡片傾斜 + 滑鼠聚光燈（支援動態新增的卡片）
function bindTiltEffect(card) {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);
    const rx = ((y / rect.height) - 0.5) * -10;
    const ry = ((x / rect.width) - 0.5) * 10;
    card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });
}
document.querySelectorAll('.mech-card').forEach(bindTiltEffect);

// 5. 駭客解碼文字特效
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

// 6. 電路節點粒子連線背景（自動配合三種主題顏色）
const canvas = document.getElementById('circuit-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let nodes = [];
  const mouse = { x: null, y: null };

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();
  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  for (let i = 0; i < 45; i++) {
    nodes.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let color = '0, 240, 255'; // 預設機甲青藍
    if (document.body.classList.contains('blueprint-mode')) {
      color = '255, 255, 255'; // 藍圖純白
    } else if (document.body.classList.contains('lab-light-mode')) {
      color = '2, 132, 199';   // 明亮實驗室科技深藍
    }

    nodes.forEach((n, i) => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
      if (n.y < 0 || n.y > canvas.height) n.vy *= -1;

      ctx.fillStyle = `rgba(${color}, 0.6)`;
      ctx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);

      for (let j = i + 1; j < nodes.length; j++) {
        const dist = Math.hypot(n.x - nodes[j].x, n.y - nodes[j].y);
        if (dist < 110) {
          ctx.strokeStyle = `rgba(${color}, ${(1 - dist / 110) * 0.25})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
      if (mouse.x) {
        const mDist = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (mDist < 160) {
          ctx.strokeStyle = `rgba(${color}, ${(1 - mDist / 160) * 0.7})`;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    });
    requestAnimationFrame(draw);
  }
  draw();
}

// =====================================================================
// 7. 專題競賽頁面：截止日自動倒數 & 全網即時情報自動抓取
// =====================================================================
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
    badge.textContent = `🔥 剩餘 ${diffDays} 天截止`;
    badge.classList.add('urgent');
  } else {
    badge.textContent = `開放中（剩 ${diffDays} 天）`;
  }
});

const liveFeedContainer = document.getElementById('live-comp-feed');
const liveStatusEl = document.getElementById('live-feed-status');

async function fetchLiveCompetitions(keyword = '台灣 機器人 競賽 報名') {
  if (!liveFeedContainer || !liveStatusEl) return;
  liveStatusEl.textContent = `⏳ 正在掃描「${keyword}」最新公告...`;
  liveFeedContainer.innerHTML = '';

  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(keyword)}&hl=zh-TW&gl=TW&ceid=TW:zh-Hant`;
  const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;

  try {
    const response = await fetch(apiUrl);
    const data = await response.json();

    if (data.status === 'ok' && data.items && data.items.length > 0) {
      liveStatusEl.textContent = `✅ 已自動同步最新 ${Math.min(data.items.length, 6)} 筆相關競賽動態：`;

      data.items.slice(0, 6).forEach(item => {
        const pubDate = item.pubDate ? item.pubDate.split(' ')[0] : '近期公告';
        const cleanTitle = item.title.replace(/\s-\s[^-]+$/, '');
        const sourceName = item.author || '競賽情報網';

        const card = document.createElement('a');
        card.href = item.link;
        card.target = '_blank';
        card.className = 'mech-card';
        card.innerHTML = `
          <div class="card-content">
            <span class="module-id">AUTO-SYNC // ${pubDate}</span>
            <h3 style="font-size: 1.12rem;">${cleanTitle}</h3>
            <p style="font-size: 0.85rem; margin-top: 8px;">情報來源：${sourceName}</p>
          </div>
          <span class="resource-link-text">查看詳細公告與簡章 ↗</span>
        `;
        bindTiltEffect(card);
        liveFeedContainer.appendChild(card);
      });
    } else {
      liveStatusEl.textContent = '⚠ 目前暫無新的自動抓取結果，請參考上方精選賽事或點擊獎金獵人查詢。';
    }
  } catch (err) {
    liveStatusEl.innerHTML =
      '⚠ 自動雷達連線受限，可直接前往 <a href="https://bhuntr.com/tw/competitions?q=機器人" target="_blank" style="color:var(--primary);">獎金獵人機器人競賽專區 ↗</a> 查看最新比賽。';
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

// =====================================================================
// 8. 講義與程式庫頁面：公開 / 社員專區切換 + Google 試算表雲端驗證
// =====================================================================
const GAS_API_URL = "https://script.google.com/macros/s/AKfycbw3YuxxVYaIeTxjsRYNDSAsITzyfnBwJCwmk4i01exnys6NRI1nHYvcLWMvqApRPUS1hg/exec";

const tabBtns = document.querySelectorAll('.tab-btn');
const zonePanels = document.querySelectorAll('.zone-panel');
const lockBox = document.getElementById('member-lock-box');
const memberContent = document.getElementById('member-content');
const studentIdInput = document.getElementById('member-student-id');
const passInput = document.getElementById('member-passcode');
const unlockBtn = document.getElementById('unlock-btn');
const lockAgainBtn = document.getElementById('lock-again-btn');
const passError = document.getElementById('passcode-error');
const welcomeText = document.getElementById('welcome-member-text');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    tabBtns.forEach(b => b.classList.remove('active'));
    zonePanels.forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const target = document.getElementById(btn.dataset.target);
    if (target) target.classList.add('active');
  });
});

let currentMember = null;

function updateAuthUI() {
  if (!lockBox || !memberContent) return;
  if (currentMember) {
    lockBox.style.display = 'none';
    memberContent.style.display = 'block';
    if (welcomeText) {
      welcomeText.textContent = `✅ 歡迎 ${currentMember.name} 同學（學號：${currentMember.studentId}）`;
    }
  } else {
    lockBox.style.display = 'block';
    memberContent.style.display = 'none';
  }
}
updateAuthUI();

async function handleUnlock() {
  if (!studentIdInput || !passInput || !unlockBtn) return;
  const sid = studentIdInput.value.trim();
  const pwd = passInput.value.trim();

  if (!sid || !pwd) {
    passError.textContent = "⚠ 請完整輸入學號與密碼。";
    passError.style.display = "block";
    return;
  }

  const originalBtnText = unlockBtn.textContent;
  unlockBtn.textContent = "⏳ 雲端核對名單中...";
  unlockBtn.disabled = true;
  passError.style.display = "none";

  try {
    const response = await fetch(GAS_API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ studentId: sid, password: pwd })
    });

    const result = await response.json();

    if (result.success) {
      currentMember = { studentId: result.studentId, name: result.name };
      studentIdInput.value = "";
      passInput.value = "";
      updateAuthUI();
    } else {
      passError.textContent = `⚠ ${result.message}`;
      passError.style.display = "block";
    }
  } catch (error) {
    passError.textContent = "⚠ 驗證伺服器連線失敗，請檢查網路或試算表權限設定。";
    passError.style.display = "block";
  } finally {
    unlockBtn.textContent = originalBtnText;
    unlockBtn.disabled = false;
  }
}

if (unlockBtn) unlockBtn.addEventListener('click', handleUnlock);
if (passInput) {
  passInput.addEventListener('keypress', e => {
    if (e.key === 'Enter') handleUnlock();
  });
}
if (lockAgainBtn) {
  lockAgainBtn.addEventListener('click', () => {
    currentMember = null;
    updateAuthUI();
  });
}

window.addEventListener('beforeunload', () => {
  currentMember = null;
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && currentMember) {
    currentMember = null;
    updateAuthUI();
  }
});
