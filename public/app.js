// === DOM ELEMENTS ===
const imeiForm = document.getElementById('imei-form');
const imeiInput = document.getElementById('imei-input');
const submitBtn = document.getElementById('submit-btn');
const errorMessage = document.getElementById('error-message');

const searchSection = document.getElementById('search-section');
const loadingSection = document.getElementById('loading-section');
const resultSection = document.getElementById('result-section');

const targetImeiDisplay = document.getElementById('target-imei-display');
const deviceName = document.getElementById('device-name');
const deviceImeiSub = document.getElementById('device-imei-sub');
const devicePhoto = document.getElementById('device-photo');
const deviceFallbackIcon = document.getElementById('device-fallback-icon');

const specsGrid = document.getElementById('specs-grid');
const tabButtons = document.querySelectorAll('.tab-btn');
const checkAnotherBtn = document.getElementById('check-another-btn');

// State Storage
let currentSpecsData = [];
let currentDeviceName = "";
let currentBrandName = "";
let currentImei = "";

// === FORM SUBMIT HANDLER ===
imeiForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const imei = imeiInput.value.trim();
  
  // Validation
  if (!/^\d{15}$/.test(imei)) {
    showError('IMEI tidak valid. Harus tepat 15 digit angka.');
    return;
  }
  
  hideError();
  showLoading(imei);
  
  try {
    const response = await fetch(`/api/check?imei=${encodeURIComponent(imei)}`);
    const data = await response.json();
    
    if (response.status !== 200) {
      const errMsg = data.error || `Koneksi gagal (HTTP: ${response.status})`;
      throw new Error(errMsg);
    }
    
    if (data && data.result) {
      renderResults(data.result, imei);
    } else {
      throw new Error('IMEI tidak ditemukan di database.');
    }
  } catch (error) {
    console.error(error);
    showSearch();
    showError(error.message || 'Terjadi kesalahan saat menghubungi server.');
  }
});

// === RESET FORM / NEW CHECK ===
checkAnotherBtn.addEventListener('click', () => {
  imeiInput.value = '';
  showSearch();
});

// === STATE TRANSITIONS ===
function showSearch() {
  searchSection.classList.remove('hidden');
  loadingSection.classList.add('hidden');
  resultSection.classList.add('hidden');
}

function showLoading(imei) {
  targetImeiDisplay.textContent = `🎯 Target IMEI: ${imei}`;
  searchSection.classList.add('hidden');
  loadingSection.classList.remove('hidden');
  resultSection.classList.add('hidden');
}

function showResults() {
  searchSection.classList.add('hidden');
  loadingSection.classList.add('hidden');
  resultSection.classList.remove('hidden');
}

function showError(msg) {
  errorMessage.textContent = msg;
  errorMessage.classList.remove('hidden');
}

function hideError() {
  errorMessage.textContent = '';
  errorMessage.classList.add('hidden');
}

// === ICON MATCHING LOGIC ===
function getIcon(title) {
  let t = title.toLowerCase();
  if (t.includes('brand') || t.includes('model')) return "label";
  if (t.includes('design')) return "palette";
  if (t.includes('release') || t.includes('date') || t.includes('year')) return "calendar_today";
  if (t.includes('sim')) return "credit_card";
  if (t.includes('display') || t.includes('screen')) return "smartphone";
  if (t.includes('hardware') || t.includes('cpu') || t.includes('chipset')) return "settings";
  if (t.includes('memory') || t.includes('ram') || t.includes('storage')) return "save";
  if (t.includes('camera') || t.includes('video')) return "photo_camera";
  if (t.includes('battery') || t.includes('charge')) return "battery_charging_full";
  if (t.includes('network') || t.includes('wifi') || t.includes('bluetooth') || t.includes('2g') || t.includes('3g') || t.includes('4g') || t.includes('5g')) return "signal_cellular_alt";
  if (t.includes('sensor') || t.includes('features')) return "thermostat";
  if (t.includes('os') || t.includes('software')) return "computer";
  if (t.includes('sound') || t.includes('audio')) return "volume_up";
  if (t.includes('body') || t.includes('weight') || t.includes('height') || t.includes('width') || t.includes('thickness')) return "scale";
  return "label_important";
}

