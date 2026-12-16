/**
 * 接球小游戏 · 逻辑（作者：柳博文）
 * 规则：60 秒内左右移动挡板接球，接住 +1 分，漏接 -1 分并失去一条命，三条命用完或时间到即结束。
 */

// 单局总时长（毫秒）
const lbw_TOTAL_MS = 60000;
// 初始生命数
const lbw_MAX_LIVES = 3;
// 最高分在 localStorage 中的键名
const lbw_BEST_KEY = 'lbw_catch_best';

const lbw_el = {
    stage: document.getElementById('lbw_stage'),
    score: document.getElementById('lbw_catchScore'),
    count: document.getElementById('lbw_catchCount'),
    lives: document.getElementById('lbw_catchLives'),
    clock: document.getElementById('lbw_catchClock'),
    startLayer: document.getElementById('lbw_startLayer'),
    endLayer: document.getElementById('lbw_endLayer'),
    startBtn: document.getElementById('lbw_startBtn'),
    restartBtn: document.getElementById('lbw_restartBtn'),
    endScore: document.getElementById('lbw_endScore'),
    endCaught: document.getElementById('lbw_endCaught'),
    endMissed: document.getElementById('lbw_endMissed'),
    endBest: document.getElementById('lbw_endBest'),
    newRecord: document.getElementById('lbw_newRecord')
};

const lbw_canvas = document.getElementById('lbw_canvas');
const lbw_ctx = lbw_canvas.getContext('2d');

// 本局状态与画面参数
const lbw_state = {
    status: 'idle',
    score: 0,
    caught: 0,
    missed: 0,
    lives: lbw_MAX_LIVES,
    remainMs: lbw_TOTAL_MS,
    startAt: 0,
    lastFrame: 0,
    width: 0,
    height: 0,
    paddleX: 0,
    paddleW: 100,
    paddleH: 14,
    keyDir: 0,
    balls: [],
    ripples: [],
    spawnTimer: 0,
    best: 0,
    rafId: null,
    lastHud: ''
};

// 读取本机历史最高分，读取失败按 0 处理
function lbw_readBest() {
    try {
        const lbw_num = Number(localStorage.getItem(lbw_BEST_KEY));
        return Number.isFinite(lbw_num) && lbw_num > 0 ? lbw_num : 0;
    } catch (lbw_err) {
        return 0;
    }
}

// 把剩余毫秒格式化成 mm:ss
function lbw_formatTime(lbw_ms) {
    const lbw_totalSec = Math.max(0, Math.ceil(lbw_ms / 1000));
    return String(Math.floor(lbw_totalSec / 60)).padStart(2, '0') + ':' + String(lbw_totalSec % 60).padStart(2, '0');
}

// 挡板顶边的纵坐标
function lbw_paddleTop() {
    return lbw_state.height - 44;
}

// 按舞台尺寸与像素比重设画布，并让挡板与球保持在合法范围内
function lbw_resizeCanvas() {
    const lbw_rect = lbw_el.stage.getBoundingClientRect();
    const lbw_dpr = window.devicePixelRatio || 1;
    const lbw_w = Math.max(240, lbw_rect.width);
    const lbw_h = Math.max(240, lbw_rect.height);
    lbw_canvas.width = Math.round(lbw_w * lbw_dpr);
    lbw_canvas.height = Math.round(lbw_h * lbw_dpr);
    lbw_ctx.setTransform(lbw_dpr, 0, 0, lbw_dpr, 0, 0);
    lbw_state.width = lbw_w;
    lbw_state.height = lbw_h;
    lbw_state.paddleW = Math.min(140, Math.max(72, lbw_w * 0.16));
    lbw_state.paddleX = Math.min(Math.max(lbw_state.paddleX, lbw_state.paddleW / 2), lbw_w - lbw_state.paddleW / 2);
    lbw_state.balls.forEach(function (lbw_ball) {
        lbw_ball.x = Math.min(Math.max(lbw_ball.x, lbw_ball.r), lbw_w - lbw_ball.r);
    });
    lbw_draw();
}

