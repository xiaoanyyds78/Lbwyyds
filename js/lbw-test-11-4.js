// 课堂测试 11-4：汽车资讯新闻选项卡的可复用逻辑

// 选项卡按钮与新闻面板的集合
const lbw_tabs = Array.from(document.querySelectorAll("[data-lbw-tab]"));
const lbw_panels = Array.from(document.querySelectorAll(".lbw_panel"));

// 切换选项卡：先清除全部选中状态，再设置当前项，最后联动面板显示
function lbw_activateTab(lbw_name) {
    // 第一步：清除所有选项卡的选中状态，并隐藏全部面板
    lbw_tabs.forEach((lbw_tab) => {
        lbw_tab.setAttribute("aria-selected", "false");
        lbw_tab.tabIndex = -1;
    });
    lbw_panels.forEach((lbw_panel) => {
        lbw_panel.classList.remove("lbw_is-active");
        lbw_panel.hidden = true;
    });

    // 第二步：找到当前选项卡与对应面板
    const lbw_targetTab = lbw_tabs.find((lbw_tab) => lbw_tab.dataset.lbwTab === lbw_name);
    const lbw_targetPanel = document.getElementById("lbw_panel-" + lbw_name);
    if (!lbw_targetTab || !lbw_targetPanel) {
        return;
    }

    // 第三步：设置当前元素为选中状态，并显示对应面板
    lbw_targetTab.setAttribute("aria-selected", "true");
    lbw_targetTab.tabIndex = 0;
    lbw_targetPanel.classList.add("lbw_is-active");
    lbw_targetPanel.hidden = false;
}

// 点击选项卡：通过事件委托统一处理，后续新增栏目无需再绑定
function lbw_onTabClick(lbw_event) {
    const lbw_tab = lbw_event.target.closest("[data-lbw-tab]");
    if (!lbw_tab) {
        return;
    }
    lbw_activateTab(lbw_tab.dataset.lbwTab);
}

// 键盘左右键切换：焦点在选项卡上时按 ← → 循环切换
function lbw_onTabKeydown(lbw_event) {
    if (lbw_event.key !== "ArrowLeft" && lbw_event.key !== "ArrowRight") {
        return;
    }
    const lbw_tab = lbw_event.target.closest("[data-lbw-tab]");
    if (!lbw_tab) {
        return;
    }
    lbw_event.preventDefault();
    const lbw_index = lbw_tabs.indexOf(lbw_tab);
    const lbw_step = lbw_event.key === "ArrowRight" ? 1 : -1;
    const lbw_next = (lbw_index + lbw_step + lbw_tabs.length) % lbw_tabs.length;
    lbw_activateTab(lbw_tabs[lbw_next].dataset.lbwTab);
    lbw_tabs[lbw_next].focus();
}

// 初始化：绑定点击与键盘事件，并把默认栏目的 tabIndex 归零
function lbw_initTabs() {
    document.querySelector(".lbw_tabs").addEventListener("click", lbw_onTabClick);
    document.querySelector(".lbw_tabs").addEventListener("keydown", lbw_onTabKeydown);
    lbw_tabs.forEach((lbw_tab) => {
        lbw_tab.tabIndex = lbw_tab.getAttribute("aria-selected") === "true" ? 0 : -1;
    });
}

lbw_initTabs();
