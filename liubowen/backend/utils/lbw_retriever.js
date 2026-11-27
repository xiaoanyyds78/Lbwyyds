/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：知识库检索工具，基于中文二元词与英文单词的重合度打分（轻量 RAG 召回）
 */
function lbwTokenize(lbwText) {
  const lbwClean = String(lbwText || '')
    .toLowerCase()
    .replace(/[^\u4e00-\u9fa5a-z0-9]+/g, ' ');

  const lbwTokens = new Set();

  // 中文按二元词切分
  const lbwCjkRuns = lbwClean.match(/[\u4e00-\u9fa5]+/g) || [];
  lbwCjkRuns.forEach((lbwRun) => {
    if (lbwRun.length === 1) {
      lbwTokens.add(lbwRun);
      return;
    }
    for (let lbwI = 0; lbwI + 1 < lbwRun.length; lbwI += 1) {
      lbwTokens.add(lbwRun.slice(lbwI, lbwI + 2));
    }
  });

  // 英文与数字按单词切分
  const lbwWords = lbwClean.match(/[a-z0-9]{2,}/g) || [];
  lbwWords.forEach((lbwWord) => lbwTokens.add(lbwWord));

  return lbwTokens;
}

function lbwRetrieve(lbwChunks, lbwQuestion, lbwTopN) {
  const lbwTop = lbwTopN || 4;
  const lbwQuestionTokens = lbwTokenize(lbwQuestion);
  if (!lbwQuestionTokens.size) {
    return [];
  }

  const lbwScored = lbwChunks.map((lbwChunk) => {
    const lbwChunkTokens = lbwTokenize(lbwChunk.content);
    let lbwHits = 0;
    lbwQuestionTokens.forEach((lbwToken) => {
      if (lbwChunkTokens.has(lbwToken)) {
        lbwHits += 1;
      }
    });
    const lbwCoverage = lbwHits / lbwQuestionTokens.size;
    const lbwLengthPenalty = 1 + lbwChunk.content.length / 800;
    return Object.assign({}, lbwChunk, {
      lbwScore: lbwCoverage / lbwLengthPenalty
    });
  });

  return lbwScored
    .filter((lbwItem) => lbwItem.lbwScore > 0)
    .sort((lbwA, lbwB) => lbwB.lbwScore - lbwA.lbwScore)
    .slice(0, lbwTop);
}

module.exports = { lbwRetrieve, lbwTokenize };