// 刷新顶部信息栏（数值不变时跳过，减少无谓的 DOM 写入）
function lbw_renderHud() {
    const lbw_hearts = '♥ '.repeat(lbw_state.lives) + '♡ '.repeat(lbw_MAX_LIVES - lbw_state.lives);
    const lbw_clockText = lbw_formatTime(lbw_state.remainMs);
    const lbw_signature = [lbw_state.score, lbw_state.caught, lbw_state.missed, lbw_state.lives, lbw_clockText].join('|');
    if (lbw_signature === lbw_state.lastHud) {
        return;
    }
    lbw_state.lastHud = lbw_signature;
    lbw_el.score.textContent = String(lbw_state.score);
    lbw_el.score.classList.toggle('lbw_negative', lbw_state.score < 0);
    lbw_el.count.textContent = lbw_state.caught + ' / ' + lbw_state.missed;
    lbw_el.lives.textContent = lbw_hearts.trim();
    lbw_el.lives.classList.toggle('lbw_lives-empty', lbw_state.lives === 0);
    lbw_el.clock.textContent = lbw_clockText;
    lbw_el.clock.classList.toggle('lbw_clock-danger', lbw_state.status === 'running' && lbw_state.remainMs <= 10000);
}

// 画圆角矩形路径
function lbw_roundRect(lbw_x, lbw_y, lbw_w, lbw_h, lbw_r) {
    const lbw_radius = Math.min(lbw_r, lbw_h / 2, lbw_w / 2);
    lbw_ctx.beginPath();
    lbw_ctx.moveTo(lbw_x + lbw_radius, lbw_y);
    lbw_ctx.arcTo(lbw_x + lbw_w, lbw_y, lbw_x + lbw_w, lbw_y + lbw_h, lbw_radius);
    lbw_ctx.arcTo(lbw_x + lbw_w, lbw_y + lbw_h, lbw_x, lbw_y + lbw_h, lbw_radius);
    lbw_ctx.arcTo(lbw_x, lbw_y + lbw_h, lbw_x, lbw_y, lbw_radius);
    lbw_ctx.arcTo(lbw_x, lbw_y, lbw_x + lbw_w, lbw_y, lbw_radius);
    lbw_ctx.closePath();
}

// 绘制一帧画面：挡板、球、接住时的扩散圆圈
function lbw_draw() {
    lbw_ctx.clearRect(0, 0, lbw_state.width, lbw_state.height);

    const lbw_py = lbw_paddleTop();
    lbw_ctx.strokeStyle = 'rgba(255, 253, 248, .12)';
    lbw_ctx.lineWidth = 1;
    lbw_ctx.beginPath();
    lbw_ctx.moveTo(0, lbw_py + 1);
    lbw_ctx.lineTo(lbw_state.width, lbw_py + 1);
    lbw_ctx.stroke();

    lbw_state.balls.forEach(function (lbw_ball) {
        const lbw_grad = lbw_ctx.createRadialGradient(
            lbw_ball.x - lbw_ball.r * 0.35, lbw_ball.y - lbw_ball.r * 0.35, lbw_ball.r * 0.2,
            lbw_ball.x, lbw_ball.y, lbw_ball.r
        );
        lbw_grad.addColorStop(0, '#ffd9a0');
        lbw_grad.addColorStop(0.55, '#ef765f');
        lbw_grad.addColorStop(1, '#c2482f');
        lbw_ctx.fillStyle = lbw_grad;
        lbw_ctx.beginPath();
        lbw_ctx.arc(lbw_ball.x, lbw_ball.y, lbw_ball.r, 0, Math.PI * 2);
        lbw_ctx.fill();
    });

    lbw_state.ripples.forEach(function (lbw_ripple) {
        lbw_ctx.strokeStyle = 'rgba(244, 201, 93, ' + (lbw_ripple.life / 320) + ')';
        lbw_ctx.lineWidth = 2;
        lbw_ctx.beginPath();
        lbw_ctx.arc(lbw_ripple.x, lbw_ripple.y, (1 - lbw_ripple.life / 320) * 26 + 8, 0, Math.PI * 2);
        lbw_ctx.stroke();
    });

    const lbw_paddleGrad = lbw_ctx.createLinearGradient(0, lbw_py, 0, lbw_py + lbw_state.paddleH);
    lbw_paddleGrad.addColorStop(0, '#fffdf8');
    lbw_paddleGrad.addColorStop(1, '#f4c95d');
    lbw_ctx.fillStyle = lbw_paddleGrad;
    lbw_roundRect(lbw_state.paddleX - lbw_state.paddleW / 2, lbw_py, lbw_state.paddleW, lbw_state.paddleH, 7);
    lbw_ctx.fill();
}

