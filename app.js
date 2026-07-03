/* ═══════════════════════════════════════════
   CommunityOS — Application Logic
   ═══════════════════════════════════════════ */

'use strict';

// ══════════════════════════════════════
//  Screen Navigation
// ══════════════════════════════════════
function switchScreen(name) {
  // Deactivate all screens
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  // Activate target screen
  const screen = document.getElementById(`screen-${name}`);
  const navItem = document.getElementById(`nav-${name}`);

  if (screen) screen.classList.add('active');
  if (navItem) navItem.classList.add('active');

  // Update breadcrumb
  const labels = {
    dashboard: 'Dashboard',
    report: 'Report Incident',
    analysis: 'AI Analysis',
    map: 'Coordination Map',
    analytics: 'Analytics',
    agents: 'AI Agent Center',
  };
  const bc = document.getElementById('breadcrumb-text');
  if (bc) bc.textContent = labels[name] || name;

  // Init maps if navigating to them
  if (name === 'map' && !fullMapInit) initFullMap();
  if (name === 'analytics' && !analyticsInit) initAnalyticsCharts();

  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('open');

  // Scroll to top
  document.getElementById('main-content').scrollTo({ top: 0, behavior: 'smooth' });
}

// Attach nav items
document.querySelectorAll('.nav-item[data-screen]').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    switchScreen(item.dataset.screen);
  });
});

// Sidebar toggle (mobile)
document.getElementById('sidebar-toggle').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

// ══════════════════════════════════════
//  Dashboard Mini Map
// ══════════════════════════════════════
let dashMapInit = false;

function initDashboardMap() {
  if (dashMapInit) return;
  dashMapInit = true;

  const map = L.map('dashboard-map', {
    zoomControl: false,
    scrollWheelZoom: false,
    dragging: false,
    touchZoom: false,
  }).setView([12.9352, 77.6245], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap',
    maxZoom: 18,
  }).addTo(map);

  const incidents = [
    { lat: 12.9352, lng: 77.6245, type: 'critical', label: '🌊', popup: 'Koramangala Flood – Critical' },
    { lat: 12.9698, lng: 77.7499, type: 'high', label: '⚡', popup: 'Whitefield Power Outage – High' },
    { lat: 12.9767, lng: 77.5713, type: 'medium', label: '🕳', popup: 'MG Road Pothole – Medium' },
    { lat: 12.9784, lng: 77.6408, type: 'medium', label: '🗑', popup: 'Indiranagar Waste – Medium' },
  ];

  incidents.forEach(inc => {
    const icon = L.divIcon({
      html: `<div class="custom-marker marker-${inc.type}">${inc.label}</div>`,
      className: '',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });
    L.marker([inc.lat, inc.lng], { icon }).addTo(map).bindPopup(`<strong>${inc.popup}</strong>`, { maxWidth: 200 });
  });
}

// ══════════════════════════════════════
//  Full Coordination Map
// ══════════════════════════════════════
let fullMapInit = false;

