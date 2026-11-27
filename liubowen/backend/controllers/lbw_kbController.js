/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：知识库控制器，负责文件上传解析、列表删除与基于知识库的问答（RAG）
 */
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { lbwParseFile } = require('../utils/lbw_textParser');
const { lbwSplitText } = require('../utils/lbw_chunker');
const { lbwRetrieve } = require('../utils/lbw_retriever');
const {
  lbwCreateFileWithChunks,
  lbwListFiles,
  lbwDeleteFile,
  lbwListAllChunks
} = require('../models/lbw_kbModel');

const LBW_UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const LBW_ALLOWED_EXT = ['txt', 'md', 'pdf', 'doc', 'docx', 'ppt', 'pptx'];

if (!fs.existsSync(LBW_UPLOAD_DIR)) {
  fs.mkdirSync(LBW_UPLOAD_DIR, { recursive: true });
}

const lbwStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, LBW_UPLOAD_DIR),
  filename: (req, file, cb) => {
    const lbwSafeName = Buffer.from(file.originalname, 'latin1').toString('utf8');
    cb(null, Date.now() + '_' + lbwSafeName.replace(/[\\/:*?"<>|]/g, '_'));
  }
});

const lbwUpload = multer({
  storage: lbwStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const lbwExt = path.extname(file.originalname || '').toLowerCase().replace('.', '');
    if (!LBW_ALLOWED_EXT.includes(lbwExt)) {
      cb(new Error('仅支持 txt / md / pdf / doc / docx / ppt / pptx 文件'));
      return;
    }
    cb(null, true);
  }
});

function lbwFixName(lbwName) {
  const lbwFixed = Buffer.from(lbwName, 'latin1').toString('utf8');
  return /[\u4e00-\u9fa5]/.test(lbwFixed) ? lbwFixed : lbwName;
}

async function lbwUploadHandler(req, res) {
  if (!req.file) {
    return res.status(400).json({ code: 400, msg: '请选择要上传的文件', data: {} });
  }

  const lbwOriginalName = lbwFixName(req.file.originalname);
  const lbwExt = path.extname(lbwOriginalName).toLowerCase().replace('.', '');

  try {
    const lbwBuffer = fs.readFileSync(req.file.path);
    const lbwText = await lbwParseFile(lbwBuffer, lbwOriginalName);
    const lbwChunks = lbwSplitText(lbwText);

    if (!lbwChunks.length) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ code: 400, msg: '未能从文件中解析出文本内容', data: {} });
    }

    const lbwSaved = await lbwCreateFileWithChunks({
      name: lbwOriginalName,
      type: lbwExt,
      size: req.file.size
    }, lbwChunks);

    console.log('[lbw] 知识库文件已入库：', lbwOriginalName, '切块数', lbwSaved.lbwChunkCount);

    res.json({
      code: 0,
      msg: '文件解析成功，已加入知识库',
      data: {
        id: lbwSaved.lbwFileId,
        file_name: lbwOriginalName,
        file_type: lbwExt,
        chunk_count: lbwSaved.lbwChunkCount
      }
    });
  } catch (lbwErr) {
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    console.error('[lbw] 知识库文件解析失败：', lbwErr.message);
    res.status(500).json({ code: 500, msg: '文件解析失败：' + lbwErr.message, data: {} });
  }
}

async function lbwGetFiles(req, res) {
  try {
    const lbwFiles = await lbwListFiles();
    const lbwTotalChunks = lbwFiles.reduce((lbwSum, lbwFile) => lbwSum + lbwFile.chunk_count, 0);
    res.json({
      code: 0,
      msg: '知识库文件获取成功',
      data: { total: lbwFiles.length, total_chunks: lbwTotalChunks, list: lbwFiles }
    });
  } catch (lbwErr) {
    console.error('[lbw] 知识库文件获取失败：', lbwErr.message);
    res.status(500).json({ code: 500, msg: '知识库文件获取失败：' + lbwErr.message, data: {} });
  }
}

