/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：健康检查控制器，用于确认后端服务已启动
 */
const lbwGetHealth = (req, res) => {
  const lbwData = {
    service: 'lbw-backend',
    port: Number(process.env.PORT) || 8602,
    time: new Date().toLocaleString('zh-CN', { hour12: false })
  };
  res.json({ code: 0, msg: '服务运行正常', data: lbwData });
};

module.exports = { lbwGetHealth };
