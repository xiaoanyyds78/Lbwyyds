/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页页面导航渲染，按“数据库应用 / AI 应用”分组，新增页面时在 lbwPages 中追加一项即可
 */
(function () {
  'use strict';

  // 已完成页面的统一登记表（index.html 由 AGENTS.md 约定不重复登记）
  // lbw_group：db = 数据库应用，ai = AI 应用
  var lbwPages = [
    {
      group: 'db',
      title: '数据库连接测试',
      desc: '输入 MySQL 账号密码，由后端验证连接并返回数据库版本。',
      href: 'database.html'
    },
    {
      group: 'db',
      title: '科技新闻',
      desc: '读取数据库表 lbw_news 的新闻数据，通过 /api/news 接口渲染列表。',
      href: 'news.html'
    },
    {
      group: 'db',
      title: '科技图文',
      desc: '以图文卡片展示科技资讯，图片与文字来自 lbw_gallery 表。',
      href: 'gallery.html'
    },
    {
      group: 'ai',
      title: '美食街客服',
      desc: '中华美食街在线客服「小味」，只答营业时间、招牌菜与配送范围，其余问题引导留言。',
      href: 'chat.html'
    },
    {
      group: 'ai',
      title: '在线客服',
      desc: '接入大模型的客服「小星」，解答借阅、续借、逾期等常见问题。',
      href: 'service.html'
    },
    {
      group: 'ai',
      title: '知识库问答',
      desc: '上传 PDF / Word / PPT / TXT 资料构建知识库，检索后由大模型作答。',
      href: 'kb.html'
    },
    {
      group: 'ai',
      title: '图像识别',
      desc: '上传图片，由硅基流动视觉模型识别并生成中文描述。',
      href: 'vision.html'
    },
    {
      group: 'ai',
      title: '语音识别',
      desc: '麦克风录音或上传音频，由七牛 Qwen-Audio 模型转写为文字。',
      href: 'asr.html'
    },
    {
      group: 'ai',
      title: 'AI 功能说明',
      desc: '汇总全部 AI 应用的功能说明、接口、模型与实际运行截图。',
      href: 'ai.html'
    }
  ];

  // 两组导航容器与计数文案的对应关系
  var lbwGroups = {
    db: { grid: document.getElementById('lbwDbGrid'), counter: document.getElementById('lbwDbCount') },
    ai: { grid: document.getElementById('lbwApiGrid'), counter: document.getElementById('lbwApiCount') }
  };

  /**
   * 创建一张导航卡片：序号、标题、简介与“进入页面”箭头
   * @param {Object} lbwPage 页面配置
   * @param {number} lbwOrder 组内序号，从 0 开始
   * @returns {HTMLElement} 卡片节点
   */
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

  /**
   * 渲染单个分组：按组内顺序输出卡片并更新“共 N 个页面”
   * @param {string} lbwKey 分组标识，db 或 ai
   * @param {boolean} lbwWithGhost 是否追加“更多页面持续开发中”占位卡
   */
  function lbwRenderGroup(lbwKey, lbwWithGhost) {
    var lbwTarget = lbwGroups[lbwKey];
    if (!lbwTarget || !lbwTarget.grid) {
      return;
    }
    var lbwGroupPages = lbwPages.filter(function (lbwPage) {
      return lbwPage.group === lbwKey;
    });

    lbwGroupPages.forEach(function (lbwPage, lbwOrder) {
      lbwTarget.grid.appendChild(lbwCreateCard(lbwPage, lbwOrder));
    });

    if (lbwWithGhost) {
      var lbwGhost = document.createElement('div');
      lbwGhost.className = 'lbw-nav-card lbw-nav-card--ghost';
      lbwGhost.innerHTML = '<h3 class="lbw-nav-title">更多页面持续开发中</h3>' +
        '<p class="lbw-nav-desc">新的 HTML 页面完成后，会在此处追加导航入口。</p>';
      lbwTarget.grid.appendChild(lbwGhost);
    }

    if (lbwTarget.counter) {
      lbwTarget.counter.textContent = '共 ' + lbwGroupPages.length + ' 个页面';
    }
  }

  if (!lbwGroups.db.grid && !lbwGroups.ai.grid) {
    return;
  }

  lbwRenderGroup('db', false);
  lbwRenderGroup('ai', true);

  console.log('[lbw] 页面导航已加载：', lbwPages);
})();
