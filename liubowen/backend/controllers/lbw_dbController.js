/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试控制器，主机与库名从 .env 读取，账号密码由前端传入
 */
const mysql = require('mysql2/promise');

async function lbwTestConnection(req, res) {
  const lbwUsername = (req.body && req.body.username) || '';
  const lbwPassword = (req.body && req.body.password) || '';

  if (!lbwUsername) {
    res.json({ code: 400, msg: '用户名不能为空', data: {} });
    return;
  }

  let lbwConn = null;

  try {
    lbwConn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 3306,
      user: lbwUsername,
      password: lbwPassword,
      connectTimeout: 5000
    });

    const [lbwRows] = await lbwConn.query('SELECT VERSION() AS version');

    res.json({
      code: 0,
      msg: '数据库连接成功',
      data: { version: lbwRows[0].version }
    });
  } catch (lbwErr) {
    console.error('[lbw] 数据库连接失败：', lbwErr.message);
    res.json({
      code: 1,
      msg: '数据库连接失败：' + lbwErr.message,
      data: { errno: lbwErr.errno || null, errorCode: lbwErr.code || null }
    });
  } finally {
    if (lbwConn) {
      await lbwConn.end().catch(() => {});
    }
  }
}

module.exports = { lbwTestConnection };
