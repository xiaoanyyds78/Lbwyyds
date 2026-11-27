/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图像识别页逻辑，预览图片并调用 /api/vision 获取图片描述
 */
(function () {
  'use strict';

  var lbwForm = document.getElementById('lbwVisionForm');
  var lbwFileInput = document.getElementById('lbwVisionFile');
  var lbwNameEl = document.getElementById('lbwVisionName');
  var lbwPreviewEl = document.getElementById('lbwVisionPreview');
  var lbwImgEl = document.getElementById('lbwVisionImg');
  var lbwBtn = document.getElementById('lbwVisionBtn');
  var lbwMsgEl = document.getElementById('lbwVisionMsg');
  var lbwResultEl = document.getElementById('lbwVisionResult');
  var lbwModelEl = document.getElementById('lbwVisionModel');

  if (!lbwForm || !lbwFileInput) {
    return;
  }

  var lbwPreviewUrl = '';

  function lbwSetMsg(lbwText, lbwIsError) {
    lbwMsgEl.textContent = lbwText;
    lbwMsgEl.className = 'lbw-kb-msg ' + (lbwIsError ? 'lbw-kb-msg--fail' : 'lbw-kb-msg--ok');
  }

  lbwFileInput.addEventListener('change', function () {
    var lbwFile = lbwFileInput.files && lbwFileInput.files[0];
    lbwSetMsg('', false);

    if (lbwPreviewUrl) {
      URL.revokeObjectURL(lbwPreviewUrl);
      lbwPreviewUrl = '';
    }

    if (!lbwFile) {
      lbwNameEl.textContent = '点击选择图片';
      lbwPreviewEl.classList.remove('has-image');
      lbwImgEl.removeAttribute('src');
      return;
    }

    lbwNameEl.textContent = lbwFile.name;
    lbwPreviewUrl = URL.createObjectURL(lbwFile);
    lbwImgEl.src = lbwPreviewUrl;
    lbwPreviewEl.classList.add('has-image');
  });

  lbwImgEl.addEventListener('error', function () {
    lbwPreviewEl.classList.remove('has-image');
  });

  lbwForm.addEventListener('submit', async function (lbwEvent) {
    lbwEvent.preventDefault();

    var lbwFile = lbwFileInput.files && lbwFileInput.files[0];
    if (!lbwFile) {
      lbwSetMsg('请先选择一张图片', true);
      return;
    }

    var lbwFormData = new FormData();
    lbwFormData.append('image', lbwFile);

    lbwBtn.disabled = true;
    lbwBtn.textContent = '识别中…';
    lbwSetMsg('正在上传并识别图片…', false);
    lbwResultEl.textContent = '模型正在分析图片，请稍候…';
    lbwModelEl.textContent = '识别中';

    try {
      var lbwResponse = await fetch('/api/vision', { method: 'POST', body: lbwFormData });
      var lbwRes = await lbwResponse.json();
      console.log('[lbw] /api/vision 返回：', lbwRes);

      if (lbwRes.code !== 0) {
        throw new Error(lbwRes.msg);
      }

      lbwResultEl.textContent = lbwRes.data.description;
      lbwModelEl.textContent = lbwRes.data.model;
      lbwSetMsg('识别完成：' + lbwRes.data.file_name, false);
    } catch (lbwErr) {
      console.error('[lbw] 图像识别失败：', lbwErr);
      lbwResultEl.textContent = '识别失败：' + lbwErr.message;
      lbwModelEl.textContent = '识别失败';
      lbwSetMsg('识别失败：' + lbwErr.message, true);
    } finally {
      lbwBtn.disabled = false;
      lbwBtn.textContent = '开始识别';
    }
  });

  console.log('[lbw] 图像识别页已就绪');
})();
