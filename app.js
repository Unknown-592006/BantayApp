const DEFAULT_APPS = [
  { id: "deped", name: "DepEd Commons", pkg: "ph.gov.deped.commons", category: "Educational", usedMins: 45, limitMins: 120, blocked: false },
  { id: "khan", name: "Khan Academy Kids", pkg: "org.khankids.android", category: "Educational", usedMins: 30, limitMins: 90, blocked: false },
  { id: "roblox", name: "Roblox", pkg: "com.roblox.client", category: "Gaming", usedMins: 60, limitMins: 60, blocked: false },
  { id: "mlbb", name: "Mobile Legends", pkg: "com.mobile.legends", category: "Gaming", usedMins: 35, limitMins: 45, blocked: false },
  { id: "youtube", name: "YouTube", pkg: "com.google.android.youtube", category: "Social & Video", usedMins: 40, limitMins: 60, blocked: false },
  { id: "tiktok", name: "TikTok", pkg: "com.zhiliaoapp.musically", category: "Social & Video", usedMins: 20, limitMins: 30, blocked: true }
];

let state = JSON.parse(localStorage.getItem("bantayapp_state")) || {
  pin: "1234",
  parentName: "Maria Santos (Parent)",
  childName: "Miguel Santos — Grade 4, Paraiso ES",
  studyMode: true,
  bedtimeMode: true,
  apps: DEFAULT_APPS,
  alerts: [
    "Roblox reached its 60-minute daily limit.",
    "TikTok manually blocked by Parent Account."
  ]
};

function saveState() {
  state.studyMode = document.getElementById("toggle-study-mode").checked;
  state.bedtimeMode = document.getElementById("toggle-bedtime").checked;
  localStorage.setItem("bantayapp_state", JSON.stringify(state));
  renderAll();
}

function formatMins(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function isAppRestricted(app) {
  if (app.blocked) return { restricted: true, reason: "This application was manually restricted by your parent." };
  if (app.usedMins >= app.limitMins) return { restricted: true, reason: `Daily limit of ${app.limitMins} minutes reached.` };
  if (state.studyMode && app.category !== "Educational") {
    return { restricted: true, reason: "Study & Homework Hours are currently active. Only Educational apps are permitted." };
  }
  return { restricted: false, reason: "" };
}

function verifyPin() {
  const entered = document.getElementById("pin-input").value;
  if (entered === state.pin) {
    document.getElementById("pin-modal").classList.add("hidden");
    document.getElementById("pin-error").classList.add("hidden");
    document.getElementById("pin-input").value = "";
  } else {
    document.getElementById("pin-error").classList.remove("hidden");
  }
}

function lockParentSession() {
  switchMode("parent");
  document.getElementById("pin-modal").classList.remove("hidden");
}

function bypassToChild() {
  document.getElementById("pin-modal").classList.add("hidden");
  switchMode("child");
}

function switchMode(mode) {
  const parentView = document.getElementById("parent-view");
  const childView = document.getElementById("child-view");
  const btnParent = document.getElementById("btn-parent-mode");
  const btnChild = document.getElementById("btn-child-mode");

  if (mode === "parent") {
    parentView.classList.remove("hidden");
    childView.classList.add("hidden");
    btnParent.classList.add("active");
    btnChild.classList.remove("active");
  } else {
    parentView.classList.add("hidden");
    childView.classList.remove("hidden");
    btnChild.classList.add("active");
    btnParent.classList.remove("active");
    renderChildView();
  }
}

function openTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabName));
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
  document.getElementById(`tab-${tabName}`).classList.add("active");
}

