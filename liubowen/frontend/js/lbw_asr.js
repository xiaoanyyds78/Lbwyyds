/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：语音识别页逻辑，浏览器录音编码为 WAV 后调用 /api/asr
 */
(function () {
  'use strict';

  var lbwRecordBtn = document.getElementById('lbwAsrRecordBtn');
  var lbwRecordText = document.getElementById('lbwAsrRecordText');
  var lbwTimerEl = document.getElementById('lbwAsrTimer');
  var lbwForm = document.getElementById('lbwAsrForm');
  var lbwFileInput = document.getElementById('lbwAsrFile');
  var lbwFileNameEl = document.getElementById('lbwAsrFileName');
  var lbwAudioEl = document.getElementById('lbwAsrAudio');
  var lbwAsrBtn = document.getElementById('lbwAsrBtn');
  var lbwMsgEl = document.getElementById('lbwAsrMsg');
  var lbwResultEl = document.getElementById('lbwAsrResult');
  var lbwMetaEl = document.getElementById('lbwAsrMeta');

  if (!lbwForm || !lbwRecordBtn) {
    return;
  }

  var LBW_MAX_SECONDS = 60;

  var lbwMediaStream = null;
  var lbwAudioContext = null;
  var lbwProcessor = null;
  var lbwSourceNode = null;
  var lbwSamples = [];
  var lbwSampleRate = 44100;
  var lbwRecording = false;
  var lbwTickTimer = null;
  var lbwSeconds = 0;
  var lbwBlob = null;
  var lbwBlobName = '';
  var lbwPreviewUrl = '';

  function lbwSetMsg(lbwText, lbwIsError) {
    lbwMsgEl.textContent = lbwText;
    lbwMsgEl.className = 'lbw-kb-msg ' + (lbwIsError ? 'lbw-kb-msg--fail' : 'lbw-kb-msg--ok');
  }

  function lbwFormatTime(lbwTotalSeconds) {
    var lbwMin = Math.floor(lbwTotalSeconds / 60);
    var lbwSec = lbwTotalSeconds % 60;
    return (lbwMin < 10 ? '0' : '') + lbwMin + ':' + (lbwSec < 10 ? '0' : '') + lbwSec;
  }

  function lbwWriteString(lbwView, lbwOffset, lbwStr) {
    for (var lbwI = 0; lbwI < lbwStr.length; lbwI += 1) {
      lbwView.setUint8(lbwOffset + lbwI, lbwStr.charCodeAt(lbwI));
    }
  }

  // 将 Float32 采样编码为 16 位单声道 WAV
  function lbwEncodeWav(lbwChannelData, lbwRate) {
    var lbwLength = lbwChannelData.length;
    var lbwBuffer = new ArrayBuffer(44 + lbwLength * 2);
    var lbwView = new DataView(lbwBuffer);

    lbwWriteString(lbwView, 0, 'RIFF');
    lbwView.setUint32(4, 36 + lbwLength * 2, true);
    lbwWriteString(lbwView, 8, 'WAVE');
    lbwWriteString(lbwView, 12, 'fmt ');
    lbwView.setUint32(16, 16, true);
    lbwView.setUint16(20, 1, true);
    lbwView.setUint16(22, 1, true);
    lbwView.setUint32(24, lbwRate, true);
    lbwView.setUint32(28, lbwRate * 2, true);
    lbwView.setUint16(32, 2, true);
    lbwView.setUint16(34, 16, true);
    lbwWriteString(lbwView, 36, 'data');
    lbwView.setUint32(40, lbwLength * 2, true);

    var lbwOffset = 44;
    for (var lbwI = 0; lbwI < lbwLength; lbwI += 1) {
      var lbwSample = Math.max(-1, Math.min(1, lbwChannelData[lbwI]));
      lbwView.setInt16(lbwOffset, lbwSample < 0 ? lbwSample * 0x8000 : lbwSample * 0x7fff, true);
      lbwOffset += 2;
    }

    return new Blob([lbwView], { type: 'audio/wav' });
  }

  function lbwSetBlob(lbwNewBlob, lbwName) {
    lbwBlob = lbwNewBlob;
    lbwBlobName = lbwName;
    if (lbwPreviewUrl) {
      URL.revokeObjectURL(lbwPreviewUrl);
    }
    lbwPreviewUrl = URL.createObjectURL(lbwNewBlob);
    lbwAudioEl.src = lbwPreviewUrl;
    lbwAudioEl.hidden = false;
    lbwFileNameEl.textContent = lbwName;
  }

  function lbwStopTimer() {
    if (lbwTickTimer) {
      clearInterval(lbwTickTimer);
      lbwTickTimer = null;
    }
  }

  async function lbwStartRecording() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      lbwSetMsg('当前浏览器不支持录音，请改用上传音频', true);
      return;
    }

    try {
      lbwMediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (lbwErr) {
      console.error('[lbw] 麦克风授权失败：', lbwErr);
      lbwSetMsg('无法访问麦克风：' + lbwErr.message, true);
      return;
    }

    lbwSamples = [];
    lbwSeconds = 0;
    lbwTimerEl.textContent = '00:00';
    lbwResultEl.textContent = '正在录音…说话结束后点击「停止录音」。';

    var lbwAudioCtx = window.AudioContext || window.webkitAudioContext;
    lbwAudioContext = new lbwAudioCtx();
    lbwSampleRate = lbwAudioContext.sampleRate;
    lbwSourceNode = lbwAudioContext.createMediaStreamSource(lbwMediaStream);
    lbwProcessor = lbwAudioContext.createScriptProcessor(4096, 1, 1);

    lbwProcessor.onaudioprocess = function (lbwEvent) {
      if (!lbwRecording) {
        return;
      }
      var lbwData = lbwEvent.inputBuffer.getChannelData(0);
      lbwSamples.push(new Float32Array(lbwData));
    };

    lbwSourceNode.connect(lbwProcessor);
    lbwProcessor.connect(lbwAudioContext.destination);

    lbwRecording = true;
    lbwRecordText.textContent = '停止录音';
    lbwRecordBtn.classList.add('is-recording');
    lbwSetMsg('录音中…', false);

    lbwTickTimer = setInterval(function () {
      lbwSeconds += 1;
      lbwTimerEl.textContent = lbwFormatTime(lbwSeconds);
      if (lbwSeconds >= LBW_MAX_SECONDS) {
        lbwStopRecording();
      }
    }, 1000);
  }

  async function lbwStopRecording() {
    if (!lbwRecording) {
      return;
    }
    lbwRecording = false;
    lbwStopTimer();

    lbwRecordText.textContent = '开始录音';
    lbwRecordBtn.classList.remove('is-recording');

    if (lbwProcessor) {
      lbwProcessor.disconnect();
      lbwProcessor.onaudioprocess = null;
    }
    if (lbwSourceNode) {
      lbwSourceNode.disconnect();
    }
    if (lbwMediaStream) {
      lbwMediaStream.getTracks().forEach(function (lbwTrack) {
        lbwTrack.stop();
      });
    }
    if (lbwAudioContext) {
      await lbwAudioContext.close();
    }

    lbwProcessor = null;
    lbwSourceNode = null;
    lbwMediaStream = null;
    lbwAudioContext = null;

    var lbwTotal = lbwSamples.reduce(function (lbwSum, lbwItem) {
      return lbwSum + lbwItem.length;
    }, 0);

    if (!lbwTotal) {
      lbwSetMsg('没有录到声音，请重试', true);
      return;
    }

    var lbwMerged = new Float32Array(lbwTotal);
    var lbwCursor = 0;
    lbwSamples.forEach(function (lbwItem) {
      lbwMerged.set(lbwItem, lbwCursor);
      lbwCursor += lbwItem.length;
    });
    lbwSamples = [];

    var lbwWavBlob = lbwEncodeWav(lbwMerged, lbwSampleRate);
    lbwSetBlob(lbwWavBlob, '录音_' + lbwFormatTime(lbwSeconds).replace(':', '') + '.wav');
    lbwSetMsg('录音完成，正在识别…', false);
    lbwRecognize();
  }

  lbwRecordBtn.addEventListener('click', function () {
    if (lbwRecording) {
      lbwStopRecording();
    } else {
      lbwStartRecording();
    }
  });

  lbwFileInput.addEventListener('change', function () {
    var lbwFile = lbwFileInput.files && lbwFileInput.files[0];
    lbwSetMsg('', false);
    if (!lbwFile) {
      return;
    }
    lbwSetBlob(lbwFile, lbwFile.name);
  });

  async function lbwRecognize() {
    if (!lbwBlob) {
      lbwSetMsg('请先录音或选择音频文件', true);
      return;
    }

    var lbwFormData = new FormData();
    lbwFormData.append('audio', lbwBlob, lbwBlobName || 'audio.wav');

    lbwAsrBtn.disabled = true;
    lbwAsrBtn.textContent = '识别中…';
    lbwMetaEl.textContent = '识别中';
    lbwResultEl.textContent = '正在上传音频并识别，请稍候…';

    try {
      var lbwResponse = await fetch('/api/asr', { method: 'POST', body: lbwFormData });
      var lbwRes = await lbwResponse.json();
      console.log('[lbw] /api/asr 返回：', lbwRes);

      if (lbwRes.code !== 0) {
        throw new Error(lbwRes.msg);
      }

      lbwResultEl.textContent = lbwRes.data.text || '（未识别到文字）';
      lbwMetaEl.textContent = lbwRes.data.seconds ? '音频时长 ' + lbwRes.data.seconds + ' 秒' : lbwRes.data.model;
      lbwSetMsg('识别完成：' + (lbwRes.data.file_name || ''), false);
    } catch (lbwErr) {
      console.error('[lbw] 语音识别失败：', lbwErr);
      lbwResultEl.textContent = '识别失败：' + lbwErr.message;
      lbwMetaEl.textContent = '识别失败';
      lbwSetMsg('识别失败：' + lbwErr.message, true);
    } finally {
      lbwAsrBtn.disabled = false;
      lbwAsrBtn.textContent = '识别文字';
    }
  }

  lbwForm.addEventListener('submit', function (lbwEvent) {
    lbwEvent.preventDefault();
    lbwRecognize();
  });

  console.log('[lbw] 语音识别页已就绪');
})();
