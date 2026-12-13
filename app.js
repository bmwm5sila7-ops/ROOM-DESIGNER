import { CATALOG_ITEMS, getCatalogMeta } from './js/furniture.js';
import { RoomScene3D, clampItemToRoom } from './js/scene3d.js';
import {
  createBlankProject,
  deepClone,
  generateId,
  loadProjects,
  saveProjects,
} from './js/storage.js';

const WALL_SWATCHES = ['#F4F3EF', '#EAE6DC', '#D8D6D0', '#E2E7E3', '#DDE3EA', '#C7B8A5', '#4B504E'];
const FLOOR_SWATCHES = ['#C5A27B', '#B0855B', '#7E5A3B', '#E5E3DD', '#B8B5AE', '#5A5D60'];
const CEILING_SWATCHES = ['#FFFFFF', '#F5F4F0', '#EAE8E2', '#D8D6D0'];

const ITEM_SVGS = {
  sofa: '<rect x="3" y="10" width="18" height="7" rx="2"/><path d="M5 10V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M5 17v2M19 17v2"/>',
  armchair: '<rect x="5" y="10" width="14" height="7" rx="2"/><path d="M7 10V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3"/><path d="M7 17v2M17 17v2"/>',
  coffee_table: '<rect x="3" y="9" width="18" height="3" rx="1"/><path d="M5 12v6M19 12v6M6 15h12"/>',
  dining_table: '<rect x="2" y="7" width="20" height="3" rx="1"/><path d="M5 10v9M19 10v9"/>',
  chair: '<path d="M7 4v8h10"/><path d="M7 12v8M17 12v8"/>',
  bed: '<rect x="3" y="10" width="18" height="8" rx="1"/><path d="M4 10V6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v4"/><path d="M6 10V8h5v2M13 10V8h5v2"/>',
  wardrobe: '<rect x="4" y="3" width="16" height="18" rx="1"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="9" y1="10" x2="9" y2="14"/><line x1="15" y1="10" x2="15" y2="14"/>',
  tv_stand: '<rect x="3" y="13" width="18" height="5" rx="1"/><rect x="6" y="4" width="12" height="7" rx="1"/><line x1="12" y1="11" x2="12" y2="13"/>',
  desk: '<rect x="3" y="7" width="18" height="3" rx="1"/><path d="M5 10v9M14 10v9M19 10v9M14 14h5"/>',
  bookshelf: '<rect x="5" y="3" width="14" height="18" rx="1"/><line x1="5" y1="9" x2="19" y2="9"/><line x1="5" y1="15" x2="19" y2="15"/>',
  lamp: '<path d="M8 4h8l2 6H6l2-6z"/><line x1="12" y1="10" x2="12" y2="20"/><line x1="8" y1="20" x2="16" y2="20"/>',
  plant: '<path d="M8 14h8l-1 6H9l-1-6z"/><path d="M12 14V7"/><path d="M12 10c-3 0-5-2-5-5 3 0 5 2 5 5z"/><path d="M12 11c3 0 5-2 5-5-3 0-5 2-5 5z"/>',
  rug: '<rect x="3" y="6" width="18" height="12" rx="1"/><rect x="6" y="9" width="12" height="6" rx="0.5"/>',
  door: '<rect x="6" y="3" width="12" height="18"/><circle cx="15" cy="12" r="1"/>',
  window: '<rect x="3" y="5" width="18" height="14" rx="1"/><line x1="12" y1="5" x2="12" y2="19"/><line x1="3" y1="12" x2="21" y2="12"/>',
};

// App State
let projects = [];
let activeProjectId = null;
let currentState = null; // deep clone of active project
let selectedItemId = null;
let catalogFilter = 'all';

const undoStack = [];
const redoStack = [];
const MAX_HISTORY = 40;
let batchSnapshot = null;

let scene3d = null;
let toastTimer = null;

// DOM Refs
const $ = (id) => document.getElementById(id);

function showToast(msg, isError = false) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.toggle('error', isError);
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 3200);
}

