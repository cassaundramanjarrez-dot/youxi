import { readFileSync, statSync } from 'node:fs';

const requiredFiles = ['index.html', 'src/main.js', 'src/styles.css'];
const requiredText = ['安心药盒', '今日服药计划', '药盒连接', '设备事件流', '药盒连接用什么方式？', 'Wi‑Fi 药盒 + MQTT/HTTPS'];

for (const file of requiredFiles) {
  statSync(file);
}

const html = readFileSync('index.html', 'utf8');
for (const text of requiredText) {
  if (!html.includes(text)) {
    throw new Error(`index.html is missing required text: ${text}`);
  }
}

console.log('Static site files verified.');
