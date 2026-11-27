/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图像识别控制器，上传图片后调用硅基流动视觉模型返回图片描述
 */
const multer = require('multer');

const LBW_ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp'];

const lbwUploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!LBW_ALLOWED_MIME.includes(file.mimetype)) {
      cb(new Error('仅支持 jpg / png / webp / gif / bmp 图片'));
      return;
    }
    cb(null, true);
  }
});

async function lbwRecognizeImage(req, res) {
  if (!req.file) {
    return res.status(400).json({ code: 400, msg: '请选择要识别的图片', data: {} });
  }

  const lbwApiKey = process.env.SILICONFLOW_API_KEY;
  if (!lbwApiKey) {
    return res.status(500).json({ code: 500, msg: '未配置 SILICONFLOW_API_KEY', data: {} });
  }

  const lbwBaseUrl = process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1';
  const lbwModel = process.env.SILICONFLOW_VISION_MODEL || 'Qwen/Qwen3-VL-8B-Instruct';
  const lbwBase64 = req.file.buffer.toString('base64');
  const lbwDataUrl = 'data:' + req.file.mimetype + ';base64,' + lbwBase64;

  const lbwPayload = {
    model: lbwModel,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: lbwDataUrl } },
          {
            type: 'text',
            text: '请用中文描述这张图片：先说明主体内容，再补充场景、颜色与细节；如画面中有文字，请一并说明。控制在 200 字以内。'
          }
        ]
      }
    ],
    max_tokens: 500
  };

  // 控制台输出发送给大模型的数据（图片以长度代替，避免刷屏）
  console.log('[lbw] 发送给大模型的数据：', JSON.stringify({
    model: lbwPayload.model,
    file: {
      name: req.file.originalname,
      mime: req.file.mimetype,
      size: req.file.size
    },
    image_base64_length: lbwBase64.length,
    prompt: lbwPayload.messages[0].content[1].text
  }, null, 2));

  const lbwController = new AbortController();
  const lbwTimer = setTimeout(() => lbwController.abort(), 60000);

  try {
    const lbwResponse = await fetch(lbwBaseUrl + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + lbwApiKey
      },
      body: JSON.stringify(lbwPayload),
      signal: lbwController.signal
    });

    const lbwResult = await lbwResponse.json();
    console.log('[lbw] 接受自大模型的数据：', JSON.stringify(lbwResult, null, 2));

    if (!lbwResponse.ok) {
      const lbwErrMsg = (lbwResult && lbwResult.message) || ('HTTP ' + lbwResponse.status);
      return res.status(lbwResponse.status).json({
        code: lbwResponse.status,
        msg: '图像识别失败：' + lbwErrMsg,
        data: {}
      });
    }

    const lbwDescription = lbwResult.choices && lbwResult.choices[0] &&
      lbwResult.choices[0].message && lbwResult.choices[0].message.content;

    if (!lbwDescription) {
      return res.status(502).json({ code: 502, msg: '模型未返回图片描述', data: {} });
    }

    res.json({
      code: 0,
      msg: '识别成功',
      data: {
        description: lbwDescription,
        model: lbwResult.model || lbwModel,
        file_name: req.file.originalname,
        usage: lbwResult.usage || {}
      }
    });
  } catch (lbwErr) {
    const lbwMsg = lbwErr.name === 'AbortError' ? '请求视觉模型超时' : lbwErr.message;
    console.error('[lbw] 图像识别失败：', lbwMsg);
    res.status(502).json({ code: 502, msg: '图像识别失败：' + lbwMsg, data: {} });
  } finally {
    clearTimeout(lbwTimer);
  }
}

module.exports = { lbwUploadImage, lbwRecognizeImage };
