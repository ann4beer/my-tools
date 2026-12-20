/**
 * 檔案功能：主控入口，負責掛載夜間模式、番茄鐘、雙地天氣、HTML 片段預覽器、潮汐查詢與閱讀器模組。
 */
import { mountThemeToggle } from './theme.js';
import { mountPomodoro } from './pomodoro.js';
import { mountWeather } from './weather.js';
import { mountPreviewer } from './preview.js';
import { mountTide } from './tide.js';
import { mountEreader } from './ereader.js';

const appRoot = document.querySelector('#app');

if (appRoot) {
  appRoot.innerHTML = '';

  const topBar = document.createElement('div');
  topBar.className = 'top-toolbar';

  const pomoSlot = document.createElement('div');
  const weatherSlot = document.createElement('div');
  const previewSlot = document.createElement('div');
  const tideSlot = document.createElement('div');
  const ereaderSlot = document.createElement('div');

  appRoot.append(topBar, pomoSlot, weatherSlot, previewSlot, tideSlot, ereaderSlot);

  mountThemeToggle(topBar);
  mountPomodoro(pomoSlot);
  mountWeather(weatherSlot);
  mountPreviewer(previewSlot);
  mountTide(tideSlot);
  mountEreader(ereaderSlot);
}