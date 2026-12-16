/**
 * 抓小球小游戏 · 逻辑（作者：柳博文）
 * 规则：单局 120 秒，点中小球 +2 分，点空白 -1 分，球数每 30 秒加 1（最多 3 个）。
 */

// 单局总时长（毫秒）
const lbw_TOTAL_MS = 120000;
// 增加一个球的间隔（毫秒）
const lbw_STEP_MS = 30000;
// 场上最多同时存在的球数
const lbw_MAX_BALLS = 3;
// 最高分在 localStorage 中的键名
const lbw_BEST_KEY = 'lbw_ball_best';

// 页面元素引用
const lbw_el = {
    playfield: document.getElementById('lbw_playfield'),
    score: document.getElementById('lbw_score'),
    hits: document.getElementById('lbw_hits'),
    clock: document.getElementById('lbw_clock'),
    startLayer: document.getElementById('lbw_startLayer'),
    endLayer: document.getElementById('lbw_endLayer'),
    startBtn: document.getElementById('lbw_startBtn'),
    restartBtn: document.getElementById('lbw_restartBtn'),
    endScore: document.getElementById('lbw_endScore'),
    endHits: document.getElementById('lbw_endHits'),
    endMisses: document.getElementById('lbw_endMisses'),
    endRate: document.getElementById('lbw_endRate'),
    endBest: document.getElementById('lbw_endBest'),
    newRecord: document.getElementById('lbw_newRecord')
};

// 本局状态
const lbw_state = {
    status: 'idle',
    score: 0,
    hits: 0,
    misses: 0,
    startAt: 0,
    remainMs: lbw_TOTAL_MS,
    targetCount: 1,
    best: 0,
    timerId: null,
    resizeId: null,
    balls: []
};

// 读取本机历史最高分，读取失败（隐私模式等）按 0 处理
function lbw_readBest() {
    try {
        const lbw_raw = localStorage.getItem(lbw_BEST_KEY);
        const lbw_num = Number(lbw_raw);
        return Number.isFinite(lbw_num) && lbw_num > 0 ? lbw_num : 0;
    } catch (lbw_err) {
        return 0;
    }
}

// 按视口宽度返回小球直径：窄屏 52px，其余 64px
function lbw_ballSize() {
    return window.matchMedia('(max-width: 480px)').matches ? 52 : 64;
}

// 把剩余毫秒格式化成 mm:ss
function lbw_formatTime(lbw_ms) {
    const lbw_totalSec = Math.max(0, Math.ceil(lbw_ms / 1000));
    const lbw_mm = String(Math.floor(lbw_totalSec / 60)).padStart(2, '0');
    const lbw_ss = String(lbw_totalSec % 60).padStart(2, '0');
    return lbw_mm + ':' + lbw_ss;
}

// 把分数、命中/失误、倒计时刷新到顶部信息栏（负分红字、最后十秒闪动）
function lbw_renderHud() {
    lbw_el.score.textContent = String(lbw_state.score);
    lbw_el.score.classList.toggle('lbw_negative', lbw_state.score < 0);
    lbw_el.hits.textContent = lbw_state.hits + ' / ' + lbw_state.misses;
    lbw_el.clock.textContent = lbw_formatTime(lbw_state.remainMs);
    const lbw_danger = lbw_state.status === 'running' && lbw_state.remainMs <= 10000;
    lbw_el.clock.classList.toggle('lbw_clock-danger', lbw_danger);
}

// 清空场上所有小球，并同步状态里的球数组
function lbw_clearBalls() {
    lbw_state.balls.forEach(function (lbw_ball) {
        lbw_ball.remove();
    });
    lbw_state.balls = [];
}

