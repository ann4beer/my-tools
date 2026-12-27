// 鹿角蕨寶寶造型設定檔（之後要換圖或改關卡對應，只改這裡即可）
window.PANTONE6_SKIN_CONFIG = {
  STORAGE_KEY: "mytools:pantone6-pet:skin:v1",
  // activeOverride 可選: "auto" | "idle" | "spring" | "summer" | "autumn" | "winter"
  activeOverride: "auto",
  skins: {
    idle: {
      label: "日常原裝",
      file: "pet-idle.jpeg",
      desc: "原本的鹿角蕨寶寶立繪"
    },
    spring: {
      label: "春日小園丁",
      file: "pet-spring.jpg",
      desc: "草帽與澆花壺的春天造型"
    },
    summer: {
      label: "夏日雨季",
      file: "pet-summer.jpg",
      desc: "荷葉傘與雨衣的雨季造型"
    },
    autumn: {
      label: "秋日豐收",
      file: "pet-autumn.jpg",
      desc: "圍巾與南瓜的秋日造型"
    },
    winter: {
      label: "聖誕冬日",
      file: "pet-winter.jpg",
      desc: "聖誕帽與紅披風的冬日套裝"
    }
  },
  stageMap: {
    1: "spring",
    2: "summer",
    3: "autumn",
    4: "winter"
  },
  chapterMap: {
    "chapter_chalk.html": "winter"
  }
};

window.Pantone6Skin = (function () {
  const cfg = window.PANTONE6_SKIN_CONFIG;

  function getSavedOverride() {
    try {
      const saved = localStorage.getItem(cfg.STORAGE_KEY);
      if (saved && (saved === "auto" || cfg.skins[saved])) return saved;
    } catch (e) {}
    return cfg.activeOverride || "auto";
  }

  function setSavedOverride(mode) {
    try {
      localStorage.setItem(cfg.STORAGE_KEY, mode);
    } catch (e) {}
  }

  function getSeasonByMonth(month) {
    if (month >= 3 && month <= 5) return "spring";
    if (month >= 6 && month <= 8) return "summer";
    if (month >= 9 && month <= 10) return "autumn";
    return "winter";
  }

  function resolveSkinKey(options = {}) {
    const mode = options.forceMode || getSavedOverride();
    if (mode && mode !== "auto" && cfg.skins[mode]) return mode;
    if (options.chapter && cfg.chapterMap && cfg.chapterMap[options.chapter]) {
      return cfg.chapterMap[options.chapter];
    }
    if (options.stage && cfg.stageMap && cfg.stageMap[options.stage]) {
      return cfg.stageMap[options.stage];
    }
    const month = new Date().getMonth() + 1;
    return getSeasonByMonth(month);
  }

  function getSkinFile(options = {}) {
    const key = resolveSkinKey(options);
    return (cfg.skins[key] && cfg.skins[key].file) || "pet-idle.jpeg";
  }

  function applyToImg(imgEl, options = {}) {
    if (!imgEl) return;
    imgEl.src = getSkinFile(options);
  }

  return {
    cfg,
    getSavedOverride,
    setSavedOverride,
    resolveSkinKey,
    getSkinFile,
    applyToImg
  };
})();
