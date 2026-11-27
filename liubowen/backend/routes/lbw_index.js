/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：/api 路由入口，后续业务路由在此挂载
 */
const express = require('express');
const { lbwGetHealth } = require('../controllers/lbw_healthController');
const { lbwTestConnection } = require('../controllers/lbw_dbController');
const { lbwGetNewsList } = require('../controllers/lbw_newsController');
const { lbwGetGalleryList } = require('../controllers/lbw_galleryController');
const { lbwChat } = require('../controllers/lbw_chatController');
const { lbwServiceChat } = require('../controllers/lbw_serviceController');
const {
  lbwUpload,
  lbwUploadHandler,
  lbwGetFiles,
  lbwRemoveFile,
  lbwAsk
} = require('../controllers/lbw_kbController');
const { lbwUploadImage, lbwRecognizeImage } = require('../controllers/lbw_visionController');
const { lbwUploadAudio, lbwTranscribe } = require('../controllers/lbw_asrController');

const lbwRouter = express.Router();

lbwRouter.get('/health', lbwGetHealth);
lbwRouter.post('/db-test', lbwTestConnection);
lbwRouter.get('/news', lbwGetNewsList);
lbwRouter.get('/gallery', lbwGetGalleryList);
lbwRouter.post('/chat', lbwChat);
lbwRouter.post('/service', lbwServiceChat);
lbwRouter.post('/kb/upload', lbwUpload.single('file'), lbwUploadHandler);
lbwRouter.get('/kb/files', lbwGetFiles);
lbwRouter.delete('/kb/files/:id', lbwRemoveFile);
lbwRouter.post('/kb/ask', lbwAsk);
lbwRouter.post('/vision', lbwUploadImage.single('image'), lbwRecognizeImage);
lbwRouter.post('/asr', lbwUploadAudio.single('audio'), lbwTranscribe);

module.exports = lbwRouter;
