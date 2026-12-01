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
  'Section A: Constitutional & Civil Rights': [
    'The Constitution of India, 1950 (Fundamental Rights & Duties)',
    'Digital Personal Data Protection (DPDP) Act, 2023 (Data Sovereignty)'
  ],
  'Section B: National Criminal & Security Codes': [
    'Bharatiya Nyaya Sanhita (BNS), 2023 / Indian Penal Code',
    'Information Technology (IT) Act, 2000 (Cyber Crimes & System Protections)'
  ],
  'Section C: Commerce, Labor, & Facilitation Codes': [
    'The Indian Contract Act, 1872 (Agreements & Safe-Harbor Transactions)',
    'Code on Wages & Industrial Relations (Intermediary Non-Employment Protections)'
  ]
};

export const DEFAULT_SECTION = 'Section A: Constitutional & Civil Rights';

const CUSTOM_SECTIONS_STORAGE_KEY = 'tlo_law_custom_sections_v1';
const CUSTOM_STATES_STORAGE_KEY = 'tlo_law_custom_states_v1';

export const loadStoredCustomSections = () => {
  try {
    const raw = localStorage.getItem(CUSTOM_SECTIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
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

export const loadStoredCustomStates = () => {
  try {
    const raw = localStorage.getItem(CUSTOM_STATES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveStoredCustomStates = (statesList) => {
  try {
    localStorage.setItem(CUSTOM_STATES_STORAGE_KEY, JSON.stringify(statesList));
  } catch {
    // Ignore storage quota issues
  }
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
