/* =========================
   获取页面元素
   这些 id 必须和 map.html 里面保持一致
========================= */
const interactiveMap = document.getElementById("interactiveMap");
const mapCoordinatePanel = document.getElementById("mapCoordinatePanel");
const previewHotspot = document.getElementById("previewHotspot");

const mapInfoTitle = document.getElementById("mapInfoTitle");
const mapInfoText = document.getElementById("mapInfoText");

const mapModalMask = document.getElementById("mapModalMask");
const mapModalClose = document.getElementById("mapModalClose");
const mapModalTitle = document.getElementById("mapModalTitle");
const mapModalText = document.getElementById("mapModalText");

/* =========================
   工具函数：计算鼠标在地图中的百分比坐标

   leftPercent:
   鼠标距离地图左边的百分比

   topPercent:
   鼠标距离地图顶部的百分比
========================= */
function getMapPercentPosition(event) {
  const mapRect = interactiveMap.getBoundingClientRect();

  const x = event.clientX - mapRect.left;
  const y = event.clientY - mapRect.top;

  const leftPercent = (x / mapRect.width) * 100;
  const topPercent = (y / mapRect.height) * 100;

  return {
    left: leftPercent,
    top: topPercent
  };
}

/* =========================
   工具函数：格式化坐标文本

   输出效果：
   left: 43.25%; top: 52.18%;
========================= */
function formatCoordinateText(position) {
  return `left: ${position.left.toFixed(2)}%; top: ${position.top.toFixed(2)}%;`;
}

/* =========================
   工具函数：复制文字到剪贴板

   作用：
   点击地图空白处时，自动复制坐标
========================= */
function copyTextToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text);
    return;
  }

  /* 备用复制方法：
     有些浏览器或本地文件环境可能不支持 navigator.clipboard */
  const tempInput = document.createElement("textarea");
  tempInput.value = text;
  document.body.appendChild(tempInput);
  tempInput.select();
  document.execCommand("copy");
  document.body.removeChild(tempInput);
}

/* =========================
   鼠标移动事件
   作用：
   鼠标在地图上移动时，实时显示当前坐标
========================= */
interactiveMap.addEventListener("mousemove", function (event) {
  const position = getMapPercentPosition(event);
  const coordinateText = formatCoordinateText(position);

  mapCoordinatePanel.textContent = coordinateText;
});

/* =========================
   点击地图事件
   作用：
   1. 点击点位：打开地点弹窗
   2. 点击空白地图：复制当前坐标
========================= */
interactiveMap.addEventListener("click", function (event) {
  const clickedHotspot = event.target.closest(".map-hotspot");

  /* =========================
     情况 1：点击的是地图点位
     显示地点信息
  ========================== */
  if (clickedHotspot) {
    const title = clickedHotspot.dataset.title;
    const text = clickedHotspot.dataset.text;

    mapInfoTitle.textContent = title;
    mapInfoText.textContent = text;

    mapModalTitle.textContent = title;
    mapModalText.textContent = text;
    mapModalMask.classList.add("show");

    return;
  }

  /* =========================
     情况 2：点击的是地图空白区域
     复制当前位置坐标
  ========================== */
  const position = getMapPercentPosition(event);
  const coordinateText = formatCoordinateText(position);

  copyTextToClipboard(coordinateText);

  /* 显示复制成功提示 */
  mapCoordinatePanel.textContent = `已复制：${coordinateText}`;

  /* 移动临时点位到点击位置 */
  previewHotspot.style.left = `${position.left}%`;
  previewHotspot.style.top = `${position.top}%`;
  previewHotspot.classList.add("show");
});

/* =========================
   关闭弹窗按钮
========================= */
mapModalClose.addEventListener("click", function () {
  mapModalMask.classList.remove("show");
});

/* =========================
   点击弹窗外部关闭弹窗
========================= */
mapModalMask.addEventListener("click", function (event) {
  if (event.target === mapModalMask) {
    mapModalMask.classList.remove("show");
  }
});

/* =========================
   按 ESC 键关闭弹窗
========================= */
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    mapModalMask.classList.remove("show");
  }
});
