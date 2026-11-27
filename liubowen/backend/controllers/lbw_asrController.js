/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：语音识别控制器，调用七牛云 Qwen-Audio-ASR 模型把音频转写为文字
 */
const multer = require('multer');

const LBW_ALLOWED_MIME = [
  'audio/wav', 'audio/x-wav', 'audio/wave',
  'audio/mpeg', 'audio/mp3',
  'audio/webm', 'audio/ogg', 'audio/mp4', 'audio/x-m4a', 'audio/amr'
];

const lbwUploadAudio = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const lbwIsAllowed = LBW_ALLOWED_MIME.includes(file.mimetype) ||
      /\.(wav|mp3|webm|ogg|m4a|amr)$/i.test(file.originalname || '');
    if (!lbwIsAllowed) {
      cb(new Error('仅支持 wav / mp3 / webm / ogg / m4a / amr 音频'));
      return;
    }
    cb(null, true);
  }
});

async function lbwTranscribe(req, res) {
  if (!req.file) {
    return res.status(400).json({ code: 400, msg: '请上传要识别的音频', data: {} });
  }

  const lbwApiKey = process.env.QINIU_ASR_API_KEY || process.env.QINIU_CUSTOMER_SERVICE_API_KEY;
  if (!lbwApiKey) {
    return res.status(500).json({ code: 500, msg: '未配置 QINIU_ASR_API_KEY', data: {} });
  }

  const lbwBaseUrl = process.env.QINIU_ASR_BASE_URL || 'https://api.qnaigc.com/v1';
  const lbwModel = process.env.QINIU_ASR_MODEL || 'qwen-audio-3.0-asr-flash';

  console.log('[lbw] 发送给语音识别模型的数据：', JSON.stringify({
    endpoint: lbwBaseUrl + '/audio/transcriptions',
    model: lbwModel,
    file: {
      name: req.file.originalname,
      mime: req.file.mimetype,
      size: req.file.size
    }
  }, null, 2));

  const lbwForm = new FormData();
  lbwForm.append('model', lbwModel);
  lbwForm.append('file', new Blob([req.file.buffer], { type: req.file.mimetype }), req.file.originalname || 'audio.wav');

  const lbwController = new AbortController();
  const lbwTimer = setTimeout(() => lbwController.abort(), 90000);

  try {
    const lbwResponse = await fetch(lbwBaseUrl + '/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + lbwApiKey },
      body: lbwForm,
      signal: lbwController.signal
    });

    const lbwResult = await lbwResponse.json();
    console.log('[lbw] 接受自语音识别模型的数据：', JSON.stringify(lbwResult, null, 2));

    if (!lbwResponse.ok) {
      const lbwErrMsg = (lbwResult && lbwResult.error && lbwResult.error.message) ||
        lbwResult.message || ('HTTP ' + lbwResponse.status);
      return res.status(lbwResponse.status).json({
        code: lbwResponse.status,
        msg: '语音识别失败：' + lbwErrMsg,
        data: {}
      });
    }

    res.json({
      code: 0,
      msg: '识别成功',
      data: {
        text: lbwResult.text || '',
        model: lbwModel,
        file_name: req.file.originalname,
        seconds: lbwResult.usage ? lbwResult.usage.seconds : null
      }
    });
  } catch (lbwErr) {
    const lbwMsg = lbwErr.name === 'AbortError' ? '请求语音识别服务超时' : lbwErr.message;
    console.error('[lbw] 语音识别失败：', lbwMsg);
    res.status(502).json({ code: 502, msg: '语音识别失败：' + lbwMsg, data: {} });
  } finally {
    clearTimeout(lbwTimer);
  }
}

module.exports = { lbwUploadAudio, lbwTranscribe };
