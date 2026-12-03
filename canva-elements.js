/* ============================================================================
   CHAT HUB — CANVA-STYLE CUSTOM BUBBLES & FLOATING STAGE ELEMENTS STUDIO
   Upload SVG/PNG Speech Bubbles • Visual Bubble Builder • Draggable Comic FX
   ============================================================================ */
(() => {
  'use strict';

  const STORAGE_KEY = 'chathub_canva_assets_v1';

  const BONUS_BUBBLE_STYLES = {
    chibi_puffy: {
      id: 'chibi_puffy',
      name: 'Chibi Puffy',
      icon: '🧸',
      fill: '#fff7fb',
      text: '#3b0764',
      border: '#ec4899',
      padding: '10px 14px',
      buildSvg: (tailSide) => {
        const tail = tailSide === 'left'
          ? 'L78,96 L48,122 L58,94'
          : (tailSide === 'right' ? 'L162,94 L172,122 L142,96' : (tailSide === 'center' ? 'L122,96 L110,122 L98,96' : ''));
        return `<svg viewBox="0 0 220 130" preserveAspectRatio="none"><path d="M36,14 H184 C202,14 210,26 210,44 V68 C210,86 202,96 184,96 ${tailSide === 'right' ? tail : ''} ${tailSide === 'center' ? tail : ''} ${tailSide === 'left' ? tail : ''} H36 C18,96 10,86 10,68 V44 C10,26 18,14 36,14 Z" fill="var(--bubble-fill, #fff7fb)" stroke="var(--bubble-border, #ec4899)" stroke-width="4.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><path d="M28,26 Q48,20 74,22" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="3" stroke-linecap="round"/></svg>`;
      }
    },
    neon_prism: {
      id: 'neon_prism',
      name: 'Neon Prism',
      icon: '🔮',
      fill: '#081024',
      text: '#f0f9ff',
      border: '#38bdf8',
      padding: '10px 14px',
      buildSvg: () => `<svg viewBox="0 0 220 130" preserveAspectRatio="none"><polygon points="18,10 202,10 212,24 212,96 196,112 22,112 10,96 10,24" fill="var(--bubble-fill, #081024)" stroke="var(--bubble-border, #38bdf8)" stroke-width="3" vector-effect="non-scaling-stroke"/><polyline points="20,22 20,16 34,16" fill="none" stroke="#facc15" stroke-width="2.5" vector-effect="non-scaling-stroke"/><polyline points="186,106 200,106 200,96" fill="none" stroke="#facc15" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`
    },
    scrapbook_tape: {
      id: 'scrapbook_tape',
      name: 'Tape Note',
      icon: '🩹',
      fill: '#fefce8',
      text: '#1e293b',
      border: '#ca8a04',
      padding: '12px 14px',
      buildSvg: () => `<svg viewBox="0 0 220 130" preserveAspectRatio="none"><rect x="10" y="16" width="200" height="102" rx="8" fill="var(--bubble-fill, #fefce8)" stroke="var(--bubble-border, #ca8a04)" stroke-width="2.6" vector-effect="non-scaling-stroke"/><rect x="82" y="6" width="56" height="16" rx="2" fill="rgba(250,204,21,0.78)" stroke="#a16207" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>`
    },
    comic_double: {
      id: 'comic_double',
      name: 'Double Ink',
      icon: '🗯️',
      fill: '#ffffff',
      text: '#090d16',
      border: '#090d16',
      padding: '10px 14px',
      buildSvg: (tailSide) => {
        const tail = tailSide === 'left'
          ? 'L74,98 L40,124 L58,98'
          : (tailSide === 'right' ? 'L162,98 L180,124 L146,98' : (tailSide === 'center' ? 'L120,98 L110,124 L100,98' : ''));
        return `<svg viewBox="0 0 220 130" preserveAspectRatio="none"><path d="M26,12 H194 Q210,12 210,28 V82 Q210,98 194,98 ${tail} H26 Q10,98 10,82 V28 Q10,12 26,12 Z" fill="var(--bubble-fill, #ffffff)" stroke="var(--bubble-border, #090d16)" stroke-width="3.6" vector-effect="non-scaling-stroke"/><rect x="16" y="18" width="188" height="74" rx="12" fill="none" stroke="var(--bubble-border, #090d16)" stroke-width="1.4" stroke-dasharray="4 3" vector-effect="non-scaling-stroke" opacity="0.55"/></svg>`;
      }
    },
    pastel_sticker: {
      id: 'pastel_sticker',
      name: 'Pastel Pop',
      icon: '🍬',
      fill: '#ecfdf5',
      text: '#064e3b',
      border: '#10b981',
      padding: '10px 14px',
      buildSvg: () => `<svg viewBox="0 0 220 120" preserveAspectRatio="none"><rect x="10" y="10" width="200" height="98" rx="46" fill="var(--bubble-fill, #ecfdf5)" stroke="#ffffff" stroke-width="8" vector-effect="non-scaling-stroke"/><rect x="10" y="10" width="200" height="98" rx="46" fill="none" stroke="var(--bubble-border, #10b981)" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`
    }
  };

  function svgToDataUrl(svg) {
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  const BUILTIN_COMIC_ELEMENTS = [
    {
      id: 'el_anger_vein',
      label: 'Anger Vein',
      cat: 'comic',
      defaultAnim: 'shake',
      src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M36,22 Q54,48 22,56 M84,22 Q66,48 98,56 M36,98 Q54,72 22,64 M84,98 Q66,72 98,64" fill="none" stroke="#ef4444" stroke-width="12" stroke-linecap="round"/><path d="M36,22 Q54,48 22,56 M84,22 Q66,48 98,56 M36,98 Q54,72 22,64 M84,98 Q66,72 98,64" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/></svg>`)
    },
    {
      id: 'el_sweat_drop',
      label: 'Sweat Drop',
      cat: 'comic',
      defaultAnim: 'float',
      src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M60,10 C60,10 96,58 96,80 C96,100 80,112 60,112 C40,112 24,100 24,80 C24,58 60,10 60,10 Z" fill="#38bdf8" stroke="#0f172a" stroke-width="6"/><path d="M46,66 C42,76 44,88 52,94" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/></svg>`)
    },
    {
      id: 'el_exclaim',
      label: 'Shock !!',
      cat: 'comic',
      defaultAnim: 'bounce',
      src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M36,14 L52,14 L46,76 L34,76 Z M70,14 L86,14 L78,76 L66,76 Z" fill="#facc15" stroke="#0f172a" stroke-width="5" stroke-linejoin="round"/><circle cx="40" cy="98" r="9" fill="#ef4444" stroke="#0f172a" stroke-width="5"/><circle cx="72" cy="98" r="9" fill="#ef4444" stroke="#0f172a" stroke-width="5"/></svg>`)
    },
    {
      id: 'el_question',
      label: 'Confused ?',
      cat: 'comic',
      defaultAnim: 'float',
      src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M36,42 C36,22 52,14 66,14 C84,14 94,26 92,42 C90,56 68,58 66,74" fill="none" stroke="#a855f7" stroke-width="14" stroke-linecap="round"/><path d="M36,42 C36,22 52,14 66,14 C84,14 94,26 92,42 C90,56 68,58 66,74" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="98" r="9" fill="#a855f7" stroke="#0f172a" stroke-width="4"/></svg>`)
    },
    {
      id: 'el_sparkle',
      label: 'Kawaii Sparkle',
      cat: 'comic',
      defaultAnim: 'pulse',
      src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M56,10 L66,46 L102,56 L66,66 L56,102 L46,66 L10,56 L46,46 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="4" stroke-linejoin="round"/><path d="M96,14 L100,26 L112,30 L100,34 L96,46 L92,34 L80,30 L92,26 Z" fill="#f472b6"/></svg>`)
    },
    {
      id: 'el_heart',
      label: 'Love Heart',
      cat: 'comic',
      defaultAnim: 'bounce',
      src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M60,102 C60,102 14,72 14,42 C14,24 28,14 43,14 C53,14 60,22 60,22 C60,22 67,14 77,14 C92,14 106,24 106,42 C106,72 60,102 60,102 Z" fill="#fb7185" stroke="#881337" stroke-width="5"/><ellipse cx="38" cy="36" rx="8" ry="5" transform="rotate(-30 38 36)" fill="#ffffff" opacity="0.8"/></svg>`)
    },
    {
      id: 'el_broken_heart',
      label: 'Heartbreak',
      cat: 'comic',
      defaultAnim: 'shake',
      src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M58,100 L14,44 C14,26 28,16 42,16 C51,16 58,24 58,24 L50,48 L64,62 L52,80 Z" fill="#94a3b8" stroke="#0f172a" stroke-width="4"/><path d="M66,98 L106,44 C106,26 92,16 78,16 C69,16 64,24 64,24 L58,48 L72,62 L60,80 Z" fill="#64748b" stroke="#0f172a" stroke-width="4"/></svg>`)
    },
    {
      id: 'el_gloom_lines',
      label: 'Gloom Lines',
      cat: 'comic',
      defaultAnim: 'float',
      src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect x="22" y="14" width="12" height="92" rx="6" fill="#475569" stroke="#0f172a" stroke-width="4"/><rect x="54" y="20" width="12" height="86" rx="6" fill="#334155" stroke="#0f172a" stroke-width="4"/><rect x="86" y="12" width="12" height="94" rx="6" fill="#475569" stroke="#0f172a" stroke-width="4"/></svg>`)
    },
    {
      id: 'el_flame',
      label: 'Aura Flame',
      cat: 'comic',
      defaultAnim: 'pulse',
      src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M64,10 C82,32 104,54 96,84 C90,104 74,112 58,112 C34,112 22,94 26,70 C28,54 40,44 46,32 C50,46 58,48 64,10 Z" fill="#f97316" stroke="#7c2d12" stroke-width="4"/><path d="M62,48 C72,62 82,76 76,94 C70,106 54,108 46,98 C38,88 46,72 62,48 Z" fill="#fde047"/></svg>`)
    },
    {
      id: 'el_zzz',
      label: 'Sleepy Zzz',
      cat: 'comic',
      defaultAnim: 'float',
      src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M24,78 H54 L24,106 H54" fill="none" stroke="#60a5fa" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M58,42 H94 L58,76 H94" fill="none" stroke="#93c5fd" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M72,12 H102 L72,34 H102" fill="none" stroke="#bfdbfe" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`)
    }
  ];

  const store = {
    customBubbles: [],
    customElements: [],
    updatedAt: 0
  };

  let scenePinnedElements = [];
  let creatorModalBound = false;

  function api() { return window.ChatHubStudioApi || null; }
  function storageGet(key) {
    try {
      if (window.ChatHubStorage && typeof window.ChatHubStorage.get === 'function') {
        const val = window.ChatHubStorage.get(key);
        if (val !== null && val !== undefined) return val;
      }
      return localStorage.getItem(key);
    } catch (_) { return null; }
  }
  function storageSet(key, val) {
    try {
      if (window.ChatHubStorage && typeof window.ChatHubStorage.set === 'function') {
        window.ChatHubStorage.set(key, val);
      } else {
        localStorage.setItem(key, val);
      }
    } catch (_) {}
  }
  function esc(str) {
    if (api() && typeof api().escapeHtml === 'function') return api().escapeHtml(str);
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function sanitizeSvg(rawSvg) {
    const s = String(rawSvg || '').trim();
    if (!s || !/<svg[\s>]/i.test(s)) return '';
    return s
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '')
      .replace(/javascript\s*:/gi, '');
  }

  function applyLoadedPayload(parsed) {
    if (!parsed || typeof parsed !== 'object') return;
    if (Array.isArray(parsed.customBubbles)) store.customBubbles = parsed.customBubbles;
    if (Array.isArray(parsed.customElements)) store.customElements = parsed.customElements;
    if (Array.isArray(parsed.scenePinnedElements)) scenePinnedElements = parsed.scenePinnedElements;
    if (parsed.updatedAt) store.updatedAt = Number(parsed.updatedAt) || 0;
  }

  function loadAssets(skipServerFetch = false) {
    try {
      const raw = storageGet(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const localEmpty = store.customBubbles.length === 0 && store.customElements.length === 0 && scenePinnedElements.length === 0;
        if (parsed && ((Number(parsed.updatedAt) || 0) >= (store.updatedAt || 0) || localEmpty)) {
          applyLoadedPayload(parsed);
        }
      }
    } catch (e) {}
    if (!skipServerFetch && typeof fetch === 'function') {
      fetch('/api/custom-assets')
        .then(r => r.ok ? r.json() : null)
        .then(res => {
          if (!res || !res.ok || !res.assets) return;
          const srv = res.assets;
          const srvTs = Number(srv.updatedAt) || 0;
          const localEmpty = store.customBubbles.length === 0 && store.customElements.length === 0 && scenePinnedElements.length === 0;
          const srvHasAny = (Array.isArray(srv.customBubbles) && srv.customBubbles.length > 0)
            || (Array.isArray(srv.customElements) && srv.customElements.length > 0)
            || (Array.isArray(srv.scenePinnedElements) && srv.scenePinnedElements.length > 0);
          if ((srvTs > (store.updatedAt || 0)) || (localEmpty && srvHasAny)) {
            applyLoadedPayload(srv);
            storageSet(STORAGE_KEY, JSON.stringify({
              customBubbles: store.customBubbles,
              customElements: store.customElements,
              scenePinnedElements,
              updatedAt: store.updatedAt
            }));
            renderCustomDockPanels();
            renderStageElements(getActivePreviewMsg());
          }
        })
        .catch(() => {});
    }
  }

  function saveAssets() {
    store.updatedAt = Date.now();
    const payload = {
      customBubbles: store.customBubbles,
      customElements: store.customElements,
      scenePinnedElements,
      updatedAt: store.updatedAt
    };
    storageSet(STORAGE_KEY, JSON.stringify(payload));
    if (typeof fetch === 'function') {
      fetch('/api/custom-assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assets: payload })
      }).catch(() => {});
    }
  }

  function buildGeneratedBubbleSvg(shape, tailSide, radius = 22, strokeW = 3.5) {
    const tSide = ['left', 'right', 'center'].includes(tailSide) ? tailSide : 'none';
    const r = Math.max(4, Math.min(46, Number(radius) || 22));
    const sw = Math.max(1.5, Math.min(8, Number(strokeW) || 3.5));
    const fill = 'var(--bubble-fill, #ffffff)';
    const stroke = 'var(--bubble-border, #090d16)';

    if (shape === 'cloud') {
      const dots = tSide === 'none' ? '' : (() => {
        const x1 = tSide === 'left' ? 62 : (tSide === 'right' ? 158 : 110);
        const x2 = tSide === 'left' ? 46 : (tSide === 'right' ? 174 : 110);
        return `<circle cx="${x1}" cy="113" r="6.5" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/><circle cx="${x2}" cy="124" r="4" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/>`;
      })();
      return `<svg viewBox="0 0 220 132" preserveAspectRatio="none"><path d="M52,24 C64,8 92,6 110,16 C128,5 158,9 170,25 C192,24 210,40 205,59 C215,74 202,94 180,95 C166,110 138,112 118,101 C98,114 68,111 54,96 C30,98 12,84 17,65 C8,46 25,24 52,24 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>${dots}</svg>`;
    }
    if (shape === 'jagged') {
      return `<svg viewBox="0 0 220 120" preserveAspectRatio="none"><polygon points="110,4 134,24 170,8 166,34 210,32 182,58 214,82 174,88 186,114 142,96 114,118 92,96 52,114 64,86 16,88 44,62 10,40 54,36 42,10 86,26" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
    }
    if (shape === 'frame') {
      return `<svg viewBox="0 0 220 130" preserveAspectRatio="none"><polygon points="18,10 202,10 212,24 212,96 198,112 22,112 10,96 10,24" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
    }
    const tailD = tSide === 'left'
      ? 'L80,98 L42,124 L60,98'
      : (tSide === 'right' ? 'L160,98 L178,124 L140,98' : (tSide === 'center' ? 'L122,98 L110,124 L98,98' : ''));
    return `<svg viewBox="0 0 220 130" preserveAspectRatio="none"><path d="M${10 + r},12 H${210 - r} Q210,12 210,${12 + r} V${98 - r} Q210,98 ${210 - r},98 ${tailD} H${10 + r} Q10,98 10,${98 - r} V${12 + r} Q10,12 ${10 + r},12 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
  }

  function isCustomOrBonusBubble(styleId) {
    if (!styleId) return false;
    if (BONUS_BUBBLE_STYLES[styleId]) return true;
    return store.customBubbles.some(b => b.id === styleId);
  }

  function getBubbleStyleDef(styleId) {
    if (BONUS_BUBBLE_STYLES[styleId]) return BONUS_BUBBLE_STYLES[styleId];
    return store.customBubbles.find(b => b.id === styleId) || null;
  }

  function getBubbleRenderInfo(styleId, tailSide = 'none') {
    if (BONUS_BUBBLE_STYLES[styleId]) {
      const b = BONUS_BUBBLE_STYLES[styleId];
      return {
        isCustom: true,
        svgMarkup: b.buildSvg(tailSide),
        imageUrl: '',
        fill: b.fill,
        textColor: b.text,
        borderColor: b.border,
        padding: b.padding || '10px 14px'
      };
    }
    const cb = store.customBubbles.find(b => b.id === styleId);
    if (!cb) return null;
    let svgMarkup = '';
    if (cb.kind === 'svg' && cb.svgMarkup) {
      svgMarkup = cb.svgMarkup;
    } else if (cb.kind === 'generator') {
      svgMarkup = buildGeneratedBubbleSvg(cb.shape || 'rounded', tailSide, cb.radius, cb.strokeWidth);
    }
    return {
      isCustom: true,
      svgMarkup,
      imageUrl: cb.kind === 'image' ? (cb.imageUrl || '') : '',
      fill: cb.fill || '#ffffff',
      textColor: cb.text || '#0f172a',
      borderColor: cb.border || '#090d16',
      padding: cb.padding || '12px 16px'
    };
  }

  function addCustomBubble(def) {
    const cleanId = def.id || ('cbub_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5));
    const item = {
      id: cleanId,
      name: String(def.name || 'My Bubble').slice(0, 22),
      kind: def.kind || 'generator',
      shape: def.shape || 'rounded',
      svgMarkup: def.svgMarkup ? sanitizeSvg(def.svgMarkup) : '',
      imageUrl: def.imageUrl || '',
      fill: def.fill || '#ffffff',
      text: def.text || '#0f172a',
      border: def.border || '#090d16',
      radius: Number(def.radius) || 22,
      strokeWidth: Number(def.strokeWidth) || 3.5,
      padding: def.padding || '12px 16px'
    };
    store.customBubbles.unshift(item);
    store.customBubbles = store.customBubbles.slice(0, 40);
    saveAssets();
    renderCustomDockPanels();
    return item;
  }

  function deleteCustomBubble(id) {
    store.customBubbles = store.customBubbles.filter(b => b.id !== id);
    saveAssets();
    renderCustomDockPanels();
    if (api() && typeof api().showToast === 'function') api().showToast('🗑️ Custom bubble deleted');
  }

  function addCustomElement(def) {
    const cleanId = def.id || ('cel_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5));
    const item = {
      id: cleanId,
      label: String(def.label || 'Element').slice(0, 20),
      src: def.src || '',
      defaultAnim: def.defaultAnim || 'pop'
    };
    if (!item.src) return null;
    store.customElements.unshift(item);
    store.customElements = store.customElements.slice(0, 80);
    saveAssets();
    renderCustomDockPanels();
    return item;
  }

  function deleteCustomElement(id) {
    store.customElements = store.customElements.filter(el => el.id !== id);
    saveAssets();
    renderCustomDockPanels();
  }

  function getActivePreviewMsg() {
    if (!window.ChatHubStage || !window.ChatHubStage.state) return null;
    const st = window.ChatHubStage.state;
    if (!st.activePreviewMsgId) return null;
    return (st.previewList || []).find(m => m && m.id === st.activePreviewMsgId) || null;
  }

  function getAllElementsCatalog() {
    return [...store.customElements, ...BUILTIN_COMIC_ELEMENTS];
  }

  function addElementToStage(elId) {
    const def = getAllElementsCatalog().find(x => x.id === elId);
    if (!def) return;
    const msg = getActivePreviewMsg();
    const newInst = {
      uid: 'sel_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      elementId: def.id,
      label: def.label,
      src: def.src,
      xPct: 50 + Math.round((Math.random() - 0.5) * 24),
      yPct: 30 + Math.round((Math.random() - 0.5) * 16),
      sizePx: 68,
      rotDeg: 0,
      flipX: false,
      anim: def.defaultAnim || 'float',
      dxPx: 18,
      dyPx: 12,
      speedSec: 2.2,
      rotAmp: 4
    };
    selectedElementUid = newInst.uid;
    if (msg && api() && typeof api().updateMessageStageProps === 'function') {
      const list = Array.isArray(msg.stageElements) ? [...msg.stageElements] : [];
      list.push(newInst);
      msg.stageElements = list;
      api().updateMessageStageProps(msg.id, { stageElements: list });
      renderStageElements(msg);
      renderCustomDockPanels();
      if (typeof api().showToast === 'function') api().showToast(`✨ Added "${def.label}" to this frame!`);
    } else {
      scenePinnedElements.push(newInst);
      saveAssets();
      renderStageElements(null);
      renderCustomDockPanels();
      if (api() && typeof api().showToast === 'function') api().showToast(`✨ Added "${def.label}" to Stage!`);
    }
  }

  function updateStageElementProp(uid, patch) {
    const msg = getActivePreviewMsg();
    if (msg && Array.isArray(msg.stageElements)) {
      const target = msg.stageElements.find(x => x.uid === uid);
      if (target) {
        Object.assign(target, patch);
        if (api() && typeof api().updateMessageStageProps === 'function') {
          api().updateMessageStageProps(msg.id, { stageElements: msg.stageElements });
        }
        renderStageElements(msg);
        return;
      }
    }
    const pinned = scenePinnedElements.find(x => x.uid === uid);
    if (pinned) {
      Object.assign(pinned, patch);
      saveAssets();
      renderStageElements(msg);
    }
  }

  function removeStageElement(uid) {
    const msg = getActivePreviewMsg();
    if (msg && Array.isArray(msg.stageElements) && msg.stageElements.some(x => x.uid === uid)) {
      msg.stageElements = msg.stageElements.filter(x => x.uid !== uid);
      if (api() && typeof api().updateMessageStageProps === 'function') {
        api().updateMessageStageProps(msg.id, { stageElements: msg.stageElements });
      }
    } else {
      scenePinnedElements = scenePinnedElements.filter(x => x.uid !== uid);
      saveAssets();
    }
    renderStageElements(msg);
    renderCustomDockPanels();
  }

  let selectedElementUid = null;

  function findElementByUid(uid, msg) {
    if (!uid) return null;
    if (msg && Array.isArray(msg.stageElements)) {
      const m = msg.stageElements.find(x => x.uid === uid);
      if (m) return m;
    }
    return scenePinnedElements.find(x => x.uid === uid) || null;
  }

  function selectStageElement(uid = null) {
    selectedElementUid = uid || null;
    document.querySelectorAll('.stage-canva-element').forEach(el => {
      el.classList.toggle('is-selected', Boolean(selectedElementUid && el.dataset.uid === selectedElementUid));
    });
    syncChibiMotionInspector();
  }

  function updateSelectedElementMotion(patch = {}) {
    if (!selectedElementUid) return;
    updateStageElementProp(selectedElementUid, patch);
    syncChibiMotionInspector();
  }

  function syncChibiMotionInspector() {
    const card = document.getElementById('stageChibiMotionCard');
    if (!card) return;
    const msg = getActivePreviewMsg();
    const items = [...scenePinnedElements, ...((msg && Array.isArray(msg.stageElements)) ? msg.stageElements : [])];
    let item = findElementByUid(selectedElementUid, msg);
    if (!item && items.length > 0) {
      item = items[items.length - 1];
      selectedElementUid = item.uid;
    }
    const lblEl = document.getElementById('stageChibiMotionTitle');
    if (!item) {
      card.style.opacity = '0.62';
      if (lblEl) lblEl.textContent = 'Select or tap a Chibi/Element on Stage to edit motion';
      return;
    }
    card.style.opacity = '1';
    if (lblEl) lblEl.textContent = `Editing: ${item.label || 'Element'}`;
    const animSel = document.getElementById('stageChibiAnimSel');
    const dxSlider = document.getElementById('stageChibiDxSlider');
    const dxVal = document.getElementById('stageChibiDxVal');
    const dySlider = document.getElementById('stageChibiDySlider');
    const dyVal = document.getElementById('stageChibiDyVal');
    const spdSlider = document.getElementById('stageChibiSpdSlider');
    const spdVal = document.getElementById('stageChibiSpdVal');
    const rotSlider = document.getElementById('stageChibiRotSlider');
    const rotVal = document.getElementById('stageChibiRotVal');
    if (animSel) animSel.value = item.anim || 'float';
    if (dxSlider) dxSlider.value = String(item.dxPx ?? 18);
    if (dxVal) dxVal.textContent = `${item.dxPx ?? 18}px`;
    if (dySlider) dySlider.value = String(item.dyPx ?? 12);
    if (dyVal) dyVal.textContent = `${item.dyPx ?? 12}px`;
    if (spdSlider) spdSlider.value = String(item.speedSec ?? 2.2);
    if (spdVal) spdVal.textContent = `${Number(item.speedSec ?? 2.2).toFixed(1)}s`;
    if (rotSlider) rotSlider.value = String(item.rotAmp ?? 4);
    if (rotVal) rotVal.textContent = `${item.rotAmp ?? 4}°`;
  }

  function renderStageElements(msg) {
    const layer = document.getElementById('stageElementsLayer');
    if (!layer) return;
    const root = document.getElementById('stageSceneRoot');
    if (root && !root.dataset.canvaDeselectBound) {
      root.dataset.canvaDeselectBound = '1';
      root.addEventListener('pointerdown', (e) => {
        if (!e.target.closest('.stage-canva-element') && !e.target.closest('#stageChibiMotionCard')) {
          if (selectedElementUid) selectStageElement(null);
        }
      });
    }
    const isPlaying = Boolean(root && root.classList.contains('is-cinema-playing'));
    const msgEls = (msg && Array.isArray(msg.stageElements)) ? msg.stageElements : [];
    const items = [...scenePinnedElements, ...msgEls];
    layer.innerHTML = '';

    items.forEach(item => {
      const node = document.createElement('div');
      const animCls = item.anim && item.anim !== 'none' ? ` chm-el-anim-${item.anim}` : '';
      node.className = `stage-canva-element${selectedElementUid === item.uid && !isPlaying ? ' is-selected' : ''}`;
      node.dataset.uid = item.uid;
      node.style.left = `${item.xPct ?? 50}%`;
      node.style.top = `${item.yPct ?? 32}%`;
      node.style.width = `${item.sizePx || 68}px`;
      node.style.height = `${item.sizePx || 68}px`;
      node.style.setProperty('--chm-dx', `${item.dxPx ?? 18}px`);
      node.style.setProperty('--chm-dy', `${item.dyPx ?? 12}px`);
      node.style.setProperty('--chm-spd', `${item.speedSec ?? 2.2}s`);
      node.style.setProperty('--chm-rot', `${item.rotAmp ?? 4}deg`);

      const inner = document.createElement('div');
      inner.className = `stage-canva-element-inner${animCls}`;
      inner.style.transform = `rotate(${item.rotDeg || 0}deg) scaleX(${item.flipX ? -1 : 1})`;

      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.label || 'Element';
      img.draggable = false;
      inner.appendChild(img);
      node.appendChild(inner);

      if (!isPlaying) {
        const tools = document.createElement('div');
        tools.className = 'stage-canva-el-tools';
        tools.innerHTML = `
          <button type="button" title="Cycle Animation (${esc(item.anim || 'none')})" data-act="anim">✨</button>
          <button type="button" title="Edit Up/Down & Left/Right Motion in Studio" data-act="motion">🎬</button>
          <button type="button" title="Rotate 20°" data-act="rot">↻</button>
          <button type="button" title="Flip" data-act="flip">↔</button>
          <button type="button" title="Delete" data-act="del" style="color:#fca5a5;">✕</button>
        `;
        tools.addEventListener('pointerdown', e => e.stopPropagation());
        tools.addEventListener('click', (e) => {
          e.stopPropagation();
          selectStageElement(item.uid);
          const act = e.target && e.target.dataset && e.target.dataset.act;
          if (!act) return;
          if (act === 'del') removeStageElement(item.uid);
          else if (act === 'flip') updateStageElementProp(item.uid, { flipX: !item.flipX });
          else if (act === 'rot') updateStageElementProp(item.uid, { rotDeg: ((item.rotDeg || 0) + 20) % 360 });
          else if (act === 'motion') {
            if (window.ChatHubStage && typeof window.ChatHubStage.toggleBgStudio === 'function') {
              window.ChatHubStage.toggleBgStudio(true, 'bubble');
            }
            syncChibiMotionInspector();
            document.getElementById('stageChibiMotionCard')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          } else if (act === 'anim') {
            const anims = ['float', 'sway', 'patrol', 'bounce', 'pulse', 'shake', 'none'];
            const next = anims[(anims.indexOf(item.anim || 'float') + 1) % anims.length];
            updateStageElementProp(item.uid, { anim: next });
            syncChibiMotionInspector();
          }
        });
        node.appendChild(tools);

        const resizeBtn = document.createElement('button');
        resizeBtn.type = 'button';
        resizeBtn.className = 'stage-canva-el-resize';
        resizeBtn.textContent = '↘';
        let resizing = false, rStartX = 0, rStartSize = item.sizePx || 68, resizePid = null;
        const onElResizeMove = (e) => {
          if (!resizing) return;
          if (resizePid !== null && e.pointerId !== undefined && e.pointerId !== resizePid) return;
          if (e.cancelable) e.preventDefault();
          const nextSize = Math.max(28, Math.min(240, Math.round(rStartSize + (e.clientX - rStartX))));
          node.style.width = `${nextSize}px`;
          node.style.height = `${nextSize}px`;
          node.dataset.nextSize = String(nextSize);
        };
        const onElResizeEnd = (e) => {
          if (!resizing) return;
          if (resizePid !== null && e && e.pointerId !== undefined && e.pointerId !== resizePid) return;
          resizing = false;
          resizePid = null;
          window.removeEventListener('pointermove', onElResizeMove);
          window.removeEventListener('pointerup', onElResizeEnd);
          window.removeEventListener('pointercancel', onElResizeEnd);
          const nextSize = parseInt(node.dataset.nextSize, 10);
          if (nextSize > 20) updateStageElementProp(item.uid, { sizePx: nextSize });
        };
        resizeBtn.addEventListener('pointerdown', (e) => {
          if (e.button === 2) return;
          e.stopPropagation();
          if (e.cancelable) e.preventDefault();
          selectStageElement(item.uid);
          resizing = true;
          resizePid = e.pointerId;
          rStartX = e.clientX;
          rStartSize = item.sizePx || 68;
          try { resizeBtn.setPointerCapture(e.pointerId); } catch (_) {}
          window.addEventListener('pointermove', onElResizeMove, { passive: false });
          window.addEventListener('pointerup', onElResizeEnd);
          window.addEventListener('pointercancel', onElResizeEnd);
        });
        node.appendChild(resizeBtn);

        let dragging = false, sx = 0, sy = 0, ox = item.xPct ?? 50, oy = item.yPct ?? 32, moved = false, dragPid = null;
        const onElDragMove = (e) => {
          if (!dragging || !root) return;
          if (dragPid !== null && e.pointerId !== undefined && e.pointerId !== dragPid) return;
          const dx = e.clientX - sx;
          const dy = e.clientY - sy;
          if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
          if (e.cancelable) e.preventDefault();
          const rr = root.getBoundingClientRect();
          if (!rr.width || !rr.height) return;
          const nx = Math.max(6, Math.min(94, Math.round((ox + (dx / rr.width) * 100) * 10) / 10));
          const ny = Math.max(6, Math.min(94, Math.round((oy + (dy / rr.height) * 100) * 10) / 10));
          node.style.left = `${nx}%`;
          node.style.top = `${ny}%`;
          node.dataset.nx = String(nx);
          node.dataset.ny = String(ny);
        };
        const onElDragEnd = (e) => {
          if (!dragging) return;
          if (dragPid !== null && e && e.pointerId !== undefined && e.pointerId !== dragPid) return;
          dragging = false;
          dragPid = null;
          window.removeEventListener('pointermove', onElDragMove);
          window.removeEventListener('pointerup', onElDragEnd);
          window.removeEventListener('pointercancel', onElDragEnd);
          if (moved) {
            if (typeof window !== 'undefined') window.__chStageLastDragAt = Date.now();
            const nx = parseFloat(node.dataset.nx);
            const ny = parseFloat(node.dataset.ny);
            if (!isNaN(nx) && !isNaN(ny)) updateStageElementProp(item.uid, { xPct: nx, yPct: ny });
          } else if (window.ChatHubStage && typeof window.ChatHubStage.openContextInspector === 'function') {
            window.ChatHubStage.openContextInspector('element', { uid: item.uid });
          }
        };
        node.addEventListener('pointerdown', (e) => {
          if (e.button === 2) return;
          if (e.target.closest('button')) return;
          e.stopPropagation();
          if (e.cancelable) e.preventDefault();
          selectStageElement(item.uid);
          dragging = true;
          moved = false;
          dragPid = e.pointerId;
          sx = e.clientX;
          sy = e.clientY;
          ox = item.xPct ?? 50;
          oy = item.yPct ?? 32;
          try { node.setPointerCapture(e.pointerId); } catch (_) {}
          window.addEventListener('pointermove', onElDragMove, { passive: false });
          window.addEventListener('pointerup', onElDragEnd);
          window.addEventListener('pointercancel', onElDragEnd);
        });
      }

      layer.appendChild(node);
      if (isPlaying && window.ChatHubMotion && typeof window.ChatHubMotion.animateEntrance === 'function') {
        window.ChatHubMotion.animateEntrance(node, 'pop');
      }
    });
    syncChibiMotionInspector();
  }

  function renderCustomDockPanels() {
    const bubHost = document.getElementById('stageCustomBubblesHost');
    if (bubHost) {
      const bonusBtns = Object.values(BONUS_BUBBLE_STYLES).map(b => `
        <button type="button" class="stage-chip-btn" data-stage-bstyle="${esc(b.id)}" onclick="window.ChatHubStage && window.ChatHubStage.applyBubbleStyleAction('${esc(b.id)}')">${b.icon} ${esc(b.name)}</button>
      `).join('');
      const userBtns = store.customBubbles.map(b => `
        <div class="canva-saved-chip">
          <button type="button" class="stage-chip-btn" data-stage-bstyle="${esc(b.id)}" onclick="window.ChatHubStage && window.ChatHubStage.applyBubbleStyleAction('${esc(b.id)}')">✨ ${esc(b.name)}</button>
          <button type="button" class="canva-chip-del" onclick="window.ChatHubCanva.deleteCustomBubble('${esc(b.id)}')" title="Delete custom bubble">✕</button>
        </div>
      `).join('');
      bubHost.innerHTML = `
        <div class="stage-studio-pill-row" style="margin-top:6px;">${bonusBtns}</div>
        ${userBtns ? `<div class="stage-studio-sec-lbl" style="margin-top:8px;">⭐ My Custom Uploaded / Built Bubbles</div><div class="stage-studio-pill-row">${userBtns}</div>` : ''}
      `;
    }

    const elHost = document.getElementById('stageCanvaElementsGrid');
    if (elHost) {
      const all = getAllElementsCatalog();
      elHost.innerHTML = all.map(item => {
        const isUser = store.customElements.some(u => u.id === item.id);
        return `
          <div class="canva-el-tile" onclick="window.ChatHubCanva.addElementToStage('${esc(item.id)}')" title="Tap to add ${esc(item.label)} onto Stage">
            <img src="${esc(item.src)}" alt="${esc(item.label)}">
            <span>${esc(item.label)}</span>
            ${isUser ? `<button type="button" class="canva-el-del" onclick="event.stopPropagation(); window.ChatHubCanva.deleteCustomElement('${esc(item.id)}')" title="Delete">✕</button>` : ''}
          </div>
        `;
      }).join('');
    }

    const activeList = document.getElementById('stageActiveFrameElementsList');
    if (activeList) {
      const msg = getActivePreviewMsg();
      const msgEls = (msg && Array.isArray(msg.stageElements)) ? msg.stageElements : [];
      const combined = [...scenePinnedElements, ...msgEls];
      activeList.innerHTML = combined.length === 0
        ? '<span style="font-size:10px; color:#64748b;">No elements on this frame yet — tap an icon above to drop one onto Stage!</span>'
        : combined.map(x => `
          <span class="canva-frame-el-pill">
            <img src="${esc(x.src)}" alt="">
            <span>${esc(x.label)}</span>
            <button type="button" onclick="window.ChatHubCanva.removeStageElement('${esc(x.uid)}')">✕</button>
          </span>
        `).join('') + `<button type="button" class="stage-chip-btn" style="padding:2px 8px; font-size:10px; border-color:rgba(248,113,113,0.45); color:#fca5a5;" onclick="window.ChatHubCanva.clearAllCurrentElements()">🧹 Clear</button>`;
    }
  }

  function ensureBubbleCreatorModal() {
    if (document.getElementById('canvaBubbleCreatorModal')) return;
    const modal = document.createElement('div');
    modal.id = 'canvaBubbleCreatorModal';
    modal.className = 'modal-backdrop';
    modal.style.zIndex = '10040';
    modal.innerHTML = `
      <div class="modal-window studio-modal-wide" style="max-width:560px;">
        <div class="modal-header" style="background:linear-gradient(135deg,#0f172a,#311042);">
          <span class="modal-title" style="color:#f8fafc;">🎨 Canva-Style Custom Bubble Studio</span>
          <button type="button" class="modal-close-btn" onclick="window.ChatHubCanva.closeBubbleCreator()">✕</button>
        </div>
        <div class="modal-body" style="padding:14px 16px; display:flex; flex-direction:column; gap:10px; overflow-y:auto;">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <div>
              <label style="font-size:11px; color:#94a3b8; font-weight:700;">Bubble Name</label>
              <input type="text" class="form-input" id="canvaBubNameInp" placeholder="e.g. Cute Chibi Bubble">
            </div>
            <div>
              <label style="font-size:11px; color:#94a3b8; font-weight:700;">Mode</label>
              <select class="form-select" id="canvaBubModeSel" onchange="window.ChatHubCanva.updateBubbleCreatorPreview()">
                <option value="generator">✨ Visual Shape Builder</option>
                <option value="image">🖼️ Upload PNG/SVG Bubble Image</option>
                <option value="svg">📐 Paste Custom SVG Markup</option>
              </select>
            </div>
          </div>

          <div id="canvaBubGenBox" class="stage-dock-card">
            <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
              <div>
                <label style="font-size:10px; color:#94a3b8;">Shape</label>
                <select class="form-select" id="canvaBubShapeSel" onchange="window.ChatHubCanva.updateBubbleCreatorPreview()">
                  <option value="rounded">Cute Rounded</option>
                  <option value="cloud">Soft Cloud</option>
                  <option value="jagged">Spiky Scream</option>
                  <option value="frame">Cyber Frame</option>
                </select>
              </div>
              <div>
                <label style="font-size:10px; color:#94a3b8;">Roundness</label>
                <input type="range" id="canvaBubRadiusInp" min="4" max="42" value="24" oninput="window.ChatHubCanva.updateBubbleCreatorPreview()">
              </div>
              <div>
                <label style="font-size:10px; color:#94a3b8;">Border px</label>
                <input type="range" id="canvaBubStrokeInp" min="1.5" max="7" step="0.5" value="3.5" oninput="window.ChatHubCanva.updateBubbleCreatorPreview()">
              </div>
            </div>
          </div>

          <div id="canvaBubImgBox" class="stage-dock-card" style="display:none;">
            <input type="file" id="canvaBubImgFileInp" accept="image/png,image/webp,image/svg+xml,image/jpeg" style="display:none;">
            <div style="display:flex; gap:8px; align-items:center;">
              <button type="button" class="stage-chip-btn" style="background:#0284c7; border-color:#38bdf8; color:#fff; flex:1;" onclick="document.getElementById('canvaBubImgFileInp').click()">📁 Upload PNG / SVG Speech Bubble</button>
              <label style="font-size:10.5px; color:#cbd5e1; display:flex; align-items:center; gap:4px;"><input type="checkbox" id="canvaBubAutoStripChk" checked> Auto-remove white BG</label>
            </div>
            <div id="canvaBubImgStatus" style="font-size:10.5px; color:#94a3b8; margin-top:4px;">Supports transparent PNG or SVG bubble frames from Canva/Pinterest.</div>
          </div>

          <div id="canvaBubSvgBox" class="stage-dock-card" style="display:none;">
            <label style="font-size:10.5px; color:#94a3b8;">Paste &lt;svg viewBox="0 0 220 130" preserveAspectRatio="none"&gt;...&lt;/svg&gt;</label>
            <textarea class="form-input" id="canvaBubSvgInp" rows="3" placeholder='<svg viewBox="0 0 220 130" preserveAspectRatio="none">...</svg>' oninput="window.ChatHubCanva.updateBubbleCreatorPreview()"></textarea>
          </div>

          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px;" class="stage-dock-card">
            <label style="font-size:10.5px; color:#cbd5e1; display:flex; align-items:center; gap:6px;">Fill <input type="color" id="canvaBubFillInp" value="#fff7fb" onchange="window.ChatHubCanva.updateBubbleCreatorPreview()"></label>
            <label style="font-size:10.5px; color:#cbd5e1; display:flex; align-items:center; gap:6px;">Text <input type="color" id="canvaBubTextInp" value="#1e1b4b" onchange="window.ChatHubCanva.updateBubbleCreatorPreview()"></label>
            <label style="font-size:10.5px; color:#cbd5e1; display:flex; align-items:center; gap:6px;">Ink <input type="color" id="canvaBubBorderInp" value="#db2777" onchange="window.ChatHubCanva.updateBubbleCreatorPreview()"></label>
          </div>

          <div style="background:#090d16; border:1px solid #334155; border-radius:12px; padding:18px; display:flex; align-items:center; justify-content:center; min-height:110px;">
            <div id="canvaBubLivePreview" style="position:relative; min-width:170px; max-width:240px; padding:14px 18px; text-align:center; font-weight:800; font-size:13px;"></div>
          </div>

          <div style="display:flex; gap:8px;">
            <button type="button" class="btn-secondary-comic" style="flex:1;" onclick="window.ChatHubCanva.closeBubbleCreator()">Cancel</button>
            <button type="button" class="btn-primary-comic" style="flex:1.6;" onclick="window.ChatHubCanva.saveBubbleFromCreator()">💾 Save &amp; Apply Bubble</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    if (!creatorModalBound) {
      creatorModalBound = true;
      const fileInp = document.getElementById('canvaBubImgFileInp');
      if (fileInp) {
        fileInp.addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = (ev) => {
            const raw = String(ev.target.result || '');
            const autoStrip = document.getElementById('canvaBubAutoStripChk')?.checked;
            if (file.type.includes('svg') || raw.startsWith('data:image/svg')) {
              modal.dataset.uploadedImg = raw;
              document.getElementById('canvaBubImgStatus').textContent = `✔ Loaded SVG: ${file.name}`;
              updateBubbleCreatorPreview();
              return;
            }
            const img = new Image();
            img.onload = () => {
              const maxW = 520;
              const sc = Math.min(1, maxW / Math.max(img.width, img.height));
              const cv = document.createElement('canvas');
              cv.width = Math.max(1, Math.round(img.width * sc));
              cv.height = Math.max(1, Math.round(img.height * sc));
              const ctx = cv.getContext('2d');
              ctx.drawImage(img, 0, 0, cv.width, cv.height);
              if (autoStrip) {
                const id = ctx.getImageData(0, 0, cv.width, cv.height);
                const d = id.data;
                const w = cv.width, h = cv.height;
                const vis = new Uint8Array(w * h);
                const q = [0, w - 1, (h - 1) * w, h * w - 1];
                while (q.length) {
                  const idx = q.pop();
                  if (idx < 0 || idx >= w * h || vis[idx]) continue;
                  vis[idx] = 1;
                  const p = idx * 4;
                  if (d[p] > 232 && d[p + 1] > 232 && d[p + 2] > 232) {
                    d[p + 3] = 0;
                    const x = idx % w, y = Math.floor(idx / w);
                    if (x > 0) q.push(idx - 1);
                    if (x < w - 1) q.push(idx + 1);
                    if (y > 0) q.push(idx - w);
                    if (y < h - 1) q.push(idx + w);
                  }
                }
                ctx.putImageData(id, 0, 0);
              }
              modal.dataset.uploadedImg = cv.toDataURL('image/png');
              document.getElementById('canvaBubImgStatus').textContent = `✔ Loaded ${file.name} (${cv.width}x${cv.height})`;
              updateBubbleCreatorPreview();
            };
            img.src = raw;
          };
          reader.readAsDataURL(file);
          e.target.value = '';
        });
      }
    }
  }

  function updateBubbleCreatorPreview() {
    const modal = document.getElementById('canvaBubbleCreatorModal');
    if (!modal) return;
    const mode = document.getElementById('canvaBubModeSel')?.value || 'generator';
    document.getElementById('canvaBubGenBox').style.display = mode === 'generator' ? 'block' : 'none';
    document.getElementById('canvaBubImgBox').style.display = mode === 'image' ? 'block' : 'none';
    document.getElementById('canvaBubSvgBox').style.display = mode === 'svg' ? 'block' : 'none';

    const fill = document.getElementById('canvaBubFillInp')?.value || '#fff7fb';
    const text = document.getElementById('canvaBubTextInp')?.value || '#1e1b4b';
    const border = document.getElementById('canvaBubBorderInp')?.value || '#db2777';
    const prev = document.getElementById('canvaBubLivePreview');
    if (!prev) return;

    prev.style.setProperty('--bubble-fill', fill);
    prev.style.setProperty('--bubble-border', border);
    prev.style.color = text;

    let bgLayer = '';
    if (mode === 'generator') {
      const shape = document.getElementById('canvaBubShapeSel')?.value || 'rounded';
      const radius = document.getElementById('canvaBubRadiusInp')?.value || 24;
      const strokeW = document.getElementById('canvaBubStrokeInp')?.value || 3.5;
      bgLayer = buildGeneratedBubbleSvg(shape, 'left', radius, strokeW);
    } else if (mode === 'svg') {
      bgLayer = sanitizeSvg(document.getElementById('canvaBubSvgInp')?.value || '') || buildGeneratedBubbleSvg('rounded', 'left', 22, 3);
    } else if (mode === 'image' && modal.dataset.uploadedImg) {
      bgLayer = `<img src="${esc(modal.dataset.uploadedImg)}" style="width:100%;height:100%;object-fit:fill;">`;
    }
    prev.innerHTML = `<div style="position:absolute;inset:0;z-index:0;pointer-events:none;">${bgLayer}</div><span style="position:relative;z-index:1;">Oh! My stats just spiked!!</span>`;
  }

  function openBubbleCreator() {
    ensureBubbleCreatorModal();
    const modal = document.getElementById('canvaBubbleCreatorModal');
    if (!modal) return;
    modal.dataset.uploadedImg = '';
    updateBubbleCreatorPreview();
    modal.classList.add('open');
  }

  function closeBubbleCreator() {
    const modal = document.getElementById('canvaBubbleCreatorModal');
    if (modal) modal.classList.remove('open');
  }

  function saveBubbleFromCreator() {
    const modal = document.getElementById('canvaBubbleCreatorModal');
    if (!modal) return;
    const mode = document.getElementById('canvaBubModeSel')?.value || 'generator';
    const name = document.getElementById('canvaBubNameInp')?.value?.trim() || 'My Custom Bubble';
    const fill = document.getElementById('canvaBubFillInp')?.value || '#fff7fb';
    const text = document.getElementById('canvaBubTextInp')?.value || '#1e1b4b';
    const border = document.getElementById('canvaBubBorderInp')?.value || '#db2777';

    const def = { name, kind: mode, fill, text, border };
    if (mode === 'generator') {
      def.shape = document.getElementById('canvaBubShapeSel')?.value || 'rounded';
      def.radius = Number(document.getElementById('canvaBubRadiusInp')?.value || 24);
      def.strokeWidth = Number(document.getElementById('canvaBubStrokeInp')?.value || 3.5);
    } else if (mode === 'svg') {
      def.svgMarkup = sanitizeSvg(document.getElementById('canvaBubSvgInp')?.value || '');
      if (!def.svgMarkup) {
        if (api() && typeof api().showToast === 'function') api().showToast('⚠️ Paste valid SVG markup first!');
        return;
      }
    } else if (mode === 'image') {
      def.imageUrl = modal.dataset.uploadedImg || '';
      if (!def.imageUrl) {
        if (api() && typeof api().showToast === 'function') api().showToast('⚠️ Upload a PNG or SVG bubble image first!');
        return;
      }
    }
    const created = addCustomBubble(def);
    closeBubbleCreator();
    if (window.ChatHubStage && typeof window.ChatHubStage.applyBubbleStyleAction === 'function') {
      window.ChatHubStage.applyBubbleStyleAction(created.id);
    }
    if (api() && typeof api().showToast === 'function') api().showToast(`💬 Added custom bubble "${created.name}"!`);
  }

  function handleUploadCustomElement(inputEl) {
    const files = inputEl && inputEl.files ? Array.from(inputEl.files) : [];
    if (files.length === 0) return;
    files.forEach(file => {
      const label = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 18) || 'Element';
      const reader = new FileReader();
      reader.onload = (ev) => {
        const raw = String(ev.target.result || '');
        if (!raw) return;
        const created = addCustomElement({ label, src: raw, defaultAnim: 'float' });
        if (created) addElementToStage(created.id);
      };
      reader.readAsDataURL(file);
    });
    inputEl.value = '';
  }

  function clearScenePinnedElements() {
    scenePinnedElements = [];
    saveAssets();
    renderStageElements(getActivePreviewMsg());
    renderCustomDockPanels();
  }

  function clearAllCurrentElements() {
    scenePinnedElements = [];
    saveAssets();
    const msg = getActivePreviewMsg();
    if (msg && Array.isArray(msg.stageElements) && msg.stageElements.length > 0) {
      msg.stageElements = [];
      if (api() && typeof api().updateMessageStageProps === 'function') {
        api().updateMessageStageProps(msg.id, { stageElements: [] });
      }
    }
    renderStageElements(msg);
    renderCustomDockPanels();
  }

  loadAssets();

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('chathub:storage-ready', (ev) => {
      const detail = (ev && ev.detail) || {};
      const dirty = new Set(detail.dirtyKeys || []);
      if (!dirty.has(STORAGE_KEY)) {
        loadAssets(true);
        renderCustomDockPanels();
        renderStageElements(getActivePreviewMsg());
      }
    });
  }

  window.ChatHubCanva = {
    BONUS_BUBBLE_STYLES,
    BUILTIN_COMIC_ELEMENTS,
    isCustomOrBonusBubble,
    getBubbleStyleDef,
    getBubbleRenderInfo,
    addCustomBubble,
    deleteCustomBubble,
    addCustomElement,
    deleteCustomElement,
    addElementToStage,
    removeStageElement,
    renderStageElements,
    renderCustomDockPanels,
    openBubbleCreator,
    closeBubbleCreator,
    updateBubbleCreatorPreview,
    saveBubbleFromCreator,
    handleUploadCustomElement,
    clearScenePinnedElements,
    clearAllCurrentElements,
    selectStageElement,
    updateSelectedElementMotion,
    syncChibiMotionInspector
  };
})();
