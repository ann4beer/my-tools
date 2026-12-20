/**
 * 檔案功能：比價清單與閱讀器收藏獨立模組（使用 localStorage 自動保存）。
 * 特色：支援記錄目標價、目前查價、以及「入手價與入手日期」；自動計算差額與達標狀態。
 */
const MODEL_SUGGESTIONS = [
  'Kindle Scribe Colorsoft',
  'Kindle 2026 32GB 冰川藍',
  'Kindle Oasis 2',
  'BOOX Note Max',
  'Supernote A5 X2 Manta',
  'Kobo Clara Colour',
  'Viwoods AiPaper Mini',
  'Viwoods Ai Reader 彩茉莉',
  '墨案 Pantone 6',
  '墨案 Mini Plus 2',
];

function findModelMatches(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  return MODEL_SUGGESTIONS.filter((name) => {
    const lower = name.toLowerCase();
    return tokens.every((t) => lower.includes(t));
  });
}
const PRICE_STORAGE_KEY = 'my-tools-kindle-prices';
const COLLECTION_STORAGE_KEY = 'my-tools-ereader-collection';

const DEFAULT_COLLECTION = [
  { id: 'c-1', brand: 'Supernote', model: 'A5 X2 Manta', size: '10.7"', status: '主力使用', note: '筆記與 PDF 模板' },
  { id: 'c-2', brand: 'BOOX', model: 'Note Max', size: '13.3"', status: '主力使用', note: '大螢幕閱讀' },
  { id: 'c-3', brand: 'Kindle', model: 'Scribe Colorsoft', size: '10.2"', status: '輪替使用', note: '彩色筆記' },
  { id: 'c-4', brand: 'Kobo', model: 'Clara Colour', size: '6"', status: '隨身通勤', note: '輕巧彩屏' },
];

