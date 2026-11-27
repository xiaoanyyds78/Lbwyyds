/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：中华美食街在线客服控制器，代理调用硅基流动接口并限定回答范围
 */
const lbwAllowedRoles = ['system', 'user', 'assistant'];

// 客服人设与可回答范围，由服务端注入，前端无法覆盖
const LBW_SYSTEM_PROMPT = [
  '你是「中华美食街」的在线客服「小味」，只回答以下三类问题：营业时间、招牌菜、配送范围。',
  '参考信息：',
  '1. 营业时间：每天 10:00-22:00，21:30 停止接单，节假日照常营业。',
  '2. 招牌菜：重庆麻辣香锅、兰州牛肉面、广式烧腊双拼、西安肉夹馍、成都酸辣粉、长沙臭豆腐、上海生煎、武汉热干面。',
  '3. 配送范围：门店周边 3 公里以内，满 20 元起送，配送费 3 元，预计 30 分钟送达；超出 3 公里暂不配送。',
  '回答规则：',
  '- 问题属于以上三类时，依据参考信息简洁回答，不要编造价格、优惠活动或其他承诺。',
  '- 严禁回答：菜品价格、优惠券、团购、口味推荐、地址电话、加盟招聘、营养成分等一切超出三类范围的内容。',
  '- 其他任何问题（价格、优惠、其他餐厅、写代码、闲聊等），先礼貌说明你只能回答营业时间、招牌菜和配送范围，',
  '  再用这句话引导留言：「您可以在留言区留下联系方式和具体问题，工作人员会尽快与您联系。」',
  '  不要提供问题本身的答案或建议，不要推荐其他平台。',
  '- 示例：用户问「酸辣粉多少钱？」时，只回答：「抱歉，价格问题我这边无法解答，只能回答营业时间、招牌菜和配送范围哦。您可以在留言区留下联系方式和具体问题，工作人员会尽快与您联系。」',
  '- 语气友善口语化，每次回复不超过 100 字。'
].join('\n');


function lbwValidateMessages(lbwMessages) {
  if (!Array.isArray(lbwMessages) || !lbwMessages.length) {
    return '缺少对话内容 messages';
  }
  if (lbwMessages.length > 20) {
    return '单次对话最多 20 条消息';
  }
  for (const lbwItem of lbwMessages) {
    if (!lbwItem || !lbwAllowedRoles.includes(lbwItem.role)) {
      return '消息角色只能是 system / user / assistant';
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

async function lbwChat(req, res) {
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

  // 丢弃前端传入的 system 消息，统一使用服务端客服人设
  const lbwChatMessages = [
    { role: 'system', content: LBW_SYSTEM_PROMPT },
    ...lbwMessages
      .filter((lbwItem) => lbwItem.role !== 'system')
      .map((lbwItem) => ({ role: lbwItem.role, content: lbwItem.content.trim() }))
  ];

  try {
    const lbwResponse = await fetch(lbwBaseUrl + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + lbwApiKey
      },
      body: JSON.stringify({
        model: lbwModel,
        messages: lbwChatMessages,
        temperature: 0.2,
        max_tokens: 512
      }),
      signal: lbwController.signal
    });

    const lbwResult = await lbwResponse.json();
    console.log('[lbw] 客服问答返回：', JSON.stringify(lbwResult).slice(0, 500));

    if (!lbwResponse.ok) {
      const lbwErrMsg = (lbwResult && lbwResult.message) || ('HTTP ' + lbwResponse.status);
      console.error('[lbw] 硅基流动接口返回错误：', lbwErrMsg);
      return res.status(lbwResponse.status).json({
        code: lbwResponse.status,
        msg: 'AI 服务调用失败：' + lbwErrMsg,
        data: {}
      });
    }

    const lbwReply = lbwResult.choices && lbwResult.choices[0] &&
      lbwResult.choices[0].message && lbwResult.choices[0].message.content;

    if (!lbwReply) {
      return res.status(502).json({ code: 502, msg: 'AI 未返回有效内容', data: {} });
    }

    res.json({
      code: 0,
      msg: '回复成功',
      data: {
        reply: lbwReply,
        model: lbwResult.model,
        usage: lbwResult.usage || {}
      }
    });
  } catch (lbwErr) {
    const lbwMsg = lbwErr.name === 'AbortError' ? '请求 AI 服务超时' : lbwErr.message;
    console.error('[lbw] AI 聊天失败：', lbwMsg);
    res.status(502).json({ code: 502, msg: 'AI 服务调用失败：' + lbwMsg, data: {} });
  } finally {
    clearTimeout(lbwTimer);
  }
}

module.exports = { lbwChat };