function formatDate(ts) {
  try {
    return new Date(ts).toLocaleString('uz-UZ', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

// History / Undo / Redo
function updateUndoRedoButtons() {
  $('btn-undo').disabled = undoStack.length === 0;
  $('btn-redo').disabled = redoStack.length === 0;
}

function pushUndoSnapshot(snapshot = null) {
  const snap = snapshot ? deepClone(snapshot) : deepClone(currentState);
  undoStack.push(snap);
  if (undoStack.length > MAX_HISTORY) undoStack.shift();
  redoStack.length = 0;
  updateUndoRedoButtons();
}

function beginBatchEdit() {
  if (!batchSnapshot) {
    batchSnapshot = deepClone(currentState);
  }
}

function commitBatchEdit() {
  if (!batchSnapshot) return;
  if (JSON.stringify(batchSnapshot) !== JSON.stringify(currentState)) {
    pushUndoSnapshot(batchSnapshot);
    persistActiveProject(false);
  }
  batchSnapshot = null;
}

function undo() {
  if (undoStack.length === 0) return;
  redoStack.push(deepClone(currentState));
  currentState = undoStack.pop();
  if (selectedItemId && !currentState.items.some((i) => i.id === selectedItemId)) {
    selectedItemId = null;
  }
  syncAllAfterStateChange();
  persistActiveProject(false);
  updateUndoRedoButtons();
  showToast('Oxirgi amal bekor qilindi');
}

function redo() {
  if (redoStack.length === 0) return;
  undoStack.push(deepClone(currentState));
  currentState = redoStack.pop();
  if (selectedItemId && !currentState.items.some((i) => i.id === selectedItemId)) {
    selectedItemId = null;
  }
  syncAllAfterStateChange();
  persistActiveProject(false);
  updateUndoRedoButtons();
  showToast('Amal qayta bajarildi');
}

// Persistence
function persistActiveProject(notify = false) {
  currentState.updatedAt = Date.now();
  const idx = projects.findIndex((p) => p.id === currentState.id);
  if (idx >= 0) {
    projects[idx] = deepClone(currentState);
  } else {
    projects.unshift(deepClone(currentState));
  }
  activeProjectId = currentState.id;

  const res = saveProjects(projects, activeProjectId);
  if (!res.ok) {
    showToast(res.error, true);
  } else if (notify) {
    showToast('Loyiha muvaffaqiyatli saqlandi');
  }
}

// Selection & Tabs
function setRightTab(tabName) {
  const isRoom = tabName === 'room';
  $('tab-btn-room').classList.toggle('active', isRoom);
  $('tab-btn-item').classList.toggle('active', !isRoom);
  $('right-tab-room').hidden = !isRoom;
  $('right-tab-item').hidden = isRoom;
}

function setLeftTab(tabName) {
  const isCat = tabName === 'catalog';
  document.querySelectorAll('[data-left-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.leftTab === tabName);
  });
  $('left-tab-catalog').hidden = !isCat;
  $('left-tab-scene-list').hidden = isCat;
}

function selectItem(itemId, switchTab = true) {
  selectedItemId = itemId;
  scene3d?.setSelectedId(itemId);
  renderSceneItemsList();
  renderItemInspector();
  if (itemId && switchTab) {
    setRightTab('item');
  } else if (!itemId) {
    setRightTab('room');
  }
}

function getSelectedItem() {
  if (!selectedItemId || !currentState) return null;
  return currentState.items.find((i) => i.id === selectedItemId) || null;
}

// Rendering UI
function renderSwatches(containerId, colors, currentHex, onSelect) {
  const container = $(containerId);
  container.innerHTML = '';

  const normalizedCurrent = (currentHex || '').toUpperCase();

  colors.forEach((hex) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn';
    if (hex.toUpperCase() === normalizedCurrent) {
      btn.classList.add('active');
    }
    btn.style.backgroundColor = hex;
    btn.title = hex;
    btn.setAttribute('aria-label', `Rang ${hex}`);
    btn.addEventListener('click', () => onSelect(hex));
    container.appendChild(btn);
  });

  // Custom native color picker
  const wrap = document.createElement('label');
  wrap.className = 'color-picker-wrap';
  wrap.title = 'Boshqa rang tanlash';
  const input = document.createElement('input');
  input.type = 'color';
  input.className = 'color-picker-input';
  input.value = /^#[0-9A-F]{6}$/i.test(currentHex || '') ? currentHex : '#FFFFFF';
  input.addEventListener('focus', () => beginBatchEdit());
  input.addEventListener('input', (e) => onSelect(e.target.value, true));
  input.addEventListener('change', () => commitBatchEdit());
  wrap.appendChild(input);
  container.appendChild(wrap);
}

function renderCatalog() {
  const list = $('catalog-list');
  list.innerHTML = '';

  const items = CATALOG_ITEMS.filter((c) => {
    if (catalogFilter === 'all') return true;
    return c.category === catalogFilter;
  });

  items.forEach((meta) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'catalog-card';
    card.innerHTML = `
      <div class="catalog-icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          ${ITEM_SVGS[meta.type] || '<rect x="4" y="4" width="16" height="16"/>'}
        </svg>
      </div>
      <div class="catalog-info">
        <span class="catalog-name">${meta.name}</span>
        <span class="catalog-meta">${meta.shortDesc} · ${meta.width.toFixed(2)}×${meta.depth.toFixed(2)} m</span>
      </div>
      <span class="catalog-add" aria-hidden="true">+</span>
    `;
    card.addEventListener('click', () => addItemToRoom(meta.type));
    list.appendChild(card);
  });
}

