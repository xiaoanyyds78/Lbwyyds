/**
 * 成绩分析面板 · 等级二（排序、筛选与 Canvas 图表）
 * 同一份成绩数据，支持按科目/总分/平均分排序、按姓名搜索、按等级筛选，并用 Canvas 绘制柱状图。
 */

// 班级原始成绩
const lbw_students = [
    { name: '李知远', chinese: 92, math: 88, english: 85 },
    { name: '王新雨', chinese: 78, math: 95, english: 69 },
    { name: '陈嘉禾', chinese: 86, math: 72, english: 91 },
    { name: '赵一鸣', chinese: 64, math: 58, english: 77 },
    { name: '周乐言', chinese: 95, math: 91, english: 88 },
    { name: '孙佳宁', chinese: 73, math: 66, english: 52 },
    { name: '吴思远', chinese: 88, math: 84, english: 96 },
    { name: '郑小满', chinese: 52, math: 61, english: 55 }
];

// 排序依据的中文名，用于图表标题
const lbw_metricLabels = {
    total: '总分',
    average: '平均分',
    chinese: '语文',
    math: '数学',
    english: '英语'
};

// 四个等级的显示文字与配色
const lbw_gradeMeta = {
    a: { label: 'A', color: '#126e6e' },
    b: { label: 'B', color: '#5b8fa8' },
    c: { label: 'C', color: '#f4c95d' },
    d: { label: 'D', color: '#ef765f' }
};

// 当前交互状态
const lbw_state = {
    metric: 'total',
    dir: 'desc',
    keyword: '',
    grade: 'all',
    resizeId: null
};

// 计算三科总分
function lbw_getTotal(lbw_student) {
    return lbw_student.chinese + lbw_student.math + lbw_student.english;
}

// 计算平均分
function lbw_getAverage(lbw_student) {
    return lbw_getTotal(lbw_student) / 3;
}

// 把平均分换算成等级：A≥85、B≥70、C≥60、D<60
function lbw_getLevel(lbw_average) {
    if (lbw_average >= 85) {
        return { key: 'a', label: 'A' };
    }
    if (lbw_average >= 70) {
        return { key: 'b', label: 'B' };
    }
    if (lbw_average >= 60) {
        return { key: 'c', label: 'C' };
    }
    return { key: 'd', label: 'D' };
}

// 取某个排序依据对应的数值
function lbw_getMetricValue(lbw_student, lbw_metric) {
    if (lbw_metric === 'total') {
        return lbw_getTotal(lbw_student);
    }
    if (lbw_metric === 'average') {
        return lbw_getAverage(lbw_student);
    }
    return lbw_student[lbw_metric];
}

// 分数展示：整数直出，小数保留一位
function lbw_formatValue(lbw_value) {
    return Number.isInteger(lbw_value) ? String(lbw_value) : lbw_value.toFixed(1);
}

// 按关键字与等级筛选，再按当前依据排序，返回可见学生列表
function lbw_getVisible() {
    const lbw_keyword = lbw_state.keyword.trim();
    const lbw_list = lbw_students.filter(function (lbw_student) {
        const lbw_matchName = lbw_keyword === '' || lbw_student.name.indexOf(lbw_keyword) !== -1;
        const lbw_levelKey = lbw_getLevel(lbw_getAverage(lbw_student)).key;
        const lbw_matchGrade = lbw_state.grade === 'all' || lbw_levelKey === lbw_state.grade;
        return lbw_matchName && lbw_matchGrade;
    });
    lbw_list.sort(function (lbw_a, lbw_b) {
        const lbw_diff = lbw_getMetricValue(lbw_a, lbw_state.metric) - lbw_getMetricValue(lbw_b, lbw_state.metric);
        return lbw_state.dir === 'asc' ? lbw_diff : -lbw_diff;
    });
    return lbw_list;
}