function renderDashboard() {
  const totalUsed = state.apps.reduce((sum, a) => sum + a.usedMins, 0);
  const eduUsed = state.apps.filter(a => a.category === "Educational").reduce((sum, a) => sum + a.usedMins, 0);
  const recUsed = totalUsed - eduUsed;
  const eduPct = totalUsed ? Math.round((eduUsed / totalUsed) * 100) : 0;
  const recPct = totalUsed ? 100 - eduPct : 0;
  const restrictedCount = state.apps.filter(a => isAppRestricted(a).restricted).length;

  document.getElementById("kpi-total-time").textContent = formatMins(totalUsed);
  document.getElementById("kpi-edu-ratio").textContent = `${eduPct}% Edu / ${recPct}% Rec`;
  document.getElementById("kpi-blocked-count").textContent = `${restrictedCount} of ${state.apps.length} Apps`;

  const listEl = document.getElementById("dashboard-app-list");
  listEl.innerHTML = state.apps.map(app => {
    const status = isAppRestricted(app);
    return `
      <div class="app-row">
        <div>
          <strong>${app.name}</strong>
          <div class="muted">${app.category} • ${formatMins(app.usedMins)} / ${formatMins(app.limitMins)}</div>
        </div>
        <span class="badge ${status.restricted ? 'warn' : 'ok'}">${status.restricted ? 'RESTRICTED' : 'ALLOWED'}</span>
      </div>
    `;
  }).join("");

  const alertsEl = document.getElementById("parent-alerts");
  alertsEl.innerHTML = state.alerts.slice(0, 4).map(msg => `<div class="alert-item">${msg}</div>`).join("");
}

function renderMonitoring() {
  const filter = document.getElementById("filter-category").value;
  const tbody = document.getElementById("monitoring-table-body");
  const filtered = filter === "ALL" ? state.apps : state.apps.filter(a => a.category === filter);

  tbody.innerHTML = filtered.map(app => {
    const status = isAppRestricted(app);
    return `
      <tr>
        <td><strong>${app.name}</strong></td>
        <td><code>${app.pkg}</code></td>
        <td>${app.category}</td>
        <td>${formatMins(app.usedMins)}</td>
        <td>${formatMins(app.limitMins)}</td>
        <td><span class="badge ${status.restricted ? 'warn' : 'ok'}">${status.restricted ? 'Restricted' : 'Active'}</span></td>
      </tr>
    `;
  }).join("");
}

function renderControls() {
  const container = document.getElementById("controls-list");
  container.innerHTML = state.apps.map(app => `
    <div class="control-card">
      <div>
        <strong>${app.name}</strong>
        <p class="muted">${app.category} • Used: ${formatMins(app.usedMins)}</p>
      </div>
      <div class="control-actions">
        <label style="font-size:12px;">Daily Limit (mins):
          <input type="number" min="0" max="480" step="5" value="${app.limitMins}" onchange="updateLimit('${app.id}', this.value)" />
        </label>
        <button class="btn small ${app.blocked ? 'primary' : 'secondary'}" onclick="toggleBlock('${app.id}')">
          ${app.blocked ? 'Unblock App' : 'Block App'}
        </button>
      </div>
    </div>
  `).join("");
}

function updateLimit(id, mins) {
  const app = state.apps.find(a => a.id === id);
  if (app) {
    app.limitMins = Math.max(0, parseInt(mins, 10) || 0);
    state.alerts.unshift(`Updated ${app.name} daily limit to ${app.limitMins} mins.`);
    saveState();
  }
}

function toggleBlock(id) {
  const app = state.apps.find(a => a.id === id);
  if (app) {
    app.blocked = !app.blocked;
    state.alerts.unshift(`${app.name} ${app.blocked ? 'blocked' : 'unblocked'} by parent.`);
    saveState();
  }
}

function toggleStudyMode() {
  saveState();
  state.alerts.unshift(`Study & Homework Hours turned ${state.studyMode ? 'ON' : 'OFF'}.`);
  renderDashboard();
}

function resetDemoUsage() {
  state.apps.forEach(a => a.usedMins = 0);
  state.alerts.unshift("Daily usage counters reset to 0m.");
  saveState();
}