// === SPEC CATEGORY TAB BINDING ===
function getCategory(item) {
  const title = (item.title || '').toLowerCase();
  const parentHeader = (item.parentHeader || '').toLowerCase();
  
  if (title.includes('chipset') || title.includes('cpu') || title.includes('gpu') || title.includes('hardware') || parentHeader.includes('hardware')) {
    return 'hardware';
  }
  if (title.includes('display') || title.includes('screen') || title.includes('diagonal') || parentHeader.includes('display')) {
    return 'display';
  }
  if (title.includes('battery') || title.includes('capacity') || title.includes('camera') || title.includes('selfie') || 
      parentHeader.includes('battery') || parentHeader.includes('camera')) {
    return 'battery';
  }
  if (title.includes('brand') || title.includes('model') || title.includes('imei') || 
      title.includes('year') || title.includes('name') || title.includes('os') || 
      title.includes('operating system') || parentHeader.includes('basic') || parentHeader.includes('dimensions')) {
    return 'basic';
  }
  return 'basic'; // Fallback
}

// === TAB NAVIGATION HANDLER ===
tabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    tabButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    const filter = btn.getAttribute('data-tab');
    renderGrid(filter);
  });
});

// === RENDER RESULTS TO GRID ===
function renderResults(result, imei) {
  const header = result.header || {};
  currentBrandName = header.brand || '';
  currentDeviceName = header.model || 'Perangkat Tidak Diketahui';
  currentImei = header.imei || imei;
  
  // Set summary info
  deviceName.textContent = `${currentBrandName} ${currentDeviceName}`.trim();
  deviceImeiSub.textContent = `IMEI: ${currentImei}`;
  
  if (header.photo) {
    devicePhoto.src = header.photo;
    devicePhoto.classList.remove('hidden');
    deviceFallbackIcon.classList.add('hidden');
  } else {
    devicePhoto.classList.add('hidden');
    deviceFallbackIcon.classList.remove('hidden');
  }
  
  // Process and flatten specifications list
  currentSpecsData = [];
  let currentHeader = "Info Dasar";
  
  // Add static items from header
  currentSpecsData.push({
    role: 'item',
    title: 'Brand',
    content: currentBrandName || 'N/A',
    parentHeader: 'Info Dasar'
  });
  
  currentSpecsData.push({
    role: 'item',
    title: 'Model',
    content: currentDeviceName || 'N/A',
    parentHeader: 'Info Dasar'
  });
  
  if (result.items && Array.isArray(result.items)) {
    result.items.forEach(item => {
      if (item.role === 'header') {
        currentHeader = item.title;
        // Keep header item for structured grid
        currentSpecsData.push({
          role: 'header',
          title: item.title,
          content: ''
        });
      } else if (item.role === 'item') {
        // Filter out undesired elements
        if (item.title.includes('Found an error?') || item.title.includes('Check')) return;
        
        currentSpecsData.push({
          role: 'item',
          title: item.title,
          content: item.content || '-',
          parentHeader: currentHeader
        });
      }
    });
  }
  
  // Reset tabs navigation to "All"
  tabButtons.forEach(b => b.classList.remove('active'));
  document.querySelector('.tab-btn[data-tab="all"]').classList.add('active');
  
  // Show grid
  renderGrid('all');
  showResults();
}

function renderGrid(filter) {
  specsGrid.innerHTML = '';
  
  let lastHeader = '';
  
  // Filter items
  let filteredItems = [];
  if (filter === 'all') {
    filteredItems = currentSpecsData;
  } else {
    // For specific tabs, we only want normal items belonging to the selected category
    filteredItems = currentSpecsData.filter(item => {
      if (item.role === 'header') return false;
      return getCategory(item) === filter;
    });
  }
  
  if (filteredItems.length === 0) {
    specsGrid.innerHTML = `<div class="info-tip">Tidak ada spesifikasi untuk kategori ini.</div>`;
    return;
  }
  
  filteredItems.forEach(item => {
    if (item.role === 'header') {
      const headerDiv = document.createElement('div');
      headerDiv.className = 'spec-item-header animate-fade-in';
      const icon = getIcon(item.title);
      headerDiv.innerHTML = `
        <span class="material-symbols-outlined spec-icon">${icon}</span>
        <span>${item.title}</span>
      `;
      specsGrid.appendChild(headerDiv);
      lastHeader = item.title;
    } else {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'spec-item animate-fade-in';
      
      const icon = getIcon(item.title);
      
      itemDiv.innerHTML = `
        <span class="material-symbols-outlined spec-icon">${icon}</span>
        <div class="spec-details">
          <span class="spec-label">${item.title}</span>
          <span class="spec-value">${item.content}</span>
        </div>
      `;
      specsGrid.appendChild(itemDiv);
    }
  });
}
