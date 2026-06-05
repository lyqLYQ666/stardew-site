/* =========================
   获取元素
========================= */
const sliderTrack =
  document.getElementById("sliderTrack");

const slidePrev =
  document.getElementById("slidePrev");

const slideNext =
  document.getElementById("slideNext");

/* =========================
   当前页
========================= */
let currentSlide = 0;

/* =========================
   总页数
========================= */
const totalSlides = 3;

/* =========================
   更新滑块位置
========================= */
function updateSlider() {

  sliderTrack.style.transform =
    `translateX(-${currentSlide * 100}%)`;
}

/* =========================
   下一页
========================= */
function nextSlide() {

  currentSlide++;

  /* AI：最后一页后回到第一页 */
  if (currentSlide >= totalSlides) {
    currentSlide = 0;
  }

  updateSlider();
}

/* =========================
   上一页
========================= */
function prevSlide() {

  currentSlide--;

  /* AI：第一页往左回到最后一页 */
  if (currentSlide < 0) {
    currentSlide = totalSlides - 1;
  }

  updateSlider();
}

/* =========================
   点击右边箭头
========================= */
slideNext.addEventListener(
  "click",
  nextSlide
);

/* =========================
   点击左边箭头
========================= */
slidePrev.addEventListener(
  "click",
  prevSlide
);
