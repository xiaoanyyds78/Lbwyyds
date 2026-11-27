/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：知识库页逻辑，文件上传、列表删除与基于知识库的问答
 */
(function () {
  'use strict';

  var lbwUploadForm = document.getElementById('lbwKbUploadForm');
  var lbwFileInput = document.getElementById('lbwKbFile');
  var lbwFileNameEl = document.getElementById('lbwKbFileName');
  var lbwUploadBtn = document.getElementById('lbwKbUploadBtn');
  var lbwMsgEl = document.getElementById('lbwKbMsg');
  var lbwFileListEl = document.getElementById('lbwKbFileList');
  var lbwFileCountEl = document.getElementById('lbwKbFileCount');
  var lbwChunkCountEl = document.getElementById('lbwKbChunkCount');
  var lbwAskForm = document.getElementById('lbwKbAskForm');
  var lbwQuestionEl = document.getElementById('lbwKbQuestion');
  var lbwAskBtn = document.getElementById('lbwKbAskBtn');
  var lbwAnswerEl = document.getElementById('lbwKbAnswer');
  var lbwSourcesEl = document.getElementById('lbwKbSources');

  if (!lbwUploadForm || !lbwAskForm) {
    return;
  }

  function lbwSetMsg(lbwText, lbwIsError) {
    lbwMsgEl.textContent = lbwText;
    lbwMsgEl.className = 'lbw-kb-msg ' + (lbwIsError ? 'lbw-kb-msg--fail' : 'lbw-kb-msg--ok');
  }

  function lbwRenderFiles(lbwData) {
    lbwFileCountEl.textContent = '共 ' + lbwData.total + ' 个文件';
    lbwChunkCountEl.textContent = '共 ' + lbwData.total_chunks + ' 个片段';
    lbwFileListEl.innerHTML = '';

    if (!lbwData.list.length) {
      var lbwEmpty = document.createElement('li');
      lbwEmpty.className = 'lbw-kb-empty';
      lbwEmpty.textContent = '还没有文件，先上传一份资料吧。';
      lbwFileListEl.appendChild(lbwEmpty);
      return;
    }

    lbwData.list.forEach(function (lbwFile) {
      var lbwItem = document.createElement('li');
      lbwItem.className = 'lbw-kb-item';

      var lbwInfo = document.createElement('div');
      lbwInfo.className = 'lbw-kb-item-info';

      var lbwName = document.createElement('p');
      lbwName.className = 'lbw-kb-item-name';
      lbwName.textContent = lbwFile.file_name;

      var lbwMeta = document.createElement('p');
      lbwMeta.className = 'lbw-kb-item-meta';
      lbwMeta.textContent = '.' + lbwFile.file_type + ' · ' + lbwFile.chunk_count +
        ' 个片段 · ' + lbwFile.create_time;

      lbwInfo.appendChild(lbwName);
      lbwInfo.appendChild(lbwMeta);

      var lbwDel = document.createElement('button');
      lbwDel.type = 'button';
      lbwDel.className = 'lbw-kb-del';
      lbwDel.textContent = '删除';
      lbwDel.addEventListener('click', function () {
        lbwDeleteFile(lbwFile.id, lbwFile.file_name);
      });

      lbwItem.appendChild(lbwInfo);
      lbwItem.appendChild(lbwDel);
      lbwFileListEl.appendChild(lbwItem);
    });
  }

  async function lbwLoadFiles() {
    try {
      var lbwResponse = await fetch('/api/kb/files');
      var lbwRes = await lbwResponse.json();
      console.log('[lbw] /api/kb/files 返回：', lbwRes);
      if (lbwRes.code !== 0) {
        throw new Error(lbwRes.msg);
      }
      lbwRenderFiles(lbwRes.data);
    } catch (lbwErr) {
      console.error('[lbw] 知识库文件加载失败：', lbwErr);
      lbwSetMsg('知识库文件加载失败：' + lbwErr.message, true);
    }
  }

  async function lbwDeleteFile(lbwFileId, lbwName) {
    if (!window.confirm('确定从知识库删除「' + lbwName + '」吗？')) {
      return;
    }
    try {
      var lbwResponse = await fetch('/api/kb/files/' + lbwFileId, { method: 'DELETE' });
      var lbwRes = await lbwResponse.json();
      console.log('[lbw] 删除知识库文件返回：', lbwRes);
      if (lbwRes.code !== 0) {
        throw new Error(lbwRes.msg);
      }
      lbwSetMsg('已删除：' + lbwName, false);
      lbwLoadFiles();
    } catch (lbwErr) {
      console.error('[lbw] 删除失败：', lbwErr);
      lbwSetMsg('删除失败：' + lbwErr.message, true);
    }
  }

  lbwFileInput.addEventListener('change', function () {
    var lbwFile = lbwFileInput.files && lbwFileInput.files[0];
    lbwFileNameEl.textContent = lbwFile ? lbwFile.name : '点击选择文件';
    lbwSetMsg('', false);
  });

  lbwUploadForm.addEventListener('submit', async function (lbwEvent) {
    lbwEvent.preventDefault();

    var lbwFile = lbwFileInput.files && lbwFileInput.files[0];
    if (!lbwFile) {
      lbwSetMsg('请先选择要上传的文件', true);
      return;
    }

    var lbwFormData = new FormData();
    lbwFormData.append('file', lbwFile);

    lbwUploadBtn.disabled = true;
    lbwUploadBtn.textContent = '解析中…';
    lbwSetMsg('正在上传并解析文件…', false);

    try {
      var lbwResponse = await fetch('/api/kb/upload', { method: 'POST', body: lbwFormData });
      var lbwRes = await lbwResponse.json();
      console.log('[lbw] /api/kb/upload 返回：', lbwRes);

      if (lbwRes.code !== 0) {
        throw new Error(lbwRes.msg);
      }

      lbwSetMsg('上传成功：' + lbwRes.data.file_name + '（' + lbwRes.data.chunk_count + ' 个片段）', false);
      lbwUploadForm.reset();
      lbwFileNameEl.textContent = '点击选择文件';
      lbwLoadFiles();
    } catch (lbwErr) {
      console.error('[lbw] 上传失败：', lbwErr);
      lbwSetMsg('上传失败：' + lbwErr.message, true);
    } finally {
      lbwUploadBtn.disabled = false;
      lbwUploadBtn.textContent = '上传并解析';
    }
  });

  async function lbwAsk() {
    var lbwQuestion = lbwQuestionEl.value.trim();
    if (!lbwQuestion) {
      return;
    }

    lbwAskBtn.disabled = true;
    lbwAskBtn.textContent = '检索中…';
    lbwAnswerEl.textContent = '正在检索知识库并生成回答…';
    lbwSourcesEl.innerHTML = '';

    try {
      var lbwResponse = await fetch('/api/kb/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: lbwQuestion })
      });
      var lbwRes = await lbwResponse.json();
      console.log('[lbw] /api/kb/ask 返回：', lbwRes);

      if (lbwRes.code !== 0) {
        throw new Error(lbwRes.msg);
      }

      lbwAnswerEl.textContent = lbwRes.data.answer;

      var lbwSources = lbwRes.data.sources || [];
      lbwSources.forEach(function (lbwSource) {
        var lbwItem = document.createElement('p');
        lbwItem.className = 'lbw-kb-source';
        lbwItem.textContent = '引用：' + lbwSource.file_name + ' 第 ' + lbwSource.seq +
          ' 段（相关度 ' + lbwSource.score + '）· ' + lbwSource.snippet + '…';
        lbwSourcesEl.appendChild(lbwItem);
      });
    } catch (lbwErr) {
      console.error('[lbw] 知识库问答失败：', lbwErr);
      lbwAnswerEl.textContent = '问答失败：' + lbwErr.message;
    } finally {
      lbwAskBtn.disabled = false;
      lbwAskBtn.textContent = '提问';
    }
  }

  lbwAskForm.addEventListener('submit', function (lbwEvent) {
    lbwEvent.preventDefault();
    lbwAsk();
  });

  lbwQuestionEl.addEventListener('keydown', function (lbwEvent) {
    if (lbwEvent.key === 'Enter' && !lbwEvent.shiftKey) {
      lbwEvent.preventDefault();
      lbwAsk();
    }
  });

  lbwLoadFiles();
  console.log('[lbw] 知识库页已就绪');
})();