function initFullMap() {
  if (fullMapInit) return;
  fullMapInit = true;

  const map = L.map('full-map', {
    zoomControl: true,
  }).setView([12.9352, 77.6245], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(map);

  // Incidents
  const incidents = [
    { lat: 12.9352, lng: 77.6245, type: 'critical', emoji: '🌊', title: 'Koramangala Flood', severity: 'Critical' },
    { lat: 12.9698, lng: 77.7499, type: 'high', emoji: '⚡', title: 'Whitefield Power Outage', severity: 'High' },
    { lat: 12.9767, lng: 77.5713, type: 'medium', emoji: '🕳', title: 'MG Road Pothole', severity: 'Medium' },
    { lat: 12.9784, lng: 77.6408, type: 'medium', emoji: '🗑', title: 'Indiranagar Waste', severity: 'Medium' },
    { lat: 13.0359, lng: 77.5970, type: 'high', emoji: '🌊', title: 'Yelahanka Risk Zone', severity: 'High' },
  ];

  incidents.forEach(inc => {
    const icon = L.divIcon({
      html: `<div class="custom-marker marker-${inc.type}" style="font-size:16px">${inc.emoji}</div>`,
      className: '',
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    });
    L.marker([inc.lat, inc.lng], { icon }).addTo(map)
      .bindPopup(`<strong>${inc.title}</strong><br>Severity: ${inc.severity}<br><small>AI Verified · Click to respond</small>`);
  });

  // Schools
  const schools = [
    { lat: 12.9330, lng: 77.6214, name: 'DPS Koramangala' },
    { lat: 12.9290, lng: 77.6280, name: 'Ryan International' },
    { lat: 12.9800, lng: 77.5690, name: 'National Public School' },
  ];

  schools.forEach(s => {
    const icon = L.divIcon({
      html: `<div class="custom-marker marker-school" title="${s.name}">🏫</div>`,
      className: '', iconSize: [32, 32], iconAnchor: [16, 16],
    });
    L.marker([s.lat, s.lng], { icon }).addTo(map).bindPopup(`<strong>${s.name}</strong><br>⚠️ Alert Sent`);
  });

  // Hospitals
  const hospitals = [
    { lat: 12.9372, lng: 77.6175, name: 'Manipal Hospital' },
    { lat: 12.9390, lng: 77.6330, name: 'Cloudnine Hospital' },
    { lat: 12.9750, lng: 77.5740, name: 'Apollo Hospital' },
  ];

  hospitals.forEach(h => {
    const icon = L.divIcon({
      html: `<div class="custom-marker marker-hospital" title="${h.name}">🏥</div>`,
      className: '', iconSize: [32, 32], iconAnchor: [16, 16],
    });
    L.marker([h.lat, h.lng], { icon }).addTo(map).bindPopup(`<strong>${h.name}</strong><br>On Standby`);
  });

  // Volunteers
  const volunteers = [
    { lat: 12.9119, lng: 77.6446, name: 'Volunteer Squad 3' },
    { lat: 12.9260, lng: 77.6210, name: 'Volunteer Squad 7' },
  ];

  volunteers.forEach(v => {
    const icon = L.divIcon({
      html: `<div class="custom-marker marker-volunteer" title="${v.name}">👥</div>`,
      className: '', iconSize: [32, 32], iconAnchor: [16, 16],
    });
    L.marker([v.lat, v.lng], { icon }).addTo(map).bindPopup(`<strong>${v.name}</strong><br>En Route to Koramangala`);
  });

  // Maintenance
  const maintenance = [
    { lat: 12.9450, lng: 77.5980, name: 'Maint. Crew 2' },
    { lat: 12.9600, lng: 77.6500, name: 'Maint. Crew 5' },
  ];

  maintenance.forEach(m => {
    const icon = L.divIcon({
      html: `<div class="custom-marker marker-maintenance" title="${m.name}">🔧</div>`,
      className: '', iconSize: [32, 32], iconAnchor: [16, 16],
    });
    L.marker([m.lat, m.lng], { icon }).addTo(map).bindPopup(`<strong>${m.name}</strong><br>BBMP Maintenance`);
  });

  // AI Recommended Route (polyline)
  const routePoints = [
    [12.9119, 77.6446], // HSR Layout
    [12.9200, 77.6340],
    [12.9280, 77.6290],
    [12.9352, 77.6245], // Koramangala
  ];

  L.polyline(routePoints, {
    color: '#1a73e8',
    weight: 4,
    opacity: 0.85,
    dashArray: '8,4',
  }).addTo(map).bindPopup('<strong>AI Recommended Route</strong><br>Estimated: 14 min · 4.2 km');
}

// ══════════════════════════════════════
//  Mini Location Map (Report Screen)
// ══════════════════════════════════════
let locMapInit = false;
let locMarker = null;
let locMap = null;

function initLocationMap(lat, lng) {
  if (!locMapInit) {
    locMapInit = true;
    locMap = L.map('mini-location-map', {
      zoomControl: false,
      scrollWheelZoom: false,
    }).setView([lat, lng], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
    }).addTo(locMap);
  }

  if (locMarker) locMap.removeLayer(locMarker);

  const icon = L.divIcon({
    html: `<div class="custom-marker marker-critical" style="font-size:16px">📍</div>`,
    className: '', iconSize: [32, 32], iconAnchor: [16, 16],
  });

  locMarker = L.marker([lat, lng], { icon }).addTo(locMap);
  locMap.setView([lat, lng], 15);
}

