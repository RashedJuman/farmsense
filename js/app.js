'use strict';

// ─── Data ───
const zones = [
  {
    id: 'A',
    name: 'Zone A', nameAr: 'المنطقة A',
    crop: 'Date Palms', cropAr: 'نخيل التمر',
    status: 'ok',
    moisture: 52, temp: 28.4, N: 18, P: 9, K: 14, health: 91,
    rec: 'Soil conditions are excellent. Continue current irrigation schedule. Consider a light potassium top-dress in 2 weeks to support fruit development.',
    recAr: 'أوضاع التربة ممتازة. استمر في جدول الري الحالي. فكر في إضافة جرعة خفيفة من البوتاسيوم خلال أسبوعين لدعم نمو الثمار.'
  },
  {
    id: 'B',
    name: 'Zone B', nameAr: 'المنطقة B',
    crop: 'Wheat', cropAr: 'قمح',
    status: 'warn',
    moisture: 18, temp: 30.1, N: 7, P: 4, K: 8, health: 61,
    rec: 'Soil moisture is critically low at 18%. Irrigate within 24 hours. Nitrogen levels are below optimal — schedule fertilizer application after irrigation.',
    recAr: 'رطوبة التربة منخفضة جداً عند 18٪. يجب الري خلال 24 ساعة. مستويات النيتروجين أقل من المثالية — جدول تطبيق السماد بعد الري.'
  },
  {
    id: 'C',
    name: 'Zone C', nameAr: 'المنطقة C',
    crop: 'Tomatoes', cropAr: 'طماطم',
    status: 'crit',
    moisture: 34, temp: 29.7, N: 12, P: 8, K: 10, health: 44,
    rec: 'Early blight detected with 87% confidence. Apply copper-based fungicide immediately. Remove and destroy any visibly infected leaves. Re-scan in 48 hours.',
    recAr: 'اكتُشفت اللفحة المبكرة بنسبة ثقة 87٪. ضع مبيد الفطريات النحاسي فوراً. أزل الأوراق المصابة بوضوح ودمرها. أعد الفحص بعد 48 ساعة.'
  },
  {
    id: 'D',
    name: 'Zone D', nameAr: 'المنطقة D',
    crop: 'Corn', cropAr: 'ذرة',
    status: 'ok',
    moisture: 46, temp: 27.9, N: 16, P: 11, K: 13, health: 83,
    rec: 'Growth conditions are good. Phosphorus is slightly above average — no need to add more. Monitor moisture over the next week as temperatures are expected to rise.',
    recAr: 'أحوال النمو جيدة. الفوسفور أعلى قليلاً من المتوسط — لا حاجة لإضافة المزيد. راقب الرطوبة خلال الأسبوع القادم مع توقع ارتفاع درجات الحرارة.'
  }
];

const alerts = [
  {
    type: 'disease',
    icon: 'ti-virus',
    color: '#b13a3a',
    titleEn: 'Early blight detected — Zone C',
    titleAr: 'اكتُشف مرض اللفحة المبكرة — منطقة C',
    subEn: 'Confidence: 87% — Treat within 48h with copper fungicide',
    subAr: 'الثقة: 87٪ — العلاج بمبيد الفطريات النحاسي خلال 48 ساعة',
    time: 'Today 09:14',
    notified: true
  },
  {
    type: 'warn',
    icon: 'ti-droplet-off',
    color: '#c47d2e',
    titleEn: 'Low moisture — Zone B',
    titleAr: 'رطوبة منخفضة — منطقة B',
    subEn: 'Soil moisture at 18% — irrigation recommended',
    subAr: 'رطوبة التربة 18٪ — يُنصح بالري',
    time: 'Today 07:32',
    notified: true
  },
  {
    type: 'ok',
    icon: 'ti-check',
    color: '#2b6e3c',
    titleEn: 'Zone A — all readings normal',
    titleAr: 'المنطقة A — جميع القراءات طبيعية',
    subEn: 'Soil, NPK, and temperature within range',
    subAr: 'التربة وNPK ودرجة الحرارة ضمن النطاق',
    time: 'Today 06:00',
    notified: false
  }
];

const trendData = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  labelsAr: ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'],
  datasets: [
    { label: 'Zone A', labelAr: 'منطقة A', color: '#2b6e3c', data: [55, 52, 54, 58, 53, 51, 52] },
    { label: 'Zone B', labelAr: 'منطقة B', color: '#c47d2e', data: [28, 24, 20, 18, 17, 19, 18] },
    { label: 'Zone C', labelAr: 'منطقة C', color: '#3a6ea5', data: [40, 38, 35, 37, 34, 35, 34] },
    { label: 'Zone D', labelAr: 'منطقة D', color: '#8b7355', data: [42, 45, 43, 47, 44, 45, 46] }
  ]
};