// 在游戏区内随机生成一个不与现有球重叠的位置，返回左上角坐标
function lbw_randomSpot(lbw_size) {
    const lbw_w = lbw_el.playfield.clientWidth;
    const lbw_h = lbw_el.playfield.clientHeight;
    const lbw_r = lbw_size / 2;
    const lbw_minX = lbw_r + 8;
    const lbw_maxX = Math.max(lbw_minX, lbw_w - lbw_r - 8);
    const lbw_minY = lbw_r + 8;
    const lbw_maxY = Math.max(lbw_minY, lbw_h - lbw_r - 8);
    const lbw_minGap = lbw_size + 8;
    let lbw_bestSpot = null;
    let lbw_bestGap = -1;
    for (let lbw_i = 0; lbw_i < 60; lbw_i++) {
        const lbw_cx = lbw_minX + Math.random() * (lbw_maxX - lbw_minX);
        const lbw_cy = lbw_minY + Math.random() * (lbw_maxY - lbw_minY);
        let lbw_gap = Infinity;
        lbw_state.balls.forEach(function (lbw_ball) {
            const lbw_siblingX = parseFloat(lbw_ball.style.left) + lbw_ball.offsetWidth / 2;
            const lbw_siblingY = parseFloat(lbw_ball.style.top) + lbw_ball.offsetHeight / 2;
            lbw_gap = Math.min(lbw_gap, Math.hypot(lbw_siblingX - lbw_cx, lbw_siblingY - lbw_cy));
        });
        if (lbw_gap >= lbw_minGap) {
            return { x: lbw_cx - lbw_r, y: lbw_cy - lbw_r };
        }
        if (lbw_gap > lbw_bestGap) {
            lbw_bestGap = lbw_gap;
            lbw_bestSpot = { x: lbw_cx - lbw_r, y: lbw_cy - lbw_r };
        }
    }
    return lbw_bestSpot || { x: lbw_minX - lbw_r, y: lbw_minY - lbw_r };
}

// 生成一个小球并插入游戏区
function lbw_spawnBall() {
    const lbw_size = lbw_ballSize();
    const lbw_spot = lbw_randomSpot(lbw_size);
    const lbw_ball = document.createElement('div');
    lbw_ball.className = 'lbw_ball';
    lbw_ball.style.width = lbw_size + 'px';
    lbw_ball.style.height = lbw_size + 'px';
    lbw_ball.style.left = lbw_spot.x + 'px';
    lbw_ball.style.top = lbw_spot.y + 'px';
    lbw_el.playfield.appendChild(lbw_ball);
    lbw_state.balls.push(lbw_ball);
}

// 让场上球数补齐（或削减）到目标球数
function lbw_syncBallCount() {
    while (lbw_state.balls.length < lbw_state.targetCount) {
        lbw_spawnBall();
    }
    while (lbw_state.balls.length > lbw_state.targetCount) {
        const lbw_extra = lbw_state.balls.pop();
        lbw_extra.remove();
    }
}

// 在指定坐标生成一次性飘字，动画结束自动移除
function lbw_showFloatText(lbw_x, lbw_y, lbw_text, lbw_isMiss) {
    const lbw_node = document.createElement('span');
    lbw_node.className = lbw_isMiss ? 'lbw_float lbw_float-miss' : 'lbw_float';
    lbw_node.textContent = lbw_text;
    lbw_node.style.left = lbw_x + 'px';
    lbw_node.style.top = lbw_y + 'px';
    lbw_node.addEventListener('animationend', function () {
        lbw_node.remove();
    });
    lbw_el.playfield.appendChild(lbw_node);
}

// 统一处理指针按下：命中球加两分，点空白扣一分
function lbw_onPointerDown(lbw_event) {
    if (lbw_state.status !== 'running') {
        return;
    }
    const lbw_rect = lbw_el.playfield.getBoundingClientRect();
    const lbw_ball = lbw_event.target.closest('.lbw_ball');
    if (lbw_ball && lbw_el.playfield.contains(lbw_ball)) {
        const lbw_cx = parseFloat(lbw_ball.style.left) + lbw_ball.offsetWidth / 2;
        const lbw_cy = parseFloat(lbw_ball.style.top) + lbw_ball.offsetHeight / 2;
        lbw_state.balls = lbw_state.balls.filter(function (lbw_item) {
            return lbw_item !== lbw_ball;
        });
        lbw_ball.remove();
        lbw_state.score += 2;
        lbw_state.hits += 1;
        lbw_showFloatText(lbw_cx, lbw_cy, '+2', false);
        lbw_spawnBall();
        lbw_renderHud();
        return;
    }
    lbw_state.score -= 1;
    lbw_state.misses += 1;
    lbw_showFloatText(lbw_event.clientX - lbw_rect.left, lbw_event.clientY - lbw_rect.top, '-1', true);
    lbw_renderHud();
}

