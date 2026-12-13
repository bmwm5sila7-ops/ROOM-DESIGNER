const PROJECTS_KEY = 'room_designer_projects_v1';
const ACTIVE_ID_KEY = 'room_designer_active_id_v1';

export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function createStarterProject() {
  return {
    id: generateId('proj'),
    name: 'Zamonaviy mehmonxona',
    updatedAt: Date.now(),
    room: {
      width: 5.6,
      length: 4.8,
      height: 2.85,
      wallColor: '#F3F2EE',
      floorColor: '#C5A27B',
      floorType: 'wood',
      ceilingColor: '#FFFFFF',
      showCeiling: false,
      wallCutaway: true,
    },
    items: [
      {
        id: generateId('item'),
        type: 'window',
        name: 'Panoramali deraza',
        isOpening: true,
        wall: 'north',
        wallOffset: 0,
        elevation: 0.85,
        x: 0,
        z: -2.4,
        rotation: 0,
        width: 2.2,
        depth: 0.18,
        height: 1.5,
        color: '#FFFFFF',
        lightOn: false,
      },
      {
        id: generateId('item'),
        type: 'door',
        name: 'Yog‘och eshik',
        isOpening: true,
        wall: 'west',
        wallOffset: 1.35,
        elevation: 0,
        x: -2.8,
        z: 1.35,
        rotation: 90,
        width: 0.92,
        depth: 0.16,
        height: 2.1,
        color: '#A97E54',
        lightOn: false,
      },
      {
        id: generateId('item'),
        type: 'rug',
        name: 'Jun gilam',
        isOpening: false,
        x: 0.1,
        z: -0.25,
        rotation: 0,
        width: 2.6,
        depth: 1.8,
        height: 0.02,
        color: '#E5E1D8',
        lightOn: false,
      },
      {
        id: generateId('item'),
        type: 'sofa',
        name: 'Minimalist divan',
        isOpening: false,
        x: 0.1,
        z: -1.35,
        rotation: 0,
        width: 2.25,
        depth: 0.94,
        height: 0.82,
        color: '#D5D1C8',
        lightOn: false,
      },
      {
        id: generateId('item'),
        type: 'coffee_table',
        name: 'Jurnal stoli',
        isOpening: false,
        x: 0.1,
        z: -0.2,
        rotation: 0,
        width: 1.15,
        depth: 0.65,
        height: 0.42,
        color: '#B5895A',
        lightOn: false,
      },
      {
        id: generateId('item'),
        type: 'armchair',
        name: 'Yumshoq kreslo',
        isOpening: false,
        x: 1.65,
        z: -0.45,
        rotation: -55,
        width: 0.84,
        depth: 0.84,
        height: 0.82,
        color: '#8C938E',
        lightOn: false,
      },
      {
        id: generateId('item'),
        type: 'lamp',
        name: 'Pol chirog‘i',
        isOpening: false,
        x: -1.45,
        z: -1.5,
        rotation: 20,
        width: 0.42,
        depth: 0.42,
        height: 1.62,
        color: '#EFECE6',
        lightOn: true,
      },
      {
        id: generateId('item'),
        type: 'tv_stand',
        name: 'TV tumba',
        isOpening: false,
        x: 0.1,
        z: 1.85,
        rotation: 180,
        width: 1.8,
        depth: 0.46,
        height: 0.54,
        color: '#9C7248',
        lightOn: false,
      },
      {
        id: generateId('item'),
        type: 'plant',
        name: 'Xona o‘simligi',
        isOpening: false,
        x: 2.25,
        z: -1.85,
        rotation: 0,
        width: 0.5,
        depth: 0.5,
        height: 1.35,
        color: '#E7E4DC',
        lightOn: false,
      },
    ],
  };
}

export function createBlankProject(name = 'Yangi xona', width = 5.0, length = 4.2, height = 2.8) {
  return {
    id: generateId('proj'),
    name: name.trim() || 'Yangi xona',
    updatedAt: Date.now(),
    room: {
      width,
      length,
      height,
      wallColor: '#F4F3EF',
      floorColor: '#C5A27B',
      floorType: 'wood',
      ceilingColor: '#FFFFFF',
      showCeiling: false,
      wallCutaway: true,
    },
    items: [
      {
        id: generateId('item'),
        type: 'door',
        name: 'Yog‘och eshik',
        isOpening: true,
        wall: 'west',
        wallOffset: 0,
        elevation: 0,
        x: -width / 2,
        z: 0,
        rotation: 90,
        width: 0.9,
        depth: 0.16,
        height: 2.1,
        color: '#A97E54',
        lightOn: false,
      },
    ],
  };
}

function safeStorageAvailable() {
  try {
    const testKey = '__rd_storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function loadProjects() {
  if (!safeStorageAvailable()) {
    const starter = createStarterProject();
    return {
      ok: false,
      error: 'Brauzer xotirasi (localStorage) bloklangan. Loyihalar faqat joriy sessiyada saqlanadi.',
      projects: [starter],
      activeId: starter.id,
    };
  }

  try {
    const raw = window.localStorage.getItem(PROJECTS_KEY);
    let projects = [];
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        projects = parsed.filter((p) => p && typeof p === 'object' && p.room && Array.isArray(p.items));
      }
    }

    if (projects.length === 0) {
      const starter = createStarterProject();
      projects = [starter];
      window.localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
      window.localStorage.setItem(ACTIVE_ID_KEY, starter.id);
      return { ok: true, projects, activeId: starter.id };
    }

    const savedActiveId = window.localStorage.getItem(ACTIVE_ID_KEY);
    const activeExists = projects.some((p) => p.id === savedActiveId);
    const activeId = activeExists ? savedActiveId : projects[0].id;
    return { ok: true, projects, activeId };
  } catch (err) {
    const starter = createStarterProject();
    return {
      ok: false,
      error: `Saqlangan loyihalarni o‘qishda xatolik yuz berdi: ${err instanceof Error ? err.message : 'Noma’lum xato'}`,
      projects: [starter],
      activeId: starter.id,
    };
  }
}

export function saveProjects(projects, activeId) {
  if (!safeStorageAvailable()) {
    return {
      ok: false,
      error: 'Brauzer xotirasi (localStorage) mavjud emas.',
    };
  }
  try {
    window.localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    if (activeId) {
      window.localStorage.setItem(ACTIVE_ID_KEY, activeId);
    }
    return { ok: true };
  } catch (err) {
    const isQuota = err && (err.name === 'QuotaExceededError' || err.code === 22);
    return {
      ok: false,
      error: isQuota
        ? 'Xotira to‘ldi (localStorage kvotasi tugadi). Eski loyihalardan birini o‘chiring.'
        : 'Loyihani saqlashda xatolik yuz berdi.',
    };
  }
}
