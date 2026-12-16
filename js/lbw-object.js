// JavaScript 对象页的交互逻辑：用按钮演示对象的增、改、删、遍历与序列化

// 当前演示的图书对象，重置时会用 lbw_createBook 重新生成
let lbw_book = lbw_createBook();
// 输出面板
const lbw_output = document.getElementById("lbw_output");

// 创建一个全新的图书对象：每次调用都返回独立对象，避免重置时残留旧属性
function lbw_createBook() {
    return {
        title: "骆驼祥子",
        author: "老舍",
        price: 32,
        // 方法：返回一句图书简介，this 指向调用者本身
        describe() {
            return `《${this.title}》· ${this.author} · ${this.price} 元`;
        }
    };
}

// 向输出面板追加一行文字，并自动滚动到底部
function lbw_log(lbw_text) {
    lbw_output.textContent += lbw_text + "\n";
    lbw_output.scrollTop = lbw_output.scrollHeight;
}

// 打印当前对象的全部键值（用 Object.entries 转成数组逐条输出）
function lbw_printObject(lbw_label) {
    lbw_log("—— " + lbw_label + " ——");
    const lbw_entries = Object.entries(lbw_book);
    if (lbw_entries.length === 0) {
        lbw_log("（空对象）");
        return;
    }
    lbw_entries.forEach(([lbw_key, lbw_value]) => {
        // 方法用 [Function] 标记，与普通属性区分
        const lbw_shown = typeof lbw_value === "function" ? "[Function]" : JSON.stringify(lbw_value);
        lbw_log(`${lbw_key}: ${lbw_shown}`);
    });
    lbw_log("当前共 " + lbw_entries.length + " 个属性");
}

// 新增 year 属性：演示“对象是动态的”，可随时加键
function lbw_addYear() {
    if ("year" in lbw_book) {
        lbw_log("year 已存在：" + lbw_book.year + "，不再重复新增");
        return;
    }
    lbw_book.year = 1936;
    lbw_log("新增属性 year = 1936");
    lbw_printObject("新增后");
}

// 修改 price：属性不存在时给出提示，避免写出 NaN
function lbw_updatePrice() {
    if (!("price" in lbw_book)) {
        lbw_log("price 不存在，请先重置对象或新增 price");
        return;
    }
    lbw_book.price = lbw_book.price + 4;
    lbw_log("price +4 → " + lbw_book.price);
    lbw_printObject("修改后");
}

// 删除 price 属性：演示 delete 只删属性，不影响其他键
function lbw_removePrice() {
    if (!("price" in lbw_book)) {
        lbw_log("price 已不存在");
        return;
    }
    delete lbw_book.price;
    lbw_log("已删除 price");
    lbw_printObject("删除后");
}

// 用 for...in 遍历键名，并同时打印对应值与方法调用结果
function lbw_iterate() {
    lbw_log("—— for...in 遍历 ——");
    const lbw_keys = [];
    for (const lbw_key in lbw_book) {
        lbw_keys.push(lbw_key);
        const lbw_value = lbw_book[lbw_key];
        lbw_log(`键名：${lbw_key}，值：${typeof lbw_value === "function" ? "[Function]" : lbw_value}`);
    }
    lbw_log("Object.keys 结果：" + JSON.stringify(lbw_keys));
    lbw_log("方法调用：describe() → " + lbw_book.describe());
}

// JSON.stringify 序列化：方法不会进入 JSON，可作为“发送给后端”的字符串
function lbw_toJson() {
    const lbw_text = JSON.stringify(lbw_book);
    lbw_log("—— JSON.stringify ——");
    lbw_log(lbw_text);
    lbw_log("长度：" + lbw_text.length + " 个字符（方法被忽略）");
}

// 重置演示对象：用工厂函数重新生成，输出面板同时清空
function lbw_reset() {
    lbw_book = lbw_createBook();
    lbw_output.textContent = "";
    lbw_log("已重置为初始对象");
    lbw_printObject("初始状态");
}

// 根据按钮上的 data-lbw-action 分发到对应处理函数
function lbw_handleAction(lbw_event) {
    const lbw_button = lbw_event.target.closest("[data-lbw-action]");
    if (!lbw_button) {
        return;
    }
    const lbw_action = lbw_button.dataset.lbwAction;
    const lbw_actions = {
        add: lbw_addYear,
        update: lbw_updatePrice,
        remove: lbw_removePrice,
        iterate: lbw_iterate,
        json: lbw_toJson,
        reset: lbw_reset
    };
    if (lbw_actions[lbw_action]) {
        lbw_actions[lbw_action]();
    }
}

// 页面初始化：绑定按钮事件并打印一次初始对象
function lbw_init() {
    document.addEventListener("click", lbw_handleAction);
    lbw_printObject("初始对象");
}

lbw_init();
