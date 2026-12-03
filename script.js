// 1. 工程藍圖視角切換（使用 localStorage 記住跨頁面狀態）
const toggleBtn = document.getElementById('blueprint-toggle');
if (localStorage.getItem('blueprint') === 'on') {
  document.body.classList.add('blueprint-mode');
  if (toggleBtn) toggleBtn.textContent = '返回機甲夜視';
}

if (toggleBtn) {
  toggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('blueprint-mode');
    const isBlue = document.body.classList.contains('blueprint-mode');
    localStorage.setItem('blueprint', isBlue ? 'on' : 'off');
    toggleBtn.textContent = isBlue ? '返回機甲夜視' : '切換藍圖視角';
  });
}

// 2. 終端機打字機（僅在有 #typewriter 的首頁執行）
const typeEl = document.getElementById('typewriter');
if (typeEl) {
  const lines = [
    "Initializing Robotics Core v2.6... [OK]",
    "機構 × 電控 × AI 演算法 —— 親手把想像變成會動的實體。",
    "歡迎所有熱愛動手做的夥伴加入我們的研發行列！"
  ];
  let lineIdx = 0, charIdx = 0, isDeleting = false;
  function typeLoop() {
    const current = lines[lineIdx];
    typeEl.textContent = current.substring(0, charIdx);
    if (!isDeleting && charIdx < current.length) {
      charIdx++; setTimeout(typeLoop, 55);
    } else if (!isDeleting && charIdx === current.length) {
      isDeleting = true; setTimeout(typeLoop, 2200);
    } else if (isDeleting && charIdx > 0) {
      charIdx--; setTimeout(typeLoop, 25);
    } else {
      isDeleting = false; lineIdx = (lineIdx + 1) % lines.length; setTimeout(typeLoop, 400);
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

// 4. 3D 機甲卡片傾斜 + 滑鼠聚光燈
document.querySelectorAll('.mech-card').forEach(card => {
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
});

// 5. 駭客解碼文字特效
const chars = '01ABCDEF#$%';
document.querySelectorAll('.scramble').forEach(el => {
  el.addEventListener('mouseenter', () => {
    const orig = el.dataset.text;
    let iter = 0;
    clearInterval(el.timer);
    el.timer = setInterval(() => {
      el.textContent = orig.split('').map((c, i) => i < iter ? orig[i] : chars[Math.floor(Math.random() * chars.length)]).join('');
      if (iter >= orig.length) clearInterval(el.timer);
      iter += 0.5;
    }, 25);
  });
});

// 6. 電路節點粒子連線背景
const canvas = document.getElementById('circuit-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let nodes = [];
  const mouse = { x: null, y: null };
  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  window.addEventListener('resize', resize);
  resize();
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  for (let i = 0; i < 50; i++) {
    nodes.push({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const isBlue = document.body.classList.contains('blueprint-mode');
    const color = isBlue ? '255, 255, 255' : '0, 240, 255';

    nodes.forEach((n, i) => {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
      if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
      ctx.fillStyle = `rgba(${color}, 0.6)`;
      ctx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);

      for (let j = i + 1; j < nodes.length; j++) {
        const dist = Math.hypot(n.x - nodes[j].x, n.y - nodes[j].y);
        if (dist < 110) {
          ctx.strokeStyle = `rgba(${color}, ${(1 - dist / 110) * 0.25})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
        }
      }
      if (mouse.x) {
        const mDist = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (mDist < 160) {
          ctx.strokeStyle = `rgba(${color}, ${(1 - mDist / 160) * 0.7})`;
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
    });
    requestAnimationFrame(draw);
  }
  draw();
}
// ===== 公開 / 社員專區切換與密碼解鎖 =====
const MEMBER_PASSCODE = "ROBO2026"; // ← 在這裡修改你們社團的通行碼

const tabBtns = document.querySelectorAll('.tab-btn');
const zonePanels = document.querySelectorAll('.zone-panel');
const lockBox = document.getElementById('member-lock-box');
const memberContent = document.getElementById('member-content');
const passInput = document.getElementById('member-passcode');
const unlockBtn = document.getElementById('unlock-btn');
const lockAgainBtn = document.getElementById('lock-again-btn');
const passError = document.getElementById('passcode-error');

// 切換公開 / 社員頁籤
tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    tabBtns.forEach(b => b.classList.remove('active'));
    zonePanels.forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const target = document.getElementById(btn.dataset.target);
    if (target) target.classList.add('active');
  });
});

// 檢查瀏覽器是否已經驗證過社員身份
function checkMemberAuth() {
  if (!lockBox || !memberContent) return;
  if (localStorage.getItem('robotics_member_auth') === 'true') {
    lockBox.style.display = 'none';
    memberContent.style.display = 'block';
  } else {
    lockBox.style.display = 'block';
    memberContent.style.display = 'none';
  }
}
checkMemberAuth();

// 執行密碼驗證
function handleUnlock() {
  if (!passInput) return;
  if (passInput.value.trim() === MEMBER_PASSCODE) {
    localStorage.setItem('robotics_member_auth', 'true');
    if (passError) passError.style.display = 'none';
    passInput.value = '';
    checkMemberAuth();
  } else {
    if (passError) passError.style.display = 'block';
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
    localStorage.removeItem('robotics_member_auth');
    checkMemberAuth();
  });
}