function loadList(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function mountEreader(container) {
  if (!container) return;

  let priceList = loadList(PRICE_STORAGE_KEY, []);
  let collectionList = loadList(COLLECTION_STORAGE_KEY, DEFAULT_COLLECTION);

  const section = document.createElement('section');
  section.className = 'tool-card ereader-module';
  section.setAttribute('aria-label', '比價清單與閱讀器收藏紀錄');
  section.innerHTML = `
    <div class="ereader-header">
      <div>
        <h2>比價清單與閱讀器收藏</h2>
        <p class="ereader-note">純前端 localStorage 自動存檔；可記錄目標價、目前查價與實際「入手價 / 入手日期」。</p>
      </div>
      <div class="ereader-tabs">
        <button type="button" class="btn-secondary is-active" data-tab="price">比價清單</button>
        <button type="button" class="btn-secondary" data-tab="collection">閱讀器收藏</button>
      </div>
    </div>

    <div id="tabPrice" class="ereader-panel">
      <form id="priceForm" class="ereader-form">
        <input 
          type="text"
          id="pName"
          list="ereaderSuggestions"
          placeholder="品項名稱（例：Kindle Scribe Colorsoft）"
          required
        />
        <datalist id="ereaderSuggestions">
          ${MODEL_SUGGESTIONS.map((m) => `<option value="${m}"></option>`).join('')}
        </datalist>
        <div id="pNameHint" class="ereader-hint" hidden></div>
        <input type="number" id="pTarget" placeholder="目標價（可先填0）" min="0" step="1" />
        <input type="number" id="pCurrent" placeholder="目前查價（未查可留空）" min="0" step="1" />
        <input type="text" id="pCurrency" value="TWD" placeholder="幣別" />
        <input type="number" id="pBoughtPrice" placeholder="入手價（選填）" min="0" step="1" />
        <input type="date" id="pBoughtDate" title="入手日期（選填）" />
        <input type="text" id="pNote" placeholder="備註（選填，如通路/優惠）" />
        <button type="submit" class="btn-primary">新增比價</button>
      </form>
      <div class="ereader-table-wrap">
        <table class="ereader-table">
          <thead>
            <tr>
              <th>品項</th>
              <th>目標價</th>
              <th>目前查價</th>
              <th>入手價 / 日期</th>
              <th>狀態 / 差額</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody id="priceTbody"></tbody>
        </table>
      </div>
    </div>

    <div id="tabCollection" class="ereader-panel" hidden>
      <form id="collectionForm" class="ereader-form">
        <input type="text" id="cBrand" placeholder="品牌（例：Kindle / BOOX）" required />
        <input type="text" id="cModel" placeholder="型號" required />
        <input type="text" id="cSize" placeholder="尺寸（例：7\"）" />
        <select id="cStatus">
          <option value="主力使用">主力使用</option>
          <option value="輪替使用">輪替使用</option>
          <option value="隨身通勤">隨身通勤</option>
          <option value="收藏備用">收藏備用</option>
          <option value="已售出">已售出</option>
        </select>
        <input type="text" id="cNote" placeholder="備註（選填）" />
        <button type="submit" class="btn-primary">新增收藏</button>
      </form>
      <div class="ereader-summary" id="collectionSummary"></div>
      <div class="ereader-table-wrap">
        <table class="ereader-table">
          <thead>
            <tr>
              <th>品牌</th>
              <th>型號</th>
              <th>尺寸</th>
              <th>狀態</th>
              <th>備註</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody id="collectionTbody"></tbody>
        </table>
      </div>
    </div>
  `;
  container.appendChild(section);

  const tabBtns = [...section.querySelectorAll('[data-tab]')];
  const tabPrice = section.querySelector('#tabPrice');
  const tabCollection = section.querySelector('#tabCollection');

  const priceForm = section.querySelector('#priceForm');
  const priceTbody = section.querySelector('#priceTbody');

  const collectionForm = section.querySelector('#collectionForm');
  const collectionSummary = section.querySelector('#collectionSummary');
  const collectionTbody = section.querySelector('#collectionTbody');

  const renderPrices = () => {
    priceTbody.innerHTML = priceList
      .map((item) => {
        const hasBought = item.boughtPrice !== undefined && item.boughtPrice !== null && item.boughtPrice !== '';
        const compareBase = hasBought ? Number(item.boughtPrice) : Number(item.currentPrice);
        const diff = compareBase - Number(item.targetPrice);

        let badgeClass = 'is-wait';
        let statusText = '';
        if (hasBought) {
          badgeClass = diff <= 0 ? 'is-hit' : 'is-bought';
          statusText = diff <= 0
            ? `已入手（省 ${Math.abs(diff).toLocaleString()}）`
            : `已入手（高 ${diff.toLocaleString()}）`;
        } else if (diff <= 0) {
          badgeClass = 'is-hit';
          statusText = `已達標（低 ${Math.abs(diff).toLocaleString()}）`;
        } else {
          badgeClass = 'is-wait';
          statusText = `高出目標 ${diff.toLocaleString()}`;
        }

        const boughtHtml = hasBought
          ? `<div><strong>${item.currency} ${Number(item.boughtPrice).toLocaleString()}</strong></div>
             <div class="ereader-sub">${item.boughtDate || '未填日期'}</div>`
          : '<span class="ereader-sub">尚未入手</span>';

        return `
          <tr>
            <td>
              <strong>${item.name}</strong>
              ${item.note ? `<div class="ereader-sub">${item.note}</div>` : ''}
            </td>
            <td>${item.currency} ${Number(item.targetPrice).toLocaleString()}</td>
            <td>${item.currency} ${Number(item.currentPrice).toLocaleString()}</td>
            <td>${boughtHtml}</td>
            <td>
              <span class="ereader-badge ${badgeClass}">${statusText}</span>
            </td>
            <td class="ereader-row-actions">
              <button type="button" class="btn-secondary btn-sm" data-set-bought="${item.id}">記入手價</button>
              <button type="button" class="btn-secondary btn-sm" data-update-price="${item.id}">改查價</button>
              <button type="button" class="btn-secondary btn-sm" data-del-price="${item.id}">刪除</button>
            </td>
          </tr>
        `;
      })
      .join('') || '<tr><td colspan="6">尚無比價品項，請從上方新增</td></tr>';
  };

  const renderCollection = () => {
    collectionSummary.textContent = `目前共收藏 ${collectionList.length} 台閱讀器`;
    collectionTbody.innerHTML = collectionList
      .map(
        (item) => `
          <tr>
            <td>${item.brand}</td>
            <td><strong>${item.model}</strong></td>
            <td>${item.size || '—'}</td>
            <td><span class="ereader-badge">${item.status}</span></td>
            <td>${item.note || '—'}</td>
            <td class="ereader-row-actions">
              <button type="button" class="btn-secondary btn-sm" data-del-col="${item.id}">刪除</button>
            </td>
          </tr>
        `
      )
      .join('') || '<tr><td colspan="6">尚無收藏紀錄</td></tr>';
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      tabPrice.hidden = target !== 'price';
      tabCollection.hidden = target !== 'collection';
    });
  });

  const pNameInput = section.querySelector('#pName');
