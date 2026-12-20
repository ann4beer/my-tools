/**
 * 檔案功能：潮汐查詢獨立模組（預設竹圍彩虹橋、鳳鼻海灘，使用 Open-Meteo Marine API 免金鑰）。
 * 輸入：掛載容器 HTMLElement
 * 輸出：渲染潮汐卡片、高低潮估算與乾潮前 30 分鐘出發提示
 */
const TIDE_SPOTS = [
  { id: 'zhuwei', name: '桃園竹圍彩虹橋', lat: 25.118, lon: 121.239 },
  { id: 'fengbi', name: '鳳鼻海灘', lat: 24.922, lon: 120.971 },
];

async function fetchMarineTide(spot) {
  const url =
    `https://marine-api.open-meteo.com/v1/marine?latitude=${spot.lat}&longitude=${spot.lon}` +
    '&hourly=sea_level_height_msl&timezone=Asia%2FTaipei&forecast_days=2';

  const res = await fetch(url);
  if (!res.ok) throw new Error(`${spot.name} 潮位資料讀取失敗`);
  return res.json();
}

function extractExtrema(hourly, limit = 8) {
  const times = hourly?.time || [];
  const heights = hourly?.sea_level_height_msl || [];
  const events = [];

  for (let i = 1; i < heights.length - 1; i += 1) {
    const prev = heights[i - 1];
    const curr = heights[i];
    const next = heights[i + 1];
    if (prev == null || curr == null || next == null) continue;

    if (curr > prev && curr >= next) {
      events.push({ type: '滿潮', time: times[i], height: curr });
    } else if (curr < prev && curr <= next) {
      events.push({ type: '乾潮', time: times[i], height: curr });
    }
  }

  return events.slice(0, limit);
}

function formatDepartureMinus30m(isoTime) {
  const dt = new Date(isoTime);
  if (Number.isNaN(dt.getTime())) return '-';
  dt.setMinutes(dt.getMinutes() - 30);
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export async function mountTide(container) {
  if (!container) return;

  const section = document.createElement('section');
  section.className = 'tool-card tide-module';
  section.setAttribute('aria-label', '潮汐查詢');
  section.innerHTML = `
    <div class="tide-header">
      <div>
        <h2>潮汐查詢</h2>
        <p class="tide-note">資料來源：Open-Meteo Marine（純前端免金鑰；若需官方逐分潮表可後續接 CWA）</p>
      </div>
      <div class="tide-actions">
        <button type="button" class="btn-secondary is-active" data-spot="zhuwei">竹圍彩虹橋</button>
        <button type="button" class="btn-secondary" data-spot="fengbi">鳳鼻海灘</button>
        <button type="button" class="btn-primary" id="tideRefresh">重新整理</button>
      </div>
    </div>
    <div id="tideSummary" class="tide-summary">載入潮汐資料中...</div>
    <div id="tideTableWrap"></div>
  `;
  container.appendChild(section);

  const summaryEl = section.querySelector('#tideSummary');
  const tableWrap = section.querySelector('#tideTableWrap');
  const refreshBtn = section.querySelector('#tideRefresh');
  const spotButtons = [...section.querySelectorAll('[data-spot]')];

  let activeSpotId = 'zhuwei';
  const cache = new Map();

  const renderSpot = (spotId) => {
    const spot = TIDE_SPOTS.find((s) => s.id === spotId);
    const raw = cache.get(spotId);
    if (!spot || !raw?.hourly) return;

    const events = extractExtrema(raw.hourly, 8);
    const heights = (raw.hourly.sea_level_height_msl || []).slice(0, 24).filter((v) => v != null);
    const rangeM = heights.length ? (Math.max(...heights) - Math.min(...heights)).toFixed(2) : '-';
    const nextLow = events.find((e) => e.type === '乾潮');

    summaryEl.innerHTML = `
      <span><strong>${spot.name}</strong></span>
      <span>24h 潮差估算：<strong>${rangeM} m</strong></span>
      <span>下次乾潮前 30 分鐘出發：<strong>${nextLow ? formatDepartureMinus30m(nextLow.time) : '-'}</strong></span>
    `;

    const rows = events
      .map((ev) => {
        const label = ev.time.replace('T', ' ').slice(5, 16);
        const depart = ev.type === '乾潮' ? formatDepartureMinus30m(ev.time) : '—';
        return `
          <tr>
            <td>${label}</td>
            <td>${ev.type}</td>
            <td>${ev.height.toFixed(2)} m</td>
            <td>${depart}</td>
          </tr>
        `;
      })
      .join('');

    tableWrap.innerHTML = `
      <table class="tide-table">
        <thead>
          <tr><th>時間</th><th>潮別</th><th>潮位</th><th>乾潮前 30 分鐘</th></tr>
        </thead>
        <tbody>${rows || '<tr><td colspan="4">暫無高低潮節點</td></tr>'}</tbody>
      </table>
    `;
  };

  const loadTide = async () => {
    refreshBtn.disabled = true;
    try {
      const entries = await Promise.all(
        TIDE_SPOTS.map(async (spot) => [spot.id, await fetchMarineTide(spot)])
      );
      entries.forEach(([id, data]) => cache.set(id, data));
      renderSpot(activeSpotId);
    } catch (err) {
      summaryEl.textContent = `讀取失敗：${err.message}`;
    } finally {
      refreshBtn.disabled = false;
    }
  };

  spotButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSpotId = btn.dataset.spot;
      spotButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderSpot(activeSpotId);
    });
  });

  refreshBtn.addEventListener('click', loadTide);
  loadTide();
}