// 把可见列表的班级统计渲染到概览卡片
function lbw_renderOverview(lbw_list) {
    const lbw_count = document.getElementById('lbw_statCount');
    const lbw_avg = document.getElementById('lbw_statAvg');
    const lbw_max = document.getElementById('lbw_statMax');
    const lbw_min = document.getElementById('lbw_statMin');
    const lbw_pass = document.getElementById('lbw_statPass');
    const lbw_maxNote = document.getElementById('lbw_statMaxNote');
    const lbw_minNote = document.getElementById('lbw_statMinNote');

    if (lbw_list.length === 0) {
        lbw_count.innerHTML = '0<small>人</small>';
        lbw_avg.innerHTML = '—<small>分</small>';
        lbw_max.innerHTML = '—<small>分</small>';
        lbw_min.innerHTML = '—<small>分</small>';
        lbw_pass.innerHTML = '—<small>%</small>';
        lbw_maxNote.textContent = '—';
        lbw_minNote.textContent = '—';
        return;
    }

    let lbw_sum = 0;
    let lbw_top = lbw_list[0];
    let lbw_bottom = lbw_list[0];
    let lbw_passCount = 0;
    lbw_list.forEach(function (lbw_student) {
        const lbw_total = lbw_getTotal(lbw_student);
        lbw_sum += lbw_total;
        if (lbw_total > lbw_getTotal(lbw_top)) {
            lbw_top = lbw_student;
        }
        if (lbw_total < lbw_getTotal(lbw_bottom)) {
            lbw_bottom = lbw_student;
        }
        if (lbw_getAverage(lbw_student) >= 60) {
            lbw_passCount += 1;
        }
    });

    lbw_count.innerHTML = lbw_list.length + '<small>人</small>';
    lbw_avg.innerHTML = (lbw_sum / lbw_list.length).toFixed(1) + '<small>分</small>';
    lbw_max.innerHTML = String(lbw_getTotal(lbw_top)) + '<small>分</small>';
    lbw_min.innerHTML = String(lbw_getTotal(lbw_bottom)) + '<small>分</small>';
    lbw_pass.innerHTML = Math.round(lbw_passCount / lbw_list.length * 100) + '<small>%</small>';
    lbw_maxNote.textContent = '总分最高：' + lbw_top.name;
    lbw_minNote.textContent = '总分最低：' + lbw_bottom.name;
}

// 创建一个表格单元格，可附加类名
function lbw_createCell(lbw_text, lbw_className) {
    const lbw_td = document.createElement('td');
    lbw_td.textContent = lbw_text;
    if (lbw_className) {
        lbw_td.className = lbw_className;
    }
    return lbw_td;
}

// 创建等级徽标
function lbw_createBadge(lbw_level) {
    const lbw_span = document.createElement('span');
    lbw_span.className = 'lbw_badge lbw_badge-' + lbw_level.key;
    lbw_span.textContent = lbw_level.label;
    return lbw_span;
}

// 渲染成绩表格主体，无数据时给出空状态提示
function lbw_renderTable(lbw_list) {
    const lbw_body = document.getElementById('lbw_scoreBody');
    lbw_body.textContent = '';
    if (lbw_list.length === 0) {
        const lbw_tr = document.createElement('tr');
        lbw_tr.className = 'lbw_empty-row';
        const lbw_td = lbw_createCell('没有符合条件的同学，换个关键字或等级试试', '');
        lbw_td.colSpan = 8;
        lbw_tr.appendChild(lbw_td);
        lbw_body.appendChild(lbw_tr);
        return;
    }
    lbw_list.forEach(function (lbw_student, lbw_index) {
        const lbw_average = lbw_getAverage(lbw_student);
        const lbw_tr = document.createElement('tr');
        lbw_tr.appendChild(lbw_createCell(String(lbw_index + 1), 'lbw_num'));
        lbw_tr.appendChild(lbw_createCell(lbw_student.name, 'lbw_name'));
        ['chinese', 'math', 'english'].forEach(function (lbw_key) {
            const lbw_score = lbw_student[lbw_key];
            const lbw_cell = lbw_createCell(String(lbw_score), 'lbw_num');
            if (lbw_score < 60) {
                lbw_cell.className = 'lbw_num lbw_fail';
            }
            lbw_tr.appendChild(lbw_cell);
        });
        lbw_tr.appendChild(lbw_createCell(String(lbw_getTotal(lbw_student)), 'lbw_num'));
        lbw_tr.appendChild(lbw_createCell(lbw_average.toFixed(1), 'lbw_num'));

        const lbw_levelCell = document.createElement('td');
        lbw_levelCell.appendChild(lbw_createBadge(lbw_getLevel(lbw_average)));
        lbw_tr.appendChild(lbw_levelCell);
        lbw_body.appendChild(lbw_tr);
    });
}