// 每 100ms 按时间戳校正剩余时间、刷新界面、按秒数补充球数
function lbw_tick() {
    const lbw_elapsed = performance.now() - lbw_state.startAt;
    lbw_state.remainMs = Math.max(0, lbw_TOTAL_MS - lbw_elapsed);
    lbw_state.targetCount = Math.min(lbw_MAX_BALLS, 1 + Math.floor(lbw_elapsed / lbw_STEP_MS));
    lbw_syncBallCount();
    lbw_renderHud();
    if (lbw_state.remainMs <= 0) {
        lbw_endGame();
    }
}

// 重置数据并开始一局（首次开始与「再来一局」共用）
function lbw_startGame() {
    clearInterval(lbw_state.timerId);
    lbw_clearBalls();
    lbw_state.status = 'running';
    lbw_state.score = 0;
    lbw_state.hits = 0;
    lbw_state.misses = 0;
    lbw_state.remainMs = lbw_TOTAL_MS;
    lbw_state.targetCount = 1;
    lbw_state.startAt = performance.now();
    lbw_el.startLayer.hidden = true;
    lbw_el.endLayer.hidden = true;
    lbw_syncBallCount();
    lbw_renderHud();
    lbw_state.timerId = setInterval(lbw_tick, 100);
}

// 结束一局：清球、计算命中率、写入最高分并展示结算层
function lbw_endGame() {
    if (lbw_state.status !== 'running') {
        return;
    }
    lbw_state.status = 'ended';
    clearInterval(lbw_state.timerId);
    lbw_state.timerId = null;
    lbw_state.remainMs = 0;
    lbw_clearBalls();
    lbw_renderHud();

    const lbw_clicks = lbw_state.hits + lbw_state.misses;
    lbw_el.endScore.textContent = (lbw_state.score > 0 ? '+' : '') + lbw_state.score;
    lbw_el.endScore.classList.toggle('lbw_negative', lbw_state.score < 0);
    lbw_el.endHits.textContent = String(lbw_state.hits);
    lbw_el.endMisses.textContent = String(lbw_state.misses);
    lbw_el.endRate.textContent = lbw_clicks === 0 ? '—' : Math.round(lbw_state.hits / lbw_clicks * 100) + '%';

    const lbw_isNew = lbw_state.score > lbw_state.best;
    if (lbw_isNew) {
        lbw_state.best = lbw_state.score;
        try {
            localStorage.setItem(lbw_BEST_KEY, String(lbw_state.best));
        } catch (lbw_err) {
            // 存储不可用时只保留内存中的最高分
        }
    }
    lbw_el.endBest.textContent = String(lbw_state.best);
    lbw_el.newRecord.hidden = !lbw_isNew;
    lbw_el.endLayer.hidden = false;
}

// 窗口尺寸变化时重建小球，保证不越界、不重叠、数量不变
function lbw_onResize() {
    clearTimeout(lbw_state.resizeId);
    lbw_state.resizeId = setTimeout(function () {
        if (lbw_state.status !== 'running') {
            return;
        }
        lbw_clearBalls();
        lbw_syncBallCount();
    }, 120);
}

// 初始化页面：读取最高分、绑定事件、渲染初始界面
function lbw_init() {
    lbw_state.best = lbw_readBest();
    lbw_el.playfield.addEventListener('pointerdown', lbw_onPointerDown);
    lbw_el.startBtn.addEventListener('click', lbw_startGame);
    lbw_el.restartBtn.addEventListener('click', lbw_startGame);
    window.addEventListener('resize', lbw_onResize);
    lbw_renderHud();
}

lbw_init();
