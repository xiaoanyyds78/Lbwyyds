/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：中华美食街客服页逻辑，维护对话上下文并调用 /api/chat
 */
(function () {
  'use strict';

  var lbwForm = document.getElementById('lbwChatForm');
  var lbwInput = document.getElementById('lbwChatInput');
  var lbwListEl = document.getElementById('lbwChatList');
  var lbwSendBtn = document.getElementById('lbwChatSend');
  var lbwClearBtn = document.getElementById('lbwChatClear');
  var lbwModelEl = document.getElementById('lbwChatModel');

  if (!lbwForm || !lbwInput || !lbwListEl) {
    return;
  }

  // 对话上下文，仅保存 role / content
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
    lbwAvatar.textContent = lbwRole === 'user' ? '柳' : '味';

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
    return lbwRow;
  }

  function lbwShowTyping() {
    var lbwRow = document.createElement('div');
    lbwRow.className = 'lbw-msg lbw-msg--ai';

    var lbwAvatar = document.createElement('div');
    lbwAvatar.className = 'lbw-msg-avatar';
    lbwAvatar.textContent = '味';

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
    lbwSendBtn.textContent = lbwValue ? '思考中…' : '发送';
  }

  function lbwAutoGrow() {
    lbwInput.style.height = 'auto';
    lbwInput.style.height = Math.min(lbwInput.scrollHeight, 132) + 'px';
  }

  async function lbwSend() {
    var lbwText = lbwInput.value.trim();
    if (!lbwText || lbwPending) {
      return;
    }

    lbwAddBubble('user', lbwText);
    lbwHistory.push({ role: 'user', content: lbwText });
    lbwInput.value = '';
    lbwAutoGrow();
    lbwSetPending(true);
    lbwShowTyping();

    try {
      var lbwResponse = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: lbwHistory })
      });
      var lbwRes = await lbwResponse.json();
      console.log('[lbw] /api/chat 返回：', lbwRes);

      lbwRemoveTyping();

      if (lbwRes.code !== 0) {
        throw new Error(lbwRes.msg || 'AI 服务返回异常');
      }

      lbwAddBubble('ai', lbwRes.data.reply);
      lbwHistory.push({ role: 'assistant', content: lbwRes.data.reply });

      if (lbwModelEl && lbwRes.data.model) {
        lbwModelEl.textContent = '模型 ' + lbwRes.data.model;
      }
    } catch (lbwErr) {
      lbwRemoveTyping();
      console.error('[lbw] AI 聊天失败：', lbwErr);
      // 请求失败时回滚本轮用户消息，避免上下文错位
      lbwHistory.pop();
      lbwAddBubble('ai', '请求失败：' + lbwErr.message, 'error');
    } finally {
      lbwSetPending(false);
      lbwInput.focus();
    }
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

  lbwClearBtn.addEventListener('click', function () {
    lbwHistory = [];
    lbwListEl.innerHTML = '';
    lbwGreet();
    console.log('[lbw] 对话已清空');
  });

  function lbwGreet() {
    lbwAddBubble('ai', '你好，我是中华美食街的客服「小味」～ 营业时间、招牌菜、配送范围都可以问我；其他问题可以在对话里留下联系方式和具体需求，工作人员会尽快联系你。');
  }

  var lbwQuickEl = document.getElementById('lbwChatQuick');
  if (lbwQuickEl) {
    lbwQuickEl.addEventListener('click', function (lbwEvent) {
      var lbwTarget = lbwEvent.target;
      if (!lbwTarget || lbwTarget.tagName !== 'BUTTON' || lbwPending) {
        return;
      }
      lbwInput.value = lbwTarget.textContent.trim();
      lbwAutoGrow();
      lbwSend();
    });
  }

  lbwGreet();
  lbwAutoGrow();
  console.log('[lbw] 美食街客服页已就绪');
})();