// 渲染表尾的当前筛选平均
function lbw_renderFoot(lbw_list) {
    const lbw_ids = {
        chinese: document.getElementById('lbw_footChinese'),
        math: document.getElementById('lbw_footMath'),
        english: document.getElementById('lbw_footEnglish'),
        total: document.getElementById('lbw_footTotal'),
        average: document.getElementById('lbw_footAverage')
    };
    if (lbw_list.length === 0) {
        Object.keys(lbw_ids).forEach(function (lbw_key) {
            lbw_ids[lbw_key].textContent = '—';
        });
        return;
    }
    const lbw_sum = { chinese: 0, math: 0, english: 0, total: 0 };
    lbw_list.forEach(function (lbw_student) {
        lbw_sum.chinese += lbw_student.chinese;
        lbw_sum.math += lbw_student.math;
        lbw_sum.english += lbw_student.english;
        lbw_sum.total += lbw_getTotal(lbw_student);
    });
    Object.keys(lbw_sum).forEach(function (lbw_key) {
        lbw_ids[lbw_key].textContent = (lbw_sum[lbw_key] / lbw_list.length).toFixed(1);
    });
    lbw_ids.average.textContent = (lbw_sum.total / lbw_list.length / 3).toFixed(1);
}

// 按容器尺寸与像素比重设画布，返回绘图上下文与逻辑宽高
function lbw_prepareCanvas(lbw_canvas) {
    const lbw_box = lbw_canvas.parentElement;
    const lbw_dpr = window.devicePixelRatio || 1;
    const lbw_w = Math.max(200, lbw_box.clientWidth);
    const lbw_h = Math.max(160, lbw_box.clientHeight);
    lbw_canvas.width = Math.round(lbw_w * lbw_dpr);
    lbw_canvas.height = Math.round(lbw_h * lbw_dpr);
    const lbw_ctx = lbw_canvas.getContext('2d');
    lbw_ctx.setTransform(lbw_dpr, 0, 0, lbw_dpr, 0, 0);
    return { ctx: lbw_ctx, w: lbw_w, h: lbw_h };
}

// 在画布中间绘制空状态文字
function lbw_drawEmpty(lbw_ctx, lbw_w, lbw_h) {
    lbw_ctx.fillStyle = '#66737d';
    lbw_ctx.font = '13px "Microsoft YaHei", sans-serif';
    lbw_ctx.textAlign = 'center';
    lbw_ctx.textBaseline = 'middle';
    lbw_ctx.fillText('暂无数据', lbw_w / 2, lbw_h / 2);
}

// 手绘学生分数柱状图（满分：总分 300，其余 100）
function lbw_drawBarChart(lbw_list) {
    const lbw_canvas = document.getElementById('lbw_barChart');
    const lbw_view = lbw_prepareCanvas(lbw_canvas);
    const lbw_ctx = lbw_view.ctx;
    const lbw_w = lbw_view.w;
    const lbw_h = lbw_view.h;
    lbw_ctx.clearRect(0, 0, lbw_w, lbw_h);
    if (lbw_list.length === 0) {
        lbw_drawEmpty(lbw_ctx, lbw_w, lbw_h);
        return;
    }

    const lbw_padL = 42;
    const lbw_padR = 12;
    const lbw_padT = 22;
    const lbw_padB = 40;
    const lbw_plotW = lbw_w - lbw_padL - lbw_padR;
    const lbw_plotH = lbw_h - lbw_padT - lbw_padB;
    const lbw_maxValue = lbw_state.metric === 'total' ? 300 : 100;

    lbw_ctx.font = '11px "Microsoft YaHei", sans-serif';
    for (let lbw_i = 0; lbw_i <= 4; lbw_i++) {
        const lbw_y = lbw_padT + lbw_plotH - lbw_plotH * lbw_i / 4;
        lbw_ctx.strokeStyle = 'rgba(24, 35, 45, .12)';
        lbw_ctx.lineWidth = 1;
        lbw_ctx.beginPath();
        lbw_ctx.moveTo(lbw_padL, lbw_y);
        lbw_ctx.lineTo(lbw_padL + lbw_plotW, lbw_y);
        lbw_ctx.stroke();
        lbw_ctx.fillStyle = '#66737d';
        lbw_ctx.textAlign = 'right';
        lbw_ctx.textBaseline = 'middle';
        lbw_ctx.fillText(String(Math.round(lbw_maxValue * lbw_i / 4)), lbw_padL - 8, lbw_y);
    }

    const lbw_slot = lbw_plotW / lbw_list.length;
    const lbw_barW = Math.max(10, Math.min(46, lbw_slot * 0.56));
    lbw_list.forEach(function (lbw_student, lbw_index) {
        const lbw_value = lbw_getMetricValue(lbw_student, lbw_state.metric);
        const lbw_barH = Math.max(2, lbw_value / lbw_maxValue * lbw_plotH);
        const lbw_x = lbw_padL + lbw_slot * lbw_index + (lbw_slot - lbw_barW) / 2;
        const lbw_y = lbw_padT + lbw_plotH - lbw_barH;

        lbw_ctx.fillStyle = lbw_value < lbw_maxValue * 0.6 ? '#ef765f' : '#126e6e';
        lbw_ctx.fillRect(lbw_x, lbw_y, lbw_barW, lbw_barH);

        lbw_ctx.fillStyle = '#18232d';
        lbw_ctx.textAlign = 'center';
        lbw_ctx.textBaseline = 'bottom';
        lbw_ctx.fillText(lbw_formatValue(lbw_value), lbw_x + lbw_barW / 2, lbw_y - 4);

        lbw_ctx.fillStyle = '#4c5960';
        lbw_ctx.textBaseline = 'top';
        lbw_ctx.fillText(lbw_student.name, lbw_x + lbw_barW / 2, lbw_padT + lbw_plotH + 8);
    });
}

