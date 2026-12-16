// Swiper 四个课堂任务的初始化：基础拖动、圆点箭头、自动播放、七种效果

// 任务一：最小实例，只开鼠标抓取光标
function lbw_initTask1() {
    return new Swiper("#lbw_sw1", {
        grabCursor: true,
        speed: 600
    });
}

// 任务二：循环 + 可点击分页器 + 左右箭头
function lbw_initTask2() {
    return new Swiper("#lbw_sw2", {
        loop: true,
        speed: 600,
        grabCursor: true,
        pagination: {
            el: "#lbw_pager2",
            clickable: true
        },
        navigation: {
            prevEl: "#lbw_prev2",
            nextEl: "#lbw_next2"
        }
    });
}

// 任务三：自动播放 2 秒，手动操作后继续播放，悬停暂停
function lbw_initTask3() {
    const lbw_swiper = new Swiper("#lbw_sw3", {
        loop: true,
        speed: 600,
        grabCursor: true,
        autoplay: {
            delay: 2000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true
        },
        pagination: {
            el: "#lbw_pager3",
            clickable: true
        }
    });

    // 状态文字随自动播放的暂停 / 恢复同步更新
    const lbw_stateText = document.getElementById("lbw_auto-state");
    lbw_swiper.on("autoplayPause", () => {
        lbw_stateText.textContent = "已暂停（鼠标悬停或手动操作）";
    });
    lbw_swiper.on("autoplayResume", () => {
        lbw_stateText.textContent = "自动播放中";
    });
    lbw_swiper.on("autoplayStop", () => {
        lbw_stateText.textContent = "自动播放已停止";
    });
    return lbw_swiper;
}

// 七种效果的额外参数：cube / coverflow / flip / cards / creative 各有独立配置
const lbw_effectOptions = {
    slide: () => ({}),
    fade: () => ({ fadeEffect: { crossFade: true } }),
    cube: () => ({
        cubeEffect: {
            shadow: true,
            slideShadows: true,
            shadowOffset: 20,
            shadowScale: 0.94
        }
    }),
    coverflow: () => ({
        coverflowEffect: {
            rotate: 40,
            stretch: 0,
            depth: 120,
            modifier: 1,
            slideShadows: true
        }
    }),
    flip: () => ({
        flipEffect: {
            slideShadows: true,
            limitRotation: true
        }
    }),
    cards: () => ({
        cardsEffect: {
            slideShadows: true,
            perSlideOffset: 8,
            perSlideRotate: 2
        }
    }),
    creative: () => ({
        creativeEffect: {
            limitProgress: 4,
            shadowPerProgress: true,
            prev: {
                translate: ["-22%", 0, -300],
                rotate: [0, 22, -2],
                opacity: 0.5,
                shadow: true
            },
            next: {
                translate: ["118%", 0, 120],
                rotate: [0, -22, 2],
                opacity: 0.9,
                shadow: true
            }
        }
    })
};

// 记录任务四当前的 Swiper 实例，切换效果时先销毁再重建
let lbw_sw4 = null;
let lbw_currentEffect = "slide";

// 按效果名重建任务四的实例：Swiper 的 effect 只能在初始化时指定
function lbw_applyEffect(lbw_name) {
    const lbw_config = {
        effect: lbw_name,
        loop: true,
        speed: 700,
        grabCursor: true,
        pagination: {
            el: "#lbw_pager4",
            clickable: true
        },
        navigation: {
            prevEl: "#lbw_prev4",
            nextEl: "#lbw_next4"
        }
    };
    // 合并该效果的专属参数
    Object.assign(lbw_config, lbw_effectOptions[lbw_name]());

    // 旧实例连同生成的结构一起销毁，避免 effect class 残留
    if (lbw_sw4) {
        lbw_sw4.destroy(true, true);
    }
    lbw_sw4 = new Swiper("#lbw_sw4", lbw_config);
    lbw_currentEffect = lbw_name;

    // 同步按钮选中态与状态文字
    document.querySelectorAll("[data-lbw-effect]").forEach((lbw_btn) => {
        lbw_btn.setAttribute("aria-pressed", lbw_btn.dataset.lbwEffect === lbw_name ? "true" : "false");
    });
    document.getElementById("lbw_effect-state").textContent = lbw_name;
}

// 效果按钮的点击委托：取 data-lbw-effect 并调用重建函数
function lbw_onEffectClick(lbw_event) {
    const lbw_btn = lbw_event.target.closest("[data-lbw-effect]");
    if (!lbw_btn) {
        return;
    }
    const lbw_name = lbw_btn.dataset.lbwEffect;
    if (lbw_name === lbw_currentEffect) {
        return;
    }
    lbw_applyEffect(lbw_name);
}

// 页面初始化：依次创建前三个任务，任务四默认 slide
function lbw_initSwiperTasks() {
    lbw_initTask1();
    lbw_initTask2();
    lbw_initTask3();
    lbw_applyEffect("slide");
    document.getElementById("lbw_effect-btns").addEventListener("click", lbw_onEffectClick);
}

lbw_initSwiperTasks();
