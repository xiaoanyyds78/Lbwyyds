/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图文列表控制器，返回统一 JSON 结构
 */
const { lbwFindAllGallery } = require('../models/lbw_galleryModel');

async function lbwGetGalleryList(req, res) {
  try {
    const lbwList = await lbwFindAllGallery();
    res.json({
      code: 0,
      msg: '图文列表获取成功',
      data: { total: lbwList.length, list: lbwList }
    });
  } catch (lbwErr) {
    console.error('[lbw] 图文列表获取失败：', lbwErr.message);
    res.status(500).json({
      code: 500,
      msg: '图文列表获取失败：' + lbwErr.message,
      data: {}
    });
  }
}

module.exports = { lbwGetGalleryList };