function renderSceneItemsList() {
  const list = $('scene-items-list');
  const count = currentState?.items?.length || 0;
  $('item-count-badge').textContent = String(count);

  if (count === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <p class="empty-title">Xona bo‘sh</p>
        <p class="empty-desc">“Qo‘shish” bo‘limidan mebel, eshik yoki deraza qo‘shing.</p>
      </div>
    `;
    return;
  }

  list.innerHTML = '';
  currentState.items.forEach((item) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'scene-item-row';
    if (item.id === selectedItemId) row.classList.add('active');
    row.innerHTML = `
      <div class="scene-item-main">
        <span class="scene-item-title">${item.name}</span>
        <span class="scene-item-dim tabular">${item.width.toFixed(2)} × ${item.depth.toFixed(2)} × ${item.height.toFixed(2)} m</span>
      </div>
      <span class="scene-item-dim">${item.isOpening ? 'Tuzilma' : 'Mebel'}</span>
    `;
    row.addEventListener('click', () => {
      selectItem(item.id, true);
      closeMobileDrawers();
    });
    list.appendChild(row);
  });
}

function renderRoomControls() {
  const r = currentState.room;
  $('room-name-top').value = currentState.name;
  $('input-room-name').value = currentState.name;

  $('range-room-width').value = r.width;
  $('input-room-width').value = r.width.toFixed(1);
  $('range-room-length').value = r.length;
  $('input-room-length').value = r.length.toFixed(1);
  $('range-room-height').value = r.height;
  $('input-room-height').value = r.height.toFixed(2);

  $('select-floor-type').value = r.floorType || 'wood';
  $('chk-show-ceiling').checked = Boolean(r.showCeiling);
  $('chk-wall-cutaway').checked = r.wallCutaway !== false;

  renderSwatches('wall-swatches', WALL_SWATCHES, r.wallColor, (hex, live) => {
    if (!live) pushUndoSnapshot();
    currentState.room.wallColor = hex;
    scene3d.syncState(currentState, selectedItemId);
    if (!live) {
      renderRoomControls();
      persistActiveProject(false);
    }
  });

  renderSwatches('floor-swatches', FLOOR_SWATCHES, r.floorColor, (hex, live) => {
    if (!live) pushUndoSnapshot();
    currentState.room.floorColor = hex;
    scene3d.syncState(currentState, selectedItemId);
    if (!live) {
      renderRoomControls();
      persistActiveProject(false);
    }
  });

  renderSwatches('ceiling-swatches', CEILING_SWATCHES, r.ceilingColor, (hex, live) => {
    if (!live) pushUndoSnapshot();
    currentState.room.ceilingColor = hex;
    scene3d.syncState(currentState, selectedItemId);
    if (!live) {
      renderRoomControls();
      persistActiveProject(false);
    }
  });

  updateHudStats();
}

function updateHudStats() {
  const r = currentState.room;
  const count = currentState.items.length;
  $('hud-room-stats').textContent = `${r.width.toFixed(1)} × ${r.length.toFixed(1)} × ${r.height.toFixed(2)} m · ${count} ta obyekt`;
}

function renderItemInspector() {
  const item = getSelectedItem();
  if (!item) {
    $('no-item-selected').hidden = false;
    $('item-inspector').hidden = true;
    return;
  }

  $('no-item-selected').hidden = true;
  $('item-inspector').hidden = false;

  const meta = getCatalogMeta(item.type);
  $('sel-item-type').textContent = item.isOpening ? 'Eshik va deraza' : 'Mebel';
  $('sel-item-name').textContent = item.name;

  // Toggle Opening vs Furniture sections
  $('opening-controls').hidden = !item.isOpening;
  $('furniture-pos-controls').hidden = Boolean(item.isOpening);
  $('item-depth-row').hidden = Boolean(item.isOpening);

  if (item.isOpening) {
    document.querySelectorAll('.wall-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.wall === item.wall);
    });
    const wallLen = item.wall === 'north' || item.wall === 'south' ? currentState.room.width : currentState.room.length;
    const maxOff = Math.max(0, wallLen / 2 - item.width / 2 - 0.06);
    $('range-wall-offset').min = (-maxOff).toFixed(2);
    $('range-wall-offset').max = maxOff.toFixed(2);
    $('range-wall-offset').value = item.wallOffset.toFixed(2);
    $('input-wall-offset').min = (-maxOff).toFixed(2);
    $('input-wall-offset').max = maxOff.toFixed(2);
    $('input-wall-offset').value = item.wallOffset.toFixed(2);

    const isWindow = item.type === 'window';
    $('window-elevation-row').hidden = !isWindow;
    if (isWindow) {
      const maxElev = Math.max(0.2, currentState.room.height - item.height - 0.06);
      $('range-opening-elev').max = maxElev.toFixed(2);
      $('input-opening-elev').max = maxElev.toFixed(2);
      $('range-opening-elev').value = item.elevation.toFixed(2);
      $('input-opening-elev').value = item.elevation.toFixed(2);
    }
  } else {
    $('input-item-x').value = item.x.toFixed(2);
    $('input-item-z').value = item.z.toFixed(2);
    $('range-item-rot').value = Math.round(item.rotation || 0);
    $('input-item-rot').value = Math.round(item.rotation || 0);
  }

  // Dimensions clamped to room bounds
  const maxW = item.isOpening
    ? Math.max(0.6, (item.wall === 'north' || item.wall === 'south' ? currentState.room.width : currentState.room.length) - 0.16)
    : Math.min(meta.maxW, currentState.room.width - 0.1);
  const maxD = Math.min(meta.maxD, currentState.room.length - 0.1);
  const maxH = Math.min(meta.maxH, currentState.room.height - (item.isOpening ? 0.1 : 0));

  $('range-item-w').min = meta.minW;
  $('range-item-w').max = maxW.toFixed(2);
  $('range-item-w').value = item.width.toFixed(2);
  $('input-item-w').min = meta.minW;
  $('input-item-w').max = maxW.toFixed(2);
  $('input-item-w').value = item.width.toFixed(2);

  if (!item.isOpening) {
    $('range-item-d').min = meta.minD;
    $('range-item-d').max = maxD.toFixed(2);
    $('range-item-d').value = item.depth.toFixed(2);
    $('input-item-d').min = meta.minD;
    $('input-item-d').max = maxD.toFixed(2);
    $('input-item-d').value = item.depth.toFixed(2);
  }

  $('range-item-h').min = meta.minH;
  $('range-item-h').max = maxH.toFixed(2);
  $('range-item-h').value = item.height.toFixed(2);
  $('input-item-h').min = meta.minH;
  $('input-item-h').max = maxH.toFixed(2);
  $('input-item-h').value = item.height.toFixed(2);

  // Swatches
  renderSwatches('item-swatches', meta.swatches, item.color, (hex, live) => {
    if (!live) pushUndoSnapshot();
    item.color = hex;
    scene3d.updateSingleItem(item);
    if (!live) {
      renderItemInspector();
      persistActiveProject(false);
    }
  });

  // Lamp light toggle (ONLY for lamp)
  const hasLight = Boolean(meta.hasLightToggle);
  $('lamp-light-section').hidden = !hasLight;
  if (hasLight) {
    $('btn-toggle-lamp').textContent = item.lightOn
      ? 'Chiroq yoniq — O‘chirish'
      : 'Chiroq o‘chiq — Yoqish';
  }
}

function syncAllAfterStateChange() {
  currentState.items.forEach((item) => clampItemToRoom(item, currentState.room));
  scene3d?.syncState(currentState, selectedItemId);
  renderRoomControls();
  renderSceneItemsList();
  renderItemInspector();
}

// Item Actions
function addItemToRoom(type) {
  const meta = getCatalogMeta(type);
  pushUndoSnapshot();

  const offsetIndex = (currentState.items.length % 5) - 2;
  const newItem = {
    id: generateId('item'),
    type: meta.type,
    name: meta.name,
    isOpening: Boolean(meta.isOpening),
    wall: 'north',
    wallOffset: offsetIndex * 0.45,
    elevation: meta.defaultElevation ?? 0,
    x: offsetIndex * 0.35,
    z: offsetIndex * 0.25,
    rotation: 0,
    width: meta.width,
    depth: meta.depth,
    height: meta.height,
    color: meta.defaultColor,
    lightOn: Boolean(meta.hasLightToggle),
  };

  clampItemToRoom(newItem, currentState.room);
  currentState.items.push(newItem);
  selectedItemId = newItem.id;

  scene3d.syncState(currentState, selectedItemId);
  renderSceneItemsList();
  renderItemInspector();
  updateHudStats();
  setRightTab('item');
  persistActiveProject(false);
  closeMobileDrawers();
  showToast(`${meta.name} qo‘shildi`);
}

function duplicateSelectedItem() {
  const item = getSelectedItem();
  if (!item) return;
  pushUndoSnapshot();

  const copy = deepClone(item);
  copy.id = generateId('item');
  if (copy.isOpening) {
    copy.wallOffset += copy.width * 0.65;
  } else {
    copy.x += 0.35;
    copy.z += 0.35;
  }
  clampItemToRoom(copy, currentState.room);
  currentState.items.push(copy);
  selectedItemId = copy.id;

  scene3d.syncState(currentState, selectedItemId);
  renderSceneItemsList();
  renderItemInspector();
  updateHudStats();
  persistActiveProject(false);
  showToast(`${copy.name} nusxalandi`);
}

function deleteSelectedItem() {
  const item = getSelectedItem();
  if (!item) return;
  pushUndoSnapshot();

  const removedName = item.name;
  currentState.items = currentState.items.filter((i) => i.id !== item.id);
  selectedItemId = null;

  scene3d.syncState(currentState, null);
  renderSceneItemsList();
  renderItemInspector();
  updateHudStats();
  setRightTab('room');
  persistActiveProject(false);
  showToast(`${removedName} o‘chirildi`);
}

// Projects Modal
function renderProjectsModalList() {
  const container = $('projects-list');
  container.innerHTML = '';

  if (projects.length === 0) {
    container.innerHTML = '<p class="empty-desc">Saqlangan loyihalar mavjud emas.</p>';
    return;
  }

  projects.forEach((proj) => {
    const card = document.createElement('div');
    card.className = 'project-card';
    if (proj.id === currentState.id) card.classList.add('active');

    card.innerHTML = `
      <div class="project-info">
        <div class="project-name">${proj.name}${proj.id === currentState.id ? ' (ochiq)' : ''}</div>
        <div class="project-meta tabular">
          ${proj.room.width.toFixed(1)}×${proj.room.length.toFixed(1)} m · ${proj.items.length} ta obyekt · ${formatDate(proj.updatedAt)}
        </div>
      </div>
      <div class="project-btns">
        <button class="secondary-btn" data-action="open" type="button">Ochish</button>
        <button class="secondary-btn" data-action="dup" type="button">Nusxa</button>
        <button class="danger-btn" data-action="del" type="button">O‘chirish</button>
      </div>
    `;

    card.querySelector('[data-action="open"]').addEventListener('click', () => {
      openProject(proj.id);
      closeModal('modal-projects');
    });

    card.querySelector('[data-action="dup"]').addEventListener('click', () => {
      const clone = deepClone(proj);
      clone.id = generateId('proj');
      clone.name = `${proj.name} (nusxa)`;
      clone.updatedAt = Date.now();
      projects.unshift(clone);
      const res = saveProjects(projects, currentState.id);
      if (!res.ok) showToast(res.error, true);
      else showToast('Loyiha nusxalandi');
      renderProjectsModalList();
    });

    card.querySelector('[data-action="del"]').addEventListener('click', () => {
      if (projects.length <= 1) {
        showToast('Kamida bitta loyiha qolishi kerak', true);
        return;
      }
      projects = projects.filter((p) => p.id !== proj.id);
      if (proj.id === currentState.id) {
        currentState = deepClone(projects[0]);
        selectedItemId = null;
        undoStack.length = 0;
        redoStack.length = 0;
        updateUndoRedoButtons();
        syncAllAfterStateChange();
        scene3d.resetCamera();
      }
      const res = saveProjects(projects, currentState.id);
      if (!res.ok) showToast(res.error, true);
      else showToast('Loyiha o‘chirildi');
      renderProjectsModalList();
    });

    container.appendChild(card);
  });
}

function openProject(projectId) {
  const target = projects.find((p) => p.id === projectId);
  if (!target) return;
  currentState = deepClone(target);
  activeProjectId = currentState.id;
  selectedItemId = null;
  undoStack.length = 0;
  redoStack.length = 0;
  updateUndoRedoButtons();
  saveProjects(projects, activeProjectId);
  syncAllAfterStateChange();
  scene3d.resetCamera();
  setRightTab('room');
  showToast(`"${currentState.name}" loyihasi ochildi`);
}

// Modals & Mobile Drawers
function openModal(id) {
  $(id).hidden = false;
}

function closeModal(id) {
  $(id).hidden = true;
}

function openMobileDrawer(side) {
  closeMobileDrawers();
  if (side === 'left') $('left-panel').classList.add('open');
  if (side === 'right') $('right-panel').classList.add('open');
  $('drawer-backdrop').hidden = false;
}

function closeMobileDrawers() {
  $('left-panel').classList.remove('open');
  $('right-panel').classList.remove('open');
  $('drawer-backdrop').hidden = true;
}

// Wire All Event Listeners
function bindUiEvents() {
  // Mobile drawers
  $('btn-mobile-catalog').addEventListener('click', () => openMobileDrawer('left'));
  $('btn-mobile-inspector').addEventListener('click', () => openMobileDrawer('right'));
  $('btn-close-left').addEventListener('click', closeMobileDrawers);
  $('btn-close-right').addEventListener('click', closeMobileDrawers);
  $('drawer-backdrop').addEventListener('click', closeMobileDrawers);

  // Left & Right tabs
  document.querySelectorAll('[data-left-tab]').forEach((btn) => {
    btn.addEventListener('click', () => setLeftTab(btn.dataset.leftTab));
  });
  document.querySelectorAll('[data-right-tab]').forEach((btn) => {
    btn.addEventListener('click', () => setRightTab(btn.dataset.rightTab));
  });

  // Catalog filter
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      catalogFilter = btn.dataset.cat;
      document.querySelectorAll('.filter-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderCatalog();
    });
  });

  // Undo / Redo
  $('btn-undo').addEventListener('click', undo);
  $('btn-redo').addEventListener('click', redo);

  // View Switcher & Camera Reset
  $('btn-view-3d').addEventListener('click', () => {
    $('btn-view-3d').classList.add('active');
    $('btn-view-top').classList.remove('active');
    scene3d.setViewMode('3d');
  });

  $('btn-view-top').addEventListener('click', () => {
    $('btn-view-top').classList.add('active');
    $('btn-view-3d').classList.remove('active');
    scene3d.setViewMode('top');
  });

  $('btn-reset-cam').addEventListener('click', () => {
    scene3d.resetCamera();
  });

  // Room Name Sync
  const handleNameChange = (val, commit = false) => {
    const clean = val.trim() || 'Nomsiz xona';
    if (commit) pushUndoSnapshot();
    currentState.name = clean;
    $('room-name-top').value = val;
    $('input-room-name').value = val;
    if (commit) {
      $('room-name-top').value = clean;
      $('input-room-name').value = clean;
      persistActiveProject(false);
    }
  };
  $('room-name-top').addEventListener('input', (e) => handleNameChange(e.target.value, false));
  $('room-name-top').addEventListener('change', (e) => handleNameChange(e.target.value, true));
  $('input-room-name').addEventListener('input', (e) => handleNameChange(e.target.value, false));
  $('input-room-name').addEventListener('change', (e) => handleNameChange(e.target.value, true));

  // Room Dimension Controls
  const bindRoomDim = (rangeId, inputId, prop, min, max) => {
    const applyVal = (raw) => {
      const val = Math.min(max, Math.max(min, Number(raw) || min));
      currentState.room[prop] = Number(val.toFixed(2));
      $(rangeId).value = currentState.room[prop];
      $(inputId).value = prop === 'height' ? currentState.room[prop].toFixed(2) : currentState.room[prop].toFixed(1);
      syncAllAfterStateChange();
    };
    $(rangeId).addEventListener('pointerdown', beginBatchEdit);
    $(rangeId).addEventListener('input', (e) => applyVal(e.target.value));
    $(rangeId).addEventListener('change', commitBatchEdit);

    $(inputId).addEventListener('focus', beginBatchEdit);
    $(inputId).addEventListener('change', (e) => {
      applyVal(e.target.value);
      commitBatchEdit();
    });
  };

  bindRoomDim('range-room-width', 'input-room-width', 'width', 2.5, 12);
  bindRoomDim('range-room-length', 'input-room-length', 'length', 2.5, 12);
  bindRoomDim('range-room-height', 'input-room-height', 'height', 2.2, 4.5);

  $('select-floor-type').addEventListener('change', (e) => {
    pushUndoSnapshot();
    currentState.room.floorType = e.target.value;
    scene3d.syncState(currentState, selectedItemId);
    persistActiveProject(false);
  });

  $('chk-show-ceiling').addEventListener('change', (e) => {
    pushUndoSnapshot();
    currentState.room.showCeiling = e.target.checked;
    scene3d.syncState(currentState, selectedItemId);
    persistActiveProject(false);
  });

  $('chk-wall-cutaway').addEventListener('change', (e) => {
    pushUndoSnapshot();
    currentState.room.wallCutaway = e.target.checked;
    scene3d.syncState(currentState, selectedItemId);
    persistActiveProject(false);
  });

  // Selected Item Controls
  $('btn-deselect').addEventListener('click', () => selectItem(null));

  const bindItemNum = (id, prop) => {
    $(id).addEventListener('focus', beginBatchEdit);
    $(id).addEventListener('input', (e) => {
      const item = getSelectedItem();
      if (!item) return;
      const val = Number(e.target.value);
      if (Number.isNaN(val)) return;
      item[prop] = val;
      clampItemToRoom(item, currentState.room);
      scene3d.updateSingleItem(item);
      $(id).value = item[prop].toFixed(2);
    });
    $(id).addEventListener('change', () => {
      renderItemInspector();
      commitBatchEdit();
    });
  };
  bindItemNum('input-item-x', 'x');
  bindItemNum('input-item-z', 'z');

  // Rotation Slider & Number & Quick Buttons
  const applyRot = (deg) => {
    const item = getSelectedItem();
    if (!item || item.isOpening) return;
    let normalized = ((Number(deg) || 0) + 180) % 360;
    if (normalized < 0) normalized += 360;
    normalized -= 180;
    item.rotation = normalized;
    clampItemToRoom(item, currentState.room);
    scene3d.updateSingleItem(item);
    $('range-item-rot').value = Math.round(item.rotation);
    $('input-item-rot').value = Math.round(item.rotation);
    $('input-item-x').value = item.x.toFixed(2);
    $('input-item-z').value = item.z.toFixed(2);
  };

  $('range-item-rot').addEventListener('pointerdown', beginBatchEdit);
  $('range-item-rot').addEventListener('input', (e) => applyRot(e.target.value));
  $('range-item-rot').addEventListener('change', commitBatchEdit);
  $('input-item-rot').addEventListener('focus', beginBatchEdit);
  $('input-item-rot').addEventListener('change', (e) => {
    applyRot(e.target.value);
    commitBatchEdit();
  });

  document.querySelectorAll('.quick-rot-row [data-rot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = getSelectedItem();
      if (!item || item.isOpening) return;
      pushUndoSnapshot();
      applyRot((item.rotation || 0) + Number(btn.dataset.rot));
      persistActiveProject(false);
    });
  });

  // Opening Wall Placement & Offset & Elevation
  document.querySelectorAll('.wall-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = getSelectedItem();
      if (!item || !item.isOpening) return;
      pushUndoSnapshot();
      item.wall = btn.dataset.wall;
      clampItemToRoom(item, currentState.room);
      scene3d.updateSingleItem(item);
      renderItemInspector();
      persistActiveProject(false);
    });
  });

  const bindOpeningSlider = (rangeId, inputId, prop) => {
    const apply = (raw) => {
      const item = getSelectedItem();
      if (!item || !item.isOpening) return;
      item[prop] = Number(raw) || 0;
      clampItemToRoom(item, currentState.room);
      scene3d.updateSingleItem(item);
      $(rangeId).value = item[prop].toFixed(2);
      $(inputId).value = item[prop].toFixed(2);
    };
    $(rangeId).addEventListener('pointerdown', beginBatchEdit);
    $(rangeId).addEventListener('input', (e) => apply(e.target.value));
    $(rangeId).addEventListener('change', commitBatchEdit);
    $(inputId).addEventListener('focus', beginBatchEdit);
    $(inputId).addEventListener('change', (e) => {
      apply(e.target.value);
      commitBatchEdit();
    });
  };
  bindOpeningSlider('range-wall-offset', 'input-wall-offset', 'wallOffset');
  bindOpeningSlider('range-opening-elev', 'input-opening-elev', 'elevation');

  // Item Dimensions (W, D, H)
  const bindItemDim = (rangeId, inputId, prop) => {
    const apply = (raw) => {
      const item = getSelectedItem();
      if (!item) return;
      const meta = getCatalogMeta(item.type);
      const val = Number(raw);
      if (Number.isNaN(val)) return;
      const minMap = { width: meta.minW, depth: meta.minD, height: meta.minH };
      item[prop] = Math.max(minMap[prop], val);
      clampItemToRoom(item, currentState.room);
      scene3d.updateSingleItem(item);
      renderSceneItemsList();
      $(rangeId).value = item[prop].toFixed(2);
      $(inputId).value = item[prop].toFixed(2);
      if (!item.isOpening) {
        $('input-item-x').value = item.x.toFixed(2);
        $('input-item-z').value = item.z.toFixed(2);
      }
    };
    $(rangeId).addEventListener('pointerdown', beginBatchEdit);
    $(rangeId).addEventListener('input', (e) => apply(e.target.value));
    $(rangeId).addEventListener('change', () => {
      renderItemInspector();
      commitBatchEdit();
    });
    $(inputId).addEventListener('focus', beginBatchEdit);
    $(inputId).addEventListener('change', (e) => {
      apply(e.target.value);
      renderItemInspector();
      commitBatchEdit();
    });
  };
  bindItemDim('range-item-w', 'input-item-w', 'width');
  bindItemDim('range-item-d', 'input-item-d', 'depth');
  bindItemDim('range-item-h', 'input-item-h', 'height');

  // Lamp toggle
  $('btn-toggle-lamp').addEventListener('click', () => {
    const item = getSelectedItem();
    if (!item || item.type !== 'lamp') return;
    pushUndoSnapshot();
    item.lightOn = !item.lightOn;
    scene3d.updateSingleItem(item);
    renderItemInspector();
    persistActiveProject(false);
  });

  // Duplicate & Delete Item
  $('btn-duplicate-item').addEventListener('click', duplicateSelectedItem);
  $('btn-delete-item').addEventListener('click', deleteSelectedItem);

  // Topbar Project Actions
  $('btn-new-room').addEventListener('click', () => openModal('modal-new-room'));
  $('btn-projects').addEventListener('click', () => {
    renderProjectsModalList();
    openModal('modal-projects');
  });
  $('btn-save').addEventListener('click', () => persistActiveProject(true));

  $('btn-export-png').addEventListener('click', () => {
    const url = scene3d.exportPngDataUrl();
    if (!url) {
      showToast('Rasmni eksport qilishda xatolik yuz berdi', true);
      return;
    }
    const safeName = (currentState.name || 'xona-dizayni')
      .toLowerCase()
      .replace(/[^a-z0-9\u0400-\u04FF_-]+/gi, '-');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeName}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('PNG rasm yuklab olindi');
  });

  // Modals close & submit
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.hidden = true;
    });
  });

  $('form-new-room').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('new-room-name').value.trim() || 'Yangi xona';
    const w = Math.min(12, Math.max(2.5, Number($('new-room-w').value) || 5));
    const l = Math.min(12, Math.max(2.5, Number($('new-room-l').value) || 4.2));
    const h = Math.min(4.5, Math.max(2.2, Number($('new-room-h').value) || 2.8));

    const newProj = createBlankProject(name, w, l, h);
    projects.unshift(deepClone(newProj));
    currentState = deepClone(newProj);
    activeProjectId = currentState.id;
    selectedItemId = null;
    undoStack.length = 0;
    redoStack.length = 0;
    updateUndoRedoButtons();

    const res = saveProjects(projects, activeProjectId);
    if (!res.ok) showToast(res.error, true);
    else showToast(`"${name}" xonasi yaratildi`);

    syncAllAfterStateChange();
    scene3d.resetCamera();
    setRightTab('room');
    closeModal('modal-new-room');
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if (isTyping) return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      redo();
      return;
    }

    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (selectedItemId) {
        e.preventDefault();
        deleteSelectedItem();
      }
    } else if (e.key.toLowerCase() === 'r') {
      const item = getSelectedItem();
      if (item && !item.isOpening) {
        pushUndoSnapshot();
        item.rotation = (((item.rotation || 0) + 45 + 180) % 360) - 180;
        clampItemToRoom(item, currentState.room);
        scene3d.updateSingleItem(item);
        renderItemInspector();
        persistActiveProject(false);
      }
    } else if (e.key === 'Escape') {
      selectItem(null);
      closeMobileDrawers();
    }
  });
}

// Initialize Application
function init() {
  const loaded = loadProjects();
  projects = loaded.projects;
  activeProjectId = loaded.activeId;
  const activeProj = projects.find((p) => p.id === activeProjectId) || projects[0];
  currentState = deepClone(activeProj);

  if (!loaded.ok && loaded.error) {
    showToast(loaded.error, true);
  }

  renderCatalog();
  bindUiEvents();

  let dragBeforeSnap = null;
  scene3d = new RoomScene3D($('viewport-canvas'), {
    onSelect: (id) => {
      selectedItemId = id;
      renderSceneItemsList();
      renderItemInspector();
      if (id) setRightTab('item');
      else setRightTab('room');
    },
    onDragStart: () => {
      dragBeforeSnap = deepClone(currentState);
    },
    onItemMoveLive: (item) => {
      if (item.id === selectedItemId) {
        if (item.isOpening) {
          document.querySelectorAll('.wall-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.wall === item.wall);
          });
          const wallLen = item.wall === 'north' || item.wall === 'south' ? currentState.room.width : currentState.room.length;
          const maxOff = Math.max(0, wallLen / 2 - item.width / 2 - 0.06);
          $('range-wall-offset').min = (-maxOff).toFixed(2);
          $('range-wall-offset').max = maxOff.toFixed(2);
          $('range-wall-offset').value = item.wallOffset.toFixed(2);
          $('input-wall-offset').value = item.wallOffset.toFixed(2);
        } else {
          $('input-item-x').value = item.x.toFixed(2);
          $('input-item-z').value = item.z.toFixed(2);
        }
      }
    },
    onDragEnd: () => {
      if (dragBeforeSnap) {
        pushUndoSnapshot(dragBeforeSnap);
        dragBeforeSnap = null;
      }
      renderItemInspector();
      persistActiveProject(false);
    },
    onContextError: (message) => {
      $('webgl-fallback-msg').textContent = message;
      $('webgl-fallback').hidden = false;
    },
  });

  syncAllAfterStateChange();
  scene3d.resetCamera();
  updateUndoRedoButtons();
}

init();
