/* =========================
   获取开幕式相关元素
   这些 id 要和 index.html 里面写的一样
========================= */
const opening = document.getElementById("opening");
const openingTitle = document.getElementById("openingTitle");
const openingSubtitle = document.getElementById("openingSubtitle");
const pullRing = document.getElementById("pullRing");
const ringText = document.getElementById("ringText");

/* =========================
   openingStep 用来记录开幕式进行到哪一步
   0 = 初始状态，只显示图片和拉环
   1 = 已经显示星空和欢迎文字
   2 = 已经进入主页
========================= */
let openingStep = 0;

/* =========================
   页面刚打开时禁止滚动
   因为开幕层还没结束
========================= */
document.body.style.overflow = "hidden";

/* =========================
   第一次点击触发
   作用：
   1. 图片渐隐
   2. 星空背景出现
   3. 欢迎文字放大出现
   4. 拉环按钮消失
========================= */
function showOpeningTitleStage() {
  opening.classList.add("stage-title");

  /* 这个文字虽然按钮会消失，
     但保留着也没问题，方便以后你想再用 */
  ringText.textContent = "再次点击进入主页";

  openingStep = 1;
}

/* =========================
   第二次点击触发
   作用：
   1. 整个开幕层淡出
   2. 恢复页面滚动
   3. 显示下面正式网页内容
========================= */
function enterWebsite() {
  opening.classList.add("hide");
  document.body.style.overflow = "auto";
  openingStep = 2;

  /* 动画结束后直接把 opening 从页面移除
     避免它还挡着下面内容 */
  setTimeout(function () {
    opening.style.display = "none";
  }, 1000);
}

/* =========================
   点击开幕层时的统一处理
========================= */
function handleOpeningClick() {
  if (openingStep === 0) {
    showOpeningTitleStage();
    return;
  }

  if (openingStep === 1) {
    enterWebsite();
  }
}

/* =========================
   点击拉环按钮
   第一次点击主要从这里触发
========================= */
pullRing.addEventListener("click", function (event) {
  /* 阻止事件冒泡，避免一次点击触发两次 */
  event.stopPropagation();
  handleOpeningClick();
});

/* =========================
   点击整个开幕层
   第一次可以点图片区域
   第二次也可以直接点任意位置进入主页
========================= */
opening.addEventListener("click", handleOpeningClick);