// ─── State ───
let lang = 'en';
let selectedZone = zones[0];
let chart = null;
let syncStart = Date.now();

// ─── Sign-In Flow ───
function handleSignIn(e) {
  if (e) e.preventDefault();
  const btn = document.getElementById('signin-btn');
  const btnText = btn.querySelector('.btn-text');
  
  btn.disabled = true;
  btn.classList.add('pulse');
  btnText.textContent = lang === 'ar' ? 'جاري الاتصال بالمزرعة...' : 'Connecting to farm...';
  
  setTimeout(() => {
    const signin = document.getElementById('signin-container');
    signin.style.opacity = '0';
    signin.style.visibility = 'hidden';
    
    setTimeout(() => {
      signin.style.display = 'none';
      
      const dash = document.getElementById('dashboard-container');
      dash.style.display = 'block';
      void dash.offsetWidth; // Force layout calculation
      dash.style.opacity = '1';
      
      syncStart = Date.now();
      updateSyncTimer();
      
      if (chart) {
        chart.resize();
        chart.update();
      }
    }, 500);
  }, 1500);
}

function handleSignOut(e) {
  if (e) e.preventDefault();
  
  const dash = document.getElementById('dashboard-container');
  dash.style.opacity = '0';
  
  setTimeout(() => {
    dash.style.display = 'none';
    
    const signin = document.getElementById('signin-container');
    signin.style.display = 'flex';
    void signin.offsetWidth;
    signin.style.opacity = '1';
    signin.style.visibility = 'visible';
    
    // Reset sign-in button
    const btn = document.getElementById('signin-btn');
    const btnText = btn.querySelector('.btn-text');
    btn.disabled = false;
    btn.classList.remove('pulse');
    btnText.textContent = lang === 'ar' ? 'تسجيل الدخول' : 'Sign in';
  }, 500);
}

// ─── Language Toggle ───
function setLang(l) {
  lang = l;
  document.documentElement.setAttribute('lang', l);
  document.documentElement.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
  
  // Update dashboard lang buttons
  document.getElementById('btn-en').classList.toggle('active', l === 'en');
  document.getElementById('btn-ar').classList.toggle('active', l === 'ar');
  
  // Update sign-in lang buttons
  document.getElementById('signin-btn-en').classList.toggle('active', l === 'en');
  document.getElementById('signin-btn-ar').classList.toggle('active', l === 'ar');

  // Translate all data-en / data-ar elements
  document.querySelectorAll('[data-en]').forEach(el => {
    el.textContent = l === 'ar' ? el.dataset.ar : el.dataset.en;
  });

  renderZones();
  renderDetail();
  renderAlerts();
  updateChart();
  updateSyncTimer();

  // Sign-in button text updates
  const signinBtn = document.getElementById('signin-btn');
  if (signinBtn) {
    const btnText = signinBtn.querySelector('.btn-text');
    if (signinBtn.disabled) {
      btnText.textContent = l === 'ar' ? 'جاري الاتصال بالمزرعة...' : 'Connecting to farm...';
    } else {
      btnText.textContent = l === 'ar' ? 'تسجيل الدخول' : 'Sign in';
    }
  }
}

// ─── Real-Time Sync Timer ───
function updateSyncTimer() {
  const diff = Math.floor((Date.now() - syncStart) / 1000);
  const min = Math.floor(diff / 60);
  const sec = diff % 60;
  const el = document.getElementById('sync-timer');
  if (el) {
    if (lang === 'ar') {
      el.textContent = `آخر مزامنة: منذ ${min} دقيقة و ${sec} ثانية`;
    } else {
      el.textContent = `last sync ${min} min ${sec} sec ago`;
    }
  }
}
setInterval(updateSyncTimer, 1000);

// ─── Zones Rendering ───
function statusBadge(z) {
  if (z.status === 'ok')   return { cls: 'badge-ok',   text: lang === 'ar' ? 'سليم'  : 'Healthy' };
  if (z.status === 'warn') return { cls: 'badge-warn', text: lang === 'ar' ? 'تحذير'  : 'Warning' };
  return                          { cls: 'badge-crit', text: lang === 'ar' ? 'حرج'    : 'Critical' };
}

function zoneColor(status) {
  return status === 'ok' ? 'var(--healthy)' : status === 'warn' ? 'var(--warning)' : 'var(--critical)';
}

