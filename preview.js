/**
 * 檔案功能：HTML 片段預覽器獨立模組（左編輯區 + 右側 sandbox iframe 即時預覽）。
 * 輸入：掛載容器 HTMLElement
 * 輸出：渲染程式碼輸入框與安全預覽畫面
 */
const DEFAULT_SNIPPET = `<style>
  body { font-family: system-ui, sans-serif; padding: 16px; }
  .box { padding: 12px 16px; border-radius: 8px; background: #eff6ff; border: 1px solid #93c5fd; }
</style>
<div class="box">
  <h3>預覽成功！</h3>
  <p>在左邊修改 HTML / CSS，右邊就會即時更新。</p>
</div>`;

export function mountPreviewer(container) {
  if (!container) return;

  const section = document.createElement('section');
  section.className = 'tool-card preview-module';
  section.setAttribute('aria-label', 'HTML 片段預覽器');
  section.innerHTML = `
    <div class="preview-header">
      <h2>HTML 片段預覽器</h2>
      <div class="preview-actions">
        <button type="button" class="btn-primary" id="previewRun">執行預覽</button>
        <button type="button" class="btn-secondary" id="previewClear">清空</button>
      </div>
    </div>
    <div class="preview-grid">
      <textarea
        id="previewInput"
        class="preview-textarea"
        spellcheck="false"
        placeholder="在此貼上 HTML / CSS 片段..."
      ></textarea>
      <iframe
        id="previewFrame"
        class="preview-frame"
        title="HTML 預覽結果"
        sandbox="allow-scripts"
      ></iframe>
    </div>
  `;
  container.appendChild(section);

  const inputEl = section.querySelector('#previewInput');
  const frameEl = section.querySelector('#previewFrame');
  const runBtn = section.querySelector('#previewRun');
  const clearBtn = section.querySelector('#previewClear');

  const renderPreview = () => {
    frameEl.srcdoc = inputEl.value;
  };

  inputEl.value = DEFAULT_SNIPPET;
  renderPreview();

  let debounceId = null;
  inputEl.addEventListener('input', () => {
    clearTimeout(debounceId);
    debounceId = setTimeout(renderPreview, 250);
  });

  runBtn.addEventListener('click', renderPreview);
  clearBtn.addEventListener('click', () => {
    inputEl.value = '';
    renderPreview();
  });
}