// ══════════════════════════════════════
//  Location Detection
// ══════════════════════════════════════
function detectLocation() {
  const btn = document.getElementById('detect-loc-btn');
  btn.textContent = 'Detecting…';
  btn.disabled = true;

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      pos => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);

        document.getElementById('location-address').textContent = 'Current Location Detected';
        document.getElementById('location-coords').textContent = `${lat}° N, ${lng}° E`;

        btn.textContent = '✓ Detected';
        btn.disabled = false;

        initLocationMap(parseFloat(lat), parseFloat(lng));
        showToast('📍 Location detected successfully');
      },
      () => {
        // Fallback to Bengaluru
        document.getElementById('location-address').textContent = 'Koramangala 4th Block, Bengaluru';
        document.getElementById('location-coords').textContent = '12.935200° N, 77.624500° E';
        btn.textContent = 'Auto-Detect';
        btn.disabled = false;

        initLocationMap(12.9352, 77.6245);
        showToast('📍 Using default location: Koramangala, Bengaluru');
      }
    );
  } else {
    document.getElementById('location-address').textContent = 'Koramangala 4th Block, Bengaluru';
    document.getElementById('location-coords').textContent = '12.935200° N, 77.624500° E';
    btn.textContent = 'Auto-Detect';
    btn.disabled = false;
    initLocationMap(12.9352, 77.6245);
  }
}

// ══════════════════════════════════════
//  File Upload
// ══════════════════════════════════════
const uploadZone = document.getElementById('upload-zone');
const fileInput = document.getElementById('file-input');

uploadZone.addEventListener('dragover', e => {
  e.preventDefault();
  uploadZone.classList.add('drag-over');
});

uploadZone.addEventListener('dragleave', () => {
  uploadZone.classList.remove('drag-over');
});

uploadZone.addEventListener('drop', e => {
  e.preventDefault();
  uploadZone.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file) handleFile(file);
});

fileInput.addEventListener('change', () => {
  if (fileInput.files[0]) handleFile(fileInput.files[0]);
});

uploadZone.addEventListener('click', e => {
  if (e.target === uploadZone || e.target.closest('.upload-content')) {
    fileInput.click();
  }
});

function handleFile(file) {
  if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
    showToast('⚠️ Please upload an image or video file');
    return;
  }

  const reader = new FileReader();
  reader.onload = e => {
    const previewImg = document.getElementById('preview-img');
    const previewEl = document.getElementById('upload-preview');
    const contentEl = document.getElementById('upload-content');

    previewImg.src = e.target.result;
    previewEl.style.display = 'block';
    contentEl.style.display = 'none';

    // Update analysis image too
    document.getElementById('analysis-img').src = e.target.result;

    showToast('✓ Image ready for AI analysis');
  };
  reader.readAsDataURL(file);
}

function clearUpload() {
  document.getElementById('upload-preview').style.display = 'none';
  document.getElementById('upload-content').style.display = 'block';
  document.getElementById('preview-img').src = '';
  fileInput.value = '';
}

// ══════════════════════════════════════
//  Voice Report
// ══════════════════════════════════════
let isRecording = false;
let recognition = null;

