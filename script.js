// =====================================================================
// 10. 全站右下角「FNT-BOT 機器人電子寵物」互動問答助理
// =====================================================================
(function() {
  if (document.getElementById('fnt-pet-widget')) return;

  // 1. 注入電子寵物專屬樣式（自動適應銅箔工作台與製圖紙雙主題）
  const style = document.createElement('style');
  style.textContent = `
    #fnt-pet-widget {
      position: fixed;
      right: 22px;
      bottom: 22px;
      z-index: 9999;
      font-family: inherit;
    }
    .fnt-pet-btn {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: var(--surface, #181a1f);
      border: 2.5px solid var(--primary, #e5a93c);
      box-shadow: 0 6px 20px rgba(0,0,0,0.45);
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      position: relative;
      animation: fntFloat 3s ease-in-out infinite;
      transition: transform 0.2s ease;
    }
    .fnt-pet-btn:hover {
      transform: scale(1.08);
    }
    @keyframes fntFloat {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-6px); }
    }
    /* 機器人天線與臉部 */
    .fnt-antenna {
      width: 3px;
      height: 8px;
      background: var(--primary, #e5a93c);
      position: absolute;
      top: -9px;
    }
    .fnt-antenna::after {
      content: "";
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 8px #10b981;
      position: absolute;
      top: -5px;
      left: -2px;
    }
    .fnt-eyes {
      display: flex;
      gap: 10px;
      margin-top: 2px;
    }
    .fnt-eye {
      width: 9px;
      height: 11px;
      border-radius: 3px;
      background: #38bdf8;
      box-shadow: 0 0 8px #38bdf8;
      animation: fntBlink 4s infinite;
    }
    @keyframes fntBlink {
      0%, 94%, 100% { transform: scaleY(1); }
      97% { transform: scaleY(0.1); }
    }
    .fnt-mouth {
      width: 14px;
      height: 4px;
      border-bottom: 2px solid var(--primary, #e5a93c);
      border-radius: 0 0 6px 6px;
      margin-top: 5px;
    }
    .fnt-pet-badge {
      position: absolute;
      top: -6px;
      left: -58px;
      background: var(--primary, #e5a93c);
      color: #111215;
      font-size: 0.72rem;
      font-weight: 900;
      padding: 2px 8px;
      border-radius: 10px;
      white-space: nowrap;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    }
    body.blueprint-mode .fnt-pet-badge { color: #ffffff; }

    /* 對話視窗 */
    .fnt-chat-box {
      position: absolute;
      right: 0;
      bottom: 78px;
      width: 330px;
      max-width: calc(100vw - 32px);
      background: var(--surface, #181a1f);
      border: 1.5px solid var(--border, #2e323b);
      border-top: 4px solid var(--primary, #e5a93c);
      border-radius: 4px;
      box-shadow: 0 12px 32px rgba(0,0,0,0.55);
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
      font-size: 0.85rem;
      font-weight: 900;
      color: var(--primary, #e5a93c);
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
      border-radius: 4px;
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
      border-radius: 12px;
      padding: 3px 9px;
      font-size: 0.74rem;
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
  document.head.appendChild(style);

  // 2. 建立電子寵物 DOM 結構
  const widget = document.createElement('div');
  widget.id = 'fnt-pet-widget';
  widget.innerHTML = `
    <div class="fnt-chat-box" id="fnt-chat-box" role="dialog" aria-label="FNT-BOT 社團小助手">
      <div class="fnt-chat-header">
        <span>🤖 FNT-BOT // 社團智慧小寵物</span>
        <button type="button" class="fnt-chat-close" id="fnt-chat-close" aria-label="關閉對話">✕</button>
      </div>
      <div class="fnt-chat-messages" id="fnt-chat-messages">
        <div class="fnt-msg bot">
          嗶嗶！我是淡江機器人研究社的小助手 <strong>FNT-BOT</strong> ⚡<br>
          想問入社方式、社課時間、還是安裝 Arduino 驅動程式嗎？點下方按鈕或直接問我吧！
        </div>
      </div>
      <div class="fnt-quick-pills" id="fnt-quick-pills">
        <button type="button" class="fnt-pill" data-q="怎麼加入社團？">怎麼入社？</button>
        <button type="button" class="fnt-pill" data-q="沒有寫過程式可以參加嗎？">零基礎可以嗎？</button>
        <button type="button" class="fnt-pill" data-q="社課時間是什麼時候？">社課時間</button>
        <button type="button" class="fnt-pill" data-q="怎麼安裝課前開發環境？">環境安裝教學</button>
      </div>
      <form class="fnt-chat-form" id="fnt-chat-form">
        <input type="text" class="fnt-chat-input" id="fnt-chat-input" placeholder="輸入問題（例如：驅動抓不到）..." autocomplete="off">
        <button type="submit" class="fnt-chat-send">送出</button>
      </form>
    </div>

    <button type="button" class="fnt-pet-btn" id="fnt-pet-toggle" aria-label="開啟機器人小助手">
      <span class="fnt-pet-badge">問我問題！</span>
      <span class="fnt-antenna"></span>
      <div class="fnt-eyes">
        <span class="fnt-eye"></span>
        <span class="fnt-eye"></span>
      </div>
      <div class="fnt-mouth"></div>
    </button>
  `;
  document.body.appendChild(widget);

  // 3. 內建社團知識庫配對引擎（關鍵字即問即答）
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
})();