function renderReports() {
  const maxMins = Math.max(...state.apps.map(a => a.usedMins), 60);
  const chartEl = document.getElementById("report-chart");
  chartEl.innerHTML = state.apps.map(app => {
    const pct = Math.min(100, Math.round((app.usedMins / maxMins) * 100));
    return `
      <div class="bar-row">
        <div style="display:flex; justify-content:space-between; font-size:13px;">
          <strong>${app.name} (${app.category})</strong>
          <span>${formatMins(app.usedMins)} / ${formatMins(app.limitMins)}</span>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
      </div>
    `;
  }).join("");

  const totalUsed = state.apps.reduce((s, a) => s + a.usedMins, 0);
  const topApp = [...state.apps].sort((a, b) => b.usedMins - a.usedMins)[0];
  document.getElementById("report-narrative").innerHTML = `
    <strong>Automated Usage Summary (${state.childName}):</strong> Total recorded screen time today is <strong>${formatMins(totalUsed)}</strong>.
    The most-used application is <strong>${topApp.name}</strong> (${formatMins(topApp.usedMins)}).
    Telemetry excludes private messages, call recordings, and personal contacts in compliance with child privacy boundaries.
  `;
}

function exportReportCSV() {
  const rows = [["Application", "Package", "Category", "Used_Minutes", "Limit_Minutes", "Manually_Blocked"]];
  state.apps.forEach(a => rows.push([a.name, a.pkg, a.category, a.usedMins, a.limitMins, a.blocked]));
  const csv = rows.map(r => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "BantayApp_Usage_Report.csv";
  link.click();
}

function updateAccountSettings(e) {
  e.preventDefault();
  state.parentName = document.getElementById("input-parent-name").value;
  state.childName = document.getElementById("input-child-name").value;
  const newPin = document.getElementById("input-new-pin").value.trim();
  if (/^\d{4}$/.test(newPin)) {
    state.pin = newPin;
  }
  document.getElementById("input-new-pin").value = "";
  saveState();
  const msg = document.getElementById("account-save-msg");
  msg.classList.remove("hidden");
  setTimeout(() => msg.classList.add("hidden"), 2500);
}

function renderChildView() {
  const grid = document.getElementById("child-app-grid");
  grid.innerHTML = state.apps.map(app => {
    const status = isAppRestricted(app);
    return `
      <div class="child-app-tile" onclick="launchChildApp('${app.id}')">
        <strong>${app.name}</strong>
        <div class="muted" style="font-size:11px; margin-top:4px;">${formatMins(app.usedMins)} / ${formatMins(app.limitMins)}</div>
        <div style="margin-top:6px;"><span class="badge ${status.restricted ? 'warn' : 'ok'}">${status.restricted ? 'Locked' : 'Open'}</span></div>
      </div>
    `;
  }).join("");
}

function launchChildApp(id) {
  const app = state.apps.find(a => a.id === id);
  if (!app) return;
  const status = isAppRestricted(app);
  if (status.restricted) {
    document.getElementById("lock-app-title").textContent = `${app.name} is Restricted`;
    document.getElementById("lock-reason").textContent = status.reason;
    document.getElementById("lock-overlay").classList.remove("hidden");
    return;
  }
  app.usedMins += 10;
  saveState();
  renderChildView();
  const postStatus = isAppRestricted(app);
  if (postStatus.restricted) {
    state.alerts.unshift(`${app.name} reached its limit during child session.`);
    saveState();
    document.getElementById("lock-app-title").textContent = `${app.name} Time Limit Reached`;
    document.getElementById("lock-reason").textContent = postStatus.reason;
    document.getElementById("lock-overlay").classList.remove("hidden");
  }
}

function closeLockOverlay() {
  document.getElementById("lock-overlay").classList.add("hidden");
}

function requestExtraTime() {
  const title = document.getElementById("lock-app-title").textContent;
  state.alerts.unshift(`Child requested +15 mins extra time for: ${title}`);
  saveState();
  alert("Request sent to Parent Dashboard alerts.");
  closeLockOverlay();
}

function renderAll() {
  document.getElementById("toggle-study-mode").checked = state.studyMode;
  document.getElementById("toggle-bedtime").checked = state.bedtimeMode;
  document.getElementById("input-parent-name").value = state.parentName;
  document.getElementById("input-child-name").value = state.childName;
  renderDashboard();
  renderMonitoring();
  renderControls();
  renderReports();
}

renderAll();