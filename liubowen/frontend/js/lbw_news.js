/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：科技新闻列表页逻辑，请求 /api/news 并渲染新闻卡片
 */
(function () {
  'use strict';

  var lbwListEl = document.getElementById('lbwNewsList');
  var lbwTotalEl = document.getElementById('lbwNewsTotal');

  if (!lbwListEl) {
    return;
  }

  function lbwShowState(lbwText, lbwIsError) {
    lbwListEl.innerHTML = '';
    var lbwP = document.createElement('p');
    lbwP.className = 'lbw-state' + (lbwIsError ? ' lbw-state--fail' : '');
    lbwP.textContent = lbwText;
    lbwListEl.appendChild(lbwP);
  }

  function lbwCreateCard(lbwItem, lbwOrder) {
    var lbwCard = document.createElement('article');
    lbwCard.className = 'lbw-news-card';
    lbwCard.style.animationDelay = (lbwOrder * 50) + 'ms';

    var lbwMeta = document.createElement('div');
    lbwMeta.className = 'lbw-news-meta';

    var lbwCat = document.createElement('span');
    lbwCat.className = 'lbw-news-cat';
    lbwCat.textContent = lbwItem.lbw_category;

    var lbwTime = document.createElement('span');
    lbwTime.className = 'lbw-news-time';
    lbwTime.textContent = lbwItem.lbw_publish_time;

    lbwMeta.appendChild(lbwCat);
    lbwMeta.appendChild(lbwTime);

    var lbwTitle = document.createElement('h3');
    lbwTitle.className = 'lbw-news-title';
    lbwTitle.textContent = lbwItem.lbw_title;

    var lbwSummary = document.createElement('p');
    lbwSummary.className = 'lbw-news-summary';
    lbwSummary.textContent = lbwItem.lbw_summary;

    var lbwFoot = document.createElement('div');
    lbwFoot.className = 'lbw-news-foot';
    lbwFoot.textContent = '来源：' + lbwItem.lbw_source + '　作者：' + lbwItem.lbw_author;

    var lbwId = document.createElement('span');
    lbwId.className = 'lbw-news-id';
    lbwId.textContent = '#' + lbwItem.lbw_id;
    lbwFoot.appendChild(lbwId);

    lbwCard.appendChild(lbwMeta);
    lbwCard.appendChild(lbwTitle);
    lbwCard.appendChild(lbwSummary);
    lbwCard.appendChild(lbwFoot);

    return lbwCard;
  }

  async function lbwLoadNews() {
    try {
      var lbwResponse = await fetch('/api/news');
      var lbwRes = await lbwResponse.json();
      console.log('[lbw] /api/news 返回：', lbwRes);

      if (lbwRes.code !== 0) {
        throw new Error(lbwRes.msg);
      }

      var lbwList = lbwRes.data.list || [];
      if (lbwTotalEl) {
        lbwTotalEl.textContent = '共 ' + lbwRes.data.total + ' 条';
      }

      if (!lbwList.length) {
        lbwShowState('暂无新闻数据', false);
        return;
      }

      lbwListEl.innerHTML = '';
      lbwList.forEach(function (lbwItem, lbwOrder) {
        lbwListEl.appendChild(lbwCreateCard(lbwItem, lbwOrder));
      });
    } catch (lbwErr) {
      console.error('[lbw] 新闻列表加载失败：', lbwErr);
      if (lbwTotalEl) {
        lbwTotalEl.textContent = '加载失败';
      }
      lbwShowState('新闻列表加载失败：' + lbwErr.message, true);
    }
  }

  lbwLoadNews();
})();