function renderZones() {
  const el = document.getElementById('zone-list');
  el.innerHTML = zones.map(z => {
    const b = statusBadge(z);
    const name = lang === 'ar' ? z.nameAr : z.name;
    const crop = lang === 'ar' ? z.cropAr : z.crop;
    const chevron = lang === 'ar' ? 'ti-chevron-left' : 'ti-chevron-right';
    return `
      <div class="zone-item${z.id === selectedZone.id ? ' selected' : ''}" onclick="selectZone('${z.id}')">
        <div class="zone-left">
          <span class="zone-dot" style="background:${zoneColor(z.status)}"></span>
          <div>
            <div class="zone-name">${name}</div>
            <div class="zone-sub">${crop}</div>
          </div>
        </div>
        <div class="zone-right">
          <span class="status-badge ${b.cls}">${b.text}</span>
          <i class="ti ${chevron}" style="font-size:13px;color:#64748b" aria-hidden="true"></i>
        </div>
      </div>`;
  }).join('');
}

function selectZone(id) {
  selectedZone = zones.find(z => z.id === id);
  renderZones();
  renderDetail();
}

// ─── Detail Panel Rendering ───
function moistureColor(v) {
  return v < 25 ? '#b13a3a' : v < 40 ? '#c47d2e' : '#2b6e3c';
}
function healthColor(v) {
  return v < 50 ? '#b13a3a' : v < 75 ? '#c47d2e' : '#2b6e3c';
}

function renderDetail() {
  const z = selectedZone;
  const name = lang === 'ar' ? z.nameAr : z.name;
  const crop = lang === 'ar' ? z.cropAr : z.crop;
  const rec  = lang === 'ar' ? z.recAr  : z.rec;
  const mc   = moistureColor(z.moisture);
  const hc   = healthColor(z.health);

  const lMoisture = lang === 'ar' ? 'رطوبة التربة'  : 'Soil moisture';
  const lTemp     = lang === 'ar' ? 'درجة الحرارة' : 'Temperature';
  const lHealth   = lang === 'ar' ? 'صحة المحصول'  : 'Crop health';
  const lCrop     = lang === 'ar' ? 'المحصول: '    : 'Crop: ';
  const lAI       = lang === 'ar' ? 'توصيات الذكاء الاصطناعي' : 'AI Recommendation';

  document.getElementById('detail-title').textContent     = lang === 'ar' ? 'تفاصيل المنطقة' : 'Zone detail';
  document.getElementById('detail-crop-badge').textContent = crop;

  document.getElementById('detail-panel').innerHTML = `
    <div class="detail-panel">
      <div class="detail-header">
        <span class="zone-dot" style="background:${mc};width:12px;height:12px;"></span>
        <div>
          <div class="detail-title">${name}</div>
          <div class="detail-crop">${lCrop}${crop}</div>
        </div>
      </div>
      <div class="sensor-grid">
        <div class="sensor-item">
          <div class="sensor-val" style="color:${mc}">${z.moisture}%</div>
          <div class="sensor-unit">${lMoisture}</div>
          <div class="progress-bar"><div class="progress-fill" style="width:${z.moisture}%;background:${mc}"></div></div>
        </div>
        <div class="sensor-item">
          <div class="sensor-val" style="color:#c47d2e;">${z.temp}°C</div>
          <div class="sensor-unit">${lTemp}</div>
          <div class="progress-bar"><div class="progress-fill" style="width:${Math.round((z.temp/45)*100)}%;background:#c47d2e"></div></div>
        </div>
        <div class="sensor-item">
          <div class="sensor-val" style="color:${hc}">${z.health}%</div>
          <div class="sensor-unit">${lHealth}</div>
          <div class="progress-bar"><div class="progress-fill" style="width:${z.health}%;background:${hc}"></div></div>
        </div>
      </div>
      <div class="npk-row">
        <span class="npk-pill npk-n">N ${z.N}</span>
        <span class="npk-pill npk-p">P ${z.P}</span>
        <span class="npk-pill npk-k">K ${z.K}</span>
      </div>
      <div class="ai-box">
        <div class="ai-label">${lAI}</div>
        <div class="ai-text" style="${lang==='ar'?'direction:rtl;text-align:right':''}">${rec}</div>
      </div>
    </div>`;
}