function toggleVoice() {
  const btn = document.getElementById('voice-btn');
  const icon = document.getElementById('voice-icon');
  const status = document.getElementById('voice-status');
  const transcript = document.getElementById('voice-transcript');

  if (!isRecording) {
    isRecording = true;
    btn.classList.add('recording');
    icon.textContent = 'stop';
    status.textContent = 'Recording… Speak clearly';
    status.style.color = '#d93025';

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognition = new SR();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-IN';

      recognition.onresult = e => {
        let text = '';
        for (let i = 0; i < e.results.length; i++) {
          text += e.results[i][0].transcript;
        }
        transcript.textContent = text;
        document.getElementById('incident-desc').value = text;
      };

      recognition.start();
    } else {
      // Simulate for demo
      setTimeout(() => {
        transcript.textContent = 'There is severe flooding on the main road near Koramangala 4th block. Water level is very high, vehicles are stuck.';
        document.getElementById('incident-desc').value = transcript.textContent;
      }, 2000);
    }
  } else {
    isRecording = false;
    btn.classList.remove('recording');
    icon.textContent = 'mic';
    status.textContent = 'Recording complete';
    status.style.color = '#137333';

    if (recognition) {
      recognition.stop();
      recognition = null;
    }
    showToast('✓ Voice transcription complete');
  }
}

// ══════════════════════════════════════
//  Severity Selector
// ══════════════════════════════════════
function selectSeverity(el, level) {
  document.querySelectorAll('.severity-opt').forEach(o => o.classList.remove('active-sev'));
  el.classList.add('active-sev');
}

// ══════════════════════════════════════
//  Go To Analysis (Simulate AI)
// ══════════════════════════════════════
function goToAnalysis() {
  const btn = document.getElementById('analyze-btn');
  const originalHTML = btn.innerHTML;

  btn.innerHTML = `<span class="material-icons-round" style="animation:spin 1s linear infinite">sync</span> Analyzing with Gemini…`;
  btn.disabled = true;

  // Capture user input
  const desc = document.getElementById('incident-desc').value.trim();
  const cat = document.getElementById('incident-category').value;

  // Simulate AI analysis
  setTimeout(() => {
    btn.innerHTML = originalHTML;
    btn.disabled = false;
    
    // Update Analysis View Dynamically if user provided input
    if (desc) {
      document.getElementById('ai-summary-text').textContent = desc;
      const severityElem = document.querySelector('.score-value.issue');
      if (severityElem) severityElem.textContent = (cat ? cat.charAt(0).toUpperCase() + cat.slice(1) + ' Incident' : 'Custom Incident Report');
    }

    showToast('✓ AI Analysis complete — ' + (desc ? 'Custom report generated' : '96% confidence'));
    switchScreen('analysis');
  }, 2200);
}

// CSS spin animation
const style = document.createElement('style');
style.textContent = `@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`;
document.head.appendChild(style);

// ══════════════════════════════════════
//  Dispatch Modal
// ══════════════════════════════════════
function showDispatchModal() {
  document.getElementById('dispatch-modal').style.display = 'flex';
}

function closeDispatchModal() {
  document.getElementById('dispatch-modal').style.display = 'none';
}

function confirmDispatch() {
  closeDispatchModal();
  showToast('🚀 Resources dispatched! ETA: 14 minutes');

  // Animate dispatch button
  const btn = document.getElementById('dispatch-btn');
  if (btn) {
    btn.innerHTML = `<span class="material-icons-round">check_circle</span> Dispatched`;
    btn.style.background = '#137333';
    setTimeout(() => {
      btn.innerHTML = `<span class="material-icons-round">send</span> Dispatch Resources`;
      btn.style.background = '';
    }, 3000);
  }
}

// Close modal on overlay click
document.getElementById('dispatch-modal').addEventListener('click', e => {
  if (e.target === document.getElementById('dispatch-modal')) closeDispatchModal();
});

// ══════════════════════════════════════
//  Toast Notification
// ══════════════════════════════════════
let toastTimeout;

function showToast(message, duration = 3000) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, duration);
}

