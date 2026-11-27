/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：Express 服务入口，托管 frontend 静态资源并提供 /api 接口
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const lbwRouter = require('./routes/lbw_index');

dotenv.config();

const lbwApp = express();
const lbwPort = Number(process.env.PORT) || 8602;

// 课程作业：开放全部跨域访问
lbwApp.use(cors());
lbwApp.use(express.json());
lbwApp.use(express.urlencoded({ extended: true }));

// 托管前端静态资源
lbwApp.use(express.static(path.join(__dirname, '..', 'frontend')));

// 所有接口统一以 /api 为前缀
lbwApp.use('/api', lbwRouter);

// 未匹配的接口返回统一 JSON
lbwApp.use('/api', (req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: {} });
});

// 全局错误处理
lbwApp.use((err, req, res, next) => {
  console.error('[lbw] 服务器错误：', err);
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: {} });
});

lbwApp.listen(lbwPort, () => {
  console.log(`[lbw] 服务已启动：http://localhost:${lbwPort}`);
});
