(function() {
      const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbw3YuxxVYaIeTxjsRYNDSAsITzyfnBwJCwmk4i01exnys6NRI1nHYvcLWMvqApRPUS1hg/exec';
      const STORAGE_KEY = 'tku_fnt_member_session_v1';

      const authForm = document.getElementById('member-auth-form');
      const idInput = document.getElementById('member-id-input');
      const passInput = document.getElementById('member-pass-input');
      const loginBtn = document.getElementById('member-login-btn');
      const errorMsg = document.getElementById('auth-error-msg');
      const lockScreen = document.getElementById('member-lock-screen');
      const unlockedContent = document.getElementById('member-unlocked-content');
      const welcomeTag = document.getElementById('member-welcome-tag');
      const logoutBtn = document.getElementById('member-logout-btn');

      // Browser storage is not proof of authentication. Revalidate on every page load.
      let authenticatedMember = null;
      try { sessionStorage.removeItem(STORAGE_KEY); } catch (_) {}
      document.getElementById('open-member-zone')?.addEventListener('click', () => {
        document.querySelector('[data-target="member-zone"]')?.click();
      });

      function updateMemberView() {
        const member = authenticatedMember;
        if (member) {
          lockScreen.style.display = 'none';
          unlockedContent.style.display = 'block';
          if (welcomeTag) welcomeTag.textContent = `歡迎，${member.name || '社員'} · 私人教材請依來源平台權限存取`;
          return;
        }
        lockScreen.style.display = 'block';
        unlockedContent.style.display = 'none';
      }

      if (authForm) {
        authForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          const studentId = idInput.value.trim();
          const password = passInput.value;
          if (!/^[0-9]{9}$/.test(studentId) || !password || password.length > 256) return;

          errorMsg.style.display = 'block';
          errorMsg.style.color = 'var(--primary)';
          errorMsg.style.borderColor = 'var(--primary)';
          errorMsg.textContent = '⏳ 正在連線比對社員名單與狀態...';
          loginBtn.disabled = true;

          try {
            const res = await fetch(GAS_API_URL, {
              method: 'POST',
              body: JSON.stringify({ studentId, password })
            });
            const data = await res.json();

            if (res.ok && data.success === true) {
              authenticatedMember = { studentId: data.studentId, name: data.name };
              errorMsg.style.display = 'none';
              idInput.value = '';
              passInput.value = '';
              updateMemberView();
            } else {
              errorMsg.style.color = '#ef4444';
              errorMsg.style.borderColor = '#ef4444';
              errorMsg.textContent = '⚠️ 學號或密碼錯誤，或帳號尚未啟用。';
            }
          } catch (err) {
            errorMsg.style.color = '#ef4444';
            errorMsg.style.borderColor = '#ef4444';
            errorMsg.textContent = '⚠️ 驗證連線失敗，請確認 Apps Script 已重新部署新版本。';
          } finally {
            passInput.value = '';
            loginBtn.disabled = false;
          }
        });
      }

      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
          authenticatedMember = null;
          try { sessionStorage.removeItem(STORAGE_KEY); } catch (_) {}
          updateMemberView();
        });
      }

      updateMemberView();
    })();
