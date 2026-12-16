// JavaScript 函数页的交互逻辑：逐个调用页面里演示过的函数并在输出区打印结果

// 输出面板
const lbw_fnOutput = document.getElementById("lbw_fn-output");

// 函数声明：两数相加，演示“声明会提升”
function lbw_add(a, b) {
    return a + b;
}

// 默认参数：不传实参时使用“同学”
function lbw_greet(name = "同学") {
    return `你好，${name}`;
}

// 剩余参数：把任意个实参收成数组后求和
function lbw_sumAll(...nums) {
    return nums.reduce((lbw_total, lbw_n) => lbw_total + lbw_n, 0);
}

// 闭包工厂：返回一个持有独立 count 变量的函数
function lbw_createCounter() {
    let count = 0;
    return function () {
        count = count + 1;
        return count;
    };
}

// 页面共享的计数器实例：连续点击才会累加
const lbw_counter = lbw_createCounter();

// 向输出区追加一行文字并滚动到底部
function lbw_fnLog(lbw_text) {
    lbw_fnOutput.textContent += lbw_text + "\n";
    lbw_fnOutput.scrollTop = lbw_fnOutput.scrollHeight;
}

// 调用 lbw_add(3, 5) 并打印结果
function lbw_demoAdd() {
    lbw_fnLog(`lbw_add(3, 5) → ${lbw_add(3, 5)}`);
}

// 调用默认参数的 lbw_greet()，再对比传入姓名的情况
function lbw_demoGreet() {
    lbw_fnLog(`lbw_greet() → ${lbw_greet()}`);
    lbw_fnLog(`lbw_greet("柳博文") → ${lbw_greet("柳博文")}`);
}

// 调用剩余参数的 lbw_sumAll(1, 2, 3, 4)
function lbw_demoSumAll() {
    lbw_fnLog(`lbw_sumAll(1, 2, 3, 4) → ${lbw_sumAll(1, 2, 3, 4)}`);
}

// 调用一次闭包计数器，展示 count 在多次调用之间被保留
function lbw_demoCounter() {
    const lbw_value = lbw_counter();
    lbw_fnLog(`闭包计数器 → 第 ${lbw_value} 次调用`);
}

// 演示高阶函数：map 加分、filter 筛选及格、reduce 求总分
function lbw_demoHigher() {
    const lbw_scores = [72, 85, 91, 60];
    const lbw_bonus = lbw_scores.map((lbw_n) => lbw_n + 5);
    const lbw_pass = lbw_scores.filter((lbw_n) => lbw_n >= 80);
    const lbw_total = lbw_scores.reduce((lbw_sum, lbw_n) => lbw_sum + lbw_n, 0);
    lbw_fnLog(`原数组：${JSON.stringify(lbw_scores)}`);
    lbw_fnLog(`map(+5)：${JSON.stringify(lbw_bonus)}`);
    lbw_fnLog(`filter(≥80)：${JSON.stringify(lbw_pass)}`);
    lbw_fnLog(`reduce 求和：${lbw_total}`);
}

// 清空输出区
function lbw_clearOutput() {
    lbw_fnOutput.textContent = "";
}

// 根据按钮的 data-lbw-fn 分发到对应演示函数
function lbw_onFnClick(lbw_event) {
    const lbw_btn = lbw_event.target.closest("[data-lbw-fn]");
    if (!lbw_btn) {
        return;
    }
    const lbw_actions = {
        add: lbw_demoAdd,
        greet: lbw_demoGreet,
        sumAll: lbw_demoSumAll,
        counter: lbw_demoCounter,
        higher: lbw_demoHigher,
        clear: lbw_clearOutput
    };
    const lbw_action = lbw_actions[lbw_btn.dataset.lbwFn];
    if (lbw_action) {
        lbw_action();
    }
}

// 初始化：绑定一次点击委托，并打印欢迎行
function lbw_initFunctionPage() {
    document.addEventListener("click", lbw_onFnClick);
    lbw_fnLog("函数实验台已就绪：点击左侧按钮查看每个函数的返回值");
}

lbw_initFunctionPage();
