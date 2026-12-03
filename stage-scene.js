/* ============================================================================
   MANHWA CHAT HUB — REAL MANGA STAGE & FULL CAST BUILDER (v5)
   Authentic Manga Bubbles (No Boxy Tail) • Full Cast Add/Swap/Edit Body/Del
   Grab-Delta Zero-Jump Drag • Lock/Pin • Dual-Slot Isolation • Custom BGs
   ============================================================================ */
(() => {
  'use strict';

  const STAGE_BG_PRESETS = [
    { id: 'dark_room', label: '🌙 Dark Studio Room', url: 'assets/story_24h/scenes/ep1_midnight_system_room.jpg', mood: 'midnight_blue' },
    { id: 'rainy_alley', label: '🌧️ Rainy Neon Doorway', url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/DFC_0505_Neon-lit_city_street_at_night_reflected_in_a_rain_puddle_colorful_signs_and_lights_mirrored_on_the_wet_pavement.jpg/960px-DFC_0505_Neon-lit_city_street_at_night_reflected_in_a_rain_puddle_colorful_signs_and_lights_mirrored_on_the_wet_pavement.jpg', mood: 'shadow_violet' },
    { id: 'penthouse', label: '🏙️ Penthouse Boardroom', url: 'assets/story_24h/scenes/ep2_betrayal_boardroom.jpg', mood: 'warm_room' },
    { id: 'biolab', label: '🧬 Underground Bio-Lab', url: 'assets/story_24h/scenes/ep3_underground_biolab.jpg', mood: 'biolab_cyan' },
    { id: 'archive', label: '👁️ 99-Host Archive', url: 'assets/story_24h/scenes/ep5_99_hosts_archive.jpg', mood: 'crimson_danger' },
    { id: 'system_blue', label: '⚡ System Void Blue', url: 'https://images.openai.com/static-rsc-4/_2vwCNLFLxr-iJL65TB6Fj8lHhwdYGinKvnmcI9jmAiZt376ZXVcDG3h4-bBa59es6FEL3vXSnAGoqhATxtm4rC1cidmm9r8igsuOU0DXMV31K9dsFgI9BFzzQn1_77F30zBtEWe24AGl8wQoVNuTV30K3uxeT-T1umVrlgOgs-TTWQhjkmVSeryAZEnNDMh?purpose=fullsize', mood: 'midnight_blue' }
  ];

  const STAGE_STARTER_CUTOUTS = {
    girl: {
      normal: 'assets/story_24h/fullbody/sera_normal.png',
      smirk: 'assets/story_24h/fullbody/sera_smirk.png',
      shock: 'assets/story_24h/fullbody/sera_shock.png',
      love: 'assets/story_24h/fullbody/sera_love.png'
    },
    boy: {
      normal: 'assets/story_24h/fullbody/mc_normal.png',
      shock: 'assets/story_24h/fullbody/mc_shock.png',
      angry: 'assets/story_24h/fullbody/mc_angry.png',
      shadow: 'assets/story_24h/fullbody/mc_shadow.png'
    },
    sylvie: {
      normal: 'assets/characters/sylvie_normal.png',
      love: 'assets/characters/sylvie_smile.png',
      laugh: 'assets/characters/sylvie_giggle.png',
      shock: 'assets/characters/sylvie_surprised.png'
    },
    eileen: {
      normal: 'assets/characters/eileen_happy.png',
      love: 'assets/characters/eileen_vhappy.png',
      cry: 'assets/characters/eileen_concerned.png'
    },
    lucy: {
      normal: 'assets/characters/lucy_happy.png',
      laugh: 'assets/characters/lucy_happy.png',
      angry: 'assets/characters/lucy_mad.png'
    },
    valerie: {
      normal: 'assets/characters/valerie_smirk.png',
      smirk: 'assets/characters/valerie_smirk.png',
      love: 'assets/characters/valerie_sparkle.png',
      angry: 'assets/characters/valerie_tantrum.png',
      shadow: 'assets/characters/valerie_disdain.png'
    },
    ren: {
      normal: 'assets/characters/ren_smirk.png',
      smirk: 'assets/characters/ren_smirk.png',
      laugh: 'assets/characters/ren_laugh.png',
      love: 'assets/characters/ren_love.png',
      shock: 'assets/characters/ren_shock.png',
      shadow: 'assets/characters/ren_shadow.png'
    },
    kenji: {
      normal: 'assets/characters/kenji_chibi_body.png',
      happy: 'assets/characters/kenji_happy.png',
      laugh: 'assets/characters/kenji_laugh.png',
      shock: 'assets/characters/kenji_shock.png',
      angry: 'assets/characters/kenji_angry.png',
      cry: 'assets/characters/kenji_cry.png',
      love: 'assets/characters/kenji_love.png',
      sleepy: 'assets/characters/kenji_sleepy.png'
    }
  };

  const DEFAULT_POSE_ICONS = {
    normal: '🙂', shock: '😱', angry: '😡', smirk: '😏', love: '😍', cry: '😭', shadow: '🌑',
    happy: '😊', laugh: '🤣', sleepy: '💤', blush: '😳', confused: '😵‍💫', whisper: '🤫', combat: '⚔️'
  };

  function getCharacterPoseEntries(ch) {
    const keys = ['normal', 'shock', 'angry', 'smirk', 'love', 'cry', 'shadow'];
    if (ch && ch.stageSprites && typeof ch.stageSprites === 'object') {
      Object.keys(ch.stageSprites).forEach(k => { if (!keys.includes(k)) keys.push(k); });
    }
    if (ch && ch.exprLabels && typeof ch.exprLabels === 'object') {
      Object.keys(ch.exprLabels).forEach(k => { if (!keys.includes(k)) keys.push(k); });
    }
    if (ch && ch.expressions && typeof ch.expressions === 'object') {
      Object.keys(ch.expressions).forEach(k => { if (!keys.includes(k)) keys.push(k); });
    }
    return keys.map(k => {
      const icon = (ch && ch.exprIcons && ch.exprIcons[k]) || DEFAULT_POSE_ICONS[k] || '✨';
      const label = (ch && ch.exprLabels && ch.exprLabels[k]) || (k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' '));
      return { key: k, icon, label };
    });
  }

  const STAGE_BUBBLE_STYLES = [
    'manga_round', 'comic_oval', 'think_cloud', 'sfx_burst',
    'tremble_bubble', 'jagged_shock', 'flash_spikes', 'dark_whisper', 'manga_box',
    'soft_halo', 'vn_glass', 'cyber_hud', 'wa_card'
  ];
  const STAGE_STATE_KEY = 'chathub_stage_state_v2';

  const defaultTransform = () => ({
    xPct: 0, yPct: 0, scale: 1.0, flip: false,
    motionAnim: 'none', motionDx: 16, motionDy: 10, motionSpd: 2.2
  });
  const defaultFxBox = (side) => ({
    xPct: side === 'left' ? 31 : (side === 'right' ? 68 : 50),
    yPct: side === 'center' ? 24 : 31,
    scale: 1.0,
    bubbleStyle: 'manga_oct',
    showLabel: false,
    fill: '#fffdf7',
    border: '#0f172a',
    persistMode: 'pin'
  });

  const state = {
    bgUrl: STAGE_BG_PRESETS[0].url,
    bgBlur: 2,
    bgBrightness: 0.62,
    mood: 'midnight_blue',
    customBgs: [],
    povMode: false,
    povCharId: '',
    povLabel: '',
    povSubText: '👁️ OPTICAL SYNC • SYSTEM HUD',
    povAccent: '#00f0ff',
    povShowReticle: true,
    povSysMsg: null,
    povSysRemainingLines: 0,
    bubbleStyle: 'manga_round',
    autoBubbleStyle: true,
    autoSplitLong: true,
    showSpeakerBadge: false,
    multiBubbleMode: false,
    autoClearFxOnNext: false,
    dimInactiveListeners: true,
    sysScale: 0.88,
    sysX: 0,
    sysY: 0,
    bubbleScale: 1.0,
    charScale: 1.0,
    dockOpen: (typeof window !== 'undefined' ? window.innerWidth >= 920 : true),
    autoInspect: false,
    mobilePreview: false,
    contextTarget: null,
    focusedCoId: null,
    povSavedSlot: null,
    activeStudioTab: 'room',
    selectedSlot: 'left',
    slotTransforms: { left: defaultTransform(), right: defaultTransform(), center: defaultTransform() },
    fxSlotBoxes: { left: defaultFxBox('left'), right: defaultFxBox('right'), center: defaultFxBox('center') },
    fxEditSide: 'left',
    showFxGuides: false,
    fxTimers: { left: null, right: null, center: null },
    fxPinnedSides: { left: false, right: false, center: false },
    slots: { left: null, right: null, center: null },
    pinnedSlots: { left: null, right: null, center: null },
    activeSpeakerSide: null,
    activePreviewMsgId: null,
    previewList: [],
    previewIdx: -1,
    frameBubbles: [],
    bannerTimer: null,
    fxTimer: null,
    evidenceTimer: null,
    spotlightAutoTimer: null,
    spotlightInterval: null
  };

  function isKnownBubbleStyle(styleId) {
    if (!styleId) return false;
    if (STAGE_BUBBLE_STYLES.includes(styleId)) return true;
    return Boolean(window.ChatHubCanva && typeof window.ChatHubCanva.isCustomOrBonusBubble === 'function' && window.ChatHubCanva.isCustomOrBonusBubble(styleId));
  }

  function api() { return window.ChatHubStudioApi || null; }
  function getEl(id) { return typeof document !== 'undefined' ? document.getElementById(id) : null; }

  function esc(str) {
    if (api() && typeof api().escapeHtml === 'function') return api().escapeHtml(str);
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function buildBubbleSvgMarkup(styleId, tailSide = 'none') {
    if (window.ChatHubCanva && typeof window.ChatHubCanva.getBubbleRenderInfo === 'function') {
      const customInfo = window.ChatHubCanva.getBubbleRenderInfo(styleId, tailSide);
      if (customInfo) {
        if (customInfo.imageUrl) return `<img src="${esc(customInfo.imageUrl)}" alt="Bubble">`;
        if (customInfo.svgMarkup) return customInfo.svgMarkup;
      }
    }
    const tSide = ['left', 'right', 'center'].includes(tailSide) ? tailSide : 'none';
    if (styleId === 'manga_round') {
      if (tSide === 'none') return '';
      const tailD = tSide === 'left'
        ? 'M62,98 L40,124 L82,98'
        : (tSide === 'right' ? 'M138,98 L180,124 L158,98' : 'M96,98 L110,124 L124,98');
      return `<svg viewBox="0 0 220 130" preserveAspectRatio="none"><path d="M32,12 H188 Q210,12 210,36 V74 Q210,98 188,98 ${tSide === 'right' ? 'L158,98 L180,124 L136,98' : (tSide === 'center' ? 'L124,98 L110,124 L96,98' : 'L82,98 L40,124 L62,98')} H32 Q10,98 10,74 V36 Q10,12 32,12 Z" fill="var(--bubble-fill, #ffffff)" stroke="var(--bubble-border, #090d16)" stroke-width="3.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
    }
    if (styleId === 'comic_oval') {
      if (tSide === 'none') return '';
      const bodyAndTail = tSide === 'left'
        ? 'M110,10 C172,10 210,28 210,54 C210,80 172,98 110,98 C96,98 83,97 72,95 L42,124 L52,89 C25,81 10,69 10,54 C10,28 48,10 110,10 Z'
        : (tSide === 'right'
          ? 'M110,10 C172,10 210,28 210,54 C210,69 195,81 168,89 L178,124 L148,95 C137,97 124,98 110,98 C48,98 10,80 10,54 C10,28 48,10 110,10 Z'
          : 'M110,10 C172,10 210,28 210,54 C210,78 175,96 122,98 L110,124 L98,98 C45,96 10,78 10,54 C10,28 48,10 110,10 Z');
      return `<svg viewBox="0 0 220 130" preserveAspectRatio="none"><path d="${bodyAndTail}" fill="var(--bubble-fill, #ffffff)" stroke="var(--bubble-border, #090d16)" stroke-width="3.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
    }
    if (styleId === 'soft_halo') {
      if (tSide === 'none') return '';
      const tailX = tSide === 'left' ? 54 : (tSide === 'right' ? 166 : 110);
      return `<svg viewBox="0 0 220 130" preserveAspectRatio="none"><path d="M38,14 H182 Q208,14 208,42 V68 Q208,96 182,96 L${tailX + 14},96 L${tailX},120 L${tailX - 14},96 H38 Q12,96 12,68 V42 Q12,14 38,14 Z" fill="var(--bubble-fill, #ffffff)" stroke="rgba(148,163,184,0.45)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
    }
    if (styleId === 'think_cloud') {
      const cx1 = tSide === 'left' ? 62 : (tSide === 'right' ? 158 : 110);
      const cx2 = tSide === 'left' ? 46 : (tSide === 'right' ? 174 : 110);
      const dots = tSide === 'none'
        ? ''
        : `<circle cx="${cx1}" cy="113" r="6.5" fill="var(--bubble-fill, #ffffff)" stroke="var(--bubble-border, #090d16)" stroke-width="2.6" vector-effect="non-scaling-stroke"/><circle cx="${cx2}" cy="124" r="4" fill="var(--bubble-fill, #ffffff)" stroke="var(--bubble-border, #090d16)" stroke-width="2.2" vector-effect="non-scaling-stroke"/>`;
      return `<svg viewBox="0 0 220 132" preserveAspectRatio="none"><path d="M52,24 C64,8 92,6 110,16 C128,5 158,9 170,25 C192,24 210,40 205,59 C215,74 202,94 180,95 C166,110 138,112 118,101 C98,114 68,111 54,96 C30,98 12,84 17,65 C8,46 25,24 52,24 Z" fill="var(--bubble-fill, #ffffff)" stroke="var(--bubble-border, #090d16)" stroke-width="3.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>${dots}</svg>`;
    }
    if (styleId === 'sfx_burst') {
      return `<svg viewBox="0 0 220 120" preserveAspectRatio="none"><polygon points="110,4 132,26 168,10 164,38 208,34 180,60 214,82 174,88 186,114 142,96 118,118 96,96 58,114 66,86 18,90 46,64 12,42 54,38 42,10 86,28" fill="var(--bubble-fill, #fef08a)" stroke="var(--bubble-border, #090d16)" stroke-width="3.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
    }
    if (styleId === 'tremble_bubble') {
      const outerPath = tSide === 'left'
        ? 'M34,20 Q46,13 58,19 Q70,12 82,18 Q95,12 108,18 Q121,12 134,18 Q147,12 160,19 Q173,13 185,20 Q199,22 204,35 Q210,48 205,60 Q210,73 202,84 Q196,95 182,96 Q168,101 154,96 Q140,101 126,96 Q112,101 98,96 L68,97 Q54,114 40,124 Q46,108 49,96 Q34,98 24,90 Q12,82 17,68 Q10,55 17,42 Q12,28 26,21 Z'
        : (tSide === 'right'
          ? 'M34,20 Q46,13 58,19 Q70,12 82,18 Q95,12 108,18 Q121,12 134,18 Q147,12 160,19 Q173,13 185,20 Q199,22 204,35 Q210,48 205,60 Q210,73 202,84 Q196,95 182,96 L171,96 Q174,108 180,124 Q166,114 152,97 Q138,101 124,96 Q110,101 96,96 Q82,101 68,96 Q54,101 38,96 Q24,96 19,84 Q12,73 17,60 Q10,48 17,35 Q20,22 34,20 Z'
          : (tSide === 'center'
            ? 'M34,20 Q46,13 58,19 Q70,12 82,18 Q95,12 108,18 Q121,12 134,18 Q147,12 160,19 Q173,13 185,20 Q199,22 204,35 Q210,48 205,60 Q210,73 202,84 Q196,95 182,96 Q166,101 150,96 Q136,101 123,96 L110,124 L97,96 Q84,101 70,96 Q54,101 38,96 Q24,96 19,84 Q12,73 17,60 Q10,48 17,35 Q20,22 34,20 Z'
            : 'M34,20 Q46,13 58,19 Q70,12 82,18 Q95,12 108,18 Q121,12 134,18 Q147,12 160,19 Q173,13 185,20 Q199,22 204,35 Q210,48 205,60 Q210,73 202,84 Q196,95 182,96 Q168,101 154,96 Q140,101 126,96 Q112,101 98,96 Q84,101 70,96 Q54,101 38,96 Q24,96 19,84 Q12,73 17,60 Q10,48 17,35 Q20,22 34,20 Z'));
      const echoWave = 'M34,20 Q46,13 58,19 Q70,12 82,18 Q95,12 108,18 Q121,12 134,18 Q147,12 160,19 Q173,13 185,20 Q199,22 204,35 Q210,48 205,60 Q210,73 202,84 Q196,95 182,96 Q146,101 110,97 Q74,101 38,96 Q24,96 19,84 Q12,73 17,60 Q10,48 17,35 Q20,22 34,20 Z';
      return `<svg viewBox="0 0 220 132" preserveAspectRatio="none"><path d="${echoWave}" transform="translate(110 56) scale(1.048 1.07) translate(-110 -56)" fill="none" stroke="var(--bubble-border, #090d16)" stroke-opacity="0.34" stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><path d="${outerPath}" fill="var(--bubble-fill, #ffffff)" stroke="var(--bubble-border, #090d16)" stroke-width="2.9" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
    }
    if (styleId === 'jagged_shock') {
      const innerPath = tSide === 'left'
        ? 'M32,20 L58,14 L84,19 L110,12 L136,19 L162,14 L188,20 L199,38 L207,56 L198,74 L191,92 L162,96 L136,92 L110,97 L84,92 L62,96 L42,124 L47,94 L27,91 L19,73 L11,56 L19,38 Z'
        : (tSide === 'right'
          ? 'M32,20 L58,14 L84,19 L110,12 L136,19 L162,14 L188,20 L199,38 L207,56 L198,74 L191,92 L173,94 L178,124 L158,96 L136,92 L110,97 L84,92 L58,96 L27,91 L19,73 L11,56 L19,38 Z'
          : (tSide === 'center'
            ? 'M32,20 L58,14 L84,19 L110,12 L136,19 L162,14 L188,20 L199,38 L207,56 L198,74 L191,92 L162,96 L136,92 L121,95 L110,124 L99,95 L84,92 L58,96 L27,91 L19,73 L11,56 L19,38 Z'
            : 'M32,20 L58,14 L84,19 L110,12 L136,19 L162,14 L188,20 L199,38 L207,56 L198,74 L191,92 L162,96 L136,92 L110,97 L84,92 L58,96 L27,91 L19,73 L11,56 L19,38 Z'));
      return `<svg viewBox="0 0 220 132" preserveAspectRatio="none"><polygon points="24,14 54,4 82,12 110,2 138,12 166,4 196,14 210,36 218,56 208,76 198,98 166,102 138,97 110,104 82,97 54,102 22,98 12,76 2,56 10,36" fill="none" stroke="var(--bubble-border, #090d16)" stroke-opacity="0.34" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="miter"/><path d="${innerPath}" fill="var(--bubble-fill, #ffffff)" stroke="var(--bubble-border, #090d16)" stroke-width="3.2" vector-effect="non-scaling-stroke" stroke-linejoin="miter"/></svg>`;
    }
    if (styleId === 'flash_spikes') {
      return `<svg viewBox="0 0 220 120" preserveAspectRatio="none">
        <polygon points="110,4 126,22 152,6 150,26 184,12 174,34 208,26 188,48 216,60 188,72 208,94 174,88 184,110 150,94 148,114 124,98 110,116 96,98 72,114 70,94 36,110 46,88 12,94 32,72 4,60 32,48 12,26 46,34 36,12 70,26 68,6 94,22" fill="var(--bubble-fill, #ffffff)" stroke="var(--bubble-border, #090d16)" stroke-width="3.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
      </svg>`;
    }
    return '';
  }

  function resolveBgInput(rawBg) {
    const val = String(rawBg || '').trim();
    if (!val) return STAGE_BG_PRESETS[0];
    const preset = STAGE_BG_PRESETS.find(p =>
      p.id.toLowerCase() === val.toLowerCase() || p.label.toLowerCase().includes(val.toLowerCase())
    );
    if (preset) return preset;
    if (api() && typeof api().getStickers === 'function') {
      const stickers = api().getStickers() || [];
      const found = stickers.find(s => (s.label || '').toLowerCase() === val.toLowerCase());
      if (found && (found.imageUrl || found.url)) return { id: val, url: found.imageUrl || found.url, mood: 'midnight_blue' };
    }
    return { id: 'custom', url: val, mood: null };
  }

  function resolveCharacter(charOrId) {
    const list = (api() && typeof api().getCharacters === 'function') ? (api().getCharacters() || []) : [];
    if (!charOrId) return list[0] || null;
    if (typeof charOrId === 'object' && charOrId.id) return charOrId;
    const key = String(charOrId).trim().toLowerCase();
    return list.find(c => c.id === charOrId || (c.name || '').toLowerCase() === key) || null;
  }

  function mapExprAlias(expr) {
    const e = String(expr || 'normal').toLowerCase();
    if (e === 'smirk' || e === 'evil' || e === 'proud') return 'laugh';
    if (e === 'panic' || e === 'scared' || e === 'think' || e === 'thought' || e === 'whisper') return 'shock';
    if (e === 'rage' || e === 'furious') return 'angry';
    if (e === 'sad' || e === 'sob') return 'cry';
    return e;
  }

  function pickStageSprite(char, expr = 'normal') {
    if (!char) return { src: '', isFullBody: false };
    const e = String(expr || 'normal').toLowerCase();
    const ss = (char.stageSprites && typeof char.stageSprites === 'object') ? char.stageSprites : null;
    if (ss) {
      const chosen = ss[e] || ss[mapExprAlias(e)] || ss.normal || Object.values(ss).find(Boolean);
      if (chosen) return { src: chosen, isFullBody: true };
    }
    if (char.stageBody) return { src: char.stageBody, isFullBody: true };
    return { src: '', isFullBody: false };
  }

  function syncDockBodyState() {
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('stage-dock-open', Boolean(state.dockOpen));
    }
    const toggleBtn = getEl('stageDockToggleBtn');
    if (toggleBtn) toggleBtn.classList.toggle('is-active', Boolean(state.dockOpen));
  }

  function renderCustomBgGallery() {
    const host = getEl('stageCustomBgList');
    if (!host) return;
    if (!Array.isArray(state.customBgs) || state.customBgs.length === 0) {
      host.innerHTML = '';
      host.style.display = 'none';
      return;
    }
    host.style.display = 'flex';
    host.innerHTML = '';
    state.customBgs.forEach((bg, idx) => {
      const chip = document.createElement('div');
      chip.className = 'stage-bg-thumb-chip';
      chip.innerHTML = `<img src="${esc(bg.url)}" alt="${esc(bg.label)}"><span>${esc(bg.label)}</span>`;
      chip.onclick = () => setBackground(bg.url, { keepMood: true });
      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = '✕';
      del.title = 'Delete Custom Background';
      del.onclick = (e) => {
        e.stopPropagation();
        deleteCustomBg(idx);
      };
      chip.appendChild(del);
      host.appendChild(chip);
    });
  }

  function deleteCustomBg(idx) {
    if (!Array.isArray(state.customBgs) || idx < 0 || idx >= state.customBgs.length) return;
    const removed = state.customBgs.splice(idx, 1)[0];
    if (removed && state.bgUrl === removed.url) {
      state.bgUrl = STAGE_BG_PRESETS[0].url;
      state.mood = STAGE_BG_PRESETS[0].mood;
    }
    applyBackgroundVisuals();
    saveStagePrefs();
  }

  function resetRoomBg() {
    setBackground(STAGE_BG_PRESETS[0].url, { mood: STAGE_BG_PRESETS[0].mood });
    if (api() && typeof api().showToast === 'function') api().showToast('↺ Restored Default Dark Room BG');
  }

  function applyBackgroundVisuals() {
    const bgEl = getEl('stageBgLayer');
    const tintEl = getEl('stageBgTint');
    const root = getEl('stageSceneRoot');
    const wrapper = getEl('phoneWrapper');
    if (bgEl) {
      bgEl.style.backgroundImage = state.bgUrl ? `url("${state.bgUrl.replace(/"/g, '\\"')}")` : 'none';
      bgEl.style.filter = `blur(${state.bgBlur}px) brightness(${state.bgBrightness})`;
    }
    if (tintEl) tintEl.className = `stage-bg-tint mood-${state.mood || 'midnight_blue'}`;
    if (root) {
      root.classList.toggle('stage-pov-active', Boolean(state.povMode));
      root.classList.toggle('stage-multi-active', Boolean(state.multiBubbleMode));
      root.classList.toggle('no-dim-listeners', state.dimInactiveListeners === false);
      root.style.setProperty('--stage-bubble-scale', String(state.bubbleScale || 1));
      root.style.setProperty('--stage-char-scale', String(state.charScale || 1));
    }
    if (wrapper) {
      wrapper.style.setProperty('--sys-spotlight-scale', String(state.sysScale || 0.88));
      wrapper.style.setProperty('--sys-spotlight-x', `${Math.round(state.sysX || 0)}px`);
      wrapper.style.setProperty('--sys-spotlight-y', `${Math.round(state.sysY || 0)}px`);
    }
    const sysOverlayLbl = getEl('stageSysOverlayScaleLbl');
    if (sysOverlayLbl) sysOverlayLbl.textContent = `${Math.round((state.sysScale || 0.88) * 100)}%`;
    const povOv = getEl('stagePovOverlay');
    if (povOv) {
      povOv.style.setProperty('--pov-accent', state.povAccent || '#00f0ff');
    }
    const povReticle = getEl('stagePovHoloReticle');
    if (povReticle) {
      povReticle.style.display = state.povShowReticle === false ? 'none' : '';
    }
    const povBtn = getEl('stageQuickPovBtn');
    if (povBtn) {
      povBtn.classList.toggle('is-active', Boolean(state.povMode));
      povBtn.textContent = state.povMode ? '👁️ POV Mode: ON' : '👁️ POV Mode: OFF';
    }
    const multiBtn = getEl('stageQuickMultiBtn');
    if (multiBtn) multiBtn.classList.toggle('is-active', Boolean(state.multiBubbleMode));
    const autoBtn = getEl('stageQuickAutoInspectBtn');
    if (autoBtn) autoBtn.classList.toggle('is-active', Boolean(state.autoInspect));
    const mobBtn = getEl('stageQuickMobilePreviewBtn');
    if (mobBtn) mobBtn.classList.toggle('is-active', Boolean(state.mobilePreview));
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('mobile-preview-390', Boolean(state.mobilePreview));
    }
    syncDockBodyState();
    renderCustomBgGallery();
    syncStudioControlsUI();
  }

  function setBackground(rawBg, opts = {}) {
    const resolved = resolveBgInput(rawBg);
    if (resolved.url) state.bgUrl = resolved.url;
    if (opts.mood) state.mood = opts.mood;
    else if (resolved.mood && !opts.keepMood) state.mood = resolved.mood;
    if (opts.blur !== undefined && !isNaN(Number(opts.blur))) state.bgBlur = Math.max(0, Math.min(18, Number(opts.blur)));
    if (opts.brightness !== undefined && !isNaN(Number(opts.brightness))) state.bgBrightness = Math.max(0.15, Math.min(1.2, Number(opts.brightness)));
    applyBackgroundVisuals();
    saveStagePrefs();
  }

  function getPovCharacter() {
    const list = (api() && typeof api().getCharacters === 'function') ? (api().getCharacters() || []) : [];
    if (state.povCharId) {
      const chosen = list.find(c => c.id === state.povCharId || (c.name || '').toLowerCase() === String(state.povCharId).toLowerCase());
      if (chosen) return chosen;
    }
    return list.find(c => c.side === 'right') || list[0] || null;
  }

  function hasDockedPovSystem() {
    const slot = getEl('stagePovSysSlot');
    const root = getEl('stageSceneRoot');
    return Boolean(state.povMode && root && root.classList.contains('stage-pov-has-sys') && slot && slot.children.length > 0);
  }

  function clearPovSysDock() {
    const slot = getEl('stagePovSysSlot');
    const root = getEl('stageSceneRoot');
    if (slot) slot.innerHTML = '';
    if (root) root.classList.remove('stage-pov-has-sys');
    state.povSysMsg = null;
    state.povSysRemainingLines = 0;
  }

  function dockSystemInPov(msg, cardEl = null, keepLines = null) {
    if (!state.povMode || !msg) return false;
    const cfg = (msg && msg.systemConfig) ? msg.systemConfig : {};
    const resolvedKeep = keepLines !== null && keepLines !== undefined
      ? Number(keepLines)
      : (cfg.povKeepLines !== undefined && cfg.povKeepLines !== null && Number(cfg.povKeepLines) >= 0 ? Number(cfg.povKeepLines) : 2);
    if (resolvedKeep === 0) {
      clearPovSysDock();
      return false;
    }
    const slot = getEl('stagePovSysSlot');
    const root = getEl('stageSceneRoot');
    if (!slot || !root) return false;

    const targetCard = cardEl || (api() && typeof api().buildStageSpotlightCard === 'function' ? api().buildStageSpotlightCard(msg) : null);
    if (!targetCard) return false;

    slot.innerHTML = '';
    slot.appendChild(targetCard);
    root.classList.add('stage-pov-has-sys');
    state.povSysMsg = msg;
    state.povSysRemainingLines = resolvedKeep;
    if (window.ChatHubSystemWindows && typeof window.ChatHubSystemWindows.animateBarsInElement === 'function') {
      window.ChatHubSystemWindows.animateBarsInElement(targetCard);
    }
    if (window.ChatHubMotion && typeof window.ChatHubMotion.animateEntrance === 'function') {
      window.ChatHubMotion.animateEntrance(targetCard, 'hologram');
    }
    return true;
  }

  function consumePovSysDialogueLine() {
    if (!hasDockedPovSystem()) return;
    if (state.povSysRemainingLines >= 99) return;
    state.povSysRemainingLines = Math.max(0, (Number(state.povSysRemainingLines) || 0) - 1);
    if (state.povSysRemainingLines <= 0) {
      clearPovSysDock();
    }
  }

  function togglePinCurrentSystemInPov() {
    const msg = findActivePreviewMsg();
    if (!msg || msg.type !== 'syswindow' || !msg.systemConfig) return;
    const curKeep = Number(msg.systemConfig.povKeepLines ?? -1);
    const nextKeep = curKeep >= 99 ? 0 : 99;
    msg.systemConfig.povKeepLines = nextKeep;
    if (api() && typeof api().updateMessageStageProps === 'function') {
      api().updateMessageStageProps(msg.id, { systemConfig: msg.systemConfig });
    }
    const btn = getEl('stageSysPinPovBtn');
    if (btn) btn.classList.toggle('is-active', nextKeep >= 99);
    if (api() && typeof api().showToast === 'function') {
      api().showToast(nextKeep >= 99 ? '📌 System Screen pinned in POV across lines!' : 'POV auto-pin turned off for this card');
    }
  }

  function refreshPovIdentityDom() {
    const povChar = getPovCharacter();
    const povAv = getEl('stagePovAvatar');
    const povName = getEl('stagePovName');
    const povSub = getEl('stagePovSub');
    if (povChar) {
      const avUrl = (povChar.expressions && (povChar.expressions.normal || Object.values(povChar.expressions)[0])) || povChar.avatar || '';
      if (povAv) {
        if (avUrl) povAv.src = avUrl;
        else povAv.removeAttribute('src');
      }
      if (povName) povName.textContent = (state.povLabel && state.povLabel.trim()) ? state.povLabel.trim() : `${povChar.name || 'MC'}'s POV`;
    } else if (povName) {
      povName.textContent = (state.povLabel && state.povLabel.trim()) ? state.povLabel.trim() : `MC's POV`;
    }
    if (povSub) povSub.textContent = state.povSubText || '👁️ OPTICAL SYNC • SYSTEM HUD';
  }

  function setPovCharacter(charOrName, opts = {}) {
    const ch = resolveCharacter(charOrName);
    if (ch) {
      state.povCharId = ch.id;
      if (state.povMode) {
        ['left', 'right', 'center'].forEach(side => {
          if (state.slots[side] && state.slots[side].charId === ch.id) {
            exitCharacter(ch.id);
          }
        });
      }
    } else if (charOrName === '') {
      state.povCharId = '';
    }
    if (opts.label !== undefined) state.povLabel = String(opts.label || '');
    refreshPovIdentityDom();
    applyBackgroundVisuals();
    if (!opts.skipSave) saveStagePrefs();
  }

  function updatePovConfig(patch = {}) {
    if (patch.label !== undefined) state.povLabel = String(patch.label || '');
    if (patch.subText !== undefined) state.povSubText = String(patch.subText || '👁️ OPTICAL SYNC • SYSTEM HUD');
    if (patch.accent !== undefined) state.povAccent = String(patch.accent || '#00f0ff');
    if (patch.showReticle !== undefined) state.povShowReticle = Boolean(patch.showReticle);
    refreshPovIdentityDom();
    applyBackgroundVisuals();
    saveStagePrefs();
  }

  function setPovMode(enabled, opts = {}) {
    state.povMode = Boolean(enabled);
    if (opts.charId || opts.charName) {
      const ch = resolveCharacter(opts.charId || opts.charName);
      if (ch) state.povCharId = ch.id;
    }
    if (opts.label !== undefined) state.povLabel = String(opts.label || '');
    if (opts.subText !== undefined) state.povSubText = String(opts.subText || '');
    if (opts.accent !== undefined && /^#[0-9a-f]{3,8}$/i.test(opts.accent)) state.povAccent = opts.accent;

    const povChar = getPovCharacter();
    if (state.povMode && povChar) {
      ['left', 'right', 'center'].forEach(side => {
        if (state.slots[side] && state.slots[side].charId === povChar.id) {
          state.povSavedSlot = { charId: povChar.id, side, expr: state.slots[side].expr || 'normal' };
          exitCharacter(povChar.id);
        }
      });
    }
    if (!state.povMode) {
      clearPovSysDock();
      if (state.povSavedSlot && state.povSavedSlot.charId) {
        const saved = state.povSavedSlot;
        state.povSavedSlot = null;
        if (!state.slots[saved.side]) {
          enterCharacter(saved.charId, saved.side, 'fade', saved.expr || 'normal');
        }
      }
    }
    refreshPovIdentityDom();
    applyBackgroundVisuals();
    if (!opts.skipPreviewRefresh && state.previewList.length > 0 && state.previewIdx >= 0 && !getEl('stageSceneRoot')?.classList.contains('is-cinema-playing')) {
      syncCastInspectorLists();
    }
  }

  function applySlotTransformStyles(slotEl, side) {
    if (!slotEl) return;
    const tf = state.slotTransforms[side] || defaultTransform();
    const img = slotEl.querySelector('.stage-char-img');
    if (img) {
      const totalScale = (state.charScale || 1) * (tf.scale || 1);
      const sx = tf.flip ? -totalScale : totalScale;
      img.style.transform = `translate(${tf.xPct || 0}%, ${tf.yPct || 0}%) scale(${sx}, ${totalScale})`;
    }
    const motionWrap = slotEl.querySelector('.stage-char-motion');
    if (motionWrap) {
      const anim = tf.motionAnim && tf.motionAnim !== 'none' ? tf.motionAnim : 'none';
      motionWrap.className = `stage-char-motion${anim !== 'none' ? ` chm-el-anim-${anim}` : ''}`;
      motionWrap.style.setProperty('--chm-dx', `${Number(tf.motionDx ?? 16)}px`);
      motionWrap.style.setProperty('--chm-dy', `${Number(tf.motionDy ?? 10)}px`);
      motionWrap.style.setProperty('--chm-spd', `${Number(tf.motionSpd ?? 2.2)}s`);
    }
  }

  function renderSlot(side) {
    const slotId = side === 'left' ? 'stageSlotLeft' : (side === 'right' ? 'stageSlotRight' : 'stageSlotCenter');
    const phNameId = side === 'left' ? 'stagePhNameLeft' : (side === 'right' ? 'stagePhNameRight' : 'stagePhNameCenter');
    const hudLblId = side === 'left' ? 'stageCharHudLabelLeft' : (side === 'right' ? 'stageCharHudLabelRight' : 'stageCharHudLabelCenter');
    const slotEl = getEl(slotId);
    if (!slotEl) return;

    const info = state.slots[side];
    if (!info) {
      slotEl.classList.remove('is-visible', 'is-speaking', 'is-listening', 'is-fullbody', 'is-bust', 'is-chibi-proportion', 'slot-missing-cutout', 'is-selected', 'stage-anim-enter-left', 'stage-anim-enter-right', 'stage-anim-enter-center', 'stage-anim-enter-fade');
      slotEl.removeAttribute('data-stage-expr');
      const img = slotEl.querySelector('.stage-char-img');
      if (img) img.removeAttribute('src');
      return;
    }

    const ch = resolveCharacter(info.charId);
    if (!ch) return;
    const sprite = pickStageSprite(ch, info.expr || 'normal');
    const img = slotEl.querySelector('.stage-char-img');
    const phNameEl = getEl(phNameId);
    const hudLblEl = getEl(hudLblId);
    if (phNameEl) phNameEl.textContent = ch.name || 'Character';
    if (hudLblEl) hudLblEl.textContent = `${ch.name || side.toUpperCase()}`;

    if (sprite.isFullBody && sprite.src) {
      slotEl.classList.remove('slot-missing-cutout');
      slotEl.classList.add('is-fullbody');
      slotEl.classList.remove('is-bust');
      if (img) {
        const updatePropClass = () => {
          const nw = img.naturalWidth || 0;
          const nh = img.naturalHeight || 0;
          if (nw > 0 && nh > 0) {
            const isChibi = (ch.stageProportion === 'chibi') || (ch.stageProportion !== 'fullbody' && (nw / nh) >= 0.62);
            slotEl.classList.toggle('is-chibi-proportion', isChibi);
          }
        };
        img.onload = updatePropClass;
        if (img.getAttribute('src') !== sprite.src) {
          img.src = sprite.src;
        }
        img.alt = ch.name || 'Character';
        if (img.complete) updatePropClass();
      }
      applySlotTransformStyles(slotEl, side);
    } else {
      slotEl.classList.add('slot-missing-cutout');
      slotEl.classList.remove('is-fullbody', 'is-bust', 'is-chibi-proportion');
      if (img) img.removeAttribute('src');
    }

    slotEl.classList.add('is-visible');
    slotEl.classList.toggle('is-selected', state.selectedSlot === side);
    slotEl.dataset.stageExpr = String(info.expr || 'normal').toLowerCase();

    const existingRibbon = slotEl.querySelector('.stage-canva-pose-ribbon');
    if (existingRibbon) existingRibbon.remove();

    if (state.activeSpeakerSide) {
      slotEl.classList.toggle('is-speaking', state.activeSpeakerSide === side);
      slotEl.classList.toggle('is-listening', state.activeSpeakerSide !== side);
    } else {
      slotEl.classList.remove('is-speaking', 'is-listening');
    }

    const emptyHint = getEl('stageEmptyHint');
    if (emptyHint) emptyHint.style.display = 'none';
  }

  function enterCharacter(charOrId, side = 'left', anim = 'auto', expr = 'normal') {
    const ch = resolveCharacter(charOrId);
    if (!ch) return;
    let targetSide = ['left', 'right', 'center'].includes(side) ? side : (ch.side === 'right' ? 'right' : 'left');

    ['left', 'right', 'center'].forEach(s => {
      if (s !== targetSide && state.slots[s] && state.slots[s].charId === ch.id) {
        state.slots[s] = null;
        renderSlot(s);
      }
    });

    const alreadySameChar = state.slots[targetSide] && state.slots[targetSide].charId === ch.id;
    state.slots[targetSide] = { charId: ch.id, expr: expr || 'normal' };
    renderSlot(targetSide);

    if (!alreadySameChar) {
      const slotId = targetSide === 'left' ? 'stageSlotLeft' : (targetSide === 'right' ? 'stageSlotRight' : 'stageSlotCenter');
      const slotEl = getEl(slotId);
      if (slotEl) {
        slotEl.classList.remove('stage-anim-enter-left', 'stage-anim-enter-right', 'stage-anim-enter-center', 'stage-anim-enter-fade');
        void slotEl.offsetWidth;
        let animCls = 'stage-anim-enter-fade';
        if (anim === 'slide-left' || (anim === 'auto' && targetSide === 'left')) animCls = 'stage-anim-enter-left';
        else if (anim === 'slide-right' || (anim === 'auto' && targetSide === 'right')) animCls = 'stage-anim-enter-right';
        else if (anim === 'drop' || anim === 'center' || (anim === 'auto' && targetSide === 'center')) animCls = 'stage-anim-enter-center';
        slotEl.classList.add(animCls);
      }
    }
    syncSlotControlsUI();
  }

  function exitCharacter(charOrId) {
    const ch = resolveCharacter(charOrId);
    const targetId = ch ? ch.id : String(charOrId || '');
    ['left', 'right', 'center'].forEach(s => {
      if (state.slots[s] && (state.slots[s].charId === targetId || !charOrId)) {
        state.slots[s] = null;
        renderSlot(s);
      }
    });
    syncSlotControlsUI();
  }

  function clearStage() {
    state.slots = { left: null, right: null, center: null };
    state.activeSpeakerSide = null;
    state.activePreviewMsgId = null;
    state.povMode = false;
    state.frameBubbles = [];
    clearCharacterFx();
    clearPovSysDock();
    ['left', 'right', 'center'].forEach(renderSlot);
    hideBubble();
    hideBanner();
    hideEvidence();
    hideSpotlight();
    if (window.ChatHubCanva && typeof window.ChatHubCanva.renderStageElements === 'function') {
      window.ChatHubCanva.renderStageElements(null);
    }
    applyBackgroundVisuals();
  }

  function hideBubble() {
    const wrap = getEl('stageBubbleWrap');
    if (wrap) wrap.classList.remove('is-visible');
    const multi = getEl('stageMultiBubblesLayer');
    if (multi) multi.innerHTML = '';
    state.frameBubbles = [];
  }

  function splitStageDialogueParts(rawText, maxChars = 76) {
    const str = String(rawText || '').trim();
    if (!str || !state.autoSplitLong || str.length <= maxChars) return [str];
    const parts = [];
    const sentences = str.match(/[^.!?…]+(?:[.!?…]+|$)/g) || [str];
    let cur = '';
    for (const seg of sentences) {
      const s = seg.trim();
      if (!s) continue;
      if (cur && (cur.length + 1 + s.length) > maxChars) {
        parts.push(cur.trim());
        cur = s;
      } else {
        cur = cur ? `${cur} ${s}` : s;
      }
    }
    if (cur.trim()) parts.push(cur.trim());
    const finalParts = [];
    for (const p of parts) {
      if (p.length <= maxChars + 14) {
        finalParts.push(p);
      } else {
        const words = p.split(/\s+/);
        let chunk = '';
        for (const w of words) {
          if (chunk && (chunk.length + 1 + w.length) > maxChars) {
            finalParts.push(chunk);
            chunk = w;
          } else {
            chunk = chunk ? `${chunk} ${w}` : w;
          }
        }
        if (chunk) finalParts.push(chunk);
      }
    }
    return finalParts.length > 0 ? finalParts : [str];
  }

  function pickSmartBubbleStyle(msg, expr, isSfxMsg, isThought) {
    if (msg && isKnownBubbleStyle(msg.stageBubbleStyle)) return msg.stageBubbleStyle;
    if (isSfxMsg) return 'sfx_burst';
    if (isThought) return 'think_cloud';
    if (state.povMode) {
      if (isKnownBubbleStyle(state.bubbleStyle) && !['manga_round', 'comic_oval'].includes(state.bubbleStyle)) {
        return state.bubbleStyle;
      }
      return 'cyber_hud';
    }
    if (state.autoBubbleStyle) {
      if (['angry', 'rage', 'furious', 'combat'].includes(expr)) {
        return /!!|\b(NO|RUN|STOP|KILL|DIE|WHAT)\b/.test(msg?.text || '') ? 'sfx_burst' : 'flash_spikes';
      }
      if (['shock', 'panic', 'scared', 'surprise', 'surprised', 'cry', 'sad', 'sob'].includes(expr)) {
        return 'tremble_bubble';
      }
      if (['shadow', 'evil', 'scheming', 'creepy'].includes(expr)) return 'dark_whisper';
      if (['love', 'blush', 'happy'].includes(expr)) return 'soft_halo';
      if (['smirk', 'laugh', 'wink', 'proud'].includes(expr)) return 'comic_oval';
    }
    return state.bubbleStyle || 'manga_round';
  }

  function computeOverheadAnchor(slotSide) {
    const tf = state.slotTransforms[slotSide] || defaultTransform();
    const baseLeft = slotSide === 'left' ? 24 : (slotSide === 'right' ? 76 : 50);
    const slotW = slotSide === 'center' ? 54 : 44;
    const slotH = slotSide === 'center' ? 54 : 53;
    const leftPct = Math.max(28, Math.min(72, baseLeft + (Number(tf.xPct) || 0) * (slotW / 100)));
    const totalScale = (state.charScale || 1) * (tf.scale || 1);
    const headTopPct = Math.max(18, Math.min(72, 98 - (slotH * totalScale) + ((Number(tf.yPct) || 0) * (slotH / 100))));
    return { leftPct, headTopPct };
  }

  function resolveBubblePresentation(msg, slotSide) {
    const ch = resolveCharacter(msg.charId) || resolveCharacter(null);
    const expr = (msg.expr || 'normal').toLowerCase();
    const isSfxMsg = msg.type === 'sfx';
    const isThought = Boolean(
      !isSfxMsg && (
        msg.stageBubbleType === 'thought' ||
        msg.stageBubbleStyle === 'think_cloud' ||
        ['think', 'thought', 'whisper', 'sigh'].includes(expr)
      )
    );
    const chosenStyle = pickSmartBubbleStyle(msg, expr, isSfxMsg, isThought);

    let posCls = slotSide && ['left', 'right', 'center'].includes(slotSide)
      ? 'pos-overhead'
      : (hasDockedPovSystem() ? 'pos-pov-top' : 'pos-center');
    if (hasDockedPovSystem() && (!msg.stageAnchor || msg.stageAnchor === 'auto')) {
      posCls = 'pos-pov-top';
    } else if (msg.stageAnchor && msg.stageAnchor !== 'auto') {
      posCls = `pos-${msg.stageAnchor}`;
    }

    const canvaInfo = (window.ChatHubCanva && typeof window.ChatHubCanva.getBubbleRenderInfo === 'function')
      ? window.ChatHubCanva.getBubbleRenderInfo(chosenStyle, 'none')
      : null;

    const colors = (msg.stageBubbleColors && typeof msg.stageBubbleColors === 'object') ? msg.stageBubbleColors : {};
    const defaultFill = isSfxMsg ? '#fef08a'
      : (canvaInfo && canvaInfo.fill ? canvaInfo.fill
        : (chosenStyle === 'dark_whisper' ? '#0f0e28'
          : (chosenStyle === 'vn_glass' ? 'rgba(6,11,26,0.9)'
            : (chosenStyle === 'cyber_hud' ? 'rgba(3,15,34,0.92)' : '#ffffff'))));
    const defaultText = (canvaInfo && canvaInfo.textColor)
      ? canvaInfo.textColor
      : ((chosenStyle === 'vn_glass' || chosenStyle === 'cyber_hud' || chosenStyle === 'dark_whisper') ? '#f8fafc' : '#0f172a');
    const defaultBorder = (canvaInfo && canvaInfo.borderColor)
      ? canvaInfo.borderColor
      : (chosenStyle === 'cyber_hud' ? '#00f0ff' : (chosenStyle === 'dark_whisper' ? '#8b5cf6' : '#090d16'));

    return {
      ch,
      expr,
      isSfxMsg,
      isThought,
      chosenStyle,
      canvaInfo,
      posCls,
      fill: colors.fill || defaultFill,
      textColor: colors.text || defaultText,
      borderColor: colors.border || defaultBorder,
      widthPx: Number(msg.stageWidthPx) || 0,
      fontPx: Number(msg.stageFontPx) || 0,
      locked: Boolean(msg.stageLocked),
      pinned: Boolean(msg.stageFramePin),
      showSpeakerTag: msg.showSpeakerTag !== undefined ? Boolean(msg.showSpeakerTag) : state.showSpeakerBadge
    };
  }

  function applyOvalAutoFit(box, textEl, txtLen, explicitFontPx) {
    if (!box || !textEl) return;
    if (explicitFontPx > 0) {
      box.style.setProperty('--bubble-font-px', `${explicitFontPx}px`);
      return;
    }
    if (box.classList.contains('bstyle-comic_oval')) {
      const autoSize = txtLen > 48 ? 10.5 : (txtLen > 28 ? 11.5 : (txtLen > 16 ? 12.8 : 14.5));
      box.style.setProperty('--bubble-font-px', `${autoSize}px`);
    } else {
      box.style.removeProperty('--bubble-font-px');
    }
  }

  function resolveCoBubbleTarget(parentOrId, coId = null, coIdx = null) {
    const list = (state.previewList && state.previewList.length) ? state.previewList
      : (api() && typeof api().getStageMessages === 'function' ? api().getStageMessages() : []);
    const parent = list.find(m => m && m.id === parentOrId) || findActivePreviewMsg();
    if (!parent || !Array.isArray(parent.stageCoLines)) return null;
    let idx = (coIdx !== null && coIdx !== undefined && parent.stageCoLines[coIdx]) ? Number(coIdx) : -1;
    if (idx < 0 && coId) idx = parent.stageCoLines.findIndex(c => c && c.id === coId);
    if (idx < 0 || !parent.stageCoLines[idx]) return null;
    return { parent, co: parent.stageCoLines[idx], idx };
  }

  function focusCoBubble(coId = null) {
    state.focusedCoId = coId || null;
    const host = getEl('stageMultiBubblesLayer');
    if (!host) return;
    host.classList.toggle('has-focused-co', Boolean(state.focusedCoId));
    host.querySelectorAll('.stage-bubble-wrap').forEach(el => {
      el.classList.toggle('is-focused-co', Boolean(state.focusedCoId && el.dataset.coId === state.focusedCoId));
    });
    const pWrap = getEl('stageBubbleWrap');
    if (pWrap && state.focusedCoId) pWrap.classList.remove('has-selection');
  }

  function renderMultiBubbleSnapshots(excludeMsgId, primaryPosCls = '', primarySlotSide = null) {
    const host = getEl('stageMultiBubblesLayer');
    if (!host) return;
    host.innerHTML = '';
    host.classList.remove('has-focused-co');
    if (state.frameBubbles.length === 0) return;

    const extras = state.frameBubbles.filter(b => b && b.id !== excludeMsgId && (state.multiBubbleMode || b.pin)).slice(-2);
    if (state.focusedCoId && !extras.some(b => b && b.id === state.focusedCoId)) {
      state.focusedCoId = null;
    }
    host.classList.toggle('has-focused-co', Boolean(state.focusedCoId));

    const usedPositions = new Set(primaryPosCls ? [primaryPosCls] : []);
    if (primaryPosCls === 'pos-overhead' && primarySlotSide) usedPositions.add(`overhead:${primarySlotSide}`);
    let sameSideCount = 0;

    extras.forEach((item, idx) => {
      const m = item.msg;
      const pres = resolveBubblePresentation(m, item.slotSide);
      let effectivePos = pres.posCls;
      const overheadKey = item.slotSide ? `overhead:${item.slotSide}` : '';
      const sameOverheadSlot = Boolean(!m.stagePos && effectivePos === 'pos-overhead' && overheadKey && usedPositions.has(overheadKey));
      if (!m.stagePos && usedPositions.has(effectivePos) && effectivePos !== 'pos-overhead') {
        if (effectivePos === 'pos-top-left') effectivePos = 'pos-mid-left';
        else if (effectivePos === 'pos-top-right') effectivePos = 'pos-mid-right';
        else if (effectivePos === 'pos-center') effectivePos = 'pos-mid-center';
        else if (effectivePos === 'pos-mid-center') effectivePos = idx === 0 ? 'pos-mid-left' : 'pos-mid-right';
      }
      usedPositions.add(effectivePos);
      if (overheadKey) usedPositions.add(overheadKey);

      const isFocusedCo = Boolean(state.focusedCoId && state.focusedCoId === m.id);
      const w = document.createElement('div');
      w.className = `stage-bubble-wrap ${m.stagePos ? 'pos-custom' : effectivePos} is-visible${isFocusedCo ? ' is-focused-co' : ''}`;
      w.dataset.coId = m.id || '';
      w.style.setProperty('--speaker-color', (pres.ch && pres.ch.color) || '#38bdf8');
      w.style.setProperty('--bubble-fill', pres.fill);
      w.style.setProperty('--bubble-text', pres.textColor);
      w.style.setProperty('--bubble-border', pres.borderColor);
      if (m.stagePos && typeof m.stagePos.xPct === 'number') {
        w.style.left = `${m.stagePos.xPct}%`;
        w.style.top = `${m.stagePos.yPct}%`;
        w.style.right = 'auto';
        w.style.bottom = 'auto';
      } else if (effectivePos === 'pos-overhead' && item.slotSide) {
        const rootEl = getEl('stageSceneRoot');
        const rootH = (rootEl && rootEl.clientHeight) || 620;
        const anch = computeOverheadAnchor(item.slotSide);
        let leftPct = anch.leftPct;
        let topPx = Math.max(54, Math.round(rootH * (anch.headTopPct / 100)) - 90 - idx * 46);
        if (sameOverheadSlot) {
          sameSideCount += 1;
          // Push co-bubble cleanly into upper clear sky opposite speaker column so zero horizontal/vertical clash!
          leftPct = item.slotSide === 'right'
            ? 34
            : (item.slotSide === 'left' ? 66 : 36);
          topPx = Math.max(54, Math.round(rootH * (anch.headTopPct / 100)) - 178 - (sameSideCount - 1) * 48);
        }
        w.style.left = `${leftPct.toFixed(1)}%`;
        w.style.top = `${topPx}px`;
        w.style.right = 'auto';
        w.style.bottom = 'auto';
        if (topPx < 92) w.classList.add('is-near-top');
      }
      const speakerCls = pres.showSpeakerTag ? ' show-speaker-tag' : '';
      const tailSide = (item.slotSide && !state.povMode) ? item.slotSide : 'none';
      const svgBg = buildBubbleSvgMarkup(pres.chosenStyle, tailSide);
      const isCanvaBub = Boolean(pres.canvaInfo || (window.ChatHubCanva && window.ChatHubCanva.isCustomOrBonusBubble(pres.chosenStyle)));
      const hasSvgTailCls = (svgBg && (isCanvaBub || ['manga_round', 'comic_oval', 'soft_halo'].includes(pres.chosenStyle))) ? ' has-svg-tail' : '';
      const canvaBubCls = isCanvaBub ? ' is-custom-canva-bubble' : '';
      const styleAttr = [
        pres.widthPx > 90 ? `width:${pres.widthPx}px` : '',
        pres.fontPx > 0 ? `--bubble-font-px:${pres.fontPx}px` : ''
      ].filter(Boolean).join(';');
      w.innerHTML = `
        <div class="stage-bubble-action-pill">
          <button type="button" data-co-act="edit" title="Edit 2nd bubble text">✏️</button>
          <button type="button" data-co-act="style" title="Cycle 2nd bubble style">🎨</button>
          <button type="button" data-co-act="reset" title="Reset position & size">↺</button>
          <button type="button" data-co-act="del" style="color:#fca5a5;" title="Delete 2nd bubble">🗑️</button>
        </div>
        <div class="stage-bubble-box bstyle-${pres.chosenStyle} style-${pres.expr}${pres.isThought ? ' is-thought' : ''}${speakerCls}${hasSvgTailCls}${canvaBubCls} is-selected-canva" ${styleAttr ? `style="${styleAttr}"` : ''}>
          <div class="stage-bubble-svg-bg">${svgBg}</div>
          <div class="stage-bubble-content">
            <div class="stage-bubble-header">
              <div class="stage-bubble-meta-left">
                <span class="stage-speaker-pill" style="background:${esc((pres.ch && pres.ch.color) || '#0284c7')}">${esc((pres.ch && pres.ch.name) || 'Speaker')}</span>
              </div>
            </div>
            <div class="stage-bubble-text">${esc(m.text || '')}</div>
          </div>
          <button type="button" class="stage-bubble-resize-handle" title="Drag ↘ to resize">↘</button>
        </div>
      `;

      const rootEl = getEl('stageSceneRoot');
      const boxEl = w.querySelector('.stage-bubble-box');
      const pillEl = w.querySelector('.stage-bubble-action-pill');
      const resizeEl = w.querySelector('.stage-bubble-resize-handle');

      const persistCoPatch = (patchObj, reRender = false) => {
        if (m.parentMsgId) {
          const found = resolveCoBubbleTarget(m.parentMsgId, m.id, m.coIdx);
          if (!found || !api() || typeof api().updateMessageStageProps !== 'function') return;
          Object.assign(found.co, patchObj);
          Object.keys(patchObj).forEach(k => { if (patchObj[k] === undefined) delete found.co[k]; });
          api().updateMessageStageProps(found.parent.id, { stageCoLines: found.parent.stageCoLines });
          if (reRender) renderPreviewSnapshot(state.previewList, state.previewIdx);
        } else if (api() && typeof api().updateMessageStageProps === 'function') {
          const real = (state.previewList || []).find(x => x && x.id === m.id);
          if (real) Object.assign(real, patchObj);
          api().updateMessageStageProps(m.id, patchObj);
          if (reRender) renderPreviewSnapshot(state.previewList, state.previewIdx);
        }
      };

      if (pillEl) {
        pillEl.addEventListener('pointerdown', e => e.stopPropagation());
        pillEl.addEventListener('click', (e) => {
          e.stopPropagation();
          const btn = e.target.closest('[data-co-act]');
          if (!btn) return;
          const act = btn.dataset.coAct;
          if (act === 'del') {
            if (m.parentMsgId) {
              const found = resolveCoBubbleTarget(m.parentMsgId, m.id, m.coIdx);
              if (found && api() && typeof api().updateMessageStageProps === 'function') {
                found.parent.stageCoLines.splice(found.idx, 1);
                api().updateMessageStageProps(found.parent.id, { stageCoLines: found.parent.stageCoLines });
                focusCoBubble(null);
                closeContextInspector();
                renderPreviewSnapshot(state.previewList, state.previewIdx);
              }
            } else if (api() && typeof api().deleteMessageById === 'function') {
              api().deleteMessageById(m.id, '🗑️ Bubble deleted');
            }
          } else if (act === 'reset') {
            persistCoPatch({ stagePos: undefined, stageWidthPx: undefined }, true);
          } else if (act === 'style') {
            const nextSty = STAGE_BUBBLE_STYLES[(STAGE_BUBBLE_STYLES.indexOf(pres.chosenStyle) + 1) % STAGE_BUBBLE_STYLES.length];
            persistCoPatch({ stageBubbleStyle: nextSty, stageBubbleType: nextSty === 'think_cloud' ? 'thought' : 'speech' }, true);
          } else if (act === 'edit') {
            const nextTxt = typeof window !== 'undefined' && typeof window.prompt === 'function'
              ? window.prompt('Edit 2nd bubble text:', m.text || '')
              : null;
            if (nextTxt !== null && nextTxt.trim()) {
              persistCoPatch({ text: nextTxt.trim() }, true);
            }
          }
        });
      }

      if (boxEl && rootEl) {
        let dragging = false, moved = false, sx = 0, sy = 0, scx = 50, scy = 25, pid = null;
        const onMove = (e) => {
          if (!dragging) return;
          if (pid !== null && e.pointerId !== undefined && e.pointerId !== pid) return;
          const dx = e.clientX - sx;
          const dy = e.clientY - sy;
          if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
          if (!moved) return;
          if (e.cancelable) e.preventDefault();
          const rr = rootEl.getBoundingClientRect();
          if (!rr.width || !rr.height) return;
          const xPct = Math.max(10, Math.min(90, scx + (dx / rr.width) * 100));
          const yPct = Math.max(10, Math.min(90, scy + (dy / rr.height) * 100));
          w.classList.remove('pos-left', 'pos-right', 'pos-top-left', 'pos-top-right', 'pos-mid-left', 'pos-mid-right', 'pos-mid-center', 'pos-bottom', 'pos-center', 'pos-overhead', 'is-near-top');
          w.classList.add('pos-custom', 'is-dragging');
          w.style.left = `${xPct.toFixed(1)}%`;
          w.style.top = `${yPct.toFixed(1)}%`;
          w.style.right = 'auto';
          w.style.bottom = 'auto';
          w.dataset.dragX = xPct.toFixed(1);
          w.dataset.dragY = yPct.toFixed(1);
        };
        const onEnd = (e) => {
          if (!dragging) return;
          if (pid !== null && e && e.pointerId !== undefined && e.pointerId !== pid) return;
          dragging = false;
          pid = null;
          w.classList.remove('is-dragging');
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onEnd);
          window.removeEventListener('pointercancel', onEnd);
          if (moved) {
            if (typeof window !== 'undefined') window.__chStageLastDragAt = Date.now();
            const xPct = parseFloat(w.dataset.dragX);
            const yPct = parseFloat(w.dataset.dragY);
            if (!isNaN(xPct) && !isNaN(yPct)) persistCoPatch({ stagePos: { xPct, yPct } }, false);
          } else if (e && e.type !== 'pointercancel') {
            focusCoBubble(m.id);
            openContextInspector('co_bubble', { parentMsgId: m.parentMsgId || m.id, coId: m.id, coIdx: m.coIdx });
          }
        };
        boxEl.addEventListener('pointerdown', (e) => {
          if (rootEl.classList.contains('is-cinema-playing')) return;
          if (e.button === 2 || e.target === resizeEl) return;
          e.stopPropagation();
          if (e.cancelable) e.preventDefault();
          focusCoBubble(m.id);
          const rr = rootEl.getBoundingClientRect();
          const wr = w.getBoundingClientRect();
          if (!rr.width || !rr.height) return;
          dragging = true;
          moved = false;
          pid = e.pointerId;
          sx = e.clientX;
          sy = e.clientY;
          scx = ((wr.left + wr.width / 2 - rr.left) / rr.width) * 100;
          scy = ((wr.top + wr.height / 2 - rr.top) / rr.height) * 100;
          try { boxEl.setPointerCapture(e.pointerId); } catch (_) {}
          window.addEventListener('pointermove', onMove, { passive: false });
          window.addEventListener('pointerup', onEnd);
          window.addEventListener('pointercancel', onEnd);
        });
      }

      if (resizeEl && boxEl) {
        let rResizing = false, rX = 0, rW = 180, rPid = null;
        const onRMove = (e) => {
          if (!rResizing) return;
          if (rPid !== null && e.pointerId !== undefined && e.pointerId !== rPid) return;
          if (e.cancelable) e.preventDefault();
          const nw = Math.max(110, Math.min(340, Math.round(rW + (e.clientX - rX))));
          boxEl.style.width = `${nw}px`;
          boxEl.dataset.resizeW = String(nw);
        };
        const onREnd = (e) => {
          if (!rResizing) return;
          if (rPid !== null && e && e.pointerId !== undefined && e.pointerId !== rPid) return;
          rResizing = false;
          rPid = null;
          window.removeEventListener('pointermove', onRMove);
          window.removeEventListener('pointerup', onREnd);
          window.removeEventListener('pointercancel', onREnd);
          if (typeof window !== 'undefined') window.__chStageLastDragAt = Date.now();
          const nw = parseInt(boxEl.dataset.resizeW, 10);
          if (nw > 90) persistCoPatch({ stageWidthPx: nw }, false);
        };
        resizeEl.addEventListener('pointerdown', (e) => {
          if (rootEl && rootEl.classList.contains('is-cinema-playing')) return;
          e.stopPropagation();
          if (e.cancelable) e.preventDefault();
          rResizing = true;
          rPid = e.pointerId;
          rX = e.clientX;
          rW = boxEl.getBoundingClientRect().width || 180;
          try { resizeEl.setPointerCapture(e.pointerId); } catch (_) {}
          window.addEventListener('pointermove', onRMove, { passive: false });
          window.addEventListener('pointerup', onREnd);
          window.addEventListener('pointercancel', onREnd);
        });
      }
      host.appendChild(w);
    });
  }

  function showDialogue(msg, opts = {}) {
    if (!msg) return;
    hideSpotlight();
    if (!msg.attachedImageUrl) hideEvidence();
    const ch = resolveCharacter(msg.charId) || resolveCharacter(null);
    if (!ch) return;
    const expr = (msg.expr || 'normal').toLowerCase();
    state.activePreviewMsgId = msg.id || null;

    let slotSide = ['left', 'right', 'center'].find(s => state.slots[s] && state.slots[s].charId === ch.id);
    if (!slotSide && msg.type !== 'sfx') {
      const povChar = getPovCharacter();
      if (state.povMode && povChar && ch.id === povChar.id) {
        slotSide = null;
      } else {
        slotSide = ch.side === 'right' ? 'right' : 'left';
        enterCharacter(ch.id, slotSide, 'auto', expr);
      }
    } else if (slotSide && msg.type !== 'sfx') {
      state.slots[slotSide].expr = expr;
    }

    if (msg.type !== 'sfx') {
      state.activeSpeakerSide = slotSide || null;
      ['left', 'right', 'center'].forEach(renderSlot);
    }

    if (slotSide && ['shock', 'angry', 'rage', 'panic'].includes(expr)) {
      const slotId = slotSide === 'left' ? 'stageSlotLeft' : (slotSide === 'right' ? 'stageSlotRight' : 'stageSlotCenter');
      const slotEl = getEl(slotId);
      if (slotEl) {
        const cls = (expr === 'shock' || expr === 'panic') ? 'stage-react-shock' : 'stage-react-angry';
        slotEl.classList.remove('stage-react-shock', 'stage-react-angry');
        void slotEl.offsetWidth;
        slotEl.classList.add(cls);
      }
    }

    const slotKey = msg.type === 'sfx' ? 'center' : (slotSide || 'center');
    if (state.multiBubbleMode) {
      const kept = state.frameBubbles.filter(b => b.id !== msg.id && (b.pin || b.slotKey !== slotKey));
      kept.push({ id: msg.id, msg, slotSide, slotKey, pin: Boolean(msg.stageFramePin) });
      state.frameBubbles = kept.slice(-3);
    } else {
      const keptPins = state.frameBubbles.filter(b => b.pin && b.id !== msg.id && !String(b.id || '').includes('_co_'));
      keptPins.push({ id: msg.id, msg, slotSide, slotKey, pin: Boolean(msg.stageFramePin) });
      state.frameBubbles = keptPins.slice(-3);
    }

    if (Array.isArray(msg.stageCoLines) && msg.stageCoLines.length > 0) {
      msg.stageCoLines.slice(-2).forEach((co, cIdx) => {
        if (!co || !co.text) return;
        const coCh = resolveCharacter(co.charId);
        if (!coCh) return;
        let coSide = ['left', 'right', 'center'].find(s => state.slots[s] && state.slots[s].charId === coCh.id);
        if (!coSide) {
          coSide = coCh.side === 'right' ? 'right' : (slotSide === 'left' ? 'right' : 'left');
          enterCharacter(coCh.id, coSide, 'fade', co.expr || 'normal');
        } else if (coCh.id !== ch.id || (co.expr && co.expr !== 'normal')) {
          state.slots[coSide].expr = co.expr || state.slots[coSide].expr || 'normal';
          renderSlot(coSide);
        }
        const coId = co.id || `${msg.id}_co_${cIdx}`;
        const coMsg = {
          id: coId,
          parentMsgId: msg.id,
          coIdx: cIdx,
          type: 'text',
          charId: coCh.id,
          text: co.text,
          expr: co.expr || 'normal',
          stageBubbleType: co.stageBubbleType || 'speech',
          stageBubbleStyle: co.stageBubbleStyle || '',
          stageAnchor: co.stageAnchor || undefined,
          stagePos: co.stagePos || undefined,
          stageBubbleColors: co.stageBubbleColors || undefined,
          stageWidthPx: co.stageWidthPx || undefined,
          stageFontPx: co.stageFontPx || undefined,
          showSpeakerTag: msg.showSpeakerTag
        };
        state.frameBubbles = state.frameBubbles.filter(b => b.id !== coId);
        state.frameBubbles.push({ id: coId, msg: coMsg, slotSide: coSide, slotKey: coSide || 'center', pin: true });
      });
    }

    const wrap = getEl('stageBubbleWrap');
    const box = getEl('stageBubbleBox');
    const svgBg = getEl('stageBubbleSvgBg');
    const pill = getEl('stageSpeakerPill');
    const exprChip = getEl('stageExprChip');
    const partChip = getEl('stagePartChip');
    const textEl = getEl('stageBubbleText');
    if (!wrap || !box || !textEl) return;

    const pres = resolveBubblePresentation(msg, slotSide);
    let posCls = pres.posCls;
    renderMultiBubbleSnapshots(msg.id, msg.stagePos ? '' : posCls, slotSide);

    wrap.style.setProperty('--speaker-color', ch.color || '#38bdf8');
    wrap.style.setProperty('--bubble-fill', pres.fill);
    wrap.style.setProperty('--bubble-text', pres.textColor);
    wrap.style.setProperty('--bubble-border', pres.borderColor);

    if (msg.stagePos && typeof msg.stagePos.xPct === 'number' && typeof msg.stagePos.yPct === 'number') {
      posCls = 'pos-custom';
      wrap.style.left = `${msg.stagePos.xPct}%`;
      wrap.style.top = `${msg.stagePos.yPct}%`;
      wrap.style.right = 'auto';
      wrap.style.bottom = 'auto';
    } else {
      wrap.style.left = '';
      wrap.style.top = '';
      wrap.style.right = '';
      wrap.style.bottom = '';
    }

    box.style.width = pres.widthPx > 90 ? `${pres.widthPx}px` : '';

    const speakerCls = pres.showSpeakerTag ? ' show-speaker-tag' : '';
    const lockCls = pres.locked ? ' is-locked-canva' : ' is-selected-canva';
    const tailSide = (slotSide && !state.povMode) ? slotSide : 'none';
    const svgMarkup = buildBubbleSvgMarkup(pres.chosenStyle, tailSide);
    const isCanvaBub = Boolean(pres.canvaInfo || (window.ChatHubCanva && window.ChatHubCanva.isCustomOrBonusBubble(pres.chosenStyle)));
    const hasSvgTailCls = (svgMarkup && (isCanvaBub || ['manga_round', 'comic_oval', 'soft_halo'].includes(pres.chosenStyle))) ? ' has-svg-tail' : '';
    const canvaBubCls = isCanvaBub ? ' is-custom-canva-bubble' : '';
    const coAboveCls = (Array.isArray(msg.stageCoLines) && msg.stageCoLines.length > 0) ? ' has-co-bubbles-above' : '';
    wrap.className = `stage-bubble-wrap ${posCls} is-visible has-selection${coAboveCls}`;
    box.className = `stage-bubble-box bstyle-${pres.chosenStyle} style-${expr}${pres.isThought ? ' is-thought' : ''}${speakerCls}${lockCls}${hasSvgTailCls}${canvaBubCls}`;
    box.dataset.stageMsgId = msg.id || '';
    if (svgBg) svgBg.innerHTML = svgMarkup;

    if (pill) {
      pill.textContent = (pres.isThought ? '💭 ' : '') + (ch.name || 'Speaker');
      pill.style.background = ch.color || '#0284c7';
    }
    if (exprChip) exprChip.textContent = pres.isThought ? 'THOUGHT' : (expr !== 'normal' ? `[${expr}]` : '');
    if (partChip) {
      if (opts.partLabel) {
        partChip.textContent = opts.partLabel;
        partChip.style.display = 'inline-block';
      } else {
        partChip.style.display = 'none';
      }
    }

    const displayTxt = opts.overrideText !== undefined ? opts.overrideText : (msg.text || '');
    textEl.textContent = displayTxt;
    applyOvalAutoFit(box, textEl, displayTxt.length, pres.fontPx);

    if (posCls === 'pos-overhead' && slotSide) {
      const rootEl = getEl('stageSceneRoot');
      const rootH = (rootEl && rootEl.clientHeight) || 620;
      const bubH = wrap.offsetHeight || box.offsetHeight || 68;
      const anch = computeOverheadAnchor(slotSide);
      let headTopPx = Math.round(rootH * (anch.headTopPct / 100));
      const slotEl = getEl(slotSide === 'left' ? 'stageSlotLeft' : (slotSide === 'right' ? 'stageSlotRight' : 'stageSlotCenter'));
      if (rootEl && slotEl && slotEl.getBoundingClientRect && rootEl.getBoundingClientRect) {
        const rr = rootEl.getBoundingClientRect();
        const imgEl = slotEl.querySelector('.stage-char-img');
        const ir = (imgEl && imgEl.getAttribute('src') ? imgEl : slotEl).getBoundingClientRect();
        if (ir && ir.height > 20 && rr.height > 20) {
          headTopPx = Math.min(headTopPx, Math.round(ir.top - rr.top));
        }
      }
      const clearance = (rootEl && rootEl.classList.contains('is-cinema-playing')) ? 14 : 28;
      const topPx = Math.max(46, Math.min(rootH - 96, headTopPx - bubH - clearance));
      wrap.style.left = `${anch.leftPct.toFixed(1)}%`;
      wrap.style.top = `${topPx}px`;
      wrap.style.right = 'auto';
      wrap.style.bottom = 'auto';
      wrap.classList.toggle('is-near-top', topPx < 88);
    }

    syncActiveBubbleInspectorUI(msg);
    renderAttachedOverlays(msg, Boolean(opts.isPreview), opts.fxHoldMs, Boolean(opts.keepFx));

    if (window.ChatHubCanva) {
      if (typeof window.ChatHubCanva.renderStageElements === 'function') window.ChatHubCanva.renderStageElements(msg);
      if (typeof window.ChatHubCanva.renderCustomDockPanels === 'function') window.ChatHubCanva.renderCustomDockPanels();
    }

    if (window.ChatHubVfx && typeof window.ChatHubVfx.playBubbleVfx === 'function') {
      requestAnimationFrame(() => window.ChatHubVfx.playBubbleVfx(msg.type === 'sfx' ? 'sfx' : 'text', expr, box));
    }
  }

  // Smooth Grab-Delta Drag + Resize + Character Drag
  function initCanvasInteractions() {
    const box = getEl('stageBubbleBox');
    const wrap = getEl('stageBubbleWrap');
    const resizeHandle = getEl('stageBubbleResizeHandle');
    const root = getEl('stageSceneRoot');
    if (box && wrap && root) {
      let dragging = false;
      let resizing = false;
      let moved = false;
      let startClientX = 0;
      let startClientY = 0;
      let startCenterXPct = 50;
      let startCenterYPct = 25;
      let startWidth = 180;

      let activeDragPid = null;
      const onBoxStart = (e) => {
        if (root.classList.contains('is-cinema-playing')) return;
        if (e.button === 2) return;
        if (e.target === resizeHandle) return;
        const msg = findActivePreviewMsg();
        if (msg && msg.stageLocked) {
          if (api() && typeof api().showToast === 'function') api().showToast('🔒 Bubble is locked! Unlock to move.');
          return;
        }
        const rootRect = root.getBoundingClientRect();
        const wrapRect = wrap.getBoundingClientRect();
        if (!rootRect.width || !rootRect.height) return;

        dragging = true;
        moved = false;
        activeDragPid = e.pointerId;
        startClientX = e.clientX;
        startClientY = e.clientY;
        startCenterXPct = ((wrapRect.left + wrapRect.width / 2 - rootRect.left) / rootRect.width) * 100;
        startCenterYPct = ((wrapRect.top + wrapRect.height / 2 - rootRect.top) / rootRect.height) * 100;
        if (e.cancelable) e.preventDefault();
        try { box.setPointerCapture(e.pointerId); } catch (_) {}
      };
      const onBoxMove = (e) => {
        if (!dragging) return;
        if (activeDragPid !== null && e.pointerId !== undefined && e.pointerId !== activeDragPid) return;
        const dx = e.clientX - startClientX;
        const dy = e.clientY - startClientY;
        if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
        moved = true;
        if (e.cancelable) e.preventDefault();
        const rect = root.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const xPct = Math.max(10, Math.min(90, startCenterXPct + (dx / rect.width) * 100));
        const yPct = Math.max(10, Math.min(90, startCenterYPct + (dy / rect.height) * 100));
        wrap.classList.remove('pos-left', 'pos-right', 'pos-top-left', 'pos-top-right', 'pos-mid-left', 'pos-mid-right', 'pos-mid-center', 'pos-bottom', 'pos-center', 'pos-overhead', 'is-near-top');
        wrap.classList.add('pos-custom', 'is-dragging');
        wrap.style.left = `${xPct.toFixed(1)}%`;
        wrap.style.top = `${yPct.toFixed(1)}%`;
        wrap.style.right = 'auto';
        wrap.style.bottom = 'auto';
        wrap.dataset.dragX = xPct.toFixed(1);
        wrap.dataset.dragY = yPct.toFixed(1);
      };
      const onBoxEnd = (e) => {
        if (!dragging) return;
        if (activeDragPid !== null && e && e.pointerId !== undefined && e.pointerId !== activeDragPid) return;
        dragging = false;
        activeDragPid = null;
        wrap.classList.remove('is-dragging');
        if (moved && state.activePreviewMsgId && api() && typeof api().updateMessageStageProps === 'function') {
          if (typeof window !== 'undefined') window.__chStageLastDragAt = Date.now();
          const xPct = parseFloat(wrap.dataset.dragX);
          const yPct = parseFloat(wrap.dataset.dragY);
          if (!isNaN(xPct) && !isNaN(yPct)) {
            const msg = findActivePreviewMsg();
            if (msg) msg.stagePos = { xPct, yPct };
            api().updateMessageStageProps(state.activePreviewMsgId, { stagePos: { xPct, yPct } });
          }
        } else if (!moved && e && e.type !== 'pointercancel') {
          focusCoBubble(null);
          wrap.classList.add('has-selection');
          openContextInspector('bubble', { msgId: state.activePreviewMsgId });
        }
      };
      box.addEventListener('pointerdown', onBoxStart);
      window.addEventListener('pointermove', onBoxMove, { passive: false });
      window.addEventListener('pointerup', onBoxEnd);
      window.addEventListener('pointercancel', onBoxEnd);

      if (resizeHandle) {
        let resizePid = null;
        const onResizeStart = (e) => {
          if (root.classList.contains('is-cinema-playing')) return;
          const msg = findActivePreviewMsg();
          if (msg && msg.stageLocked) return;
          e.stopPropagation();
          if (e.cancelable) e.preventDefault();
          resizing = true;
          resizePid = e.pointerId;
          startClientX = e.clientX;
          startWidth = box.getBoundingClientRect().width || 180;
          try { resizeHandle.setPointerCapture(e.pointerId); } catch (_) {}
        };
        const onResizeMove = (e) => {
          if (!resizing) return;
          if (resizePid !== null && e.pointerId !== undefined && e.pointerId !== resizePid) return;
          if (e.cancelable) e.preventDefault();
          const nextW = Math.max(110, Math.min(340, Math.round(startWidth + (e.clientX - startClientX))));
          box.style.width = `${nextW}px`;
          box.dataset.resizeW = String(nextW);
          const wInp = getEl('stageDockBubbleWidthSlider');
          const wVal = getEl('stageDockBubbleWidthVal');
          if (wInp) wInp.value = String(nextW);
          if (wVal) wVal.textContent = `${nextW}px`;
        };
        const onResizeEnd = () => {
          if (!resizing) return;
          resizing = false;
          resizePid = null;
          const nextW = parseInt(box.dataset.resizeW, 10);
          const msg = findActivePreviewMsg();
          if (nextW > 90 && msg && api() && typeof api().updateMessageStageProps === 'function') {
            msg.stageWidthPx = nextW;
            api().updateMessageStageProps(msg.id, { stageWidthPx: nextW });
          }
        };
        resizeHandle.addEventListener('pointerdown', onResizeStart);
        window.addEventListener('pointermove', onResizeMove, { passive: false });
        window.addEventListener('pointerup', onResizeEnd);
        window.addEventListener('pointercancel', onResizeEnd);
      }
    }

    ['left', 'right', 'center'].forEach(side => {
      const slotEl = getEl(side === 'left' ? 'stageSlotLeft' : (side === 'right' ? 'stageSlotRight' : 'stageSlotCenter'));
      if (!slotEl || !root) return;
      let draggingSlot = false;
      let resizingSlot = false;
      let movedSlot = false;
      let sx = 0, sy = 0, origXPct = 0, origYPct = 0, origScale = 1.0;

      const resizeBtn = slotEl.querySelector(`[data-resize-slot="${side}"]`);
      if (resizeBtn) {
        resizeBtn.addEventListener('pointerdown', (e) => {
          if (root.classList.contains('is-cinema-playing')) return;
          e.stopPropagation();
          selectSlotForEdit(side);
          resizingSlot = true;
          sx = e.clientX;
          sy = e.clientY;
          const tf = state.slotTransforms[side] || defaultTransform();
          origScale = tf.scale || 1.0;
          resizeBtn.setPointerCapture(e.pointerId);
        });
        resizeBtn.addEventListener('pointermove', (e) => {
          if (!resizingSlot) return;
          const dy = e.clientY - sy;
          const dx = e.clientX - sx;
          const delta = (dx - dy * 0.5) / 180;
          const tf = state.slotTransforms[side] || defaultTransform();
          tf.scale = Math.max(0.45, Math.min(1.75, Math.round((origScale + delta) * 100) / 100));
          state.slotTransforms[side] = tf;
          applySlotTransformStyles(slotEl, side);
          syncSlotControlsUI();
        });
        resizeBtn.addEventListener('pointerup', () => {
          if (!resizingSlot) return;
          resizingSlot = false;
          saveStagePrefs();
        });
      }

      let slotDragPid = null;
      slotEl.addEventListener('pointerdown', (e) => {
        if (root.classList.contains('is-cinema-playing')) return;
        if (e.button === 2) return;
        if (e.target.closest('button')) return;
        selectSlotForEdit(side);
        if (slotEl.classList.contains('slot-missing-cutout')) {
          openContextInspector('char', { side });
          return;
        }
        draggingSlot = true;
        movedSlot = false;
        slotDragPid = e.pointerId;
        sx = e.clientX;
        sy = e.clientY;
        const tf = state.slotTransforms[side] || defaultTransform();
        origXPct = tf.xPct || 0;
        origYPct = tf.yPct || 0;
        if (e.cancelable) e.preventDefault();
        try { slotEl.setPointerCapture(e.pointerId); } catch (_) {}
      });

      const onSlotMove = (e) => {
        if (!draggingSlot) return;
        if (slotDragPid !== null && e.pointerId !== undefined && e.pointerId !== slotDragPid) return;
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) movedSlot = true;
        if (e.cancelable) e.preventDefault();
        const tf = state.slotTransforms[side] || defaultTransform();
        const rootRect = root.getBoundingClientRect();
        const slotW = Math.max(120, (rootRect.width || 380) * 0.44);
        const slotH = Math.max(160, (rootRect.height || 620) * 0.53);
        tf.xPct = Math.max(-75, Math.min(75, Math.round(origXPct + (dx / slotW) * 100)));
        tf.yPct = Math.max(-40, Math.min(40, Math.round(origYPct + (dy / slotH) * 100)));
        state.slotTransforms[side] = tf;
        applySlotTransformStyles(slotEl, side);
        const curMsg = findActivePreviewMsg();
        const wrapEl = getEl('stageBubbleWrap');
        if (curMsg && !curMsg.stagePos && wrapEl && wrapEl.classList.contains('pos-overhead') && state.activeSpeakerSide === side) {
          const rootH = root.clientHeight || 620;
          const bubH = wrapEl.offsetHeight || 68;
          const anch = computeOverheadAnchor(side);
          const topPx = Math.max(54, Math.min(rootH - 135, Math.round(rootH * (anch.headTopPct / 100)) - bubH - 18));
          wrapEl.style.left = `${anch.leftPct.toFixed(1)}%`;
          wrapEl.style.top = `${topPx}px`;
          wrapEl.classList.toggle('is-near-top', topPx < 88);
        }
      };

      const onSlotEnd = (e) => {
        if (!draggingSlot) return;
        if (slotDragPid !== null && e && e.pointerId !== undefined && e.pointerId !== slotDragPid) return;
        draggingSlot = false;
        slotDragPid = null;
        if (movedSlot) {
          if (typeof window !== 'undefined') window.__chStageLastDragAt = Date.now();
          saveStagePrefs();
        }
        else if (e && e.type !== 'pointercancel') openContextInspector('char', { side });
      };
      window.addEventListener('pointermove', onSlotMove, { passive: false });
      window.addEventListener('pointerup', onSlotEnd);
      window.addEventListener('pointercancel', onSlotEnd);
    });

    initFxBoxInteractions(root);

    if (!root.dataset.ctxBgBound) {
      root.dataset.ctxBgBound = '1';
      let tapDownX = 0, tapDownY = 0;
      document.addEventListener('pointerdown', (e) => {
        tapDownX = e.clientX || 0;
        tapDownY = e.clientY || 0;
      }, true);
      document.addEventListener('pointerup', (e) => {
        if (e.button === 2) return;
        const dist = Math.hypot((e.clientX || 0) - tapDownX, (e.clientY || 0) - tapDownY);
        if (dist > 6) return;
        if (typeof window !== 'undefined' && window.__chStageLastDragAt && Date.now() - window.__chStageLastDragAt < 160) return;

        const tgt = e.target;
        if (!tgt) return;

        // 1. Dismiss composer style popover if tapped outside it
        const stylePop = getEl('stageComposerStylePop');
        if (stylePop && stylePop.style.display === 'flex' && !tgt.closest('#stageComposerStylePop, #stageComposerStyleBtn')) {
          if (typeof window.toggleMainComposerStylePop === 'function') window.toggleMainComposerStylePop(false);
        }

        // 2. Dismiss Stage page jump popover if tapped outside it
        const jumpPop = getEl('stagePageJumpPopover');
        if (jumpPop && jumpPop.classList.contains('is-open') && !tgt.closest('#stagePageJumpPopover, #stageStepperJumpBtn')) {
          togglePageJumpPopover(false);
        }

        // 3. Dismiss sticker drawer even if tap stopped propagation inside Stage!
        const drawer = getEl('stickerDrawer');
        if (drawer && drawer.classList.contains('open') && !tgt.closest('#stickerDrawer, #stickerToggleBtn, #attachToggleBtn, #directorDeck')) {
          drawer.classList.remove('open');
          const sBtn = getEl('stickerToggleBtn');
          if (sBtn) sBtn.classList.remove('active');
          const aBtn = getEl('attachToggleBtn');
          if (aBtn) aBtn.classList.remove('active');
        }

        // 4. Dismiss cast picker popover & studio dropdown if tapped inside Stage interactive elements
        const castPop = getEl('castPickerPopover');
        if (castPop && castPop.classList.contains('open') && !tgt.closest('#directorDeck')) {
          if (typeof window.closeCastPickerPopover === 'function') window.closeCastPickerPopover();
          else castPop.classList.remove('open');
        }
        const dropMenu = getEl('studioDropdown');
        if (dropMenu && dropMenu.classList.contains('open') && !tgt.closest('#studioDropdown, .header-icon-btn, [onclick*="toggleDropdownMenu"]')) {
          dropMenu.classList.remove('open');
        }

        // 5. Smart empty-canvas tap inside Stage: close Context Bar, focus layer & mobile dock sheet (NOT during item taps or desktop dock!)
        const isStageInteractive = Boolean(tgt.closest('.stage-char-slot, .stage-bubble-wrap, .stage-fx-box-wrap, .stage-canva-element, .stage-spotlight-slot, #stageContextBar, #stageQuickToolbar, .stage-preview-stepper, .stage-studio-dock, .director-deck, .wa-input-bar, .stage-composer-strip, .modal-backdrop'));
        if (!isStageInteractive && tgt.closest('#stageSceneRoot')) {
          focusCoBubble(null);
          closeContextInspector();
          if (window.ChatHubCanva && typeof window.ChatHubCanva.selectStageElement === 'function') {
            window.ChatHubCanva.selectStageElement(null);
          }
          const isMobileLayout = (typeof window !== 'undefined' && window.innerWidth <= 919) || (document.body && document.body.classList.contains('mobile-preview-390'));
          if (isMobileLayout && state.dockOpen) {
            toggleBgStudio(false);
          }
        }
      });
    }

    const sysSlot = getEl('stageSpotlightSlot');
    if (sysSlot && root) {
      let draggingSys = false, movedSys = false, sysStartX = 0, sysStartY = 0, origSysX = 0, origSysY = 0;
      sysSlot.addEventListener('pointerdown', (e) => {
        if (root.classList.contains('is-cinema-playing')) return;
        if (e.target.closest('button, input, select, .msw-action-btn, .msw-shop-buy-btn, .msw-inv-slot, .choice-option-btn, [data-shop-inspect-idx]')) return;
        draggingSys = true;
        movedSys = false;
        sysStartX = e.clientX;
        sysStartY = e.clientY;
        origSysX = Number(state.sysX) || 0;
        origSysY = Number(state.sysY) || 0;
        sysSlot.classList.add('is-dragging-sys');
        try { sysSlot.setPointerCapture(e.pointerId); } catch (_) {}
      });
      sysSlot.addEventListener('pointermove', (e) => {
        if (!draggingSys) return;
        const dx = e.clientX - sysStartX;
        const dy = e.clientY - sysStartY;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) movedSys = true;
        state.sysX = Math.max(-130, Math.min(130, Math.round(origSysX + dx)));
        state.sysY = Math.max(-180, Math.min(180, Math.round(origSysY + dy)));
        applyBackgroundVisuals();
      });
      const endSysDrag = (e) => {
        if (!draggingSys) return;
        draggingSys = false;
        sysSlot.classList.remove('is-dragging-sys');
        if (movedSys) saveStagePrefs();
        else if (e && e.type !== 'pointercancel') openContextInspector('sys');
      };
      sysSlot.addEventListener('pointerup', endSysDrag);
      sysSlot.addEventListener('pointercancel', endSysDrag);
    }
  }

  function showMangaBanner(text, variant = 'blue', durationMs = 2600) {
    const el = getEl('stageMangaBanner');
    const txtEl = getEl('stageMangaBannerText');
    const kickEl = getEl('stageMangaBannerKicker');
    const root = getEl('stageSceneRoot');
    if (!el || !txtEl) return;
    if (state.bannerTimer) clearTimeout(state.bannerTimer);
    el.classList.toggle('is-crimson', variant === 'crimson' || /penalty|danger|warning|099|terminated/i.test(text));
    if (kickEl) kickEl.textContent = variant === 'quest' ? '⚡ SYSTEM QUEST' : '◈ SYSTEM ACTIVATED';
    txtEl.textContent = String(text || '');
    if (root) root.classList.add('stage-banner-active');
    el.classList.remove('is-visible');
    void el.offsetWidth;
    el.classList.add('is-visible');
    if (durationMs > 0) {
      state.bannerTimer = setTimeout(() => {
        el.classList.remove('is-visible');
        if (root) root.classList.remove('stage-banner-active');
      }, durationMs);
    }
  }

  function hideBanner() {
    const el = getEl('stageMangaBanner');
    const root = getEl('stageSceneRoot');
    if (el) el.classList.remove('is-visible');
    if (root) root.classList.remove('stage-banner-active');
  }

  function buildStickerBubbleSvg(styleId, tailSide = 'right', fill = '#fffdf7', border = '#0f172a') {
    const f = fill || '#fffdf7';
    const b = border || '#0f172a';
    if (styleId === 'spark_burst') {
      return `<svg viewBox="0 0 120 112" preserveAspectRatio="none"><polygon points="60,4 72,22 94,10 90,32 114,34 98,54 116,74 92,78 98,100 74,88 60,108 46,88 22,100 28,78 4,74 22,54 6,34 30,32 26,10 48,22" fill="${f}" stroke="${b}" stroke-width="3.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
    }
    if (styleId === 'comic_round') {
      const tail = tailSide === 'left'
        ? 'L46,84 Q34,102 22,108 Q30,94 32,84'
        : (tailSide === 'center' ? 'L68,84 L60,108 L52,84' : 'L88,84 Q90,94 98,108 Q86,102 74,84');
      return `<svg viewBox="0 0 120 114" preserveAspectRatio="none"><path d="M26,10 H94 Q112,10 112,28 V66 Q112,84 94,84 ${tail} H26 Q8,84 8,66 V28 Q8,10 26,10 Z" fill="${f}" stroke="${b}" stroke-width="3.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
    }
    if (styleId === 'card_badge') return '';
    // Default: 'manga_oct' — Double-bordered authentic manga octagon bubble with curved pointer tail
    const outerD = tailSide === 'left'
      ? 'M28,8 L92,8 L112,26 L112,68 L92,86 L46,86 Q34,104 20,111 Q28,96 31,86 L28,86 L8,68 L8,26 Z'
      : (tailSide === 'center'
        ? 'M28,8 L92,8 L112,26 L112,68 L92,86 L68,86 L60,111 L52,86 L28,86 L8,68 L8,26 Z'
        : 'M28,8 L92,8 L112,26 L112,68 L92,86 L89,86 Q92,96 100,111 Q86,104 74,86 L28,86 L8,68 L8,26 Z');
    return `<svg viewBox="0 0 120 116" preserveAspectRatio="none"><path d="${outerD}" fill="${f}" stroke="${b}" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><polygon points="31,14 89,14 106,29 106,65 89,80 31,80 14,65 14,29" fill="none" stroke="${b}" stroke-width="1.35" stroke-opacity="0.62" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
  }

  function hasMessageFxSticker(msg) {
    return Boolean(msg && ((msg.type === 'sticker' && msg.stickerData) || (msg.attachedSticker && msg.attachedSticker.stickerData)));
  }

  function getMessageFxStickerObj(msg) {
    if (!msg) return null;
    if (msg.type === 'sticker' && msg.stickerData) return msg.stickerData;
    if (msg.attachedSticker && msg.attachedSticker.stickerData) return msg.attachedSticker.stickerData;
    return null;
  }

  function resolveStickerTargetSide(msg) {
    if (msg && msg.stageSlotOverride && ['left', 'right', 'center'].includes(msg.stageSlotOverride)) {
      return msg.stageSlotOverride;
    }
    const cid = (msg && msg.type !== 'sticker' && msg.attachedSticker && msg.attachedSticker.charId) ? msg.attachedSticker.charId : (msg && msg.charId);
    const ch = resolveCharacter(cid);
    const activeSide = ch && ['left', 'right', 'center'].find(s => state.slots[s] && state.slots[s].charId === ch.id);
    if (activeSide) return activeSide;
    if (ch && ch.side === 'right') return 'right';
    return 'left';
  }

  function renderAttachedOverlays(msg, isPreview = false, fxHoldMs = 0, keepFx = false) {
    if (!msg) return;
    if (hasMessageFxSticker(msg)) {
      showCharacterFx(msg, { durationMs: isPreview ? 0 : (fxHoldMs || msg.delayMs || 2200) });
    } else {
      if (!keepFx && state.autoClearFxOnNext) clearCharacterFx(null, { force: false });
      syncFxInspectorUI(msg);
    }
    if (msg.type !== 'image' && msg.attachedImageUrl) {
      showEvidenceImage(msg.attachedImageUrl, msg, { compact: true });
    }
  }

  function applyFxBoxTransforms(activeMsg = null) {
    const root = getEl('stageSceneRoot');
    if (root) root.classList.toggle('has-fx-guides', Boolean(state.showFxGuides));
    const activeFxSide = hasMessageFxSticker(activeMsg) ? resolveStickerTargetSide(activeMsg) : null;
    ['left', 'center', 'right'].forEach(side => {
      const el = getEl(side === 'left' ? 'stageFxBoxLeft' : (side === 'right' ? 'stageFxBoxRight' : 'stageFxBoxCenter'));
      if (!el) return;
      const box = (state.fxSlotBoxes && state.fxSlotBoxes[side]) || defaultFxBox(side);
      const pos = (activeFxSide === side && activeMsg && activeMsg.stageFxPos) ? activeMsg.stageFxPos : box;
      const sc = (activeFxSide === side && activeMsg && activeMsg.stageFxScale) ? activeMsg.stageFxScale : (box.scale || 1);
      el.style.left = `${Number(pos.xPct ?? box.xPct).toFixed(1)}%`;
      el.style.top = `${Number(pos.yPct ?? box.yPct).toFixed(1)}%`;
      el.style.setProperty('--fx-scale', String(Math.max(0.55, Math.min(1.65, Number(sc) || 1))));
      const isActiveBox = el.classList.contains('has-fx-active');
      el.classList.toggle('is-fx-selected', state.fxEditSide === side && (state.showFxGuides || activeFxSide === side || isActiveBox));
    });
  }

  function initFxBoxInteractions(root) {
    if (!root) return;
    ['left', 'center', 'right'].forEach(side => {
      const boxEl = getEl(side === 'left' ? 'stageFxBoxLeft' : (side === 'right' ? 'stageFxBoxRight' : 'stageFxBoxCenter'));
      if (!boxEl) return;
      const resizeBtn = boxEl.querySelector(`[data-resize-fx="${side}"]`);
      let dragging = false, resizing = false, moved = false;
      let sx = 0, sy = 0, startX = 31, startY = 31, startScale = 1.0;
      let activeDragPid = null, activeResizePid = null;

      if (resizeBtn) {
        resizeBtn.addEventListener('pointerdown', (e) => {
          if (root.classList.contains('is-cinema-playing')) return;
          if (e.button === 2) return;
          e.stopPropagation();
          if (e.cancelable) e.preventDefault();
          state.fxEditSide = side;
          resizing = true;
          activeResizePid = e.pointerId;
          sx = e.clientX;
          sy = e.clientY;
          const activeMsg = findActivePreviewMsg();
          const box = state.fxSlotBoxes[side] || defaultFxBox(side);
          startScale = (hasMessageFxSticker(activeMsg) && resolveStickerTargetSide(activeMsg) === side && activeMsg.stageFxScale)
            ? activeMsg.stageFxScale : (box.scale || 1.0);
          try { resizeBtn.setPointerCapture(e.pointerId); } catch (_) {}
          applyFxBoxTransforms(activeMsg);
        });
        const onFxResizeMove = (e) => {
          if (!resizing) return;
          if (activeResizePid !== null && e.pointerId !== undefined && e.pointerId !== activeResizePid) return;
          if (e.cancelable) e.preventDefault();
          const delta = ((e.clientX - sx) + (e.clientY - sy)) / 150;
          const nextSc = Math.max(0.55, Math.min(1.65, Math.round((startScale + delta) * 100) / 100));
          const activeMsg = findActivePreviewMsg();
          if (hasMessageFxSticker(activeMsg) && resolveStickerTargetSide(activeMsg) === side) {
            activeMsg.stageFxScale = nextSc;
          }
          state.fxSlotBoxes[side].scale = nextSc;
          applyFxBoxTransforms(activeMsg);
          syncFxInspectorUI(activeMsg);
        };
        const onFxResizeEnd = (e) => {
          if (!resizing) return;
          if (activeResizePid !== null && e && e.pointerId !== undefined && e.pointerId !== activeResizePid) return;
          resizing = false;
          activeResizePid = null;
          const activeMsg = findActivePreviewMsg();
          if (hasMessageFxSticker(activeMsg) && resolveStickerTargetSide(activeMsg) === side && api() && typeof api().updateMessageStageProps === 'function') {
            api().updateMessageStageProps(activeMsg.id, { stageFxScale: activeMsg.stageFxScale });
          }
          saveStagePrefs();
        };
        window.addEventListener('pointermove', onFxResizeMove, { passive: false });
        window.addEventListener('pointerup', onFxResizeEnd);
        window.addEventListener('pointercancel', onFxResizeEnd);
      }

      boxEl.addEventListener('pointerdown', (e) => {
        if (root.classList.contains('is-cinema-playing')) return;
        if (e.button === 2) return;
        if (e.target.closest('button')) return;
        e.stopPropagation();
        if (e.cancelable) e.preventDefault();
        state.fxEditSide = side;
        dragging = true;
        moved = false;
        activeDragPid = e.pointerId;
        sx = e.clientX;
        sy = e.clientY;
        const activeMsg = findActivePreviewMsg();
        const box = state.fxSlotBoxes[side] || defaultFxBox(side);
        const pos = (hasMessageFxSticker(activeMsg) && resolveStickerTargetSide(activeMsg) === side && activeMsg.stageFxPos) ? activeMsg.stageFxPos : box;
        startX = Number(pos.xPct ?? box.xPct);
        startY = Number(pos.yPct ?? box.yPct);
        boxEl.classList.add('is-dragging-fx');
        try { boxEl.setPointerCapture(e.pointerId); } catch (_) {}
        applyFxBoxTransforms(activeMsg);
        syncFxInspectorUI(activeMsg);
      });
      const onFxMove = (e) => {
        if (!dragging) return;
        if (activeDragPid !== null && e.pointerId !== undefined && e.pointerId !== activeDragPid) return;
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
        if (e.cancelable) e.preventDefault();
        const rr = root.getBoundingClientRect();
        if (!rr.width || !rr.height) return;
        const nx = Math.max(8, Math.min(92, Math.round((startX + (dx / rr.width) * 100) * 10) / 10));
        const ny = Math.max(8, Math.min(88, Math.round((startY + (dy / rr.height) * 100) * 10) / 10));
        const activeMsg = findActivePreviewMsg();
        if (hasMessageFxSticker(activeMsg) && resolveStickerTargetSide(activeMsg) === side) {
          activeMsg.stageFxPos = { xPct: nx, yPct: ny };
        }
        state.fxSlotBoxes[side].xPct = nx;
        state.fxSlotBoxes[side].yPct = ny;
        applyFxBoxTransforms(activeMsg);
      };
      const onFxEnd = (e) => {
        if (!dragging) return;
        if (activeDragPid !== null && e && e.pointerId !== undefined && e.pointerId !== activeDragPid) return;
        dragging = false;
        activeDragPid = null;
        boxEl.classList.remove('is-dragging-fx');
        if (moved) {
          if (typeof window !== 'undefined') window.__chStageLastDragAt = Date.now();
          const activeMsg = findActivePreviewMsg();
          if (hasMessageFxSticker(activeMsg) && resolveStickerTargetSide(activeMsg) === side && api() && typeof api().updateMessageStageProps === 'function') {
            api().updateMessageStageProps(activeMsg.id, { stageFxPos: activeMsg.stageFxPos });
          }
          saveStagePrefs();
        } else if (e && e.type !== 'pointercancel') {
          openContextInspector('fx', { side });
        }
      };
      window.addEventListener('pointermove', onFxMove, { passive: false });
      window.addEventListener('pointerup', onFxEnd);
      window.addEventListener('pointercancel', onFxEnd);
    });
  }

  function clearCharacterFx(targetSide = null, opts = {}) {
    const force = Boolean(opts && opts.force);
    if (state.fxTimer) { clearTimeout(state.fxTimer); state.fxTimer = null; }
    const sides = targetSide ? [targetSide] : ['left', 'center', 'right'];
    sides.forEach(s => {
      const boxCfg = (state.fxSlotBoxes && state.fxSlotBoxes[s]) || defaultFxBox(s);
      const isPinned = Boolean((state.fxPinnedSides && state.fxPinnedSides[s]) || boxCfg.persistMode === 'pin');
      if (!force && isPinned) return;
      if (state.fxTimers && state.fxTimers[s]) { clearTimeout(state.fxTimers[s]); state.fxTimers[s] = null; }
      if (state.fxPinnedSides) state.fxPinnedSides[s] = false;
      const contentEl = getEl(s === 'left' ? 'stageFxContentLeft' : (s === 'right' ? 'stageFxContentRight' : 'stageFxContentCenter'));
      const boxEl = getEl(s === 'left' ? 'stageFxBoxLeft' : (s === 'right' ? 'stageFxBoxRight' : 'stageFxBoxCenter'));
      if (contentEl) contentEl.innerHTML = '';
      if (boxEl) boxEl.classList.remove('has-fx-active');
    });
  }

  function clearFxBox(sideArg) {
    const s = ['left', 'center', 'right'].includes(sideArg) ? sideArg : (state.fxEditSide || 'left');
    clearCharacterFx(s, { force: true });
    const activeMsg = findActivePreviewMsg();
    if (activeMsg && activeMsg.type !== 'sticker' && activeMsg.attachedSticker && resolveStickerTargetSide(activeMsg) === s) {
      delete activeMsg.attachedSticker;
      if (api() && typeof api().updateMessageStageProps === 'function') {
        api().updateMessageStageProps(activeMsg.id, { attachedSticker: undefined });
      }
    }
    syncFxInspectorUI(activeMsg);
    if (api() && typeof api().showToast === 'function') api().showToast(`🧹 Cleared ${s.toUpperCase()} Box`);
  }

  function showCharacterFx(msg, opts = {}) {
    if (!msg) return;
    if (msg.type === 'sfx') {
      showDialogue(msg);
      return;
    }
    const stk = getMessageFxStickerObj(msg);
    const targetSide = resolveStickerTargetSide(msg);
    state.fxEditSide = targetSide;
    const boxEl = getEl(targetSide === 'left' ? 'stageFxBoxLeft' : (targetSide === 'right' ? 'stageFxBoxRight' : 'stageFxBoxCenter'));
    const contentEl = getEl(targetSide === 'left' ? 'stageFxContentLeft' : (targetSide === 'right' ? 'stageFxContentRight' : 'stageFxContentCenter'));
    const slotCfg = (state.fxSlotBoxes && state.fxSlotBoxes[targetSide]) || defaultFxBox(targetSide);
    const persistMode = msg.stageFxPersist || slotCfg.persistMode || 'pin';
    if (state.fxPinnedSides) state.fxPinnedSides[targetSide] = (persistMode === 'pin');

    if (boxEl && contentEl) {
      if (state.fxTimers && state.fxTimers[targetSide]) {
        clearTimeout(state.fxTimers[targetSide]);
        state.fxTimers[targetSide] = null;
      }
      if (stk) {
        const bStyle = msg.stageFxStyle || slotCfg.bubbleStyle || 'manga_oct';
        const showLbl = (msg.stageFxShowLabel !== undefined) ? Boolean(msg.stageFxShowLabel) : Boolean(slotCfg.showLabel);
        const colors = msg.stageFxColors || {};
        const fill = colors.fill || slotCfg.fill || '#fffdf7';
        const border = colors.border || slotCfg.border || '#0f172a';
        const txtColor = (fill === '#0f172a' || fill === '#090d16') ? '#f8fafc' : '#0f172a';
        const imgSrc = stk.imageUrl || stk.data || stk.url || '';

        if (bStyle === 'card_badge') {
          contentEl.innerHTML = imgSrc
            ? `<div class="stage-sticker-card" style="background:${esc(stk.bg || fill)}; border-color:${esc(border)};"><img src="${esc(imgSrc)}" style="width:58px;height:58px;object-fit:contain;border-radius:8px;">${showLbl && stk.label ? `<span class="lbl" style="color:${esc(txtColor)};">${esc(stk.label)}</span>` : ''}</div>`
            : `<div class="stage-sticker-card" style="background:${esc(stk.bg || '#fef08a')}; border-color:${esc(border)};"><span class="emoji">${esc(stk.emoji || '⚡')}</span>${showLbl && stk.label ? `<span class="lbl">${esc(stk.label)}</span>` : ''}</div>`;
        } else {
          const svgBg = buildStickerBubbleSvg(bStyle, targetSide, fill, border);
          const artHtml = imgSrc
            ? `<img src="${esc(imgSrc)}" alt="${esc(stk.label || 'Sticker')}">`
            : `<span class="emoji">${esc(stk.emoji || '⚡')}</span>`;
          const lblHtml = (showLbl && stk.label) ? `<span class="lbl" style="color:${esc(txtColor)};">${esc(stk.label)}</span>` : '';
          contentEl.innerHTML = `<div class="stage-fx-manga-bubble fx-bstyle-${esc(bStyle)}"><div class="stage-fx-svg-bg">${svgBg}</div><div class="stage-fx-inner">${artHtml}${lblHtml}</div></div>`;
        }
        boxEl.classList.add('has-fx-active');
      }

      const root = getEl('stageSceneRoot');
      const isPlayingNow = Boolean(root && root.classList.contains('is-cinema-playing'));
      const holdDuration = (isPlayingNow && persistMode === 'timer')
        ? (opts.durationMs !== undefined ? opts.durationMs : (Number(msg.delayMs) || Number(opts.holdMs) || 1800))
        : 0;
      if (holdDuration > 0 && state.fxTimers) {
        state.fxTimers[targetSide] = setTimeout(() => {
          clearCharacterFx(targetSide, { force: true });
        }, holdDuration);
      }
    }

    applyFxBoxTransforms(msg);
    syncFxInspectorUI(msg);
    if (window.ChatHubCanva && typeof window.ChatHubCanva.renderStageElements === 'function') {
      window.ChatHubCanva.renderStageElements(msg);
    }
  }

  function setFxEditSide(side) {
    if (!['left', 'center', 'right'].includes(side)) return;
    state.fxEditSide = side;
    const msg = findActivePreviewMsg();
    applyFxBoxTransforms(msg);
    syncFxInspectorUI(msg);
  }

  function editFxBox(side) {
    if (['left', 'center', 'right'].includes(side)) state.fxEditSide = side;
    toggleBgStudio(true, 'bubble');
    const msg = findActivePreviewMsg();
    applyFxBoxTransforms(msg);
    syncFxInspectorUI(msg);
    const card = getEl('stageFxInspectorCard');
    if (card && typeof card.scrollIntoView === 'function') {
      requestAnimationFrame(() => card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    }
  }

  function editSlotCharacter(side) {
    if (['left', 'center', 'right'].includes(side)) selectSlotForEdit(side);
    toggleBgStudio(true, 'cast');
  }

  function toggleFxGuides(val) {
    state.showFxGuides = val !== undefined ? Boolean(val) : !state.showFxGuides;
    const msg = findActivePreviewMsg();
    applyFxBoxTransforms(msg);
    syncFxInspectorUI(msg);
  }

  function setFxStyle(styleId) {
    const s = ['manga_oct', 'comic_round', 'spark_burst', 'card_badge'].includes(styleId) ? styleId : 'manga_oct';
    const msg = findActivePreviewMsg();
    if (hasMessageFxSticker(msg)) {
      msg.stageFxStyle = s;
      const tgt = resolveStickerTargetSide(msg);
      if (state.fxSlotBoxes[tgt]) state.fxSlotBoxes[tgt].bubbleStyle = s;
      if (api() && typeof api().updateMessageStageProps === 'function') api().updateMessageStageProps(msg.id, { stageFxStyle: s });
      showCharacterFx(msg, { durationMs: 0 });
    } else if (state.fxSlotBoxes[state.fxEditSide]) {
      state.fxSlotBoxes[state.fxEditSide].bubbleStyle = s;
    }
    saveStagePrefs();
    syncFxInspectorUI(msg);
  }

  function setFxScale(val) {
    const sc = Math.max(0.55, Math.min(1.65, Number(val) || 1.0));
    const msg = findActivePreviewMsg();
    if (hasMessageFxSticker(msg)) {
      msg.stageFxScale = sc;
      const tgt = resolveStickerTargetSide(msg);
      if (state.fxSlotBoxes[tgt]) state.fxSlotBoxes[tgt].scale = sc;
      if (api() && typeof api().updateMessageStageProps === 'function') api().updateMessageStageProps(msg.id, { stageFxScale: sc });
    } else if (state.fxSlotBoxes[state.fxEditSide]) {
      state.fxSlotBoxes[state.fxEditSide].scale = sc;
    }
    applyFxBoxTransforms(msg);
    syncFxInspectorUI(msg);
    saveStagePrefs();
  }

  function setFxColors(fill, border) {
    const msg = findActivePreviewMsg();
    if (hasMessageFxSticker(msg)) {
      msg.stageFxColors = { fill, border };
      const tgt = resolveStickerTargetSide(msg);
      if (state.fxSlotBoxes[tgt]) { state.fxSlotBoxes[tgt].fill = fill; state.fxSlotBoxes[tgt].border = border; }
      if (api() && typeof api().updateMessageStageProps === 'function') api().updateMessageStageProps(msg.id, { stageFxColors: msg.stageFxColors });
      showCharacterFx(msg, { durationMs: 0 });
    } else if (state.fxSlotBoxes[state.fxEditSide]) {
      state.fxSlotBoxes[state.fxEditSide].fill = fill;
      state.fxSlotBoxes[state.fxEditSide].border = border;
    }
    saveStagePrefs();
  }

  function toggleFxShowLabel(val) {
    const showLbl = Boolean(val);
    const msg = findActivePreviewMsg();
    if (hasMessageFxSticker(msg)) {
      msg.stageFxShowLabel = showLbl;
      const tgt = resolveStickerTargetSide(msg);
      if (state.fxSlotBoxes[tgt]) state.fxSlotBoxes[tgt].showLabel = showLbl;
      if (api() && typeof api().updateMessageStageProps === 'function') api().updateMessageStageProps(msg.id, { stageFxShowLabel: showLbl });
      showCharacterFx(msg, { durationMs: 0 });
    } else if (state.fxSlotBoxes[state.fxEditSide]) {
      state.fxSlotBoxes[state.fxEditSide].showLabel = showLbl;
    }
    saveStagePrefs();
  }

  function resetFxBox(sideArg) {
    const s = sideArg || state.fxEditSide || 'left';
    state.fxSlotBoxes[s] = defaultFxBox(s);
    const msg = findActivePreviewMsg();
    if (hasMessageFxSticker(msg) && resolveStickerTargetSide(msg) === s) {
      delete msg.stageFxPos;
      delete msg.stageFxScale;
      if (api() && typeof api().updateMessageStageProps === 'function') {
        api().updateMessageStageProps(msg.id, { stageFxPos: undefined, stageFxScale: undefined });
      }
    }
    applyFxBoxTransforms(msg);
    syncFxInspectorUI(msg);
    saveStagePrefs();
    if (api() && typeof api().showToast === 'function') api().showToast(`↺ Reset ${s.toUpperCase()} Sticker Box!`);
  }

  function setFxPersistMode(modeVal) {
    const mode = ['pin', 'until_next', 'timer'].includes(modeVal) ? modeVal : 'pin';
    const msg = findActivePreviewMsg();
    const tgt = hasMessageFxSticker(msg) ? resolveStickerTargetSide(msg) : (state.fxEditSide || 'left');
    if (state.fxSlotBoxes && state.fxSlotBoxes[tgt]) {
      state.fxSlotBoxes[tgt].persistMode = mode;
    }
    if (state.fxPinnedSides) state.fxPinnedSides[tgt] = (mode === 'pin');
    if (hasMessageFxSticker(msg)) {
      msg.stageFxPersist = mode;
      if (api() && typeof api().updateMessageStageProps === 'function') {
        api().updateMessageStageProps(msg.id, { stageFxPersist: mode });
      }
    }
    saveStagePrefs();
    syncFxInspectorUI(msg);
  }

  function updateActiveStickerProps(patch = {}) {
    const msg = findActivePreviewMsg();
    if (!hasMessageFxSticker(msg)) return;
    const isAttached = msg.type !== 'sticker' && Boolean(msg.attachedSticker);
    const stk = getMessageFxStickerObj(msg);
    const apiPatch = { stageSlotOverride: msg.stageSlotOverride };
    if (patch.stageSlotOverride !== undefined) {
      msg.stageSlotOverride = patch.stageSlotOverride === 'auto' ? undefined : patch.stageSlotOverride;
      apiPatch.stageSlotOverride = msg.stageSlotOverride;
    }
    if (patch.sfx !== undefined) {
      const nextSfx = patch.sfx === 'none' ? null : patch.sfx;
      if (isAttached) msg.attachedSticker.sfx = nextSfx;
      else msg.sfx = nextSfx;
      if (stk) stk.sfx = nextSfx;
    }
    if (patch.emoji !== undefined && stk) {
      stk.emoji = String(patch.emoji || '').trim() || stk.emoji || '⚡';
      if (patch.emoji.trim()) { delete stk.imageUrl; }
    }
    if (patch.label !== undefined && stk) {
      stk.label = String(patch.label || '').trim();
    }
    if (patch.preDelaySec !== undefined) {
      const preVal = parseFloat(patch.preDelaySec);
      if (!isNaN(preVal) && preVal > 0) {
        msg.preDelayMs = Math.max(0, Math.min(60000, Math.round(preVal * 1000)));
        apiPatch.preDelayMs = msg.preDelayMs;
      } else {
        delete msg.preDelayMs;
        apiPatch.preDelayMs = undefined;
      }
    }
    if (patch.holdSec !== undefined) {
      const holdVal = parseFloat(patch.holdSec);
      if (!isNaN(holdVal) && holdVal > 0) {
        msg.delayMs = Math.max(150, Math.min(60000, Math.round(holdVal * 1000)));
        msg.customHold = true;
        apiPatch.delayMs = msg.delayMs;
        apiPatch.customHold = true;
      } else {
        delete msg.delayMs;
        delete msg.customHold;
        apiPatch.delayMs = undefined;
        apiPatch.customHold = undefined;
      }
    }
    if (api() && typeof api().updateMessageStageProps === 'function') {
      if (isAttached) apiPatch.attachedSticker = msg.attachedSticker;
      else { apiPatch.sfx = msg.sfx; apiPatch.stickerData = msg.stickerData; }
      api().updateMessageStageProps(msg.id, apiPatch);
    }
    clearCharacterFx(null, { force: true });
    showCharacterFx(msg, { durationMs: 0 });
    syncActiveBubbleInspectorUI(msg);
  }

  function detachOrDeleteActiveSticker() {
    const msg = findActivePreviewMsg();
    if (!msg) return;
    if (msg.type !== 'sticker' && msg.attachedSticker) {
      delete msg.attachedSticker;
      clearCharacterFx(null, { force: true });
      if (api() && typeof api().updateMessageStageProps === 'function') {
        api().updateMessageStageProps(msg.id, { attachedSticker: undefined });
      }
      syncFxInspectorUI(msg);
      if (api() && typeof api().showToast === 'function') api().showToast('🗑️ Removed attached sticker from page');
      return;
    }
    deleteActiveBubble();
  }

  function syncFxInspectorUI(msg) {
    const activeMsg = msg || findActivePreviewMsg();
    const isSticker = hasMessageFxSticker(activeMsg);
    const stk = getMessageFxStickerObj(activeMsg);
    const side = isSticker ? resolveStickerTargetSide(activeMsg) : (state.fxEditSide || 'left');
    const box = (state.fxSlotBoxes && state.fxSlotBoxes[side]) || defaultFxBox(side);
    const gChk = getEl('stageFxGuidesChk');
    if (gChk) gChk.checked = Boolean(state.showFxGuides);
    document.querySelectorAll('[data-fx-side-btn]').forEach(btn => btn.classList.toggle('is-active', btn.dataset.fxSideBtn === side));
    const curStyle = (isSticker && activeMsg.stageFxStyle) ? activeMsg.stageFxStyle : (box.bubbleStyle || 'manga_oct');
    document.querySelectorAll('[data-fx-style-btn]').forEach(btn => btn.classList.toggle('is-active', btn.dataset.fxStyleBtn === curStyle));
    const lblChk = getEl('stageFxShowLabelChk');
    if (lblChk) lblChk.checked = (isSticker && activeMsg.stageFxShowLabel !== undefined) ? Boolean(activeMsg.stageFxShowLabel) : Boolean(box.showLabel);
    const scVal = (isSticker && activeMsg.stageFxScale) ? activeMsg.stageFxScale : (box.scale || 1.0);
    const scSlider = getEl('stageFxScaleSlider');
    const scSpan = getEl('stageFxScaleVal');
    if (scSlider) scSlider.value = String(Math.round(scVal * 100));
    if (scSpan) scSpan.textContent = `${Math.round(scVal * 100)}%`;
    const perSel = getEl('stageFxPersistSel');
    if (perSel) perSel.value = (isSticker && activeMsg.stageFxPersist) ? activeMsg.stageFxPersist : (box.persistMode || 'pin');

    const sec = getEl('stageFxMsgEditorSection');
    if (sec) sec.style.display = isSticker ? 'flex' : 'none';
    if (isSticker) {
      const ovSel = getEl('stageFxTargetOverrideSel');
      const sfxSel = getEl('stageFxEditSfxSel');
      const emoInp = getEl('stageFxEditEmojiInp');
      const lblInp = getEl('stageFxEditLabelInp');
      const preInp = getEl('stageFxEditPreDelayInp');
      const holdInp = getEl('stageFxEditHoldDelayInp');
      if (ovSel) ovSel.value = activeMsg.stageSlotOverride || 'auto';
      const curSfx = (activeMsg.attachedSticker && activeMsg.attachedSticker.sfx) || activeMsg.sfx || (stk && stk.sfx) || 'none';
      if (sfxSel) sfxSel.value = curSfx;
      if (emoInp) emoInp.value = (stk && stk.emoji) || '';
      if (lblInp) lblInp.value = (stk && stk.label) || '';
      if (preInp) preInp.value = (activeMsg.preDelayMs > 0) ? String(Number((activeMsg.preDelayMs / 1000).toFixed(2))) : '';
      if (holdInp) holdInp.value = (activeMsg.delayMs > 0) ? String(Number((activeMsg.delayMs / 1000).toFixed(2))) : '';
    }
  }

  function showEvidenceImage(url, msg = null, opts = {}) {
    const ov = getEl('stageEvidenceOverlay');
    const img = getEl('stageEvidenceImg');
    if (!ov || !img || !url) return;
    hideSpotlight();
    img.src = url;
    ov.classList.toggle('is-attached-mini', Boolean(opts && opts.compact));
    ov.classList.add('is-visible');
    if (window.ChatHubCanva && typeof window.ChatHubCanva.renderStageElements === 'function') {
      window.ChatHubCanva.renderStageElements(msg || null);
    }
  }

  function hideEvidence() {
    const ov = getEl('stageEvidenceOverlay');
    if (ov) ov.classList.remove('is-visible', 'is-attached-mini');
  }

  function clearSpotlightCountdown() {
    if (state.spotlightInterval) { clearInterval(state.spotlightInterval); state.spotlightInterval = null; }
    if (state.spotlightAutoTimer) { clearTimeout(state.spotlightAutoTimer); state.spotlightAutoTimer = null; }
  }

  function hideSpotlight() {
    clearSpotlightCountdown();
    const ov = getEl('stageSpotlightOverlay');
    const chatOv = getEl('chatSpotlightBackdrop');
    const slot = getEl('stageSpotlightSlot');
    const chatSlot = getEl('chatSpotlightSlot');
    const root = getEl('stageSceneRoot');
    if (ov) ov.classList.remove('is-visible');
    if (chatOv) chatOv.classList.remove('is-visible');
    if (slot) slot.innerHTML = '';
    if (chatSlot) chatSlot.innerHTML = '';
    if (root) root.classList.remove('stage-is-spotlighted');
  }

  function showSystemSpotlight(cardEl, opts = {}) {
    clearSpotlightCountdown();
    hideEvidence();
    const isStage = Boolean(opts.isStage);
    const ov = getEl(isStage ? 'stageSpotlightOverlay' : 'chatSpotlightBackdrop');
    const slot = getEl(isStage ? 'stageSpotlightSlot' : 'chatSpotlightSlot');
    const root = getEl('stageSceneRoot');
    if (!ov || !slot || !cardEl) return false;
    slot.innerHTML = '';
    slot.appendChild(cardEl);
    if (opts.statusLabel) {
      const pill = document.createElement('div');
      pill.className = 'stage-auto-resolve-pill';
      pill.id = 'stageSpotlightStatusPill';
      pill.textContent = opts.statusLabel;
      slot.appendChild(pill);
    }
    if (isStage && root) root.classList.add('stage-is-spotlighted');
    ov.classList.add('is-visible');
    syncStudioControlsUI();
    return true;
  }

  function runQuestAutoActionCountdown(cardEl, rpgCfg, opts = {}) {
    return new Promise((resolve) => {
      if (!cardEl || !rpgCfg || !rpgCfg.enabled || rpgCfg.resolvedOutcome) {
        resolve({ autoTriggered: false });
        return;
      }
      const speed = Math.max(0.25, Number(opts.speed) || 1);
      const waitSec = Math.max(1, Math.min(30, Math.round(Number(opts.waitSec) || 3)));
      let rem = waitSec;
      const pill = getEl('stageSpotlightStatusPill');
      const isFail = rpgCfg.autoAction === 'fail';
      const targetBtnIdx = isFail ? (Number(rpgCfg.failBtnIndex) || 1) : (Number(rpgCfg.passBtnIndex) || 0);
      const btns = cardEl.querySelectorAll('.msw-action-btn');
      const targetBtn = btns[targetBtnIdx] || btns[0];

      let settled = false;
      let demoRunning = false;
      const finish = (autoTriggered) => {
        if (settled) return;
        settled = true;
        clearSpotlightCountdown();
        resolve({ autoTriggered });
      };

      const triggerDemoClick = () => {
        if (settled || demoRunning) return;
        demoRunning = true;
        clearSpotlightCountdown();
        if (pill) pill.textContent = isFail ? '💀 Selecting REJECT...' : '✅ Selecting ACCEPT...';
        const doClick = () => {
          if (!rpgCfg.resolvedOutcome && targetBtn) targetBtn.click();
          finish(true);
        };
        if (targetBtn && window.ChatHubMotion && typeof window.ChatHubMotion.simulateButtonPress === 'function') {
          window.ChatHubMotion.simulateButtonPress(targetBtn, isFail ? 'reject' : 'accept', { speed }).then(doClick);
        } else {
          doClick();
        }
      };

      cardEl.addEventListener('click', (e) => {
        if (demoRunning) return;
        if (e.target && e.target.closest('.msw-action-btn')) {
          if (pill) pill.textContent = '✔ Option selected — processing...';
          setTimeout(() => finish(false), 380);
        }
      });

      const updatePill = () => {
        if (!pill) return;
        const actionWord = isFail ? 'Auto-Reject' : 'Auto-Accept';
        pill.textContent = rem > 0 ? `⏳ ${actionWord} in ${rem}s` : `⚡ Executing ${actionWord}...`;
      };
      updatePill();

      state.spotlightInterval = setInterval(() => {
        rem--;
        if (rem <= 0) {
          triggerDemoClick();
        } else {
          updatePill();
        }
      }, 1000);

      state.spotlightAutoTimer = setTimeout(() => {
        if (!settled && !demoRunning) triggerDemoClick();
      }, (waitSec + 1) * 1000);
    });
  }

  function runButtonAutoDemo(cardEl, msg, opts = {}) {
    return new Promise((resolve) => {
      if (!cardEl) { resolve(false); return; }
      const btns = Array.from(cardEl.querySelectorAll('.msw-action-btn'));
      if (btns.length === 0) { resolve(false); return; }
      const cfg = (msg && msg.systemConfig) || {};
      const selIdx = (cfg.intendedBtnIdx !== undefined && cfg.intendedBtnIdx !== null)
        ? Number(cfg.intendedBtnIdx)
        : ((cfg.selectedButtonIdx !== undefined && cfg.selectedButtonIdx !== null) ? Number(cfg.selectedButtonIdx) : 0);
      const targetBtn = btns[selIdx] || btns[0];
      const isFail = /\b(reject|refuse|decline|no|cancel|abort|wait)\b/i.test(targetBtn.textContent || '');
      const speed = Math.max(0.25, Number(opts.speed) || 1);
      const waitMs = Math.max(700, Math.round((opts.waitMs || 1600) / speed));
      const pill = getEl('stageSpotlightStatusPill');
      if (pill) pill.textContent = `⏳ Selecting "${(targetBtn.textContent || '').trim()}"...`;

      const timer = setTimeout(() => {
        if (!cardEl.isConnected) { resolve(false); return; }
        const clickFn = () => {
          if (targetBtn && targetBtn.isConnected) targetBtn.click();
          setTimeout(() => resolve(true), Math.round(900 / speed));
        };
        if (window.ChatHubMotion && typeof window.ChatHubMotion.simulateButtonPress === 'function') {
          window.ChatHubMotion.simulateButtonPress(targetBtn, isFail ? 'reject' : 'accept', { speed }).then(clickFn);
        } else {
          clickFn();
        }
      }, waitMs);
      state.spotlightAutoTimer = timer;
    });
  }

  function runShopAutoDemo(cardEl, msg, opts = {}) {
    return new Promise((resolve) => {
      if (!cardEl || !msg || !msg.systemConfig || !Array.isArray(msg.systemConfig.shopItems)) {
        resolve(false);
        return;
      }
      const buyBtns = Array.from(cardEl.querySelectorAll('.msw-shop-buy-btn:not(.locked):not(.owned)'));
      if (buyBtns.length === 0) { resolve(false); return; }
      const pickBtn = buyBtns[Math.min(buyBtns.length - 1, Math.max(0, Number(msg.systemConfig.autoBuyIdx) || 0))];
      const idx = Number(pickBtn.dataset.shopIdx);
      const row = pickBtn.closest('.msw-shop-row, .msw-shop-tile');
      const speed = Math.max(0.25, Number(opts.speed) || 1);
      const waitMs = Math.max(700, Math.round((opts.waitMs || 1500) / speed));
      const pill = getEl('stageSpotlightStatusPill');

      state.spotlightAutoTimer = setTimeout(() => {
        if (!cardEl.isConnected) { resolve(false); return; }
        if (row) row.classList.add('chm-shop-focus');
        if (pill) pill.textContent = '🛒 Auto-Purchasing Item...';
        const doBuy = () => {
          if (window.ChatHubSystemWindows && typeof window.ChatHubSystemWindows.purchaseShopItem === 'function') {
            window.ChatHubSystemWindows.purchaseShopItem(msg, msg.systemConfig, cardEl, idx, pickBtn, false, { autoCloseInspectMs: Math.round(1300 / speed) });
          } else {
            pickBtn.click();
          }
          setTimeout(() => {
            if (row) row.classList.remove('chm-shop-focus');
            resolve(true);
          }, Math.round(1650 / speed));
        };
        if (window.ChatHubMotion && typeof window.ChatHubMotion.simulateButtonPress === 'function') {
          window.ChatHubMotion.simulateButtonPress(pickBtn, 'shop', { speed }).then(doBuy);
        } else {
          doBuy();
        }
      }, waitMs);
    });
  }

  function handleDirective(msg) {
    if (!msg) return;
    if (msg.type === 'stage_bg') {
      clearPovSysDock();
      setBackground(msg.bgTarget || msg.text || 'dark_room', { mood: msg.mood, blur: msg.blur, brightness: msg.brightness });
    } else if (msg.type === 'stage_enter') {
      enterCharacter(msg.charName || msg.charId, msg.side || 'left', msg.anim || 'auto', msg.expr || 'normal');
    } else if (msg.type === 'stage_exit') {
      exitCharacter(msg.charName || msg.charId);
    } else if (msg.type === 'stage_pov') {
      setPovMode(Boolean(msg.povEnabled), {
        charId: msg.povCharId,
        charName: msg.povCharName,
        label: msg.povLabel,
        subText: msg.povSubText,
        accent: msg.povAccent
      });
    } else if (msg.type === 'stage_sys_hide') {
      clearPovSysDock();
    } else if (msg.type === 'stage_bubble' && msg.bubbleStyle) {
      setDefaultBubbleStyle(msg.bubbleStyle, { skipPreviewRefresh: true });
    }
  }

  function resetStageContainerScroll() {
    const pw = getEl('phoneWrapper');
    const root = getEl('stageSceneRoot');
    if (pw && pw.scrollTop) pw.scrollTop = 0;
    if (root && root.scrollTop) root.scrollTop = 0;
  }

  function isStageSteppable(m) {
    return Boolean(m && ['text', 'divider', 'system', 'quest', 'sfx', 'syswindow', 'choice', 'sticker', 'image'].includes(m.type));
  }

  function restorePinnedSlotsToStage() {
    let restored = 0;
    ['left', 'right', 'center'].forEach((s) => {
      const p = state.pinnedSlots && state.pinnedSlots[s];
      if (p && p.charId && resolveCharacter(p.charId)) {
        state.slots[s] = { charId: p.charId, expr: p.expr || 'normal' };
        restored++;
      } else {
        state.slots[s] = null;
      }
      renderSlot(s);
    });
    return restored;
  }

  function renderPreviewSnapshot(msgList = [], targetIdx = null) {
    resetStageContainerScroll();
    clearStage();
    const allList = Array.isArray(msgList) ? msgList : [];
    const steppables = allList.filter(isStageSteppable);
    state.previewList = allList;

    const lblEl = getEl('stageStepperLabel');
    if (allList.length === 0 || steppables.length === 0) {
      state.previewIdx = -1;
      if (lblEl) lblEl.textContent = '0 / 0 ▾';
      renderPageJumpList();
      const restoredCount = restorePinnedSlotsToStage();
      if (restoredCount === 0) {
        const list = (api() && typeof api().getCharacters === 'function') ? (api().getCharacters() || []) : [];
        const pov = getPovCharacter();
        const partner = list.find(c => !pov || c.id !== pov.id);
        if (pov) enterCharacter(pov.id, partner ? 'right' : 'center', 'fade', 'normal');
        if (partner) enterCharacter(partner.id, 'left', 'fade', 'normal');
      }
      const hint = getEl('stageEmptyHint');
      if (hint) {
        const anyFilled = Boolean(state.slots.left || state.slots.right || state.slots.center);
        hint.style.display = anyFilled ? 'none' : 'block';
      }
      syncCastInspectorLists();
      syncSlotControlsUI();
      return;
    }

    if (targetIdx !== null && targetIdx !== undefined) {
      state.previewIdx = Math.max(0, Math.min(steppables.length - 1, targetIdx));
    } else if (state.previewIdx < 0 || state.previewIdx >= steppables.length) {
      state.previewIdx = steppables.length - 1;
    }

    const activeStepMsg = steppables[state.previewIdx];
    state.activePreviewMsgId = activeStepMsg.id || null;
    const cutoffPos = allList.indexOf(activeStepMsg);
    if (lblEl) lblEl.textContent = `${state.previewIdx + 1} / ${steppables.length} ▾`;

    const hasCastDirectives = allList.slice(0, cutoffPos + 1).some(m => m && (m.type === 'stage_enter' || m.type === 'stage_exit'));
    if (!hasCastDirectives) {
      restorePinnedSlotsToStage();
    }

    let pendingPovSysMsg = null;
    let pendingPovSysLines = 0;

    for (let i = 0; i <= cutoffPos; i++) {
      const m = allList[i];
      if (m.type.startsWith('stage_')) {
        handleDirective(m);
        if (m.type === 'stage_bg' || (m.type === 'stage_pov' && !m.povEnabled) || m.type === 'stage_sys_hide') {
          state.frameBubbles = [];
          pendingPovSysMsg = null;
          pendingPovSysLines = 0;
        }
      } else if (m.type === 'divider' || m.type === 'system' || m.type === 'quest' || m.type === 'app_switch') {
        state.frameBubbles = [];
        if (m.type === 'app_switch') {
          pendingPovSysMsg = null;
          pendingPovSysLines = 0;
        }
      } else if (i < cutoffPos && m.type === 'syswindow' && state.povMode) {
        const cfg = m.systemConfig || {};
        const keep = (cfg.povKeepLines !== undefined && cfg.povKeepLines !== null && Number(cfg.povKeepLines) >= 0) ? Number(cfg.povKeepLines) : 2;
        if (keep > 0) {
          pendingPovSysMsg = m;
          pendingPovSysLines = keep;
        } else {
          pendingPovSysMsg = null;
          pendingPovSysLines = 0;
        }
      } else if (i < cutoffPos && (m.type === 'text' || m.type === 'sfx')) {
        if (pendingPovSysMsg && pendingPovSysLines < 99) {
          pendingPovSysLines--;
          if (pendingPovSysLines <= 0) pendingPovSysMsg = null;
        }
        if (state.multiBubbleMode || m.stageFramePin) {
          const ch = resolveCharacter(m.charId);
          const sSide = (ch && ['left', 'right', 'center'].find(s => state.slots[s] && state.slots[s].charId === ch.id)) || (ch && ch.side === 'right' ? 'right' : 'left');
          const slotKey = m.type === 'sfx' ? 'center' : (sSide || 'center');
          if (m.type !== 'sfx' && ch && !['left', 'right', 'center'].find(s => state.slots[s] && state.slots[s].charId === ch.id)) {
            enterCharacter(ch.id, ch.side || 'left', 'fade', m.expr || 'normal');
          }
          state.frameBubbles = state.frameBubbles.filter(b => b.id !== m.id && (b.pin || b.slotKey !== slotKey));
          state.frameBubbles.push({ id: m.id, msg: m, slotSide: sSide, slotKey, pin: Boolean(m.stageFramePin) });
          state.frameBubbles = state.frameBubbles.slice(-3);
        }
      }
    }

    if (state.povMode && pendingPovSysMsg && pendingPovSysLines > 0 && activeStepMsg.type !== 'syswindow' && activeStepMsg.type !== 'choice') {
      dockSystemInPov(pendingPovSysMsg, null, pendingPovSysLines);
    }

    if (activeStepMsg.type === 'text' || activeStepMsg.type === 'sfx') {
      const previewParts = activeStepMsg.type === 'sfx' ? [activeStepMsg.text || ''] : splitStageDialogueParts(activeStepMsg.text || '');
      showDialogue(activeStepMsg, {
        overrideText: previewParts[0],
        partLabel: previewParts.length > 1 ? `1/${previewParts.length}` : '',
        isPreview: true
      });
    } else if (activeStepMsg.type === 'divider' || activeStepMsg.type === 'system' || activeStepMsg.type === 'quest') {
      showMangaBanner(activeStepMsg.text || '', activeStepMsg.type === 'quest' ? 'quest' : 'blue', 0);
      renderAttachedOverlays(activeStepMsg, true);
      syncActiveBubbleInspectorUI(activeStepMsg);
    } else if (activeStepMsg.type === 'syswindow' || activeStepMsg.type === 'choice') {
      if (api() && typeof api().buildStageSpotlightCard === 'function') {
        const cardEl = api().buildStageSpotlightCard(activeStepMsg);
        if (cardEl) showSystemSpotlight(cardEl, { isStage: true });
      }
      renderAttachedOverlays(activeStepMsg, true);
      syncActiveBubbleInspectorUI(activeStepMsg);
    } else if (activeStepMsg.type === 'sticker') {
      showCharacterFx(activeStepMsg, { durationMs: 0 });
      syncActiveBubbleInspectorUI(activeStepMsg);
    } else if (activeStepMsg.type === 'image') {
      if (activeStepMsg.imageUrl) showEvidenceImage(activeStepMsg.imageUrl, activeStepMsg);
      renderAttachedOverlays(activeStepMsg, true);
      syncActiveBubbleInspectorUI(activeStepMsg);
    }
    if (window.ChatHubCanva && typeof window.ChatHubCanva.renderStageElements === 'function') {
      window.ChatHubCanva.renderStageElements(activeStepMsg);
    }
    syncCastInspectorLists();
    renderPageJumpList();
    const locBadge = getEl('stageComposerLocBadge');
    if (locBadge) {
      const totalSteps = (state.previewList || []).filter(isStageSteppable).length;
      const curOne = totalSteps > 0 ? Math.max(1, Math.min(totalSteps, state.previewIdx + 1)) : 0;
      locBadge.textContent = totalSteps > 0 ? `🎬 MAIN • #${curOne}/${totalSteps}` : '🎬 MAIN SCENE';
    }
  }

  function stepPreviewLine(delta) {
    const steppables = (state.previewList || []).filter(isStageSteppable);
    if (steppables.length === 0) return;
    const nextIdx = (state.previewIdx + delta + steppables.length) % steppables.length;
    renderPreviewSnapshot(state.previewList, nextIdx);
  }

  function refreshTemplateDrawer() {
    const drawer = getEl('stageTemplateDrawer');
    const toggleBtn = getEl('stageReuseToggleBtn');
    const tpls = (api() && typeof api().getMainPageTemplates === 'function')
      ? (api().getMainPageTemplates() || [])
      : [];
    if (toggleBtn) {
      toggleBtn.textContent = tpls.length > 0 ? `♻️ Reuse (${tpls.length})` : '♻️ Reuse';
    }
    if (!drawer) return;
    if (tpls.length === 0) {
      drawer.innerHTML = '<div style="font-size:10px; color:#94a3b8; text-align:center; padding:4px;">No saved page templates yet. Click ⭐ Save on any page to reuse it anytime!</div>';
      return;
    }
    drawer.innerHTML = tpls.map(t => `
      <div class="stage-tpl-item">
        <span onclick="window.ChatHubStudioApi && window.ChatHubStudioApi.insertMainPageTemplate && window.ChatHubStudioApi.insertMainPageTemplate('${esc(t.id)}')" title="Click to insert template right after current page">♻️ ${esc(t.label || 'Page Template')}</span>
        <button type="button" class="stage-jump-mini-btn danger" onclick="event.stopPropagation(); window.ChatHubStudioApi && window.ChatHubStudioApi.deleteMainPageTemplate && window.ChatHubStudioApi.deleteMainPageTemplate('${esc(t.id)}')" title="Delete template">✕</button>
      </div>
    `).join('');
  }

  function toggleTemplateDrawer(force) {
    const drawer = getEl('stageTemplateDrawer');
    if (!drawer) return;
    const next = force !== undefined ? Boolean(force) : !drawer.classList.contains('is-open');
    drawer.classList.toggle('is-open', next);
    if (next) refreshTemplateDrawer();
  }

  function moveCurrentStagePageTo(targetOneBased) {
    if (!api() || typeof api().moveMainPage !== 'function') return;
    const steppables = (state.previewList || []).filter(isStageSteppable);
    if (steppables.length < 2) return;
    const fromOne = Math.max(1, state.previewIdx + 1);
    const toOne = Math.max(1, Math.min(steppables.length, parseInt(targetOneBased, 10) || 1));
    const newOneIdx = api().moveMainPage(fromOne, toOne);
    if (newOneIdx) jumpToStagePage(newOneIdx, false);
  }

  function moveCurrentStagePageBy(delta) {
    const steppables = (state.previewList || []).filter(isStageSteppable);
    if (steppables.length < 2) return;
    const fromOne = Math.max(1, state.previewIdx + 1);
    const toOne = Math.max(1, Math.min(steppables.length, fromOne + delta));
    if (toOne === fromOne) return;
    moveCurrentStagePageTo(toOne);
  }

  function moveStagePageById(msgId, delta) {
    if (!msgId || !api() || typeof api().moveMainPage !== 'function') return;
    const steppables = (state.previewList || []).filter(isStageSteppable);
    const idx = steppables.findIndex(m => m && m.id === msgId);
    if (idx < 0) return;
    const fromOne = idx + 1;
    const toOne = Math.max(1, Math.min(steppables.length, fromOne + delta));
    if (toOne === fromOne) return;
    const newOneIdx = api().moveMainPage(fromOne, toOne);
    if (newOneIdx) jumpToStagePage(newOneIdx, false);
  }

  function renderPageJumpList() {
    const pop = getEl('stagePageJumpPopover');
    const steppables = (state.previewList || []).filter(isStageSteppable);
    const total = steppables.length;
    const curOne = total > 0 ? Math.max(1, Math.min(total, state.previewIdx + 1)) : 0;
    const numInp = getEl('stageJumpNumInp');
    const slider = getEl('stageJumpSlider');
    const hint = getEl('stageJumpSliderHint');
    const moveFromLbl = getEl('stageMoveFromLbl');
    const moveTargetInp = getEl('stageMoveTargetInp');
    const undoCount = (api() && typeof api().getMainUndoCount === 'function') ? api().getMainUndoCount() : 0;
    const hasClip = (api() && typeof api().hasMainClipboard === 'function') ? api().hasMainClipboard() : false;

    [getEl('stageJumpUndoBtn'), getEl('stageStepperUndoBtn')].forEach(uBtn => {
      if (!uBtn) return;
      uBtn.disabled = undoCount === 0;
      uBtn.style.opacity = undoCount > 0 ? '1' : '0.45';
      uBtn.title = undoCount > 0 ? `Undo last change (${undoCount} saved)` : 'Nothing to undo yet';
    });
    const pasteBtn = getEl('stagePasteBtn');
    if (pasteBtn) {
      pasteBtn.disabled = !hasClip;
      pasteBtn.style.opacity = hasClip ? '1' : '0.48';
    }

    if (numInp) {
      numInp.max = String(Math.max(1, total));
      numInp.value = String(Math.max(1, curOne));
    }
    if (slider) {
      slider.max = String(Math.max(1, total));
      slider.value = String(Math.max(1, curOne));
    }
    if (hint) hint.textContent = `${curOne}/${total}`;
    if (moveFromLbl) moveFromLbl.textContent = `#${Math.max(1, curOne)}`;
    if (moveTargetInp) {
      moveTargetInp.max = String(Math.max(1, total));
      if (!pop || !pop.classList.contains('is-open')) {
        moveTargetInp.value = String(Math.max(1, curOne));
      }
    }
    refreshTemplateDrawer();
    if (!pop || !pop.classList.contains('is-open')) return;

    const host = getEl('stageJumpList');
    if (!host) return;
    if (total === 0) {
      host.innerHTML = '<div style="font-size:10.5px; color:#94a3b8; text-align:center; padding:8px;">No Main pages yet.</div>';
      return;
    }
    const chMap = new Map((api() && typeof api().getCharacters === 'function' ? (api().getCharacters() || []) : []).map(c => [c.id, c]));
    host.innerHTML = steppables.map((m, i) => {
      const ch = m.charId ? chMap.get(m.charId) : null;
      const who = ch ? ch.name : (m.type || 'Card').toUpperCase();
      let snippet = '';
      if (m.type === 'sticker' && m.stickerData) {
        snippet = `${m.stickerData.emoji || '🖼️'} ${m.stickerData.label || 'Sticker'}`;
      } else if (m.type === 'image') {
        snippet = `🖼️ ${m.label || 'Image'}`;
      } else {
        const atk = (m.attachedSticker && m.attachedSticker.stickerData) ? ` +${m.attachedSticker.stickerData.emoji || '🎭'}` : '';
        const aimg = m.attachedImageUrl ? ' +🖼️' : '';
        const co = (Array.isArray(m.stageCoLines) && m.stageCoLines.length) ? ` (+${m.stageCoLines.length})` : '';
        snippet = `${m.text || m.title || m.type}${atk}${aimg}${co}`;
      }
      const isAct = i === state.previewIdx;
      const canMerge = i > 0 && (m.type === 'sticker' || m.type === 'image' || m.type === 'text');
      const mergeBtn = canMerge
        ? `<button type="button" class="stage-jump-mini-btn" onclick="event.stopPropagation(); window.ChatHubStudioApi && window.ChatHubStudioApi.mergeStageMessageUp && window.ChatHubStudioApi.mergeStageMessageUp('${esc(m.id)}')" title="Merge onto previous page (Undo available)">🔗</button>`
        : '';
      return `<div class="stage-jump-item ${isAct ? 'is-active' : ''}" data-jump-idx="${i}" onclick="window.ChatHubStage && window.ChatHubStage.jumpToStagePage(${i + 1}, false)">
        <span class="stage-jump-num">#${i + 1}</span>
        <span class="stage-jump-txt"><b>${esc(who)}:</b> ${esc(snippet)}</span>
        <button type="button" class="stage-jump-mini-btn" onclick="event.stopPropagation(); window.ChatHubStage && window.ChatHubStage.moveStagePageById('${esc(m.id)}', -1)" title="Move page up">⬆</button>
        <button type="button" class="stage-jump-mini-btn" onclick="event.stopPropagation(); window.ChatHubStage && window.ChatHubStage.moveStagePageById('${esc(m.id)}', 1)" title="Move page down">⬇</button>
        <button type="button" class="stage-jump-mini-btn" onclick="event.stopPropagation(); window.ChatHubStudioApi && window.ChatHubStudioApi.cutMainPage && window.ChatHubStudioApi.cutMainPage('${esc(m.id)}')" title="Cut page">✂️</button>
        <button type="button" class="stage-jump-mini-btn" onclick="event.stopPropagation(); window.ChatHubStudioApi && window.ChatHubStudioApi.copyMainPage && window.ChatHubStudioApi.copyMainPage('${esc(m.id)}')" title="Copy page">📄</button>
        ${mergeBtn}
        <button type="button" class="stage-jump-mini-btn danger" onclick="event.stopPropagation(); window.ChatHubStage && window.ChatHubStage.deleteStagePageById('${esc(m.id)}')" title="Delete page">🗑️</button>
      </div>`;
    }).join('');
    const actEl = host.querySelector('.stage-jump-item.is-active');
    if (actEl && actEl.scrollIntoView) actEl.scrollIntoView({ block: 'nearest' });
  }

  function togglePageJumpPopover(force) {
    const pop = getEl('stagePageJumpPopover');
    if (!pop) return;
    const next = force !== undefined ? Boolean(force) : !pop.classList.contains('is-open');
    pop.classList.toggle('is-open', next);
    if (next) renderPageJumpList();
  }

  function jumpToStagePage(oneBased, closeAfter = false) {
    const steppables = (state.previewList || []).filter(isStageSteppable);
    if (steppables.length === 0) return;
    const n = parseInt(oneBased, 10) || 1;
    const idx = Math.max(0, Math.min(steppables.length - 1, n - 1));
    renderPreviewSnapshot(state.previewList, idx);
    if (closeAfter) togglePageJumpPopover(false);
  }

  function deleteStagePageById(msgId) {
    if (!msgId || !api() || typeof api().deleteMessageById !== 'function') return;
    api().deleteMessageById(msgId, '🗑️ Page deleted');
    renderPageJumpList();
  }

  function editCurrentStageMessage() {
    const activeMsg = findActivePreviewMsg();
    if (!activeMsg) {
      if (api() && typeof api().showToast === 'function') api().showToast('💡 Select a line or System card with ◀ / ▶ first');
      return;
    }
    if (api() && typeof api().editStageMsg === 'function') {
      api().editStageMsg(activeMsg);
      return;
    }
    if (typeof window.openMessageEditModal === 'function') {
      window.openMessageEditModal(activeMsg.id);
    }
  }

  function switchStudioTab(tabId = 'room') {
    state.activeStudioTab = ['room', 'cast', 'bubble'].includes(tabId) ? tabId : 'room';
    document.querySelectorAll('[data-dock-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.dockTab === state.activeStudioTab);
    });
    document.querySelectorAll('.stage-dock-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `stageDockPanel_${state.activeStudioTab}`);
    });
    syncCastInspectorLists();
    syncStudioControlsUI();
  }

  function toggleBgStudio(forceOpen = null, targetTab = null) {
    state.dockOpen = forceOpen !== null ? Boolean(forceOpen) : !state.dockOpen;
    if (targetTab) switchStudioTab(targetTab);
    syncDockBodyState();
    syncStudioControlsUI();
    resetStageContainerScroll();
  }

  function closeBgStudio() { toggleBgStudio(false); }

  function focusStudioSection(tab, cardSelector = null) {
    toggleBgStudio(true, tab);
    if (cardSelector) {
      const targetEl = document.querySelector(cardSelector);
      if (targetEl && typeof targetEl.scrollIntoView === 'function') {
        requestAnimationFrame(() => targetEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
      }
    }
  }

  function closeContextInspector() {
    state.contextTarget = null;
    const bar = getEl('stageContextBar');
    if (bar) bar.style.display = 'none';
  }

  function renderContextBar() {
    const bar = getEl('stageContextBar');
    const root = getEl('stageSceneRoot');
    if (!bar) return;
    const target = state.contextTarget;
    if (!target || (root && root.classList.contains('is-cinema-playing'))) {
      bar.style.display = 'none';
      return;
    }
    const kind = target.kind;
    let html = '';
    if (kind === 'char') {
      const side = target.side || state.selectedSlot || 'left';
      const slot = state.slots && state.slots[side];
      const ch = slot ? resolveCharacter(slot.charId) : null;
      const pct = Math.round(((state.slotTransforms[side]?.scale) || 1) * 100);
      html = `
        <span class="stage-ctx-badge">🧍 ${esc(ch ? ch.name : side.toUpperCase())} (${pct}%)</span>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('char_pose')">😀 Pose</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('char_smaller')">📏 −</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('char_bigger')">📏 +</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('char_flip')">↔ Flip</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('char_cutout')">✂️ Cutout</button>
        <button type="button" class="stage-ctx-btn primary" onclick="window.ChatHubStage.handleContextAction('expand_char')">🎛️ More</button>
      `;
    } else if (kind === 'bubble') {
      const msg = findActivePreviewMsg();
      const pres = msg ? resolveBubblePresentation(msg, state.activeSpeakerSide) : null;
      const lockIcon = msg && msg.stageLocked ? '🔒 Locked' : '🔓 Move';
      html = `
        <span class="stage-ctx-badge">💬 ${esc(pres ? pres.chosenStyle.replace(/_/g, ' ') : 'Bubble')}</span>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('bub_style')">🎨 Style</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('bub_smaller')">📏 −</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('bub_bigger')">📏 +</button>
        <button type="button" class="stage-ctx-btn ${msg && msg.stageLocked ? 'is-active' : ''}" onclick="window.ChatHubStage.handleContextAction('bub_lock')">${lockIcon}</button>
        <button type="button" class="stage-ctx-btn ${msg && msg.stageFramePin ? 'is-active' : ''}" onclick="window.ChatHubStage.handleContextAction('bub_pin')">📌 Pin</button>
        <button type="button" class="stage-ctx-btn primary" onclick="window.ChatHubStage.handleContextAction('expand_bubble')">🎛️ More</button>
      `;
    } else if (kind === 'co_bubble') {
      const found = resolveCoBubbleTarget(target.parentMsgId, target.coId, target.coIdx);
      const coObj = found ? found.co : null;
      const sty = (coObj && coObj.stageBubbleStyle) || (coObj && coObj.stageBubbleType === 'thought' ? 'think_cloud' : 'manga_round');
      html = `
        <span class="stage-ctx-badge">💬 2nd: ${esc(sty.replace(/_/g, ' '))}</span>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('co_edit')">✏️ Edit</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('co_style')">🎨 Style</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('co_smaller')">📏 −</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('co_bigger')">📏 +</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('co_reset')">↺ Reset</button>
        <button type="button" class="stage-ctx-btn" style="color:#fca5a5;" onclick="window.ChatHubStage.handleContextAction('co_del')">🗑️</button>
      `;
    } else if (kind === 'fx') {
      const side = target.side || state.fxEditSide || 'left';
      const box = (state.fxSlotBoxes && state.fxSlotBoxes[side]) || defaultFxBox(side);
      const pct = Math.round((box.scale || 1) * 100);
      html = `
        <span class="stage-ctx-badge">🎭 ${side.toUpperCase()} FX (${pct}%)</span>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('fx_frame')">💠 Frame</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('fx_smaller')">📏 −</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('fx_bigger')">📏 +</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('fx_rule')">⏱ Rule</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('fx_clear')">🧹 Clear</button>
        <button type="button" class="stage-ctx-btn primary" onclick="window.ChatHubStage.handleContextAction('expand_fx')">🎛️ More</button>
      `;
    } else if (kind === 'element') {
      html = `
        <span class="stage-ctx-badge">✨ Chibi / Element</span>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('el_anim')">✨ Anim</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('el_rot')">↻ Rot</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('el_flip')">↔ Flip</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('el_del')">🗑️</button>
        <button type="button" class="stage-ctx-btn primary" onclick="window.ChatHubStage.handleContextAction('expand_element')">🎛️ More</button>
      `;
    } else if (kind === 'sys') {
      const pct = Math.round((state.sysScale || 0.88) * 100);
      html = `
        <span class="stage-ctx-badge">🖥️ System (${pct}%)</span>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('sys_smaller')">📏 −</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('sys_bigger')">📏 +</button>
        <button type="button" class="stage-ctx-btn" onclick="window.ChatHubStage.handleContextAction('sys_reset')">↺ Reset</button>
        <button type="button" class="stage-ctx-btn primary" onclick="window.ChatHubStage.handleContextAction('expand_sys')">🎛️ More</button>
      `;
    }
    if (!html) {
      bar.style.display = 'none';
      return;
    }
    bar.innerHTML = `${html}<button type="button" class="stage-ctx-close" onclick="window.ChatHubStage.closeContextInspector()" title="Hide Quick Bar">✕</button>`;
    bar.style.display = 'flex';
  }

  function openContextInspector(kind, meta = {}, opts = {}) {
    if (!kind) return;
    state.contextTarget = { kind, ...(meta || {}) };
    if (kind === 'char' && meta.side) selectSlotForEdit(meta.side);
    if (kind === 'fx' && meta.side) state.fxEditSide = meta.side;
    renderContextBar();
    if (state.autoInspect || opts.openStudio) {
      if (kind === 'char') focusStudioSection('cast', '#stageSlotEditorBody');
      else if (kind === 'bubble') focusStudioSection('bubble', '#stageDockPanel_bubble .stage-dock-card:first-child');
      else if (kind === 'fx') focusStudioSection('bubble', '#stageFxInspectorCard');
      else if (kind === 'element') focusStudioSection('bubble', '#stageChibiMotionCard');
      else if (kind === 'sys') focusStudioSection('room', '#stageDockPanel_room .stage-dock-card:last-child');
    }
  }

  function handleContextAction(act) {
    const t = state.contextTarget || {};
    if (act === 'char_pose') {
      const side = t.side || state.selectedSlot || 'left';
      const slot = state.slots && state.slots[side];
      const poses = ['normal', 'shock', 'angry', 'smirk', 'love', 'cry', 'shadow'];
      const cur = (slot && slot.expr) || 'normal';
      setSlotPose(poses[(poses.indexOf(cur) + 1) % poses.length]);
    } else if (act === 'char_smaller' || act === 'char_bigger') {
      const side = t.side || state.selectedSlot || 'left';
      const cur = Number(state.slotTransforms[side]?.scale) || 1;
      setActiveSlotScale(cur + (act === 'char_bigger' ? 0.1 : -0.1));
    } else if (act === 'char_flip') {
      flipActiveSlot();
    } else if (act === 'char_cutout') {
      openCutoutForActiveSlot();
    } else if (act === 'bub_style') {
      const msg = findActivePreviewMsg();
      const cur = (msg && msg.stageBubbleStyle) || state.bubbleStyle || 'manga_round';
      applyBubbleStyleAction(STAGE_BUBBLE_STYLES[(STAGE_BUBBLE_STYLES.indexOf(cur) + 1) % STAGE_BUBBLE_STYLES.length]);
    } else if (act === 'bub_smaller' || act === 'bub_bigger') {
      const msg = findActivePreviewMsg();
      const box = getEl('stageBubbleBox');
      const curW = (msg && Number(msg.stageWidthPx)) || (box ? Math.round(box.getBoundingClientRect().width) : 185) || 185;
      setActiveBubbleWidth(Math.max(115, Math.min(340, curW + (act === 'bub_bigger' ? 24 : -24))));
    } else if (act === 'bub_lock') {
      toggleLockActiveBubble();
    } else if (act === 'bub_pin') {
      togglePinActiveBubble();
    } else if (act === 'co_edit' || act === 'co_style' || act === 'co_smaller' || act === 'co_bigger' || act === 'co_reset' || act === 'co_del') {
      const found = resolveCoBubbleTarget(t.parentMsgId, t.coId, t.coIdx);
      if (found && api() && typeof api().updateMessageStageProps === 'function') {
        if (act === 'co_del') {
          found.parent.stageCoLines.splice(found.idx, 1);
          api().updateMessageStageProps(found.parent.id, { stageCoLines: found.parent.stageCoLines });
          focusCoBubble(null);
          closeContextInspector();
          renderPreviewSnapshot(state.previewList, state.previewIdx);
          return;
        }
        if (act === 'co_edit') {
          const nextTxt = typeof window !== 'undefined' && typeof window.prompt === 'function' ? window.prompt('Edit 2nd bubble text:', found.co.text || '') : null;
          if (nextTxt !== null && nextTxt.trim()) found.co.text = nextTxt.trim();
        } else if (act === 'co_style') {
          const curSty = found.co.stageBubbleStyle || (found.co.stageBubbleType === 'thought' ? 'think_cloud' : 'manga_round');
          const nextSty = STAGE_BUBBLE_STYLES[(STAGE_BUBBLE_STYLES.indexOf(curSty) + 1) % STAGE_BUBBLE_STYLES.length];
          found.co.stageBubbleStyle = nextSty;
          found.co.stageBubbleType = nextSty === 'think_cloud' ? 'thought' : 'speech';
        } else if (act === 'co_smaller' || act === 'co_bigger') {
          const curW = Number(found.co.stageWidthPx) || 185;
          found.co.stageWidthPx = Math.max(115, Math.min(340, curW + (act === 'co_bigger' ? 24 : -24)));
        } else if (act === 'co_reset') {
          delete found.co.stagePos;
          delete found.co.stageWidthPx;
        }
        api().updateMessageStageProps(found.parent.id, { stageCoLines: found.parent.stageCoLines });
        renderPreviewSnapshot(state.previewList, state.previewIdx);
      }
    } else if (act === 'fx_frame') {
      const side = t.side || state.fxEditSide || 'left';
      const frames = ['manga_oct', 'comic_round', 'spark_burst', 'card_badge'];
      const cur = (state.fxSlotBoxes[side] && state.fxSlotBoxes[side].bubbleStyle) || 'manga_oct';
      state.fxEditSide = side;
      setFxStyle(frames[(frames.indexOf(cur) + 1) % frames.length]);
    } else if (act === 'fx_smaller' || act === 'fx_bigger') {
      const side = t.side || state.fxEditSide || 'left';
      state.fxEditSide = side;
      const cur = (state.fxSlotBoxes[side] && state.fxSlotBoxes[side].scale) || 1;
      setFxScale(cur + (act === 'fx_bigger' ? 0.1 : -0.1));
    } else if (act === 'fx_rule') {
      const side = t.side || state.fxEditSide || 'left';
      const rules = ['pin', 'until_next', 'timer'];
      const cur = (state.fxSlotBoxes[side] && state.fxSlotBoxes[side].persistMode) || 'pin';
      setFxPersistMode(rules[(rules.indexOf(cur) + 1) % rules.length]);
    } else if (act === 'fx_clear') {
      clearFxBox(t.side || state.fxEditSide);
      closeContextInspector();
      return;
    } else if (act === 'el_anim' || act === 'el_rot' || act === 'el_flip' || act === 'el_del') {
      const btn = document.querySelector(`.stage-canva-element[data-uid="${t.uid}"] [data-act="${act.replace('el_', '')}"]`);
      if (btn) btn.click();
      if (act === 'el_del') { closeContextInspector(); return; }
    } else if (act === 'sys_smaller' || act === 'sys_bigger') {
      adjustSysSpotlightScale(act === 'sys_bigger' ? 0.06 : -0.06);
    } else if (act === 'sys_reset') {
      resetSysTransform();
    } else if (act === 'expand_char') {
      focusStudioSection('cast', '#stageSlotEditorBody');
    } else if (act === 'expand_bubble') {
      focusStudioSection('bubble', '#stageDockPanel_bubble .stage-dock-card:first-child');
    } else if (act === 'expand_fx') {
      focusStudioSection('bubble', '#stageFxInspectorCard');
    } else if (act === 'expand_element') {
      focusStudioSection('bubble', '#stageChibiMotionCard');
    } else if (act === 'expand_sys') {
      focusStudioSection('room', '#stageDockPanel_room .stage-dock-card:last-child');
    }
    renderContextBar();
  }

  function toggleAutoInspect(force = null) {
    state.autoInspect = force !== null ? Boolean(force) : !state.autoInspect;
    applyBackgroundVisuals();
    saveStagePrefs();
    if (api() && typeof api().showToast === 'function') {
      api().showToast(state.autoInspect
        ? '🎯 Auto-Inspect ON: tapping Character / Bubble / FX opens its full Studio panel!'
        : '🎯 Quick Bar Only: tapping shows slim 1-row controls (press 🎛️ More anytime)');
    }
  }

  function toggleMobilePreview(force = null) {
    state.mobilePreview = force !== null ? Boolean(force) : !state.mobilePreview;
    applyBackgroundVisuals();
    saveStagePrefs();
    if (api() && typeof api().showToast === 'function') {
      api().showToast(state.mobilePreview
        ? '📱 390px Mobile Preview ON (showing phone-sized Stage layout live!)'
        : '💻 Desktop Phone Frame Restored');
    }
  }

  function selectPresetRoom(presetId) {
    const preset = STAGE_BG_PRESETS.find(p => p.id === presetId) || STAGE_BG_PRESETS[0];
    setBackground(preset.url, { mood: preset.mood });
    if (api() && typeof api().showToast === 'function') api().showToast(`🖼️ Room: ${preset.label}`);
  }

  function handleCustomBgUpload(inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    const label = String(file.name || 'Custom').replace(/\.[^.]+$/, '').slice(0, 14);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target && ev.target.result;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        let finalUrl = dataUrl;
        if (img.width > 1280 || img.height > 1280) {
          const s = Math.min(1280 / img.width, 1280 / img.height);
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * s);
          c.height = Math.round(img.height * s);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          finalUrl = c.toDataURL('image/jpeg', 0.88);
        }
        state.customBgs.unshift({ id: 'cbg_' + Date.now(), label, url: finalUrl });
        state.customBgs = state.customBgs.slice(0, 8);
        setBackground(finalUrl, { keepMood: true });
        if (api() && typeof api().showToast === 'function') api().showToast('🖼️ Custom Stage Room uploaded & saved!');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    inputEl.value = '';
  }

  function setCustomBgUrl(urlVal) {
    const clean = String(urlVal || '').trim();
    if (!clean) return;
    state.customBgs.unshift({ id: 'cbg_' + Date.now(), label: 'URL BG', url: clean });
    state.customBgs = state.customBgs.slice(0, 8);
    setBackground(clean, { keepMood: true });
  }

  function setBgBlur(val) {
    state.bgBlur = Math.max(0, Math.min(16, Number(val) || 0));
    applyBackgroundVisuals();
    saveStagePrefs();
  }

  function setBgBrightness(val) {
    state.bgBrightness = Math.max(0.15, Math.min(1.15, Number(val) || 0.62));
    applyBackgroundVisuals();
    saveStagePrefs();
  }

  function setMood(moodId) {
    state.mood = moodId || 'midnight_blue';
    applyBackgroundVisuals();
    saveStagePrefs();
  }

  function setDefaultBubbleStyle(styleId, opts = {}) {
    if (!isKnownBubbleStyle(styleId)) return;
    state.bubbleStyle = styleId;
    if (opts && opts.skipPreviewRefresh) return;
    saveStagePrefs();
    syncStudioControlsUI();
    if (state.previewList.length > 0 && state.previewIdx >= 0) renderPreviewSnapshot(state.previewList, state.previewIdx);
  }

  function findActivePreviewMsg() {
    if (!state.activePreviewMsgId) return null;
    return (state.previewList || []).find(m => m && m.id === state.activePreviewMsgId) || null;
  }

  function applyBubbleStyleAction(styleId) {
    if (!isKnownBubbleStyle(styleId)) return;
    state.bubbleStyle = styleId;
    const msg = findActivePreviewMsg();
    if (msg && api() && typeof api().updateMessageStageProps === 'function') {
      const patch = { stageBubbleStyle: styleId, stageBubbleType: styleId === 'think_cloud' ? 'thought' : '' };
      api().updateMessageStageProps(msg.id, patch);
      Object.assign(msg, patch);
    }
    saveStagePrefs();
    syncStudioControlsUI();
    if (state.previewList.length > 0 && state.previewIdx >= 0) renderPreviewSnapshot(state.previewList, state.previewIdx);
  }

  function applyBubbleColors(fill, textColor, borderColor) {
    const msg = findActivePreviewMsg();
    const colors = { fill, text: textColor, border: borderColor };
    if (msg && api() && typeof api().updateMessageStageProps === 'function') {
      api().updateMessageStageProps(msg.id, { stageBubbleColors: colors });
      msg.stageBubbleColors = colors;
      renderPreviewSnapshot(state.previewList, state.previewIdx);
    } else {
      const wrap = getEl('stageBubbleWrap');
      if (wrap) {
        wrap.style.setProperty('--bubble-fill', fill);
        wrap.style.setProperty('--bubble-text', textColor);
        wrap.style.setProperty('--bubble-border', borderColor);
      }
    }
    syncActiveBubbleInspectorUI(msg);
  }

  function applyCustomColorProp(prop, hexVal) {
    const msg = findActivePreviewMsg();
    const cur = (msg && msg.stageBubbleColors) ? { ...msg.stageBubbleColors } : { fill: '#ffffff', text: '#0f172a', border: '#090d16' };
    cur[prop] = hexVal;
    applyBubbleColors(cur.fill, cur.text, cur.border);
  }

  function setActiveBubbleWidth(widthPx) {
    const w = Math.max(110, Math.min(340, Math.round(Number(widthPx) || 200)));
    const msg = findActivePreviewMsg();
    if (msg && msg.stageLocked) return;
    if (msg && api() && typeof api().updateMessageStageProps === 'function') {
      msg.stageWidthPx = w;
      api().updateMessageStageProps(msg.id, { stageWidthPx: w });
      renderPreviewSnapshot(state.previewList, state.previewIdx);
    }
  }

  function setActiveBubbleFontPx(fontPx) {
    const f = Math.max(10, Math.min(26, Math.round(Number(fontPx) || 14)));
    const msg = findActivePreviewMsg();
    if (msg && msg.stageLocked) return;
    if (msg && api() && typeof api().updateMessageStageProps === 'function') {
      msg.stageFontPx = f;
      api().updateMessageStageProps(msg.id, { stageFontPx: f });
      renderPreviewSnapshot(state.previewList, state.previewIdx);
    }
  }

  function toggleLockActiveBubble() {
    const msg = findActivePreviewMsg();
    if (!msg || !api() || typeof api().updateMessageStageProps !== 'function') return;
    msg.stageLocked = !msg.stageLocked;
    api().updateMessageStageProps(msg.id, { stageLocked: msg.stageLocked });
    renderPreviewSnapshot(state.previewList, state.previewIdx);
    if (typeof api().showToast === 'function') api().showToast(msg.stageLocked ? '🔒 Bubble locked!' : '🔓 Bubble unlocked');
  }

  function togglePinActiveBubble() {
    const msg = findActivePreviewMsg();
    if (!msg || !api() || typeof api().updateMessageStageProps !== 'function') return;
    msg.stageFramePin = !msg.stageFramePin;
    api().updateMessageStageProps(msg.id, { stageFramePin: msg.stageFramePin });
    renderPreviewSnapshot(state.previewList, state.previewIdx);
    if (typeof api().showToast === 'function') api().showToast(msg.stageFramePin ? '📌 Pinned to Comic Frame!' : 'Unpinned from frame');
  }

  function nudgeActiveBubble(dxPct, dyPct) {
    const msg = findActivePreviewMsg();
    const wrap = getEl('stageBubbleWrap');
    const root = getEl('stageSceneRoot');
    if (!msg || !wrap || !root) return;
    if (msg.stageLocked) {
      if (api() && typeof api().showToast === 'function') api().showToast('🔒 Unlock bubble first to nudge!');
      return;
    }
    let curX = msg.stagePos && typeof msg.stagePos.xPct === 'number' ? msg.stagePos.xPct : null;
    let curY = msg.stagePos && typeof msg.stagePos.yPct === 'number' ? msg.stagePos.yPct : null;
    if (curX === null || curY === null) {
      const rr = root.getBoundingClientRect();
      const wr = wrap.getBoundingClientRect();
      curX = rr.width ? ((wr.left + wr.width / 2 - rr.left) / rr.width) * 100 : 50;
      curY = rr.height ? ((wr.top + wr.height / 2 - rr.top) / rr.height) * 100 : 25;
    }
    const nextPos = {
      xPct: Math.max(10, Math.min(90, Math.round((curX + dxPct) * 10) / 10)),
      yPct: Math.max(10, Math.min(90, Math.round((curY + dyPct) * 10) / 10))
    };
    msg.stagePos = nextPos;
    if (api() && typeof api().updateMessageStageProps === 'function') {
      api().updateMessageStageProps(msg.id, { stagePos: nextPos });
    }
    renderPreviewSnapshot(state.previewList, state.previewIdx);
  }

  function deleteActiveBubble() {
    const msg = findActivePreviewMsg();
    if (!msg || !api() || typeof api().deleteMessageById !== 'function') return;
    const prevIdx = Math.max(0, state.previewIdx - 1);
    api().deleteMessageById(msg.id, '🗑️ Stage bubble deleted');
    state.previewIdx = prevIdx;
  }

  function resetActiveBubblePos() {
    const msg = findActivePreviewMsg();
    if (msg && api() && typeof api().updateMessageStageProps === 'function') {
      const patch = { stagePos: undefined, stageWidthPx: undefined, stageFontPx: undefined, stageAnchor: 'auto', stageLocked: false };
      Object.keys(patch).forEach(k => patch[k] === undefined ? delete msg[k] : (msg[k] = patch[k]));
      api().updateMessageStageProps(msg.id, patch);
      renderPreviewSnapshot(state.previewList, state.previewIdx);
      if (typeof api().showToast === 'function') api().showToast('↺ Reset bubble position & size');
    }
  }

  function setActiveBubbleTiming() {
    const msg = findActivePreviewMsg();
    if (!msg || !api() || typeof api().updateMessageStageProps !== 'function') return;
    const preVal = parseFloat(getEl('stageDockPreDelayInp')?.value);
    const holdVal = parseFloat(getEl('stageDockHoldDelayInp')?.value);
    const patch = {};
    if (!isNaN(preVal) && preVal > 0) {
      patch.preDelayMs = Math.max(0, Math.min(60000, Math.round(preVal * 1000)));
      msg.preDelayMs = patch.preDelayMs;
    } else {
      patch.preDelayMs = undefined;
      delete msg.preDelayMs;
    }
    if (!isNaN(holdVal) && holdVal > 0) {
      patch.delayMs = Math.max(100, Math.min(60000, Math.round(holdVal * 1000)));
      patch.customHold = true;
      msg.delayMs = patch.delayMs;
      msg.customHold = true;
    } else {
      patch.delayMs = undefined;
      patch.customHold = undefined;
      delete msg.delayMs;
      delete msg.customHold;
    }
    api().updateMessageStageProps(msg.id, patch);
  }

  function toggleAutoSplitLong(val) {
    state.autoSplitLong = val !== undefined ? Boolean(val) : !state.autoSplitLong;
    saveStagePrefs();
    syncStudioControlsUI();
    if (state.previewList.length > 0 && state.previewIdx >= 0) renderPreviewSnapshot(state.previewList, state.previewIdx);
  }

  function toggleAutoBubbleStyle(val) {
    state.autoBubbleStyle = val !== undefined ? Boolean(val) : !state.autoBubbleStyle;
    saveStagePrefs();
    syncStudioControlsUI();
    if (state.previewList.length > 0 && state.previewIdx >= 0) renderPreviewSnapshot(state.previewList, state.previewIdx);
  }

  function toggleShowSpeakerBadge(val) {
    state.showSpeakerBadge = val !== undefined ? Boolean(val) : !state.showSpeakerBadge;
    const msg = findActivePreviewMsg();
    if (msg && api() && typeof api().updateMessageStageProps === 'function') {
      api().updateMessageStageProps(msg.id, { showSpeakerTag: state.showSpeakerBadge });
      msg.showSpeakerTag = state.showSpeakerBadge;
    }
    saveStagePrefs();
    syncStudioControlsUI();
    if (state.previewList.length > 0 && state.previewIdx >= 0) renderPreviewSnapshot(state.previewList, state.previewIdx);
  }

  function toggleMultiBubbleMode(val) {
    state.multiBubbleMode = val !== undefined ? Boolean(val) : !state.multiBubbleMode;
    saveStagePrefs();
    applyBackgroundVisuals();
    if (state.previewList.length > 0 && state.previewIdx >= 0) renderPreviewSnapshot(state.previewList, state.previewIdx);
  }

  function toggleAutoClearFxOnNext(val) {
    state.autoClearFxOnNext = val !== undefined ? Boolean(val) : !state.autoClearFxOnNext;
    saveStagePrefs();
    syncStudioControlsUI();
  }

  function toggleDimListeners(val) {
    state.dimInactiveListeners = val !== undefined ? Boolean(val) : !state.dimInactiveListeners;
    saveStagePrefs();
    applyBackgroundVisuals();
  }

  function setActiveSlotMotion(patch = {}) {
    const side = state.selectedSlot || 'left';
    const tf = state.slotTransforms[side] || defaultTransform();
    if (patch.anim !== undefined) tf.motionAnim = patch.anim || 'none';
    if (patch.dxPx !== undefined) tf.motionDx = Math.max(0, Math.min(80, Number(patch.dxPx) || 0));
    if (patch.dyPx !== undefined) tf.motionDy = Math.max(0, Math.min(60, Number(patch.dyPx) || 0));
    if (patch.speedSec !== undefined) tf.motionSpd = Math.max(0.4, Math.min(5, Number(patch.speedSec) || 2.2));
    state.slotTransforms[side] = tf;
    const slotEl = getEl(side === 'left' ? 'stageSlotLeft' : (side === 'right' ? 'stageSlotRight' : 'stageSlotCenter'));
    applySlotTransformStyles(slotEl, side);
    syncSlotControlsUI();
    saveStagePrefs();
  }

  function adjustSysSpotlightScale(deltaOrVal, isAbsolute = false) {
    const next = isAbsolute ? Number(deltaOrVal) : (Number(state.sysScale || 0.88) + Number(deltaOrVal));
    state.sysScale = Math.max(0.65, Math.min(1.08, Math.round(next * 100) / 100));
    applyBackgroundVisuals();
    saveStagePrefs();
  }

  function nudgeSysSpotlight(dxPx, dyPx) {
    state.sysX = Math.max(-130, Math.min(130, Math.round((Number(state.sysX) || 0) + dxPx)));
    state.sysY = Math.max(-180, Math.min(180, Math.round((Number(state.sysY) || 0) + dyPx)));
    applyBackgroundVisuals();
    saveStagePrefs();
  }

  function resetSysTransform() {
    state.sysX = 0;
    state.sysY = 0;
    state.sysScale = 0.88;
    applyBackgroundVisuals();
    saveStagePrefs();
    if (api() && typeof api().showToast === 'function') api().showToast('↺ System Card centered & reset');
  }

  function nudgeActiveSlot(dxPct, dyPct) {
    const side = state.selectedSlot || 'left';
    const tf = state.slotTransforms[side] || defaultTransform();
    tf.xPct = Math.max(-75, Math.min(75, Math.round((tf.xPct || 0) + dxPct)));
    tf.yPct = Math.max(-40, Math.min(40, Math.round((tf.yPct || 0) + dyPct)));
    state.slotTransforms[side] = tf;
    renderSlot(side);
    syncSlotControlsUI();
    saveStagePrefs();
  }

  function adjustBubbleScale(deltaOrVal, isAbsolute = false) {
    const next = isAbsolute ? Number(deltaOrVal) : (Number(state.bubbleScale || 1.0) + Number(deltaOrVal));
    state.bubbleScale = Math.max(0.70, Math.min(1.30, Math.round(next * 100) / 100));
    applyBackgroundVisuals();
    saveStagePrefs();
  }

  function adjustCharScale(deltaOrVal, isAbsolute = false) {
    const next = isAbsolute ? Number(deltaOrVal) : (Number(state.charScale || 1.0) + Number(deltaOrVal));
    state.charScale = Math.max(0.75, Math.min(1.25, Math.round(next * 100) / 100));
    ['left', 'right', 'center'].forEach(renderSlot);
    applyBackgroundVisuals();
    saveStagePrefs();
  }

  // --- Full Stage Cast Add / Select / Pose / Swap / Edit Body / Delete ---
  function syncCastInspectorLists() {
    const charSel = getEl('stageSlotCharSelect');
    const poseSel = getEl('stageSlotPoseSelect');
    const side = state.selectedSlot || 'left';
    const slotInfo = state.slots[side];
    const chars = (api() && typeof api().getCharacters === 'function') ? (api().getCharacters() || []) : [];

    if (charSel) {
      const curCharId = slotInfo ? slotInfo.charId : '';
      charSel.innerHTML = `<option value="">— Empty Slot —</option>` + chars.map(c =>
        `<option value="${esc(c.id)}" ${c.id === curCharId ? 'selected' : ''}>${esc(c.name)} (${c.side})</option>`
      ).join('');
    }
    if (poseSel) {
      const slotChar = slotInfo ? resolveCharacter(slotInfo.charId) : null;
      const entries = getCharacterPoseEntries(slotChar);
      poseSel.innerHTML = entries.map(e =>
        `<option value="${esc(e.key)}">${esc(e.icon)} ${esc(e.label)}</option>`
      ).join('');
      const targetPose = (slotInfo && slotInfo.expr) ? String(slotInfo.expr).toLowerCase() : 'normal';
      if (!entries.some(e => e.key === targetPose)) {
        poseSel.innerHTML += `<option value="${esc(targetPose)}">✨ ${esc(targetPose)}</option>`;
      }
      poseSel.value = targetPose;
    }
    const povSel = getEl('stagePovCharSelect');
    if (povSel) {
      const povChar = getPovCharacter();
      const curPovId = state.povCharId || (povChar && povChar.id) || '';
      povSel.innerHTML = chars.map(c =>
        `<option value="${esc(c.id)}" ${c.id === curPovId ? 'selected' : ''}>👁️ POV: ${esc(c.name)}</option>`
      ).join('');
    }
  }

  function syncPinnedSlotsFromCurrent() {
    state.pinnedSlots = {
      left: state.slots.left ? { ...state.slots.left } : null,
      right: state.slots.right ? { ...state.slots.right } : null,
      center: state.slots.center ? { ...state.slots.center } : null
    };
    saveStagePrefs();
  }

  function setSlotCharacter(charId) {
    const side = state.selectedSlot || 'left';
    if (!charId) {
      removeSlotCharacter(side);
      return;
    }
    const poseSel = getEl('stageSlotPoseSelect');
    const pose = (poseSel && poseSel.value) || 'normal';
    enterCharacter(charId, side, 'fade', pose);
    syncPinnedSlotsFromCurrent();
  }

  function setSlotPose(poseKey) {
    const side = state.selectedSlot || 'left';
    const info = state.slots[side];
    if (!info) return;
    info.expr = String(poseKey || 'normal').toLowerCase();
    renderSlot(side);
    syncSlotControlsUI();
    syncPinnedSlotsFromCurrent();
  }

  function swapLeftRightSlots() {
    const tmpSlot = state.slots.left ? { ...state.slots.left } : null;
    state.slots.left = state.slots.right ? { ...state.slots.right } : null;
    state.slots.right = tmpSlot;
    renderSlot('left');
    renderSlot('right');
    syncCastInspectorLists();
    syncSlotControlsUI();
    syncPinnedSlotsFromCurrent();
    if (api() && typeof api().showToast === 'function') api().showToast('🔄 Swapped Left & Right characters!');
  }

  function createAndAddStageCharacter() {
    const nameInp = getEl('stageNewCharName');
    const sideSel = getEl('stageNewCharSide');
    const charName = String((nameInp && nameInp.value) || '').trim();
    const rawSide = sideSel ? sideSel.value : 'left';
    const targetSide = ['left', 'right', 'center'].includes(rawSide) ? rawSide : 'left';
    if (!api() || typeof api().createCharacterQuick !== 'function') return;

    const newChar = api().createCharacterQuick({ name: charName, side: targetSide === 'right' ? 'right' : 'left' });
    if (nameInp) nameInp.value = '';
    if (newChar && newChar.id) {
      state.selectedSlot = targetSide;
      enterCharacter(newChar.id, targetSide, 'fade', 'normal');
      syncPinnedSlotsFromCurrent();
      syncCastInspectorLists();
      if (window.ChatHubCutout && typeof window.ChatHubCutout.openModal === 'function') {
        window.ChatHubCutout.openModal(newChar.id, 'normal');
      }
    }
  }

  function deleteCharacterFromCast() {
    const side = state.selectedSlot || 'left';
    const info = state.slots[side];
    const chars = (api() && typeof api().getCharacters === 'function') ? (api().getCharacters() || []) : [];
    const charSelVal = getEl('stageSlotCharSelect')?.value;
    const targetId = (info && info.charId) || charSelVal || '';
    const ch = chars.find(c => c.id === targetId);
    if (!ch) {
      if (api() && typeof api().showToast === 'function') api().showToast('💡 Select a character in the slot first');
      return;
    }
    if (chars.length <= 1) {
      if (api() && typeof api().showToast === 'function') api().showToast('⚠️ Keep at least 1 character in Cast');
      return;
    }
    if (api() && typeof api().deleteCharacterById === 'function') {
      exitCharacter(ch.id);
      syncPinnedSlotsFromCurrent();
      api().deleteCharacterById(ch.id);
      syncCastInspectorLists();
      syncSlotControlsUI();
    }
  }

  function selectSlotForEdit(side) {
    if (!['left', 'right', 'center'].includes(side)) return;
    state.selectedSlot = side;
    ['left', 'right', 'center'].forEach(renderSlot);
    syncCastInspectorLists();
    syncSlotControlsUI();
  }

  function setActiveSlotScale(scaleVal) {
    const side = state.selectedSlot || 'left';
    const tf = state.slotTransforms[side] || defaultTransform();
    tf.scale = Math.max(0.45, Math.min(1.75, Math.round(Number(scaleVal) * 100) / 100));
    state.slotTransforms[side] = tf;
    renderSlot(side);
    syncSlotControlsUI();
    saveStagePrefs();
  }

  function flipSlot(side) {
    const tf = state.slotTransforms[side] || defaultTransform();
    tf.flip = !tf.flip;
    state.slotTransforms[side] = tf;
    renderSlot(side);
    saveStagePrefs();
  }

  function flipActiveSlot() { flipSlot(state.selectedSlot || 'left'); }

  function resetSlotTransform(side) {
    state.slotTransforms[side] = defaultTransform();
    renderSlot(side);
    syncSlotControlsUI();
    saveStagePrefs();
  }

  function resetActiveSlotTransform() { resetSlotTransform(state.selectedSlot || 'left'); }

  function removeSlotCharacter(side = null) {
    const targetSide = side || state.selectedSlot || 'left';
    state.slots[targetSide] = null;
    if (state.activeSpeakerSide === targetSide) state.activeSpeakerSide = null;
    renderSlot(targetSide);
    syncCastInspectorLists();
    syncSlotControlsUI();
    syncPinnedSlotsFromCurrent();
    if (api() && typeof api().showToast === 'function') api().showToast(`🚫 Cleared ${targetSide} slot`);
  }

  function deleteActiveSlotCutout() {
    const side = state.selectedSlot || 'left';
    const slotInfo = state.slots[side];
    const ch = slotInfo ? resolveCharacter(slotInfo.charId) : null;
    if (!ch || !api() || typeof api().setCharacterStageSprite !== 'function') return;
    const pose = (slotInfo && slotInfo.expr) || 'normal';
    api().setCharacterStageSprite(ch.id, pose, '');
    if (ch.stageSprites && Object.keys(ch.stageSprites).length > 0 && pose === 'normal') {
      Object.keys(ch.stageSprites).forEach(k => api().setCharacterStageSprite(ch.id, k, ''));
    }
    renderSlot(side);
  }

  function openCutoutForSlot(side) {
    const slotInfo = state.slots[side];
    const chars = (api() && typeof api().getCharacters === 'function') ? (api().getCharacters() || []) : [];
    const charSelVal = getEl('stageSlotCharSelect')?.value;
    let ch = slotInfo ? resolveCharacter(slotInfo.charId) : (charSelVal ? resolveCharacter(charSelVal) : null);
    if (!ch) ch = side === 'right' ? (getPovCharacter() || chars[0]) : (chars.find(c => c.side === 'left') || chars[0]);
    if (!ch) return;
    if (window.ChatHubCutout && typeof window.ChatHubCutout.openModal === 'function') {
      window.ChatHubCutout.openModal(ch.id, (slotInfo && slotInfo.expr) || 'normal');
    }
  }

  function openCutoutForActiveSlot() { openCutoutForSlot(state.selectedSlot || 'left'); }

  function assignStarterPose(side, kind = 'girl') {
    const pack = STAGE_STARTER_CUTOUTS[kind] || STAGE_STARTER_CUTOUTS.girl;
    const chars = (api() && typeof api().getCharacters === 'function') ? (api().getCharacters() || []) : [];
    let ch = state.slots[side] ? resolveCharacter(state.slots[side].charId) : null;
    if (!ch) ch = side === 'right' ? (getPovCharacter() || chars[0]) : (chars.find(c => !getPovCharacter() || c.id !== getPovCharacter().id) || chars[0]);
    if (!ch || !api() || typeof api().setCharacterStageSprite !== 'function') return;
    const prop = (kind === 'kenji') ? 'chibi' : 'fullbody';
    const keys = Object.keys(pack);
    keys.forEach((poseKey, idx) => {
      api().setCharacterStageSprite(ch.id, poseKey, pack[poseKey], {
        proportionMode: prop,
        alsoCircle: true,
        alsoMainAvatar: idx === 0 && poseKey === 'normal'
      });
    });
    enterCharacter(ch.id, side, 'fade', 'normal');
    syncPinnedSlotsFromCurrent();
  }

  function loadStarterStageDemo() {
    assignStarterPose('left', 'girl');
    assignStarterPose('right', 'boy');
    if (api() && typeof api().showToast === 'function') api().showToast('✨ Starter Full-Body Duo loaded onto Stage!');
  }

  function assignStarterToActiveSlot() {
    const side = state.selectedSlot || 'left';
    const selKind = getEl('stageStarterKindSel')?.value || 'auto';
    const kind = (selKind && selKind !== 'auto') ? selKind : (side === 'right' ? 'boy' : 'girl');
    assignStarterPose(side, kind);
    if (api() && typeof api().showToast === 'function') {
      api().showToast(`✨ Added ${kind.toUpperCase()} cutout + Circle DP to ${side.toUpperCase()} slot!`);
    }
  }

  function renderCastPoseThumbs() {
    const host = getEl('stageSlotPoseThumbs');
    if (!host) return;
    const side = state.selectedSlot || 'left';
    const slotInfo = state.slots[side];
    const ch = slotInfo ? resolveCharacter(slotInfo.charId) : null;
    if (!ch) {
      host.innerHTML = '';
      return;
    }
    const curPose = String((slotInfo && slotInfo.expr) || 'normal').toLowerCase();
    const entries = getCharacterPoseEntries(ch);
    const ss = (ch.stageSprites && typeof ch.stageSprites === 'object') ? ch.stageSprites : {};
    host.innerHTML = entries.map(e => {
      const p = e.key;
      const src = ss[p] || '';
      const act = curPose === p ? 'is-active' : '';
      return `
        <button type="button" class="stage-pose-thumb-chip ${act}" onclick="window.ChatHubStage && window.ChatHubStage.setSlotPose('${esc(p)}')" ondblclick="window.ChatHubCutout && window.ChatHubCutout.openModal('${esc(ch.id)}','${esc(p)}')" title="${esc(e.icon)} ${esc(e.label)} (double-tap to edit cutout)">
          ${src ? `<img src="${esc(src)}" alt="${esc(p)}">` : `<div class="stage-pose-thumb-empty">${esc(e.icon)}</div>`}
          <span>${esc(e.label)}</span>
        </button>
      `;
    }).join('');
  }

  function syncSlotControlsUI() {
    const side = state.selectedSlot || 'left';
    document.querySelectorAll('[data-select-slot]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.selectSlot === side);
    });
    const infoEl = getEl('stageActiveSlotInfo');
    const slotInfo = state.slots[side];
    const ch = slotInfo ? resolveCharacter(slotInfo.charId) : null;
    if (infoEl) {
      infoEl.textContent = ch ? `Active ${side.toUpperCase()}: ${ch.name}` : `Active ${side.toUpperCase()} slot (empty)`;
    }
    const tf = state.slotTransforms[side] || defaultTransform();
    const sInp = getEl('stageSlotScaleSlider');
    const sVal = getEl('stageSlotScaleVal');
    if (sInp) sInp.value = String(Math.round((tf.scale || 1) * 100));
    if (sVal) sVal.textContent = `${Math.round((tf.scale || 1) * 100)}%`;
    const mAnim = getEl('stageSlotMotionAnimSel');
    const mDx = getEl('stageSlotMotionDxSlider');
    const mDxVal = getEl('stageSlotMotionDxVal');
    const mDy = getEl('stageSlotMotionDySlider');
    const mDyVal = getEl('stageSlotMotionDyVal');
    const mSpd = getEl('stageSlotMotionSpdSlider');
    const mSpdVal = getEl('stageSlotMotionSpdVal');
    if (mAnim) mAnim.value = tf.motionAnim || 'none';
    if (mDx) mDx.value = String(tf.motionDx ?? 16);
    if (mDxVal) mDxVal.textContent = `${tf.motionDx ?? 16}px`;
    if (mDy) mDy.value = String(tf.motionDy ?? 10);
    if (mDyVal) mDyVal.textContent = `${tf.motionDy ?? 10}px`;
    if (mSpd) mSpd.value = String(tf.motionSpd ?? 2.2);
    if (mSpdVal) mSpdVal.textContent = `${Number(tf.motionSpd ?? 2.2).toFixed(1)}s`;
    renderCastPoseThumbs();
  }

  function syncActiveBubbleInspectorUI(msg) {
    const tgtLbl = getEl('stageBubbleTargetLabel');
    if (tgtLbl) tgtLbl.textContent = msg ? `Line #${(state.previewIdx >= 0 ? state.previewIdx + 1 : 1)}` : 'Editing Default';

    const lockBtn = getEl('stageDockLockBtn');
    const pillLock = getEl('stagePillLockBtn');
    const isLocked = Boolean(msg && msg.stageLocked);
    if (lockBtn) {
      lockBtn.textContent = isLocked ? '🔒 Locked' : '🔓 Unlock';
      lockBtn.classList.toggle('is-active', isLocked);
    }
    if (pillLock) {
      pillLock.textContent = isLocked ? '🔒' : '🔓';
      pillLock.classList.toggle('is-active', isLocked);
    }

    const pinBtn = getEl('stageDockPinBtn');
    const pillPin = getEl('stagePillPinBtn');
    const isPinned = Boolean(msg && msg.stageFramePin);
    if (pinBtn) {
      pinBtn.textContent = isPinned ? '📌 Pinned in Frame' : '📌 Pin Bubble to Frame';
      pinBtn.classList.toggle('is-active', isPinned);
    }
    if (pillPin) pillPin.classList.toggle('is-active', isPinned);

    const wInp = getEl('stageDockBubbleWidthSlider');
    const wVal = getEl('stageDockBubbleWidthVal');
    if (wInp && wVal) {
      const wPx = msg && msg.stageWidthPx > 90 ? msg.stageWidthPx : 200;
      wInp.value = String(wPx);
      wVal.textContent = (msg && msg.stageWidthPx > 90) ? `${msg.stageWidthPx}px` : 'Auto';
    }
    const fInp = getEl('stageDockBubbleFontSlider');
    const fVal = getEl('stageDockBubbleFontVal');
    if (fInp && fVal) {
      const fPx = msg && msg.stageFontPx > 0 ? msg.stageFontPx : 14;
      fInp.value = String(fPx);
      fVal.textContent = (msg && msg.stageFontPx > 0) ? `${msg.stageFontPx}px` : 'Auto';
    }

    const fillEl = getEl('stageBubbleFillColor');
    const txtEl = getEl('stageBubbleTextColor');
    const brdEl = getEl('stageBubbleBorderColor');
    const c = (msg && msg.stageBubbleColors) ? msg.stageBubbleColors : null;
    if (fillEl) fillEl.value = (c && c.fill && c.fill.startsWith('#')) ? c.fill : '#ffffff';
    if (txtEl) txtEl.value = (c && c.text && c.text.startsWith('#')) ? c.text : '#0f172a';
    if (brdEl) brdEl.value = (c && c.border && c.border.startsWith('#')) ? c.border : '#090d16';

    const preInp = getEl('stageDockPreDelayInp');
    const holdInp = getEl('stageDockHoldDelayInp');
    if (preInp) preInp.value = (msg && msg.preDelayMs > 0) ? String(Number((msg.preDelayMs / 1000).toFixed(2))) : '';
    if (holdInp) holdInp.value = (msg && msg.delayMs > 0) ? String(Number((msg.delayMs / 1000).toFixed(2))) : '';
    syncFxInspectorUI(msg);
  }

  function syncStudioControlsUI() {
    const blurInp = getEl('stageStudioBlurSlider');
    const blurVal = getEl('stageStudioBlurVal');
    const briInp = getEl('stageStudioDarkSlider');
    const briVal = getEl('stageStudioDarkVal');
    const sysInp = getEl('stageStudioSysScaleSlider');
    const sysVal = getEl('stageStudioSysScaleVal');
    const bubInp = getEl('stageStudioBubbleScaleSlider');
    const bubVal = getEl('stageStudioBubbleScaleVal');
    const chrInp = getEl('stageStudioCharScaleSlider');
    const chrVal = getEl('stageStudioCharScaleVal');
    const splitChk = getEl('stageStudioAutoSplitChk');
    const autoBubChk = getEl('stageStudioAutoBubbleChk');
    const spkChk = getEl('stageStudioShowSpeakerChk');
    const multiChk = getEl('stageStudioMultiBubbleChk');
    const fxClrChk = getEl('stageAutoClearFxChk');
    const dimChk = getEl('stageDimListenersChk');
    if (blurInp) blurInp.value = String(state.bgBlur);
    if (blurVal) blurVal.textContent = `${state.bgBlur}px`;
    if (briInp) briInp.value = String(Math.round(state.bgBrightness * 100));
    if (briVal) briVal.textContent = `${Math.round(state.bgBrightness * 100)}%`;
    if (sysInp) sysInp.value = String(Math.round((state.sysScale || 0.88) * 100));
    if (sysVal) sysVal.textContent = `${Math.round((state.sysScale || 0.88) * 100)}%`;
    if (bubInp) bubInp.value = String(Math.round((state.bubbleScale || 1.0) * 100));
    if (bubVal) bubVal.textContent = `${Math.round((state.bubbleScale || 1.0) * 100)}%`;
    if (chrInp) chrInp.value = String(Math.round((state.charScale || 1.0) * 100));
    if (chrVal) chrVal.textContent = `${Math.round((state.charScale || 1.0) * 100)}%`;
    if (splitChk) splitChk.checked = Boolean(state.autoSplitLong);
    if (autoBubChk) autoBubChk.checked = Boolean(state.autoBubbleStyle);
    if (spkChk) spkChk.checked = Boolean(state.showSpeakerBadge);
    if (multiChk) multiChk.checked = Boolean(state.multiBubbleMode);
    if (fxClrChk) fxClrChk.checked = Boolean(state.autoClearFxOnNext);
    if (dimChk) dimChk.checked = state.dimInactiveListeners !== false;

    const activeMsg = findActivePreviewMsg();
    const curStyle = (activeMsg && activeMsg.stageBubbleStyle) || state.bubbleStyle;
    document.querySelectorAll('[data-stage-bstyle]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.stageBstyle === curStyle);
    });
    document.querySelectorAll('[data-stage-mood]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.stageMood === state.mood);
    });

    const povLblInp = getEl('stagePovLabelInput');
    const povSubInp = getEl('stagePovSubInput');
    const povAccInp = getEl('stagePovAccentColor');
    const povRetChk = getEl('stagePovReticleChk');
    if (povLblInp && document.activeElement !== povLblInp) povLblInp.value = state.povLabel || '';
    if (povSubInp && document.activeElement !== povSubInp) povSubInp.value = state.povSubText || '👁️ OPTICAL SYNC • SYSTEM HUD';
    if (povAccInp) povAccInp.value = (state.povAccent && state.povAccent.startsWith('#')) ? state.povAccent : '#00f0ff';
    if (povRetChk) povRetChk.checked = state.povShowReticle !== false;

    const pinPovBtn = getEl('stageSysPinPovBtn');
    if (pinPovBtn) {
      const isSysPinned = Boolean(activeMsg && activeMsg.systemConfig && Number(activeMsg.systemConfig.povKeepLines) >= 99);
      pinPovBtn.classList.toggle('is-active', isSysPinned);
    }

    if (window.ChatHubCanva && typeof window.ChatHubCanva.renderCustomDockPanels === 'function') {
      window.ChatHubCanva.renderCustomDockPanels();
    }
    syncSlotControlsUI();
    syncActiveBubbleInspectorUI(activeMsg);
  }

  function cyclePresetBackground() {
    const curIdx = STAGE_BG_PRESETS.findIndex(p => p.url === state.bgUrl);
    const next = STAGE_BG_PRESETS[(curIdx + 1) % STAGE_BG_PRESETS.length];
    setBackground(next.url, { mood: next.mood });
    if (api() && typeof api().showToast === 'function') api().showToast(`🖼️ Stage Room: ${next.label}`);
  }

  function cycleLightingMood() {
    const moods = ['midnight_blue', 'shadow_violet', 'crimson_danger', 'biolab_cyan', 'warm_room'];
    const next = moods[(moods.indexOf(state.mood) + 1) % moods.length];
    setMood(next);
  }

  function quickToggleStageCharacters() {
    const list = (api() && typeof api().getCharacters === 'function') ? (api().getCharacters() || []) : [];
    if (list.length === 0) return;
    const pov = getPovCharacter();
    const partner = list.find(c => !pov || c.id !== pov.id);
    if (!state.slots.left && partner) enterCharacter(partner.id, 'left', 'slide-left', 'normal');
    else if (!state.slots.right && pov) enterCharacter(pov.id, 'right', 'slide-right', 'normal');
    else if (partner && state.slots.left) exitCharacter(partner.id);
  }

  function saveStagePrefs() {
    try {
      const payload = JSON.stringify({
        bgUrl: state.bgUrl, mood: state.mood, bgBlur: state.bgBlur,
        bgBrightness: state.bgBrightness, bubbleStyle: state.bubbleStyle,
        autoBubbleStyle: state.autoBubbleStyle,
        autoSplitLong: state.autoSplitLong, showSpeakerBadge: state.showSpeakerBadge,
        multiBubbleMode: state.multiBubbleMode, autoClearFxOnNext: state.autoClearFxOnNext,
        dimInactiveListeners: state.dimInactiveListeners, sysScale: state.sysScale,
        sysX: state.sysX, sysY: state.sysY,
        autoInspect: state.autoInspect, mobilePreview: state.mobilePreview,
        bubbleScale: state.bubbleScale, charScale: state.charScale,
        povCharId: state.povCharId, povLabel: state.povLabel,
        povSubText: state.povSubText, povAccent: state.povAccent,
        povShowReticle: state.povShowReticle,
        customBgs: state.customBgs.slice(0, 8),
        slotTransforms: state.slotTransforms,
        fxSlotBoxes: state.fxSlotBoxes,
        pinnedSlots: state.pinnedSlots
      });
      if (window.ChatHubStorage && typeof window.ChatHubStorage.set === 'function') {
        window.ChatHubStorage.set(STAGE_STATE_KEY, payload);
      } else {
        localStorage.setItem(STAGE_STATE_KEY, payload);
      }
    } catch (e) {}
  }

  function loadStagePrefs() {
    try {
      const raw = (window.ChatHubStorage && typeof window.ChatHubStorage.get === 'function')
        ? window.ChatHubStorage.get(STAGE_STATE_KEY)
        : localStorage.getItem(STAGE_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.bgUrl) state.bgUrl = parsed.bgUrl;
        if (parsed.mood) state.mood = parsed.mood;
        if (parsed.bgBlur !== undefined) state.bgBlur = parsed.bgBlur;
        if (parsed.bgBrightness !== undefined) state.bgBrightness = parsed.bgBrightness;
        if (parsed.bubbleStyle && isKnownBubbleStyle(parsed.bubbleStyle)) state.bubbleStyle = parsed.bubbleStyle;
        if (parsed.autoBubbleStyle !== undefined) state.autoBubbleStyle = Boolean(parsed.autoBubbleStyle);
        if (parsed.autoSplitLong !== undefined) state.autoSplitLong = Boolean(parsed.autoSplitLong);
        if (parsed.showSpeakerBadge !== undefined) state.showSpeakerBadge = Boolean(parsed.showSpeakerBadge);
        if (parsed.multiBubbleMode !== undefined) state.multiBubbleMode = Boolean(parsed.multiBubbleMode);
        if (parsed.autoClearFxOnNext !== undefined) state.autoClearFxOnNext = Boolean(parsed.autoClearFxOnNext);
        if (parsed.dimInactiveListeners !== undefined) state.dimInactiveListeners = Boolean(parsed.dimInactiveListeners);
        if (parsed.sysScale !== undefined) state.sysScale = Math.max(0.65, Math.min(1.08, Number(parsed.sysScale)));
        if (parsed.sysX !== undefined) state.sysX = Math.max(-130, Math.min(130, Number(parsed.sysX) || 0));
        if (parsed.sysY !== undefined) state.sysY = Math.max(-180, Math.min(180, Number(parsed.sysY) || 0));
        if (parsed.autoInspect !== undefined) state.autoInspect = Boolean(parsed.autoInspect);
        if (parsed.mobilePreview !== undefined) state.mobilePreview = Boolean(parsed.mobilePreview);
        if (parsed.bubbleScale !== undefined) state.bubbleScale = Math.max(0.7, Math.min(1.30, Number(parsed.bubbleScale)));
        if (parsed.charScale !== undefined) state.charScale = Math.max(0.75, Math.min(1.25, Number(parsed.charScale)));
        if (parsed.povCharId !== undefined) state.povCharId = String(parsed.povCharId || '');
        if (parsed.povLabel !== undefined) state.povLabel = String(parsed.povLabel || '');
        if (parsed.povSubText !== undefined) state.povSubText = String(parsed.povSubText || '👁️ OPTICAL SYNC • SYSTEM HUD');
        if (parsed.povAccent !== undefined) state.povAccent = String(parsed.povAccent || '#00f0ff');
        if (parsed.povShowReticle !== undefined) state.povShowReticle = Boolean(parsed.povShowReticle);
        if (Array.isArray(parsed.customBgs)) state.customBgs = parsed.customBgs.slice(0, 8);
        if (parsed.slotTransforms && typeof parsed.slotTransforms === 'object') {
          state.slotTransforms = {
            left: { ...defaultTransform(), ...(parsed.slotTransforms.left || {}) },
            right: { ...defaultTransform(), ...(parsed.slotTransforms.right || {}) },
            center: { ...defaultTransform(), ...(parsed.slotTransforms.center || {}) }
          };
        }
        if (parsed.fxSlotBoxes && typeof parsed.fxSlotBoxes === 'object') {
          state.fxSlotBoxes = {
            left: { ...defaultFxBox('left'), ...(parsed.fxSlotBoxes.left || {}) },
            center: { ...defaultFxBox('center'), ...(parsed.fxSlotBoxes.center || {}) },
            right: { ...defaultFxBox('right'), ...(parsed.fxSlotBoxes.right || {}) }
          };
        }
        if (parsed.pinnedSlots && typeof parsed.pinnedSlots === 'object') {
          state.pinnedSlots = {
            left: parsed.pinnedSlots.left || null,
            right: parsed.pinnedSlots.right || null,
            center: parsed.pinnedSlots.center || null
          };
          restorePinnedSlotsToStage();
        }
      }
    } catch (e) {}
    refreshPovIdentityDom();
    applyBackgroundVisuals();
    syncCastInspectorLists();
    syncSlotControlsUI();
    applyFxBoxTransforms(findActivePreviewMsg());
    syncFxInspectorUI(findActivePreviewMsg());
    initCanvasInteractions();
  }

  window.ChatHubStage = {
    STAGE_BG_PRESETS,
    STAGE_BUBBLE_STYLES,
    STAGE_STARTER_CUTOUTS,
    state,
    setBackground,
    resetRoomBg,
    deleteCustomBg,
    setPovMode,
    setPovCharacter,
    updatePovConfig,
    getPovCharacter,
    hasDockedPovSystem,
    dockSystemInPov,
    clearPovSysDock,
    consumePovSysDialogueLine,
    togglePinCurrentSystemInPov,
    enterCharacter,
    exitCharacter,
    clearStage,
    restorePinnedSlotsToStage,
    splitStageDialogueParts,
    getActivePreviewMsg: () => findActivePreviewMsg(),
    showDialogue,
    renderAttachedOverlays,
    hideBubble,
    showMangaBanner,
    hideBanner,
    showCharacterFx,
    clearCharacterFx,
    setFxEditSide,
    editFxBox,
    editSlotCharacter,
    toggleFxGuides,
    setFxStyle,
    setFxScale,
    setFxColors,
    toggleFxShowLabel,
    setFxPersistMode,
    clearFxBox,
    resetFxBox,
    updateActiveStickerProps,
    detachOrDeleteActiveSticker,
    toggleAutoClearFxOnNext,
    toggleDimListeners,
    setActiveSlotMotion,
    showEvidenceImage,
    hideEvidence,
    showSystemSpotlight,
    hideSpotlight,
    runQuestAutoActionCountdown,
    runButtonAutoDemo,
    runShopAutoDemo,
    handleDirective,
    renderPreviewSnapshot,
    stepPreviewLine,
    renderPageJumpList,
    togglePageJumpPopover,
    jumpToStagePage,
    moveCurrentStagePageTo,
    moveCurrentStagePageBy,
    moveStagePageById,
    toggleTemplateDrawer,
    refreshTemplateDrawer,
    deleteStagePageById,
    getActiveStepIndex: () => state.previewIdx,
    getActivePreviewMsgId: () => state.activePreviewMsgId,
    editCurrentStageMessage,
    switchStudioTab,
    toggleBgStudio,
    closeBgStudio,
    selectPresetRoom,
    handleCustomBgUpload,
    setCustomBgUrl,
    setBgBlur,
    setBgBrightness,
    setMood,
    setDefaultBubbleStyle,
    applyBubbleStyleAction,
    applyBubbleColors,
    applyCustomColorProp,
    setActiveBubbleWidth,
    setActiveBubbleFontPx,
    toggleLockActiveBubble,
    togglePinActiveBubble,
    nudgeActiveBubble,
    deleteActiveBubble,
    resetActiveBubblePos,
    setActiveBubbleTiming,
    toggleAutoBubbleStyle,
    toggleAutoSplitLong,
    toggleShowSpeakerBadge,
    toggleMultiBubbleMode,
    adjustSysSpotlightScale,
    nudgeSysSpotlight,
    resetSysTransform,
    adjustBubbleScale,
    adjustCharScale,
    syncCastInspectorLists,
    setSlotCharacter,
    setSlotPose,
    swapLeftRightSlots,
    createAndAddStageCharacter,
    deleteCharacterFromCast,
    selectSlotForEdit,
    setActiveSlotScale,
    nudgeActiveSlot,
    flipSlot,
    flipActiveSlot,
    resetSlotTransform,
    resetActiveSlotTransform,
    removeSlotCharacter,
    deleteActiveSlotCutout,
    openCutoutForSlot,
    openCutoutForActiveSlot,
    assignStarterPose,
    assignStarterToActiveSlot,
    loadStarterStageDemo,
    cyclePresetBackground,
    cycleLightingMood,
    quickToggleStageCharacters,
    openContextInspector,
    closeContextInspector,
    renderContextBar,
    handleContextAction,
    toggleAutoInspect,
    toggleMobilePreview,
    loadStagePrefs
  };

  if (typeof document !== 'undefined') {
    const initDockCollapse = () => {
      const dock = getEl('stageStudioDock');
      if (dock && !dock.dataset.collapseBound) {
        dock.dataset.collapseBound = '1';
        dock.addEventListener('click', (e) => {
          const lbl = e.target.closest('.stage-studio-sec-lbl');
          if (!lbl || e.target.closest('button, input, select')) return;
          const card = lbl.closest('.stage-dock-card');
          if (card) card.classList.toggle('is-collapsed');
        });
      }
      loadStagePrefs();
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initDockCollapse);
    } else {
      initDockCollapse();
    }
  }

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('chathub:storage-ready', (ev) => {
      const detail = (ev && ev.detail) || {};
      const dirty = new Set(detail.dirtyKeys || []);
      if (!dirty.has(STAGE_STATE_KEY)) {
        loadStagePrefs();
        const root = getEl('stageSceneRoot');
        if (api() && typeof api().getStageMessages === 'function' && (!root || !root.classList.contains('is-cinema-playing'))) {
          renderPreviewSnapshot(api().getStageMessages());
        }
      }
    });
  }
})();