// 生成一个从顶部落下的球，速度随时间递增
function lbw_spawnBall() {
    const lbw_elapsedSec = Math.min(60, (performance.now() - lbw_state.startAt) / 1000);
    const lbw_r = lbw_state.width < 480 ? 9 : 12;
    lbw_state.balls.push({
        x: lbw_r + Math.random() * (lbw_state.width - lbw_r * 2),
        y: -lbw_r,
        r: lbw_r,
        vy: (170 + lbw_elapsedSec * 5.5) * (0.9 + Math.random() * 0.25)
    });
}

// 推进一帧物理：移动挡板、下落球体、判定接住与漏接
function lbw_update(lbw_dt) {
    if (lbw_state.keyDir !== 0) {
        lbw_state.paddleX += lbw_state.keyDir * 0.72 * lbw_dt;
        lbw_state.paddleX = Math.min(Math.max(lbw_state.paddleX, lbw_state.paddleW / 2), lbw_state.width - lbw_state.paddleW / 2);
    }

    lbw_state.spawnTimer += lbw_dt;
    const lbw_elapsedSec = Math.min(60, (performance.now() - lbw_state.startAt) / 1000);
    const lbw_interval = Math.max(430, 950 - lbw_elapsedSec * 8.5);
    if (lbw_state.spawnTimer >= lbw_interval) {
        lbw_state.spawnTimer = 0;
        lbw_spawnBall();
    }

    const lbw_py = lbw_paddleTop();
    for (let lbw_i = lbw_state.balls.length - 1; lbw_i >= 0; lbw_i--) {
        const lbw_ball = lbw_state.balls[lbw_i];
        lbw_ball.y += lbw_ball.vy * lbw_dt / 1000;
        const lbw_hitPaddle = lbw_ball.y + lbw_ball.r >= lbw_py
            && lbw_ball.y + lbw_ball.r <= lbw_py + lbw_state.paddleH + 14
            && Math.abs(lbw_ball.x - lbw_state.paddleX) <= lbw_state.paddleW / 2 + lbw_ball.r * 0.5;
        if (lbw_hitPaddle) {
            lbw_state.balls.splice(lbw_i, 1);
            lbw_state.score += 1;
            lbw_state.caught += 1;
            lbw_state.ripples.push({ x: lbw_ball.x, y: lbw_py, life: 320 });
            lbw_renderHud();
            continue;
        }
        if (lbw_ball.y - lbw_ball.r > lbw_state.height) {
            lbw_state.balls.splice(lbw_i, 1);
            lbw_state.score -= 1;
            lbw_state.missed += 1;
            lbw_state.lives -= 1;
            lbw_renderHud();
            if (lbw_state.lives <= 0) {
                lbw_endGame();
                return;
            }
        }
    }

    lbw_state.ripples = lbw_state.ripples.filter(function (lbw_ripple) {
        lbw_ripple.life -= lbw_dt;
        return lbw_ripple.life > 0;
    });
}

// requestAnimationFrame 主循环：计算时间差、推进物理、刷新画面
function lbw_frame(lbw_now) {
    if (lbw_state.status !== 'running') {
        return;
    }
    const lbw_dt = Math.min(50, Math.max(0, lbw_now - lbw_state.lastFrame));
    lbw_state.lastFrame = lbw_now;
    lbw_state.remainMs = Math.max(0, lbw_TOTAL_MS - (lbw_now - lbw_state.startAt));
    lbw_renderHud();
    if (lbw_state.remainMs <= 0) {
        lbw_endGame();
        return;
    }
    lbw_update(lbw_dt);
    if (lbw_state.status !== 'running') {
        return;
    }
    lbw_draw();
    lbw_state.rafId = requestAnimationFrame(lbw_frame);
}

