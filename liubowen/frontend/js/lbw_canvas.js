/**
 * 姓名：柳博文 | 学号：24002120602 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页 Canvas 背景动画，绘制可交互的星点与连线
 */
(function () {
  'use strict';

  var lbwCanvas = document.getElementById('lbwBgCanvas');
  if (!lbwCanvas) {
    return;
  }

  var lbwCtx = lbwCanvas.getContext('2d');
  var lbwParticles = [];
  var lbwRatio = Math.min(window.devicePixelRatio || 1, 2);
  var lbwPointer = { x: -9999, y: -9999 };
  var lbwReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function lbwResize() {
    var lbwWidth = window.innerWidth;
    var lbwHeight = window.innerHeight;

    lbwCanvas.width = lbwWidth * lbwRatio;
    lbwCanvas.height = lbwHeight * lbwRatio;
    lbwCanvas.style.width = lbwWidth + 'px';
    lbwCanvas.style.height = lbwHeight + 'px';
    lbwCtx.setTransform(lbwRatio, 0, 0, lbwRatio, 0, 0);

    lbwBuildParticles(lbwWidth, lbwHeight);
  }

  function lbwBuildParticles(lbwWidth, lbwHeight) {
    var lbwCount = Math.min(110, Math.floor((lbwWidth * lbwHeight) / 16000));
    lbwParticles = [];

    for (var lbwI = 0; lbwI < lbwCount; lbwI++) {
      lbwParticles.push({
        x: Math.random() * lbwWidth,
        y: Math.random() * lbwHeight,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.32,
        r: Math.random() * 1.6 + 0.6
      });
    }
  }

  function lbwDraw() {
    var lbwWidth = window.innerWidth;
    var lbwHeight = window.innerHeight;

    lbwCtx.clearRect(0, 0, lbwWidth, lbwHeight);

    for (var lbwI = 0; lbwI < lbwParticles.length; lbwI++) {
      var lbwP = lbwParticles[lbwI];

      if (!lbwReduceMotion) {
        lbwP.x += lbwP.vx;
        lbwP.y += lbwP.vy;

        // 边界回弹
        if (lbwP.x < 0 || lbwP.x > lbwWidth) {
          lbwP.vx *= -1;
        }
        if (lbwP.y < 0 || lbwP.y > lbwHeight) {
          lbwP.vy *= -1;
        }

        // 鼠标附近轻微排斥
        var lbwDx = lbwP.x - lbwPointer.x;
        var lbwDy = lbwP.y - lbwPointer.y;
        var lbwDist = Math.hypot(lbwDx, lbwDy);
        if (lbwDist < 110 && lbwDist > 0.1) {
          lbwP.x += (lbwDx / lbwDist) * 0.9;
          lbwP.y += (lbwDy / lbwDist) * 0.9;
        }
      }

      lbwCtx.beginPath();
      lbwCtx.arc(lbwP.x, lbwP.y, lbwP.r, 0, Math.PI * 2);
      lbwCtx.fillStyle = 'rgba(158, 205, 255, 0.55)';
      lbwCtx.fill();
    }

    // 星点连线
    for (var lbwJ = 0; lbwJ < lbwParticles.length; lbwJ++) {
      for (var lbwK = lbwJ + 1; lbwK < lbwParticles.length; lbwK++) {
        var lbwA = lbwParticles[lbwJ];
        var lbwB = lbwParticles[lbwK];
        var lbwGap = Math.hypot(lbwA.x - lbwB.x, lbwA.y - lbwB.y);

        if (lbwGap < 130) {
          lbwCtx.beginPath();
          lbwCtx.moveTo(lbwA.x, lbwA.y);
          lbwCtx.lineTo(lbwB.x, lbwB.y);
          lbwCtx.strokeStyle = 'rgba(94, 234, 212, ' + (0.16 * (1 - lbwGap / 130)).toFixed(3) + ')';
          lbwCtx.lineWidth = 0.7;
          lbwCtx.stroke();
        }
      }
    }

    if (!lbwReduceMotion) {
      window.requestAnimationFrame(lbwDraw);
    }
  }

  window.addEventListener('resize', lbwResize);
  window.addEventListener('mousemove', function (lbwEvent) {
    lbwPointer.x = lbwEvent.clientX;
    lbwPointer.y = lbwEvent.clientY;
  });
  window.addEventListener('mouseout', function () {
    lbwPointer.x = -9999;
    lbwPointer.y = -9999;
  });

  lbwResize();
  lbwDraw();
})();