// ══════════════════════════════════════
//  Analytics Charts
// ══════════════════════════════════════
let analyticsInit = false;

function initAnalyticsCharts() {
  analyticsInit = true;

  Chart.defaults.font.family = "'Google Sans', 'Roboto', sans-serif";
  Chart.defaults.color = '#5f6368';

  // ── Incident Trends (Line) ──
  const trendCtx = document.getElementById('incident-trend-chart').getContext('2d');
  new Chart(trendCtx, {
    type: 'bar',
    data: {
      labels: ['Jun 4', 'Jun 7', 'Jun 10', 'Jun 13', 'Jun 16', 'Jun 19', 'Jun 22', 'Jun 25', 'Jun 28', 'Jul 1', 'Jul 3'],
      datasets: [
        {
          label: 'Reported',
          data: [28, 34, 29, 42, 38, 55, 48, 41, 35, 47, 52],
          backgroundColor: 'rgba(26, 115, 232, 0.85)',
          borderRadius: 6,
          borderSkipped: false,
        },
        {
          label: 'Resolved',
          data: [25, 30, 27, 38, 35, 50, 44, 39, 33, 43, 47],
          backgroundColor: 'rgba(19, 115, 51, 0.8)',
          borderRadius: 6,
          borderSkipped: false,
        },
        {
          label: 'Pending',
          data: [3, 4, 2, 4, 3, 5, 4, 2, 2, 4, 5],
          backgroundColor: 'rgba(227, 116, 0, 0.8)',
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { mode: 'index', intersect: false },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { font: { size: 11 } },
        },
        y: {
          grid: { color: '#f1f3f4' },
          border: { display: false, dash: [3, 3] },
          ticks: { font: { size: 11 }, stepSize: 10 },
        },
      },
    },
  });

  // ── Community Health Radar ──
  const radarCtx = document.getElementById('health-radar-chart').getContext('2d');
  new Chart(radarCtx, {
    type: 'radar',
    data: {
      labels: ['Infrastructure', 'Safety', 'Health', 'Environment', 'Response', 'Community'],
      datasets: [
        {
          label: 'Current Month',
          data: [78, 85, 82, 71, 91, 87],
          borderColor: '#1a73e8',
          backgroundColor: 'rgba(26, 115, 232, 0.08)',
          borderWidth: 2,
          pointBackgroundColor: '#1a73e8',
          pointRadius: 4,
        },
        {
          label: 'Previous Month',
          data: [72, 79, 76, 68, 84, 81],
          borderColor: '#dadce0',
          backgroundColor: 'rgba(218, 220, 224, 0.08)',
          borderWidth: 1.5,
          pointBackgroundColor: '#dadce0',
          pointRadius: 3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        r: {
          min: 60, max: 100,
          ticks: { stepSize: 10, font: { size: 10 }, backdropColor: 'transparent' },
          grid: { color: '#f1f3f4' },
          angleLines: { color: '#f1f3f4' },
          pointLabels: { font: { size: 11 } },
        },
      },
    },
  });

  // ── Resource Utilization Doughnut ──
  const doughCtx = document.getElementById('resource-doughnut-chart').getContext('2d');
  new Chart(doughCtx, {
    type: 'doughnut',
    data: {
      labels: ['Medical', 'Volunteers', 'Vehicles', 'Maintenance', 'Available'],
      datasets: [{
        data: [22, 38, 18, 14, 8],
        backgroundColor: ['#d93025', '#137333', '#1a73e8', '#e37400', '#dadce0'],
        borderColor: 'white',
        borderWidth: 3,
        borderRadius: 4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: {
          position: 'right',
          labels: { font: { size: 11 }, padding: 12, boxWidth: 10, usePointStyle: true },
        },
      },
    },
  });

  // ── Department Performance Bar ──
  const deptCtx = document.getElementById('dept-performance-chart').getContext('2d');
  new Chart(deptCtx, {
    type: 'bar',
    data: {
      labels: ['BBMP Roads', 'BBMP Drainage', 'BESCOM', 'BWSSB', 'BMTC', 'Police', 'Fire Dept', 'Health Dept'],
      datasets: [
        {
          label: 'Response Score',
          data: [87, 92, 76, 83, 71, 94, 96, 88],
          backgroundColor: data => {
            const value = data.dataset.data[data.dataIndex];
            if (value >= 90) return '#137333';
            if (value >= 80) return '#1a73e8';
            return '#e37400';
          },
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 48,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => ` Score: ${ctx.raw}/100`,
          },
        },
      },
      scales: {
        x: {
          grid: { color: '#f1f3f4' },
          border: { display: false },
          min: 0, max: 100,
          ticks: { font: { size: 11 }, callback: v => v + '%' },
        },
        y: {
          grid: { display: false },
          border: { display: false },
          ticks: { font: { size: 12 }, padding: 4 },
        },
      },
    },
  });
}

// ══════════════════════════════════════
//  Refresh Simulation
// ══════════════════════════════════════
document.getElementById('refresh-btn').addEventListener('click', function() {
  this.innerHTML = `<span class="material-icons-round" style="animation:spin 1s linear infinite">sync</span> Refreshing`;
  this.disabled = true;

  setTimeout(() => {
    this.innerHTML = `<span class="material-icons-round">refresh</span> Refresh`;
    this.disabled = false;
    showToast('✓ Dashboard refreshed — 2 secs ago');
  }, 1500);
});

// ══════════════════════════════════════
//  Map Filter Chips
// ══════════════════════════════════════
document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    chip.classList.toggle('active');
    const layer = chip.dataset.layer;
    showToast(`${chip.classList.contains('active') ? 'Showing' : 'Hidden'}: ${layer}`);
  });
});

