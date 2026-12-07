// 1. 一鍵複製功能
    function copyText(elementId, btn) {
      const text = document.getElementById(elementId).textContent.trim();
      navigator.clipboard.writeText(text).then(() => {
        const orig = btn.textContent;
        btn.textContent = '已複製 ✓';
        setTimeout(() => { btn.textContent = orig; }, 1800);
      });
    }

    // 2. 捲動自動追蹤並高亮左側目錄對應章節
    (function() {
      const tocLinks = document.querySelectorAll('.toc-link');
      const sections = Array.from(tocLinks).map(link => {
        const id = link.getAttribute('href').slice(1);
        return document.getElementById(id);
      }).filter(Boolean);

      function updateActiveToc() {
        const scrollPos = window.scrollY + 140;
        let currentId = sections[0] ? sections[0].id : '';

        for (const sec of sections) {
          if (sec.offsetTop <= scrollPos) {
            currentId = sec.id;
          }
        }

        tocLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
        });
      }

      window.addEventListener('scroll', updateActiveToc, { passive: true });
      updateActiveToc();
    })();
  
    document.querySelectorAll('[data-copy-target]').forEach(button => {
      button.addEventListener('click', () => copyText(button.dataset.copyTarget, button));
    });
