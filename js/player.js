/* =========================================================
  play.js
  页面命名：play
  HTML 文件：play.html
  CSS 文件：css/play.css

  区域命名和 CSS 保持一致：
  1. playAchievement：成就墙交互
  2. playMessage：留言墙保存
  3. playLike：点赞累计
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  initPlayAchievement();
  initPlayMessage();
  initPlayLike();
});

/* =========================================================
  playAchievement：玩家成就墙交互
  功能：
  1. 鼠标移入哪张图，哪张图浮起。
  2. 当前图出现淡黄色选中背景。
  3. 点击图片打开全屏预览。
  4. 点击弹窗空白处或关闭按钮退出。
========================================================= */

function initPlayAchievement() {
  const achievementCards = Array.from(
    document.querySelectorAll("[data-play-achievement-card]")
  );

  const achievementModal = document.querySelector("[data-play-achievement-modal]");
  const achievementModalImage = document.querySelector("[data-play-achievement-modal-image]");
  const achievementCloseButton = document.querySelector("[data-play-achievement-close]");

  if (
    achievementCards.length === 0 ||
    !achievementModal ||
    !achievementModalImage ||
    !achievementCloseButton
  ) {
    return;
  }

  const setActiveAchievementCard = (targetCard) => {
    achievementCards.forEach((card) => {
      card.classList.toggle("is-active", card === targetCard);
    });
  };

  const openAchievementModal = (imageSrc, imageAlt) => {
    achievementModalImage.src = imageSrc;
    achievementModalImage.alt = imageAlt;
    achievementModal.classList.add("is-open");
    achievementModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeAchievementModal = () => {
    achievementModal.classList.remove("is-open");
    achievementModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  achievementCards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      setActiveAchievementCard(card);
    });

    card.addEventListener("focus", () => {
      setActiveAchievementCard(card);
    });

    card.addEventListener("click", () => {
      const cardImage = card.querySelector("img");
      const fullImageSrc = card.dataset.fullImage || cardImage.src;
      const fullImageAlt = cardImage.alt || "成就大图预览";

      setActiveAchievementCard(card);
      openAchievementModal(fullImageSrc, fullImageAlt);
    });
  });

  achievementCloseButton.addEventListener("click", closeAchievementModal);

  achievementModal.addEventListener("click", (event) => {
    const clickedModalBackground = event.target === achievementModal;

    if (clickedModalBackground) {
      closeAchievementModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    const isEscape = event.key === "Escape";
    const modalIsOpen = achievementModal.classList.contains("is-open");

    if (isEscape && modalIsOpen) {
      closeAchievementModal();
    }
  });
}

/* =========================================================
  playMessage：可保存留言墙
  功能：
  1. 用户可以输入留言。
  2. 点击保存后，优先调用浏览器文件保存窗口。
  3. 不支持文件保存 API 时，自动下载 txt 文件。
  4. 同时保存最近 5 条留言到 localStorage。
========================================================= */