// ══════════════════════════════════════
//  Keyboard Shortcut ⌘K
// ══════════════════════════════════════
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    document.getElementById('global-search').focus();
  }
  if (e.key === 'Escape') {
    document.getElementById('global-search').blur();
    closeDispatchModal();
  }
});

// ══════════════════════════════════════
//  Agent Card Animations
// ══════════════════════════════════════
function animateAgentConfBars() {
  document.querySelectorAll('.agent-conf-fill').forEach(bar => {
    const width = bar.style.width;
    bar.style.width = '0%';
    setTimeout(() => {
      bar.style.width = width;
    }, 300);
  });
}

// ══════════════════════════════════════
//  Live Incident Feed Animation
// ══════════════════════════════════════
function simulateLiveUpdate() {
  const newIncidents = [
    {
      severity: 'high',
      icon: 'water_damage',
      title: 'Waterlogging on 80ft Road',
      location: 'Indiranagar 80ft Road',
      time: 'Just now',
    },
    {
      severity: 'medium',
      icon: 'report_problem',
      title: 'Street Light Malfunction',
      location: 'Jayanagar 4th Block',
      time: 'Just now',
    },
  ];

  setInterval(() => {
    const list = document.getElementById('incident-list');
    if (!list) return;

    const inc = newIncidents[Math.floor(Math.random() * newIncidents.length)];
    const item = document.createElement('div');
    item.className = `incident-item`;
    item.dataset.severity = inc.severity;
    item.style.opacity = '0';
    item.style.transform = 'translateX(-16px)';
    item.innerHTML = `
      <div class="incident-severity-bar ${inc.severity}"></div>
      <div class="incident-icon ${inc.severity}"><span class="material-icons-round">${inc.icon}</span></div>
      <div class="incident-details">
        <div class="incident-title">${inc.title}</div>
        <div class="incident-meta">
          <span class="material-icons-round">location_on</span>${inc.location}
          <span class="material-icons-round">schedule</span>${inc.time}
        </div>
      </div>
      <div class="incident-badges">
        <span class="chip chip-${inc.severity === 'high' ? 'orange' : 'yellow'}">${inc.severity === 'high' ? 'High' : 'Medium'}</span>
      </div>
      <button class="btn-text-sm">Respond</button>
    `;

    list.insertBefore(item, list.firstChild);

    // Remove last item if too many
    if (list.children.length > 6) list.removeChild(list.lastChild);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        item.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        item.style.opacity = '1';
        item.style.transform = 'none';
      });
    });

    showToast(`🆕 New ${inc.severity} incident reported: ${inc.title}`);
  }, 45000); // Every 45 seconds
}

