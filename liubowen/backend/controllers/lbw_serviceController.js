/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：在线客服控制器，代理调用硅基流动 AI 接口，并注入客服人设
 */
const lbwAllowedRoles = ['user', 'assistant'];

const lbwSystemPrompt = [
  '你是「星河书阁」校园图书借阅平台的在线客服「小星」。',
  '平台面向在校师生，提供图书检索、借阅、归还、续借、预约、逾期处理等服务。',
  '回答要求：语气亲切、简洁专业，单次回答不超过 150 字；',
  '遇到订单、账号异常等无法自行处理的问题，引导用户联系图书馆服务台（电话 010-8602-2060，工作日 8:30-17:30）。',
  '不要编造平台不存在的功能，无法确认的信息请如实说明。'
].join('');

function lbwValidateMessages(lbwMessages) {
  if (!Array.isArray(lbwMessages) || !lbwMessages.length) {
    return '缺少对话内容 messages';
  }
  if (lbwMessages.length > 20) {
    return '单次对话最多 20 条消息';
  }
  for (const lbwItem of lbwMessages) {
    if (!lbwItem || !lbwAllowedRoles.includes(lbwItem.role)) {
      return '消息角色只能是 user / assistant';
    }
    if (typeof lbwItem.content !== 'string' || !lbwItem.content.trim()) {
      return '消息内容不能为空';
    }
    if (lbwItem.content.length > 2000) {
      return '单条消息不能超过 2000 字';
    }
  }
  return '';
}

async function lbwServiceChat(req, res) {
  const lbwMessages = req.body && req.body.messages;
  const lbwInvalidMsg = lbwValidateMessages(lbwMessages);

  if (lbwInvalidMsg) {
    return res.status(400).json({ code: 400, msg: lbwInvalidMsg, data: {} });
  }

  const lbwApiKey = process.env.SILICONFLOW_API_KEY;
  if (!lbwApiKey) {
    return res.status(500).json({ code: 500, msg: '未配置 SILICONFLOW_API_KEY', data: {} });
  }

  const lbwBaseUrl = process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1';
  const lbwModel = process.env.SILICONFLOW_MODEL || 'Qwen/Qwen2.5-7B-Instruct';

  const lbwController = new AbortController();
  const lbwTimer = setTimeout(() => lbwController.abort(), 60000);

  try {
    const lbwResponse = await fetch(lbwBaseUrl + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + lbwApiKey
      },
      body: JSON.stringify({
        model: lbwModel,
        messages: [
          { role: 'system', content: lbwSystemPrompt },
          ...lbwMessages.map((lbwItem) => ({
            role: lbwItem.role,
            content: lbwItem.content.trim()
          }))
        ],
        temperature: 0.6,
        max_tokens: 800
      }),
      signal: lbwController.signal
    });

    const lbwResult = await lbwResponse.json();

    if (!lbwResponse.ok) {
      const lbwErrMsg = (lbwResult && (lbwResult.message || lbwResult.error && lbwResult.error.message)) ||
        ('HTTP ' + lbwResponse.status);
      console.error('[lbw] 硅基流动接口返回错误：', lbwErrMsg);
      return res.status(lbwResponse.status).json({
        code: lbwResponse.status,
        msg: '客服服务调用失败：' + lbwErrMsg,
        data: {}
      });
    }

    const lbwReply = lbwResult.choices && lbwResult.choices[0] &&
      lbwResult.choices[0].message && lbwResult.choices[0].message.content;

    if (!lbwReply) {
      return res.status(502).json({ code: 502, msg: '客服未返回有效内容', data: {} });
    }

    res.json({
      code: 0,
      msg: '回复成功',
      data: {
        reply: lbwReply,
        model: lbwResult.model || lbwModel,
        usage: lbwResult.usage || {}
      }
    });
  } catch (lbwErr) {
    const lbwMsg = lbwErr.name === 'AbortError' ? '请求客服服务超时' : lbwErr.message;
    console.error('[lbw] 在线客服调用失败：', lbwMsg);
    res.status(502).json({ code: 502, msg: '客服服务调用失败：' + lbwMsg, data: {} });
  } finally {
    clearTimeout(lbwTimer);
  }
}

module.exports = { lbwServiceChat };