// 手绘等级分布柱状图
function lbw_drawGradeChart(lbw_list) {
    const lbw_canvas = document.getElementById('lbw_gradeChart');
    const lbw_view = lbw_prepareCanvas(lbw_canvas);
    const lbw_ctx = lbw_view.ctx;
    const lbw_w = lbw_view.w;
    const lbw_h = lbw_view.h;
    lbw_ctx.clearRect(0, 0, lbw_w, lbw_h);
    if (lbw_list.length === 0) {
        lbw_drawEmpty(lbw_ctx, lbw_w, lbw_h);
        return;
    }

    const lbw_counts = { a: 0, b: 0, c: 0, d: 0 };
    lbw_list.forEach(function (lbw_student) {
        lbw_counts[lbw_getLevel(lbw_getAverage(lbw_student)).key] += 1;
    });
    const lbw_keys = ['a', 'b', 'c', 'd'];
    const lbw_maxCount = Math.max(1, Math.max.apply(null, lbw_keys.map(function (lbw_key) {
        return lbw_counts[lbw_key];
    })));

    const lbw_padL = 30;
    const lbw_padR = 12;
    const lbw_padT = 24;
    const lbw_padB = 34;
    const lbw_plotW = lbw_w - lbw_padL - lbw_padR;
    const lbw_plotH = lbw_h - lbw_padT - lbw_padB;

    lbw_ctx.strokeStyle = 'rgba(24, 35, 45, .12)';
    lbw_ctx.beginPath();
    lbw_ctx.moveTo(lbw_padL, lbw_padT + lbw_plotH);
    lbw_ctx.lineTo(lbw_padL + lbw_plotW, lbw_padT + lbw_plotH);
    lbw_ctx.stroke();

    const lbw_slot = lbw_plotW / lbw_keys.length;
    const lbw_barW = Math.max(16, Math.min(54, lbw_slot * 0.5));
    lbw_ctx.font = '12px "Microsoft YaHei", sans-serif';
    lbw_keys.forEach(function (lbw_key, lbw_index) {
        const lbw_barH = lbw_counts[lbw_key] / lbw_maxCount * lbw_plotH;
        const lbw_x = lbw_padL + lbw_slot * lbw_index + (lbw_slot - lbw_barW) / 2;
        const lbw_y = lbw_padT + lbw_plotH - lbw_barH;

        lbw_ctx.fillStyle = lbw_gradeMeta[lbw_key].color;
        lbw_ctx.fillRect(lbw_x, lbw_y, lbw_barW, lbw_barH);

        lbw_ctx.fillStyle = '#18232d';
        lbw_ctx.textAlign = 'center';
        lbw_ctx.textBaseline = 'bottom';
        lbw_ctx.fillText(lbw_counts[lbw_key] + ' 人', lbw_x + lbw_barW / 2, lbw_y - 4);

        lbw_ctx.fillStyle = '#4c5960';
        lbw_ctx.textBaseline = 'top';
        lbw_ctx.fillText(lbw_gradeMeta[lbw_key].label + ' 级', lbw_x + lbw_barW / 2, lbw_padT + lbw_plotH + 8);
    });
}

