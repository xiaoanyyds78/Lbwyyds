/**
 * 成绩分析面板 · 等级一（静态统计）
 * 数据写死在数组里，页面加载后算总分、平均分、等级并渲染表格。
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

// 计算三科总分
function lbw_getTotal(lbw_student) {
    return lbw_student.chinese + lbw_student.math + lbw_student.english;
}

// 计算平均分（总分除以三科）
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

// 统计班级人数、平均总分、最高分与最低分（带姓名）
function lbw_getClassStats() {
    let lbw_max = null;
    let lbw_min = null;
    let lbw_sum = 0;
    lbw_students.forEach(function (lbw_student) {
        const lbw_total = lbw_getTotal(lbw_student);
        lbw_sum += lbw_total;
        if (lbw_max === null || lbw_total > lbw_max.total) {
            lbw_max = { name: lbw_student.name, total: lbw_total };
        }
        if (lbw_min === null || lbw_total < lbw_min.total) {
            lbw_min = { name: lbw_student.name, total: lbw_total };
        }
    });
    return {
        count: lbw_students.length,
        avgTotal: lbw_sum / lbw_students.length,
        max: lbw_max,
        min: lbw_min
    };
}

// 计算每科的班级平均分，供表尾展示
function lbw_getSubjectAverages() {
    const lbw_sum = { chinese: 0, math: 0, english: 0 };
    lbw_students.forEach(function (lbw_student) {
        lbw_sum.chinese += lbw_student.chinese;
        lbw_sum.math += lbw_student.math;
        lbw_sum.english += lbw_student.english;
    });
    const lbw_count = lbw_students.length;
    return {
        chinese: lbw_sum.chinese / lbw_count,
        math: lbw_sum.math / lbw_count,
        english: lbw_sum.english / lbw_count
    };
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

// 渲染顶部四个概览数字
function lbw_renderOverview(lbw_stats) {
    document.getElementById('lbw_statCount').innerHTML = String(lbw_stats.count) + '<small>人</small>';
    document.getElementById('lbw_statAvg').innerHTML = lbw_stats.avgTotal.toFixed(1) + '<small>分</small>';
    document.getElementById('lbw_statMax').innerHTML = String(lbw_stats.max.total) + '<small>分</small>';
    document.getElementById('lbw_statMin').innerHTML = String(lbw_stats.min.total) + '<small>分</small>';
    document.getElementById('lbw_statMaxNote').textContent = '总分最高：' + lbw_stats.max.name;
    document.getElementById('lbw_statMinNote').textContent = '总分最低：' + lbw_stats.min.name;
}

// 渲染成绩表格主体
function lbw_renderTable() {
    const lbw_body = document.getElementById('lbw_scoreBody');
    lbw_body.textContent = '';
    lbw_students.forEach(function (lbw_student, lbw_index) {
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

// 渲染表尾的班级平均
function lbw_renderFoot(lbw_stats) {
    const lbw_subject = lbw_getSubjectAverages();
    document.getElementById('lbw_footChinese').textContent = lbw_subject.chinese.toFixed(1);
    document.getElementById('lbw_footMath').textContent = lbw_subject.math.toFixed(1);
    document.getElementById('lbw_footEnglish').textContent = lbw_subject.english.toFixed(1);
    document.getElementById('lbw_footTotal').textContent = lbw_stats.avgTotal.toFixed(1);
    document.getElementById('lbw_footAverage').textContent = (lbw_stats.avgTotal / 3).toFixed(1);
}

// 页面初始化：统计一次，渲染概览、表格与表尾
function lbw_init() {
    const lbw_stats = lbw_getClassStats();
    lbw_renderOverview(lbw_stats);
    lbw_renderTable();
    lbw_renderFoot(lbw_stats);
}

lbw_init();
