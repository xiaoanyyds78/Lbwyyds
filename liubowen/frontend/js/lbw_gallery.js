/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：图文列表页逻辑，请求 /api/gallery 并渲染上图下文的图文卡片
 */
(function () {
  'use strict';

  var lbwListEl = document.getElementById('lbwGalleryList');
  var lbwTotalEl = document.getElementById('lbwGalleryTotal');

  if (!lbwListEl) {
    return;
  }

  // 图片加载失败时的占位色块（内联 SVG，不产生破图图标）
  var lbwPlaceholder = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480">' +
      '<defs><linearGradient id="lbwG" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#10243a"/><stop offset="1" stop-color="#1d3550"/>' +
      '</linearGradient></defs>' +
      '<rect width="640" height="480" fill="url(#lbwG)"/>' +
      '<text x="320" y="240" fill="#5eead4" font-size="24" font-family="sans-serif" ' +
        'text-anchor="middle" dominant-baseline="middle">图片加载失败</text>' +
    '</svg>'
  );

  function lbwShowState(lbwText, lbwIsError) {
    lbwListEl.innerHTML = '';
    var lbwP = document.createElement('p');
    lbwP.className = 'lbw-state' + (lbwIsError ? ' lbw-state--fail' : '');
    lbwP.textContent = lbwText;
    lbwListEl.appendChild(lbwP);
  }

  function lbwCreateCard(lbwItem, lbwOrder) {
    var lbwCard = document.createElement('article');
    lbwCard.className = 'lbw-gallery-card';
    lbwCard.style.animationDelay = (lbwOrder * 60) + 'ms';

    var lbwMedia = document.createElement('div');
    lbwMedia.className = 'lbw-gallery-media';

    var lbwImg = document.createElement('img');
    lbwImg.alt = lbwItem.title;
    lbwImg.loading = 'lazy';
    lbwImg.onerror = function () {
      this.onerror = null;
      this.src = lbwPlaceholder;
    };
    lbwImg.src = lbwItem.img_url || lbwPlaceholder;

    var lbwCat = document.createElement('span');
    lbwCat.className = 'lbw-gallery-cat';
    lbwCat.textContent = lbwItem.category;

    lbwMedia.appendChild(lbwImg);
    lbwMedia.appendChild(lbwCat);

    var lbwBody = document.createElement('div');
    lbwBody.className = 'lbw-gallery-body';

    var lbwTitle = document.createElement('h3');
    lbwTitle.className = 'lbw-gallery-title';
    lbwTitle.textContent = lbwItem.title;

    var lbwDesc = document.createElement('p');
    lbwDesc.className = 'lbw-gallery-desc';
    lbwDesc.textContent = lbwItem.description;

    var lbwTime = document.createElement('span');
    lbwTime.className = 'lbw-gallery-time';
    lbwTime.textContent = lbwItem.create_time;

    lbwBody.appendChild(lbwTitle);
    lbwBody.appendChild(lbwDesc);
    lbwBody.appendChild(lbwTime);

    lbwCard.appendChild(lbwMedia);
    lbwCard.appendChild(lbwBody);

    return lbwCard;
  }

  async function lbwLoadGallery() {
    try {
      var lbwResponse = await fetch('/api/gallery');
      var lbwRes = await lbwResponse.json();
      console.log('[lbw] /api/gallery 返回：', lbwRes);

      if (lbwRes.code !== 0) {
        throw new Error(lbwRes.msg);
      }

      var lbwList = lbwRes.data.list || [];
      if (lbwTotalEl) {
        lbwTotalEl.textContent = '共 ' + lbwRes.data.total + ' 条';
      }

      if (!lbwList.length) {
        lbwShowState('暂无图文数据', false);
        return;
      }

      lbwListEl.innerHTML = '';
      lbwList.forEach(function (lbwItem, lbwOrder) {
        lbwListEl.appendChild(lbwCreateCard(lbwItem, lbwOrder));
      });
    } catch (lbwErr) {
      console.error('[lbw] 图文列表加载失败：', lbwErr);
      if (lbwTotalEl) {
        lbwTotalEl.textContent = '加载失败';
      }
      lbwShowState('图文列表加载失败：' + lbwErr.message, true);
    }
  }

  lbwLoadGallery();
})();
