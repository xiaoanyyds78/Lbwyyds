/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：科技新闻数据访问层，对应数据表 lbw_news
 */
const lbwPool = require('../config/lbw_db');

async function lbwFindAllNews() {
  const [lbwRows] = await lbwPool.query(
    'SELECT lbw_id, lbw_title, lbw_summary, lbw_cover_img, lbw_source, lbw_author, lbw_category, ' +
    "DATE_FORMAT(lbw_publish_time, '%Y-%m-%d %H:%i') AS lbw_publish_time " +
    'FROM lbw_news ORDER BY lbw_publish_time DESC, lbw_id DESC'
  );
  return lbwRows;
}

module.exports = { lbwFindAllNews };
