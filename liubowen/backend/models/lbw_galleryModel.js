/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图文列表数据访问层，对应数据表 lbw_gallery
 */
const lbwPool = require('../config/lbw_db');

async function lbwFindAllGallery() {
  const [lbwRows] = await lbwPool.query(
    'SELECT id, title, description, img_url, category, ' +
    "DATE_FORMAT(create_time, '%Y-%m-%d %H:%i') AS create_time " +
    'FROM lbw_gallery ORDER BY create_time DESC, id DESC'
  );
  return lbwRows;
}

module.exports = { lbwFindAllGallery };
