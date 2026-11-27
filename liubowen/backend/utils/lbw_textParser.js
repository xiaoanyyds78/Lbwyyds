/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：知识库文件解析工具，支持 txt / md / pdf / doc / docx / ppt / pptx
 */
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const JSZip = require('jszip');
const WordExtractor = require('word-extractor');

// pptx 中的段落文本节点
function lbwPickPptText(lbwXml) {
  const lbwMatches = lbwXml.match(/<a:t>[\s\S]*?<\/a:t>/g) || [];
  return lbwMatches
    .map((lbwItem) => lbwItem.replace(/<[^>]+>/g, ''))
    .map((lbwItem) => lbwItem
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&apos;/g, "'"))
    .filter(Boolean)
    .join('\n');
}

async function lbwParsePptx(lbwBuffer) {
  const lbwZip = await JSZip.loadAsync(lbwBuffer);
  const lbwNames = Object.keys(lbwZip.files)
    .filter((lbwName) => /^ppt\/slides\/slide\d+\.xml$/.test(lbwName))
    .sort((lbwA, lbwB) => {
      const lbwNa = Number(lbwA.match(/(\d+)/)[1]);
      const lbwNb = Number(lbwB.match(/(\d+)/)[1]);
      return lbwNa - lbwNb;
    });

  const lbwParts = [];
  for (let lbwI = 0; lbwI < lbwNames.length; lbwI += 1) {
    const lbwXml = await lbwZip.file(lbwNames[lbwI]).async('string');
    const lbwText = lbwPickPptText(lbwXml);
    if (lbwText) {
      lbwParts.push('第 ' + (lbwI + 1) + ' 页\n' + lbwText);
    }
  }
  return lbwParts.join('\n\n');
}

// 旧版 .ppt 为二进制复合文档，尽力提取其中的 UTF-16LE 文本片段
function lbwParsePpt(lbwBuffer) {
  const lbwParts = [];
  let lbwCurrent = '';
  for (let lbwI = 0; lbwI + 1 < lbwBuffer.length; lbwI += 2) {
    const lbwCode = lbwBuffer.readUInt16LE(lbwI);
    const lbwIsReadable = (lbwCode >= 0x4e00 && lbwCode <= 0x9fa5) ||
      (lbwCode >= 0x20 && lbwCode <= 0x7e) ||
      lbwCode === 0x3001 || lbwCode === 0x3002 || lbwCode === 0xff0c ||
      lbwCode === 0xff1a || lbwCode === 0xff1f || lbwCode === 0xff01;
    if (lbwIsReadable) {
      lbwCurrent += String.fromCharCode(lbwCode);
    } else {
      if (lbwCurrent.length >= 4) {
        lbwParts.push(lbwCurrent);
      }
      lbwCurrent = '';
    }
  }
  if (lbwCurrent.length >= 4) {
    lbwParts.push(lbwCurrent);
  }
  return lbwParts.join('\n');
}

async function lbwParseFile(lbwBuffer, lbwOriginalName) {
  const lbwExt = path.extname(lbwOriginalName || '').toLowerCase().replace('.', '');

  if (['txt', 'md', 'csv'].includes(lbwExt)) {
    return lbwBuffer.toString('utf8').replace(/^\uFEFF/, '');
  }
  if (lbwExt === 'pdf') {
    const lbwData = await pdfParse(lbwBuffer);
    return lbwData.text || '';
  }
  if (lbwExt === 'docx') {
    const lbwResult = await mammoth.extractRawText({ buffer: lbwBuffer });
    return lbwResult.value || '';
  }
  if (lbwExt === 'doc') {
    const lbwExtractor = new WordExtractor();
    const lbwDoc = await lbwExtractor.extract(lbwBuffer);
    return lbwDoc.getBody() || '';
  }
  if (lbwExt === 'pptx') {
    return lbwParsePptx(lbwBuffer);
  }
  if (lbwExt === 'ppt') {
    return lbwParsePpt(lbwBuffer);
  }
  throw new Error('暂不支持的文件类型：.' + (lbwExt || '未知'));
}

module.exports = { lbwParseFile };
