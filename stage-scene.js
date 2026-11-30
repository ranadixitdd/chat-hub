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
    }
  };

  const STAGE_BUBBLE_STYLES = [
    'manga_round', 'comic_oval', 'think_cloud', 'sfx_burst',
    'tremble_bubble', 'flash_spikes', 'dark_whisper', 'manga_box',
    'soft_halo', 'vn_glass', 'cyber_hud', 'wa_card'
  ];
  const STAGE_STATE_KEY = 'chathub_stage_state_v2';

  const defaultTransform = () => ({ xPct: 0, yPct: 0, scale: 1.0, flip: false });

  const state = {
    bgUrl: STAGE_BG_PRESETS[0].url,
    bgBlur: 2,
    bgBrightness: 0.62,
    mood: 'midnight_blue',
    customBgs: [],
    povMode: false,
    bubbleStyle: 'manga_round',
    autoBubbleStyle: true,
    autoSplitLong: true,
    showSpeakerBadge: false,
    multiBubbleMode: false,
    sysScale: 0.88,
    sysX: 0,
    sysY: 0,
    bubbleScale: 1.0,
    charScale: 1.0,
    dockOpen: (typeof window !== 'undefined' ? window.innerWidth >= 920 : true),
    activeStudioTab: 'room',
    selectedSlot: 'left',
    slotTransforms: { left: defaultTransform(), right: defaultTransform(), center: defaultTransform() },
    slots: { left: null, right: null, center: null },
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

  function api() { return window.ChatHubStudioApi || null; }
  function getEl(id) { return typeof document !== 'undefined' ? document.getElementById(id) : null; }

  function esc(str) {
    if (api() && typeof api().escapeHtml === 'function') return api().escapeHtml(str);
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function buildBubbleSvgMarkup(styleId, tailSide = 'none') {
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
      const tailSeg = tSide === 'none'
        ? 'L54,102'
        : (tSide === 'left' ? 'L68,104 L42,126 L54,102' : (tSide === 'right' ? 'L166,102 L178,126 L152,102 L54,102' : 'L122,102 L110,126 L98,102 L54,102'));
      return `<svg viewBox="0 0 220 130" preserveAspectRatio="none"><path d="M26,22 L42,14 L58,20 L76,10 L94,18 L112,10 L130,18 L148,12 L166,20 L184,14 L196,24 L208,40 L198,56 L210,72 L196,86 L204,100 L182,100 L166,108 L148,99 L128,108 L110,99 L92,108 L74,100 ${tailSeg} L38,98 L18,102 L24,82 L10,66 L22,50 L12,34 Z" fill="var(--bubble-fill, #ffffff)" stroke="var(--bubble-border, #090d16)" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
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
    const povBtn = getEl('stageQuickPovBtn');
    if (povBtn) povBtn.classList.toggle('is-active', Boolean(state.povMode));
    const multiBtn = getEl('stageQuickMultiBtn');
    if (multiBtn) multiBtn.classList.toggle('is-active', Boolean(state.multiBubbleMode));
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
    return list.find(c => c.side === 'right') || list[0] || null;
  }

  function setPovMode(enabled) {
    state.povMode = Boolean(enabled);
    const povChar = getPovCharacter();
    if (state.povMode && povChar) {
      ['left', 'right', 'center'].forEach(side => {
        if (state.slots[side] && state.slots[side].charId === povChar.id) {
          exitCharacter(povChar.id);
        }
      });
    }
    const povAv = getEl('stagePovAvatar');
    const povName = getEl('stagePovName');
    if (povChar) {
      const avUrl = (povChar.expressions && (povChar.expressions.normal || Object.values(povChar.expressions)[0])) || povChar.avatar || '';
      if (povAv) {
        if (avUrl) povAv.src = avUrl;
        else povAv.removeAttribute('src');
      }
      if (povName) povName.textContent = `${povChar.name || 'MC'}'s POV`;
    }
    applyBackgroundVisuals();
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
  }

  function renderSlot(side) {
    const slotId = side === 'left' ? 'stageSlotLeft' : (side === 'right' ? 'stageSlotRight' : 'stageSlotCenter');
    const phNameId = side === 'left' ? 'stagePhNameLeft' : (side === 'right' ? 'stagePhNameRight' : 'stagePhNameCenter');
    const hudLblId = side === 'left' ? 'stageCharHudLabelLeft' : (side === 'right' ? 'stageCharHudLabelRight' : 'stageCharHudLabelCenter');
    const slotEl = getEl(slotId);
    if (!slotEl) return;

    const info = state.slots[side];
    if (!info) {
      slotEl.classList.remove('is-visible', 'is-speaking', 'is-listening', 'is-fullbody', 'is-bust', 'slot-missing-cutout', 'is-selected', 'stage-anim-enter-left', 'stage-anim-enter-right', 'stage-anim-enter-center', 'stage-anim-enter-fade');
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
        if (img.getAttribute('src') !== sprite.src) img.src = sprite.src;
        img.alt = ch.name || 'Character';
      }
      applySlotTransformStyles(slotEl, side);
    } else {
      slotEl.classList.add('slot-missing-cutout');
      slotEl.classList.remove('is-fullbody', 'is-bust');
      if (img) img.removeAttribute('src');
    }

    slotEl.classList.add('is-visible');
    slotEl.classList.toggle('is-selected', state.selectedSlot === side);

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
    ['left', 'right', 'center'].forEach(renderSlot);
    hideBubble();
    hideBanner();
    hideEvidence();
    hideSpotlight();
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
    if (msg && STAGE_BUBBLE_STYLES.includes(msg.stageBubbleStyle)) return msg.stageBubbleStyle;
    if (isSfxMsg) return 'sfx_burst';
    if (isThought) return 'think_cloud';
    if (state.povMode) {
      return state.bubbleStyle === 'manga_box' ? 'manga_box' : (state.bubbleStyle === 'vn_glass' ? 'vn_glass' : 'cyber_hud');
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
      : 'pos-center';
    if (msg.stageAnchor && msg.stageAnchor !== 'auto') posCls = `pos-${msg.stageAnchor}`;

    const colors = (msg.stageBubbleColors && typeof msg.stageBubbleColors === 'object') ? msg.stageBubbleColors : {};
    const defaultFill = isSfxMsg ? '#fef08a'
      : (chosenStyle === 'dark_whisper' ? '#0f0e28'
        : (chosenStyle === 'vn_glass' ? 'rgba(6,11,26,0.9)'
          : (chosenStyle === 'cyber_hud' ? 'rgba(3,15,34,0.92)' : '#ffffff')));
    const defaultText = (chosenStyle === 'vn_glass' || chosenStyle === 'cyber_hud' || chosenStyle === 'dark_whisper') ? '#f8fafc' : '#0f172a';
    const defaultBorder = chosenStyle === 'cyber_hud' ? '#00f0ff' : (chosenStyle === 'dark_whisper' ? '#8b5cf6' : '#090d16');

    return {
      ch,
      expr,
      isSfxMsg,
      isThought,
      chosenStyle,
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

  function renderMultiBubbleSnapshots(excludeMsgId, primaryPosCls = '') {
    const host = getEl('stageMultiBubblesLayer');
    if (!host) return;
    host.innerHTML = '';
    if (state.frameBubbles.length === 0) return;

    const extras = state.frameBubbles.filter(b => b && b.id !== excludeMsgId && (state.multiBubbleMode || b.pin)).slice(-2);
    const usedPositions = new Set(primaryPosCls ? [primaryPosCls] : []);
    extras.forEach((item, idx) => {
      const m = item.msg;
      const pres = resolveBubblePresentation(m, item.slotSide);
      let effectivePos = pres.posCls;
      if (!m.stagePos && usedPositions.has(effectivePos)) {
        if (effectivePos === 'pos-top-left') effectivePos = 'pos-mid-left';
        else if (effectivePos === 'pos-top-right') effectivePos = 'pos-mid-right';
        else if (effectivePos === 'pos-center') effectivePos = 'pos-mid-center';
        else if (effectivePos === 'pos-mid-center') effectivePos = idx === 0 ? 'pos-mid-left' : 'pos-mid-right';
      }
      usedPositions.add(effectivePos);

      const w = document.createElement('div');
      w.className = `stage-bubble-wrap ${m.stagePos ? 'pos-custom' : effectivePos} is-visible`;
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
        const topPx = Math.max(56, Math.min(rootH - 130, Math.round(rootH * (anch.headTopPct / 100)) - 76 - idx * 44));
        w.style.left = `${anch.leftPct.toFixed(1)}%`;
        w.style.top = `${topPx}px`;
        w.style.right = 'auto';
        w.style.bottom = 'auto';
      }
      const speakerCls = pres.showSpeakerTag ? ' show-speaker-tag' : '';
      const tailSide = (item.slotSide && !state.povMode) ? item.slotSide : 'none';
      const svgBg = buildBubbleSvgMarkup(pres.chosenStyle, tailSide);
      const hasSvgTailCls = (svgBg && ['manga_round', 'comic_oval', 'soft_halo'].includes(pres.chosenStyle)) ? ' has-svg-tail' : '';
      const styleAttr = [
        pres.widthPx > 90 ? `width:${pres.widthPx}px` : '',
        pres.fontPx > 0 ? `--bubble-font-px:${pres.fontPx}px` : ''
      ].filter(Boolean).join(';');
      w.innerHTML = `
        <div class="stage-bubble-box bstyle-${pres.chosenStyle} style-${pres.expr}${pres.isThought ? ' is-thought' : ''}${speakerCls}${hasSvgTailCls}" ${styleAttr ? `style="${styleAttr}"` : ''}>
          <div class="stage-bubble-svg-bg">${svgBg}</div>
          <div class="stage-bubble-content">
            <div class="stage-bubble-header">
              <div class="stage-bubble-meta-left">
                <span class="stage-speaker-pill" style="background:${esc((pres.ch && pres.ch.color) || '#0284c7')}">${esc((pres.ch && pres.ch.name) || 'Speaker')}</span>
              </div>
            </div>
            <div class="stage-bubble-text">${esc(m.text || '')}</div>
          </div>
        </div>
      `;
      w.onclick = (e) => {
        e.stopPropagation();
        const root = getEl('stageSceneRoot');
        if (root && root.classList.contains('is-cinema-playing')) return;
        const steppables = (state.previewList || []).filter(x => ['text', 'divider', 'system', 'quest', 'sfx'].includes(x.type));
        const jumpIdx = steppables.findIndex(x => x.id === m.id);
        if (jumpIdx >= 0) renderPreviewSnapshot(state.previewList, jumpIdx);
        switchStudioTab('bubble');
      };
      host.appendChild(w);
    });
  }

  function showDialogue(msg, opts = {}) {
    if (!msg) return;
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
      const keptPins = state.frameBubbles.filter(b => b.pin && b.id !== msg.id);
      keptPins.push({ id: msg.id, msg, slotSide, slotKey, pin: Boolean(msg.stageFramePin) });
      state.frameBubbles = keptPins.slice(-3);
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
    renderMultiBubbleSnapshots(msg.id, msg.stagePos ? '' : posCls);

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
    const hasSvgTailCls = (svgMarkup && ['manga_round', 'comic_oval', 'soft_halo'].includes(pres.chosenStyle)) ? ' has-svg-tail' : '';
    wrap.className = `stage-bubble-wrap ${posCls} is-visible has-selection`;
    box.className = `stage-bubble-box bstyle-${pres.chosenStyle} style-${expr}${pres.isThought ? ' is-thought' : ''}${speakerCls}${lockCls}${hasSvgTailCls}`;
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
      const topPx = Math.max(54, Math.min(rootH - 135, headTopPx - bubH - 18));
      wrap.style.left = `${anch.leftPct.toFixed(1)}%`;
      wrap.style.top = `${topPx}px`;
      wrap.style.right = 'auto';
      wrap.style.bottom = 'auto';
      wrap.classList.toggle('is-near-top', topPx < 88);
    }

    syncActiveBubbleInspectorUI(msg);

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

      box.addEventListener('pointerdown', (e) => {
        if (root.classList.contains('is-cinema-playing')) return;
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
        startClientX = e.clientX;
        startClientY = e.clientY;
        startCenterXPct = ((wrapRect.left + wrapRect.width / 2 - rootRect.left) / rootRect.width) * 100;
        startCenterYPct = ((wrapRect.top + wrapRect.height / 2 - rootRect.top) / rootRect.height) * 100;
        box.setPointerCapture(e.pointerId);
      });

      box.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startClientX;
        const dy = e.clientY - startClientY;
        if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
        moved = true;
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
      });

      box.addEventListener('pointerup', () => {
        if (!dragging) return;
        dragging = false;
        wrap.classList.remove('is-dragging');
        if (moved && state.activePreviewMsgId && api() && typeof api().updateMessageStageProps === 'function') {
          const xPct = parseFloat(wrap.dataset.dragX);
          const yPct = parseFloat(wrap.dataset.dragY);
          if (!isNaN(xPct) && !isNaN(yPct)) {
            const msg = findActivePreviewMsg();
            if (msg) msg.stagePos = { xPct, yPct };
            api().updateMessageStageProps(state.activePreviewMsgId, { stagePos: { xPct, yPct } });
          }
        }
      });

      if (resizeHandle) {
        resizeHandle.addEventListener('pointerdown', (e) => {
          if (root.classList.contains('is-cinema-playing')) return;
          const msg = findActivePreviewMsg();
          if (msg && msg.stageLocked) return;
          e.stopPropagation();
          resizing = true;
          startClientX = e.clientX;
          startWidth = box.getBoundingClientRect().width || 180;
          resizeHandle.setPointerCapture(e.pointerId);
        });
        resizeHandle.addEventListener('pointermove', (e) => {
          if (!resizing) return;
          const nextW = Math.max(110, Math.min(340, Math.round(startWidth + (e.clientX - startClientX))));
          box.style.width = `${nextW}px`;
          box.dataset.resizeW = String(nextW);
          const wInp = getEl('stageDockBubbleWidthSlider');
          const wVal = getEl('stageDockBubbleWidthVal');
          if (wInp) wInp.value = String(nextW);
          if (wVal) wVal.textContent = `${nextW}px`;
        });
        resizeHandle.addEventListener('pointerup', () => {
          if (!resizing) return;
          resizing = false;
          const nextW = parseInt(box.dataset.resizeW, 10);
          const msg = findActivePreviewMsg();
          if (nextW > 90 && msg && api() && typeof api().updateMessageStageProps === 'function') {
            msg.stageWidthPx = nextW;
            api().updateMessageStageProps(msg.id, { stageWidthPx: nextW });
          }
        });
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
          tf.scale = Math.max(0.65, Math.min(1.40, Math.round((origScale + delta) * 100) / 100));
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

      slotEl.addEventListener('pointerdown', (e) => {
        if (root.classList.contains('is-cinema-playing')) return;
        if (e.target.closest('button')) return;
        selectSlotForEdit(side);
        if (slotEl.classList.contains('slot-missing-cutout')) return;
        draggingSlot = true;
        movedSlot = false;
        sx = e.clientX;
        sy = e.clientY;
        const tf = state.slotTransforms[side] || defaultTransform();
        origXPct = tf.xPct || 0;
        origYPct = tf.yPct || 0;
        slotEl.setPointerCapture(e.pointerId);
      });

      slotEl.addEventListener('pointermove', (e) => {
        if (!draggingSlot) return;
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) movedSlot = true;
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
      });

      slotEl.addEventListener('pointerup', () => {
        if (!draggingSlot) return;
        draggingSlot = false;
        if (movedSlot) saveStagePrefs();
      });
    });

    const sysSlot = getEl('stageSpotlightSlot');
    if (sysSlot && root) {
      let draggingSys = false, sysStartX = 0, sysStartY = 0, origSysX = 0, origSysY = 0;
      sysSlot.addEventListener('pointerdown', (e) => {
        if (root.classList.contains('is-cinema-playing')) return;
        if (e.target.closest('button, input, select, .msw-action-btn, .msw-shop-buy-btn, .msw-inv-slot, .choice-option-btn, [data-shop-inspect-idx]')) return;
        draggingSys = true;
        sysStartX = e.clientX;
        sysStartY = e.clientY;
        origSysX = Number(state.sysX) || 0;
        origSysY = Number(state.sysY) || 0;
        sysSlot.classList.add('is-dragging-sys');
        sysSlot.setPointerCapture(e.pointerId);
      });
      sysSlot.addEventListener('pointermove', (e) => {
        if (!draggingSys) return;
        state.sysX = Math.max(-130, Math.min(130, Math.round(origSysX + (e.clientX - sysStartX))));
        state.sysY = Math.max(-180, Math.min(180, Math.round(origSysY + (e.clientY - sysStartY))));
        applyBackgroundVisuals();
      });
      const endSysDrag = () => {
        if (!draggingSys) return;
        draggingSys = false;
        sysSlot.classList.remove('is-dragging-sys');
        saveStagePrefs();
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

  function showCharacterFx(msg) {
    if (!msg) return;
    if (msg.type === 'sfx') {
      showDialogue(msg);
      return;
    }
    const ch = resolveCharacter(msg.charId);
    const slotSide = (ch && ['left', 'right', 'center'].find(s => state.slots[s] && state.slots[s].charId === ch.id)) || (ch && ch.side === 'right' ? 'right' : 'left');
    const slotId = slotSide === 'left' ? 'stageSlotLeft' : (slotSide === 'right' ? 'stageSlotRight' : 'stageSlotCenter');
    const slotEl = getEl(slotId);
    if (slotEl) {
      const fx = slotEl.querySelector('.stage-char-fx-pop');
      if (fx) {
        if (state.fxTimer) clearTimeout(state.fxTimer);
        if (msg.type === 'sticker' && msg.stickerData) {
          const stk = msg.stickerData;
          if (stk.imageUrl || stk.data || stk.url) {
            fx.innerHTML = `<div class="stage-sticker-card" style="background:${esc(stk.bg || '#0f172a')};"><img src="${esc(stk.imageUrl || stk.data || stk.url)}" style="width:58px;height:58px;object-fit:contain;border-radius:8px;"><span class="lbl" style="color:#f8fafc;">${esc(stk.label || '')}</span></div>`;
          } else {
            fx.innerHTML = `<div class="stage-sticker-card" style="background:${esc(stk.bg || '#fef08a')};"><span class="emoji">${esc(stk.emoji || '⚡')}</span><span class="lbl">${esc(stk.label || '')}</span></div>`;
          }
        }
        state.fxTimer = setTimeout(() => { fx.innerHTML = ''; }, 1700);
      }
    }
  }

  function showEvidenceImage(url) {
    const ov = getEl('stageEvidenceOverlay');
    const img = getEl('stageEvidenceImg');
    if (!ov || !img || !url) return;
    img.src = url;
    ov.classList.add('is-visible');
  }

  function hideEvidence() {
    const ov = getEl('stageEvidenceOverlay');
    if (ov) ov.classList.remove('is-visible');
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
      const waitSec = Math.max(1, Math.min(30, Math.round(Number(opts.waitSec) || 4)));
      let rem = waitSec;
      const pill = getEl('stageSpotlightStatusPill');
      const targetBtnIdx = rpgCfg.autoAction === 'fail' ? (Number(rpgCfg.failBtnIndex) || 1) : (Number(rpgCfg.passBtnIndex) || 0);
      const btns = cardEl.querySelectorAll('.msw-action-btn');
      const targetBtn = btns[targetBtnIdx] || btns[0];

      let settled = false;
      const finish = (autoTriggered) => {
        if (settled) return;
        settled = true;
        clearSpotlightCountdown();
        resolve({ autoTriggered });
      };

      cardEl.addEventListener('click', (e) => {
        if (e.target && e.target.closest('.msw-action-btn')) {
          if (pill) pill.textContent = '✔ Option selected — processing...';
          setTimeout(() => finish(false), 380);
        }
      });

      const updatePill = () => {
        if (!pill) return;
        const actionWord = rpgCfg.autoAction === 'fail' ? 'Auto-Penalty' : 'Auto-Accept';
        pill.textContent = rem > 0 ? `⏳ System ${actionWord} in ${rem}s (or tap option)` : `⚡ Executing ${actionWord}...`;
      };
      updatePill();

      state.spotlightInterval = setInterval(() => {
        rem--;
        if (rem <= 0) {
          clearInterval(state.spotlightInterval);
          state.spotlightInterval = null;
          if (!rpgCfg.resolvedOutcome && targetBtn) targetBtn.click();
          finish(true);
        } else {
          updatePill();
        }
      }, 1000);

      state.spotlightAutoTimer = setTimeout(() => {
        if (!settled) {
          if (!rpgCfg.resolvedOutcome && targetBtn) targetBtn.click();
          finish(true);
        }
      }, (waitSec + 1) * 1000);
    });
  }

  function handleDirective(msg) {
    if (!msg) return;
    if (msg.type === 'stage_bg') {
      setBackground(msg.bgTarget || msg.text || 'dark_room', { mood: msg.mood, blur: msg.blur, brightness: msg.brightness });
    } else if (msg.type === 'stage_enter') {
      enterCharacter(msg.charName || msg.charId, msg.side || 'left', msg.anim || 'auto', msg.expr || 'normal');
    } else if (msg.type === 'stage_exit') {
      exitCharacter(msg.charName || msg.charId);
    } else if (msg.type === 'stage_pov') {
      setPovMode(Boolean(msg.povEnabled));
    } else if (msg.type === 'stage_bubble' && msg.bubbleStyle) {
      setDefaultBubbleStyle(msg.bubbleStyle);
    }
  }

  function resetStageContainerScroll() {
    const pw = getEl('phoneWrapper');
    const root = getEl('stageSceneRoot');
    if (pw && pw.scrollTop) pw.scrollTop = 0;
    if (root && root.scrollTop) root.scrollTop = 0;
  }

  function isStageSteppable(m) {
    return Boolean(m && ['text', 'divider', 'system', 'quest', 'sfx', 'syswindow', 'choice'].includes(m.type));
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
      if (lblEl) lblEl.textContent = '0 / 0';
      const hint = getEl('stageEmptyHint');
      if (hint) hint.style.display = 'block';
      const list = (api() && typeof api().getCharacters === 'function') ? (api().getCharacters() || []) : [];
      const pov = getPovCharacter();
      const partner = list.find(c => !pov || c.id !== pov.id);
      if (pov) enterCharacter(pov.id, partner ? 'right' : 'center', 'fade', 'normal');
      if (partner) enterCharacter(partner.id, 'left', 'fade', 'normal');
      syncCastInspectorLists();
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
    if (lblEl) lblEl.textContent = `${state.previewIdx + 1} / ${steppables.length}`;

    for (let i = 0; i <= cutoffPos; i++) {
      const m = allList[i];
      if (m.type.startsWith('stage_')) {
        handleDirective(m);
        if (m.type === 'stage_bg') state.frameBubbles = [];
      } else if (m.type === 'divider' || m.type === 'system' || m.type === 'quest' || m.type === 'app_switch') {
        state.frameBubbles = [];
      } else if (i < cutoffPos && (m.type === 'text' || m.type === 'sfx') && (state.multiBubbleMode || m.stageFramePin)) {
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

    if (activeStepMsg.type === 'text' || activeStepMsg.type === 'sfx') {
      const previewParts = activeStepMsg.type === 'sfx' ? [activeStepMsg.text || ''] : splitStageDialogueParts(activeStepMsg.text || '');
      showDialogue(activeStepMsg, {
        overrideText: previewParts[0],
        partLabel: previewParts.length > 1 ? `1/${previewParts.length}` : ''
      });
    } else if (activeStepMsg.type === 'divider' || activeStepMsg.type === 'system' || activeStepMsg.type === 'quest') {
      showMangaBanner(activeStepMsg.text || '', activeStepMsg.type === 'quest' ? 'quest' : 'blue', 0);
      syncActiveBubbleInspectorUI(activeStepMsg);
    } else if (activeStepMsg.type === 'syswindow' || activeStepMsg.type === 'choice') {
      if (api() && typeof api().buildStageSpotlightCard === 'function') {
        const cardEl = api().buildStageSpotlightCard(activeStepMsg);
        if (cardEl) showSystemSpotlight(cardEl, { isStage: true });
      }
      syncActiveBubbleInspectorUI(activeStepMsg);
    }
    syncCastInspectorLists();
  }

  function stepPreviewLine(delta) {
    const steppables = (state.previewList || []).filter(isStageSteppable);
    if (steppables.length === 0) return;
    const nextIdx = (state.previewIdx + delta + steppables.length) % steppables.length;
    renderPreviewSnapshot(state.previewList, nextIdx);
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

  function setDefaultBubbleStyle(styleId) {
    if (!STAGE_BUBBLE_STYLES.includes(styleId)) return;
    state.bubbleStyle = styleId;
    saveStagePrefs();
    syncStudioControlsUI();
    if (state.previewList.length > 0 && state.previewIdx >= 0) renderPreviewSnapshot(state.previewList, state.previewIdx);
  }

  function findActivePreviewMsg() {
    if (!state.activePreviewMsgId) return null;
    return (state.previewList || []).find(m => m && m.id === state.activePreviewMsgId) || null;
  }

  function applyBubbleStyleAction(styleId) {
    if (!STAGE_BUBBLE_STYLES.includes(styleId)) return;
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
      poseSel.value = (slotInfo && slotInfo.expr) ? slotInfo.expr : 'normal';
    }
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
  }

  function setSlotPose(poseKey) {
    const side = state.selectedSlot || 'left';
    const info = state.slots[side];
    if (!info) return;
    info.expr = String(poseKey || 'normal').toLowerCase();
    renderSlot(side);
    syncSlotControlsUI();
  }

  function swapLeftRightSlots() {
    const tmpSlot = state.slots.left ? { ...state.slots.left } : null;
    state.slots.left = state.slots.right ? { ...state.slots.right } : null;
    state.slots.right = tmpSlot;
    renderSlot('left');
    renderSlot('right');
    syncCastInspectorLists();
    syncSlotControlsUI();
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
    tf.scale = Math.max(0.70, Math.min(1.35, Math.round(Number(scaleVal) * 100) / 100));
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
    Object.keys(pack).forEach(poseKey => {
      api().setCharacterStageSprite(ch.id, poseKey, pack[poseKey]);
    });
    enterCharacter(ch.id, side, 'fade', 'normal');
  }

  function loadStarterStageDemo() {
    assignStarterPose('left', 'girl');
    assignStarterPose('right', 'boy');
    if (api() && typeof api().showToast === 'function') api().showToast('✨ Starter Full-Body Duo loaded onto Stage!');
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

    const activeMsg = findActivePreviewMsg();
    const curStyle = (activeMsg && activeMsg.stageBubbleStyle) || state.bubbleStyle;
    document.querySelectorAll('[data-stage-bstyle]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.stageBstyle === curStyle);
    });
    document.querySelectorAll('[data-stage-mood]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.stageMood === state.mood);
    });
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
        multiBubbleMode: state.multiBubbleMode, sysScale: state.sysScale,
        sysX: state.sysX, sysY: state.sysY,
        bubbleScale: state.bubbleScale, charScale: state.charScale,
        customBgs: state.customBgs.slice(0, 8),
        slotTransforms: state.slotTransforms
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
        if (parsed.bubbleStyle && STAGE_BUBBLE_STYLES.includes(parsed.bubbleStyle)) state.bubbleStyle = parsed.bubbleStyle;
        if (parsed.autoBubbleStyle !== undefined) state.autoBubbleStyle = Boolean(parsed.autoBubbleStyle);
        if (parsed.autoSplitLong !== undefined) state.autoSplitLong = Boolean(parsed.autoSplitLong);
        if (parsed.showSpeakerBadge !== undefined) state.showSpeakerBadge = Boolean(parsed.showSpeakerBadge);
        if (parsed.multiBubbleMode !== undefined) state.multiBubbleMode = Boolean(parsed.multiBubbleMode);
        if (parsed.sysScale !== undefined) state.sysScale = Math.max(0.65, Math.min(1.08, Number(parsed.sysScale)));
        if (parsed.sysX !== undefined) state.sysX = Math.max(-130, Math.min(130, Number(parsed.sysX) || 0));
        if (parsed.sysY !== undefined) state.sysY = Math.max(-180, Math.min(180, Number(parsed.sysY) || 0));
        if (parsed.bubbleScale !== undefined) state.bubbleScale = Math.max(0.7, Math.min(1.30, Number(parsed.bubbleScale)));
        if (parsed.charScale !== undefined) state.charScale = Math.max(0.75, Math.min(1.25, Number(parsed.charScale)));
        if (Array.isArray(parsed.customBgs)) state.customBgs = parsed.customBgs.slice(0, 8);
        if (parsed.slotTransforms && typeof parsed.slotTransforms === 'object') {
          state.slotTransforms = {
            left: { ...defaultTransform(), ...(parsed.slotTransforms.left || {}) },
            right: { ...defaultTransform(), ...(parsed.slotTransforms.right || {}) },
            center: { ...defaultTransform(), ...(parsed.slotTransforms.center || {}) }
          };
        }
      }
    } catch (e) {}
    applyBackgroundVisuals();
    syncCastInspectorLists();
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
    enterCharacter,
    exitCharacter,
    clearStage,
    splitStageDialogueParts,
    showDialogue,
    hideBubble,
    showMangaBanner,
    hideBanner,
    showCharacterFx,
    showEvidenceImage,
    hideEvidence,
    showSystemSpotlight,
    hideSpotlight,
    runQuestAutoActionCountdown,
    handleDirective,
    renderPreviewSnapshot,
    stepPreviewLine,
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
    loadStarterStageDemo,
    cyclePresetBackground,
    cycleLightingMood,
    quickToggleStageCharacters,
    loadStagePrefs
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', loadStagePrefs);
    } else {
      loadStagePrefs();
    }
  }
})();
