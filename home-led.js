(function() {
      const grid = document.getElementById('led-matrix-grid');
      const readout = document.getElementById('led-readout');
      const preview = document.getElementById('led-code-preview');
      if (!grid) return;

      const patterns = {
        xmas: {
          badge: 'AUTO // XMAS_TREE',
          text: '🎄 12月限定：聖誕樹彩燈自動閃爍中',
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
          text: '🎆 新年慶典：高空煙火彩燈自動閃爍中',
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
          text: '🎃 萬聖節限定：微笑南瓜燈自動閃爍中',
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
          text: '⚡ 創客實作季：高壓電弧與能量核心脈動中',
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
          text: '🤖 社團迎新季：TKU FNT 機器人燈板亮燈中',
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

      const colorMap = {
        G: 'led-green',
        R: 'led-red',
        Y: 'led-amber',
        B: 'led-brown',
        I: 'led-ice',
        P: 'led-purple'
      };

      const now = new Date();
      const m = now.getMonth() + 1;
      const d = now.getDate();

      let key = 'robot';
      if (m === 12) key = 'xmas';
      else if (m === 1 || m === 2) key = 'firework';
      else if (m === 10 && d >= 20) key = 'pumpkin';
      else if (m >= 5 && m <= 8) key = 'spark';

      const p = patterns[key];
      if (readout) readout.textContent = p.badge;
      if (preview) preview.textContent = p.text;

      grid.innerHTML = '';
      const blinkDots = [];

      p.rows.forEach(row => {
        for (let i = 0; i < row.length; i++) {
          const ch = row[i];
          const dot = document.createElement('div');
          dot.className = 'matrix-dot';
          if (colorMap[ch]) {
            dot.classList.add(colorMap[ch]);
            if (ch === 'R' || ch === 'Y' || ch === 'I' || ch === 'P') {
              blinkDots.push(dot);
            }
          }
          grid.appendChild(dot);
        }
      });

      if (blinkDots.length > 0) {
        let phase = 0;
        setInterval(() => {
          phase = (phase + 1) % 2;
          blinkDots.forEach((dot, idx) => {
            dot.classList.toggle('twinkle-dim', idx % 2 === phase);
          });
        }, 650);
      }
    })();