const pNameHint = section.querySelector('#pNameHint');

const updateNameHint = () => {
  const matches = findModelMatches(pNameInput.value);
  const exact = MODEL_SUGGESTIONS.some(
    (m) => m.toLowerCase() === pNameInput.value.trim().toLowerCase()
  );

  if (!pNameInput.value.trim() || exact || matches.length === 0) {
    pNameHint.hidden = true;
    pNameHint.innerHTML = '';
    return;
  }

  const topMatch = matches[0];
  pNameHint.hidden = false;
  pNameHint.innerHTML = `
    <span>可能是：<strong>${topMatch}</strong></span>
    <button type="button" class="btn-secondary btn-sm" id="applyModelHint">套用</button>
  `;
  pNameHint.querySelector('#applyModelHint')?.addEventListener('click', () => {
    pNameInput.value = topMatch;
    updateNameHint();
    pNameInput.focus();
  });
};

pNameInput.addEventListener('input', updateNameHint);

  priceForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const boughtPriceRaw = section.querySelector('#pBoughtPrice').value.trim();
    const boughtDateRaw = section.querySelector('#pBoughtDate').value.trim();

    const newItem = {
      id: `p-${Date.now()}`,
      name: section.querySelector('#pName').value.trim(),
      targetPrice: Number(section.querySelector('#pTarget').value),
      currentPrice: Number(section.querySelector('#pCurrent').value),
      currency: section.querySelector('#pCurrency').value.trim() || 'TWD',
      boughtPrice: boughtPriceRaw !== '' ? Number(boughtPriceRaw) : null,
      boughtDate: boughtPriceRaw !== '' ? (boughtDateRaw || getTodayStr()) : '',
      note: section.querySelector('#pNote').value.trim(),
    };
    if (!newItem.name) return;
    priceList.unshift(newItem);
    saveList(PRICE_STORAGE_KEY, priceList);
    priceForm.reset();
    section.querySelector('#pCurrency').value = 'TWD';
    renderPrices();
  });

  priceTbody.addEventListener('click', (e) => {
    const setBoughtId = e.target.dataset.setBought;
    const updateId = e.target.dataset.updatePrice;
    const delId = e.target.dataset.delPrice;

    if (setBoughtId) {
      const item = priceList.find((p) => p.id === setBoughtId);
      if (!item) return;
      const defaultPrice = item.boughtPrice ?? item.currentPrice;
      const nextPrice = window.prompt(`記錄「${item.name}」實際入手價（${item.currency}）：`, defaultPrice);
      if (nextPrice === null || nextPrice.trim() === '' || Number.isNaN(Number(nextPrice))) return;

      const defaultDate = item.boughtDate || getTodayStr();
      const nextDate = window.prompt(`記錄「${item.name}」入手日期（YYYY-MM-DD）：`, defaultDate);
      if (nextDate === null) return;

      item.boughtPrice = Number(nextPrice);
      item.boughtDate = nextDate.trim() || getTodayStr();
      saveList(PRICE_STORAGE_KEY, priceList);
      renderPrices();
    }

    if (updateId) {
      const item = priceList.find((p) => p.id === updateId);
      if (!item) return;
      const next = window.prompt(`更新「${item.name}」目前查價（${item.currency}）：`, item.currentPrice);
      if (next === null || next.trim() === '' || Number.isNaN(Number(next))) return;
      item.currentPrice = Number(next);
      saveList(PRICE_STORAGE_KEY, priceList);
      renderPrices();
    }

    if (delId) {
      priceList = priceList.filter((p) => p.id !== delId);
      saveList(PRICE_STORAGE_KEY, priceList);
      renderPrices();
    }
  });

  collectionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newItem = {
      id: `c-${Date.now()}`,
      brand: section.querySelector('#cBrand').value.trim(),
      model: section.querySelector('#cModel').value.trim(),
      size: section.querySelector('#cSize').value.trim(),
      status: section.querySelector('#cStatus').value,
      note: section.querySelector('#cNote').value.trim(),
    };
    if (!newItem.brand || !newItem.model) return;
    collectionList.unshift(newItem);
    saveList(COLLECTION_STORAGE_KEY, collectionList);
    collectionForm.reset();
    renderCollection();
  });

  collectionTbody.addEventListener('click', (e) => {
    const delId = e.target.dataset.delCol;
    if (!delId) return;
    collectionList = collectionList.filter((c) => c.id !== delId);
    saveList(COLLECTION_STORAGE_KEY, collectionList);
    renderCollection();
  });

  renderPrices();
  renderCollection();
}