// 同步两张图表的标题与画布
function lbw_renderCharts(lbw_list) {
    document.getElementById('lbw_barTitle').textContent = '各生' + lbw_metricLabels[lbw_state.metric] + '对比';
    lbw_drawBarChart(lbw_list);
    lbw_drawGradeChart(lbw_list);
}

// 把当前状态回写到下拉框、方向按钮、等级按钮与表头箭头
function lbw_syncControls() {
    document.getElementById('lbw_metric').value = lbw_state.metric;
    document.querySelectorAll('#lbw_dirRow .lbw_chip').forEach(function (lbw_btn) {
        lbw_btn.classList.toggle('lbw_chip-active', lbw_btn.dataset.lbwDir === lbw_state.dir);
    });
    document.querySelectorAll('#lbw_gradeRow .lbw_chip').forEach(function (lbw_btn) {
        lbw_btn.classList.toggle('lbw_chip-active', lbw_btn.dataset.lbwGrade === lbw_state.grade);
    });
    document.querySelectorAll('.lbw_sort-btn').forEach(function (lbw_btn) {
        if (lbw_btn.dataset.lbwMetric === lbw_state.metric) {
            lbw_btn.dataset.lbwDir = lbw_state.dir;
        } else {
            delete lbw_btn.dataset.lbwDir;
        }
    });
}

// 重新计算一次可见数据，刷新概览、表格、表尾、图表与控件状态
function lbw_update() {
    const lbw_list = lbw_getVisible();
    lbw_renderOverview(lbw_list);
    lbw_renderTable(lbw_list);
    lbw_renderFoot(lbw_list);
    lbw_renderCharts(lbw_list);
    lbw_syncControls();
}

// 点击表头：同一列再次点击切换方向，换列则默认从高到低
function lbw_onHeaderClick(lbw_event) {
    const lbw_btn = lbw_event.target.closest('.lbw_sort-btn');
    if (!lbw_btn) {
        return;
    }
    const lbw_metric = lbw_btn.dataset.lbwMetric;
    if (lbw_metric === lbw_state.metric) {
        lbw_state.dir = lbw_state.dir === 'desc' ? 'asc' : 'desc';
    } else {
        lbw_state.metric = lbw_metric;
        lbw_state.dir = 'desc';
    }
    lbw_update();
}

// 窗口尺寸变化时重绘图表（防抖）
function lbw_onResize() {
    clearTimeout(lbw_state.resizeId);
    lbw_state.resizeId = setTimeout(function () {
        lbw_renderCharts(lbw_getVisible());
    }, 120);
}

// 初始化：绑定搜索、下拉框、方向与等级按钮、表头点击
function lbw_init() {
    document.getElementById('lbw_search').addEventListener('input', function (lbw_event) {
        lbw_state.keyword = lbw_event.target.value;
        lbw_update();
    });
    document.getElementById('lbw_metric').addEventListener('change', function (lbw_event) {
        lbw_state.metric = lbw_event.target.value;
        lbw_update();
    });
    document.getElementById('lbw_dirRow').addEventListener('click', function (lbw_event) {
        const lbw_btn = lbw_event.target.closest('.lbw_chip');
        if (!lbw_btn) {
            return;
        }
        lbw_state.dir = lbw_btn.dataset.lbwDir;
        lbw_update();
    });
    document.getElementById('lbw_gradeRow').addEventListener('click', function (lbw_event) {
        const lbw_btn = lbw_event.target.closest('.lbw_chip');
        if (!lbw_btn) {
            return;
        }
        lbw_state.grade = lbw_btn.dataset.lbwGrade;
        lbw_update();
    });
    document.querySelector('.lbw_table thead').addEventListener('click', lbw_onHeaderClick);
    window.addEventListener('resize', lbw_onResize);
    if (typeof ResizeObserver === 'function') {
        const lbw_observer = new ResizeObserver(lbw_onResize);
        document.querySelectorAll('.lbw_chart-box').forEach(function (lbw_box) {
            lbw_observer.observe(lbw_box);
        });
    }
    lbw_update();
}

lbw_init();
