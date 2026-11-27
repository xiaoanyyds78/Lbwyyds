/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：文本切块工具，按长度切分并保留少量重叠，供知识库检索使用
 */
const LBW_CHUNK_SIZE = 400;
const LBW_CHUNK_OVERLAP = 60;

function lbwNormalizeText(lbwText) {
  return String(lbwText || '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t\u00a0]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function lbwSplitText(lbwText) {
  const lbwClean = lbwNormalizeText(lbwText);
  if (!lbwClean) {
    return [];
  }

  const lbwChunks = [];
  let lbwStart = 0;

  while (lbwStart < lbwClean.length) {
    let lbwEnd = Math.min(lbwStart + LBW_CHUNK_SIZE, lbwClean.length);

    // 尽量在句末或换行处断开
    if (lbwEnd < lbwClean.length) {
      const lbwWindow = lbwClean.slice(lbwEnd - 80, lbwEnd);
      const lbwBreak = Math.max(
        lbwWindow.lastIndexOf('。'),
        lbwWindow.lastIndexOf('！'),
        lbwWindow.lastIndexOf('？'),
        lbwWindow.lastIndexOf('\n')
      );
      if (lbwBreak > 0) {
        lbwEnd = lbwEnd - 80 + lbwBreak + 1;
      }
    }

    const lbwPiece = lbwClean.slice(lbwStart, lbwEnd).trim();
    if (lbwPiece) {
      lbwChunks.push(lbwPiece);
    }

    if (lbwEnd >= lbwClean.length) {
      break;
    }
    lbwStart = Math.max(lbwEnd - LBW_CHUNK_OVERLAP, lbwStart + 1);
  }

  return lbwChunks;
}

module.exports = { lbwSplitText, lbwNormalizeText };
