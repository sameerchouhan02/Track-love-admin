export const DEFAULT_STATES_LIST = [
  'Central',
  'Delhi',
  'Uttar Pradesh',
  'Maharashtra',
  'Bihar',
  'Rajasthan',
  'Madhya Pradesh',
  'Haryana',
  'Punjab',
  'Karnataka'
];

export const DEFAULT_SECTIONS_CONFIG = {
  '1: Constitutional & Civil Rights': [
    'The Constitution of India, 1950 (Fundamental Rights & Duties)',
    'Digital Personal Data Protection (DPDP) Act, 2023 (Data Sovereignty)'
  ],
  '2: National Criminal & Security Codes': [
    'Bharatiya Nyaya Sanhita (BNS), 2023 / Indian Penal Code',
    'Information Technology (IT) Act, 2000 (Cyber Crimes & System Protections)'
  ],
  '3: Commerce, Labor, & Facilitation Codes': [
    'The Indian Contract Act, 1872 (Agreements & Safe-Harbor Transactions)',
    'Code on Wages & Industrial Relations (Intermediary Non-Employment Protections)'
  ]
};

export const DEFAULT_SECTION = '1: Constitutional & Civil Rights';

export const DEFAULT_ACTS_LIST = [
  'Digital Personal Data Protection (DPDP) Act, 2023',
  'The Constitution of India, 1950',
  'Bharatiya Nyaya Sanhita (BNS), 2023',
  'Information Technology (IT) Act, 2000',
  'POCSO Act, 2012',
  'The Indian Contract Act, 1872',
  'Code on Wages & Industrial Relations'
];

const CUSTOM_SECTIONS_STORAGE_KEY = 'tlo_law_custom_sections_v1';
const CUSTOM_STATES_STORAGE_KEY = 'tlo_law_custom_states_v1';
const CUSTOM_ACTS_STORAGE_KEY = 'tlo_law_custom_acts_v1';

export const loadStoredCustomSections = () => {
  try {
    const raw = localStorage.getItem(CUSTOM_SECTIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(([key]) => !/^Section [ABC]\b/i.test(key))
    );
  } catch {
    return {};
  }
};

export const saveStoredCustomSections = (sectionsMap) => {
  try {
    localStorage.setItem(CUSTOM_SECTIONS_STORAGE_KEY, JSON.stringify(sectionsMap));
  } catch {
    // Ignore storage quota issues
  }
};

const loadStoredList = (storageKey) => {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveStoredList = (storageKey, list) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(list));
  } catch {
    // Ignore storage quota issues
  }
};

export const loadStoredCustomStates = () => loadStoredList(CUSTOM_STATES_STORAGE_KEY);
export const saveStoredCustomStates = (statesList) => saveStoredList(CUSTOM_STATES_STORAGE_KEY, statesList);
export const loadStoredCustomActs = () => loadStoredList(CUSTOM_ACTS_STORAGE_KEY);
export const saveStoredCustomActs = (actsList) => saveStoredList(CUSTOM_ACTS_STORAGE_KEY, actsList);

export const mergeActsList = (...sources) => {
  const merged = [];
  const addAct = (val) => {
    const clean = String(val || '').trim();
    if (clean && !merged.includes(clean)) merged.push(clean);
  };
  for (const source of sources) {
    if (!Array.isArray(source)) continue;
    for (const entry of source) {
      if (typeof entry === 'string') addAct(entry);
      else if (entry && typeof entry === 'object') addAct(entry.act);
    }
  }
  return merged;
};

export const mergeSectionsConfig = (...mapsAndLists) => {
  const merged = {};
  const addEntry = (sectionName, moduleName) => {
    const cleanSection = String(sectionName || '').trim();
    if (!cleanSection) return;
    if (!merged[cleanSection]) merged[cleanSection] = [];
    const cleanModule = String(moduleName || '').trim();
    if (cleanModule && !merged[cleanSection].includes(cleanModule)) {
      merged[cleanSection].push(cleanModule);
    }
  };

  for (const source of mapsAndLists) {
    if (!source) continue;
    if (Array.isArray(source)) {
      for (const item of source) {
        addEntry(item.section || item.category, item.lawModule);
      }
    } else if (typeof source === 'object') {
      for (const [sec, modules] of Object.entries(source)) {
        addEntry(sec, '');
        if (Array.isArray(modules)) {
          for (const mod of modules) addEntry(sec, mod);
        }
      }
    }
  }
  return merged;
};

export const mergeStatesList = (...sources) => {
  const seen = new Set();
  const result = [];
  for (const source of sources) {
    if (!Array.isArray(source)) continue;
    for (const entry of source) {
      const clean = String(entry || '').trim();
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        result.push(clean);
      }
    }
  }
  return result;
};

export const extractYouTubeId = (rawUrl) => {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();

    let candidate = null;
    if (host === 'youtu.be') {
      candidate = parsed.pathname.split('/').filter(Boolean)[0] || null;
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname === '/watch') {
        candidate = parsed.searchParams.get('v');
      } else {
        const parts = parsed.pathname.split('/').filter(Boolean);
        if (parts.length >= 2 && ['embed', 'shorts', 'live', 'v'].includes(parts[0])) {
          candidate = parts[1];
        }
      }
    }

    return candidate && /^[a-zA-Z0-9_-]{6,20}$/.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
};

export const resolveLawPreview = (item) => {
  const url = String(item?.url || '').trim();
  if (!url) return { kind: 'empty', originalUrl: '' };

  if (item?.type === 'pdf') {
    return {
      kind: 'pdf',
      embedUrl: url,
      docsViewerUrl: `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(url)}`,
      originalUrl: url
    };
  }

  const ytId = extractYouTubeId(url);
  if (ytId) {
    return {
      kind: 'youtube',
      videoId: ytId,
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}?rel=0&modestbranding=1&autoplay=1`,
      originalUrl: url
    };
  }

  if (/\.(mp4|webm|ogg|m3u8|mov)(\?|$)/i.test(url) || /\/video\/upload\//i.test(url)) {
    return {
      kind: 'video',
      streamUrl: url,
      originalUrl: url
    };
  }

  return {
    kind: 'iframe',
    embedUrl: url,
    originalUrl: url
  };
};
