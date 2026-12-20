/**
 * 檔案功能：夜間模式切換與 localStorage 自動記憶模組。
 * 輸入：掛載容器 HTMLElement（預期為 header 內或 #app 上方）
 * 輸出：渲染切換按鈕，並自動套用與儲存 light / dark 偏好
 */
const STORAGE_KEY = 'my-tools-theme';

export function mountThemeToggle(container) {
  if (!container) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn-secondary theme-toggle-btn';

  const applyTheme = (theme) => {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    btn.textContent = isDark ? '切換亮色模式' : '切換夜間模式';
    localStorage.setItem(STORAGE_KEY, isDark ? 'dark' : 'light');
  };

  const savedTheme = localStorage.getItem(STORAGE_KEY) || 'light';
  applyTheme(savedTheme);

  btn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  container.appendChild(btn);
}