const schedule = [
  { id: 1, time: '07:30', name: '降压药', dosage: '1 片', slot: 'A1', status: 'taken', takenAt: '07:34' },
  { id: 2, time: '12:30', name: '二甲双胍', dosage: '1 片', slot: 'B2', status: 'due', takenAt: null },
  { id: 3, time: '18:30', name: '护心胶囊', dosage: '2 粒', slot: 'C3', status: 'upcoming', takenAt: null },
  { id: 4, time: '21:00', name: '助眠药', dosage: '半片', slot: 'D4', status: 'upcoming', takenAt: null },
];

const statusText = {
  taken: '已服用',
  due: '待确认',
  missed: '疑似漏服',
  upcoming: '未开始',
};

const scheduleList = document.querySelector('#scheduleList');
const completionRate = document.querySelector('#completionRate');
const completionBar = document.querySelector('#completionBar');
const takenCount = document.querySelector('#takenCount');
const pendingCount = document.querySelector('#pendingCount');
const careAlert = document.querySelector('#careAlert');
const connectionToggle = document.querySelector('#connectionToggle');
const connectionText = document.querySelector('#connectionText');
const selectedChannelTitle = document.querySelector('#selectedChannelTitle');
const selectedChannelCopy = document.querySelector('#selectedChannelCopy');
const connectionCards = document.querySelectorAll('.connection-card');


const connectionCopy = {
  wifi: {
    title: 'Wi‑Fi 药盒 + MQTT/HTTPS',
    copy: '第一版前端按云端设备接入来设计：药盒上报开盖/关盖/格口/电量事件，后端判断是否按时服药，再推送给老人和家属。',
  },
  ble: {
    title: '蓝牙 BLE + 手机网关',
    copy: '适合低成本原型：药盒先连老人手机，手机负责同步云端；但要注意手机不在附近、系统杀后台或蓝牙断开时会影响实时性。',
  },
  cellular: {
    title: 'NB‑IoT/4G 药盒',
    copy: '适合更可靠的独立联网版本：药盒不依赖手机和家庭 Wi‑Fi，但需要考虑模组、电池、流量卡和运营维护成本。',
  },
};

function renderSchedule() {
  scheduleList.innerHTML = schedule
    .map((item) => {
      const actionButtons =
        item.status === 'taken'
          ? ''
          : `<div class="row-actions">
              <button type="button" data-action="taken" data-id="${item.id}">已服用</button>
              <button class="danger" type="button" data-action="missed" data-id="${item.id}">漏服</button>
            </div>`;

      return `<div class="medicine-row ${item.status}">
        <div class="time-block">
          <strong>${item.time}</strong>
          <span>${item.slot} 格口</span>
        </div>
        <div class="medicine-info">
          <b>${item.name}</b>
          <span>${item.dosage}${item.takenAt ? ` · ${item.takenAt} 已开盒` : ''}</span>
        </div>
        <span class="status-badge">${statusText[item.status]}</span>
        ${actionButtons}
      </div>`;
    })
    .join('');

  updateStats();
}

function updateStats() {
  const taken = schedule.filter((item) => item.status === 'taken').length;
  const pending = schedule.filter((item) => item.status === 'due' || item.status === 'missed').length;
  const rate = Math.round((taken / schedule.length) * 100);

  completionRate.textContent = `${rate}%`;
  completionBar.style.width = `${rate}%`;
  takenCount.textContent = `${taken}/${schedule.length}`;
  pendingCount.textContent = String(pending);
  careAlert.classList.toggle('hidden', !schedule.some((item) => item.status === 'missed'));
}

function currentTime() {
  return new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

scheduleList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const item = schedule.find((entry) => entry.id === Number(button.dataset.id));
  if (!item) return;

  if (button.dataset.action === 'taken') {
    item.status = 'taken';
    item.takenAt = currentTime();
  }

  if (button.dataset.action === 'missed') {
    item.status = 'missed';
    item.takenAt = null;
  }

  renderSchedule();
});

connectionToggle.addEventListener('click', () => {
  const isOnline = connectionToggle.classList.toggle('online');
  connectionToggle.classList.toggle('offline', !isOnline);
  connectionToggle.firstElementChild.textContent = isOnline ? '📶' : '🔵';
  connectionText.textContent = isOnline ? '智能药盒在线' : '等待重新连接';
});

connectionCards.forEach((card) => {
  card.addEventListener('click', () => {
    const channel = connectionCopy[card.dataset.channel];
    if (!channel) return;

    connectionCards.forEach((item) => item.classList.remove('recommended'));
    card.classList.add('recommended');
    selectedChannelTitle.textContent = channel.title;
    selectedChannelCopy.textContent = channel.copy;
  });
});

renderSchedule();