function initPlayMessage() {
  const messageTextarea = document.querySelector("[data-play-message-textarea]");
  const messageSaveButton = document.querySelector("[data-play-message-save]");
  const messageCount = document.querySelector("[data-play-message-count]");
  const messageStatus = document.querySelector("[data-play-message-status]");
  const messageHistory = document.querySelector("[data-play-message-history]");

  if (
    !messageTextarea ||
    !messageSaveButton ||
    !messageCount ||
    !messageStatus ||
    !messageHistory
  ) {
    return;
  }

  const storageKey = "stardewPlayMessages";
  const maxLength = Number(messageTextarea.getAttribute("maxlength")) || 300;

  const updateMessageCount = () => {
    const currentLength = messageTextarea.value.length;
    messageCount.textContent = `${currentLength} / ${maxLength}`;
  };

  const getStoredMessages = () => {
    const rawMessages = localStorage.getItem(storageKey);

    if (!rawMessages) {
      return [];
    }

    try {
      const parsedMessages = JSON.parse(rawMessages);
      return Array.isArray(parsedMessages) ? parsedMessages : [];
    } catch {
      return [];
    }
  };

  const saveMessageToLocalStorage = (messageText) => {
    const messages = getStoredMessages();

    const newMessage = {
      id: Date.now(),
      text: messageText,
      time: formatPlayMessageTime(new Date())
    };

    const nextMessages = [newMessage, ...messages].slice(0, 5);
    localStorage.setItem(storageKey, JSON.stringify(nextMessages));

    return nextMessages;
  };

  const renderMessageHistory = () => {
    const messages = getStoredMessages();

    messageHistory.innerHTML = "";

    if (messages.length === 0) {
      const emptyItem = document.createElement("li");
      emptyItem.className = "playMessage-historyItem";
      emptyItem.textContent = "还没有留言，快来写下第一条吧。";
      messageHistory.appendChild(emptyItem);
      return;
    }

    messages.forEach((message) => {
      const item = document.createElement("li");
      item.className = "playMessage-historyItem";

      const time = document.createElement("span");
      time.className = "playMessage-historyTime";
      time.textContent = message.time;

      const text = document.createElement("span");
      text.textContent = message.text;

      item.appendChild(time);
      item.appendChild(text);
      messageHistory.appendChild(item);
    });
  };

  const saveMessageAsTextFile = async (messageText) => {
    const fileContent = [
      "星露谷玩家页面留言",
      "====================",
      `保存时间：${formatPlayMessageTime(new Date())}`,
      "",
      messageText
    ].join("\n");

    const fileName = `stardew-play-message-${Date.now()}.txt`;
    const textBlob = new Blob([fileContent], {
      type: "text/plain;charset=utf-8"
    });

    if ("showSaveFilePicker" in window) {
      const fileHandle = await window.showSaveFilePicker({
        suggestedName: fileName,
        types: [
          {
            description: "文本文件",
            accept: {
              "text/plain": [".txt"]
            }
          }
        ]
      });

      const writableStream = await fileHandle.createWritable();
      await writableStream.write(textBlob);
      await writableStream.close();

      return "picker";
    }

    const downloadUrl = URL.createObjectURL(textBlob);
    const downloadLink = document.createElement("a");

    downloadLink.href = downloadUrl;
    downloadLink.download = fileName;
    downloadLink.style.display = "none";

    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();

    URL.revokeObjectURL(downloadUrl);

    return "download";
  };

  const handleSaveMessage = async () => {
    const messageText = messageTextarea.value.trim();

    if (messageText.length === 0) {
      messageStatus.textContent = "请先写一点留言内容，再点击保存。";
      messageTextarea.focus();
      return;
    }

    messageSaveButton.disabled = true;
    messageSaveButton.textContent = "保存中...";
    messageStatus.textContent = "正在准备保存留言……";

    saveMessageToLocalStorage(messageText);
    renderMessageHistory();

    try {
      const saveMode = await saveMessageAsTextFile(messageText);

      if (saveMode === "picker") {
        messageStatus.textContent = "留言已保存，浏览器已让你选择保存位置。";
      } else {
        messageStatus.textContent = "留言已保存，当前浏览器已自动下载 txt 文件。";
      }

      messageTextarea.value = "";
      updateMessageCount();
    } catch (error) {
      const userCancelled = error && error.name === "AbortError";

      if (userCancelled) {
        messageStatus.textContent = "你取消了文件保存，但留言已保存在当前浏览器记录里。";
      } else {
        messageStatus.textContent = "文件保存失败，但留言已保存在当前浏览器记录里。";
      }
    } finally {
      messageSaveButton.disabled = false;
      messageSaveButton.textContent = "保存";
    }
  };

  messageTextarea.addEventListener("input", updateMessageCount);
  messageSaveButton.addEventListener("click", handleSaveMessage);

  updateMessageCount();
  renderMessageHistory();
}

function formatPlayMessageTime(date) {
  const year = date.getFullYear();
  const month = padPlayTimeNumber(date.getMonth() + 1);
  const day = padPlayTimeNumber(date.getDate());
  const hour = padPlayTimeNumber(date.getHours());
  const minute = padPlayTimeNumber(date.getMinutes());

  return `${year}-${month}-${day} ${hour}:${minute}`;
}

function padPlayTimeNumber(value) {
  return String(value).padStart(2, "0");
}

/* =========================================================
  playLike：累计点赞
  功能：
  1. 点击赞图标，数字 +1。
  2. 数字保存在 localStorage。
  3. 刷新页面后仍然显示累计数量。
  4. 不限制点击次数，每次浏览都可以继续点。
========================================================= */

function initPlayLike() {
  const likeButton = document.querySelector("[data-play-like-button]");
  const likeCount = document.querySelector("[data-play-like-count]");

  if (!likeButton || !likeCount) {
    return;
  }

  const storageKey = "stardewPlayLikeCount";

  const getLikeCount = () => {
    const rawCount = localStorage.getItem(storageKey);
    const parsedCount = Number.parseInt(rawCount, 10);

    return Number.isNaN(parsedCount) ? 0 : parsedCount;
  };

  const setLikeCount = (nextCount) => {
    localStorage.setItem(storageKey, String(nextCount));
    likeCount.textContent = String(nextCount);
  };

  const playLikeAnimation = () => {
    likeButton.classList.remove("is-liked");
    void likeButton.offsetWidth;
    likeButton.classList.add("is-liked");
  };

  likeButton.addEventListener("click", () => {
    const nextCount = getLikeCount() + 1;
    setLikeCount(nextCount);
    playLikeAnimation();
  });

  setLikeCount(getLikeCount());
}
