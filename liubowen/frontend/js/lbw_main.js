/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页页面导航渲染，新增页面时在 lbwPages 中追加一项即可
 */
(function () {
  'use strict';

  // 已完成页面的统一登记表（index.html 由 AGENTS.md 约定不重复登记）
  var lbwPages = [
    {
      title: '首页导航',
      desc: '项目入口，展示个人信息、项目信息与全部页面索引。',
      href: 'index.html'
    },
    {
      title: '数据库连接测试',
      desc: '输入 MySQL 账号密码，由后端验证连接并返回数据库版本。',
      href: 'database.html'
    },
    {
      title: '科技新闻',
      desc: '读取数据库表 lbw_news 的新闻数据，通过 /api/news 接口渲染列表。',
      href: 'news.html'
    },
    {
      title: '科技图文',
      desc: '以图文卡片展示科技资讯，图片与文字来自 lbw_gallery 表。',
      href: 'gallery.html'
    },
    {
      title: '美食街客服',
      desc: '中华美食街在线客服「小味」，只答营业时间、招牌菜与配送范围，其余问题引导留言。',
      href: 'chat.html'
    },
    {
      title: '在线客服',
      desc: '接入大模型的客服「小星」，解答借阅、续借、逾期等常见问题。',
      href: 'service.html'
    },
    {
      title: '知识库问答',
      desc: '上传 PDF / Word / PPT / TXT 资料构建知识库，检索后由大模型作答。',
      href: 'kb.html'
    },
    {
      title: '图像识别',
      desc: '上传图片，由硅基流动视觉模型识别并生成中文描述。',
      href: 'vision.html'
    },
    {
      title: '语音识别',
      desc: '麦克风录音或上传音频，由七牛 Qwen-Audio 模型转写为文字。',
      href: 'asr.html'
    },
    {
      title: 'AI 功能说明',
      desc: '汇总全部 AI 应用的功能说明、接口、模型与实际运行截图。',
      href: 'ai.html'
    }
  ];

  var lbwGrid = document.getElementById('lbwNavGrid');
  var lbwCounter = document.getElementById('lbwPageCount');

  if (!lbwGrid) {
    return;
  }

  function lbwCreateCard(lbwPage, lbwOrder) {
    var lbwLink = document.createElement('a');
    lbwLink.className = 'lbw-nav-card';
    lbwLink.href = lbwPage.href;
    lbwLink.style.animationDelay = (lbwOrder * 70) + 'ms';

    var lbwIndex = document.createElement('span');
    lbwIndex.className = 'lbw-nav-index';
    lbwIndex.textContent = String(lbwOrder + 1).padStart(2, '0');

    var lbwTitle = document.createElement('h3');
    lbwTitle.className = 'lbw-nav-title';
    lbwTitle.textContent = lbwPage.title;

    var lbwDesc = document.createElement('p');
    lbwDesc.className = 'lbw-nav-desc';
    lbwDesc.textContent = lbwPage.desc;

    var lbwArrow = document.createElement('span');
    lbwArrow.className = 'lbw-nav-arrow';
    lbwArrow.textContent = '进入页面 →';

    lbwLink.appendChild(lbwIndex);
    lbwLink.appendChild(lbwTitle);
    lbwLink.appendChild(lbwDesc);
    lbwLink.appendChild(lbwArrow);

    return lbwLink;
  }

  lbwPages.forEach(function (lbwPage, lbwOrder) {
    lbwGrid.appendChild(lbwCreateCard(lbwPage, lbwOrder));
  });

  // 后续页面占位提示
  var lbwGhost = document.createElement('div');
  lbwGhost.className = 'lbw-nav-card lbw-nav-card--ghost';
  lbwGhost.innerHTML = '<h3 class="lbw-nav-title">更多页面持续开发中</h3>' +
    '<p class="lbw-nav-desc">新的 HTML 页面完成后，会在此处追加导航入口。</p>';
  lbwGrid.appendChild(lbwGhost);

  if (lbwCounter) {
    lbwCounter.textContent = '共 ' + lbwPages.length + ' 个页面';
  }

  console.log('[lbw] 页面导航已加载：', lbwPages);
})();