// 重置数据并开始一局（首次开始与「再来一局」共用）
function lbw_startGame() {
    cancelAnimationFrame(lbw_state.rafId);
    lbw_state.status = 'running';
    lbw_state.score = 0;
    lbw_state.caught = 0;
    lbw_state.missed = 0;
    lbw_state.lives = lbw_MAX_LIVES;
    lbw_state.remainMs = lbw_TOTAL_MS;
    lbw_state.balls = [];
    lbw_state.ripples = [];
    lbw_state.spawnTimer = 0;
    lbw_state.lastHud = '';
    lbw_state.keyDir = 0;
    lbw_state.paddleX = lbw_state.width / 2;
    lbw_resizeCanvas();
    lbw_el.startLayer.hidden = true;
    lbw_el.endLayer.hidden = true;
    lbw_state.startAt = performance.now();
    lbw_state.lastFrame = lbw_state.startAt;
    lbw_renderHud();
    lbw_state.rafId = requestAnimationFrame(lbw_frame);
}

// 结束一局：停止循环、记录最高分、展示结算层
function lbw_endGame() {
    if (lbw_state.status !== 'running') {
        return;
    }
    lbw_state.status = 'ended';
    cancelAnimationFrame(lbw_state.rafId);
    lbw_state.rafId = null;
    lbw_state.balls = [];
    lbw_draw();

    lbw_el.endScore.textContent = (lbw_state.score > 0 ? '+' : '') + lbw_state.score;
    lbw_el.endScore.classList.toggle('lbw_negative', lbw_state.score < 0);
    lbw_el.endCaught.textContent = String(lbw_state.caught);
    lbw_el.endMissed.textContent = String(lbw_state.missed);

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

// 指针移动或按下时把挡板移到指针所在的横坐标
function lbw_onPointerMove(lbw_event) {
    if (lbw_state.status !== 'running') {
        return;
    }
    const lbw_rect = lbw_el.stage.getBoundingClientRect();
    const lbw_x = lbw_event.clientX - lbw_rect.left;
    lbw_state.paddleX = Math.min(Math.max(lbw_x, lbw_state.paddleW / 2), lbw_state.width - lbw_state.paddleW / 2);
}

// 方向键 / A D 键按下时记录移动方向
function lbw_onKeyDown(lbw_event) {
    if (lbw_state.status !== 'running') {
        return;
    }
    if (lbw_event.key === 'ArrowLeft' || lbw_event.key === 'a' || lbw_event.key === 'A') {
        lbw_state.keyDir = -1;
        lbw_event.preventDefault();
    } else if (lbw_event.key === 'ArrowRight' || lbw_event.key === 'd' || lbw_event.key === 'D') {
        lbw_state.keyDir = 1;
        lbw_event.preventDefault();
    }
}

// 松开方向键时停止移动
function lbw_onKeyUp(lbw_event) {
    const lbw_left = lbw_event.key === 'ArrowLeft' || lbw_event.key === 'a' || lbw_event.key === 'A';
    const lbw_right = lbw_event.key === 'ArrowRight' || lbw_event.key === 'd' || lbw_event.key === 'D';
    if (lbw_left || lbw_right) {
        lbw_state.keyDir = 0;
    }
}

// 初始化页面：读取最高分、绑定事件、首帧布局
function lbw_init() {
    lbw_state.best = lbw_readBest();
    lbw_state.paddleX = lbw_el.stage.clientWidth / 2;
    lbw_resizeCanvas();
    lbw_renderHud();
    lbw_el.stage.addEventListener('pointermove', lbw_onPointerMove);
    lbw_el.stage.addEventListener('pointerdown', lbw_onPointerMove);
    lbw_el.startBtn.addEventListener('click', lbw_startGame);
    lbw_el.restartBtn.addEventListener('click', lbw_startGame);
    window.addEventListener('keydown', lbw_onKeyDown);
    window.addEventListener('keyup', lbw_onKeyUp);
    window.addEventListener('resize', lbw_resizeCanvas);
    if (typeof ResizeObserver === 'function') {
        new ResizeObserver(lbw_resizeCanvas).observe(lbw_el.stage);
    }
}

lbw_init();
