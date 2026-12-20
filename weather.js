/**
 * 檔案功能：雙地天氣與一週天氣獨立模組（預設中壢、新北板橋，資料來源 Open-Meteo）。
 * 輸入：掛載容器 HTMLElement
 * 輸出：渲染雙地即時卡片與 7 天預報表格
 */
const LOCATIONS = [
  { id: 'zhongli', name: '中壢', lat: 24.956, lon: 121.225 },
  { id: 'banqiao', name: '新北板橋', lat: 25.014, lon: 121.463 },
];

const WEATHER_LABELS = {
0: '晴朗',
  1: '大致晴',
  2: '局部多雲',
  3: '陰天',
  45: '霧',
  51: '毛毛雨',
  53: '中度毛毛雨',
  55: '濃毛毛雨',
  61: '小雨',
  63: '中雨',
  80: '陣雨',
  82: '強陣雨',
  95: '雷雨',
};

async function fetchLocationWeather(loc) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}` +
    '&current=temperature_2m,weather_code,precipitation_probability' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
    '&timezone=Asia%2FTaipei';

  const res = await fetch(url);
  if (!res.ok) throw new Error(`${loc.name} 天氣讀取失敗`);
  return res.json();
}

export async function mountWeather(container) {
  if (!container) return;

  const section = document.createElement('section');
  section.className = 'tool-card weather-module';
  section.setAttribute('aria-label', '雙地天氣與一週天氣');
  section.innerHTML = `
    <div class="weather-header">
      <h2>雙地天氣與一週預報</h2>
      <div class="weather-tabs" role="tablist">
        <button type="button" class="btn-secondary is-active" data-loc="zhongli">中壢</button>
        <button type="button" class="btn-secondary" data-loc="banqiao">新北板橋</button>
        <button type="button" class="btn-primary" id="weatherRefresh">重新整理</button>
      </div>
    </div>
    <div class="weather-dual-grid" id="weatherDualGrid">
      <p class="weather-status">載入雙地天氣中...</p>
    </div>
    <div class="weather-weekly" id="weatherWeekly"></div>
  `;
  container.appendChild(section);

  const dualGrid = section.querySelector('#weatherDualGrid');
  const weeklyBox = section.querySelector('#weatherWeekly');
  const refreshBtn = section.querySelector('#weatherRefresh');
  const tabButtons = [...section.querySelectorAll('[data-loc]')];

  let activeLocId = 'zhongli';
  let cacheMap = new Map();

  const renderWeekly = (locId) => {
    const loc = LOCATIONS.find((item) => item.id === locId);
    const data = cacheMap.get(locId);
    if (!loc || !data?.daily) return;

    const { time, weather_code, temperature_2m_max, temperature_2m_min, precipitation_probability_max } = data.daily;
    const rows = time
      .map((dateStr, i) => {
        const desc = WEATHER_LABELS[weather_code[i]] || `代碼 ${weather_code[i]}`;
        const pop = precipitation_probability_max?.[i] ?? '-';
        return `
          <tr>
            <td>${dateStr.slice(5)}</td>
            <td>${desc}</td>
            <td>${Math.round(temperature_2m_min[i])}° / ${Math.round(temperature_2m_max[i])}°</td>
            <td>${pop}%</td>
          </tr>
        `;
      })
      .join('');

    weeklyBox.innerHTML = `
      <h3>${loc.name} 一週天氣</h3>
      <table class="weather-table">
        <thead>
          <tr><th>日期</th><th>天氣</th><th>低/高溫</th><th>降雨</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  };

  const renderAll = () => {
    dualGrid.innerHTML = LOCATIONS.map((loc) => {
      const data = cacheMap.get(loc.id);
      if (!data?.current) {
        return `<div class="weather-city-card"><strong>${loc.name}</strong><p>暫無資料</p></div>`;
      }
      const cur = data.current;
      const desc = WEATHER_LABELS[cur.weather_code] || `代碼 ${cur.weather_code}`;
      const pop = cur.precipitation_probability ?? '-';
      return `
        <div class="weather-city-card ${loc.id === activeLocId ? 'is-selected' : ''}">
          <div class="weather-city-top">
            <strong>${loc.name}</strong>
            <span>${desc}</span>
          </div>
          <div class="weather-temp">${Math.round(cur.temperature_2m)}°C</div>
          <div class="weather-meta">降雨機率 ${pop}%</div>
        </div>
      `;
    }).join('');
    renderWeekly(activeLocId);
  };

  const loadWeather = async () => {
    refreshBtn.disabled = true;
    try {
      const results = await Promise.all(
        LOCATIONS.map(async (loc) => [loc.id, await fetchLocationWeather(loc)])
      );
      cacheMap = new Map(results);
      renderAll();
    } catch (err) {
      dualGrid.innerHTML = `<p class="weather-status">讀取失敗：${err.message}</p>`;
    } finally {
      refreshBtn.disabled = false;
    }
  };

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeLocId = btn.dataset.loc;
      tabButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderAll();
    });
  });

  refreshBtn.addEventListener('click', loadWeather);
  loadWeather();
}