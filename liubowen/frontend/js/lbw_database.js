/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试页交互逻辑，请求 /api/db-test 并展示结果
 */
(function () {
  'use strict';

  var lbwForm = document.getElementById('lbwDbForm');
  var lbwUserInput = document.getElementById('lbwDbUsername');
  var lbwPwdInput = document.getElementById('lbwDbPassword');
  var lbwSubmitBtn = document.getElementById('lbwDbSubmit');
  var lbwResult = document.getElementById('lbwDbResult');

  if (!lbwForm) {
    return;
  }

  function lbwShowResult(lbwText, lbwOk) {
    lbwResult.textContent = lbwText;
    lbwResult.classList.remove('lbw-result--ok', 'lbw-result--fail');
    lbwResult.classList.add(lbwOk ? 'lbw-result--ok' : 'lbw-result--fail');
  }

  lbwForm.addEventListener('submit', async function (lbwEvent) {
    lbwEvent.preventDefault();

    var lbwPayload = {
      username: lbwUserInput.value.trim(),
      password: lbwPwdInput.value
    };

    lbwSubmitBtn.disabled = true;
    lbwSubmitBtn.textContent = '连接中...';
    lbwShowResult('正在连接数据库，请稍候...', true);

    try {
      var lbwResponse = await fetch('/api/db-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lbwPayload)
      });

      var lbwRes = await lbwResponse.json();
      console.log('[lbw] /api/db-test 返回：', lbwRes);

      if (lbwRes.code === 0) {
        lbwShowResult('连接成功，MySQL 版本：' + lbwRes.data.version, true);
      } else {
        lbwShowResult('连接失败：' + lbwRes.msg, false);
      }
    } catch (lbwErr) {
      console.error('[lbw] 数据库测试请求失败：', lbwErr);
      lbwShowResult('请求失败：' + lbwErr.message, false);
    } finally {
      lbwSubmitBtn.disabled = false;
      lbwSubmitBtn.textContent = '测试连接';
    }
  });
})();
