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
            想詢問入社方式、社課時間，或找 Fusion 360 / 雷切 / 3D列印教材嗎？點下方快捷鍵或直接問我吧！
          </div>
        </div>
        <div class="fnt-quick-pills" id="fnt-quick-pills">
          <button type="button" class="fnt-pill" data-q="怎麼加入社團？">怎麼入社？</button>
          <button type="button" class="fnt-pill" data-q="零基礎可以參加嗎？">零基礎可以嗎？</button>
          <button type="button" class="fnt-pill" data-q="教學教材與GitHub在哪裡？">社課教材庫</button>
          <button type="button" class="fnt-pill" data-q="怎麼安裝課前開發環境？">環境安裝教學</button>
        </div>
        <form class="fnt-chat-form" id="fnt-chat-form">
          <input type="text" class="fnt-chat-input" id="fnt-chat-input" placeholder="輸入關鍵字（例如：Fusion、雷切、驅動）..." autocomplete="off">
          <button type="submit" class="fnt-chat-send">送出</button>
        </form>
      </div>

      <button type="button" class="fnt-pet-btn" id="fnt-pet-toggle" aria-label="開啟機器人小助手">
        <span class="fnt-pet-badge">問我問題</span>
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
        keys: ['fusion', '雷切', '雷射', '3d', '列印', 'nfc', '晨間', '工作坊', '教材', 'github', '講義', '程式碼'],
        reply: '社團所有實作教材都在 <a href="https://github.com/1041-TKUFNT" target="_blank">TKUFNT 教學 GitHub</a>（含 Fusion 360、雷射切割、3D 設計列印與 AI+NFC 晨間簡報工作坊），也可到 <a href="resources.html">社務與資料庫</a> 登入社員專區查看完整分類！'
      },
      {
        keys: ['密碼', '通行碼', '社員', '資料包'],
        reply: '已入社的社員可以前往 <a href="resources.html">社務與資料庫</a>，輸入社員 LINE 群組公告的「社員通行碼」，就能解鎖各週課程資料包與教學程式碼庫喔！'
      },
      {
        keys: ['借用', '器材', '開發板', '烙鐵', '筆電'],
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
      return '這個問題我還在學習中 ⚡！你可以先看看 <a href="faq.html">入社與常見問題</a>，或是直接私訊社團官方 IG <a href="https://www.instagram.com/tku_fnt" target="_blank">@tku_fnt</a>，由真人幹部親自為你解答！';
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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFntBotWidget);
  } else {
    initFntBotWidget();
  }
})();