// ══════════════════════════════════════
//  Quick Action Navigation
// ══════════════════════════════════════
document.getElementById('kpi-health').addEventListener('click', () => switchScreen('analytics'));

// ══════════════════════════════════════
//  Initialize
// ══════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  // Small delay to ensure DOM is ready
  setTimeout(initDashboardMap, 200);
  simulateLiveUpdate();

  // Generic Button Handlers
  document.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (btn) {
      const text = btn.textContent.trim();
      const ariaLabel = btn.getAttribute('aria-label');
      
      if (btn.id === 'btn-notifications') {
        showToast('Notifications panel opened (3 unread)');
        
        // Hide badge on click
        const badge = document.getElementById('notification-badge');
        if (badge) badge.style.display = 'none';
        
      } else if (ariaLabel === 'Help') {
        showToast('Opening Help & Support...');
      } else if (
        ['View All', 'Manage', 'Assign', 'Broadcast Alert', 'Add Resource'].includes(text) ||
        btn.id === 'btn-map-layers' || btn.id === 'btn-map-recenter' || btn.id === 'btn-export-analytics' || btn.id === 'btn-run-simulation'
      ) {
        if (!btn.onclick && !btn.id.includes('sidebar-toggle')) {
          let actionMsg = `Action triggered: ${text || btn.id}`;
          if (btn.id === 'btn-map-layers') actionMsg = 'Map layers panel opened';
          if (btn.id === 'btn-map-recenter') actionMsg = 'Map recentered to community center';
          if (btn.id === 'btn-export-analytics') actionMsg = 'Report exported to CSV';
          if (btn.id === 'btn-run-simulation') actionMsg = 'Starting Agent Simulation Mode...';
          showToast(actionMsg);
        }
      } else if (text === 'Respond' && btn.classList.contains('btn-text-sm')) {
        showToast('Opening incident response panel...');
      }
    }
    
    // User Profile Chip Handler
    const userChip = e.target.closest('.user-chip');
    if (userChip) {
      showToast('Opening Admin profile settings...');
    }
  });

  // Animate KPI values
  animateNumbers();
});

window.markAllRead = function() {
  document.querySelectorAll('.dropdown-item.unread').forEach(el => {
    el.classList.remove('unread');
    el.style.borderLeft = 'none';
    el.style.background = 'transparent';
  });
  const badge = document.getElementById('notification-badge');
  if (badge) badge.style.display = 'none';
  showToast('All notifications marked as read');
};

function animateNumbers() {
  document.querySelectorAll('.kpi-value').forEach(el => {
    const text = el.innerHTML;
    const match = text.match(/^(\d+)/);
    if (!match) return;

    const target = parseInt(match[1]);
    const span = el.querySelector('.kpi-unit');
    let current = 0;
    const step = target / 40;
    const unit = span ? span.outerHTML : '';

    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.innerHTML = Math.floor(current) + unit;
      if (current >= target) clearInterval(timer);
    }, 20);
  });
}

// ══════════════════════════════════════
//  Ensure analytics charts responsive
// ══════════════════════════════════════
window.addEventListener('resize', () => {
  if (analyticsInit) {
    Chart.instances && Object.values(Chart.instances).forEach(c => c.resize());
  }
});

console.log('%cCommunityOS v1.0 — Powered by Google Gemini & Vertex AI', 'color:#1a73e8;font-weight:bold;font-size:14px;');