// ─── Alerts & Disease Table Rendering ───
function renderAlerts() {
  const el = document.getElementById('alerts-list');
  const headers = lang === 'ar' ? {
    type: 'النوع',
    desc: 'التفاصيل ووصف التنبيه',
    status: 'الحالة',
    time: 'الوقت والإشعارات'
  } : {
    type: 'Type',
    desc: 'Description & Details',
    status: 'Status',
    time: 'Time & Notification'
  };
  
  let html = `
    <table class="alerts-table">
      <thead>
        <tr>
          <th>${headers.type}</th>
          <th>${headers.desc}</th>
          <th>${headers.status}</th>
          <th>${headers.time}</th>
        </tr>
      </thead>
      <tbody>
  `;
  
  html += alerts.map(a => {
    const title = lang === 'ar' ? a.titleAr : a.titleEn;
    const sub   = lang === 'ar' ? a.subAr   : a.subEn;
    
    let statusText = '';
    let statusClass = '';
    if (a.type === 'disease') {
      statusText = lang === 'ar' ? 'حرج' : 'Critical';
      statusClass = 'badge-crit';
    } else if (a.type === 'warn') {
      statusText = lang === 'ar' ? 'تحذير' : 'Warning';
      statusClass = 'badge-warn';
    } else {
      statusText = lang === 'ar' ? 'سليم' : 'Healthy';
      statusClass = 'badge-ok';
    }
    
    const typeLabel = a.type === 'disease' ? (lang === 'ar' ? 'مرض' : 'Disease') :
                      a.type === 'warn' ? (lang === 'ar' ? 'تحذير' : 'Warning') :
                      (lang === 'ar' ? 'سليم' : 'Status');
                      
    const pill = a.notified ? `<span class="farmer-notified">${lang === 'ar' ? 'تم إشعار المزارع' : 'Farmer notified'}</span>` : '';
    
    return `
      <tr>
        <td style="font-weight: 500;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <i class="ti ${a.icon}" style="color:${a.color}; font-size: 16px;" aria-hidden="true"></i>
            <span>${typeLabel}</span>
          </div>
        </td>
        <td>
          <div style="font-weight: 500; color: var(--gray-800);">${title}</div>
          <div style="font-size: 10px; color: var(--gray-500); margin-top: 2px;">${sub}</div>
        </td>
        <td>
          <span class="status-badge ${statusClass}">${statusText}</span>
        </td>
        <td>
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
            <span style="color: var(--gray-500); font-size: 11px;">${a.time}</span>
            ${pill}
          </div>
        </td>
      </tr>
    `;
  }).join('');
  
  html += `
      </tbody>
    </table>
  `;
  el.innerHTML = html;
}

// ─── Chart.js Representation ───
function buildChart() {
  const ctx = document.getElementById('trendChart').getContext('2d');
  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: lang === 'ar' ? trendData.labelsAr : trendData.labels,
      datasets: trendData.datasets.map(d => ({
        label: d.label,
        data: [...d.data],
        borderColor: d.color,
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        tension: 0.4,
        pointRadius: 2.5,
        pointHoverRadius: 4
      }))
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 10, family: 'Inter' }, color: '#737373' }
        },
        y: {
          grid: { color: '#dcdcdc' },
          ticks: { font: { size: 10, family: 'Inter' }, color: '#737373', callback: v => v + '%' },
          min: 0, max: 80
        }
      }
    }
  });

  const legend = document.getElementById('chart-legend');
  legend.innerHTML = trendData.datasets.map(d => `
    <span style="display: inline-flex; align-items: center; gap: 6px; margin-inline-end: 16px;">
      <span class="legend-dot" style="background:${d.color}; width: 12px; height: 4px; display: inline-block; border-radius: 2px;"></span>
      <span data-lbl="${d.label}" data-lbl-ar="${d.labelAr}" style="font-size: 11px; color: var(--gray-600);">${d.label}</span>
    </span>`).join('');
}

function updateChart() {
  if (!chart) return;
  chart.data.labels = lang === 'ar' ? trendData.labelsAr : trendData.labels;
  chart.update('none');
  document.querySelectorAll('[data-lbl]').forEach(el => {
    el.textContent = lang === 'ar' ? el.dataset.lblAr : el.dataset.lbl;
  });
}

// ─── Refresh Action (Data Simulation) ───
function refreshData() {
  // Trigger update flash animation on sensor/stats text
  document.querySelectorAll('.sensor-val, .stat-value').forEach(el => {
    el.classList.remove('flash-value');
    void el.offsetWidth; // force reflow to restart animation
    el.classList.add('flash-value');
  });

  zones.forEach(z => {
    z.moisture = Math.max(10, Math.min(80, +(z.moisture + (Math.random() * 5 - 2.5)).toFixed(1)));
    z.temp     = Math.max(20, Math.min(40, +(z.temp     + (Math.random() * 1.5 - 0.75)).toFixed(1)));
  });

  const avg = Math.round(zones.reduce((s, z) => s + z.moisture, 0) / zones.length);
  document.getElementById('avg-moisture').textContent = avg + '%';

  renderZones();
  renderDetail();

  // Reset Sync Timer
  syncStart = Date.now();
  updateSyncTimer();

  if (chart) {
    chart.data.datasets.forEach((ds) => {
      const last = ds.data[ds.data.length - 1];
      const next = Math.max(5, Math.min(80, Math.round(last + (Math.random() * 6 - 3))));
      ds.data = [...ds.data.slice(1), next];
    });
    chart.update();
  }
}

// ─── Init ───
document.addEventListener('DOMContentLoaded', () => {
  renderZones();
  renderDetail();
  renderAlerts();
  buildChart();
});