async function lbwRemoveFile(req, res) {
  const lbwFileId = Number(req.params.id);
  if (!lbwFileId) {
    return res.status(400).json({ code: 400, msg: '文件 ID 不合法', data: {} });
  }

  try {
    const lbwAffected = await lbwDeleteFile(lbwFileId);
    if (!lbwAffected) {
      return res.status(404).json({ code: 404, msg: '文件不存在', data: {} });
    }
    res.json({ code: 0, msg: '文件已从知识库删除', data: { id: lbwFileId } });
  } catch (lbwErr) {
    console.error('[lbw] 知识库文件删除失败：', lbwErr.message);
    res.status(500).json({ code: 500, msg: '删除失败：' + lbwErr.message, data: {} });
  }
}

async function lbwAsk(req, res) {
  const lbwQuestion = req.body && typeof req.body.question === 'string' ? req.body.question.trim() : '';

  if (!lbwQuestion) {
    return res.status(400).json({ code: 400, msg: '问题不能为空', data: {} });
  }
  if (lbwQuestion.length > 500) {
    return res.status(400).json({ code: 400, msg: '问题不能超过 500 字', data: {} });
  }

  try {
    const lbwAllChunks = await lbwListAllChunks();
    if (!lbwAllChunks.length) {
      return res.json({
        code: 0,
        msg: '知识库为空，请先上传文件',
        data: { answer: '知识库中还没有文件，请先上传知识库文件后再提问。', sources: [] }
      });
    }

    const lbwHits = lbwRetrieve(lbwAllChunks, lbwQuestion, 4);
    if (!lbwHits.length) {
      return res.json({
        code: 0,
        msg: '未命中知识库内容',
        data: {
          answer: '抱歉，知识库中没有检索到与该问题相关的内容，建议换个说法或补充上传相关资料。',
          sources: []
        }
      });
    }

    const lbwContext = lbwHits.map((lbwHit, lbwIndex) => (
      '【资料' + (lbwIndex + 1) + '｜' + lbwHit.file_name + '】\n' + lbwHit.content
    )).join('\n\n');

    const lbwApiKey = process.env.SILICONFLOW_API_KEY;
    if (!lbwApiKey) {
      return res.status(500).json({ code: 500, msg: '未配置 SILICONFLOW_API_KEY', data: {} });
    }

    const lbwBaseUrl = process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1';
    const lbwModel = process.env.SILICONFLOW_MODEL || 'Qwen/Qwen2.5-7B-Instruct';

    const lbwPayload = {
      model: lbwModel,
      messages: [
        {
          role: 'system',
          content: '你是「星河书阁」图书馆的智能客服。请严格依据给出的知识库资料回答问题：' +
            '资料中有明确答案时直接回答并保持简洁；资料不足时如实说明未查到，不要编造。'
        },
        {
          role: 'user',
          content: '知识库资料：\n' + lbwContext + '\n\n用户问题：' + lbwQuestion
        }
      ],
      temperature: 0.3,
      max_tokens: 800
    };

    console.log('[lbw] 发送给大模型的数据：', JSON.stringify(lbwPayload, null, 2));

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
          msg: '知识库问答失败：' + lbwErrMsg,
          data: {}
        });
      }

      const lbwAnswer = lbwResult.choices && lbwResult.choices[0] &&
        lbwResult.choices[0].message && lbwResult.choices[0].message.content;

      res.json({
        code: 0,
        msg: '回答成功',
        data: {
          answer: lbwAnswer || '模型未返回有效内容',
          model: lbwResult.model || lbwModel,
          sources: lbwHits.map((lbwHit) => ({
            file_id: lbwHit.file_id,
            file_name: lbwHit.file_name,
            seq: lbwHit.seq,
            score: Number(lbwHit.lbwScore.toFixed(3)),
            snippet: lbwHit.content.slice(0, 80)
          }))
        }
      });
    } catch (lbwErr) {
      const lbwMsg = lbwErr.name === 'AbortError' ? '请求大模型超时' : lbwErr.message;
      console.error('[lbw] 知识库问答调用失败：', lbwMsg);
      res.status(502).json({ code: 502, msg: '知识库问答失败：' + lbwMsg, data: {} });
    } finally {
      clearTimeout(lbwTimer);
    }
  } catch (lbwErr) {
    console.error('[lbw] 知识库问答失败：', lbwErr.message);
    res.status(500).json({ code: 500, msg: '知识库问答失败：' + lbwErr.message, data: {} });
  }
}

module.exports = {
  lbwUpload,
  lbwUploadHandler,
  lbwGetFiles,
  lbwRemoveFile,
  lbwAsk
};
