/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：知识库数据访问层，对应 lbw_kb_file（文件）与 lbw_kb_chunk（切块）
 */
const lbwPool = require('../config/lbw_db');

async function lbwCreateFileWithChunks(lbwFile, lbwChunks) {
  const lbwConn = await lbwPool.getConnection();
  try {
    await lbwConn.beginTransaction();

    const [lbwResult] = await lbwConn.query(
      'INSERT INTO lbw_kb_file (file_name, file_type, file_size, chunk_count) VALUES (?, ?, ?, ?)',
      [lbwFile.name, lbwFile.type, lbwFile.size, lbwChunks.length]
    );
    const lbwFileId = lbwResult.insertId;

    const lbwValues = lbwChunks.map((lbwContent, lbwIndex) => [lbwFileId, lbwIndex + 1, lbwContent]);
    if (lbwValues.length) {
      await lbwConn.query('INSERT INTO lbw_kb_chunk (file_id, seq, content) VALUES ?', [lbwValues]);
    }

    await lbwConn.commit();
    return { lbwFileId, lbwChunkCount: lbwChunks.length };
  } catch (lbwErr) {
    await lbwConn.rollback();
    throw lbwErr;
  } finally {
    lbwConn.release();
  }
}

async function lbwListFiles() {
  const [lbwRows] = await lbwPool.query(
    'SELECT id, file_name, file_type, file_size, chunk_count, ' +
    "DATE_FORMAT(create_time, '%Y-%m-%d %H:%i') AS create_time " +
    'FROM lbw_kb_file ORDER BY id DESC'
  );
  return lbwRows;
}

async function lbwDeleteFile(lbwFileId) {
  const [lbwResult] = await lbwPool.query('DELETE FROM lbw_kb_file WHERE id = ?', [lbwFileId]);
  return lbwResult.affectedRows;
}

async function lbwListAllChunks() {
  const [lbwRows] = await lbwPool.query(
    'SELECT c.id, c.file_id, c.seq, c.content, f.file_name ' +
    'FROM lbw_kb_chunk c JOIN lbw_kb_file f ON f.id = c.file_id ORDER BY c.file_id, c.seq'
  );
  return lbwRows;
}

module.exports = {
  lbwCreateFileWithChunks,
  lbwListFiles,
  lbwDeleteFile,
  lbwListAllChunks
};
