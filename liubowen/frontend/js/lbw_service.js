/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：在线客服页逻辑，维护对话上下文并调用 /api/service
 */
(function () {
  'use strict';

  var lbwForm = document.getElementById('lbwServiceForm');
  var lbwInput = document.getElementById('lbwServiceInput');
  var lbwListEl = document.getElementById('lbwServiceList');
  var lbwSendBtn = document.getElementById('lbwServiceSend');
  var lbwClearBtn = document.getElementById('lbwServiceClear');
  var lbwQuickEl = document.getElementById('lbwServiceQuick');

  if (!lbwForm || !lbwInput || !lbwListEl) {
    return;
  }

  var lbwHistory = [];
  var lbwPending = false;
  var lbwTypingEl = null;

  function lbwScrollToEnd() {
    lbwListEl.scrollTop = lbwListEl.scrollHeight;
  }

  function lbwAddBubble(lbwRole, lbwText, lbwExtra) {
    var lbwRow = document.createElement('div');
    lbwRow.className = 'lbw-msg lbw-msg--' + (lbwRole === 'user' ? 'user' : 'ai');

    var lbwAvatar = document.createElement('div');
    lbwAvatar.className = 'lbw-msg-avatar';
    lbwAvatar.textContent = lbwRole === 'user' ? '柳' : '星';

    var lbwBubble = document.createElement('div');
    lbwBubble.className = 'lbw-msg-bubble';
    if (lbwExtra === 'error') {
      lbwBubble.classList.add('lbw-msg-bubble--error');
    }
    lbwBubble.textContent = lbwText;

    lbwRow.appendChild(lbwAvatar);
    lbwRow.appendChild(lbwBubble);
    lbwListEl.appendChild(lbwRow);
    lbwScrollToEnd();
  }

  function lbwShowTyping() {
    var lbwRow = document.createElement('div');
    lbwRow.className = 'lbw-msg lbw-msg--ai';

    var lbwAvatar = document.createElement('div');
    lbwAvatar.className = 'lbw-msg-avatar';
    lbwAvatar.textContent = '星';

    var lbwBubble = document.createElement('div');
    lbwBubble.className = 'lbw-msg-bubble lbw-msg-bubble--typing';
    lbwBubble.innerHTML = '<i></i><i></i><i></i>';

    lbwRow.appendChild(lbwAvatar);
    lbwRow.appendChild(lbwBubble);
    lbwListEl.appendChild(lbwRow);
    lbwTypingEl = lbwRow;
    lbwScrollToEnd();
  }

  function lbwRemoveTyping() {
    if (lbwTypingEl && lbwTypingEl.parentNode) {
      lbwTypingEl.parentNode.removeChild(lbwTypingEl);
    }
    lbwTypingEl = null;
  }

  function lbwSetPending(lbwValue) {
    lbwPending = lbwValue;
    lbwSendBtn.disabled = lbwValue;
    lbwSendBtn.textContent = lbwValue ? '回复中…' : '发送';
  }

  function lbwAutoGrow() {
    lbwInput.style.height = 'auto';
    lbwInput.style.height = Math.min(lbwInput.scrollHeight, 132) + 'px';
  }

  async function lbwAsk(lbwText) {
    if (!lbwText || lbwPending) {
      return;
    }

    lbwAddBubble('user', lbwText);
    lbwHistory.push({ role: 'user', content: lbwText });
    lbwSetPending(true);
    lbwShowTyping();

    try {
      var lbwResponse = await fetch('/api/service', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: lbwHistory })
      });
      var lbwRes = await lbwResponse.json();
      console.log('[lbw] /api/service 返回：', lbwRes);

      lbwRemoveTyping();

      if (lbwRes.code !== 0) {
        throw new Error(lbwRes.msg || '客服服务返回异常');
      }

      lbwAddBubble('ai', lbwRes.data.reply);
      lbwHistory.push({ role: 'assistant', content: lbwRes.data.reply });
    } catch (lbwErr) {
      lbwRemoveTyping();
      console.error('[lbw] 在线客服调用失败：', lbwErr);
      lbwHistory.pop();
      lbwAddBubble('ai', '抱歉，暂时无法回答：' + lbwErr.message, 'error');
    } finally {
      lbwSetPending(false);
      lbwInput.focus();
    }
  }

  function lbwSend() {
    var lbwText = lbwInput.value.trim();
    if (!lbwText || lbwPending) {
      return;
    }
    lbwInput.value = '';
    lbwAutoGrow();
    lbwAsk(lbwText);
  }

  lbwForm.addEventListener('submit', function (lbwEvent) {
    lbwEvent.preventDefault();
    lbwSend();
  });

  lbwInput.addEventListener('keydown', function (lbwEvent) {
    if (lbwEvent.key === 'Enter' && !lbwEvent.shiftKey) {
      lbwEvent.preventDefault();
      lbwSend();
    }
  });

  lbwInput.addEventListener('input', lbwAutoGrow);

  if (lbwQuickEl) {
    lbwQuickEl.addEventListener('click', function (lbwEvent) {
      var lbwBtn = lbwEvent.target.closest('.lbw-quick-btn');
      if (!lbwBtn || lbwPending) {
        return;
      }
      lbwAsk(lbwBtn.getAttribute('data-lbw-question'));
    });
  }

  lbwClearBtn.addEventListener('click', function () {
    lbwHistory = [];
    lbwListEl.innerHTML = '';
    lbwGreet();
    console.log('[lbw] 客服对话已清空');
  });

  function lbwGreet() {
    lbwAddBubble('ai', '您好，我是「星河书阁」的在线客服小星。借阅、续借、逾期、办证等问题都可以问我，也可以点击下方常见问题快速咨询。');
  }

  lbwGreet();
  lbwAutoGrow();
  console.log('[lbw] 在线客服页已就绪');
})();
