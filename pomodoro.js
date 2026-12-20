/**
 * 檔案功能：番茄鐘獨立模組（25 分鐘專注 / 5 分鐘休息，支援開始、暫停、重設、切換模式）。
 * 輸入：掛載容器 HTMLElement
 * 輸出：渲染番茄鐘卡片並更新倒數顯示
 */
const WORK_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

export function mountPomodoro(container) {
  if (!container) return;

  let mode = 'work'; // 'work' | 'break'
  let remaining = WORK_SECONDS;
  let timerId = null;

  container.innerHTML = `
    <section class="tool-card" aria-label="番茄鐘">
      <div class="pomo-header">
        <span class="pomo-badge" id="pomoMode">專注模式</span>
        <span class="pomo-hint">25m / 5m</span>
      </div>
      <div class="pomo-time" id="pomoTime">25:00</div>
      <div class="pomo-actions">
        <button type="button" class="btn-primary" id="pomoToggle">開始</button>
        <button type="button" class="btn-secondary" id="pomoReset">重設</button>
        <button type="button" class="btn-secondary" id="pomoSwitch">切換休息/專注</button>
      </div>
    </section>
  `;

  const elMode = container.querySelector('#pomoMode');
  const elTime = container.querySelector('#pomoTime');
  const btnToggle = container.querySelector('#pomoToggle');
  const btnReset = container.querySelector('#pomoReset');
  const btnSwitch = container.querySelector('#pomoSwitch');

  const formatTime = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const stopTimer = () => {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  };

  const syncView = () => {
    elMode.textContent = mode === 'work' ? '專注模式' : '休息模式';
    elTime.textContent = formatTime(remaining);
    btnToggle.textContent = timerId !== null ? '暫停' : '開始';
  };

  btnToggle.addEventListener('click', () => {
    if (timerId !== null) {
      stopTimer();
      syncView();
      return;
    }
    timerId = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        mode = mode === 'work' ? 'break' : 'work';
        remaining = mode === 'work' ? WORK_SECONDS : BREAK_SECONDS;
        stopTimer();
      }
      syncView();
    }, 1000);
    syncView();
  });

  btnReset.addEventListener('click', () => {
    stopTimer();
    remaining = mode === 'work' ? WORK_SECONDS : BREAK_SECONDS;
    syncView();
  });

  btnSwitch.addEventListener('click', () => {
    stopTimer();
    mode = mode === 'work' ? 'break' : 'work';
    remaining = mode === 'work' ? WORK_SECONDS : BREAK_SECONDS;
    syncView();
  });

  syncView();
}