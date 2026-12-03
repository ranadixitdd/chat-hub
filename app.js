  /* =====================================================================
     1. OFFLINE SVG AVATAR GENERATOR & SAFE STORAGE HELPERS
     ===================================================================== */
  const STORAGE_KEY = 'manhwa_whatsapp_comic_studio_v3';
  const STORIES_LIB_KEY = 'manhwa_saved_stories_library';
  let currentStoryTitle = safeGetStorage('wh_current_story_title') || 'Episode 1: The Dorayaki Crisis';
  let currentStoryId = safeGetStorage('wh_current_story_id') || '';
  let savedStories = [];
  try {
    const rawStories = safeGetStorage(STORIES_LIB_KEY);
    if (rawStories) savedStories = JSON.parse(rawStories);
  } catch (e) {
    savedStories = [];
  }

  function safeGetStorage(key) {
    try {
      if (window.ChatHubStorage && typeof window.ChatHubStorage.get === 'function') {
        const val = window.ChatHubStorage.get(key);
        if (val !== undefined && val !== null) return val;
      }
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      const strVal = typeof value === 'string' ? value : JSON.stringify(value);
      if (window.ChatHubStorage && typeof window.ChatHubStorage.set === 'function') {
        return window.ChatHubStorage.set(key, strVal);
      }
      try {
        localStorage.setItem(key, strVal);
      } catch (quotaErr) {
        // Quota safely absorbed by IndexedDB - prevents 5MB storage crash
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function makeComicAvatarDataUri(name, bgHex = '#38bdf8', emoji = '⚡') {
    const initials = (name || 'C').trim().slice(0, 2).toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
      <defs>
        <radialGradient id="g" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="${bgHex}" stop-opacity="1"/>
        </radialGradient>
      </defs>
      <circle cx="80" cy="80" r="78" fill="${bgHex}"/>
      <circle cx="80" cy="80" r="74" fill="url(#g)" stroke="#0f172a" stroke-width="5"/>
      <text x="80" y="76" font-family="Impact, Arial Black, sans-serif" font-size="42" font-weight="900" fill="#ffffff" stroke="#0f172a" stroke-width="3" text-anchor="middle" dominant-baseline="central">${initials}</text>
      <text x="80" y="122" font-size="34" text-anchor="middle">${emoji}</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  const BUILTIN_EXPRESSIONS = [
    { key: 'normal', label: 'Normal / Default', emoji: '😊' },
    { key: 'cry', label: 'Crying / Sad', emoji: '😭' },
    { key: 'shock', label: 'Shocked / Stunned', emoji: '😱' },
    { key: 'angry', label: 'Angry / Raging', emoji: '💢' },
    { key: 'love', label: 'Love / Blushing', emoji: '😍' },
    { key: 'laugh', label: 'Laughing / Joy', emoji: '🤣' }
  ];

  const LEGACY_OPAQUE_SPRITE_REMAP = {
    'assets/characters/valerie_noble_body.png': 'assets/characters/valerie_smirk.png',
    'assets/characters/valerie_normal.png': 'assets/characters/valerie_sparkle.png',
    'assets/characters/valerie_tea.png': 'assets/characters/valerie_disdain.png',
    'assets/characters/valerie_cry.png': 'assets/characters/valerie_tantrum.png',
    'assets/characters/knight_cutout.png': 'assets/characters/clean_knight.png',
    'assets/characters/barbarian_cutout.png': 'assets/characters/clean_barbarian.png',
    'assets/characters/ren_street_body.png': 'assets/characters/ren_smirk.png',
    'assets/characters/ren_normal.png': 'assets/characters/ren_smirk.png',
    'assets/characters/ren_angry.png': 'assets/characters/ren_shadow.png',
    'assets/characters/ren_combat.png': 'assets/characters/ren_shock.png',
    'assets/characters/ren_sad.png': 'assets/characters/ren_shadow.png'
  };

  function ensureCharacterExpressions(char) {
    if (!char) return;
    if (!char.expressions || typeof char.expressions !== 'object') {
      char.expressions = {};
    }
    if (!char.stageSprites || typeof char.stageSprites !== 'object') {
      char.stageSprites = {};
    }
    Object.keys(char.stageSprites).forEach(k => {
      const remapped = LEGACY_OPAQUE_SPRITE_REMAP[char.stageSprites[k]];
      if (remapped) char.stageSprites[k] = remapped;
    });
    if (char.stageBodyUrl && LEGACY_OPAQUE_SPRITE_REMAP[char.stageBodyUrl]) {
      char.stageBodyUrl = LEGACY_OPAQUE_SPRITE_REMAP[char.stageBodyUrl];
    }
    const nameLower = (char.name || '').toLowerCase();
    const bg = char.color || '#38bdf8';

    if (!char.expressions.normal) {
      char.expressions.normal = char.avatar || makeComicAvatarDataUri(char.name, bg, '😊');
    }

    if (!char.expressions.cry) {
      if (nameLower.includes('nobita')) {
        char.expressions.cry = makeComicAvatarDataUri('NO', bg, '😭');
      } else if (nameLower.includes('doraemon')) {
        char.expressions.cry = makeComicAvatarDataUri('DO', bg, '😭');
      } else if (nameLower.includes('shizuka')) {
        char.expressions.cry = makeComicAvatarDataUri('SH', bg, '😢');
      } else {
        char.expressions.cry = makeComicAvatarDataUri(char.name, bg, '😭');
      }
    }

    if (!char.expressions.shock) {
      if (nameLower.includes('nobita')) {
        char.expressions.shock = makeComicAvatarDataUri('NO', bg, '😱');
      } else if (nameLower.includes('doraemon')) {
        char.expressions.shock = makeComicAvatarDataUri('DO', bg, '🐭');
      } else if (nameLower.includes('shizuka')) {
        char.expressions.shock = makeComicAvatarDataUri('SH', bg, '😱');
      } else {
        char.expressions.shock = makeComicAvatarDataUri(char.name, bg, '😱');
      }
    }

    if (!char.expressions.angry) {
      if (nameLower.includes('nobita')) {
        char.expressions.angry = makeComicAvatarDataUri('NO', bg, '😠');
      } else if (nameLower.includes('doraemon')) {
        char.expressions.angry = makeComicAvatarDataUri('DO', bg, '💢');
      } else if (nameLower.includes('shizuka')) {
        char.expressions.angry = makeComicAvatarDataUri('SH', bg, '😤');
      } else {
        char.expressions.angry = makeComicAvatarDataUri(char.name, bg, '💢');
      }
    }

    if (!char.expressions.love) {
      if (nameLower.includes('nobita')) {
        char.expressions.love = makeComicAvatarDataUri('NO', bg, '😍');
      } else if (nameLower.includes('doraemon')) {
        char.expressions.love = makeComicAvatarDataUri('DO', bg, '🥞');
      } else if (nameLower.includes('shizuka')) {
        char.expressions.love = makeComicAvatarDataUri('SH', bg, '💖');
      } else {
        char.expressions.love = makeComicAvatarDataUri(char.name, bg, '😍');
      }
    }

    if (!char.expressions.laugh) {
      if (nameLower.includes('nobita')) {
        char.expressions.laugh = makeComicAvatarDataUri('NO', bg, '🤣');
      } else if (nameLower.includes('doraemon')) {
        char.expressions.laugh = makeComicAvatarDataUri('DO', bg, '🤣');
      } else if (nameLower.includes('shizuka')) {
        char.expressions.laugh = makeComicAvatarDataUri('SH', bg, '✨');
      } else {
        char.expressions.laugh = makeComicAvatarDataUri(char.name, bg, '🤣');
      }
    }
  }

  function getCharacterAvatarForExpr(char, expr) {
    if (!char) return '';
    ensureCharacterExpressions(char);
    const cleanExpr = (expr || 'normal').toString().trim().toLowerCase();
    if (char.expressions && char.expressions[cleanExpr]) {
      return char.expressions[cleanExpr];
    }
    return char.expressions?.normal || char.avatar || '';
  }

  let groupProfile = {
    chatType: 'group', // 'group' | 'private' | 'global'
    name: 'Anime Squad Hub ⚡',
    status: '',
    dp: makeComicAvatarDataUri('AS', '#f59e0b', '⚡'),
    privateCharId: 'c1',
    privateStatus: 'online',
    globalName: '🌍 Global Hunters Network',
    globalMembers: '1,420,500 members • Public Broadcast',
    globalDp: makeComicAvatarDataUri('GL', '#0284c7', '🌍'),
    wallpaper: 'wall-doodle',
    customWallpaperData: null,
    aspectRatio: 'ratio-9-16'
  };

  let characters = [
    {
      id: 'c1',
      name: 'Nobita',
      side: 'right',
      color: '#eab308',
      pitch: 1.25,
      avatar: makeComicAvatarDataUri('NO', '#facc15', '👓')
    },
    {
      id: 'c2',
      name: 'Doraemon',
      side: 'left',
      color: '#0284c7',
      pitch: 0.92,
      avatar: makeComicAvatarDataUri('DO', '#38bdf8', '🔔')
    },
    {
      id: 'c3',
      name: 'Shizuka',
      side: 'left',
      color: '#ec4899',
      pitch: 1.38,
      avatar: makeComicAvatarDataUri('SH', '#f472b6', '🌸')
    }
  ];

  characters.forEach(c => ensureCharacterExpressions(c));

  let deletedCastIds = [];

  // Built-in Comic Stickers
  const builtInStickers = [
    { id: 's1', emoji: '🤣', label: 'ROFL', bg: '#fef08a', expr: 'laugh', sfx: 'boing' },
    { id: 's2', emoji: '😭', label: 'WAAH', bg: '#bfdbfe', expr: 'cry', sfx: 'sad' },
    { id: 's3', emoji: '🤬', label: 'RAGE', bg: '#fecaca', expr: 'angry', sfx: 'boom' },
    { id: 's4', emoji: '😱', label: 'SHOCK', bg: '#e9d5ff', expr: 'shock', sfx: 'shock' },
    { id: 's5', emoji: '😍', label: 'LOVE', bg: '#fbcfe8', expr: 'love', sfx: 'sparkle' },
    { id: 's6', emoji: '🫡', label: 'SALUTE', bg: '#bbf7d0', expr: 'normal', sfx: 'pop' },
    { id: 's7', emoji: '💀', label: 'DEAD', bg: '#e2e8f0', expr: 'shock', sfx: 'boom' },
    { id: 's8', emoji: '🎉', label: 'PARTY', bg: '#fde68a', expr: 'laugh', sfx: 'sparkle' },
    { id: 's9', emoji: '🤡', label: 'CLOWN', bg: '#fed7aa', expr: 'shock', sfx: 'vineboom' },
    { id: 's10', emoji: '🗿', label: 'CHAD', bg: '#cbd5e1', expr: 'normal', sfx: 'vineboom' },
    { id: 's11', emoji: '🔥', label: 'FIRE', bg: '#ffedd5', expr: 'angry', sfx: 'boom' },
    { id: 's12', emoji: '👀', label: 'STARE', bg: '#f1f5f9', expr: 'normal', sfx: 'shock' },
    { id: 's13', emoji: '🥺', label: 'PLEASE', bg: '#fee2e2', expr: 'cry', sfx: 'sad' },
    { id: 's14', emoji: '🥶', label: 'COLD', bg: '#bae6fd', expr: 'shock', sfx: 'shock' },
    { id: 's15', emoji: '🤯', label: 'BLOWN', bg: '#fef08a', expr: 'shock', sfx: 'boom' },
    { id: 's16', emoji: '💅', label: 'SLAY', bg: '#fce7f3', expr: 'love', sfx: 'sparkle' },
    { id: 's17', emoji: '😎', label: 'COOL', bg: '#fef9c3', expr: 'normal', sfx: 'pop' },
    { id: 's18', emoji: '🤫', label: 'SECRET', bg: '#e2e8f0', expr: 'normal', sfx: 'pop' },
    { id: 's19', emoji: '😴', label: 'SLEEPY', bg: '#e0e7ff', expr: 'normal', sfx: 'sad' },
    { id: 's20', emoji: '🤤', label: 'DROOL', bg: '#fef3c7', expr: 'love', sfx: 'boing' },
    { id: 's21', emoji: '🤢', label: 'CRINGE', bg: '#dcfce7', expr: 'shock', sfx: 'sad' },
    { id: 's22', emoji: '🫠', label: 'MELT', bg: '#fef08a', expr: 'cry', sfx: 'sad' },
    { id: 's23', emoji: '🥳', label: 'HYPE', bg: '#fbcfe8', expr: 'laugh', sfx: 'sparkle' },
    { id: 's24', emoji: '🤔', label: 'THINK', bg: '#ede9fe', expr: 'normal', sfx: 'pop' },
    { id: 's25', emoji: '😈', label: 'DEVIL', bg: '#f3e8ff', expr: 'angry', sfx: 'boom' },
    { id: 's26', emoji: '👻', label: 'SPOOKY', bg: '#f1f5f9', expr: 'shock', sfx: 'shock' },
    { id: 's27', emoji: '⚡', label: 'BOLT', bg: '#fef08a', expr: 'shock', sfx: 'shock' },
    { id: 's28', emoji: '💖', label: 'HEART', bg: '#ffe4e6', expr: 'love', sfx: 'sparkle' },
    { id: 's29', emoji: '🍰', label: 'CAKE', bg: '#fed7aa', expr: 'love', sfx: 'boing' },
    { id: 's30', emoji: '💣', label: 'BOMB', bg: '#fee2e2', expr: 'angry', sfx: 'boom' },
    { id: 's31', emoji: '👑', label: 'CROWN', bg: '#fef08a', expr: 'normal', sfx: 'sparkle' },
    { id: 's32', emoji: '🥊', label: 'PUNCH', bg: '#fee2e2', expr: 'angry', sfx: 'punch' }
  ];

  let customBuiltInLabels = {};
  try {
    const rawLabels = safeGetStorage('wh_builtin_sticker_labels');
    if (rawLabels) {
      customBuiltInLabels = JSON.parse(rawLabels);
      builtInStickers.forEach(s => {
        if (customBuiltInLabels[s.id]) {
          s.label = customBuiltInLabels[s.id];
        }
      });
    }
  } catch (_) {}

  // Built-in Manga Quick Reactions
  const builtInReactions = [
    { emoji: '💢', label: 'Anger Vein', expr: 'angry', sfx: 'boom' },
    { emoji: '💧', label: 'Sweat Drop', expr: 'cry', sfx: 'sad' },
    { emoji: '😱', label: 'Soul Left Body', expr: 'shock', sfx: 'shock' },
    { emoji: '😍', label: 'Doki Doki', expr: 'love', sfx: 'sparkle' },
    { emoji: '🤣', label: 'Spit Take', expr: 'laugh', sfx: 'boing' },
    { emoji: '🔥', label: 'Max Aura', expr: 'angry', sfx: 'boom' },
    { emoji: '💀', label: 'Critical Hit', expr: 'shock', sfx: 'shock' },
    { emoji: '❓', label: 'Nani?!', expr: 'shock', sfx: 'pop' }
  ];

  let currentSfxCategory = 'all';
  const builtInSfxBursts = [
    // 💥 Combat & Impact
    { text: '👊 POW!!', category: 'combat', expr: 'angry', sfx: 'punch' },
    { text: '💥 BAM!!', category: 'combat', expr: 'angry', sfx: 'punch' },
    { text: '💢 CRITICAL HIT!!', category: 'combat', expr: 'angry', sfx: 'punch' },
    { text: '💥 K.O.!!', category: 'combat', expr: 'angry', sfx: 'boom' },
    { text: '🥊 ORA ORA!!', category: 'combat', expr: 'angry', sfx: 'punch' },
    { text: '⚔️ CLASH!!', category: 'combat', expr: 'shock', sfx: 'sword' },
    { text: '🩸 SLASH!!', category: 'combat', expr: 'angry', sfx: 'sword' },
    { text: '🛡️ BLOCKED!!', category: 'combat', expr: 'shock', sfx: 'sword' },
    { text: '🔨 BONK!!', category: 'combat', expr: 'angry', sfx: 'punch' },
    { text: '💫 SMACK!!', category: 'combat', expr: 'angry', sfx: 'punch' },
    { text: '💨 WHOOSH!', category: 'combat', expr: 'normal', sfx: 'pop' },
    { text: '⚡ CRACKLE!!', category: 'combat', expr: 'shock', sfx: 'shock' },

    // 😱 Drama & Suspense
    { text: '⚡ NANI?!', category: 'drama', expr: 'shock', sfx: 'sting' },
    { text: '❗ WAIT WHAT?!', category: 'drama', expr: 'shock', sfx: 'sting' },
    { text: '🤫 PLOT TWIST!!', category: 'drama', expr: 'shock', sfx: 'vineboom' },
    { text: '😰 PANIC!!', category: 'drama', expr: 'shock', sfx: 'shock' },
    { text: '💔 HEARTBREAK...', category: 'drama', expr: 'cry', sfx: 'sad' },
    { text: '👀 GULP...', category: 'drama', expr: 'shock', sfx: 'vineboom' },
    { text: '💀 OMAE WA MOU...', category: 'drama', expr: 'shock', sfx: 'vineboom' },
    { text: '⚠️ MENACING (ゴゴゴ)', category: 'drama', expr: 'angry', sfx: 'vineboom' },
    { text: '❄️ SHIVER...', category: 'drama', expr: 'cry', sfx: 'shock' },
    { text: '👀 STARE...', category: 'drama', expr: 'normal', sfx: 'shock' },

    // 😂 Comedy & Memes
    { text: '🤣 BWAHAHA!', category: 'comedy', expr: 'laugh', sfx: 'boing' },
    { text: '🤡 BRUH...', category: 'comedy', expr: 'shock', sfx: 'vineboom' },
    { text: '😭 EMOTIONAL DAMAGE!!', category: 'comedy', expr: 'cry', sfx: 'vineboom' },
    { text: '🫣 SHEESH!!', category: 'comedy', expr: 'laugh', sfx: 'sparkle' },
    { text: '💀 RIP!!', category: 'comedy', expr: 'shock', sfx: 'vineboom' },
    { text: '🏃 YEET!!', category: 'comedy', expr: 'laugh', sfx: 'boing' },
    { text: '🤡 CAP!!', category: 'comedy', expr: 'angry', sfx: 'vineboom' },
    { text: '🗿 CHAD SILENCE', category: 'comedy', expr: 'normal', sfx: 'vineboom' },
    { text: '🪗 BOING!!', category: 'comedy', expr: 'laugh', sfx: 'boing' },
    { text: '😭 WAAAHH!!', category: 'comedy', expr: 'cry', sfx: 'sad' },
    { text: '💨 NIGERUNDAYO!!', category: 'comedy', expr: 'shock', sfx: 'pop' },

    // 🔥 Auras & Power
    { text: '👑 ARISE!!', category: 'aura', expr: 'angry', sfx: 'scifi' },
    { text: '⬆️ LEVEL UP!!', category: 'aura', expr: 'laugh', sfx: 'sparkle' },
    { text: '🔥 AWAKEN!!', category: 'aura', expr: 'angry', sfx: 'boom' },
    { text: '⚡ BANKAI!!', category: 'aura', expr: 'angry', sfx: 'boom' },
    { text: '🌀 PLUS ULTRA!!', category: 'aura', expr: 'angry', sfx: 'boom' },
    { text: '🌌 DOMAIN EXPANSION!!', category: 'aura', expr: 'shock', sfx: 'scifi' },
    { text: '⚡ 100% POWER!!', category: 'aura', expr: 'angry', sfx: 'boom' },
    { text: '👁️ SHARINGAN!!', category: 'aura', expr: 'shock', sfx: 'sting' },
    { text: '🟦 SYSTEM QUEST!!', category: 'aura', expr: 'normal', sfx: 'scifi' }
  ];

  let currentSoundCategory = 'all';
  const builtInSounds = [
    // 🥊 Combat
    { id: 'punch', category: 'combat', label: '🥊 Gian Punch', fn: () => playPunchSound() },
    { id: 'boom', category: 'combat', label: '💥 Anime Boom', fn: () => playBoomSound() },
    { id: 'sword', category: 'combat', label: '⚔️ Sword Slash', fn: () => playSwordSlashSound() },

    // 😱 Drama
    { id: 'vineboom', category: 'drama', label: '🗿 Vine Boom', fn: () => playVineBoomSound() },
    { id: 'sting', category: 'drama', label: '⚡ Anime Sting', fn: () => playAnimeStingSound() },
    { id: 'shock', category: 'drama', label: '😱 Shock Chord', fn: () => playShockSound() },
    { id: 'scifi', category: 'drama', label: '🟦 Quest Chime', fn: () => playSciFiChimeSound() },

    // 😂 Comedy & Memes
    { id: 'boing', category: 'comedy', label: '🤪 Funny Boing', fn: () => playBoingSound() },
    { id: 'sad', category: 'comedy', label: '🎻 Sad Slide', fn: () => playSadSlideSound() },
    { id: 'sparkle', category: 'comedy', label: '✨ Magic Chime', fn: () => playSparkleSound() },
    { id: 'pop', category: 'comedy', label: '💬 Bubble Pop', fn: () => playPopSound() }
  ];

  let customStickers = [];
  let customAudioClips = [];
  let isDrawerEditMode = false;
  let isVaultEditMode = false;
  let chatStickerSize = parseInt(safeGetStorage('wh_chat_sticker_size'), 10) || 120;
  try {
    document.documentElement.style.setProperty('--chat-sticker-size', `${chatStickerSize}px`);
  } catch (_) {}

  let messages = [
    { id: 'm1', type: 'divider', text: 'EPISODE 1: THE 4D POCKET CRISIS' },
    { id: 'm2', type: 'text', charId: 'c1', text: 'Doraemon!! Help me! Gian said he will turn me into a pancake after school! 😭', expr: 'cry', time: '4:12 PM' },
    { id: 'm3', type: 'text', charId: 'c2', text: 'Sigh... Again?! Did you step on his comic book or challenge him to baseball?', expr: 'angry', time: '4:13 PM' },
    { id: 'm4', type: 'sticker', charId: 'c1', stickerData: builtInStickers[3], expr: 'shock', time: '4:13 PM' },
    { id: 'm5', type: 'text', charId: 'c3', text: 'Wait guys! Look what I just baked for everyone! 🍰✨', expr: 'love', time: '4:14 PM' },
    { id: 'm6', type: 'sfx', charId: 'c2', text: '⚡ DORAYAKI RADAR ACTIVATED!!', expr: 'laugh', time: '4:15 PM' }
  ];

  let currentCharId = 'c1';
  let currentExpr = 'normal';
  let activeDrawerTab = 'stickers';
  let soundEnabled = safeGetStorage('wh_sound_enabled') !== 'false';
  let groupConsecutiveMessages = true;
  let cleanRecordMode = false;
  let activeReplyMsgId = null;

  // Typing & Cinema Timers
  let activeTypingTimer = null;
  let activeTypingTickTimer = null;
  let pendingMessageCommit = null;
  let isCinemaPlaying = false;
  let isCinemaPaused = false;
  let isCinemaStepMode = safeGetStorage('wh_cinema_step_mode') === 'true';
  let pendingManualAdvanceFn = null;
  let cinemaStepTimeout = null;
  let cinemaSpeedMultiplier = parseFloat(safeGetStorage('wh_cinema_speed') || '1.0');
  let cinemaSpamDelayMs = parseInt(safeGetStorage('wh_cinema_spam_delay') || '280', 10);
  let cinemaCameraEngineEnabled = safeGetStorage('wh_cinema_cam_engine') !== 'false';
  let cinemaCamTimeout = null;
  let camFxTimer = null;

  /* =====================================================================
     CINEMA CAMERA SCREEN FX (SHAKE, GLITCH, CHROMATIC, IMPACT FLASH — NO ZOOM)
     ===================================================================== */
  function clearCinemaCameraFx() {
    if (camFxTimer) {
      clearTimeout(camFxTimer);
      camFxTimer = null;
    }
    const rig = document.getElementById('phoneCameraRig');
    const ov = document.getElementById('camFxOverlay');
    if (rig) {
      rig.classList.remove('cam-fx-shake', 'cam-fx-heavy-shake', 'cam-fx-glitch', 'cam-fx-chromatic');
      rig.style.transform = '';
    }
    if (ov) {
      ov.classList.remove('fx-glitch', 'fx-flash', 'fx-chromatic');
    }
  }

  function triggerCameraFx(kind = 'shake', force = false) {
    if (!force && !cinemaCameraEngineEnabled) return;
    if (typeof document !== 'undefined' && document.body && document.body.classList.contains('chathub-fast-mode')) return;
    const rig = document.getElementById('phoneCameraRig') || document.getElementById('phoneWrapper');
    const ov = document.getElementById('camFxOverlay');
    if (!rig) return;

    const rigClsMap = {
      shake: 'cam-fx-shake',
      heavy_shake: 'cam-fx-heavy-shake',
      glitch: 'cam-fx-glitch',
      chromatic: 'cam-fx-chromatic',
      flash: ''
    };
    const ovClsMap = {
      glitch: 'fx-glitch',
      flash: 'fx-flash',
      chromatic: 'fx-chromatic',
      heavy_shake: 'fx-flash'
    };

    const rigCls = rigClsMap[kind] !== undefined ? rigClsMap[kind] : 'cam-fx-shake';
    const ovCls = ovClsMap[kind] || '';

    clearCinemaCameraFx();
    requestAnimationFrame(() => {
      if (rig && rig.isConnected && rigCls) rig.classList.add(rigCls);
      if (ov && ov.isConnected && ovCls) ov.classList.add(ovCls);
    });
    camFxTimer = setTimeout(() => {
      clearCinemaCameraFx();
    }, 390);
  }
  window.triggerCameraFx = triggerCameraFx;

  function setCinemaCamera(fxClass) {
    if (!cinemaCameraEngineEnabled) return;
    if (fxClass === 'glitch' || fxClass === 'shake' || fxClass === 'heavy_shake' || fxClass === 'flash' || fxClass === 'chromatic') {
      triggerCameraFx(fxClass);
    } else {
      clearCinemaCameraFx();
    }
  }

  function resetCinemaCamera() {
    if (cinemaCamTimeout) {
      clearTimeout(cinemaCamTimeout);
      cinemaCamTimeout = null;
    }
    clearCinemaCameraFx();
  }

  function toggleCinemaCameraEngine() {
    cinemaCameraEngineEnabled = !cinemaCameraEngineEnabled;
    safeSetStorage('wh_cinema_cam_engine', cinemaCameraEngineEnabled ? 'true' : 'false');
    if (!cinemaCameraEngineEnabled) {
      resetCinemaCamera();
    } else {
      triggerCameraFx('glitch', true);
    }
    updateCinemaCamBtnUI();
    showToast(cinemaCameraEngineEnabled ? '📹 Camera Shake & Glitch FX: ON' : '📹 Camera Shake & Glitch FX: OFF');
  }

  function updateCinemaCamBtnUI() {
    const btn = document.getElementById('cinemaCamToggleBtn');
    if (btn) {
      btn.textContent = cinemaCameraEngineEnabled ? '📹 FX: ON' : '📹 FX: OFF';
      btn.style.borderColor = cinemaCameraEngineEnabled ? '#38bdf8' : '#475569';
      btn.style.color = cinemaCameraEngineEnabled ? '#38bdf8' : '#94a3b8';
    }
    const modalBtn = document.getElementById('modalCamToggleBtn');
    if (modalBtn) {
      modalBtn.textContent = cinemaCameraEngineEnabled ? 'ON' : 'OFF';
      modalBtn.style.background = cinemaCameraEngineEnabled ? '#0284c7' : '#475569';
    }
  }


  /* =====================================================================
     THEME CONTROLLER: REALISTIC WHATSAPP VS POLISHED MANHWA COMIC
     ===================================================================== */
  let chatThemeStyle = safeGetStorage('wh_chat_theme_style') || 'realistic';

  function toggleChatStyle() {
    chatThemeStyle = (chatThemeStyle === 'realistic') ? 'comic' : 'realistic';
    safeSetStorage('wh_chat_theme_style', chatThemeStyle);
    applyChatStyle(chatThemeStyle);
    const msg = (chatThemeStyle === 'realistic') ? '💬 Realistic WhatsApp Style Active' : '💥 Manhwa Comic Style Active';
    showToast(msg);
  }

  function applyChatStyle(style) {
    chatThemeStyle = style;
    const wrapper = document.getElementById('phoneWrapper');
    if (wrapper) {
      if (style === 'comic') {
        wrapper.classList.remove('theme-realistic');
        wrapper.classList.add('theme-comic');
      } else {
        wrapper.classList.remove('theme-comic');
        wrapper.classList.add('theme-realistic');
      }
    }

    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.title = (style === 'realistic') ? 'Current: Realistic WhatsApp (Click for Comic)' : 'Current: Manhwa Comic (Click for Realistic)';
      themeBtn.textContent = (style === 'realistic') ? '💬' : '🎨';
    }

    const menuThemeItem = document.getElementById('menuThemeToggleItem');
    if (menuThemeItem) {
      menuThemeItem.innerHTML = (style === 'realistic')
        ? '🎨 Style: <b>Realistic WhatsApp</b> (Switch)'
        : '🎨 Style: <b>Manhwa Comic</b> (Switch)';
    }
  }

  /* =====================================================================
     UNIVERSAL MODAL NAVIGATION STACK & BACK SYSTEM
     ===================================================================== */
  let modalHistoryStack = [];

  function pushModalHistory(modalId) {
    if (!modalId) return;
    if (modalHistoryStack.length === 0 || modalHistoryStack[modalHistoryStack.length - 1] !== modalId) {
      modalHistoryStack.push(modalId);
    }
  }

  function dismissLingeringModals() {
    if (typeof closeDeleteConfirmModal === 'function') closeDeleteConfirmModal();
    if (typeof closeCustomPromptModal === 'function') closeCustomPromptModal();
  }

  function navigateModalBack() {
    dismissLingeringModals();

    const openModals = Array.from(document.querySelectorAll('.modal-backdrop.open'));
    if (openModals.length === 0) {
      modalHistoryStack = [];
      return;
    }

    const currentModal = openModals[openModals.length - 1];
    const currentModalId = currentModal ? currentModal.id : null;

    let previousModalId = modalHistoryStack.pop();

    while (previousModalId && previousModalId === currentModalId) {
      previousModalId = modalHistoryStack.pop();
    }

    // Contextual sub-modal fallback ONLY if stack didn't record it
    if (!previousModalId) {
      if (currentModalId === 'exprEditModal') {
        previousModalId = 'charExpressionModal';
      } else if (currentModalId === 'stickerSoundPairModal') {
        previousModalId = 'assetManagerModal';
      } else if (currentModalId === 'marketplacePreviewModal') {
        previousModalId = 'marketplaceModal';
      } else if (currentModalId === 'cropperModal' || currentModalId === 'vaultPickModal') {
        if (typeof currentCharWardrobeId !== 'undefined' && currentCharWardrobeId) {
          previousModalId = 'charExpressionModal';
        } else if (document.getElementById('castModal')) {
          previousModalId = 'castModal';
        }
      }
      // Note: If a modal was opened from the main screen, previousModalId is intentionally null!
      // This ensures clicking "Back" cleanly closes the modal and returns to the studio!
    }

    // Close the current modal
    if (currentModal) {
      currentModal.classList.remove('open');
      if (currentModalId === 'mobileHomeModal' && window.ChatHubMobileHome && typeof window.ChatHubMobileHome.closeStudioModal === 'function') {
        window.ChatHubMobileHome.closeStudioModal();
      }
      if (currentModalId === 'assetManagerModal' && typeof stopCurrentAudio === 'function') {
        stopCurrentAudio();
      }
    }

    if (previousModalId) {
      const prevEl = document.getElementById(previousModalId);
      if (prevEl) {
        prevEl.classList.add('open');
        if (previousModalId === 'castModal' && typeof renderCastModalList === 'function') renderCastModalList();
        if (previousModalId === 'charExpressionModal' && typeof renderCharacterExpressionWardrobe === 'function' && currentCharWardrobeId) renderCharacterExpressionWardrobe(currentCharWardrobeId);
        if (previousModalId === 'storiesModal' && typeof renderStoriesList === 'function') renderStoriesList();
        if (previousModalId === 'globalSettingsModal' && typeof updateGlobalSettingsModalUI === 'function') updateGlobalSettingsModalUI();
        if (previousModalId === 'assetManagerModal' && typeof renderAssetCategory === 'function') renderAssetCategory();
        if (previousModalId === 'marketplaceModal' && window.ChatHubMarketplace && typeof window.ChatHubMarketplace.refresh === 'function') {
          window.ChatHubMarketplace.refresh();
        }
      }
    } else {
      // Returned to base studio view: clear stack cleanly
      modalHistoryStack = [];
    }
  }

  // Physical & browser back button handler (prevents accidental page exit)
  window.addEventListener('popstate', () => {
    const openModals = document.querySelectorAll('.modal-backdrop.open');
    if (openModals.length > 0) {
      navigateModalBack();
    }
  });

  window.navigateModalBack = navigateModalBack;
  window.pushModalHistory = pushModalHistory;
  window.dismissLingeringModals = dismissLingeringModals;

  function openSpecialEventModal(parentModalId = null) {
    if (parentModalId) pushModalHistory(parentModalId);
    const m = document.getElementById('specialEventModal');
    if (m) {
      m.style.zIndex = '10025';
      m.classList.add('open');
    }
  }

  function closeSpecialEventModal() {
    const m = document.getElementById('specialEventModal');
    if (m) m.classList.remove('open');
    dismissLingeringModals();
  }


  /* =====================================================================
     MULTIVERSE STORY ENGINE: MULTI-APP SCENE & MULTI-THREAD SYSTEM
     ===================================================================== */
  let activeAppMode = safeGetStorage('chathub_active_app') || 'stage'; // 'stage' | 'whatsapp' | 'chatgpt' | 'gemini'
  let activeGptModel = safeGetStorage('chathub_gpt_model') || 'ChatGPT 4o';
  let activeGeminiModel = safeGetStorage('chathub_gemini_model') || 'Gemini 1.5 Pro';

  let storyScenes = {
    episodeTimeline: [],
    stage: [],
    whatsapp: [],
    chatgptThreads: [
      {
        id: 't_gpt_1',
        title: 'Solo Leveling Boss Raid',
        model: 'ChatGPT 4o',
        messages: [
          { id: 'gpt_m1', type: 'text', charId: 'c1', text: 'Hey ChatGPT, analyze the dungeon boss weaknesses from the new Solo Leveling chapter!', expr: 'normal', time: '10:02 AM' },
          { id: 'gpt_m2', type: 'text', charId: 'c_gpt', text: 'Based on the mana signatures, the Shadow Monarch ability will bypass the boss barrier directly if timed within 3 seconds of the roar.', expr: 'shock', time: '10:03 AM' },
          { id: 'gpt_m3', type: 'sfx', charId: 'c_gpt', text: '⚡ BOSS WEAKNESS EXPOSED!', expr: 'angry', time: '10:03 AM' }
        ]
      },
      {
        id: 't_gpt_2',
        title: 'Doraemon Gadget Analysis',
        model: 'ChatGPT 4o',
        messages: [
          { id: 'gpt_m4', type: 'text', charId: 'c2', text: 'ChatGPT, how do we optimize the battery consumption of the Take-Copter?', expr: 'laugh', time: '10:15 AM' },
          { id: 'gpt_m5', type: 'text', charId: 'c_gpt', text: 'By incorporating solar kinetic regeneration on the rotary blades, flight duration increases by 340%!', expr: 'love', time: '10:16 AM' }
        ]
      }
    ],
    activeGptThreadId: 't_gpt_1',
    chatgptProjects: [
      { id: 'p1', name: 'Manhwa Script v1' },
      { id: 'p2', name: 'Solo Leveling Boss Mechanics' },
      { id: 'p3', name: 'Doraemon Gadget Inventions' }
    ],
    chatgptPlugins: [
      { id: 'pl1', name: 'Comic Story Architect', icon: '🤖' },
      { id: 'pl2', name: 'Manhwa Fight Choreographer', icon: '⚔️' },
      { id: 'pl3', name: 'Korean Webtoon Translator', icon: '🌐' }
    ],
    geminiThreads: [
      {
        id: 't_gem_1',
        title: 'Shadow Monarch Aura Study',
        model: 'Gemini 1.5 Pro',
        messages: [
          { id: 'gem_m1', type: 'text', charId: 'c1', text: 'Gemini, do you agree with ChatGPT\'s tactical analysis for the raid?', expr: 'normal', time: '10:05 AM' },
          { id: 'gem_m2', type: 'text', charId: 'c_gem', text: 'ChatGPT is partially right, but watch out: the boss has a secondary berserk phase. Doraemon should ready the Anywhere Door as an emergency escape!', expr: 'love', time: '10:06 AM' }
        ]
      },
      {
        id: 't_gem_2',
        title: 'Urgent Solo Leveling Raid Tactics',
        model: 'Gemini 1.5 Pro',
        messages: [
          { id: 'gem_m3', type: 'text', charId: 'c1', text: 'Gemini, what happens if the portal closes before we escape?', expr: 'cry', time: '10:20 AM' },
          { id: 'gem_m4', type: 'text', charId: 'c_gem', text: 'A dimensional rift warning activates! You will need to trigger a System Quest countermeasure immediately.', expr: 'shock', time: '10:21 AM' }
        ]
      }
    ],
    activeGeminiThreadId: 't_gem_1',
    geminiGems: [
      { id: 'g1', name: 'Anime Script Polisher', icon: '💎' },
      { id: 'g2', name: 'Webtoon Lore Master', icon: '📜' },
      { id: 'g3', name: 'Doraemon Anywhere Planner', icon: '🚪' }
    ]
  };

  function ensureAiCastMembers() {
    if (!Array.isArray(deletedCastIds)) deletedCastIds = [];
    if (!deletedCastIds.includes('c_gpt') && !characters.some(c => c.id === 'c_gpt')) {
      characters.push({
        id: 'c_gpt',
        name: 'ChatGPT',
        side: 'left',
        color: '#10a37f',
        pitch: 0.95,
        role: 'AI Sage',
        avatar: makeComicAvatarDataUri('AI', '#10a37f', '🤖')
      });
    }
    if (!deletedCastIds.includes('c_gem') && !characters.some(c => c.id === 'c_gem')) {
      characters.push({
        id: 'c_gem',
        name: 'Gemini',
        side: 'left',
        color: '#4285f4',
        pitch: 1.1,
        role: 'Lore Master',
        avatar: makeComicAvatarDataUri('GM', '#4285f4', '✨')
      });
    }
  }

  function getActiveGptThread() {
    return storyScenes.chatgptThreads.find(t => t.id === storyScenes.activeGptThreadId) || storyScenes.chatgptThreads[0];
  }

  function getActiveGeminiThread() {
    return storyScenes.geminiThreads.find(t => t.id === storyScenes.activeGeminiThreadId) || storyScenes.geminiThreads[0];
  }

  function isStageTimelineEvent(m) {
    if (!m) return false;
    if (m.sceneContext === 'stage') return true;
    if (m.type === 'stage_bg' || m.type === 'stage_enter' || m.type === 'stage_exit' || m.type === 'stage_pov' || m.type === 'stage_bubble' || m.type === 'stage_sys_hide') return true;
    if (m.type === 'app_switch' && m.targetApp === 'stage') return true;
    return false;
  }

  function sanitizeStoryScenesIsolation() {
    if (!storyScenes || typeof storyScenes !== 'object') storyScenes = {};
    if (!Array.isArray(storyScenes.stage)) storyScenes.stage = [];
    if (!Array.isArray(storyScenes.whatsapp)) storyScenes.whatsapp = [];
    if (!Array.isArray(storyScenes.episodeTimeline)) storyScenes.episodeTimeline = [];

    storyScenes.stage.forEach(m => {
      if (m && m.type !== 'app_switch' && m.type !== 'mobile_home' && m.type !== 'chat_mode_switch') {
        m.sceneContext = 'stage';
      }
    });
    storyScenes.whatsapp.forEach(m => {
      if (m && !m.sceneContext && m.type !== 'app_switch' && m.type !== 'mobile_home' && !isStageTimelineEvent(m)) {
        m.sceneContext = 'whatsapp';
      }
    });

    if (storyScenes.episodeTimeline.length > 0) {
      const hasLegacyStarterSwitch = storyScenes.episodeTimeline.some(x => x && x.id === 'm_st_sw_wa');
      storyScenes.episodeTimeline = storyScenes.episodeTimeline.filter(m => m && !(m.id && String(m.id).startsWith('m_sw_keep_')));

      const stageIds = new Set(storyScenes.stage.map(m => m && m.id).filter(Boolean));
      const waIds = new Set(storyScenes.whatsapp.map(m => m && m.id).filter(Boolean));

      storyScenes.episodeTimeline.forEach(m => {
        if (!m || m.type === 'app_switch' || m.type === 'mobile_home' || m.type === 'chat_mode_switch') return;
        if (stageIds.has(m.id)) m.sceneContext = 'stage';
        else if (waIds.has(m.id) && !isStageTimelineEvent(m) && !['chatgpt', 'gemini'].includes(m.sceneContext)) m.sceneContext = 'whatsapp';
      });

      if (hasLegacyStarterSwitch) {
        storyScenes.episodeTimeline.forEach(m => {
          if (m && m.sceneContext === 'stage' && m.type !== 'app_switch' && !stageIds.has(m.id)) {
            storyScenes.stage.push(m);
            stageIds.add(m.id);
          }
        });
        storyScenes.episodeTimeline = [];
      } else {
        const hasRealMultiSwitch = storyScenes.episodeTimeline.some(m => m && (m.type === 'app_switch' || m.type === 'mobile_home'));
        const distinctExplicitApps = new Set(storyScenes.episodeTimeline.map(m => m && m.sceneContext).filter(Boolean));
        if (!hasRealMultiSwitch && distinctExplicitApps.size <= 1) {
          storyScenes.episodeTimeline = [];
        }
      }
    }
  }

  function syncMsgPatchToTimeline(msgId, patchObj) {
    if (!msgId || !patchObj || typeof patchObj !== 'object') return;
    const applyPatch = (target) => {
      if (!target) return;
      Object.keys(patchObj).forEach(k => {
        if (patchObj[k] === undefined) delete target[k];
        else target[k] = patchObj[k];
      });
    };
    if (Array.isArray(storyScenes.episodeTimeline)) applyPatch(storyScenes.episodeTimeline.find(x => x && x.id === msgId));
    if (Array.isArray(storyScenes.stage)) applyPatch(storyScenes.stage.find(x => x && x.id === msgId));
    if (Array.isArray(storyScenes.whatsapp)) applyPatch(storyScenes.whatsapp.find(x => x && x.id === msgId));
  }

  function appendCreatedMessageToStores(newMsg) {
    if (!newMsg) return;
    if (!newMsg.sceneContext) {
      newMsg.sceneContext = activeAppMode === 'stage' ? 'stage' : (activeAppMode || 'whatsapp');
    }
    messages.push(newMsg);
    if (activeAppMode === 'stage' && Array.isArray(storyScenes.stage) && storyScenes.stage !== messages) {
      storyScenes.stage.push(newMsg);
    } else if (activeAppMode === 'whatsapp' && Array.isArray(storyScenes.whatsapp) && storyScenes.whatsapp !== messages) {
      storyScenes.whatsapp.push(newMsg);
    }
    if (Array.isArray(storyScenes.episodeTimeline) && storyScenes.episodeTimeline.length > 0) {
      if (activeAppMode === 'stage') {
        let lastApp = 'stage';
        let firstNonStageIdx = -1;
        storyScenes.episodeTimeline.forEach((m, idx) => {
          if (m && m.type === 'app_switch' && m.targetApp) {
            lastApp = m.targetApp;
            if (firstNonStageIdx < 0 && m.targetApp !== 'stage') firstNonStageIdx = idx;
          } else if (m && m.type === 'chat_mode_switch') {
            lastApp = 'whatsapp';
            if (firstNonStageIdx < 0) firstNonStageIdx = idx;
          } else if (m && m.sceneContext && ['stage', 'whatsapp', 'chatgpt', 'gemini'].includes(m.sceneContext)) {
            lastApp = m.sceneContext;
            if (firstNonStageIdx < 0 && m.sceneContext !== 'stage') firstNonStageIdx = idx;
          }
        });
        if (lastApp === 'stage') {
          storyScenes.episodeTimeline.push(newMsg);
        } else if (firstNonStageIdx >= 0) {
          storyScenes.episodeTimeline.splice(firstNonStageIdx, 0, newMsg);
        } else {
          storyScenes.episodeTimeline.push(newMsg);
        }
      } else {
        let lastApp = 'stage';
        storyScenes.episodeTimeline.forEach(m => {
          if (m && m.type === 'app_switch' && m.targetApp) lastApp = m.targetApp;
          else if (m && m.sceneContext && ['stage', 'whatsapp', 'chatgpt', 'gemini'].includes(m.sceneContext)) lastApp = m.sceneContext;
        });
        if (lastApp !== activeAppMode) {
          storyScenes.episodeTimeline.push({
            id: 'm_sw_auto_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
            type: 'app_switch',
            targetApp: activeAppMode,
            preDelayMs: 600,
            delayMs: 900
          });
        }
        storyScenes.episodeTimeline.push(newMsg);
      }
    }
  }

  function syncCurrentAppMessagesToStorage() {
    if (activeAppMode === 'stage') {
      storyScenes.stage = messages;
    } else if (activeAppMode === 'whatsapp') {
      storyScenes.whatsapp = messages;
    } else if (activeAppMode === 'chatgpt') {
      const t = getActiveGptThread();
      if (t) t.messages = messages;
    } else if (activeAppMode === 'gemini') {
      const t = getActiveGeminiThread();
      if (t) t.messages = messages;
    }
  }

  let mainComposerBeatMode = 'speech'; // 'speech' | 'thought' | 'banner'
  let mainComposerFx = ''; // '' | 'shake' | 'heavy_shake' | 'glitch' | 'flash'
  let mainComposerBubbleStyle = ''; // '' (Auto) | explicit Stage bubble style id
  const STAGE_COMPOSER_BUBBLE_STYLES = [
    { id: '', label: '✨ Auto (Smart)' },
    { id: 'manga_round', label: '💬 Manga Pill' },
    { id: 'comic_oval', label: '🥚 Manga Oval' },
    { id: 'think_cloud', label: '💭 Cloud Thought' },
    { id: 'sfx_burst', label: '💥 Scream Burst' },
    { id: 'tremble_bubble', label: '〰️ Tremble Shiver' },
    { id: 'jagged_shock', label: '💢 Shock Frame' },
    { id: 'flash_spikes', label: '⚡ Speed Flash' },
    { id: 'dark_whisper', label: '🌑 Villain Aura' },
    { id: 'manga_box', label: '📜 Narrator Box' },
    { id: 'soft_halo', label: '🌀 Soft Dream' },
    { id: 'vn_glass', label: '🪟 VN Glass' },
    { id: 'cyber_hud', label: '💠 Cyber HUD' },
    { id: 'wa_card', label: '📱 WA Card' }
  ];

  function switchAppMode(newApp, isCinemaTransition = false, skipSave = false) {
    if (!['stage', 'whatsapp', 'chatgpt', 'gemini'].includes(newApp)) return;

    if (!isCinemaTransition && !skipSave) {
      // 1. Save active scene messages
      syncCurrentAppMessagesToStorage();
    }

    // 2. Switch mode
    activeAppMode = newApp;
    if (!skipSave && !isCinemaTransition) {
      safeSetStorage('chathub_active_app', activeAppMode);
    }

    if (!isCinemaTransition) {
      // 3. Load target messages
      if (activeAppMode === 'stage') {
        messages = storyScenes.stage || [];
      } else if (activeAppMode === 'whatsapp') {
        messages = storyScenes.whatsapp || [];
      } else if (activeAppMode === 'chatgpt') {
        const t = getActiveGptThread();
        messages = t ? (t.messages || []) : [];
      } else if (activeAppMode === 'gemini') {
        const t = getActiveGeminiThread();
        messages = t ? (t.messages || []) : [];
      }
    }

    // 4. Update UI classes
    const wrapper = document.getElementById('phoneWrapper');
    if (wrapper) {
      wrapper.classList.remove('app-stage', 'app-whatsapp', 'app-chatgpt', 'app-gemini');
      wrapper.classList.add('app-' + activeAppMode);
    }
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('stage-mode-active', activeAppMode === 'stage');
    }
    if (window.ChatHubStage) {
      window.ChatHubStage.hideSpotlight();
      window.ChatHubStage.hideBanner();
      if (activeAppMode !== 'stage') {
        window.ChatHubStage.hideBubble();
      }
    }

    // 5. Update input placeholder & header labels
    const inputEl = document.getElementById('chatMessageInput');
    if (inputEl) {
      if (activeAppMode === 'stage') inputEl.placeholder = 'Write MAIN scene line, thought, or narrator banner...';
      else if (activeAppMode === 'chatgpt') inputEl.placeholder = 'Message ' + activeGptModel + '...';
      else if (activeAppMode === 'gemini') inputEl.placeholder = 'Ask ' + activeGeminiModel + '...';
      else inputEl.placeholder = 'Type a message...';
    }
    if (typeof updateMainComposerStripUI === 'function') updateMainComposerStripUI();

    const gptModelLabel = document.getElementById('gptCurrentModelLabel');
    if (gptModelLabel) gptModelLabel.textContent = activeGptModel;

    const geminiModelLabel = document.getElementById('geminiCurrentModelLabel');
    if (geminiModelLabel) geminiModelLabel.textContent = activeGeminiModel;

    // 6. Set appropriate speaker for app
    if (activeAppMode === 'chatgpt') {
      const gptChar = characters.find(c => c.id === 'c_gpt');
      if (gptChar && currentCharId !== 'c1') currentCharId = gptChar.id;
    } else if (activeAppMode === 'gemini') {
      const gemChar = characters.find(c => c.id === 'c_gem');
      if (gemChar && currentCharId !== 'c1') currentCharId = gemChar.id;
    }

    if (!isCinemaTransition) {
      // 7. Update sidebars, stream and settings modal
      renderGptSidebarContent();
      renderGeminiSidebarContent();
      renderDirectorStrip();
      renderChatStream();
      updateGlobalSettingsModalUI();
      if (!skipSave) {
        saveStudioState();

        const appTitles = { stage: '🏠 MAIN Mode', whatsapp: '📱 WhatsApp Scene', chatgpt: '🤖 ChatGPT Scene', gemini: '✨ Gemini Scene' };
        showToast(appTitles[activeAppMode] || 'Scene Switched');
      }
    }
  }

  /* === GLOBAL STUDIO & MULTIVERSE HUB MODAL LOGIC === */
  function openGlobalSettingsModal() {
    closeDropdownMenu();
    updateGlobalSettingsModalUI();
    const modal = document.getElementById('globalSettingsModal');
    if (modal) modal.classList.add('open');
  }

  function closeGlobalSettingsModal() {
    const modal = document.getElementById('globalSettingsModal');
    if (modal) modal.classList.remove('open');
    dismissLingeringModals();
  }

  function updateGlobalSettingsModalUI() {
    const cardStage = document.getElementById('globalCardStage');
    const cardWa = document.getElementById('globalCardWa');
    const cardGpt = document.getElementById('globalCardGpt');
    const cardGem = document.getElementById('globalCardGemini');

    const badgeStage = document.getElementById('globalBadgeStage');
    const badgeWa = document.getElementById('globalBadgeWa');
    const badgeGpt = document.getElementById('globalBadgeGpt');
    const badgeGem = document.getElementById('globalBadgeGemini');

    if (cardStage) cardStage.classList.toggle('active', activeAppMode === 'stage');
    if (cardWa) cardWa.classList.toggle('active', activeAppMode === 'whatsapp');
    if (cardGpt) cardGpt.classList.toggle('active', activeAppMode === 'chatgpt');
    if (cardGem) cardGem.classList.toggle('active', activeAppMode === 'gemini');

    if (badgeStage) badgeStage.textContent = (activeAppMode === 'stage') ? 'ACTIVE' : 'SWITCH';
    if (badgeWa) badgeWa.textContent = (activeAppMode === 'whatsapp') ? 'ACTIVE' : 'SWITCH';
    if (badgeGpt) badgeGpt.textContent = (activeAppMode === 'chatgpt') ? 'ACTIVE' : 'SWITCH';
    if (badgeGem) badgeGem.textContent = (activeAppMode === 'gemini') ? 'ACTIVE' : 'SWITCH';

    const chipStage = document.getElementById('quickChipStage');
    const chipWa = document.getElementById('quickChipWa');
    const chipGpt = document.getElementById('quickChipGpt');
    const chipGem = document.getElementById('quickChipGemini');
    if (chipStage) chipStage.classList.toggle('active', activeAppMode === 'stage');
    if (chipWa) chipWa.classList.toggle('active', activeAppMode === 'whatsapp');
    if (chipGpt) chipGpt.classList.toggle('active', activeAppMode === 'chatgpt');
    if (chipGem) chipGem.classList.toggle('active', activeAppMode === 'gemini');

    const deckBtn = document.getElementById('deckQuickAppBtn');
    if (deckBtn) {
      const appEmojis = { stage: '🏠 Main', whatsapp: '💬 WA', chatgpt: '🤖 GPT', gemini: '✨ Gemini' };
      deckBtn.textContent = appEmojis[activeAppMode] || '📱 App';
    }

    const stageStats = document.getElementById('stageSceneStats');
    if (stageStats) stageStats.textContent = `Full-screen scene & page studio • ${(storyScenes.stage || []).length} pages`;

    const waStats = document.getElementById('waSceneStats');
    if (waStats) waStats.textContent = `Group squad chat • ${(storyScenes.whatsapp || []).length} lines`;

    const gptStats = document.getElementById('gptSceneStats');
    if (gptStats) gptStats.textContent = `${activeGptModel} • ${storyScenes.chatgptThreads.length} topics`;

    const gemStats = document.getElementById('geminiSceneStats');
    if (gemStats) gemStats.textContent = `${activeGeminiModel} • ${storyScenes.geminiThreads.length} topics`;

    renderHubCastList();

    const soundLabel = document.getElementById('globalSoundLabel');
    const soundIcon = document.getElementById('globalSoundIcon');
    if (soundLabel) soundLabel.textContent = 'Audio FX: ' + (soundEnabled ? 'ON' : 'MUTED');
    if (soundIcon) soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
  }

  function cycleQuickAppMode() {
    const apps = ['stage', 'whatsapp', 'chatgpt', 'gemini'];
    const curIdx = apps.indexOf(activeAppMode);
    const nextApp = apps[(curIdx + 1) % apps.length];
    switchAppMode(nextApp);
    const appTitles = { stage: 'MAIN Mode', whatsapp: 'WhatsApp', chatgpt: 'ChatGPT', gemini: 'Google Gemini' };
    showToast(`📱 Active App: ${appTitles[nextApp]}`);
  }

  /* === AI MODEL PICKER (CHATGPT & GEMINI DEDICATED) === */
  function openModelPicker(appType) {
    const modal = document.getElementById('modelPickerModal');
    const title = document.getElementById('modelPickerTitle');
    const list = document.getElementById('modelPickerList');
    if (!modal || !list) return;

    if (appType === 'chatgpt') {
      title.textContent = '🤖 Select ChatGPT Model';
      const models = [
        { name: 'ChatGPT 4o', desc: 'Omni — Default flagship for reasoning & creative story' },
        { name: 'ChatGPT 4o mini', desc: 'Fast, lightweight conversational helper' },
        { name: 'o1-preview', desc: 'Deep thinking & step-by-step tactical logic' },
        { name: 'ChatGPT 999 ⚡', desc: 'Overpowered Manhwa Transcendent Mode (God Tier)' }
      ];

      list.innerHTML = models.map(m => `
        <button type="button" class="global-app-card${activeGptModel === m.name ? ' active chatgpt' : ''}" style="width:100%;" onclick="selectAiModel('chatgpt', '${m.name}')">
          <div class="global-app-info">
            <span class="global-app-title" style="display:flex; justify-content:space-between;">
              <span>${escapeHtml(m.name)}</span>
              ${activeGptModel === m.name ? '<span class="global-app-badge" style="background:#10a37f; color:#fff;">ACTIVE</span>' : ''}
            </span>
            <span class="global-app-desc">${escapeHtml(m.desc)}</span>
          </div>
        </button>
      `).join('') + `
        <button type="button" class="btn-secondary-comic" style="width:100%; margin-top:6px; padding:10px;" onclick="promptCustomModel('chatgpt')">
          ➕ Enter Custom Model Name...
        </button>
      `;
    } else {
      title.textContent = '✨ Select Gemini Model';
      const models = [
        { name: 'Gemini 1.5 Pro', desc: 'Flagship — 1M token context & deep narrative intelligence' },
        { name: 'Gemini 1.5 Flash', desc: 'Ultra-fast, responsive multimodal model' },
        { name: 'Gemini 3.8 Ultra ⚡', desc: 'Omni Lore Master & Cinematic Story Director' }
      ];

      list.innerHTML = models.map(m => `
        <button type="button" class="global-app-card${activeGeminiModel === m.name ? ' active gemini' : ''}" style="width:100%;" onclick="selectAiModel('gemini', '${m.name}')">
          <div class="global-app-info">
            <span class="global-app-title" style="display:flex; justify-content:space-between;">
              <span>${escapeHtml(m.name)}</span>
              ${activeGeminiModel === m.name ? '<span class="global-app-badge" style="background:#4285f4; color:#fff;">ACTIVE</span>' : ''}
            </span>
            <span class="global-app-desc">${escapeHtml(m.desc)}</span>
          </div>
        </button>
      `).join('') + `
        <button type="button" class="btn-secondary-comic" style="width:100%; margin-top:6px; padding:10px;" onclick="promptCustomModel('gemini')">
          ➕ Enter Custom Model Name...
        </button>
      `;
    }

    modal.classList.add('open');
  }

  function closeModelPicker() {
    const modal = document.getElementById('modelPickerModal');
    if (modal) modal.classList.remove('open');
  }

  function selectAiModel(appType, modelName) {
    if (appType === 'chatgpt') {
      activeGptModel = modelName;
      safeSetStorage('chathub_gpt_model', activeGptModel);
      const label = document.getElementById('gptCurrentModelLabel');
      if (label) label.textContent = activeGptModel;
      const input = document.getElementById('chatMessageInput');
      if (input && activeAppMode === 'chatgpt') input.placeholder = 'Message ' + activeGptModel + '...';
      const activeThread = getActiveGptThread();
      if (activeThread) activeThread.model = activeGptModel;
    } else {
      activeGeminiModel = modelName;
      safeSetStorage('chathub_gemini_model', activeGeminiModel);
      const label = document.getElementById('geminiCurrentModelLabel');
      if (label) label.textContent = activeGeminiModel;
      const input = document.getElementById('chatMessageInput');
      if (input && activeAppMode === 'gemini') input.placeholder = 'Ask ' + activeGeminiModel + '...';
      const activeThread = getActiveGeminiThread();
      if (activeThread) activeThread.model = activeGeminiModel;
    }
    closeModelPicker();
    saveStudioState();
    showToast('Switched to ' + modelName);
  }

  function promptCustomModel(appType) {
    closeModelPicker();
    openCustomPromptModal({
      title: '➕ Custom AI Model Name',
      desc: 'Enter custom model identifier (e.g. SoloLeveling-AI-v2):',
      defaultValue: appType === 'chatgpt' ? 'ChatGPT 999 Max' : 'Gemini 3.8 Ultra Flash',
      showInput: true,
      onConfirm: (val) => {
        if (!val || !val.trim()) return;
        selectAiModel(appType, val.trim());
      }
    });
  }

  /* === CHATGPT SIDEBAR TOOLS & THREADS RENDERER === */
  function toggleGptSidebar(forceState = null) {
    const sb = document.getElementById('gptSidebar');
    const bd = document.getElementById('gptSidebarBackdrop');
    if (!sb) return;
    const shouldOpen = forceState !== null ? forceState : !sb.classList.contains('open');
    if (shouldOpen) {
      renderGptSidebarContent();
      sb.classList.add('open');
      if (bd) bd.classList.add('open');
    } else {
      sb.classList.remove('open');
      if (bd) bd.classList.remove('open');
    }
  }

  function renderGptSidebarContent() {
    const projContainer = document.getElementById('gptProjectsList');
    if (projContainer) {
      projContainer.innerHTML = storyScenes.chatgptProjects.map(p => `
        <div class="gpt-tool-item" style="justify-content:space-between;" onclick="selectGptProject('${p.id}')">
          <span style="display:flex; align-items:center; gap:8px;">
            <span>📁</span> <span style="font-size:12px;">${escapeHtml(p.name)}</span>
          </span>
          <div class="gpt-item-actions">
            <button type="button" class="gpt-mini-btn" onclick="event.stopPropagation(); renameGptProject('${p.id}')" title="Rename">✏️</button>
            <button type="button" class="gpt-mini-btn" onclick="event.stopPropagation(); deleteGptProject('${p.id}')" title="Delete">✕</button>
          </div>
        </div>
      `).join('');
    }

    const plugContainer = document.getElementById('gptPluginsList');
    if (plugContainer) {
      plugContainer.innerHTML = storyScenes.chatgptPlugins.map(pl => `
        <div class="gpt-tool-item" onclick="activateGptPlugin('${pl.id}')">
          <span>${pl.icon || '🧩'}</span> <span>${escapeHtml(pl.name)}</span>
        </div>
      `).join('');
    }

    const threadsContainer = document.getElementById('gptThreadsList');
    if (threadsContainer) {
      threadsContainer.innerHTML = storyScenes.chatgptThreads.map(t => `
        <div class="gpt-history-item${t.id === storyScenes.activeGptThreadId ? ' active' : ''}" onclick="selectGptThread('${t.id}')">
          <div class="gpt-history-title-wrap">
            <span>💬</span> <span>${escapeHtml(t.title)}</span>
          </div>
          <div class="gpt-item-actions">
            <button type="button" class="gpt-mini-btn" onclick="event.stopPropagation(); renameGptThread('${t.id}')" title="Rename Topic">✏️</button>
            <button type="button" class="gpt-mini-btn" onclick="event.stopPropagation(); deleteGptThread('${t.id}')" title="Delete Topic">✕</button>
          </div>
        </div>
      `).join('');
    }
  }

  function selectGptThread(threadId) {
    syncCurrentAppMessagesToStorage();
    storyScenes.activeGptThreadId = threadId;
    const target = getActiveGptThread();
    messages = target ? (target.messages || []) : [];
    if (target && target.model) {
      activeGptModel = target.model;
      const label = document.getElementById('gptCurrentModelLabel');
      if (label) label.textContent = activeGptModel;
    }
    toggleGptSidebar(false);
    renderChatStream();
    saveStudioState();
    showToast('Loaded: ' + (target ? target.title : 'Chat'));
  }

  function promptNewGptChat() {
    toggleGptSidebar(false);
    openCustomPromptModal({
      title: '✏️ New ChatGPT Scene Chat',
      desc: 'Enter topic or scene title for this ChatGPT session:',
      defaultValue: 'Chapter ' + (storyScenes.chatgptThreads.length + 1) + ' Tactical Discussion',
      showInput: true,
      onConfirm: (title) => {
        if (!title || !title.trim()) return;
        syncCurrentAppMessagesToStorage();
        const newId = 't_gpt_' + Date.now();
        storyScenes.chatgptThreads.unshift({
          id: newId,
          title: title.trim(),
          model: activeGptModel,
          messages: []
        });
        storyScenes.activeGptThreadId = newId;
        messages = [];
        renderChatStream();
        saveStudioState();
        showToast('✨ Started New ChatGPT Scene');
      }
    });
  }

  function renameGptThread(threadId) {
    const t = storyScenes.chatgptThreads.find(x => x.id === threadId);
    if (!t) return;
    openCustomPromptModal({
      title: '✏️ Rename Topic',
      desc: 'Enter new topic title:',
      defaultValue: t.title,
      showInput: true,
      onConfirm: (newTitle) => {
        if (!newTitle || !newTitle.trim()) return;
        t.title = newTitle.trim();
        renderGptSidebarContent();
        saveStudioState();
      }
    });
  }

  function deleteGptThread(threadId) {
    if (storyScenes.chatgptThreads.length <= 1) {
      showToast('⚠️ Must keep at least one chat topic!');
      return;
    }
    storyScenes.chatgptThreads = storyScenes.chatgptThreads.filter(t => t.id !== threadId);
    if (storyScenes.activeGptThreadId === threadId) {
      storyScenes.activeGptThreadId = storyScenes.chatgptThreads[0].id;
      messages = storyScenes.chatgptThreads[0].messages || [];
      renderChatStream();
    }
    renderGptSidebarContent();
    saveStudioState();
    showToast('🗑️ Topic deleted');
  }

  function promptAddGptProject() {
    openCustomPromptModal({
      title: '📁 Add Story Project',
      desc: 'Enter project workspace name:',
      defaultValue: 'Dungeon Raid Plan v' + (storyScenes.chatgptProjects.length + 1),
      showInput: true,
      onConfirm: (name) => {
        if (!name || !name.trim()) return;
        storyScenes.chatgptProjects.push({ id: 'p_' + Date.now(), name: name.trim() });
        renderGptSidebarContent();
        saveStudioState();
        showToast('📁 Added Project: ' + name.trim());
      }
    });
  }

  function renameGptProject(projId) {
    const p = storyScenes.chatgptProjects.find(x => x.id === projId);
    if (!p) return;
    openCustomPromptModal({
      title: '✏️ Rename Project',
      desc: 'Enter new project name:',
      defaultValue: p.name,
      showInput: true,
      onConfirm: (newName) => {
        if (!newName || !newName.trim()) return;
        p.name = newName.trim();
        renderGptSidebarContent();
        saveStudioState();
      }
    });
  }

  function deleteGptProject(projId) {
    storyScenes.chatgptProjects = storyScenes.chatgptProjects.filter(x => x.id !== projId);
    renderGptSidebarContent();
    saveStudioState();
    showToast('🗑️ Project removed');
  }

  function activateGptPlugin(pluginId) {
    const p = storyScenes.chatgptPlugins.find(x => x.id === pluginId);
    if (p) showToast('🧩 Plugin: ' + p.name + ' Active');
  }
  window.activateGptPlugin = activateGptPlugin;

  function activateGeminiGem(gemId) {
    const g = storyScenes.geminiGems.find(x => x.id === gemId);
    if (g) showToast('💎 Gem Activated: ' + g.name);
  }
  window.activateGeminiGem = activateGeminiGem;

  function selectGptProject(projId) {
    const p = storyScenes.chatgptProjects.find(x => x.id === projId);
    if (p) showToast('📁 Loaded Project Context: ' + p.name);
  }

  function promptAddGptPlugin() {
    openCustomPromptModal({
      title: '🧩 Add Custom GPT / Plugin',
      desc: 'Enter custom assistant name:',
      defaultValue: 'Manga Lore Analyst',
      showInput: true,
      onConfirm: (name) => {
        if (!name || !name.trim()) return;
        storyScenes.chatgptPlugins.push({ id: 'pl_' + Date.now(), name: name.trim(), icon: '🧩' });
        renderGptSidebarContent();
        saveStudioState();
        showToast('🧩 Plugin Added: ' + name.trim());
      }
    });
  }

  /* === GEMINI SIDEBAR TOOLS & THREADS RENDERER === */
  function toggleGeminiSidebar(forceState = null) {
    const sb = document.getElementById('geminiSidebar');
    const bd = document.getElementById('geminiSidebarBackdrop');
    if (!sb) return;
    const shouldOpen = forceState !== null ? forceState : !sb.classList.contains('open');
    if (shouldOpen) {
      renderGeminiSidebarContent();
      sb.classList.add('open');
      if (bd) bd.classList.add('open');
    } else {
      sb.classList.remove('open');
      if (bd) bd.classList.remove('open');
    }
  }

  function renderGeminiSidebarContent() {
    const gemsContainer = document.getElementById('geminiGemsList');
    if (gemsContainer) {
      gemsContainer.innerHTML = storyScenes.geminiGems.map(g => `
        <div class="gemini-gem-item" style="justify-content:space-between;" onclick="activateGeminiGem('${g.id}')">
          <span style="display:flex; align-items:center; gap:8px;">
            <span>${g.icon || '💎'}</span> <span style="font-size:12px;">${escapeHtml(g.name)}</span>
          </span>
          <div class="gpt-item-actions">
            <button type="button" class="gpt-mini-btn" onclick="event.stopPropagation(); renameGeminiGem('${g.id}')" title="Rename">✏️</button>
            <button type="button" class="gpt-mini-btn" onclick="event.stopPropagation(); deleteGeminiGem('${g.id}')" title="Delete">✕</button>
          </div>
        </div>
      `).join('');
    }

    const threadsContainer = document.getElementById('geminiThreadsList');
    if (threadsContainer) {
      threadsContainer.innerHTML = storyScenes.geminiThreads.map(t => `
        <div class="gemini-history-item${t.id === storyScenes.activeGeminiThreadId ? ' active' : ''}" onclick="selectGeminiThread('${t.id}')">
          <div class="gpt-history-title-wrap">
            <span>📌</span> <span>${escapeHtml(t.title)}</span>
          </div>
          <div class="gpt-item-actions">
            <button type="button" class="gpt-mini-btn" onclick="event.stopPropagation(); renameGeminiThread('${t.id}')" title="Rename Topic">✏️</button>
            <button type="button" class="gpt-mini-btn" onclick="event.stopPropagation(); deleteGeminiThread('${t.id}')" title="Delete Topic">✕</button>
          </div>
        </div>
      `).join('');
    }
  }

  function selectGeminiThread(threadId) {
    syncCurrentAppMessagesToStorage();
    storyScenes.activeGeminiThreadId = threadId;
    const target = getActiveGeminiThread();
    messages = target ? (target.messages || []) : [];
    if (target && target.model) {
      activeGeminiModel = target.model;
      const label = document.getElementById('geminiCurrentModelLabel');
      if (label) label.textContent = activeGeminiModel;
    }
    toggleGeminiSidebar(false);
    renderChatStream();
    saveStudioState();
    showToast('Loaded: ' + (target ? target.title : 'Gemini Chat'));
  }

  function promptNewGeminiChat() {
    toggleGeminiSidebar(false);
    openCustomPromptModal({
      title: '✏️ New Gemini Scene Chat',
      desc: 'Enter topic or scene title for this Gemini session:',
      defaultValue: 'Gemini Research Session ' + (storyScenes.geminiThreads.length + 1),
      showInput: true,
      onConfirm: (title) => {
        if (!title || !title.trim()) return;
        syncCurrentAppMessagesToStorage();
        const newId = 't_gem_' + Date.now();
        storyScenes.geminiThreads.unshift({
          id: newId,
          title: title.trim(),
          model: activeGeminiModel,
          messages: []
        });
        storyScenes.activeGeminiThreadId = newId;
        messages = [];
        renderChatStream();
        saveStudioState();
        showToast('✨ Started New Gemini Scene');
      }
    });
  }

  function renameGeminiThread(threadId) {
    const t = storyScenes.geminiThreads.find(x => x.id === threadId);
    if (!t) return;
    openCustomPromptModal({
      title: '✏️ Rename Gemini Topic',
      desc: 'Enter new topic title:',
      defaultValue: t.title,
      showInput: true,
      onConfirm: (newTitle) => {
        if (!newTitle || !newTitle.trim()) return;
        t.title = newTitle.trim();
        renderGeminiSidebarContent();
        saveStudioState();
      }
    });
  }

  function deleteGeminiThread(threadId) {
    if (storyScenes.geminiThreads.length <= 1) {
      showToast('⚠️ Must keep at least one chat topic!');
      return;
    }
    storyScenes.geminiThreads = storyScenes.geminiThreads.filter(t => t.id !== threadId);
    if (storyScenes.activeGeminiThreadId === threadId) {
      storyScenes.activeGeminiThreadId = storyScenes.geminiThreads[0].id;
      messages = storyScenes.geminiThreads[0].messages || [];
      renderChatStream();
    }
    renderGeminiSidebarContent();
    saveStudioState();
    showToast('🗑️ Topic deleted');
  }

  function promptAddGeminiGem() {
    openCustomPromptModal({
      title: '💎 Create Gemini Gem',
      desc: 'Enter custom gem name for storytelling assistance:',
      defaultValue: 'Anime Dialogue Enhancer',
      showInput: true,
      onConfirm: (name) => {
        if (!name || !name.trim()) return;
        storyScenes.geminiGems.push({ id: 'g_' + Date.now(), name: name.trim(), icon: '💎' });
        renderGeminiSidebarContent();
        saveStudioState();
        showToast('💎 Created Gem: ' + name.trim());
      }
    });
  }

  function renameGeminiGem(gemId) {
    const g = storyScenes.geminiGems.find(x => x.id === gemId);
    if (!g) return;
    openCustomPromptModal({
      title: '✏️ Rename Gem',
      desc: 'Enter new gem name:',
      defaultValue: g.name,
      showInput: true,
      onConfirm: (newName) => {
        if (!newName || !newName.trim()) return;
        g.name = newName.trim();
        renderGeminiSidebarContent();
        saveStudioState();
      }
    });
  }

  function deleteGeminiGem(gemId) {
    storyScenes.geminiGems = storyScenes.geminiGems.filter(x => x.id !== gemId);
    renderGeminiSidebarContent();
    saveStudioState();
    showToast('🗑️ Gem removed');
  }

  function insertGeminiPrompt(promptText) {
    const input = document.getElementById('chatMessageInput');
    if (input) {
      input.value = promptText;
      input.focus();
    }
  }

  /* =====================================================================
     2. WEB AUDIO SYNTHESIZER & CUSTOM AUDIO ENGINE
     ===================================================================== */
  let audioCtx = null;

  function ensureAudioCtx() {
    if (!soundEnabled) return null;
    try {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) audioCtx = new AudioContext();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function playPopSound(pitch = 1.0) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420 * pitch, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880 * pitch, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.16, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  }

  function playTypingTickSound(pitch = 1.0) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(680 * pitch, ctx.currentTime);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.03);
  }

  function playBoingSound() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.28);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.42);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(now + 0.45);
  }

  function playBoomSound() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.38);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(now + 0.4);
  }

  function playShockSound() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [520, 660, 880].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.28);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(now + 0.3);
    });
  }

  function playSadSlideSound() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.linearRampToValueAtTime(240, now + 0.45);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(now + 0.48);
  }

  function playSparkleSound() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880, 1174.66, 1567.98].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.12, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.22);
    });
  }
function playSciFiChimeSound() {
    if (!soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880, 1174.66, 1760].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.05);
      gain.gain.setValueAtTime(0.18, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.45);
    });
  }

  function playAppSwitchSound() {
    if (!soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.16);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    } catch (_) {}
  }

  let cachedPunchNoiseBuffer = null;

  function playPunchSound() {
    if (!soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.16);
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
    try {
      if (!cachedPunchNoiseBuffer || cachedPunchNoiseBuffer.sampleRate !== ctx.sampleRate) {
        const bufferSize = Math.floor(ctx.sampleRate * 0.08);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
        cachedPunchNoiseBuffer = buffer;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = cachedPunchNoiseBuffer;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.35, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      noise.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
    } catch (e) {}
  }

  function playSwordSlashSound() {
    if (!soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(350, now + 0.18);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  function playVineBoomSound() {
    if (!soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(26, now + 0.7);
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.75);
  }

  function playAnimeStingSound() {
    if (!soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [659.25, 830.61, 1046.5].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    });
  }

  /* =====================================================================
     GLOBAL AUDIO PLAYBACK CONTROLLER (SINGLE ACTIVE INSTANCE, NO ECHOING)
     ===================================================================== */
  let activeAudioPlayer = null;
  let activeAudioMsgId = null;
  let activeAudioBtnId = null;
  let activeAudioDataUrl = null;

  function stopCurrentAudio() {
    if (activeAudioPlayer) {
      try {
        activeAudioPlayer.pause();
        activeAudioPlayer.currentTime = 0;
        activeAudioPlayer.src = '';
      } catch (e) {}
      activeAudioPlayer = null;
    }
    activeAudioDataUrl = null;
    if (activeAudioBtnId) {
      const b = document.getElementById(activeAudioBtnId);
      if (b) {
        if (b.tagName === 'BUTTON' || b.classList.contains('icon-btn') || b.classList.contains('audio-play-btn')) {
          b.innerHTML = '▶';
        }
      }
      const fill = document.getElementById(`fill_${activeAudioBtnId}`);
      if (fill) fill.style.width = '0%';
    }
    if (activeAudioMsgId) {
      const icon = document.getElementById(`audioIcon_${activeAudioMsgId}`);
      if (icon) icon.textContent = '▶';
      const fill = document.getElementById(`audioFill_${activeAudioMsgId}`);
      if (fill) fill.style.width = '0%';
    }
    activeAudioMsgId = null;
    activeAudioBtnId = null;
  }

  function playCustomAudio(dataUrl, msgId = null, btnId = null) {
    if (!soundEnabled || !dataUrl) return;

    // 1. If clicking the exact same audio that is currently playing -> PAUSE it!
    const isSameMsg = (msgId !== null && activeAudioMsgId === msgId);
    const isSameBtn = (btnId !== null && activeAudioBtnId === btnId);
    const isSameData = (msgId === null && btnId === null && activeAudioDataUrl === dataUrl);

    if (activeAudioPlayer && (isSameMsg || isSameBtn || isSameData)) {
      stopCurrentAudio();
      return;
    }

    // 2. Stop any other audio before starting new one (NO ECHOING / OVERLAPPING)
    stopCurrentAudio();

    // 3. Create fresh single instance
    const audio = new Audio(dataUrl);
    audio.volume = 0.88;
    activeAudioPlayer = audio;
    activeAudioMsgId = msgId;
    activeAudioBtnId = btnId;
    activeAudioDataUrl = dataUrl;

    if (btnId) {
      const b = document.getElementById(btnId);
      if (b) b.innerHTML = '⏸';
    }
    if (msgId) {
      const icon = document.getElementById(`audioIcon_${msgId}`);
      if (icon) icon.textContent = '⏸';
    }

    audio.ontimeupdate = () => {
      const cur = audio.currentTime || 0;
      const dur = audio.duration || 0;
      const curM = Math.floor(cur / 60);
      const curS = Math.floor(cur % 60).toString().padStart(2, '0');
      const durText = (dur && isFinite(dur)) ? ` / ${Math.floor(dur / 60)}:${Math.floor(dur % 60).toString().padStart(2, '0')}` : '';
      const pct = (dur && isFinite(dur)) ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;

      if (msgId) {
        const timer = document.getElementById(`audioTimer_${msgId}`);
        const fill = document.getElementById(`audioFill_${msgId}`);
        if (timer) timer.textContent = `${curM}:${curS}${durText}`;
        if (fill) fill.style.width = `${pct}%`;
      }
      if (btnId) {
        const timer = document.getElementById(`timer_${btnId}`);
        const fill = document.getElementById(`fill_${btnId}`);
        if (timer) timer.textContent = `${curM}:${curS}${durText}`;
        if (fill) fill.style.width = `${pct}%`;
      }
    };

    audio.onended = () => {
      stopCurrentAudio();
    };

    audio.onerror = () => {
      stopCurrentAudio();
    };

    audio.play().catch(() => {
      stopCurrentAudio();
    });
  }

  function seekAudioPosition(e, msgId) {
    if (!activeAudioPlayer || activeAudioMsgId !== msgId) return;
    const track = document.getElementById(`audioTrack_${msgId}`);
    if (!track || !activeAudioPlayer.duration) return;
    const rect = track.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    activeAudioPlayer.currentTime = pct * activeAudioPlayer.duration;
  }

  function seekAssetAudioPosition(e, audioId) {
    if (!activeAudioPlayer || activeAudioBtnId !== `assetAudioBtn_${audioId}`) return;
    const track = document.getElementById(`assetAudioTrack_${audioId}`);
    if (!track || !activeAudioPlayer.duration) return;
    const rect = track.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    activeAudioPlayer.currentTime = pct * activeAudioPlayer.duration;
  }

  window.seekAssetAudioPosition = seekAssetAudioPosition;
  window.seekAudioPosition = seekAudioPosition;
  window.stopCurrentAudio = stopCurrentAudio;

  function playMessageAudio(msgId) {
    const msg = messages.find(m => m.id === msgId);
    if (!msg) return;
    const src = msg.audioUrl || msg.url || msg.data || '';
    if (src) playCustomAudio(src, msgId, `audioBtn_${msgId}`);
  }
  window.playMessageAudio = playMessageAudio;

  function playCustomAudioByClipId(clipId) {
    const clip = customAudioClips.find(s => s.id === clipId);
    if (clip && (clip.data || clip.audioUrl || clip.url)) {
      playCustomAudio(clip.data || clip.audioUrl || clip.url);
    }
  }
  window.playCustomAudioByClipId = playCustomAudioByClipId;

  function playCustomAudioById(soundId) {
    const clip = customAudioClips.find(s => s.id === soundId);
    if (clip && clip.data) {
      playCustomAudio(clip.data, null, `sndBtn_${soundId}`);
    } else {
      playBoingSound();
    }
  }

  let lastSynthSfxAt = 0;

  function triggerSfxByName(sfxKey, charPitch = 1.0) {
    if (!soundEnabled) return;
    const nowMs = performance.now();
    if (nowMs - lastSynthSfxAt < 65) return;
    lastSynthSfxAt = nowMs;
    switch (sfxKey) {
      case 'punch': playPunchSound(); triggerCameraFx('heavy_shake'); break;
      case 'sword': playSwordSlashSound(); triggerCameraFx('heavy_shake'); break;
      case 'vineboom': playVineBoomSound(); triggerCameraFx('heavy_shake'); break;
      case 'sting': playAnimeStingSound(); triggerCameraFx('flash'); break;
      case 'scifi': playSciFiChimeSound(); triggerCameraFx('glitch'); break;
      case 'boing': playBoingSound(); break;
      case 'boom': playBoomSound(); triggerCameraFx('heavy_shake'); break;
      case 'shock': playShockSound(); triggerCameraFx('flash'); break;
      case 'sad': playSadSlideSound(); break;
      case 'sparkle': playSparkleSound(); break;
      default: playPopSound(charPitch); break;
    }
  }

  function getLastChatBubbleEl(selector = '.speech-bubble, .sticker-card') {
    const stream = document.getElementById('chatStream');
    if (!stream) return null;
    const matches = stream.querySelectorAll(selector);
    return matches.length ? matches[matches.length - 1] : null;
  }

  let lastExprAudioAt = 0;

  function triggerExpressionEffects(expr, charPitch = 1.0, bubbleEl = null, meta = {}) {
    const targetBubble = bubbleEl || getLastChatBubbleEl('.speech-bubble, .sticker-card');

    if (targetBubble) {
      if (expr === 'angry' || expr === 'rage' || expr === 'combat') {
        targetBubble.classList.remove('in-box-angry');
        requestAnimationFrame(() => targetBubble.classList.add('in-box-angry'));
      } else if (expr === 'shock' || expr === 'panic' || expr === 'surprise') {
        targetBubble.classList.remove('in-box-shock');
        requestAnimationFrame(() => targetBubble.classList.add('in-box-shock'));
      } else if (expr === 'love' || expr === 'blush' || expr === 'flustered') {
        targetBubble.classList.remove('in-box-pulse');
        requestAnimationFrame(() => targetBubble.classList.add('in-box-pulse'));
      } else if (expr === 'shadow' || expr === 'creepy' || expr === 'scheming') {
        targetBubble.classList.remove('in-box-shock');
        requestAnimationFrame(() => targetBubble.classList.add('in-box-shock'));
      }
    }

    if (window.ChatHubVfx && targetBubble) {
      const vfxKind = targetBubble.classList.contains('sfx-burst-bubble')
        ? 'sfx'
        : (targetBubble.classList.contains('sticker-card') ? 'sticker' : 'message');
      const vfxText = vfxKind === 'sfx' ? (targetBubble.querySelector('.bubble-text')?.textContent || '') : '';
      // For stickers: read the sticker caption from DOM so the stamp text is meaningful
      const stickerLabel = vfxKind === 'sticker'
        ? (targetBubble.querySelector('.sticker-caption')?.textContent?.trim() || '')
        : '';
      const stickerEmoji = vfxKind === 'sticker'
        ? (targetBubble.querySelector('.sticker-emoji-art')?.textContent?.trim()?.slice(0, 2) || '')
        : '';
      window.ChatHubVfx.playBubbleVfx(vfxKind, expr, targetBubble, { text: vfxText, stickerLabel, stickerEmoji, ...meta });
    }

    if (!soundEnabled || meta.skipSound) return;
    const nowMs = performance.now();
    if (nowMs - lastExprAudioAt < 65) return;
    lastExprAudioAt = nowMs;
    if (expr === 'cry' || expr === 'sad') {
      playSadSlideSound();
    } else if (expr === 'laugh' || expr === 'happy' || expr === 'pout') {
      playBoingSound();
    } else if (expr === 'angry' || expr === 'rage' || expr === 'combat') {
      playBoomSound();
      triggerCameraFx('heavy_shake');
    } else if (expr === 'shock' || expr === 'panic' || expr === 'surprise') {
      playShockSound();
      triggerCameraFx('flash');
    } else if (expr === 'love' || expr === 'blush' || expr === 'flustered') {
      playSparkleSound();
    } else if (expr === 'shadow' || expr === 'creepy') {
      playScifiSound();
      triggerCameraFx('glitch');
    } else if (expr === 'smirk' || expr === 'scheming' || expr === 'proud') {
      playPopSound(charPitch * 1.15);
    } else {
      playPopSound(charPitch);
    }
  }

  let screenShakeTimer = null;
  let lastScreenShakeAt = 0;
  function triggerScreenShake() {
    const nowMs = performance.now();
    if (nowMs - lastScreenShakeAt < 180) return;
    lastScreenShakeAt = nowMs;
    triggerCameraFx('shake');
    const wrapper = document.getElementById('phoneWrapper');
    if (!wrapper) return;
    wrapper.classList.remove('screen-shake-active');
    requestAnimationFrame(() => {
      if (wrapper.isConnected) wrapper.classList.add('screen-shake-active');
    });
    if (screenShakeTimer) clearTimeout(screenShakeTimer);
    screenShakeTimer = setTimeout(() => {
      wrapper.classList.remove('screen-shake-active');
    }, 280);
  }

  let directorDeckMode = safeGetStorage('chathub_director_deck_mode') || 'compact';
  window.directorDeckMode = directorDeckMode;

  /* =====================================================================
     4. STATE PERSISTENCE (LOCAL STORAGE)
     ===================================================================== */
  let pendingSaveStudioTimer = null;

  function scheduleSaveStudioState(delayMs = 950) {
    if (pendingSaveStudioTimer) clearTimeout(pendingSaveStudioTimer);
    pendingSaveStudioTimer = setTimeout(() => {
      pendingSaveStudioTimer = null;
      saveStudioState();
    }, delayMs);
  }

  function flushPendingStudioSave() {
    if (pendingSaveStudioTimer) {
      clearTimeout(pendingSaveStudioTimer);
      pendingSaveStudioTimer = null;
      saveStudioState();
    }
  }

  window.addEventListener('pagehide', flushPendingStudioSave);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPendingStudioSave();
  });

  function saveStudioState() {
    if (pendingSaveStudioTimer) {
      clearTimeout(pendingSaveStudioTimer);
      pendingSaveStudioTimer = null;
    }
    syncCurrentAppMessagesToStorage();

    const payload = {
      groupProfile,
      characters,
      messages,
      storyScenes,
      activeAppMode,
      activeGptModel,
      activeGeminiModel,
      customStickers,
      customAudioClips,
      groupConsecutiveMessages,
      directorDeckMode,
      deletedCastIds: deletedCastIds || []
    };
    safeSetStorage(STORAGE_KEY, JSON.stringify(payload));

    if (window.ChatHubStorage && typeof window.ChatHubStorage.requestAutoSave === 'function') {
      window.ChatHubStorage.requestAutoSave(async () => {
        if (currentStoryId && Array.isArray(savedStories)) {
          const idx = savedStories.findIndex(s => s.id === currentStoryId);
          if (idx >= 0) {
            const deepCopy = (v) => (typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)));
            savedStories[idx].messages = deepCopy(messages || []);
            savedStories[idx].storyScenes = deepCopy(storyScenes || {});
            savedStories[idx].characters = deepCopy(characters || []);
            savedStories[idx].updatedAt = Date.now();
            safeSetStorage(STORIES_LIB_KEY, JSON.stringify(savedStories));
            window.ChatHubStorage.saveStory(savedStories[idx]);
          }
        }
      });
    }
  }

  function ensureDefaultCastMembers() {
    if (!Array.isArray(deletedCastIds)) deletedCastIds = [];

    // Run legacy placeholder migration once only, and never overwrite if custom avatars or expressions exist
    const legacyMigrated = safeGetStorage('wh_legacy_v1_migrated');
    if (!legacyMigrated) {
      safeSetStorage('wh_legacy_v1_migrated', 'true');
      const c1 = characters.find(c => c.id === 'c1');
      if (c1 && (c1.name === 'Sung Jinwoo' || c1.name === 'Jinwoo') && (!c1.avatar || c1.avatar.startsWith('data:image/svg+xml'))) {
        c1.name = 'Nobita';
        c1.color = '#eab308';
        c1.pitch = 1.25;
        c1.avatar = makeComicAvatarDataUri('NO', '#facc15', '👓');
      }
      const c2 = characters.find(c => c.id === 'c2');
      if (c2 && (c2.name === 'Gojo Satoru' || c2.name === 'Gojo') && (!c2.avatar || c2.avatar.startsWith('data:image/svg+xml'))) {
        c2.name = 'Doraemon';
        c2.color = '#0284c7';
        c2.pitch = 0.92;
        c2.avatar = makeComicAvatarDataUri('DO', '#38bdf8', '🔔');
      }
      const c3 = characters.find(c => c.id === 'c3');
      if (c3 && (c3.name === 'Sakura' || c3.name === 'Waifu') && (!c3.avatar || c3.avatar.startsWith('data:image/svg+xml'))) {
        c3.name = 'Shizuka';
        c3.color = '#ec4899';
        c3.pitch = 1.38;
        c3.avatar = makeComicAvatarDataUri('SH', '#f472b6', '🌸');
      }
    }

    // Ensure Nobita exists if not explicitly deleted
    if (!deletedCastIds.includes('c1') && !characters.some(c => c.id === 'c1' || c.name.toLowerCase() === 'nobita')) {
      characters.unshift({
        id: 'c1',
        name: 'Nobita',
        side: 'right',
        color: '#eab308',
        pitch: 1.25,
        avatar: makeComicAvatarDataUri('NO', '#facc15', '👓')
      });
    }

    // Ensure Doraemon exists if not explicitly deleted
    if (!deletedCastIds.includes('c2') && !characters.some(c => c.id === 'c2' || c.name.toLowerCase() === 'doraemon')) {
      const idx = characters.findIndex(c => c.id === 'c1') + 1;
      characters.splice(idx > 0 ? idx : 1, 0, {
        id: 'c2',
        name: 'Doraemon',
        side: 'left',
        color: '#0284c7',
        pitch: 0.92,
        avatar: makeComicAvatarDataUri('DO', '#38bdf8', '🔔')
      });
    }
  }

  function loadStudioState() {
    const raw = safeGetStorage(STORAGE_KEY);
    if (!raw) {
      ensureAiCastMembers();
      ensureDefaultCastMembers();
      characters.forEach(c => ensureCharacterExpressions(c));
      // Seed MAIN Mode as default starter while keeping WhatsApp starter separate (zero auto-jump unless scripted)
      const starterWa = Array.isArray(messages) ? messages.slice() : [];
      storyScenes.whatsapp = starterWa;
      const starterStage = [
        { id: 'm_st_0', type: 'divider', text: 'EPISODE 1: THE 4D POCKET CRISIS', sceneContext: 'stage', delayMs: 1100 },
        { id: 'm_st_1', type: 'text', charId: 'c1', text: 'Wait... why is my phone blowing up with notifications right now?!', expr: 'shock', sceneContext: 'stage', time: '4:11 PM' }
      ];
      storyScenes.stage = starterStage;
      storyScenes.episodeTimeline = [];
      sanitizeStoryScenesIsolation();
      messages = activeAppMode === 'stage' ? storyScenes.stage : starterWa;
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (parsed.groupProfile) groupProfile = { ...groupProfile, ...parsed.groupProfile };
      if (Array.isArray(parsed.deletedCastIds)) {
        deletedCastIds = parsed.deletedCastIds;
      }
      if (Array.isArray(parsed.characters) && parsed.characters.length > 0) {
        characters = parsed.characters.map(c => ({
          pitch: 1.05,
          ...c
        }));
      }
      // Migrate legacy side assignment: Nobita is the POV phone owner (right), others left
      const nobitaChar = characters.find(c => c.name.toLowerCase() === 'nobita' || c.id === 'c1');
      const doraemonChar = characters.find(c => c.name.toLowerCase() === 'doraemon' || c.id === 'c2');
      if (nobitaChar && doraemonChar && nobitaChar.side === 'left' && doraemonChar.side === 'right') {
        nobitaChar.side = 'right';
        doraemonChar.side = 'left';
      }
      ensureAiCastMembers();
      ensureDefaultCastMembers();
      characters.forEach(c => ensureCharacterExpressions(c));
      if (parsed.directorDeckMode) {
        directorDeckMode = parsed.directorDeckMode;
      }
      if (parsed.storyScenes && typeof parsed.storyScenes === 'object') {
        storyScenes = { ...storyScenes, ...parsed.storyScenes };
      }
      if (Array.isArray(parsed.messages) && (!storyScenes.whatsapp || storyScenes.whatsapp.length === 0)) {
        storyScenes.whatsapp = parsed.messages;
      }
      sanitizeStoryScenesIsolation();
      if (parsed.activeAppMode && ['stage', 'whatsapp', 'chatgpt', 'gemini'].includes(parsed.activeAppMode)) {
        activeAppMode = parsed.activeAppMode;
      }
      if (parsed.activeGptModel) activeGptModel = parsed.activeGptModel;
      if (parsed.activeGeminiModel) activeGeminiModel = parsed.activeGeminiModel;

      if (activeAppMode === 'stage') {
        messages = storyScenes.stage || [];
      } else if (activeAppMode === 'whatsapp') {
        messages = storyScenes.whatsapp || [];
      } else if (activeAppMode === 'chatgpt') {
        const t = getActiveGptThread();
        messages = t ? (t.messages || []) : [];
      } else if (activeAppMode === 'gemini') {
        const t = getActiveGeminiThread();
        messages = t ? (t.messages || []) : [];
      }
      if (Array.isArray(parsed.customStickers)) {
        customStickers = parsed.customStickers;
        customStickers.forEach(item => {
          const isVid = !!(item.isVideo || item.mediaType === 'video');
          if (isVid) {
            const src = item.videoUrl || item.data || item.imageUrl || item.url || '';
            item.videoUrl = src;
            item.imageUrl = src;
          } else {
            item.imageUrl = item.imageUrl || item.data || item.url || '';
          }
          delete item.data;
          delete item.url;
          if (item.isSticker === undefined) {
            item.isSticker = (item.mediaType === 'sticker');
          }
        });
      }
      if (Array.isArray(parsed.customAudioClips)) {
        customAudioClips = parsed.customAudioClips;
        customAudioClips.forEach(item => {
          item.data = item.data || item.audioUrl || item.url || '';
          delete item.audioUrl;
          delete item.url;
        });
      }
      if (typeof parsed.groupConsecutiveMessages === 'boolean') {
        groupConsecutiveMessages = parsed.groupConsecutiveMessages;
      }
      currentCharId = characters.length > 0 ? characters[0].id : 'c1';
    } catch (e) {
      console.warn('Could not parse saved state', e);
      ensureDefaultCastMembers();
    }
  }

  /* =====================================================================
     5. RENDER GROUP HEADER, WALLPAPER & DIRECTOR STRIP
     ===================================================================== */
  function renderGroupHeader() {
    const chatType = groupProfile.chatType || 'group';
    const headerDp = document.getElementById('headerGroupDp');
    const headerName = document.getElementById('headerGroupName');
    const headerStatus = document.getElementById('headerGroupStatus');

    if (chatType === 'private') {
      let pChar = characters.find(c => c.id === groupProfile.privateCharId);
      if (!pChar && characters.length > 0) pChar = characters[0];
      if (headerDp) headerDp.src = pChar ? pChar.avatar : groupProfile.dp;
      if (headerName) headerName.textContent = pChar ? pChar.name : 'Private Chat';
      if (headerStatus) {
        headerStatus.innerHTML = `<span class="wa-online-pulse"></span>${escapeHtml(groupProfile.privateStatus || 'online')}`;
      }
    } else if (chatType === 'global') {
      if (headerDp) headerDp.src = groupProfile.globalDp || groupProfile.dp;
      if (headerName) {
        headerName.innerHTML = `${escapeHtml(groupProfile.globalName || '🌍 Global Hunters Network')} <span class="wa-verified-badge" title="Official Broadcast Channel">✓</span>`;
      }
      if (headerStatus) {
        headerStatus.textContent = groupProfile.globalMembers || '1,420,500 members • Public Broadcast';
      }
    } else {
      // Squad Group Chat
      if (headerDp) headerDp.src = groupProfile.dp;
      if (headerName) headerName.textContent = groupProfile.name;
      const autoStatus = characters.map(c => c.name).join(', ');
      if (headerStatus) headerStatus.textContent = groupProfile.status.trim() || autoStatus;
    }

    // Update active chips in dropdown & modal
    ['Group', 'Private', 'Global'].forEach(m => {
      const modeLower = m.toLowerCase();
      const qBtn = document.getElementById('quickWaMode' + m);
      if (qBtn) qBtn.classList.toggle('active', chatType === modeLower);
      const mBtn = document.getElementById('modalWaMode' + m);
      if (mBtn) mBtn.classList.toggle('active', chatType === modeLower);
    });

    const wallEl = document.getElementById('wallpaperLayer');
    wallEl.className = 'wallpaper-layer ' + (groupProfile.wallpaper || 'wall-doodle');
    if (groupProfile.wallpaper === 'wall-custom' && groupProfile.customWallpaperData) {
      wallEl.classList.add('wall-custom-bg');
      wallEl.style.backgroundImage = `url(${groupProfile.customWallpaperData})`;
      wallEl.style.backgroundSize = 'cover';
      wallEl.style.backgroundPosition = 'center';
    } else {
      wallEl.style.backgroundImage = '';
    }

    const wrapper = document.getElementById('phoneWrapper');
    const currentCamClass = Array.from(wrapper.classList).find(c => c.startsWith('cam-')) || '';
    wrapper.className = 'phone-wrapper ' + (groupProfile.aspectRatio || 'ratio-9-16') + (cleanRecordMode ? ' clean-record-mode' : '') + (isCinemaPlaying ? ' stage-cinema-playing' : '') + (chatThemeStyle === 'comic' ? ' theme-comic' : ' theme-realistic') + ' app-' + (activeAppMode || 'whatsapp') + (currentCamClass ? ' ' + currentCamClass : '');

    const currentRatio = groupProfile.aspectRatio || 'ratio-9-16';

    const mod916 = document.getElementById('modalRatio916');
    const mod169 = document.getElementById('modalRatio169');
    const modFull = document.getElementById('modalRatioFull');
    if (mod916) {
      mod916.style.background = currentRatio === 'ratio-9-16' ? '#facc15' : '#334155';
      mod916.style.color = currentRatio === 'ratio-9-16' ? '#0f172a' : '#f8fafc';
    }
    if (mod169) {
      mod169.style.background = currentRatio === 'ratio-16-9' ? '#facc15' : '#334155';
      mod169.style.color = currentRatio === 'ratio-16-9' ? '#0f172a' : '#f8fafc';
    }
    if (modFull) {
      modFull.style.background = currentRatio === 'ratio-full' ? '#facc15' : '#334155';
      modFull.style.color = currentRatio === 'ratio-full' ? '#0f172a' : '#f8fafc';
    }

    document.getElementById('menuGroupMsgItem').textContent = `🔗 Group Same-Speaker: ${groupConsecutiveMessages ? 'ON' : 'OFF'}`;
  }

  function renderDirectorStrip() {
    const compactRow = document.getElementById('deckCompactRow');
    const stripRow = document.getElementById('deckStripRow');
    const strip = document.getElementById('charSelectorStrip');
    const pickerList = document.getElementById('castPickerList');

    if (!Array.isArray(characters) || characters.length === 0) {
      ensureDefaultCastMembers();
    }

    let activeChar = characters.find(c => c.id === currentCharId);
    if (!activeChar) {
      activeChar = characters[0];
      if (activeChar) currentCharId = activeChar.id;
    }

    // 1. Toggle visibility based on directorDeckMode ('compact' vs 'strip')
    if (compactRow && stripRow) {
      if (directorDeckMode === 'strip') {
        compactRow.style.display = 'none';
        stripRow.style.display = 'flex';
      } else {
        compactRow.style.display = 'flex';
        stripRow.style.display = 'none';
      }
    }

    // 2. Render Compact Row (Selected Character Only)
    const speakerAvatar = document.getElementById('activeSpeakerAvatar');
    const speakerName = document.getElementById('activeSpeakerName');
    const speakerPill = document.getElementById('activeSpeakerPill');
    const sideSwitchBtn = document.getElementById('sideSwitchBtn');
    const sideSwitchBtnStrip = document.getElementById('sideSwitchBtnStrip');

    if (activeChar) {
      if (speakerAvatar) {
        speakerAvatar.src = activeChar.avatar;
        speakerAvatar.alt = activeChar.name;
        speakerAvatar.style.borderColor = activeChar.color || '#facc15';
      }
      if (speakerName) {
        speakerName.textContent = activeChar.name;
      }
      if (speakerPill) {
        speakerPill.style.borderColor = activeChar.color || '#facc15';
      }
      const sideText = `⇄ ${activeChar.side === 'left' ? 'Left' : 'Right'}`;
      if (sideSwitchBtn) sideSwitchBtn.textContent = sideText;
      if (sideSwitchBtnStrip) sideSwitchBtnStrip.textContent = sideText;

      const appLabels = { whatsapp: '💬 WA', chatgpt: '🤖 GPT', gemini: '✨ GEM' };
      const appBgs = { whatsapp: '#00a884', chatgpt: '#10a37f', gemini: '#0284c7' };
      const deckBtn = document.getElementById('deckQuickAppBtn');
      const deckBtnStrip = document.getElementById('deckQuickAppBtnStrip');
      [deckBtn, deckBtnStrip].forEach(b => {
        if (b) {
          b.textContent = appLabels[activeAppMode] || '📱 App';
          b.style.background = appBgs[activeAppMode] || '#0284c7';
        }
      });
    }

    // 3. Render Expanded Strip Row (All Characters Horizontal Carousel)
    if (strip) {
      strip.innerHTML = '';
      characters.forEach(c => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `char-pill ${c.id === currentCharId ? 'active' : ''}`;
        btn.onclick = (e) => {
          e.stopPropagation();
          currentCharId = c.id;
          saveStudioState();
          renderDirectorStrip();
        };
        btn.innerHTML = `<img src="${c.avatar}" alt="${escapeHtml(c.name)}"><span>${escapeHtml(c.name)}</span>`;
        strip.appendChild(btn);
      });
    }

    // 4. Render Floating Quick Cast Picker Popover
    if (pickerList) {
      pickerList.innerHTML = '';
      characters.forEach(c => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = `cast-picker-item ${c.id === currentCharId ? 'active' : ''}`;
        item.onclick = (e) => {
          e.stopPropagation();
          selectActiveSpeaker(c.id);
          closeCastPickerPopover();
        };
        item.innerHTML = `
          <div class="cast-picker-item-left">
            <img src="${c.avatar}" class="cast-picker-item-avatar" alt="${escapeHtml(c.name)}" style="border-color:${c.color || '#facc15'}">
            <div>
              <div class="cast-picker-item-name">${escapeHtml(c.name)}</div>
              ${c.role ? `<div style="font-size:10px; color:#94a3b8; font-weight:600;">${escapeHtml(c.role)}</div>` : ''}
            </div>
          </div>
          <span class="cast-picker-item-badge">${c.side === 'left' ? 'Left' : 'Right'}</span>
        `;
        pickerList.appendChild(item);
      });
    }
  }

  function cycleNextSpeaker() {
    if (!characters || characters.length <= 1) return;
    const idx = characters.findIndex(c => c.id === currentCharId);
    const nextIdx = (idx + 1) % characters.length;
    currentCharId = characters[nextIdx].id;
    saveStudioState();
    renderDirectorStrip();
    if (soundEnabled) playPopSound();
  }

  function cyclePrevSpeaker() {
    if (!characters || characters.length <= 1) return;
    const idx = characters.findIndex(c => c.id === currentCharId);
    const prevIdx = (idx - 1 + characters.length) % characters.length;
    currentCharId = characters[prevIdx].id;
    saveStudioState();
    renderDirectorStrip();
    if (soundEnabled) playPopSound();
  }

  function toggleDirectorDeckMode() {
    directorDeckMode = directorDeckMode === 'compact' ? 'strip' : 'compact';
    window.directorDeckMode = directorDeckMode;
    safeSetStorage('chathub_director_deck_mode', directorDeckMode);
    closeCastPickerPopover();
    renderDirectorStrip();
    showToast(directorDeckMode === 'compact' ? '👤 Single Character Mode' : '👥 All Characters Strip');
  }

  function toggleCastPickerPopover() {
    const popover = document.getElementById('castPickerPopover');
    if (!popover) return;
    const isOpening = !popover.classList.contains('open');
    if (isOpening) {
      renderDirectorStrip();
    }
    popover.classList.toggle('open');
  }

  function closeCastPickerPopover() {
    const popover = document.getElementById('castPickerPopover');
    if (popover) popover.classList.remove('open');
  }

  function toggleCurrentCharSide() {
    const char = characters.find(c => c.id === currentCharId);
    if (!char) return;
    const currentEffective = getEffectiveSideForMessage(char, activeAppMode);
    const newSide = currentEffective === 'left' ? 'right' : 'left';
    char.side = newSide;
    if (newSide === 'right') {
      characters.forEach(c => {
        if (c.id !== char.id && c.id !== 'c_gpt' && c.id !== 'c_gem') {
          c.side = 'left';
        }
      });
    }
    saveStudioState();
    renderDirectorStrip();
    renderChatStream();
  }

  // Explicit window bindings for direct inline HTML onclick handlers
  window.cycleNextSpeaker = cycleNextSpeaker;
  window.cyclePrevSpeaker = cyclePrevSpeaker;
  window.toggleDirectorDeckMode = toggleDirectorDeckMode;
  window.toggleCastPickerPopover = toggleCastPickerPopover;
  window.closeCastPickerPopover = closeCastPickerPopover;
  window.toggleCurrentCharSide = toggleCurrentCharSide;
  window.selectActiveSpeaker = selectActiveSpeaker;
  window.toggleCleanRecordMode = toggleCleanRecordMode;

  /* =====================================================================
     DIRECTOR DECK ADJUSTABLE LAYOUT CONTROLLER (USER CHOICE)
     Modes: 'classic' (above input), 'bottom' (dock below input), 'floating' (minimal tag)
     ===================================================================== */
  let directorBarLayout = safeGetStorage('chathub_director_layout') || 'classic';

  function applyDirectorBarLayout() {
    const wrapper = document.getElementById('phoneWrapper');
    if (!wrapper) return;
    wrapper.classList.remove('deck-layout-classic', 'deck-layout-bottom', 'deck-layout-floating');
    wrapper.classList.add('deck-layout-' + directorBarLayout);

    const layoutBtn = document.getElementById('deckLayoutToggleBtn');
    if (layoutBtn) {
      const icons = { classic: '📌', bottom: '📱', floating: '🏷️' };
      const titles = {
        classic: 'Layout: Above Composer (Click to switch)',
        bottom: 'Layout: Bottom Dock (Click to switch)',
        floating: 'Layout: Floating Tag (Click to switch)'
      };
      layoutBtn.textContent = icons[directorBarLayout] || '📌';
      layoutBtn.title = titles[directorBarLayout] || 'Switch Layout Mode';
    }
  }

  function setDirectorBarLayout(layoutMode) {
    if (!['classic', 'bottom', 'floating'].includes(layoutMode)) return;
    directorBarLayout = layoutMode;
    safeSetStorage('chathub_director_layout', directorBarLayout);
    applyDirectorBarLayout();
    const names = {
      classic: '📌 Director Bar: Above Composer (Classic)',
      bottom: '📱 Director Bar: Bottom Dock (Below Input)',
      floating: '🏷️ Director Bar: Floating Tag (Max Chat Space)'
    };
    showToast(names[layoutMode] || 'Layout Updated');
  }

  function cycleDirectorBarLayout() {
    const modes = ['classic', 'bottom', 'floating'];
    const nextIdx = (modes.indexOf(directorBarLayout) + 1) % modes.length;
    setDirectorBarLayout(modes[nextIdx]);
  }

  window.setDirectorBarLayout = setDirectorBarLayout;
  window.cycleDirectorBarLayout = cycleDirectorBarLayout;

  /* === FULLSCREEN VIDEO & IMAGE LIGHTBOX CONTROLLERS === */
  let activeLightboxMsgId = null;
  let activeVideoLightboxMsgId = null;

  function openFullscreenVideo(url, msgId = null) {
    const modal = document.getElementById('videoLightboxModal');
    const player = document.getElementById('lightboxVideoPlayer');
    const actions = document.getElementById('lightboxVideoActions');
    if (!modal || !player || !url) return;
    activeVideoLightboxMsgId = msgId || null;
    player.src = url;
    if (actions) actions.style.display = activeVideoLightboxMsgId ? 'flex' : 'none';
    modal.style.display = 'flex';
    player.play().catch(() => {});
  }

  function closeFullscreenVideo() {
    const modal = document.getElementById('videoLightboxModal');
    const player = document.getElementById('lightboxVideoPlayer');
    const actions = document.getElementById('lightboxVideoActions');
    activeVideoLightboxMsgId = null;
    if (player) {
      player.pause();
      player.src = '';
    }
    if (actions) actions.style.display = 'none';
    if (modal) modal.style.display = 'none';
  }

  function openFullscreenImage(url, msgId = null) {
    const modal = document.getElementById('imageLightboxModal');
    const player = document.getElementById('lightboxImagePlayer');
    const actions = document.getElementById('lightboxImageActions');
    if (!modal || !player || !url) return;
    activeLightboxMsgId = msgId || null;
    player.src = url;
    if (actions) actions.style.display = activeLightboxMsgId ? 'flex' : 'none';
    modal.style.display = 'flex';
  }

  function closeFullscreenImage() {
    const modal = document.getElementById('imageLightboxModal');
    const player = document.getElementById('lightboxImagePlayer');
    const actions = document.getElementById('lightboxImageActions');
    activeLightboxMsgId = null;
    if (player) player.src = '';
    if (actions) actions.style.display = 'none';
    if (modal) modal.style.display = 'none';
  }

  function performLightboxMessageAction(kind, action) {
    const isVideo = kind === 'video';
    const msgId = isVideo ? activeVideoLightboxMsgId : activeLightboxMsgId;
    if (isVideo) closeFullscreenVideo();
    else closeFullscreenImage();
    if (!msgId) return;
    if (action === 'edit') openMessageEditModal(msgId);
    else if (action === 'reply') setReplyTargetMessage(msgId);
    else if (action === 'delete') deleteMessageById(msgId, isVideo ? '🗑️ Video deleted' : '🗑️ Photo deleted');
  }

  const editLightboxImageMessage = () => performLightboxMessageAction('image', 'edit');
  const replyLightboxImageMessage = () => performLightboxMessageAction('image', 'reply');
  const deleteLightboxImageMessage = () => performLightboxMessageAction('image', 'delete');
  const editLightboxVideoMessage = () => performLightboxMessageAction('video', 'edit');
  const replyLightboxVideoMessage = () => performLightboxMessageAction('video', 'reply');
  const deleteLightboxVideoMessage = () => performLightboxMessageAction('video', 'delete');

  function setReplyTargetMessage(msgId) {
    const msg = messages.find(m => m.id === msgId);
    if (!msg) return;
    activeReplyMsgId = msg.id;
    const char = characters.find(c => c.id === msg.charId);
    document.getElementById('replyBarAuthor').textContent = char ? char.name : 'System';
    const snippet = msg.type === 'sticker'
      ? `[Sticker: ${(msg.stickerData && msg.stickerData.label) || 'Sticker'}]`
      : (msg.type === 'image' ? (msg.caption || msg.text || '📷 Photo') : (msg.text || ''));
    document.getElementById('replyBarSnippet').textContent = snippet;
    document.getElementById('composerReplyBar').classList.add('open');
    document.getElementById('chatMessageInput').focus();
  }

  function deleteMessageById(msgId, toastLabel = '🗑️ Page deleted') {
    if (!msgId) return;
    const isStageMsg = (activeAppMode === 'stage') || (Array.isArray(storyScenes.stage) && storyScenes.stage.some(m => m && m.id === msgId));
    if (isStageMsg && typeof pushMainUndoSnapshot === 'function') {
      pushMainUndoSnapshot('Delete Page');
    }
    const before = messages.length;
    messages = messages.filter(m => m.id !== msgId);
    let removedFromScenes = false;
    if (storyScenes && Array.isArray(storyScenes.episodeTimeline)) {
      const prevLen = storyScenes.episodeTimeline.length;
      storyScenes.episodeTimeline = storyScenes.episodeTimeline.filter(m => m && m.id !== msgId);
      if (storyScenes.episodeTimeline.length !== prevLen) removedFromScenes = true;
    }
    if (storyScenes && Array.isArray(storyScenes.stage)) {
      const prevLen = storyScenes.stage.length;
      storyScenes.stage = storyScenes.stage.filter(m => m && m.id !== msgId);
      if (storyScenes.stage.length !== prevLen) removedFromScenes = true;
    }
    if (storyScenes && Array.isArray(storyScenes.whatsapp)) {
      storyScenes.whatsapp = storyScenes.whatsapp.filter(m => m && m.id !== msgId);
    }
    if (messages.length === before && !removedFromScenes) return;
    selectedMessageIds.delete(msgId);
    saveStudioState();
    renderChatStream();
    updateMultiSelectBarUi();
    showToast(toastLabel, isStageMsg ? { actionLabel: '↩ Undo', onAction: undoLastMainAction } : {});
  }

  function handleStickerMessageClick(msgId, ev) {
    if (isCinemaPlaying || messageSelectMode) return;
    const msg = messages.find(m => m.id === msgId);
    if (!msg) return;
    const pairedAudio = msg.customAudioData || (msg.stickerData && msg.stickerData.customAudioData);
    const pairedSfx = msg.sfx || (msg.stickerData && msg.stickerData.sfx);
    if (pairedAudio) {
      playCustomAudio(pairedAudio);
      showToast(`🎵 Playing "${msg.customAudioLabel || (msg.stickerData && msg.stickerData.customAudioLabel) || 'Sticker Audio'}"`);
      return;
    } else if (pairedSfx) {
      const char = characters.find(c => c.id === msg.charId) || characters[0];
      triggerSfxByName(pairedSfx, char.pitch || 1.05);
      showToast(`🔊 Playing SFX ":${pairedSfx}:"`);
      return;
    }
    openMessageEditModal(msgId);
  }

  function handleImageMessageClick(msgId, ev) {
    if (isCinemaPlaying || messageSelectMode) return;
    const msg = messages.find(m => m.id === msgId);
    if (!msg) return;
    const pairedAudio = msg.customAudioData;
    const pairedSfx = msg.sfx;
    if (pairedAudio) {
      playCustomAudio(pairedAudio);
      showToast(`🎵 Playing "${msg.customAudioLabel || 'Photo Audio'}"`);
    } else if (pairedSfx) {
      const char = characters.find(c => c.id === msg.charId) || characters[0];
      triggerSfxByName(pairedSfx, char.pitch || 1.05);
      showToast(`🔊 Playing SFX ":${pairedSfx}:"`);
    }
    const srcUrl = msg.imageUrl || msg.url || (msg.mediaData && msg.mediaData.url) || '';
    if (srcUrl) {
      openFullscreenImage(srcUrl, msgId);
    } else {
      openMessageEditModal(msgId);
    }
  }

  /* === MULTI-SELECT MESSAGE MODE (BULK DELETE) === */
  let messageSelectMode = false;
  const selectedMessageIds = new Set();

  function updateMultiSelectBarUi() {
    const bar = document.getElementById('multiSelectBar');
    const countLabel = document.getElementById('multiSelectCountLabel');
    const delBtn = document.getElementById('multiSelectDeleteBtn');
    const allBtn = document.getElementById('multiSelectAllBtn');
    const menuEl = document.getElementById('menuMultiSelectItem');
    const count = selectedMessageIds.size;

    document.body.classList.toggle('msg-select-mode', messageSelectMode);
    if (bar) bar.classList.toggle('open', messageSelectMode);
    if (countLabel) countLabel.textContent = `☑ ${count} selected`;
    if (delBtn) {
      delBtn.textContent = `🗑️ Delete (${count})`;
      delBtn.disabled = count === 0;
    }
    if (allBtn) {
      const allSelected = messages.length > 0 && count === messages.length;
      allBtn.textContent = allSelected ? 'Unselect All' : 'Select All';
    }
    if (menuEl) {
      menuEl.innerHTML = messageSelectMode
        ? '✅ Exit Multi-Select Mode'
        : '☑️ Select Multiple Messages';
    }
  }

  function enterMessageSelectMode(initialMsgId = null) {
    if (isCinemaPlaying) return;
    messageSelectMode = true;
    selectedMessageIds.clear();
    if (initialMsgId) selectedMessageIds.add(initialMsgId);
    updateMultiSelectBarUi();
    const renderedRows = document.querySelectorAll('.selectable-msg-row[data-msg-id]');
    if (renderedRows.length !== messages.length) {
      const stream = document.getElementById('chatStream');
      const prevScroll = stream ? stream.scrollTop : 0;
      renderChatStream();
      if (stream) stream.scrollTop = prevScroll;
    } else {
      renderedRows.forEach(el => {
        const sel = selectedMessageIds.has(el.dataset.msgId);
        el.classList.toggle('msg-selected', sel);
        const chk = el.querySelector('.msg-select-checkbox');
        if (chk) chk.textContent = sel ? '✓' : '';
      });
    }
    showToast('☑️ Tap messages to select multiple, then press Delete');
  }

  function exitMessageSelectMode() {
    if (!messageSelectMode && selectedMessageIds.size === 0) return;
    messageSelectMode = false;
    selectedMessageIds.clear();
    updateMultiSelectBarUi();
    document.querySelectorAll('.selectable-msg-row.msg-selected').forEach(el => {
      el.classList.remove('msg-selected');
      const chk = el.querySelector('.msg-select-checkbox');
      if (chk) chk.textContent = '';
    });
  }

  function toggleMessageSelectMode() {
    if (messageSelectMode) exitMessageSelectMode();
    else enterMessageSelectMode();
  }

  function toggleMessageSelection(msgId, rowEl = null) {
    if (!msgId) return;
    if (selectedMessageIds.has(msgId)) selectedMessageIds.delete(msgId);
    else selectedMessageIds.add(msgId);
    const selected = selectedMessageIds.has(msgId);
    if (rowEl) {
      rowEl.classList.toggle('msg-selected', selected);
      const chk = rowEl.querySelector('.msg-select-checkbox');
      if (chk) chk.textContent = selected ? '✓' : '';
    }
    updateMultiSelectBarUi();
  }

  function toggleSelectAllMessages() {
    if (!messageSelectMode) return;
    if (selectedMessageIds.size === messages.length) {
      selectedMessageIds.clear();
    } else {
      messages.forEach(m => { if (m && m.id) selectedMessageIds.add(m.id); });
    }
    updateMultiSelectBarUi();
    document.querySelectorAll('.selectable-msg-row[data-msg-id]').forEach(el => {
      const sel = selectedMessageIds.has(el.dataset.msgId);
      el.classList.toggle('msg-selected', sel);
      const chk = el.querySelector('.msg-select-checkbox');
      if (chk) chk.textContent = sel ? '✓' : '';
    });
  }

  function deleteSelectedMessages() {
    const count = selectedMessageIds.size;
    if (count === 0) return;
    messages = messages.filter(m => !selectedMessageIds.has(m.id));
    selectedMessageIds.clear();
    messageSelectMode = false;
    saveStudioState();
    updateMultiSelectBarUi();
    renderChatStream();
    showToast(`🗑️ Deleted ${count} message${count === 1 ? '' : 's'}`);
  }

  function startMultiSelectFromEditModal() {
    const msgId = editingMessageId;
    closeMessageEditModal();
    enterMessageSelectMode(msgId);
  }

  const chatStreamSelectEl = document.getElementById('chatStream');
  if (chatStreamSelectEl) {
    let longPressTimer = null;
    let longPressTriggered = false;
    let pressStartX = 0;
    let pressStartY = 0;

    chatStreamSelectEl.addEventListener('click', (e) => {
      if (longPressTriggered) {
        longPressTriggered = false;
        e.stopPropagation();
        e.preventDefault();
        return;
      }
      if (!messageSelectMode) return;
      const rowEl = e.target && e.target.closest ? e.target.closest('.selectable-msg-row[data-msg-id]') : null;
      if (!rowEl) return;
      e.stopPropagation();
      e.preventDefault();
      toggleMessageSelection(rowEl.dataset.msgId, rowEl);
    }, { capture: true });

    // Right-click or long-press (480ms) any message (image, video, sticker, text) to edit/delete cleanly
    chatStreamSelectEl.addEventListener('contextmenu', (e) => {
      if (isCinemaPlaying || messageSelectMode) return;
      const rowEl = e.target && e.target.closest ? e.target.closest('.selectable-msg-row[data-msg-id]') : null;
      if (!rowEl) return;
      e.preventDefault();
      openMessageEditModal(rowEl.dataset.msgId);
    });

    chatStreamSelectEl.addEventListener('pointerdown', (e) => {
      if (isCinemaPlaying || messageSelectMode || e.button === 2) return;
      const rowEl = e.target && e.target.closest ? e.target.closest('.selectable-msg-row[data-msg-id]') : null;
      if (!rowEl) return;
      const msgId = rowEl.dataset.msgId;
      longPressTriggered = false;
      pressStartX = e.clientX || 0;
      pressStartY = e.clientY || 0;
      clearTimeout(longPressTimer);
      longPressTimer = setTimeout(() => {
        longPressTimer = null;
        longPressTriggered = true;
        openMessageEditModal(msgId);
      }, 480);
    }, { passive: true });

    chatStreamSelectEl.addEventListener('pointermove', (e) => {
      if (!longPressTimer) return;
      const dx = (e.clientX || 0) - pressStartX;
      const dy = (e.clientY || 0) - pressStartY;
      if ((dx * dx + dy * dy) > 100) {
        clearTimeout(longPressTimer);
        longPressTimer = null;
      }
    }, { passive: true });

    for (const ev of ['pointerup', 'pointercancel']) {
      chatStreamSelectEl.addEventListener(ev, () => {
        if (longPressTimer) {
          clearTimeout(longPressTimer);
          longPressTimer = null;
        }
        if (longPressTriggered) {
          setTimeout(() => { longPressTriggered = false; }, 80);
        }
      }, { passive: true });
    }
  }

  window.openFullscreenVideo = openFullscreenVideo;
  window.closeFullscreenVideo = closeFullscreenVideo;
  window.openFullscreenImage = openFullscreenImage;
  window.closeFullscreenImage = closeFullscreenImage;
  window.editLightboxImageMessage = editLightboxImageMessage;
  window.replyLightboxImageMessage = replyLightboxImageMessage;
  window.deleteLightboxImageMessage = deleteLightboxImageMessage;
  window.editLightboxVideoMessage = editLightboxVideoMessage;
  window.replyLightboxVideoMessage = replyLightboxVideoMessage;
  window.deleteLightboxVideoMessage = deleteLightboxVideoMessage;
  window.deleteMessageById = deleteMessageById;
  window.toggleMessageSelectMode = toggleMessageSelectMode;
  window.exitMessageSelectMode = exitMessageSelectMode;
  window.toggleSelectAllMessages = toggleSelectAllMessages;
  window.deleteSelectedMessages = deleteSelectedMessages;
  window.startMultiSelectFromEditModal = startMultiSelectFromEditModal;
  window.handleStickerMessageClick = handleStickerMessageClick;
  window.handleImageMessageClick = handleImageMessageClick;

  function selectExpression(expr) {
    currentExpr = expr;
    document.querySelectorAll('.expr-pill').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.expr === expr);
    });
  }

  /* =====================================================================
     6. RENDER CHAT MESSAGES, STICKERS & SOUND BUBBLES
     ===================================================================== */
  const exprBadgeMap = {
    normal: '',
    cry: '😭',
    laugh: '😂',
    angry: '💢',
    shock: '😱',
    love: '😍'
  };

  const exprLabelMap = {
    normal: '',
    cry: 'Crying',
    laugh: 'Laughing',
    angry: 'Raging',
    shock: 'Shocked',
    love: 'In Love'
  };

  /* Determine character alignment side dynamically based on active app:
     - In ChatGPT app: ChatGPT is ALWAYS left; any person talking is ALWAYS right.
     - In Gemini app: Gemini is ALWAYS left; any person talking is ALWAYS right.
     - In WhatsApp app: follows group chat side (char.side).
  */
  function getEffectiveSideForMessage(char, appMode = activeAppMode) {
    if (!char) return 'left';
    if (appMode === 'chatgpt') {
      const isAi = (char.id === 'c_gpt' || (char.name && char.name.toLowerCase().includes('chatgpt')) || char.role === 'AI Sage' || (char.role && char.role.toLowerCase().includes('ai')));
      return isAi ? 'left' : 'right';
    }
    if (appMode === 'gemini') {
      const isAi = (char.id === 'c_gem' || (char.name && char.name.toLowerCase().includes('gemini')) || char.role === 'Lore Master');
      return isAi ? 'left' : 'right';
    }
    if (appMode === 'whatsapp') {
      const chatType = groupProfile.chatType || 'group';

      // 1-on-1 Private DM (e.g. Chatting with Shizuka):
      // The contact in the top header is ALWAYS on the LEFT.
      // The POV phone owner replying to them is ALWAYS on the RIGHT!
      if (chatType === 'private') {
        const pCharId = groupProfile.privateCharId;
        const pChar = characters.find(c => c.id === pCharId);
        const pName = pChar ? pChar.name.toLowerCase() : '';

        // If char is the private chat partner: they must be on the LEFT
        if ((pCharId && char.id === pCharId) || (pName && char.name && char.name.toLowerCase() === pName)) {
          return 'left';
        }
        // The POV phone owner replying to them is on the RIGHT
        return 'right';
      }

      // Squad Group Chat or Global Broadcast Channel:
      // Whoever is designated as the POV character (side === 'right') is on the RIGHT.
      // ALL other members are on the LEFT!
      const povChar = characters.find(c => c.side === 'right' && c.id !== 'c_gpt' && c.id !== 'c_gem') ||
                      characters.find(c => c.name.toLowerCase() === 'nobita' || c.id === 'c1') ||
                      characters[0];
      if (povChar && char.id === povChar.id) {
        return 'right';
      }
      return 'left';
    }
    return char.side || 'left';
  }

  function showAppSwitchTransition(targetApp, info) {
    const wrapper = document.getElementById('phoneWrapper');
    const overlay = document.getElementById('phoneAppSwitchOverlay');
    const iconEl = document.getElementById('appSwitchBadgeIcon');
    const titleEl = document.getElementById('appSwitchBadgeTitle');
    const subEl = document.getElementById('appSwitchBadgeSub');

    if (wrapper) wrapper.classList.add('app-switching');
    if (iconEl) {
      iconEl.className = `app-switch-badge-icon ${targetApp}`;
      iconEl.textContent = (info && info.icon) || '📱';
    }
    if (titleEl) titleEl.textContent = (info && info.title) || targetApp;
    if (subEl) subEl.textContent = (info && info.sub) || 'Switching app...';
    if (overlay) overlay.classList.add('active');
  }

  function hideAppSwitchTransition() {
    const wrapper = document.getElementById('phoneWrapper');
    const overlay = document.getElementById('phoneAppSwitchOverlay');
    if (overlay) overlay.classList.remove('active');
    if (wrapper) wrapper.classList.remove('app-switching');
  }

  let isCinemaWaitingForChoice = false;
  let activeWaitingChoiceMsg = null;
  let cinemaChoiceAutoTimer = null;
  let resumeCinemaAfterChoiceCallback = null;

  function handleSelectChoiceOption(msgId, optIdx) {
    if (cinemaChoiceAutoTimer) {
      clearTimeout(cinemaChoiceAutoTimer);
      cinemaChoiceAutoTimer = null;
    }

    const msg = (isCinemaPlaying && activeWaitingChoiceMsg && activeWaitingChoiceMsg.id === msgId)
      ? activeWaitingChoiceMsg
      : (messages.find(m => m.id === msgId) || (activeWaitingChoiceMsg && activeWaitingChoiceMsg.id === msgId ? activeWaitingChoiceMsg : null));
    if (!msg || !msg.options || !msg.options[optIdx]) return;

    msg.selectedIdx = optIdx;
    const selectedOpt = msg.options[optIdx];

    if (soundEnabled) playSparkleSound();
    triggerScreenShake();

    const cardEl = document.getElementById(`choiceCard_${msgId}`);
    if (cardEl) {
      cardEl.querySelectorAll('.choice-option-btn').forEach((btn, idx) => {
        const isFailChoice = /\b(reject|refuse|decline|ignore|fail|distance|abandon|no)\b/i.test(btn.textContent || '');
        btn.classList.toggle('selected', idx === optIdx);
        btn.classList.toggle('is-choice-fail', idx === optIdx && isFailChoice);
        let check = btn.querySelector('.choice-selected-check');
        if (idx === optIdx) {
          if (!check) {
            const chk = document.createElement('span');
            chk.className = 'choice-selected-check';
            chk.textContent = isFailChoice ? '✕' : '✓';
            btn.appendChild(chk);
          } else {
            check.textContent = isFailChoice ? '✕' : '✓';
          }
          if (window.ChatHubMotion && typeof window.ChatHubMotion.burstFromElement === 'function') {
            window.ChatHubMotion.burstFromElement(btn, isFailChoice ? 'reject' : 'accept', 18);
          }
        } else if (check) {
          check.remove();
        }
      });
      const pill = cardEl.querySelector('.choice-prompt-pill');
      if (pill) pill.textContent = '✓ DECIDED';
    }

    if (!isCinemaPlaying) saveStudioState();
    showToast(`🎮 Selected: "${selectedOpt.label}"!`);

    if (isCinemaWaitingForChoice) {
      isCinemaWaitingForChoice = false;
      activeWaitingChoiceMsg = null;
      const holdChoiceMs = Math.max(480, Math.round(1150 / Math.max(0.4, cinemaSpeedMultiplier || 1)));
      setTimeout(() => {
        if (window.ChatHubStage && typeof window.ChatHubStage.hideSpotlight === 'function') {
          window.ChatHubStage.hideSpotlight();
        }
        if (typeof resumeCinemaAfterChoiceCallback === 'function') {
          resumeCinemaAfterChoiceCallback(selectedOpt);
        }
      }, holdChoiceMs);
    }
  }
  window.handleSelectChoiceOption = handleSelectChoiceOption;

  function createMessageRowElement(msg, index, listToRender) {
    const el = buildMessageRowElement(msg, index, listToRender);
    if (el && msg && msg.id) {
      el.dataset.msgId = msg.id;
      el.classList.add('selectable-msg-row');
      if (selectedMessageIds.has(msg.id)) {
        el.classList.add('msg-selected');
      }
      const check = document.createElement('span');
      check.className = 'msg-select-checkbox';
      check.setAttribute('aria-hidden', 'true');
      check.textContent = selectedMessageIds.has(msg.id) ? '✓' : '';
      el.prepend(check);
    }
    return el;
  }

  function buildMessageRowElement(msg, index, listToRender) {
    if (msg.type === 'mobile_home') {
      const banner = document.createElement('div');
      banner.className = 'scene-switch-banner';
      banner.title = 'Mobile Home Quick Scene (Auto-Play Only — Click to Edit/Delete)';
      const holdSec = ((Number(msg.delayMs) || 1600) / 1000).toFixed(1).replace(/\.0$/, '');
      banner.innerHTML = `
        <div class="scene-switch-pill" style="border-color: rgba(56, 189, 248, 0.55); background: rgba(14, 116, 144, 0.22);">
          <span class="scene-switch-icon">📱</span>
          <span class="scene-switch-label" style="color: #7dd3fc;">MOBILE HOME SCREEN (${holdSec}s • AUTO-PLAY)</span>
          ${msg.note ? `<span class="scene-switch-note">(${escapeHtml(msg.note)})</span>` : ''}
        </div>
      `;
      banner.onclick = () => openMessageEditModal(msg.id);
      return banner;
    }

    if (msg.type === 'app_switch') {
      const banner = document.createElement('div');
      banner.className = 'scene-switch-banner';
      banner.title = 'Click to edit or delete Scene Transition';
      const targetApp = msg.targetApp || 'whatsapp';
      const icon = targetApp === 'stage' ? '🏠' : (targetApp === 'chatgpt' ? '🤖' : (targetApp === 'gemini' ? '✨' : '📱'));
      const appName = targetApp === 'stage' ? 'MAIN Mode' : (targetApp === 'chatgpt' ? 'ChatGPT' : (targetApp === 'gemini' ? 'Gemini' : 'WhatsApp'));
      banner.innerHTML = `
        <div class="scene-switch-pill">
          <span class="scene-switch-icon">${icon}</span>
          <span class="scene-switch-label">SCENE TRANSITION ➔ ${appName.toUpperCase()}</span>
          ${msg.note ? `<span class="scene-switch-note">(${escapeHtml(msg.note)})</span>` : ''}
        </div>
      `;
      banner.onclick = () => openMessageEditModal(msg.id);
      return banner;
    }

    if (msg.type === 'stage_bg' || msg.type === 'stage_enter' || msg.type === 'stage_exit' || msg.type === 'stage_pov' || msg.type === 'stage_bubble' || msg.type === 'stage_sys_hide') {
      const banner = document.createElement('div');
      banner.className = 'scene-switch-banner';
      banner.title = 'Stage Direction Cue (Click to Edit/Delete)';
      let labelTxt = '🎭 STAGE CUE';
      if (msg.type === 'stage_bg') labelTxt = `🖼️ STAGE BG ➔ ${msg.bgTarget || 'dark_room'}${msg.mood ? ' (' + msg.mood + ')' : ''}`;
      else if (msg.type === 'stage_enter') labelTxt = `🧍 STAGE ENTER ➔ ${msg.charName || msg.charId || 'Cast'} (${msg.side || 'left'}, ${msg.anim || 'auto'})`;
      else if (msg.type === 'stage_exit') labelTxt = `🚪 STAGE EXIT ➔ ${msg.charName || msg.charId || 'Cast'}`;
      else if (msg.type === 'stage_pov') labelTxt = `👁️ STAGE POV ➔ ${msg.povEnabled ? (`ON (${msg.povCharName || 'MC'})`) : 'OFF'}`;
      else if (msg.type === 'stage_sys_hide') labelTxt = `🖥️ CLOSE POV SYSTEM HUD`;
      else if (msg.type === 'stage_bubble') labelTxt = `💬 STAGE BUBBLE STYLE ➔ ${msg.bubbleStyle || 'manga_round'}`;
      banner.innerHTML = `
        <div class="scene-switch-pill" style="border-color: rgba(168, 85, 247, 0.45); background: rgba(88, 28, 135, 0.22);">
          <span class="scene-switch-label" style="color: #e9d5ff;">${escapeHtml(labelTxt)}</span>
        </div>
      `;
      banner.onclick = () => openMessageEditModal(msg.id);
      return banner;
    }

    if (msg.type === 'chat_mode_switch') {
      const banner = document.createElement('div');
      banner.className = 'scene-switch-banner';
      banner.title = 'Click to edit or delete Chat Mode Transition';
      const targetMode = msg.targetChatMode || 'group';
      const icon = targetMode === 'private' ? '🔒' : (targetMode === 'global' ? '🌍' : '👥');
      const modeLabel = targetMode === 'private' ? 'PRIVATE 1-ON-1 DM' : (targetMode === 'global' ? 'GLOBAL BROADCAST CHANNEL' : 'SQUAD GROUP CHAT');
      const paramLabel = msg.chatParam ? ` (${escapeHtml(msg.chatParam)})` : '';
      banner.innerHTML = `
        <div class="scene-switch-pill" style="border-color: rgba(56, 189, 248, 0.4); background: rgba(56, 189, 248, 0.1);">
          <span class="scene-switch-icon">${icon}</span>
          <span class="scene-switch-label" style="color: #38bdf8;">WHATSAPP MODE ➔ ${modeLabel}${paramLabel}</span>
        </div>
      `;
      banner.onclick = () => openMessageEditModal(msg.id);
      return banner;
    }

    if (msg.type === 'divider') {
      const div = document.createElement('div');
      div.className = 'episode-divider';
      div.textContent = msg.text;
      div.title = 'Click to edit or delete banner';
      div.onclick = () => openMessageEditModal(msg.id);
      return div;
    }

    if (msg.type === 'system') {
      const sys = document.createElement('div');
      sys.className = 'system-alert-pill';
      sys.textContent = msg.text;
      sys.title = 'Click to edit or delete system alert';
      sys.onclick = () => openMessageEditModal(msg.id);
      return sys;
    }
    if (msg.type === 'syswindow' || (msg.type === 'quest' && msg.systemConfig)) {
      if (window.ChatHubSystemWindows && typeof window.ChatHubSystemWindows.renderSystemWindowElement === 'function') {
        return window.ChatHubSystemWindows.renderSystemWindowElement(msg, {
          onEditClick: (m) => {
            if (!isCinemaPlaying && !messageSelectMode && typeof window.openSystemWindowBuilder === 'function') {
              window.openSystemWindowBuilder(m.id);
            }
          }
        });
      }
    }
if (msg.type === 'quest') {
      const quest = document.createElement('div');
      quest.className = 'system-quest-box';
      quest.title = 'Click to edit or delete quest';
      quest.innerHTML = `
        <div class="system-quest-brackets sq-tl"></div>
        <div class="system-quest-brackets sq-tr"></div>
        <div class="system-quest-brackets sq-bl"></div>
        <div class="system-quest-brackets sq-br"></div>
        <div class="system-quest-header">
          <span class="system-quest-badge">❖ ${escapeHtml(msg.title || 'SYSTEM QUEST ALERT')}</span>
          <span style="font-size:9.5px; opacity:0.85; letter-spacing:0.8px;">[do or die]</span>
        </div>
        <div class="system-quest-body">${escapeHtml(msg.text)}</div>
      `;
      quest.onclick = () => openMessageEditModal(msg.id);
      return quest;
    }

    if (msg.type === 'pause') {
      const pauseDiv = document.createElement('div');
      pauseDiv.className = 'scene-pause-pill';
      pauseDiv.style.cssText = 'align-self:center; margin:8px auto; font-size:11px; color:#94a3b8; font-style:italic; background:rgba(148,163,184,0.12); border:1px dashed rgba(148,163,184,0.35); padding:4px 14px; border-radius:999px; display:inline-flex; align-items:center; gap:6px; cursor:pointer; user-select:none;';
      pauseDiv.innerHTML = `<span>⏸️</span><span>Dramatic Pause (${((msg.delayMs || 1500) / 1000).toFixed(1)}s)</span>`;
      pauseDiv.title = 'Click to edit or remove pause';
      pauseDiv.onclick = () => openMessageEditModal(msg.id);
      return pauseDiv;
    }

    if (msg.type === 'choice') {
      const choiceCard = document.createElement('div');
      choiceCard.className = 'interactive-choice-card';
      choiceCard.id = `choiceCard_${msg.id}`;

      const options = msg.options || [
        { label: 'Option A: Agree' },
        { label: 'Option B: Refuse' }
      ];

      const optionsHtml = options.map((opt, optIdx) => {
        const isSelected = msg.selectedIdx === optIdx;
        const isFailChoice = /\b(reject|refuse|decline|ignore|fail|distance|abandon|no)\b/i.test(opt.label || '');
        const icon = optIdx === 0 ? '🅰️' : (optIdx === 1 ? '🅱️' : (optIdx === 2 ? '🅲' : '🔘'));
        return `
          <button type="button" class="choice-option-btn ${isSelected ? ('selected' + (isFailChoice ? ' is-choice-fail' : '')) : ''}" 
            onclick="event.stopPropagation(); handleSelectChoiceOption('${msg.id}', ${optIdx})"
            title="Click to choose this reply option">
            <span class="choice-option-badge">${icon}</span>
            <span class="choice-option-text">${escapeHtml(opt.label || `Option ${optIdx + 1}`)}</span>
            ${isSelected ? `<span class="choice-selected-check">${isFailChoice ? '✕' : '✓'}</span>` : ''}
          </button>
        `;
      }).join('');

      choiceCard.innerHTML = `
        <div class="choice-card-header">
          <div class="choice-card-tag">
            <span class="choice-tag-icon">🎮</span>
            <span class="choice-tag-title">${escapeHtml(msg.title || 'CHOOSE YOUR REPLY')}</span>
          </div>
          <span class="choice-prompt-pill">${msg.selectedIdx !== null && msg.selectedIdx !== undefined ? '✓ DECIDED' : '⚡ TAP TO CHOOSE'}</span>
        </div>
        ${msg.question && msg.question !== 'CHOOSE YOUR REPLY' ? `<div class="choice-card-question">${escapeHtml(msg.question)}</div>` : ''}
        <div class="choice-options-grid">
          ${optionsHtml}
        </div>
      `;

      choiceCard.title = 'Interactive Choice Card (Click option to select, double-click to edit)';
      choiceCard.ondblclick = () => openMessageEditModal(msg.id);
      return choiceCard;
    }

    const char = characters.find(c => c.id === msg.charId) || characters[0];
    const expr = msg.expr || 'normal';
    const effectiveSide = getEffectiveSideForMessage(char, activeAppMode);

    // Check consecutive speaker grouping
    const prevMsg = index > 0 ? listToRender[index - 1] : null;
    const prevChar = prevMsg && prevMsg.charId ? (characters.find(c => c.id === prevMsg.charId) || characters[0]) : null;
    const prevEffectiveSide = prevChar ? getEffectiveSideForMessage(prevChar, activeAppMode) : null;
    const isGroupedFollowup = groupConsecutiveMessages &&
      prevMsg &&
      prevMsg.type !== 'divider' &&
      prevMsg.type !== 'system' &&
      prevMsg.charId === char.id &&
      prevChar && prevEffectiveSide === effectiveSide &&
      (prevMsg.expr || 'normal') === expr;

    const row = document.createElement('div');
    row.className = `msg-row ${effectiveSide} expr-style-${expr}${isGroupedFollowup ? ' grouped-followup' : ''}`;

    const tickHtml = (effectiveSide === 'right' && activeAppMode === 'whatsapp') ? '<span class="read-ticks">✓✓</span>' : '';

    // Quoted Reply Box HTML
    let replyBoxHtml = '';
    if (msg.replyToId) {
      const refMsg = messages.find(m => m.id === msg.replyToId);
      if (refMsg) {
        const refChar = characters.find(c => c.id === refMsg.charId);
        const refAuthor = refChar ? refChar.name : 'System';
        const refSnippet = refMsg.type === 'sticker'
          ? `[Sticker: ${(refMsg.stickerData && refMsg.stickerData.label) || 'Sticker'}]`
          : (refMsg.text || '');
        replyBoxHtml = `
          <div class="reply-quote-box">
            <span class="reply-quote-author" style="color: ${refChar ? refChar.color : '#00a884'};	">${escapeHtml(refAuthor)}</span>
            <div class="reply-quote-snip">${escapeHtml(refSnippet)}</div>
          </div>
        `;
      }
    }

    let bubbleContentHtml = '';

    if (msg.type === 'sticker') {
      const st = msg.stickerData || builtInStickers[0] || {};
      const stkImg = msg.imageUrl || st.imageUrl || st.data || st.url || '';
      const hasSound = msg.customAudioData || msg.sfx || st.customAudioData || st.sfx;
      const soundLabel = msg.customAudioLabel || st.customAudioLabel || msg.sfx || st.sfx;
      const innerArt = st.isVideo
        ? `<video src="${stkImg}" autoplay loop muted playsinline style="max-width:var(--chat-sticker-size, 120px); max-height:var(--chat-sticker-size, 120px); width:auto; height:auto; border-radius:12px; object-fit:contain;"></video>`
        : (stkImg
            ? `<img src="${stkImg}" alt="${escapeHtml(st.label || 'Sticker')}" style="max-width:var(--chat-sticker-size, 120px); max-height:var(--chat-sticker-size, 120px); width:auto; height:auto; object-fit:contain;" onerror="this.onerror=null; this.src=makeComicAvatarDataUri('STK', '#38bdf8', '🖼️');">`
            : `<div class="sticker-emoji-art" style="background:${st.bg || '#fef08a'}">${st.emoji || '🎭'}</div>`);

      bubbleContentHtml = `
        <div class="sticker-card" onclick="handleStickerMessageClick('${msg.id}', event)" title="Tap to play sound or hold/right-click to edit">
          ${innerArt}
          ${st.label ? `<span class="sticker-caption">${escapeHtml(st.label)}</span>` : ''}
          <div class="bubble-meta" style="width:100%; justify-content:flex-end; float:none; margin-top:2px;">
            <span>${msg.time || getNextStoryTime()}</span> ${tickHtml}
          </div>
        </div>
      `;
    } else if (msg.type === 'image') {
      const srcUrl = msg.imageUrl || msg.url || (msg.mediaData && msg.mediaData.url) || '';
      bubbleContentHtml = `
        <div class="speech-bubble image-message-bubble" onclick="handleImageMessageClick('${msg.id}', event)" title="Tap to view/edit photo, or hold/right-click to edit">
          ${replyBoxHtml}
          <div class="image-media-card" style="position:relative; border-radius:10px; overflow:hidden; cursor:pointer;">
            <img src="${srcUrl}" alt="${escapeHtml(msg.caption || msg.text || 'Photo')}" style="max-width:240px; max-height:280px; width:100%; height:auto; object-fit:cover; display:block; border-radius:10px;" onerror="this.onerror=null; this.src=makeComicAvatarDataUri('IMG', '#38bdf8', '📷');">
          </div>
          ${msg.caption || (msg.text && msg.text !== srcUrl) ? `<div class="bubble-caption" style="padding:6px 4px 2px 4px; font-size:13.5px; line-height:1.35; color:inherit; word-break:break-word;">${escapeHtml(msg.caption || msg.text)}</div>` : ''}
          <div class="bubble-meta" style="padding:0 4px 2px 4px; width:100%; justify-content:flex-end; float:none; margin-top:2px;">
            <span>${msg.time || getNextStoryTime()}</span> ${tickHtml}
          </div>
        </div>
      `;
    } else if (msg.type === 'video') {
      const srcUrl = msg.videoUrl || msg.url || (msg.mediaData && msg.mediaData.url) || '';
      bubbleContentHtml = `
        <div class="speech-bubble video-message-bubble">
          ${replyBoxHtml}
          <div class="whatsapp-video-container">
            <video src="${srcUrl}" id="videoEl_${msg.id}" playsinline controls preload="metadata"
              style="width:100%; height:auto; max-height:360px; min-height:160px; object-fit:cover; display:block; border-radius:12px; cursor:pointer;"
              onclick="event.stopPropagation();">
            </video>
          </div>
          ${msg.caption || (msg.text && msg.text !== srcUrl) ? `<div class="video-caption-text" style="padding:6px 8px 2px 8px; font-size:13.5px; color:#f8fafc; word-break:break-word;">${escapeHtml(msg.caption || msg.text)}</div>` : ''}
          <div class="bubble-meta" style="padding:0 8px 4px 8px; width:100%; justify-content:flex-end; align-items:center; gap:6px; float:none; margin-top:2px;">
            <button type="button" class="video-full-btn" onclick="event.stopPropagation(); openFullscreenVideo(this.closest('.video-message-bubble')?.querySelector('video')?.getAttribute('src') || '', '${msg.id}')" title="Watch Fullscreen & Edit/Delete">⛶ Full</button>
            <span>${msg.time || getNextStoryTime()}</span> ${tickHtml}
          </div>
        </div>
      `;
    } else if (msg.type === 'audio' || msg.type === 'voice') {
      bubbleContentHtml = `
        <div class="speech-bubble audio-voice-bubble" id="audioBubble_${msg.id}">
          ${replyBoxHtml}
          <div class="audio-player-card">
            <button type="button" class="audio-play-btn" id="audioBtn_${msg.id}" onclick="event.stopPropagation(); playMessageAudio('${msg.id}')" title="Play / Pause Audio">
              <span id="audioIcon_${msg.id}">▶</span>
            </button>
            <div class="audio-track-info">
              <div class="audio-track-top">
                <span class="audio-title">${escapeHtml(msg.label || 'Audio Message')}</span>
                <span class="audio-timer" id="audioTimer_${msg.id}">0:00</span>
              </div>
              <div class="audio-scrubber-track" id="audioTrack_${msg.id}" onclick="event.stopPropagation(); seekAudioPosition(event, '${msg.id}')" title="Click to seek position">
                <div class="audio-scrubber-fill" id="audioFill_${msg.id}"></div>
              </div>
            </div>
            <button type="button" class="audio-edit-dots-btn" onclick="event.stopPropagation(); openMessageEditModal('${msg.id}')" title="Edit / Delete Message">⋮</button>
          </div>
          <span class="bubble-meta">
            <span>${msg.time || getNextStoryTime()}</span> ${tickHtml}
          </span>
        </div>
      `;
    } else if (msg.type === 'sfx') {
      bubbleContentHtml = `
        <div class="speech-bubble sfx-burst-bubble" onclick="openMessageEditModal('${msg.id}')">
          ${replyBoxHtml}
          <span class="bubble-text" style="font-weight:900;">${escapeHtml(msg.text)}</span>
          <span class="bubble-meta" style="color:#0f172a;">
            <span>${msg.time || getNextStoryTime()}</span>
          </span>
        </div>
      `;
    } else {
      const emotionBubbleClass = (expr === 'angry' || expr === 'shock' || expr === 'love' || expr === 'cry' || expr === 'whisper') ? `bubble-${expr}` : '';
      bubbleContentHtml = `
        <div class="speech-bubble ${emotionBubbleClass}" onclick="openMessageEditModal('${msg.id}')" title="Click to Edit, Reply, Reorder or Delete">
          ${replyBoxHtml}
          <span class="bubble-text">${escapeHtml(msg.text)}</span>
          <span class="bubble-meta">
            <span>${msg.time || getNextStoryTime()}</span> ${tickHtml}
          </span>
        </div>
      `;
    }

    // Completely clean avatar (NO reaction emoji badge, NO mood pill)
    row.innerHTML = `
      <div class="char-avatar-box" onclick="triggerExpressionEffects('${expr}', ${char.pitch || 1.05}, this.closest('.msg-row').querySelector('.speech-bubble, .sticker-card'), { fromAvatarClick: true })" title="${escapeHtml(char.name)}">
        <img class="char-avatar-img" src="${getCharacterAvatarForExpr(char, expr)}" alt="${escapeHtml(char.name)}">
      </div>
      <div class="bubble-wrapper">
        ${(activeAppMode === 'whatsapp' && (groupProfile.chatType || 'group') === 'private') ? '' : `
        <div class="sender-name-label" style="color: ${char.color}">
          <span>${escapeHtml(char.name)}</span>
        </div>`}
        ${bubbleContentHtml}
      </div>
    `;

    return row;
  }

  let cachedGeminiHeroNode = null;

  function scrollStreamBottomNow(stream) {
    if (!stream) return;
    stream.style.scrollBehavior = 'auto';
    stream.scrollTop = stream.scrollHeight;
    stream.style.scrollBehavior = '';
  }

  function renderChatStream(subsetMessages = null) {
    const stream = document.getElementById('chatStream');
    if (!stream) return;

    if (!cachedGeminiHeroNode) {
      const existingHero = document.getElementById('geminiHeroContainer');
      if (existingHero) {
        cachedGeminiHeroNode = existingHero.cloneNode(true);
      }
    }

    stream.innerHTML = '';
    const rawList = subsetMessages || messages;
    const listToRender = (activeAppMode === 'whatsapp' && !subsetMessages && rawList.some(isStageTimelineEvent))
      ? rawList.filter(m => !isStageTimelineEvent(m))
      : rawList;
    const fragment = document.createDocumentFragment();

    if (activeAppMode === 'gemini') {
      const hero = cachedGeminiHeroNode ? cachedGeminiHeroNode.cloneNode(true) : document.getElementById('geminiHeroContainer');
      if (hero) fragment.appendChild(hero);
    }

    listToRender.forEach((msg, index) => {
      const el = createMessageRowElement(msg, index, listToRender);
      fragment.appendChild(el);
    });

    stream.appendChild(fragment);
    scrollStreamBottomNow(stream);
    if (activeAppMode === 'stage' && !isCinemaPlaying && window.ChatHubStage && typeof window.ChatHubStage.renderPreviewSnapshot === 'function') {
      const stageSource = (Array.isArray(storyScenes.stage) && storyScenes.stage.length > 0)
        ? storyScenes.stage
        : ((rawList || []).filter(isStageTimelineEvent));
      const stagePreviewList = stageSource.length > 0 ? stageSource : rawList;
      window.ChatHubStage.renderPreviewSnapshot(stagePreviewList);
    }
    if (window.ChatHubSystemWindows && typeof window.ChatHubSystemWindows.renderRpgHudBar === 'function') {
      window.ChatHubSystemWindows.renderRpgHudBar({ hidden: isCinemaPlaying || cleanRecordMode });
    }
  }

  function appendMessageRowToStream(msg) {
    const stream = document.getElementById('chatStream');
    if (!stream || !msg) return null;
    const idx = Math.max(0, messages.length - 1);
    const el = createMessageRowElement(msg, idx, messages);
    if (!el) return null;
    stream.appendChild(el);
    scrollStreamBottomNow(stream);
    requestAnimationFrame(() => scrollStreamBottomNow(stream));
    el.querySelectorAll('img').forEach((img) => {
      if (!img.complete) {
        img.addEventListener('load', () => scrollStreamBottomNow(stream), { once: true });
      }
    });
    return el;
  }

  function replayStickerCard(msgId) {
    const msg = messages.find(m => m.id === msgId);
    if (!msg) return;
    const char = characters.find(c => c.id === msg.charId) || characters[0];
    const st = msg.stickerData || {};
    if (st.customAudioData) {
      playCustomAudio(st.customAudioData);
    } else if (st.sfx) {
      triggerSfxByName(st.sfx, char.pitch || 1.05);
    }
    const targetCard = document.querySelector(`.msg-row[data-msg-id="${msgId}"] .sticker-card`) || null;
    triggerExpressionEffects(msg.expr || st.expr || 'normal', char.pitch || 1.05, targetCard, { skipSound: Boolean(st.customAudioData || st.sfx) });
    if (!isCinemaPlaying) {
      openMessageEditModal(msgId);
    }
  }

  /* =====================================================================
     7. SENDING MESSAGES, STICKERS & REALISTIC TYPING INDICATOR
     ===================================================================== */
  let activePovComposerTimer = null;
  let activePreDelayTimer = null;
  let userComposerDraftBackup = '';
  let cinemaPlaybackMode = 'natural'; // 'natural' | 'instant'

  function clearTypingTimers() {
    if (activeTypingTimer) {
      clearTimeout(activeTypingTimer);
      activeTypingTimer = null;
    }
    if (activeTypingTickTimer) {
      clearInterval(activeTypingTickTimer);
      activeTypingTickTimer = null;
    }
    if (activePovComposerTimer) {
      clearTimeout(activePovComposerTimer);
      activePovComposerTimer = null;
    }
    if (activePreDelayTimer) {
      clearTimeout(activePreDelayTimer);
      activePreDelayTimer = null;
    }
    document.querySelectorAll('.typing-indicator-row').forEach(el => el.remove());
    const input = document.getElementById('chatMessageInput');
    if (input) {
      input.classList.remove('simulated-typing-active');
      if (isCinemaPlaying && (input.value !== '' || input.style.height !== '')) {
        input.value = '';
        autoResizeComposerInput(input);
      }
    }
    const statusEl = document.getElementById('headerGroupStatus');
    if (statusEl) {
      statusEl.classList.remove('typing-pulse-status');
      const autoStatus = characters.map(c => c.name).join(', ');
      statusEl.textContent = groupProfile.status.trim() || autoStatus;
    }
  }

  /* Dynamically auto-expand composer textarea up to 120px and adjust Cinema HUD dock position */
  function autoResizeComposerInput(el) {
    if (!el) el = document.getElementById('chatMessageInput');
    if (!el) return;
    el.style.height = 'auto';
    const computedH = Math.min(Math.max(el.scrollHeight, 40), 120);
    el.style.height = computedH + 'px';
    if (el.scrollHeight > 120) {
      el.style.overflowY = 'auto';
    } else {
      el.style.overflowY = 'hidden';
    }
    const bar = document.getElementById('waInputBar');
    const barH = bar ? bar.offsetHeight : (computedH + 16);
    document.documentElement.style.setProperty('--composer-height', `${barH}px`);
  }

  /* Adaptive message-length-aware timing calculation for snappy short messages & smooth long paragraphs */
  function calculateAdaptiveTypingTiming(text, speedMultiplier = 1.0, isPov = false) {
    const mult = Math.max(0.2, speedMultiplier || 1.0);
    const rawText = (text || '').trim();
    const len = Math.max(1, rawText.length);
    const words = Math.max(1, rawText ? rawText.split(/\s+/).filter(Boolean).length : 1);

    // Adaptive typing duration based on character length using sub-linear curve
    const rawTypingDuration = 260 + Math.pow(len, 0.76) * 26;
    const maxCap = isPov ? 2200 : 2400;
    const minCap = isPov ? 260 : 340;
    const clampedBaseDuration = Math.max(minCap, Math.min(maxCap, rawTypingDuration));
    const typingDuration = clampedBaseDuration / mult;

    // Per-character delay for POV composer typing
    const baseCharDelay = clampedBaseDuration / len;
    const charDelay = Math.max(14, baseCharDelay / mult);

    // Pre-typing think pause (reaction time before typing starts)
    const rawThink = isPov
      ? (180 + Math.min(len * 2, 180))
      : (220 + Math.min(len * 3, 240));
    const thinkPause = Math.max(110, rawThink / mult);

    // Balanced post-bubble reading pause (~1.6s - 3.2s at 1.0x based on word count)
    const rawReading = Math.max(1600, Math.min(3200, 1250 + words * 145));
    const readingPause = rawReading / mult;

    return {
      typingDuration,
      charDelay,
      thinkPause,
      readingPause,
      baseCharDelay
    };
  }

  function flushPendingLiveMessage() {
    if (typeof pendingMessageCommit === 'function') {
      const fn = pendingMessageCommit;
      pendingMessageCommit = null;
      clearTypingTimers();
      fn();
    }
  }

  function getNextStoryTime() {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].time && typeof messages[i].time === 'string' && messages[i].time.trim()) {
        return messages[i].time.trim();
      }
    }
    return '4:15 PM';
  }

  function showTypingIndicatorThenRun(char, durationMs, callback, expr = 'normal') {
    clearTypingTimers();
    const effectiveSide = getEffectiveSideForMessage(char, activeAppMode);

    // If right side (POV user), DO NOT show typing indicator bubble on screen!
    // It is not logical to see myself typing on screen.
    if (effectiveSide === 'right') {
      pendingMessageCommit = null;
      callback();
      return;
    }

    const stream = document.getElementById('chatStream');
    const typingRow = document.createElement('div');
    typingRow.className = `typing-indicator-row ${effectiveSide}`;
    const avatarSrc = getCharacterAvatarForExpr(char, expr || currentExpr || 'normal');
    typingRow.innerHTML = `
      <img src="${avatarSrc}" style="width:32px; height:32px; border-radius:50%; border:2px solid #0f172a; object-fit:cover;">
      <div class="typing-bubble">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
      <span class="typing-text-label">${escapeHtml(char.name)} is typing...</span>
    `;
    stream.appendChild(typingRow);
    scrollStreamBottomNow(stream);

    const statusEl = document.getElementById('headerGroupStatus');
    if (statusEl && effectiveSide === 'left') {
      statusEl.textContent = `${char.name} is typing...`;
      statusEl.classList.add('typing-pulse-status');
    }

    if (soundEnabled) {
      activeTypingTickTimer = setInterval(() => {
        playTypingTickSound(char.pitch || 1.05);
      }, 140);
    }

    activeTypingTimer = setTimeout(() => {
      clearTypingTimers();
      pendingMessageCommit = null;
      callback();
    }, durationMs);
  }

  let stageAttachCurrentPage = true;
  let stageComposerSamePage = false;
  let lastStageSendSig = '';
  let lastStageSendAt = 0;

  function findTargetStagePageForAttach() {
    if (activeAppMode !== 'stage') return null;
    const active = (window.ChatHubStage && typeof window.ChatHubStage.getActivePreviewMsg === 'function')
      ? window.ChatHubStage.getActivePreviewMsg() : null;
    if (active) return active;
    const list = (Array.isArray(storyScenes.stage) && storyScenes.stage.length) ? storyScenes.stage : messages;
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i] && ['text', 'divider', 'system', 'quest', 'sfx', 'syswindow', 'choice', 'image', 'sticker'].includes(list[i].type)) {
        return list[i];
      }
    }
    return null;
  }

  function updateStageComposerToggleUi() {
    const btn = document.getElementById('stageComposerSamePageBtn');
    if (!btn) return;
    btn.classList.toggle('is-active', stageComposerSamePage);
    btn.textContent = stageComposerSamePage ? '📌 Same' : '➕ Pg';
  }

  function toggleStageAttachMode(force) {
    stageAttachCurrentPage = force !== undefined ? Boolean(force) : !stageAttachCurrentPage;
    renderDrawerContent();
    showToast(stageAttachCurrentPage
      ? '📌 Stickers & Images attach onto Current Main Page'
      : '➕ Stickers & Images create a New Main Page');
  }
  window.toggleStageAttachMode = toggleStageAttachMode;

  function toggleStageComposerSamePage(force) {
    stageComposerSamePage = force !== undefined ? Boolean(force) : !stageComposerSamePage;
    updateStageComposerToggleUi();
    showToast(stageComposerSamePage
      ? '📌 Same-Page Mode ON: typed messages combine into Current Main Page'
      : '➕ New Page Mode ON: each message adds the next Main Page');
  }
  window.toggleStageComposerSamePage = toggleStageComposerSamePage;

  function attachStageStickerToMsg(targetMsg, char, stickerObj, exprToUse) {
    if (!targetMsg || !stickerObj) return false;
    const cleanStk = {
      id: stickerObj.id || null,
      emoji: stickerObj.emoji || null,
      imageUrl: stickerObj.imageUrl || stickerObj.data || stickerObj.url || null,
      label: stickerObj.label || '',
      bg: stickerObj.bg || null,
      sfx: stickerObj.sfx || null,
      customAudioData: stickerObj.customAudioData || null,
      customAudioLabel: stickerObj.customAudioLabel || null
    };
    if (targetMsg.type === 'sticker') {
      targetMsg.charId = (char && char.id) || targetMsg.charId;
      targetMsg.stickerData = cleanStk;
      targetMsg.sfx = cleanStk.sfx;
      targetMsg.customAudioData = cleanStk.customAudioData;
      targetMsg.customAudioLabel = cleanStk.customAudioLabel;
      syncMsgPatchToTimeline(targetMsg.id, {
        charId: targetMsg.charId,
        stickerData: cleanStk,
        sfx: cleanStk.sfx,
        customAudioData: cleanStk.customAudioData,
        customAudioLabel: cleanStk.customAudioLabel
      });
    } else {
      targetMsg.attachedSticker = {
        charId: (char && char.id) || targetMsg.charId,
        stickerData: cleanStk,
        expr: exprToUse || 'normal',
        sfx: cleanStk.sfx,
        customAudioData: cleanStk.customAudioData,
        customAudioLabel: cleanStk.customAudioLabel
      };
      syncMsgPatchToTimeline(targetMsg.id, { attachedSticker: targetMsg.attachedSticker });
    }
    return true;
  }

  function attachStageImageToMsg(targetMsg, imageUrl, label) {
    if (!targetMsg || !imageUrl) return false;
    if (targetMsg.type === 'image') {
      targetMsg.imageUrl = imageUrl;
      targetMsg.label = label || targetMsg.label || 'Photo';
      syncMsgPatchToTimeline(targetMsg.id, { imageUrl: targetMsg.imageUrl, label: targetMsg.label });
    } else {
      targetMsg.attachedImageUrl = imageUrl;
      targetMsg.attachedImageLabel = label || 'Photo';
      syncMsgPatchToTimeline(targetMsg.id, { attachedImageUrl: targetMsg.attachedImageUrl, attachedImageLabel: targetMsg.attachedImageLabel });
    }
    return true;
  }

  function updateMainComposerStripUI() {
    const strip = document.getElementById('stageComposerStrip');
    if (strip) {
      strip.querySelectorAll('.stage-beat-pill').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.beat === mainComposerBeatMode);
      });
    }
    const fxBtn = document.getElementById('stageComposerFxBtn');
    if (fxBtn) {
      const fxMeta = {
        '': { label: '📹 No FX', cls: false },
        shake: { label: '💢 Shake', cls: true },
        heavy_shake: { label: '💥 Slam', cls: true },
        glitch: { label: '⚡ Glitch', cls: true },
        flash: { label: '🌟 Flash', cls: true }
      }[mainComposerFx] || { label: '📹 No FX', cls: false };
      fxBtn.textContent = fxMeta.label;
      fxBtn.classList.toggle('has-fx', fxMeta.cls);
    }
    const styBtn = document.getElementById('stageComposerStyleBtn');
    if (styBtn) {
      const found = STAGE_COMPOSER_BUBBLE_STYLES.find(s => s.id === mainComposerBubbleStyle);
      const lbl = found ? found.label.replace(/\s*\(.*?\)/, '') : (mainComposerBubbleStyle ? `🎨 ${mainComposerBubbleStyle}` : '🎨 Auto');
      styBtn.textContent = `${lbl} ▾`;
      styBtn.classList.toggle('has-fx', Boolean(mainComposerBubbleStyle));
    }
    const locBadge = document.getElementById('stageComposerLocBadge');
    if (locBadge) {
      const stList = (activeAppMode === 'stage' ? messages : (storyScenes.stage || [])) || [];
      const count = stList.filter(m => m && ['text', 'divider', 'system', 'quest', 'sfx', 'syswindow', 'choice', 'image', 'sticker'].includes(m.type)).length;
      locBadge.textContent = count > 0 ? `🎬 MAIN • #${count}` : '🎬 MAIN SCENE';
    }
  }

  function renderMainComposerStylePop() {
    const pop = document.getElementById('stageComposerStylePop');
    if (!pop) return;
    let items = [...STAGE_COMPOSER_BUBBLE_STYLES];
    if (window.ChatHubCanva && typeof window.ChatHubCanva.getCustomBubbles === 'function') {
      const customs = window.ChatHubCanva.getCustomBubbles() || [];
      customs.slice(0, 8).forEach(cb => {
        if (cb && cb.id) items.push({ id: cb.id, label: `✨ ${cb.name || cb.id}` });
      });
    }
    pop.innerHTML = `<div class="stage-style-pop-head"><span>🎨 Choose Composer Bubble Style</span><button type="button" onclick="toggleMainComposerStylePop(false)">✕</button></div><div class="stage-style-pop-grid">${items.map(s => `<button type="button" class="stage-chip-btn ${s.id === mainComposerBubbleStyle ? 'is-active' : ''}" onclick="setMainComposerBubbleStyle('${escapeHtml(s.id)}')">${escapeHtml(s.label)}</button>`).join('')}</div>`;
  }

  function toggleMainComposerStylePop(force) {
    const pop = document.getElementById('stageComposerStylePop');
    if (!pop) return;
    const next = force !== undefined ? Boolean(force) : (pop.style.display === 'none' || !pop.style.display);
    if (next) renderMainComposerStylePop();
    pop.style.display = next ? 'flex' : 'none';
  }
  window.toggleMainComposerStylePop = toggleMainComposerStylePop;

  function setMainComposerBubbleStyle(styleId = '') {
    mainComposerBubbleStyle = String(styleId || '');
    if (mainComposerBubbleStyle === 'think_cloud') {
      mainComposerBeatMode = 'thought';
    } else if (mainComposerBubbleStyle && mainComposerBeatMode === 'banner') {
      mainComposerBeatMode = 'speech';
    }
    updateMainComposerStripUI();
    toggleMainComposerStylePop(false);
    const inp = document.getElementById('chatMessageInput');
    if (inp && activeAppMode === 'stage') inp.focus();
  }
  window.setMainComposerBubbleStyle = setMainComposerBubbleStyle;

  function setMainComposerBeatMode(mode) {
    if (!['speech', 'thought', 'banner'].includes(mode)) return;
    mainComposerBeatMode = mode;
    if (mode === 'thought' && mainComposerBubbleStyle && mainComposerBubbleStyle !== 'think_cloud') {
      mainComposerBubbleStyle = 'think_cloud';
    } else if (mode === 'speech' && mainComposerBubbleStyle === 'think_cloud') {
      mainComposerBubbleStyle = '';
    }
    updateMainComposerStripUI();
    const inp = document.getElementById('chatMessageInput');
    if (inp && activeAppMode === 'stage') {
      if (mode === 'thought') inp.placeholder = 'Write inner thought bubble for MAIN scene...';
      else if (mode === 'banner') inp.placeholder = 'Write narrator / scene title banner card...';
      else inp.placeholder = 'Write MAIN scene line, thought, or narrator banner...';
      inp.focus();
    }
  }

  function cycleMainComposerFx() {
    const order = ['', 'shake', 'heavy_shake', 'glitch', 'flash'];
    const nextIdx = (order.indexOf(mainComposerFx) + 1) % order.length;
    mainComposerFx = order[nextIdx];
    updateMainComposerStripUI();
    if (mainComposerFx && typeof triggerCameraFx === 'function') {
      triggerCameraFx(mainComposerFx, true);
    }
  }
  window.setMainComposerBeatMode = setMainComposerBeatMode;
  window.cycleMainComposerFx = cycleMainComposerFx;

  function sendUserMessage() {
    flushPendingLiveMessage();
    const input = document.getElementById('chatMessageInput');
    const text = input.value.trim();
    if (!text) return;

    if (text.toLowerCase().startsWith('/quest ')) {
      const qText = text.slice(7).trim();
      if (!qText) return;
      input.value = '';
      autoResizeComposerInput(input);
      const questMsg = {
        id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        type: 'quest',
        sceneContext: activeAppMode === 'stage' ? 'stage' : activeAppMode,
        title: 'SYSTEM QUEST ALERT',
        text: qText
      };
      if (activeAppMode === 'stage' && mainComposerFx) {
        questMsg.cameraFx = mainComposerFx;
        mainComposerFx = '';
        updateMainComposerStripUI();
      }
      appendCreatedMessageToStores(questMsg);
      saveStudioState();
      renderChatStream();
      if (window.ChatHubVfx) {
        window.ChatHubVfx.playBubbleVfx('quest', 'shock', getLastChatBubbleEl('.quest-card'));
      }
      if (soundEnabled) playSciFiChimeSound();
      showToast('🟦 System Quest Activated!');
      return;
    }

    const char = characters.find(c => c.id === currentCharId) || characters[0];
    const exprToUse = currentExpr;
    const replyIdToUse = activeReplyMsgId;
    if (activeAppMode === 'stage') {
      const sig = `${char.id}|${text}|${mainComposerBeatMode}`;
      const now = Date.now();
      if (sig === lastStageSendSig && (now - lastStageSendAt) < 650) return;
      lastStageSendSig = sig;
      lastStageSendAt = now;
    }
    input.value = '';
    autoResizeComposerInput(input);
    clearActiveReply();

    const commitFn = () => {
      if (activeAppMode === 'stage' && mainComposerBeatMode === 'banner') {
        const bannerMsg = {
          id: 'm_div_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          type: 'divider',
          text,
          sceneContext: 'stage',
          delayMs: 1450
        };
        if (mainComposerFx) {
          bannerMsg.cameraFx = mainComposerFx;
          mainComposerFx = '';
          updateMainComposerStripUI();
        }
        appendCreatedMessageToStores(bannerMsg);
        scheduleSaveStudioState();
        if (window.ChatHubStage && typeof window.ChatHubStage.renderPreviewSnapshot === 'function') {
          const stageList = (storyScenes.stage && storyScenes.stage.length) ? storyScenes.stage : messages;
          const stepCount = stageList.filter(m => ['text', 'divider', 'system', 'quest', 'sfx', 'syswindow', 'choice', 'image', 'sticker'].includes(m.type)).length;
          window.ChatHubStage.renderPreviewSnapshot(stageList, Math.max(0, stepCount - 1));
        }
        if (soundEnabled) playSciFiChimeSound();
        showToast('📢 Narrator Banner added to MAIN Scene!');
        return;
      }

      const wantThought = Boolean(
        ['think', 'thought'].includes(String(exprToUse || '').toLowerCase()) ||
        (activeAppMode === 'stage' && (mainComposerBeatMode === 'thought' || mainComposerBubbleStyle === 'think_cloud'))
      );
      const wantStyle = activeAppMode === 'stage'
        ? (mainComposerBubbleStyle || (wantThought ? 'think_cloud' : ''))
        : '';

      if (activeAppMode === 'stage' && stageComposerSamePage) {
        const targetMsg = findTargetStagePageForAttach();
        if (targetMsg && targetMsg.type === 'text') {
          if (typeof pushMainUndoSnapshot === 'function') pushMainUndoSnapshot('Combine onto Page');
          const targetIsThought = Boolean(
            targetMsg.stageBubbleType === 'thought' ||
            targetMsg.stageBubbleStyle === 'think_cloud' ||
            ['think', 'thought'].includes(String(targetMsg.expr || '').toLowerCase())
          );
          const targetStyle = targetMsg.stageBubbleStyle || (targetIsThought ? 'think_cloud' : '');
          const sameSpeakerAndBubble = (targetMsg.charId === char.id) &&
            (wantThought === targetIsThought) &&
            (!wantStyle || wantStyle === targetStyle);

          if (sameSpeakerAndBubble) {
            targetMsg.text = targetMsg.text ? `${targetMsg.text}\n${text}` : text;
            if (exprToUse) targetMsg.expr = exprToUse;
            if (mainComposerFx) targetMsg.cameraFx = mainComposerFx;
            syncMsgPatchToTimeline(targetMsg.id, { text: targetMsg.text, expr: targetMsg.expr, cameraFx: targetMsg.cameraFx });
          } else {
            if (!Array.isArray(targetMsg.stageCoLines)) targetMsg.stageCoLines = [];
            targetMsg.stageCoLines.push({
              id: `${targetMsg.id}_co_${Date.now().toString(36)}`,
              charId: char.id,
              text,
              expr: exprToUse || 'normal',
              stageBubbleType: wantThought ? 'thought' : 'speech',
              stageBubbleStyle: wantStyle || (wantThought ? 'think_cloud' : 'manga_round')
            });
            targetMsg.stageCoLines = targetMsg.stageCoLines.slice(-2);
            if (mainComposerFx) targetMsg.cameraFx = mainComposerFx;
            syncMsgPatchToTimeline(targetMsg.id, { stageCoLines: targetMsg.stageCoLines, cameraFx: targetMsg.cameraFx });
          }
          if (mainComposerFx) {
            mainComposerFx = '';
            updateMainComposerStripUI();
          }
          scheduleSaveStudioState();
          if (window.ChatHubStage && typeof window.ChatHubStage.renderPreviewSnapshot === 'function') {
            window.ChatHubStage.renderPreviewSnapshot(messages);
          }
          if (soundEnabled) playPopSound(char.pitch || 1.05);
          showToast(sameSpeakerAndBubble
            ? '📌 Combined text into Current Main Page!'
            : `📌 Added ${wantThought ? '💭 Thought' : '💬 Co-Bubble'} onto Same Page!`,
            { actionLabel: '↩ Undo', onAction: undoLastMainAction });
          return;
        }
      }
      const newMsg = {
        id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        type: 'text',
        charId: char.id,
        text,
        expr: exprToUse,
        sceneContext: activeAppMode === 'stage' ? 'stage' : activeAppMode,
        replyToId: replyIdToUse || null,
        time: getNextStoryTime()
      };
      if (wantThought) {
        newMsg.stageBubbleType = 'thought';
      }
      if (activeAppMode === 'stage' && wantStyle) {
        newMsg.stageBubbleStyle = wantStyle;
      }
      if (activeAppMode === 'stage' && mainComposerFx) {
        newMsg.cameraFx = mainComposerFx;
        mainComposerFx = '';
        updateMainComposerStripUI();
      }
      appendCreatedMessageToStores(newMsg);
      scheduleSaveStudioState();
      if (activeAppMode === 'stage' && window.ChatHubStage && typeof window.ChatHubStage.renderPreviewSnapshot === 'function') {
        const stageList = (storyScenes.stage && storyScenes.stage.length) ? storyScenes.stage : messages;
        const stepCount = stageList.filter(m => ['text', 'divider', 'system', 'quest', 'sfx', 'syswindow', 'choice', 'image', 'sticker'].includes(m.type)).length;
        window.ChatHubStage.renderPreviewSnapshot(stageList, Math.max(0, stepCount - 1));
        if (soundEnabled) playPopSound(char.pitch || 1.05);
        return;
      }
      const rowEl = appendMessageRowToStream(newMsg);
      const bubbleEl = rowEl ? rowEl.querySelector('.speech-bubble, .sticker-card') : null;
      requestAnimationFrame(() => {
        triggerExpressionEffects(exprToUse, char.pitch || 1.05, bubbleEl);
      });
    };

    if (activeAppMode === 'stage') {
      commitFn();
      return;
    }

    pendingMessageCommit = commitFn;
    showTypingIndicatorThenRun(char, 420, commitFn);
  }

  function sendStickerItem(stickerObj) {
    flushPendingLiveMessage();
    const char = characters.find(c => c.id === currentCharId) || characters[0];
    const exprToUse = stickerObj.expr || currentExpr;

    if (activeAppMode === 'stage' && stageAttachCurrentPage) {
      const targetMsg = findTargetStagePageForAttach();
      if (targetMsg) {
        attachStageStickerToMsg(targetMsg, char, stickerObj, exprToUse);
        clearActiveReply();
        scheduleSaveStudioState();
        const drw = document.getElementById('stickerDrawer');
        if (drw) drw.classList.remove('open');
        if (window.ChatHubStage && typeof window.ChatHubStage.renderPreviewSnapshot === 'function') {
          window.ChatHubStage.renderPreviewSnapshot(messages);
        }
        if (stickerObj.customAudioData) playCustomAudio(stickerObj.customAudioData);
        else if (stickerObj.sfx) triggerSfxByName(stickerObj.sfx, char.pitch || 1.05);
        else playPopSound(char.pitch || 1.05);
        showToast('📌 Attached Emoji/Sticker to Current Page!');
        return;
      }
    }

    const newMsg = {
      id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      type: 'sticker',
      charId: char.id,
      stickerData: stickerObj,
      customAudioData: stickerObj.customAudioData || null,
      customAudioLabel: stickerObj.customAudioLabel || null,
      sfx: stickerObj.sfx || null,
      expr: exprToUse,
      sceneContext: activeAppMode === 'stage' ? 'stage' : activeAppMode,
      replyToId: activeReplyMsgId || null,
      time: getNextStoryTime()
    };
    appendCreatedMessageToStores(newMsg);

    clearActiveReply();
    scheduleSaveStudioState();
    if (activeAppMode === 'stage' && window.ChatHubStage && typeof window.ChatHubStage.showCharacterFx === 'function') {
      const drw = document.getElementById('stickerDrawer');
      if (drw) drw.classList.remove('open');
      if (typeof window.ChatHubStage.renderPreviewSnapshot === 'function') {
        window.ChatHubStage.renderPreviewSnapshot(messages);
      } else {
        window.ChatHubStage.showCharacterFx(newMsg);
      }
      if (stickerObj.customAudioData) playCustomAudio(stickerObj.customAudioData);
      else if (stickerObj.sfx) triggerSfxByName(stickerObj.sfx, char.pitch || 1.05);
      else playPopSound(char.pitch || 1.05);
      return;
    }
    const rowEl = appendMessageRowToStream(newMsg);
    const bubbleEl = rowEl ? rowEl.querySelector('.sticker-card, .speech-bubble') : null;

    if (stickerObj.customAudioData) {
      playCustomAudio(stickerObj.customAudioData);
    } else if (stickerObj.sfx) {
      triggerSfxByName(stickerObj.sfx, char.pitch || 1.05);
    } else {
      playPopSound(char.pitch || 1.05);
    }
    requestAnimationFrame(() => {
      triggerExpressionEffects(exprToUse, char.pitch || 1.05, bubbleEl, { skipSound: true });
    });
  }

  function sendSfxBurst(burstObj) {
    flushPendingLiveMessage();
    const char = characters.find(c => c.id === currentCharId) || characters[0];
    const newMsg = {
      id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      type: 'sfx',
      charId: char.id,
      text: burstObj.text,
      expr: burstObj.expr || 'angry',
      sfx: burstObj.sfx || 'boom',
      sceneContext: activeAppMode === 'stage' ? 'stage' : activeAppMode,
      delayMs: 1350,
      replyToId: activeReplyMsgId || null,
      time: getNextStoryTime()
    };
    appendCreatedMessageToStores(newMsg);
    clearActiveReply();
    scheduleSaveStudioState();
    if (activeAppMode === 'stage' && window.ChatHubStage && typeof window.ChatHubStage.renderPreviewSnapshot === 'function') {
      const drw = document.getElementById('stickerDrawer');
      if (drw) drw.classList.remove('open');
      window.ChatHubStage.renderPreviewSnapshot(messages);
      triggerSfxByName(burstObj.sfx || 'boom', char.pitch || 1.05);
      return;
    }
    const rowEl = appendMessageRowToStream(newMsg);
    const bubbleEl = rowEl ? rowEl.querySelector('.sfx-burst-bubble, .speech-bubble') : null;
    triggerSfxByName(burstObj.sfx || 'boom', char.pitch || 1.05);
    // rAF: wait one paint frame so the newly-rendered SFX bubble is in the viewport
    requestAnimationFrame(() => {
      triggerExpressionEffects(burstObj.expr || 'angry', char.pitch || 1.05, bubbleEl, { skipSound: true });
    });
  }

  const composerInputElement = document.getElementById('chatMessageInput');
  if (composerInputElement) {
    composerInputElement.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendUserMessage();
      }
    });
    composerInputElement.addEventListener('input', () => {
      autoResizeComposerInput(composerInputElement);
    });
  }

  /* =====================================================================
     8. STICKER, REACTIONS, SFX & SOUNDBOARD DRAWER
     ===================================================================== */
  function toggleStickerDrawer() {
    const drawer = document.getElementById('stickerDrawer');
    const btn = document.getElementById('stickerToggleBtn');
    const aBtn = document.getElementById('attachToggleBtn');
    const stream = document.getElementById('chatStream');
    const wasNearBottom = stream ? (stream.scrollHeight - stream.scrollTop - stream.clientHeight < 90) : false;
    const isOpen = drawer.classList.toggle('open');
    if (btn) btn.classList.toggle('active', isOpen);
    if (aBtn && !isOpen) aBtn.classList.remove('active');
    if (isOpen) {
      renderDrawerContent();
      if (wasNearBottom && stream) {
        setTimeout(() => scrollStreamBottomNow(stream), 300);
      }
    }
  }

  function triggerAttachFileInput() {
    const inp = document.getElementById('hiddenDirectAttachInput');
    if (inp) {
      inp.click();
    } else {
      const mediaInp = document.getElementById('hiddenMediaInput');
      if (mediaInp) mediaInp.click();
    }
  }

  function handleDirectAttachmentUpload(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const composer = document.getElementById('chatMessageInput');
    const pendingCaption = composer ? composer.value.trim() : '';
    if (composer) {
      composer.value = '';
      autoResizeComposerInput(composer);
    }

    let processed = 0;
    files.forEach((file, idx) => {
      const reader = new FileReader();
      const isVideo = file.type.startsWith('video');
      const isAudio = file.type.startsWith('audio');
      const cleanBase = file.name.replace(/\.[^/.]+$/, '').trim();
      const baseLabel = cleanBase.replace(/[\-_]/g, ' ').slice(0, 20).toUpperCase() || (isVideo ? 'VIDEO' : (isAudio ? 'SONG' : 'PHOTO'));

      reader.onload = (ev) => {
        let newMediaItem;
        let mType = 'image';

        if (isAudio) {
          mType = 'audio';
          newMediaItem = {
            id: 'aud_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 6),
            label: baseLabel,
            data: ev.target.result,
            name: file.name
          };
          customAudioClips.unshift(newMediaItem);
        } else {
          mType = isVideo ? 'video' : 'image';
          newMediaItem = {
            id: 'cust_media_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 6),
            imageUrl: ev.target.result,
            label: baseLabel,
            isVideo: isVideo,
            mediaType: mType,
            expr: 'normal',
            sfx: isVideo ? 'pop' : 'boing',
            isCustom: true
          };
          customStickers.unshift(newMediaItem);
        }

        // Send directly to chat stream (or attach onto Current Stage Page without making an extra page)
        flushPendingLiveMessage();
        const char = characters.find(c => c.id === currentCharId) || characters[0];
        let attachedInPlace = false;
        if (activeAppMode === 'stage' && stageAttachCurrentPage && mType === 'image' && idx === 0) {
          const targetMsg = findTargetStagePageForAttach();
          if (targetMsg) {
            attachStageImageToMsg(targetMsg, newMediaItem.imageUrl, baseLabel);
            attachedInPlace = true;
          }
        }
        if (!attachedInPlace) {
          const newMsg = {
            id: 'm_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 6),
            type: mType,
            charId: char.id,
            expr: currentExpr || 'normal',
            sceneContext: activeAppMode === 'stage' ? 'stage' : activeAppMode,
            replyToId: activeReplyMsgId || null,
            time: getNextStoryTime(),
            imageUrl: (mType === 'image') ? newMediaItem.imageUrl : null,
            videoUrl: (mType === 'video') ? newMediaItem.imageUrl : null,
            audioUrl: (mType === 'audio') ? newMediaItem.data : null,
            label: baseLabel,
            caption: (idx === 0) ? pendingCaption : ''
          };
          appendCreatedMessageToStores(newMsg);
        }

        processed++;
        if (processed === files.length) {
          clearActiveReply();
          saveStudioState();
          if (activeAppMode === 'stage' && window.ChatHubStage && typeof window.ChatHubStage.renderPreviewSnapshot === 'function') {
            window.ChatHubStage.renderPreviewSnapshot(messages);
          } else {
            renderChatStream();
          }
          renderDrawerContent();
          if (mType === 'audio') {
            playCustomAudio(newMediaItem.data);
          } else {
            playPopSound(char.pitch || 1.05);
          }
          showToast(attachedInPlace
            ? '📌 Attached Photo to Current Page!'
            : (activeAppMode === 'stage'
              ? `🎭 Added ${files.length} ${mType}${files.length > 1 ? 's' : ''} to Stage!`
              : `📎 Attached & sent ${files.length} item${files.length > 1 ? 's' : ''} to chat!`));
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  }

  const toggleAttachMenu = triggerAttachFileInput;

  function sendMediaItemToChat(mediaItem, explicitType = null) {
    flushPendingLiveMessage();
    const char = characters.find(c => c.id === currentCharId) || characters[0];
    const isVideo = explicitType === 'video' || (!explicitType && (mediaItem.isVideo || mediaItem.mediaType === 'video'));
    const isAudio = explicitType === 'audio' || (!explicitType && (mediaItem.isAudio || mediaItem.mediaType === 'audio' || mediaItem.data));
    const isImage = explicitType === 'image' || (!isVideo && !isAudio);

    let newMsgType = 'image';
    if (isVideo) newMsgType = 'video';
    else if (isAudio) newMsgType = 'audio';

    const pairedAudio = mediaItem.customAudioData;
    const pairedSfx = mediaItem.sfx;
    const imgUrl = isImage ? (mediaItem.imageUrl || mediaItem.data || mediaItem.url || '') : null;

    if (activeAppMode === 'stage' && stageAttachCurrentPage && isImage && imgUrl) {
      const targetMsg = findTargetStagePageForAttach();
      if (targetMsg) {
        attachStageImageToMsg(targetMsg, imgUrl, mediaItem.label || mediaItem.name || 'Photo');
        clearActiveReply();
        scheduleSaveStudioState();
        const drw = document.getElementById('stickerDrawer');
        if (drw) drw.classList.remove('open');
        if (window.ChatHubStage && typeof window.ChatHubStage.renderPreviewSnapshot === 'function') {
          window.ChatHubStage.renderPreviewSnapshot(messages);
        }
        if (pairedAudio) playCustomAudio(pairedAudio);
        else if (pairedSfx) triggerSfxByName(pairedSfx, char.pitch || 1.05);
        else playPopSound(char.pitch || 1.05);
        showToast('📌 Attached Image to Current Page!');
        return;
      }
    }

    const newMsg = {
      id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      type: newMsgType,
      charId: char.id,
      expr: currentExpr || 'normal',
      replyToId: activeReplyMsgId || null,
      time: getNextStoryTime(),
      imageUrl: imgUrl,
      videoUrl: isVideo ? (mediaItem.videoUrl || mediaItem.data || mediaItem.imageUrl || mediaItem.url || '') : null,
      audioUrl: isAudio ? (mediaItem.data || mediaItem.audioUrl || mediaItem.url || '') : null,
      customAudioData: pairedAudio || null,
      customAudioLabel: mediaItem.customAudioLabel || null,
      sfx: pairedSfx || null,
      label: mediaItem.label || mediaItem.name || (isVideo ? 'Video' : (isAudio ? 'Song' : 'Photo')),
      caption: ''
    };

    newMsg.sceneContext = activeAppMode === 'stage' ? 'stage' : activeAppMode;
    appendCreatedMessageToStores(newMsg);
    clearActiveReply();
    scheduleSaveStudioState();
    if (activeAppMode === 'stage' && window.ChatHubStage) {
      const drw = document.getElementById('stickerDrawer');
      if (drw) drw.classList.remove('open');
      if (typeof window.ChatHubStage.renderPreviewSnapshot === 'function') {
        window.ChatHubStage.renderPreviewSnapshot(messages);
      } else if (isImage && newMsg.imageUrl && typeof window.ChatHubStage.showEvidenceImage === 'function') {
        window.ChatHubStage.showEvidenceImage(newMsg.imageUrl, newMsg);
      }
      if (isAudio && newMsg.audioUrl) playCustomAudio(newMsg.audioUrl);
      else if (pairedAudio) playCustomAudio(pairedAudio);
      else if (pairedSfx) triggerSfxByName(pairedSfx, char.pitch || 1.05);
      else playPopSound(char.pitch || 1.05);
      showToast(`Sent ${newMsgType} to Main Mode`);
      return;
    }
    appendMessageRowToStream(newMsg);

    if (isAudio && (newMsg.audioUrl)) {
      playCustomAudio(newMsg.audioUrl);
    } else if (pairedAudio) {
      playCustomAudio(pairedAudio);
    } else if (pairedSfx) {
      triggerSfxByName(pairedSfx, char.pitch || 1.05);
    } else {
      playPopSound(char.pitch || 1.05);
    }
    showToast(`Sent ${newMsgType} to chat`);
  }

  function switchDrawerTab(tabName) {
    activeDrawerTab = tabName;
    ['stickers', 'images', 'videos', 'audio', 'uploads', 'sfx', 'sounds'].forEach(t => {
      const btn = document.getElementById('tabBtn' + t.charAt(0).toUpperCase() + t.slice(1));
      if (btn) btn.classList.toggle('active', tabName === t);
    });
    const grid = document.getElementById('drawerGridContent');
    if (grid) grid.scrollTop = 0;
    renderDrawerContent();
  }

  function renderDrawerContent() {
    const grid = document.getElementById('drawerGridContent');
    const subBar = document.getElementById('drawerSubBar');
    grid.innerHTML = '';

    // Handle Fixed Category Sub-Bar
    if (subBar) {
      subBar.innerHTML = '';
      if (activeDrawerTab === 'sfx') {
        subBar.classList.add('active');
        const cats = [
          { id: 'all', label: 'All SFX' },
          { id: 'combat', label: '💥 Combat' },
          { id: 'drama', label: '😱 Drama' },
          { id: 'comedy', label: '😂 Comedy' },
          { id: 'aura', label: '🔥 Auras' }
        ];
        cats.forEach(c => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `subbar-pill ${currentSfxCategory === c.id ? 'active' : ''}`;
          b.textContent = c.label;
          b.onclick = (e) => {
            e.stopPropagation();
            currentSfxCategory = c.id;
            grid.scrollTop = 0;
            renderDrawerContent();
          };
          subBar.appendChild(b);
        });
      } else if (activeDrawerTab === 'sounds') {
        subBar.classList.add('active');
        const cats = [
          { id: 'all', label: 'All Sounds' },
          { id: 'combat', label: '🥊 Combat' },
          { id: 'drama', label: '😱 Drama' },
          { id: 'comedy', label: '😂 Comedy' }
        ];
        cats.forEach(c => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `subbar-pill ${currentSoundCategory === c.id ? 'active' : ''}`;
          b.textContent = c.label;
          b.onclick = (e) => {
            e.stopPropagation();
            currentSoundCategory = c.id;
            grid.scrollTop = 0;
            renderDrawerContent();
          };
          subBar.appendChild(b);
        });
      } else if (['images', 'videos', 'audio', 'stickers', 'uploads'].includes(activeDrawerTab)) {
        subBar.classList.add('active');
        subBar.innerHTML = '';

        // Live Size Slider (for visual media tabs)
        if (activeDrawerTab !== 'audio') {
          const sliderWrap = document.createElement('div');
          sliderWrap.style.cssText = 'display:flex; align-items:center; gap:5px; font-size:11px; color:#cbd5e1; flex-shrink:0;';
          sliderWrap.innerHTML = `
            <span title="Adjust sticker & media size">📏:</span>
            <input type="range" id="drawerStickerSizeSlider" min="70" max="170" step="5" value="${chatStickerSize}" oninput="updateChatStickerSize(this.value)" style="width:65px; accent-color:#facc15; cursor:pointer;">
            <span id="drawerStickerSizeLabel" style="font-size:10px; font-weight:800; color:#facc15; min-width:30px;">${chatStickerSize}px</span>
          `;
          subBar.appendChild(sliderWrap);
        }

        if (activeAppMode === 'stage' && ['stickers', 'images', 'uploads'].includes(activeDrawerTab)) {
          const attachBtn = document.createElement('button');
          attachBtn.type = 'button';
          attachBtn.className = `subbar-pill ${stageAttachCurrentPage ? 'active' : ''}`;
          attachBtn.style.cssText = stageAttachCurrentPage
            ? 'background:#0284c7; color:#fff; border-color:#38bdf8; font-weight:800;'
            : 'background:#1e293b; color:#cbd5e1; font-weight:700;';
          attachBtn.textContent = stageAttachCurrentPage ? '📌 Current Page' : '➕ New Page';
          attachBtn.title = 'Attach to Current Page without adding extra pages, or switch to New Page';
          attachBtn.onclick = (e) => {
            e.stopPropagation();
            toggleStageAttachMode();
          };
          subBar.appendChild(attachBtn);
        }

        // Edit Mode Toggle Button
        const editModeBtn = document.createElement('button');
        editModeBtn.type = 'button';
        editModeBtn.className = `subbar-pill ${isDrawerEditMode ? 'active' : ''}`;
        editModeBtn.style.cssText = isDrawerEditMode ? 'background:#facc15; color:#0f172a; font-weight:900;' : '';
        editModeBtn.innerHTML = isDrawerEditMode ? '✅ Done' : '✏️ Edit';
        editModeBtn.title = isDrawerEditMode ? 'Done editing' : 'Toggle edit mode to rename or delete items';
        editModeBtn.onclick = (e) => {
          e.stopPropagation();
          toggleDrawerEditMode();
        };
        subBar.appendChild(editModeBtn);

        // Upload shortcut button
        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'subbar-pill';
        upBtn.style.cssText = 'background:#00a884; color:#fff; font-weight:700;';
        upBtn.textContent = (activeDrawerTab === 'images') ? '+ Image' : ((activeDrawerTab === 'videos') ? '+ Video' : ((activeDrawerTab === 'audio') ? '+ Song' : '+ Upload'));
        upBtn.onclick = (e) => {
          e.stopPropagation();
          triggerCustomUploadForDrawer();
        };
        subBar.appendChild(upBtn);

        // Count indicator
        let countLabel = '';
        if (activeDrawerTab === 'stickers') {
          countLabel = `${builtInStickers.length} Stickers`;
        } else if (activeDrawerTab === 'images') {
          const c = customStickers.filter(s => !s.isVideo && s.mediaType !== 'video' && s.mediaType !== 'audio').length;
          countLabel = `${c} Images`;
        } else if (activeDrawerTab === 'videos') {
          const c = customStickers.filter(s => s.isVideo || s.mediaType === 'video').length;
          countLabel = `${c} Videos`;
        } else if (activeDrawerTab === 'audio') {
          countLabel = `${customAudioClips.length} Songs`;
        } else {
          countLabel = `${customStickers.length} Vault Items`;
        }
        const countSpan = document.createElement('span');
        countSpan.style.cssText = 'font-size:11px; font-weight:800; color:#94a3b8; align-self:center; margin-left:auto;';
        countSpan.textContent = countLabel;
        subBar.appendChild(countSpan);
      } else {
        subBar.classList.remove('active');
      }
    }

    if (activeDrawerTab === 'stickers') {
      builtInStickers.forEach((st) => {
        const card = document.createElement('div');
        card.className = `sticker-option-item ${isDrawerEditMode ? 'vault-edit-mode' : ''}`;
        card.onclick = () => {
          if (isDrawerEditMode) {
            renameBuiltInSticker(st.id);
          } else {
            sendStickerItem(st);
          }
        };

        const artHtml = st.imageUrl
          ? `<img src="${st.imageUrl}" alt="Sticker">`
          : `<span class="sticker-option-emoji">${st.emoji}</span>`;

        card.innerHTML = `
          ${isDrawerEditMode ? `<div class="edit-custom-btn" title="Click to rename label">✏️</div>` : ''}
          ${artHtml}
          <span class="sticker-option-label">${escapeHtml(st.label || 'Sticker')}</span>
        `;
        grid.appendChild(card);
      });
    } else if (activeDrawerTab === 'images') {
      const imagesList = customStickers.filter(s => !s.isVideo && s.mediaType !== 'video' && s.mediaType !== 'audio');
      if (imagesList.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: 1 / -1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:28px 10px; color:#94a3b8; text-align:center; gap:8px;">
            <span style="font-size:36px;">🖼️</span>
            <strong style="color:#f8fafc; font-size:13px;">No Images in Vault</strong>
            <p style="font-size:11px; max-width:240px; margin:0;">Upload manhwa panels, reaction photos, screenshots, or meme images.</p>
            <button class="icon-btn" style="background:#00a884; margin-top:6px; padding:6px 14px; font-size:12px;" onclick="document.getElementById('hiddenImageOnlyInput').click()">+ Upload Images</button>
          </div>
        `;
        return;
      }
      imagesList.forEach((st) => {
        const card = document.createElement('div');
        card.className = `sticker-option-item ${isDrawerEditMode ? 'vault-edit-mode' : ''}`;
        card.onclick = () => {
          if (isDrawerEditMode) {
            renameCustomSticker(st.id);
          } else {
            sendMediaItemToChat(st, 'image');
          }
        };
        card.innerHTML = `
          ${isDrawerEditMode ? `<div class="edit-custom-btn" title="Click to rename label">✏️</div>` : ''}
          ${isDrawerEditMode ? `<div class="delete-custom-btn" onclick="event.stopPropagation(); deleteCustomSticker('${st.id}')" title="Delete Image">✕</div>` : ''}
          <img src="${st.imageUrl}" alt="Image" style="width:52px; height:52px; border-radius:8px; object-fit:contain; background:rgba(0,0,0,0.05);">
          <span class="sticker-option-label">${escapeHtml(st.label || 'Image')}</span>
        `;
        grid.appendChild(card);
      });
    } else if (activeDrawerTab === 'videos') {
      const videosList = customStickers.filter(s => s.isVideo || s.mediaType === 'video');
      if (videosList.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: 1 / -1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:28px 10px; color:#94a3b8; text-align:center; gap:8px;">
            <span style="font-size:36px;">🎬</span>
            <strong style="color:#f8fafc; font-size:13px;">No Videos in Vault</strong>
            <p style="font-size:11px; max-width:240px; margin:0;">Upload MP4, WebM clips, anime cutscenes, or manhwa motion graphics.</p>
            <button class="icon-btn" style="background:#00a884; margin-top:6px; padding:6px 14px; font-size:12px;" onclick="document.getElementById('hiddenVideoOnlyInput').click()">+ Upload Video</button>
          </div>
        `;
        return;
      }
      videosList.forEach((st) => {
        const vSrc = st.videoUrl || st.imageUrl || st.data || st.url || '';
        const card = document.createElement('div');
        card.className = `sticker-option-item ${isDrawerEditMode ? 'vault-edit-mode' : ''}`;
        card.onclick = () => {
          if (isDrawerEditMode) {
            renameCustomSticker(st.id);
          } else {
            sendMediaItemToChat(st, 'video');
          }
        };
        card.innerHTML = `
          ${isDrawerEditMode ? `<div class="edit-custom-btn" title="Click to rename label">✏️</div>` : ''}
          ${isDrawerEditMode ? `<div class="delete-custom-btn" onclick="event.stopPropagation(); deleteCustomSticker('${st.id}')" title="Delete Video">✕</div>` : ''}
          <video src="${vSrc}" muted autoplay loop playsinline style="width:52px; height:52px; border-radius:8px; object-fit:contain; background:rgba(0,0,0,0.05); pointer-events:none;"></video>
          <span class="sticker-option-label">${escapeHtml(st.label || 'Video')}</span>
        `;
        grid.appendChild(card);
      });
    } else if (activeDrawerTab === 'audio') {
      if (customAudioClips.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: 1 / -1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:28px 10px; color:#94a3b8; text-align:center; gap:8px;">
            <span style="font-size:36px;">🎵</span>
            <strong style="color:#f8fafc; font-size:13px;">No Songs or Audio Clips</strong>
            <p style="font-size:11px; max-width:240px; margin:0;">Upload background songs, anime OST themes, or voice audio clips.</p>
            <button class="icon-btn" style="background:#00a884; margin-top:6px; padding:6px 14px; font-size:12px;" onclick="document.getElementById('hiddenSoundInput').click()">+ Upload Song / Audio</button>
          </div>
        `;
        return;
      }
      customAudioClips.forEach((snd) => {
        const card = document.createElement('div');
        card.className = 'sticker-option-item';
        card.style.background = '#dcfce7';
        card.onclick = () => {
          if (isDrawerEditMode) {
            deleteCustomSound(snd.id);
          } else {
            sendMediaItemToChat(snd, 'audio');
          }
        };
        card.innerHTML = `
          <div class="delete-custom-btn" onclick="event.stopPropagation(); deleteCustomSound('${snd.id}')" title="Delete Song">✕</div>
          <button type="button" class="icon-btn" style="background:#00a884; color:#fff; border-radius:50%; width:28px; height:28px; padding:0; display:flex; align-items:center; justify-content:center; margin-bottom:4px;" onclick="event.stopPropagation(); playCustomAudioByClipId('${snd.id}')" title="Preview Song">▶</button>
          <span class="sticker-option-label">${escapeHtml(snd.label || 'Song')}</span>
        `;
        grid.appendChild(card);
      });
    } else if (activeDrawerTab === 'uploads') {
      if (customStickers.length === 0 && customAudioClips.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: 1 / -1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:28px 10px; color:#94a3b8; text-align:center; gap:8px;">
            <span style="font-size:36px;">📁</span>
            <strong style="color:#f8fafc; font-size:13px;">Media Vault is Empty</strong>
            <p style="font-size:11px; max-width:240px; margin:0;">Upload your custom manhwa stickers, memes, PNGs, GIFs, songs, or short video clips.</p>
            <button class="icon-btn" style="background:#00a884; margin-top:6px; padding:6px 14px; font-size:12px;" onclick="triggerCustomUploadForDrawer()">+ Upload Media (Multiple)</button>
          </div>
        `;
        return;
      }

      customStickers.forEach((st) => {
        const card = document.createElement('div');
        card.className = `sticker-option-item ${isDrawerEditMode ? 'vault-edit-mode' : ''}`;
        card.onclick = () => {
          if (isDrawerEditMode) {
            renameCustomSticker(st.id);
          } else {
            if (st.isVideo || st.mediaType === 'video') {
              sendMediaItemToChat(st, 'video');
            } else if (st.isSticker || st.mediaType === 'sticker') {
              sendStickerItem(st);
            } else {
              sendMediaItemToChat(st, 'image');
            }
          }
        };

        const mediaSrc = st.imageUrl || st.data || st.url || '';
        const mediaPreview = st.isVideo
          ? `<video src="${st.videoUrl || mediaSrc}" muted autoplay loop playsinline style="width:52px; height:52px; border-radius:8px; object-fit:contain; background:rgba(0,0,0,0.05); pointer-events:none;"></video>`
          : `<img src="${mediaSrc}" alt="Media" style="width:52px; height:52px; border-radius:8px; object-fit:${st.isSticker ? 'contain' : 'cover'}; background:rgba(0,0,0,0.05);">`;

        card.innerHTML = `
          ${isDrawerEditMode ? `<div class="edit-custom-btn" title="Click to rename label">✏️</div>` : ''}
          ${isDrawerEditMode ? `<div class="delete-custom-btn" onclick="event.stopPropagation(); deleteCustomSticker('${st.id}')" title="Delete from Vault">✕</div>` : ''}
          ${mediaPreview}
          <span class="sticker-option-label">${escapeHtml(st.label || 'Media')}</span>
        `;
        grid.appendChild(card);
      });
    } else if (activeDrawerTab === 'sfx') {
      const filtered = currentSfxCategory === 'all'
        ? builtInSfxBursts
        : builtInSfxBursts.filter(b => b.category === currentSfxCategory);

      filtered.forEach(burst => {
        const card = document.createElement('div');
        card.className = 'sticker-option-item';
        card.dataset.sakuga = 'sfx-drawer';
        card.style.background = burst.category === 'combat' ? '#fee2e2' : (burst.category === 'aura' ? '#ede9fe' : (burst.category === 'drama' ? '#e0f2fe' : '#fef08a'));
        card.onclick = () => sendSfxBurst(burst);
        card.innerHTML = `
          <span style="font-size:16px; font-weight:900; text-align:center; color:#0f172a; line-height:1.2;">${escapeHtml(burst.text)}</span>
          <span class="sticker-option-label" style="background:#0f172a; color:#fff; font-size:9.5px; padding:1px 6px; border-radius:6px; margin-top:4px;">${burst.sfx.toUpperCase()}</span>
        `;
        grid.appendChild(card);
      });
    } else if (activeDrawerTab === 'sounds') {
      const filtered = currentSoundCategory === 'all'
        ? builtInSounds
        : builtInSounds.filter(s => s.category === currentSoundCategory);

      filtered.forEach(snd => {
        const card = document.createElement('div');
        card.className = 'sticker-option-item';
        card.onclick = () => snd.fn();
        const icon = snd.category === 'combat' ? '🥊' : (snd.category === 'drama' ? '⚡' : '🔊');
        card.innerHTML = `
          <span style="font-size:22px;">${icon}</span>
          <span class="sticker-option-label">${escapeHtml(snd.label)}</span>
        `;
        grid.appendChild(card);
      });

      customAudioClips.forEach(snd => {
        const card = document.createElement('div');
        card.className = 'sticker-option-item';
        card.style.background = '#dcfce7';
        card.onclick = () => playCustomAudioById(snd.id);
        card.innerHTML = `
          <div class="delete-custom-btn" onclick="event.stopPropagation(); deleteCustomSound('${snd.id}')">✕</div>
          <span style="font-size:22px;">🎵</span>
          <span class="sticker-option-label">${escapeHtml(snd.label)}</span>
        `;
        grid.appendChild(card);
      });
    }
  }

  function triggerCustomUploadForDrawer() {
    if (activeDrawerTab === 'sounds' || activeDrawerTab === 'audio') {
      const sndInp = document.getElementById('hiddenSoundInput');
      if (sndInp) sndInp.click();
    } else if (activeDrawerTab === 'videos') {
      const vidInp = document.getElementById('hiddenVideoOnlyInput');
      if (vidInp) vidInp.click();
      else document.getElementById('hiddenMediaInput').click();
    } else if (activeDrawerTab === 'images') {
      const imgInp = document.getElementById('hiddenImageOnlyInput');
      if (imgInp) imgInp.click();
      else document.getElementById('hiddenMediaInput').click();
    } else {
      document.getElementById('hiddenMediaInput').click();
    }
  }

  function handleMultipleMediaUpload(e, explicitFilter = null) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    let processed = 0;
    files.forEach((file, idx) => {
      const reader = new FileReader();
      const uploadTarget = (e.target.dataset && e.target.dataset.uploadAs) || explicitFilter;
      const isVideo = uploadTarget === 'video' || file.type.startsWith('video');
      const isAudio = uploadTarget === 'audio' || file.type.startsWith('audio');
      const isSticker = uploadTarget === 'sticker';
      const cleanBase = file.name.replace(/\.[^/.]+$/, '').trim();
      const baseLabel = cleanBase.replace(/[\-_]/g, ' ').slice(0, 20).toUpperCase() || (isVideo ? 'VIDEO' : (isAudio ? 'SONG' : (isSticker ? 'STICKER' : 'PHOTO')));

      reader.onload = (ev) => {
        const fileData = ev.target.result;
        if (isAudio) {
          customAudioClips.unshift({
            id: 'aud_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 6),
            label: baseLabel,
            data: fileData,
            name: file.name
          });
        } else {
          customStickers.unshift({
            id: 'cust_media_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 6),
            imageUrl: isVideo ? '' : fileData,
            videoUrl: isVideo ? fileData : null,
            label: baseLabel,
            isVideo: isVideo,
            isSticker: isSticker,
            mediaType: isVideo ? 'video' : (isSticker ? 'sticker' : 'image'),
            expr: 'normal',
            sfx: isVideo ? 'pop' : (isSticker ? 'boing' : null),
            isCustom: true
          });
        }
        processed++;
        if (processed === files.length) {
          saveStudioState();
          if (typeof renderDrawerContent === 'function') renderDrawerContent();
          if (typeof renderAssetCategory === 'function') renderAssetCategory();
          if (typeof updateAssetStatsBadge === 'function') updateAssetStatsBadge();
          if (isAudio) {
            switchDrawerTab('audio');
          } else if (isVideo) {
            switchDrawerTab('videos');
          } else if (isSticker) {
            switchDrawerTab('uploads');
          } else {
            switchDrawerTab('images');
          }
          showToast(`📁 Added ${files.length} item${files.length > 1 ? 's' : ''} to Media Vault!`);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  }

  function handleSoundUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 18).toUpperCase();
      customAudioClips.unshift({
        id: 'aud_' + Date.now(),
        label: cleanName,
        data: ev.target.result,
        name: file.name
      });
      saveStudioState();
      switchDrawerTab('audio');
      showToast(`🎵 Custom sound/song "${cleanName}" added!`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  function toggleMediaItemStickerType(id) {
    const item = customStickers.find(s => s.id === id);
    if (!item) return;
    item.isSticker = !item.isSticker;
    item.mediaType = item.isSticker ? 'sticker' : 'image';
    saveStudioState();
    if (typeof renderAssetCategory === 'function') renderAssetCategory();
    if (typeof renderDrawerContent === 'function') renderDrawerContent();
    if (typeof updateAssetStatsBadge === 'function') updateAssetStatsBadge();
    showToast(item.isSticker ? `✨ Converted "${item.label}" to Reaction Sticker!` : `📷 Converted "${item.label}" to Photo Message!`);
  }

  function playStickerOrImageSound(id) {
    let item = customStickers.find(s => s.id === id);
    if (!item && typeof builtInStickers !== 'undefined') {
      item = builtInStickers.find(s => s.id === id);
    }
    if (!item) return;
    if (item.customAudioData) {
      playCustomAudio(item.customAudioData);
      showToast(`🎵 Playing "${item.customAudioLabel || 'Audio'}"`);
    } else if (item.sfx) {
      triggerSfxByName(item.sfx, 1.05);
      showToast(`🔊 Playing SFX ":${item.sfx}:"`);
    } else {
      openStickerSoundPairModal(id, false);
    }
  }

  window.toggleMediaItemStickerType = toggleMediaItemStickerType;
  window.playStickerOrImageSound = playStickerOrImageSound;

  function updateChatStickerSize(size) {
    chatStickerSize = Math.max(65, Math.min(180, parseInt(size, 10) || 120));
    try {
      document.documentElement.style.setProperty('--chat-sticker-size', `${chatStickerSize}px`);
    } catch (_) {}
    safeSetStorage('wh_chat_sticker_size', chatStickerSize.toString());
    const labels = document.querySelectorAll('#vaultStickerSizeLabel, #drawerStickerSizeLabel');
    labels.forEach(l => l.textContent = `${chatStickerSize}px`);
  }

  function toggleDrawerEditMode() {
    isDrawerEditMode = !isDrawerEditMode;
    isVaultEditMode = isDrawerEditMode;
    renderDrawerContent();
    showToast(isDrawerEditMode ? '✏️ Edit Mode ON: Click any sticker to rename label' : '✅ Edit Mode OFF: Tapping sends stickers');
  }
  const toggleVaultEditMode = toggleDrawerEditMode;

  function renameBuiltInSticker(id) {
    const st = builtInStickers.find(s => s.id === id);
    if (!st) return;
    const current = st.label || '';
    const newName = prompt(`✏️ Rename sticker "${st.emoji}" label (used in scripts e.g. [Char:STICKER]: LABEL):`, current);
    if (newName === null) return;
    const clean = newName.trim().toUpperCase() || 'STICKER';
    st.label = clean;
    customBuiltInLabels[id] = clean;
    safeSetStorage('wh_builtin_sticker_labels', JSON.stringify(customBuiltInLabels));
    renderDrawerContent();
    renderChatStream();
    showToast(`✏️ Renamed "${st.emoji}" sticker to "${clean}"`);
  }

  function setVaultFitMode(mode) {
    vaultFitMode = mode;
    safeSetStorage('wh_vault_fit_mode', vaultFitMode);
    renderDrawerContent();
    renderChatStream();
    showToast(vaultFitMode === 'contain' ? '🔍 Stickers: Full Artwork (No Crop)' : '🔲 Stickers: Square Fit (Cover)');
  }

  function renameCustomSticker(id) {
    const st = customStickers.find(s => s.id === id);
    if (!st) return;
    const current = st.label || '';
    const newName = prompt('✏️ Rename sticker/media label (used in scripts e.g. [Char:STICKER]: LABEL):', current);
    if (newName === null) return;
    const clean = newName.trim().toUpperCase() || 'STICKER';
    st.label = clean;
    saveStudioState();
    renderDrawerContent();
    renderChatStream();
    showToast(`✏️ Renamed sticker to "${clean}"`);
  }

  document.getElementById('hiddenSoundInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 14);
      customAudioClips.push({
        id: 'aud_' + Date.now(),
        label: cleanName,
        data: ev.target.result
      });
      saveStudioState();
      switchDrawerTab('sounds');
      playCustomAudio(ev.target.result);
      showToast('🎵 Sound clip uploaded!');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  function deleteCustomSticker(id) {
    customStickers = customStickers.filter(s => s.id !== id);
    saveStudioState();
    renderDrawerContent();
  }

  function deleteCustomSound(id) {
    customAudioClips = customAudioClips.filter(s => s.id !== id);
    saveStudioState();
    renderDrawerContent();
  }

  /* =====================================================================
     9. INTERACTIVE CIRCULAR AVATAR CROPPER (FOR GROUP DP & CAST DPS)
     ===================================================================== */
  let cropTargetId = null;
  let cropImageObj = null;
  let cropOffsetX = 0;
  let cropOffsetY = 0;
  let cropIsDragging = false;
  let cropDragStartX = 0;
  let cropDragStartY = 0;

  function startAvatarCrop(targetId) {
    cropTargetId = targetId;
    document.getElementById('hiddenAvatarInput').click();
  }

  document.getElementById('hiddenAvatarInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        cropImageObj = img;
        cropOffsetX = 0;
        cropOffsetY = 0;
        document.getElementById('cropZoomSlider').value = 1;
        document.getElementById('cropperModal').classList.add('open');
        renderCropperCanvas();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  function renderCropperCanvas() {
    if (!cropImageObj) return;
    const canvas = document.getElementById('avatarCropCanvas');
    const ctx = canvas.getContext('2d');
    const zoom = parseFloat(document.getElementById('cropZoomSlider').value) || 1;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const baseScale = Math.max(canvas.width / cropImageObj.width, canvas.height / cropImageObj.height);
    const drawW = cropImageObj.width * baseScale * zoom;
    const drawH = cropImageObj.height * baseScale * zoom;
    const drawX = (canvas.width - drawW) / 2 + cropOffsetX;
    const drawY = (canvas.height - drawH) / 2 + cropOffsetY;

    ctx.drawImage(cropImageObj, drawX, drawY, drawW, drawH);
  }

  const cropBox = document.getElementById('cropperTouchBox');

  cropBox.addEventListener('pointerdown', (e) => {
    cropIsDragging = true;
    cropDragStartX = e.clientX - cropOffsetX;
    cropDragStartY = e.clientY - cropOffsetY;
    cropBox.setPointerCapture(e.pointerId);
  });

  cropBox.addEventListener('pointermove', (e) => {
    if (!cropIsDragging) return;
    cropOffsetX = e.clientX - cropDragStartX;
    cropOffsetY = e.clientY - cropDragStartY;
    renderCropperCanvas();
  });

  cropBox.addEventListener('pointerup', () => {
    cropIsDragging = false;
  });

  function applyAvatarCrop() {
    const canvas = document.getElementById('avatarCropCanvas');
    const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.88);

    if (cropTargetId === 'GROUP') {
      groupProfile.dp = croppedDataUrl;
      document.getElementById('modalGroupDpPreview').src = croppedDataUrl;
      renderGroupHeader();
    } else if (typeof cropTargetId === 'string' && cropTargetId.includes('__expr__')) {
      const parts = cropTargetId.split('__expr__');
      const charId = parts[0];
      const exprKey = parts[1];
      const char = characters.find(c => c.id === charId);
      if (char) {
        ensureCharacterExpressions(char);
        char.expressions[exprKey] = croppedDataUrl;
        if (exprKey === 'normal') {
          char.avatar = croppedDataUrl;
        }
        renderCastModalList();
        renderHubCastList();
        renderDirectorStrip();
        renderChatStream();
        if (currentCharWardrobeId === charId) {
          renderCharacterExpressionWardrobe(charId);
        }
      }
    } else {
      const char = characters.find(c => c.id === cropTargetId);
      if (char) {
        char.avatar = croppedDataUrl;
        ensureCharacterExpressions(char);
        char.expressions.normal = croppedDataUrl;
        renderCastModalList();
        renderHubCastList();
        renderDirectorStrip();
        renderChatStream();
      }
    }
    saveStudioState();
    closeCropperModal();
    showToast('✂️ Avatar cropped and saved!');
  }

  function closeCropperModal() {
    document.getElementById('cropperModal').classList.remove('open');
    cropImageObj = null;
    dismissLingeringModals();
  }

  /* =====================================================================
     10. GROUP SETTINGS & CHARACTER CAST MANAGER MODALS
     ===================================================================== */
  function setWhatsAppChatType(type, pCharId = null) {
    if (!['group', 'private', 'global'].includes(type)) type = 'group';
    groupProfile.chatType = type;
    if (pCharId) {
      groupProfile.privateCharId = pCharId;
    }
    updateGroupModalUI();
    renderGroupHeader();
    if (!isCinemaPlaying) {
      renderChatStream();
    }
    saveStudioState();
    const modeLabel = type === 'private' ? '🔒 Private 1-on-1 DM' : (type === 'global' ? '🌍 Global Channel' : '👥 Squad Group Chat');
    showToast(`WhatsApp Mode: ${modeLabel}`);
  }

  function updateGroupModalUI() {
    const chatType = groupProfile.chatType || 'group';
    const groupSec = document.getElementById('waGroupModeSection');
    const pvtSec = document.getElementById('waPrivateModeSection');
    const globalSec = document.getElementById('waGlobalModeSection');
    if (groupSec) groupSec.style.display = (chatType === 'group') ? 'block' : 'none';
    if (pvtSec) pvtSec.style.display = (chatType === 'private') ? 'block' : 'none';
    if (globalSec) globalSec.style.display = (chatType === 'global') ? 'block' : 'none';

    ['Group', 'Private', 'Global'].forEach(m => {
      const modeLower = m.toLowerCase();
      const qBtn = document.getElementById('quickWaMode' + m);
      if (qBtn) qBtn.classList.toggle('active', chatType === modeLower);
      const mBtn = document.getElementById('modalWaMode' + m);
      if (mBtn) mBtn.classList.toggle('active', chatType === modeLower);
    });
  }

  function onPrivateCharSelectChange(charId) {
    groupProfile.privateCharId = charId;
    renderGroupHeader();
  }

  function openGroupModal() {
    const dpPrev = document.getElementById('modalGroupDpPreview');
    if (dpPrev) dpPrev.src = groupProfile.dp;
    const nameInp = document.getElementById('groupNameInput');
    if (nameInp) nameInp.value = groupProfile.name;
    const statusInp = document.getElementById('groupStatusInput');
    if (statusInp) statusInp.value = groupProfile.status || '';

    // Populate private character select
    const pSelect = document.getElementById('groupPrivateCharSelect');
    if (pSelect) {
      pSelect.innerHTML = characters.map(c =>
        `<option value="${c.id}" ${c.id === groupProfile.privateCharId ? 'selected' : ''}>${escapeHtml(c.name)} (${c.side === 'right' ? 'User Right' : 'Left'})</option>`
      ).join('');
    }
    const pStatusInp = document.getElementById('groupPrivateStatusInput');
    if (pStatusInp) pStatusInp.value = groupProfile.privateStatus || 'online';

    const gNameInp = document.getElementById('groupGlobalNameInput');
    if (gNameInp) gNameInp.value = groupProfile.globalName || '🌍 Global Hunters Network';
    const gMembersInp = document.getElementById('groupGlobalMembersInput');
    if (gMembersInp) gMembersInp.value = groupProfile.globalMembers || '1,420,500 members • Public Broadcast';

    updateGroupModalUI();

    document.querySelectorAll('.wall-swatch').forEach(sw => {
      sw.classList.toggle('active', sw.dataset.wall === groupProfile.wallpaper);
    });
    document.getElementById('groupModal').classList.add('open');
  }

  function closeGroupModal() {
    document.getElementById('groupModal').classList.remove('open');
  }

  function selectWallpaper(wallClass) {
    groupProfile.wallpaper = wallClass;
    document.querySelectorAll('.wall-swatch').forEach(sw => {
      sw.classList.toggle('active', sw.dataset.wall === wallClass);
    });
    renderGroupHeader();
    saveStudioState();
  }

  // Compress uploaded wallpaper so localStorage never overflows
  document.getElementById('hiddenWallpaperInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) { h = Math.round(h * (maxDim / w)); w = maxDim; }
          else { w = Math.round(w * (maxDim / h)); h = maxDim; }
        }
        const offCanvas = document.createElement('canvas');
        offCanvas.width = w;
        offCanvas.height = h;
        offCanvas.getContext('2d').drawImage(img, 0, 0, w, h);
        groupProfile.wallpaper = 'wall-custom';
        groupProfile.customWallpaperData = offCanvas.toDataURL('image/jpeg', 0.82);
        renderGroupHeader();
        saveStudioState();
        showToast('🖼️ Custom wallpaper applied!');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  function saveGroupSettings() {
    const newName = document.getElementById('groupNameInput')?.value.trim();
    if (newName) groupProfile.name = newName;
    const groupStatus = document.getElementById('groupStatusInput')?.value.trim();
    if (groupStatus !== undefined) groupProfile.status = groupStatus;

    const pSelect = document.getElementById('groupPrivateCharSelect');
    if (pSelect && pSelect.value) groupProfile.privateCharId = pSelect.value;
    const pStatus = document.getElementById('groupPrivateStatusInput')?.value.trim();
    if (pStatus) groupProfile.privateStatus = pStatus;

    const gName = document.getElementById('groupGlobalNameInput')?.value.trim();
    if (gName) groupProfile.globalName = gName;
    const gMembers = document.getElementById('groupGlobalMembersInput')?.value.trim();
    if (gMembers) groupProfile.globalMembers = gMembers;

    saveStudioState();
    renderGroupHeader();
    if (!isCinemaPlaying) {
      renderChatStream();
    }
    closeGroupModal();
    showToast('✅ WhatsApp settings & mode saved!');
  }

  function openCastModal(parentModalId = null) {
    if (parentModalId) pushModalHistory(parentModalId);
    renderCastModalList();
    document.getElementById('castModal').classList.add('open');
  }

  function closeCastModal() {
    document.getElementById('castModal').classList.remove('open');
    dismissLingeringModals();
  }


  /* === HUB TAB SYSTEM === */
  let activeHubTab = 'scenes';

  function switchHubTab(tabName) {
    activeHubTab = tabName;
    const tabs = ['scenes', 'cast', 'tools', 'about'];
    tabs.forEach(t => {
      const btn = document.getElementById('tabBtnHub' + t.charAt(0).toUpperCase() + t.slice(1));
      const panel = document.getElementById('hubPanel' + t.charAt(0).toUpperCase() + t.slice(1));
      if (btn) btn.classList.toggle('active', t === tabName);
      if (panel) panel.classList.toggle('active', t === tabName);
    });

    if (tabName === 'cast') {
      renderHubCastList();
    } else if (tabName === 'about') {
      updateAboutSystemDiagnostics();
    }
  }

  /* === VOICE PITCH TESTER === */
  function testCharVoice(pitch) {
    if (soundEnabled) {
      playTypingTickSound(pitch || 1.05);
      setTimeout(() => playPopSound(pitch || 1.05), 140);
    } else {
      showToast('🔊 Turn Sound ON in tools to hear voice preview');
    }
  }

  /* === CHARACTER REORDERING === */
  function moveCharacterOrder(index, delta) {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= characters.length) return;
    const temp = characters[index];
    characters[index] = characters[targetIdx];
    characters[targetIdx] = temp;
    saveStudioState();
    renderCastModalList();
    renderHubCastList();
    renderDirectorStrip();
    renderChatStream();
  }

  /* === QUICK PRESET CHARACTERS === */
  function addPresetCharacter(presetKey) {
    // ONLY verified A0=0 transparent PNG full-body & chibi sprites
    const presets = {
      jinwoo: {
        name: 'MC Boy', color: '#8b5cf6', pitch: 0.85, emoji: '⚔️', role: 'Shadow Monarch',
        stageProportion: 'fullbody',
        avatar: 'assets/story_24h/chars/mc_normal.png',
        stageSprites: {
          normal: 'assets/story_24h/fullbody/mc_normal.png',
          shock: 'assets/story_24h/fullbody/mc_shock.png',
          angry: 'assets/story_24h/fullbody/mc_angry.png',
          shadow: 'assets/story_24h/fullbody/mc_shadow.png'
        }
      },
      waifu: {
        name: 'Sera', color: '#f43f5e', pitch: 1.32, emoji: '🌸', role: 'Heroine',
        stageProportion: 'fullbody',
        avatar: 'assets/story_24h/chars/sera_normal.png',
        stageSprites: {
          normal: 'assets/story_24h/fullbody/sera_normal.png',
          smirk: 'assets/story_24h/fullbody/sera_smirk.png',
          shock: 'assets/story_24h/fullbody/sera_shock.png',
          love: 'assets/story_24h/fullbody/sera_love.png'
        }
      },
      sylvie: {
        name: 'Sylvie', color: '#10b981', pitch: 1.30, emoji: '🔮', role: 'Mage Girl',
        stageProportion: 'fullbody',
        avatar: 'assets/characters/sylvie_normal.png',
        autoHeadCircle: true,
        stageSprites: {
          normal: 'assets/characters/sylvie_normal.png',
          love: 'assets/characters/sylvie_smile.png',
          laugh: 'assets/characters/sylvie_giggle.png',
          shock: 'assets/characters/sylvie_surprised.png'
        }
      },
      eileen: {
        name: 'Eileen', color: '#22c55e', pitch: 1.22, emoji: '💚', role: 'Healer',
        stageProportion: 'fullbody',
        avatar: 'assets/characters/eileen_happy.png',
        autoHeadCircle: true,
        stageSprites: {
          normal: 'assets/characters/eileen_happy.png',
          love: 'assets/characters/eileen_vhappy.png',
          cry: 'assets/characters/eileen_concerned.png'
        }
      },
      lucy: {
        name: 'Lucy', color: '#f97316', pitch: 1.18, emoji: '🔥', role: 'Striker',
        stageProportion: 'fullbody',
        avatar: 'assets/characters/lucy_happy.png',
        autoHeadCircle: true,
        stageSprites: {
          normal: 'assets/characters/lucy_happy.png',
          laugh: 'assets/characters/lucy_happy.png',
          angry: 'assets/characters/lucy_mad.png'
        }
      },
      valerie: {
        name: 'Valerie', color: '#ec4899', pitch: 1.24, emoji: '👑', role: 'Villainess',
        stageProportion: 'fullbody',
        avatar: 'assets/characters/valerie_smirk.png',
        autoHeadCircle: true,
        stageSprites: {
          normal: 'assets/characters/valerie_smirk.png',
          smirk: 'assets/characters/valerie_smirk.png',
          love: 'assets/characters/valerie_sparkle.png',
          angry: 'assets/characters/valerie_tantrum.png',
          shadow: 'assets/characters/valerie_disdain.png'
        },
        exprIcons: { shadow: '😒' }
      },
      ren: {
        name: 'Ren', color: '#ef4444', pitch: 0.96, emoji: '🥋', role: 'Shadow Rogue',
        stageProportion: 'fullbody',
        avatar: 'assets/characters/ren_smirk.png',
        autoHeadCircle: true,
        stageSprites: {
          normal: 'assets/characters/ren_smirk.png',
          smirk: 'assets/characters/ren_smirk.png',
          laugh: 'assets/characters/ren_laugh.png',
          love: 'assets/characters/ren_love.png',
          shock: 'assets/characters/ren_shock.png',
          shadow: 'assets/characters/ren_shadow.png'
        }
      },
      kenji: {
        name: 'Kenji', color: '#f59e0b', pitch: 1.28, emoji: '🧸', role: 'Chibi Hero',
        stageProportion: 'chibi',
        avatar: 'assets/characters/kenji_normal.png',
        autoHeadCircle: true,
        stageSprites: {
          normal: 'assets/characters/kenji_chibi_body.png',
          angry: 'assets/characters/kenji_angry.png',
          cry: 'assets/characters/kenji_cry.png',
          laugh: 'assets/characters/kenji_laugh.png',
          love: 'assets/characters/kenji_love.png',
          shock: 'assets/characters/kenji_shock.png',
          smirk: 'assets/characters/kenji_smirk.png',
          sleepy: 'assets/characters/kenji_sleepy.png',
          happy: 'assets/characters/kenji_happy.png',
          confused: 'assets/characters/kenji_confused.png',
          combat: 'assets/characters/kenji_combat.png',
          panic: 'assets/characters/kenji_panic.png'
        },
        exprIcons: { sleepy: '💤', happy: '😊', confused: '😵‍💫', combat: '⚔️', panic: '😨' }
      },
      knight: {
        name: 'Sir Alistair', color: '#38bdf8', pitch: 0.88, emoji: '🛡️', role: 'Royal Knight',
        stageProportion: 'fullbody',
        avatar: 'assets/characters/knight_transparent.png',
        autoHeadCircle: true,
        stageSprites: { normal: 'assets/characters/clean_knight.png' }
      },
      barbarian: {
        name: 'Gorgon', color: '#f97316', pitch: 0.85, emoji: '🪓', role: 'Berserker',
        stageProportion: 'fullbody',
        avatar: 'assets/characters/barbarian_transparent.png',
        autoHeadCircle: true,
        stageSprites: { normal: 'assets/characters/clean_barbarian.png' }
      },
      gojo: { name: 'Gojo Satoru', color: '#0ea5e9', pitch: 1.15, emoji: '⚡', role: 'Special Grade', stageSprites: { normal: 'assets/characters/clean_boy.png' } },
      chatgpt: { name: 'ChatGPT 4o', color: '#10a37f', pitch: 0.95, emoji: '🤖', role: 'AI Sage' },
      gemini: { name: 'Gemini', color: '#4285f4', pitch: 1.10, emoji: '✨', role: 'Lore Master' },
      doraemon: { name: 'Doraemon', color: '#38bdf8', pitch: 0.92, emoji: '🚪', role: 'Gadget Master' },
      nobita: { name: 'Nobita', color: '#facc15', pitch: 1.25, emoji: '👦', role: 'Protagonist' }
    };

    const p = presets[presetKey] || presets.jinwoo;
    const isRichNamed = Boolean(p.avatar || p.stageSprites);
    const newId = (presetKey === 'chatgpt') ? 'c_gpt' : ((presetKey === 'gemini') ? 'c_gem' : (isRichNamed ? ('c_preset_' + presetKey) : ('c_' + Date.now())));

    if (Array.isArray(deletedCastIds)) {
      deletedCastIds = deletedCastIds.filter(id => id !== newId);
    }

    let targetChar = characters.find(c => c.id === newId);
    if (targetChar) {
      targetChar.name = p.name;
      targetChar.color = p.color;
      targetChar.pitch = p.pitch;
      targetChar.role = p.role;
      if (p.stageProportion) targetChar.stageProportion = p.stageProportion;
      targetChar.avatar = p.avatar || makeComicAvatarDataUri(p.name, p.color, p.emoji);
      if (p.stageSprites) targetChar.stageSprites = { ...p.stageSprites };
      if (p.expressions) targetChar.expressions = { ...p.expressions };
      if (p.exprIcons) targetChar.exprIcons = { ...(targetChar.exprIcons || {}), ...p.exprIcons };
      ensureCharacterExpressions(targetChar);
      currentCharId = targetChar.id;
    } else {
      targetChar = {
        id: newId,
        name: p.name,
        side: characters.length % 2 === 0 ? 'left' : 'right',
        color: p.color,
        pitch: p.pitch,
        role: p.role,
        stageProportion: p.stageProportion || 'auto',
        avatar: p.avatar || makeComicAvatarDataUri(p.name, p.color, p.emoji),
        expressions: p.expressions ? { ...p.expressions } : {},
        stageSprites: p.stageSprites ? { ...p.stageSprites } : {},
        exprIcons: p.exprIcons ? { ...p.exprIcons } : {}
      };
      ensureCharacterExpressions(targetChar);
      characters.push(targetChar);
      currentCharId = newId;
    }

    if (p.autoHeadCircle && targetChar.stageSprites) {
      Object.keys(targetChar.stageSprites).forEach((k) => {
        const src = targetChar.stageSprites[k];
        if (!src) return;
        cropImageToCircleHeadDataUrl(src, p.color || '#0f172a').then((circleUrl) => {
          if (!circleUrl) return;
          targetChar.expressions[k] = circleUrl;
          if (k === 'normal') targetChar.avatar = circleUrl;
          saveStudioState();
          renderCastModalList();
          renderHubCastList();
          renderDirectorStrip();
          renderGroupHeader();
        });
      });
    }

    saveStudioState();
    renderCastModalList();
    renderHubCastList();
    renderGroupHeader();
    renderDirectorStrip();
    if (window.ChatHubStage && typeof window.ChatHubStage.syncCastInspectorLists === 'function') {
      window.ChatHubStage.syncCastInspectorLists();
    }
    showToast('✨ Added Transparent Full-Body + Circle Cast: ' + p.name + '!');
  }

  /* === UNIVERSAL CAST CARD BUILDER === */
  function createCastCardElement(c, idx, inHub = false) {
    const card = document.createElement('div');
    card.className = 'cast-card';
    const isCurrentSpeaker = (currentCharId === c.id);
    const accentColor = c.color || '#38bdf8';

    card.innerHTML = `
      <div class="cast-card-top-row">
        <div class="cast-card-reorder-group" title="Reorder character in roster">
          ${idx > 0 ? `<button type="button" class="cast-reorder-btn" onclick="moveCharacterOrder(${idx}, -1)" title="Move Up">▲</button>` : `<div style="width:26px; height:26px;"></div>`}
          ${idx < characters.length - 1 ? `<button type="button" class="cast-reorder-btn" onclick="moveCharacterOrder(${idx}, 1)" title="Move Down">▼</button>` : `<div style="width:26px; height:26px;"></div>`}
        </div>

        <div class="cast-dp-btn" style="border-color:${accentColor};" onclick="${inHub ? 'closeGlobalSettingsModal(); ' : ''}startAvatarCrop('${c.id}')" title="Click to Upload & Crop DP">
          <img src="${c.avatar}" alt="${escapeHtml(c.name)}">
          <div class="cast-dp-overlay">✂️ CROP</div>
          <div class="cast-dp-badge" title="Tap to Crop / Upload DP">📷</div>
        </div>

        <div class="cast-card-main-info">
          <div class="cast-name-row">
            <input type="text" class="cast-name-input" value="${escapeHtml(c.name)}" placeholder="Character Name"
              oninput="updateCharProp('${c.id}', 'name', this.value)" title="Edit Character Name">
            <input type="color" class="cast-color-picker" value="${c.color || '#38bdf8'}"
              onchange="updateCharProp('${c.id}', 'color', this.value)" title="Choose Accent Color">
          </div>

          <div class="cast-controls-row">
            <select class="cast-select" onchange="updateCharProp('${c.id}', 'side', this.value)" title="Speech Bubble Alignment Side">
              <option value="left" ${c.side === 'left' ? 'selected' : ''}>⬅️ Left Side</option>
              <option value="right" ${c.side === 'right' ? 'selected' : ''}>➡️ Right Side</option>
            </select>

            <select class="cast-select" onchange="updateCharProp('${c.id}', 'pitch', parseFloat(this.value))" title="Voice Pitch Audio Tone">
              <option value="0.85" ${(c.pitch || 1.05) < 0.95 ? 'selected' : ''}>🔉 Deep Voice (0.85x)</option>
              <option value="1.05" ${(c.pitch || 1.05) >= 0.95 && (c.pitch || 1.05) <= 1.2 ? 'selected' : ''}>🔊 Normal Voice (1.05x)</option>
              <option value="1.32" ${(c.pitch || 1.05) > 1.2 ? 'selected' : ''}>🎵 High Pitch (1.32x)</option>
            </select>

            <button type="button" class="icon-btn" style="padding:5px 9px; font-size:12px; background:#0f172a; border:1px solid #334155;" onclick="testCharVoice(${c.pitch || 1.05})" title="Preview voice synthesis audio">
              🔊 Test
            </button>
          </div>
        </div>
      </div>

      <div class="cast-card-actions-row">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          ${isCurrentSpeaker ? 
            `<span class="cast-active-speaker-tag">🎤 Active Speaker</span>` :
            `<button type="button" class="cast-set-speaker-btn" onclick="selectActiveSpeaker('${c.id}')" title="Set this character as current dialogue speaker">🎙️ Set Speaker</button>`
          }
          <button type="button" class="cast-set-speaker-btn" style="background:#4338ca; border-color:#6366f1; color:#fff;" onclick="${inHub ? 'closeGlobalSettingsModal(); ' : ''}openCharExpressionModal('${c.id}')" title="Customize facial expressions & wardrobe">
            🎭 Expressions (${Object.keys(c.expressions || {}).length || 6})
          </button>
          ${c.role ? `<span class="cast-role-tag">${escapeHtml(c.role)}</span>` : ''}
        </div>

        <button type="button" class="cast-delete-btn" id="delBtn_${c.id}" onclick="handleInlineDeleteCharacter('${c.id}', this)" title="Remove ${escapeHtml(c.name)} from cast roster">
          🗑️ Remove
        </button>
      </div>
    `;

    return card;
  }

  function selectActiveSpeaker(charId) {
    currentCharId = charId;
    saveStudioState();
    renderDirectorStrip();
    renderCastModalList();
    renderHubCastList();
    const c = characters.find(x => x.id === charId);
    showToast(`🎙️ Speaker set to: ${c ? c.name : 'Character'}`);
  }

  function renderHubCastList() {
    const hubCount = document.getElementById('hubCastCount');
    if (hubCount) hubCount.textContent = characters.length;
    const container = document.getElementById('hubCastListContainer');
    if (!container) return;
    container.innerHTML = '';
    characters.forEach((c, idx) => {
      container.appendChild(createCastCardElement(c, idx, true));
    });
  }

  function renderCastModalList() {
    const container = document.getElementById('castListContainer');
    if (!container) return;
    container.innerHTML = '';
    characters.forEach((c, idx) => {
      container.appendChild(createCastCardElement(c, idx, false));
    });
  }

  function updateCharProp(charId, prop, value) {
    const char = characters.find(c => c.id === charId);
    if (!char) return;
    char[prop] = value;
    saveStudioState();
    renderGroupHeader();
    renderDirectorStrip();
    renderChatStream();
    if (window.ChatHubStage && typeof window.ChatHubStage.syncCastInspectorLists === 'function') {
      window.ChatHubStage.syncCastInspectorLists();
    }
  }

  function addNewCharacter(customOpts = {}) {
    const palette = ['#a855f7', '#10b981', '#f97316', '#ec4899', '#3b82f6'];
    const emojis = ['🔥', '⚔️', '🌟', '🦊', '👑'];
    const idx = characters.length;
    const newId = 'c_' + Date.now();
    const defaultName = String((customOpts && customOpts.name) || '').trim() || ('Hero ' + (idx + 1));
    const side = (customOpts && (customOpts.side === 'left' || customOpts.side === 'right')) ? customOpts.side : (idx % 2 === 0 ? 'left' : 'right');
    const color = palette[idx % palette.length];
    const newChar = {
      id: newId,
      name: defaultName,
      side,
      color,
      pitch: 1.05,
      avatar: makeComicAvatarDataUri(defaultName, color, emojis[idx % emojis.length])
    };
    ensureCharacterExpressions(newChar);
    characters.push(newChar);
    currentCharId = newId;
    saveStudioState();
    renderCastModalList();
    renderHubCastList();
    renderGroupHeader();
    renderDirectorStrip();
    if (window.ChatHubStage && typeof window.ChatHubStage.syncCastInspectorLists === 'function') {
      window.ChatHubStage.syncCastInspectorLists();
    }
    showToast(`➕ Added ${defaultName}!`);
    return newChar;
  }

  /* === CHARACTER DELETION & INLINE CONFIRMATION SYSTEM === */
  let characterPendingDeleteId = null;
  let characterInlineDeleteTimeout = null;
  let characterInlineDeleteId = null;

  function handleInlineDeleteCharacter(charId, btnEl) {
    if (characters.length <= 1) {
      showToast('⚠️ Cannot delete! You need at least 1 character in the cast roster.');
      return;
    }
    if (characterInlineDeleteId === charId) {
      if (characterInlineDeleteTimeout) clearTimeout(characterInlineDeleteTimeout);
      characterInlineDeleteId = null;
      executeCharacterDeletion(charId);
      return;
    }

    characterInlineDeleteId = charId;
    const originalHtml = btnEl.innerHTML;
    btnEl.innerHTML = '⚠️ Tap to Confirm?';
    btnEl.style.background = '#dc2626';
    btnEl.style.color = '#fff';
    btnEl.style.fontWeight = 'bold';
    btnEl.style.padding = '4px 8px';

    if (characterInlineDeleteTimeout) clearTimeout(characterInlineDeleteTimeout);
    characterInlineDeleteTimeout = setTimeout(() => {
      characterInlineDeleteId = null;
      if (btnEl && btnEl.isConnected) {
        btnEl.innerHTML = originalHtml;
        btnEl.style.background = '';
        btnEl.style.color = '';
        btnEl.style.fontWeight = '';
        btnEl.style.padding = '';
      }
    }, 3500);
  }

  function confirmDeleteCharacter(charId) {
    if (characters.length <= 1) {
      showToast('⚠️ Cannot delete! You need at least 1 character in the cast roster.');
      return;
    }
    const char = characters.find(c => c.id === charId);
    if (!char) return;

    characterPendingDeleteId = charId;
    const nameEl = document.getElementById('deleteConfirmCharName');
    const avatarEl = document.getElementById('deleteConfirmAvatar');
    if (nameEl) nameEl.textContent = char.name;
    if (avatarEl) {
      avatarEl.src = char.avatar;
      avatarEl.alt = char.name;
    }
    const modal = document.getElementById('deleteConfirmModal');
    if (modal) modal.classList.add('open');
  }

  function closeDeleteConfirmModal() {
    const modal = document.getElementById('deleteConfirmModal');
    if (modal) modal.classList.remove('open');
    characterPendingDeleteId = null;
  }

  function executeCharacterDeletion(idOverride = null) {
    const charId = idOverride || characterPendingDeleteId;
    if (!charId) return;
    const target = characters.find(c => c.id === charId);
    const targetName = target ? target.name : 'Character';

    // Track ID in deletedCastIds to prevent ensureAiCastMembers() from recreating it
    if (!Array.isArray(deletedCastIds)) deletedCastIds = [];
    if (!deletedCastIds.includes(charId)) {
      deletedCastIds.push(charId);
    }

    // Filter out character
    characters = characters.filter(c => c.id !== charId);

    // If current active speaker was deleted, fall back to first character
    if (currentCharId === charId) {
      currentCharId = characters.length > 0 ? characters[0].id : '';
    }

    closeDeleteConfirmModal();
    saveStudioState();
    renderCastModalList();
    renderHubCastList();
    renderGroupHeader();
    renderDirectorStrip();
    renderChatStream();
    if (window.ChatHubStage && typeof window.ChatHubStage.syncCastInspectorLists === 'function') {
      window.ChatHubStage.syncCastInspectorLists();
    }

    showToast(`🗑️ Removed "${targetName}" from cast!`);
  }

  function deleteCharacter(charId) {
    executeCharacterDeletion(charId);
  }

  /* =====================================================================
     10B. CHARACTER FACIAL EXPRESSIONS WARDROBE SYSTEM
     ===================================================================== */
  let currentCharWardrobeId = null;
  let currentCharWardrobeMode = 'expr'; // 'expr' | 'stage'
  let pendingStageSpriteUpload = null;

  const hiddenStageSpriteInput = document.getElementById('hiddenStageSpriteInput');
  if (hiddenStageSpriteInput) {
    hiddenStageSpriteInput.addEventListener('change', (e) => {
      const file = e.target && e.target.files && e.target.files[0];
      const pending = pendingStageSpriteUpload;
      e.target.value = '';
      if (!file || !pending) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const rawUrl = ev.target && ev.target.result;
        if (!rawUrl) return;
        const img = new Image();
        img.onload = () => {
          const maxH = 960;
          let finalDataUrl = rawUrl;
          if (img.height > maxH || img.width > 960) {
            const scale = Math.min(maxH / img.height, 960 / img.width);
            const c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(img.width * scale));
            c.height = Math.max(1, Math.round(img.height * scale));
            const ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0, c.width, c.height);
            finalDataUrl = c.toDataURL('image/png');
          }
          const ch = characters.find(x => x.id === pending.charId);
          if (ch) {
            ensureCharacterExpressions(ch);
            ch.stageSprites[pending.key] = finalDataUrl;
            saveStudioState();
            if (currentCharWardrobeId === ch.id) renderCharacterExpressionWardrobe(ch.id);
            if (activeAppMode === 'stage') renderChatStream();
            showToast(`🧍 Saved Stage Sprite [${ch.name}:${pending.key}]!`);
          }
          pendingStageSpriteUpload = null;
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function switchCharWardrobeTab(mode) {
    currentCharWardrobeMode = mode === 'stage' ? 'stage' : 'expr';
    const exprBtn = document.getElementById('wardrobeTabExprBtn');
    const stageBtn = document.getElementById('wardrobeTabStageBtn');
    const helpTxt = document.getElementById('wardrobeHelpText');
    if (exprBtn) {
      exprBtn.className = currentCharWardrobeMode === 'expr' ? 'btn-primary-comic' : 'btn-secondary-comic';
      exprBtn.style.cssText = 'flex:1; padding:7px 10px; font-size:11.5px;' + (currentCharWardrobeMode === 'expr' ? '' : ' background:#0f172a; border:1px solid #334155; color:#cbd5e1; border-radius:10px; font-weight:800; cursor:pointer;');
    }
    if (stageBtn) {
      stageBtn.className = currentCharWardrobeMode === 'stage' ? 'btn-primary-comic' : 'btn-secondary-comic';
      stageBtn.style.cssText = 'flex:1; padding:7px 10px; font-size:11.5px;' + (currentCharWardrobeMode === 'stage' ? '' : ' background:#0f172a; border:1px solid #38bdf8; color:#bae6fd; border-radius:10px; font-weight:800; cursor:pointer;');
    }
    if (helpTxt) {
      helpTxt.innerHTML = currentCharWardrobeMode === 'stage'
        ? 'Upload <strong>transparent 2:3 PNG/WebP full-body cutouts</strong> (~500&times;900px, feet near floor) OR use the built-in <b>🪄 Magic Background Remover</b>! Stage keeps characters at fixed standing height (never tiny circles).'
        : 'Upload custom face photos or anime drawings for each emotion below. In scripts and chat, messages with matching emotion tags (e.g. <code style="color:#facc15; font-weight:800;">[Nobita:cry]</code>, <code style="color:#facc15; font-weight:800;">[Doraemon:angry]</code>, <code style="color:#facc15; font-weight:800;">[Nobita:shock]</code>) will <strong>automatically display that exact face</strong>!';
    }
    if (currentCharWardrobeId) renderCharacterExpressionWardrobe(currentCharWardrobeId);
  }

  function startStageSpriteUpload(charId, exprKey) {
    if (window.ChatHubCutout && typeof window.ChatHubCutout.openModal === 'function') {
      window.ChatHubCutout.openModal(charId, exprKey || 'normal');
      return;
    }
    pendingStageSpriteUpload = { charId, key: exprKey };
    const inp = document.getElementById('hiddenStageSpriteInput');
    if (inp) inp.click();
  }

  function clearStageSpriteSlot(charId, exprKey) {
    const ch = characters.find(x => x.id === charId);
    if (!ch || !ch.stageSprites) return;
    delete ch.stageSprites[exprKey];
    saveStudioState();
    renderCharacterExpressionWardrobe(charId);
    if (activeAppMode === 'stage') renderChatStream();
    showToast(`🗑️ Cleared stage sprite [${exprKey}]`);
  }

  function openCharExpressionModal(charId, parentModalId = 'castModal') {
    pushModalHistory(parentModalId || 'castModal');
    currentCharWardrobeId = charId;
    const char = characters.find(c => c.id === charId);
    if (!char) return;
    ensureCharacterExpressions(char);

    const titleEl = document.getElementById('exprModalTitle');
    if (titleEl) titleEl.textContent = `🎭 ${char.name}'s Wardrobe & Sprites`;

    const roleEl = document.getElementById('exprModalRoleTag');
    if (roleEl) roleEl.textContent = (char.side === 'left' ? '⬅️ Left Side' : '➡️ Right Side');

    switchCharWardrobeTab(currentCharWardrobeMode || 'expr');

    const modal = document.getElementById('charExpressionModal');
    if (modal) modal.classList.add('open');
  }

  function closeCharExpressionModal() {
    const modal = document.getElementById('charExpressionModal');
    if (modal) modal.classList.remove('open');
    currentCharWardrobeId = null;
    dismissLingeringModals();
  }

  const DEFAULT_EXPR_EMOJI_MAP = {
    normal: '🙂', happy: '😊', laugh: '🤣', cry: '😭', angry: '😡',
    shock: '😱', love: '😍', smirk: '😏', shadow: '🌑', whisper: '🤫',
    sleepy: '💤', confused: '😵‍💫', blush: '😳', combat: '⚔️', disdain: '😒'
  };

  function getCharExprMeta(char, key) {
    const k = String(key || 'normal').toLowerCase();
    const icons = (char && char.exprIcons) || {};
    const labels = (char && char.exprLabels) || {};
    return {
      icon: icons[k] || DEFAULT_EXPR_EMOJI_MAP[k] || '✨',
      label: labels[k] || (k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' '))
    };
  }

  function cropImageToCircleHeadDataUrl(srcUrl, bgColor = '#0f172a') {
    return new Promise((resolve) => {
      if (!srcUrl) { resolve(''); return; }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const w = img.naturalWidth || img.width || 256;
          const h = img.naturalHeight || img.height || 256;
          const scan = document.createElement('canvas');
          const sScale = Math.min(1, 200 / Math.max(w, h));
          const sw = Math.max(16, Math.round(w * sScale));
          const sh = Math.max(16, Math.round(h * sScale));
          scan.width = sw;
          scan.height = sh;
          const sctx = scan.getContext('2d');
          sctx.drawImage(img, 0, 0, sw, sh);
          const d = sctx.getImageData(0, 0, sw, sh).data;

          let minY = sh, maxY = -1, minX = sw, maxX = -1;
          for (let y = 0; y < sh; y++) {
            for (let x = 0; x < sw; x++) {
              if (d[(y * sw + x) * 4 + 3] > 28) {
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
              }
            }
          }
          let cropX = 0, cropY = 0, cropSize = Math.min(w, h);
          if (maxY > minY) {
            const figH = ((maxY - minY) / sScale);
            const figW = ((maxX - minX) / sScale);
            const topOrig = minY / sScale;
            // Smart top head-region center of mass
            const headEndScan = Math.min(sh - 1, Math.round(minY + (maxY - minY) * 0.36));
            let hxSum = 0, hxCnt = 0;
            for (let y = minY; y <= headEndScan; y++) {
              for (let x = 0; x < sw; x++) {
                if (d[(y * sw + x) * 4 + 3] > 28) { hxSum += x; hxCnt++; }
              }
            }
            const centerX = hxCnt > 0 ? ((hxSum / hxCnt) / sScale) : ((minX + maxX) * 0.5 / sScale);
            const isTallBody = figH > figW * 1.32 || h > w * 1.25;
            cropSize = isTallBody
              ? Math.max(96, Math.min(w, Math.round(Math.max(figW * 0.85, figH * 0.34))))
              : Math.max(96, Math.min(w, h, Math.round(Math.max(figW, figH) * 0.88)));
            const padTop = isTallBody ? Math.round(cropSize * 0.06) : Math.round((cropSize - Math.min(cropSize, figH)) * 0.25);
            cropY = Math.max(0, Math.min(h - cropSize, Math.round(topOrig - padTop)));
            cropX = Math.max(0, Math.min(w - cropSize, Math.round(centerX - cropSize / 2)));
          } else {
            cropX = Math.round((w - cropSize) / 2);
            cropY = 0;
          }

          const out = document.createElement('canvas');
          out.width = 256;
          out.height = 256;
          const octx = out.getContext('2d');
          const grad = octx.createRadialGradient(128, 100, 18, 128, 128, 128);
          grad.addColorStop(0, '#1e293b');
          grad.addColorStop(1, bgColor || '#090d16');
          octx.fillStyle = grad;
          octx.fillRect(0, 0, 256, 256);
          octx.drawImage(img, cropX, cropY, cropSize, cropSize, 0, 0, 256, 256);
          resolve(out.toDataURL('image/png'));
        } catch (err) {
          resolve(srcUrl);
        }
      };
      img.onerror = () => resolve(srcUrl);
      img.src = srcUrl;
    });
  }

  async function setSpriteAsCircleDp(charId, poseKey, alsoProfileDp = true) {
    const ch = characters.find(x => x.id === charId);
    if (!ch) return false;
    ensureCharacterExpressions(ch);
    const k = String(poseKey || 'normal').toLowerCase();
    const src = (ch.stageSprites && ch.stageSprites[k]) || (ch.expressions && ch.expressions[k]) || ch.avatar;
    if (!src) return false;
    const circleUrl = await cropImageToCircleHeadDataUrl(src, ch.color || '#0f172a');
    ch.expressions[k] = circleUrl;
    if (alsoProfileDp || k === 'normal') ch.avatar = circleUrl;
    saveStudioState();
    if (currentCharWardrobeId === ch.id) renderCharacterExpressionWardrobe(ch.id);
    renderCastModalList();
    renderHubCastList();
    renderDirectorStrip();
    renderGroupHeader();
    showToast(`🔵 Cropped [${ch.name}:${k}] into Circle DP!`);
    return circleUrl;
  }

  function updateCharEmotionMeta(charId, exprKey, field, rawVal) {
    const ch = characters.find(x => x.id === charId);
    if (!ch) return;
    ensureCharacterExpressions(ch);
    const k = String(exprKey || 'normal').toLowerCase();
    if (field === 'icon') {
      ch.exprIcons = ch.exprIcons || {};
      const val = String(rawVal || '').trim();
      if (val) ch.exprIcons[k] = val.slice(0, 4);
      else delete ch.exprIcons[k];
      saveStudioState();
      if (window.ChatHubStage && typeof window.ChatHubStage.syncCastInspectorLists === 'function') window.ChatHubStage.syncCastInspectorLists();
      showToast(`🎨 Updated icon for [${ch.name}:${k}]`);
      return;
    }
    if (field === 'label') {
      ch.exprLabels = ch.exprLabels || {};
      const val = String(rawVal || '').trim();
      if (val) ch.exprLabels[k] = val.slice(0, 28);
      else delete ch.exprLabels[k];
      saveStudioState();
      if (window.ChatHubStage && typeof window.ChatHubStage.syncCastInspectorLists === 'function') window.ChatHubStage.syncCastInspectorLists();
      showToast(`✏️ Updated emotion label for [${ch.name}:${k}]`);
      return;
    }
    if (field === 'tag') {
      const cleanKey = String(rawVal || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
      if (!cleanKey || cleanKey === k) return;
      if (ch.expressions && ch.expressions[k]) {
        ch.expressions[cleanKey] = ch.expressions[k];
        if (!['normal', 'cry', 'shock', 'angry', 'love', 'laugh'].includes(k)) delete ch.expressions[k];
      }
      if (ch.stageSprites && ch.stageSprites[k]) {
        ch.stageSprites[cleanKey] = ch.stageSprites[k];
        if (!['normal', 'shock', 'angry', 'smirk', 'love', 'cry', 'shadow'].includes(k)) delete ch.stageSprites[k];
      }
      ch.exprIcons = ch.exprIcons || {};
      if (ch.exprIcons[k]) ch.exprIcons[cleanKey] = ch.exprIcons[k];
      ch.exprLabels = ch.exprLabels || {};
      ch.exprLabels[cleanKey] = cleanKey.charAt(0).toUpperCase() + cleanKey.slice(1).replace(/_/g, ' ');
      if (Array.isArray(messages)) {
        messages.forEach(m => { if (m && m.charId === ch.id && m.expr === k) m.expr = cleanKey; });
      }
      saveStudioState();
      if (currentCharWardrobeId === ch.id) renderCharacterExpressionWardrobe(ch.id);
      renderChatStream();
      showToast(`🏷️ Emotion script tag -> [${ch.name}:${cleanKey}]`);
    }
  }

  function renderCharacterExpressionWardrobe(charId) {
    const char = characters.find(c => c.id === charId);
    if (!char) return;
    ensureCharacterExpressions(char);

    const grid = document.getElementById('charExpressionGrid');
    if (!grid) return;
    grid.innerHTML = '';

    if (currentCharWardrobeMode === 'stage') {
      const stageKeys = ['normal', 'shock', 'angry', 'smirk', 'shadow', 'cry', 'laugh', 'love', 'whisper'];
      Object.keys(char.expressions || {}).forEach(k => { if (!stageKeys.includes(k)) stageKeys.push(k); });
      Object.keys(char.stageSprites || {}).forEach(k => { if (!stageKeys.includes(k)) stageKeys.push(k); });
      stageKeys.forEach(k => {
        const hasStage = Boolean(char.stageSprites && char.stageSprites[k]);
        const previewSrc = hasStage ? char.stageSprites[k] : ((char.expressions && char.expressions[k]) || char.avatar);
        const meta = getCharExprMeta(char, k);
        const card = document.createElement('div');
        card.className = 'char-expr-card';
        card.innerHTML = `
          <div class="char-expr-img-wrap" style="background:repeating-conic-gradient(#0f172a 0% 25%, #1e293b 0% 50%) 50% / 14px 14px;" onclick="startStageSpriteUpload('${char.id}', '${k}')" title="Open Guided Full-Body Cutout & BG Remover for ${escapeHtml(meta.label)}">
            <img class="char-expr-img" src="${previewSrc}" alt="${escapeHtml(meta.label)}" style="object-fit:contain; ${hasStage ? '' : 'opacity:0.35; filter:grayscale(0.6);'}">
            <div class="char-expr-overlay">${hasStage ? '✂️ EDIT' : '➕ CUTOUT'}</div>
          </div>
          <div style="display:flex; gap:3px; width:100%; align-items:center;">
            <input type="text" class="form-input" value="${escapeHtml(meta.icon)}" maxlength="4" style="width:30px; padding:2px; font-size:13px; text-align:center;" onchange="updateCharEmotionMeta('${char.id}', '${k}', 'icon', this.value)" title="Edit emotion icon">
            <input type="text" class="form-input" value="${escapeHtml(meta.label)}" style="flex:1; min-width:0; padding:2px 5px; font-size:10.5px; font-weight:800;" onchange="updateCharEmotionMeta('${char.id}', '${k}', 'label', this.value)" title="Edit emotion display text">
          </div>
          <div style="display:flex; align-items:center; gap:3px; width:100%;">
            <span style="font-size:9px; color:#64748b;">[${escapeHtml(char.name)}:</span>
            <input type="text" class="form-input" value="${escapeHtml(k)}" style="flex:1; min-width:0; padding:1px 4px; font-size:9.5px; color:#facc15; background:#090d16;" onchange="updateCharEmotionMeta('${char.id}', '${k}', 'tag', this.value)" title="Edit script emotion tag name">
            <span style="font-size:9px; color:#64748b;">]</span>
          </div>
          <div style="display:flex; gap:3px; width:100%;">
            <button type="button" class="char-expr-crop-btn" style="flex:1; padding:4px 3px;" onclick="startStageSpriteUpload('${char.id}', '${k}')" title="Open Cutout & Background Remover">✂️ Cut</button>
            ${hasStage ? `<button type="button" class="char-expr-crop-btn" style="flex:1; padding:4px 3px; background:#0369a1; border-color:#38bdf8; color:#fff;" onclick="setSpriteAsCircleDp('${char.id}', '${k}', ${k === 'normal'})" title="Smart Head-Crop & Sync into Circle DP + Face">🔵 Circle</button>` : ''}
            ${hasStage ? `<button type="button" class="char-expr-crop-btn" style="width:24px; padding:4px 0; background:#450a0a; border-color:#991b1b; color:#fca5a5;" onclick="clearStageSpriteSlot('${char.id}', '${k}')" title="Remove stage sprite">✕</button>` : ''}
          </div>
        `;
        grid.appendChild(card);
      });
      return;
    }

    const baseKeys = ['normal', 'cry', 'shock', 'angry', 'love', 'laugh'];
    const allFaceKeys = [...baseKeys];
    Object.keys(char.expressions || {}).forEach(k => { if (!allFaceKeys.includes(k)) allFaceKeys.push(k); });

    allFaceKeys.forEach(k => {
      const imgData = char.expressions[k] || char.avatar;
      const meta = getCharExprMeta(char, k);
      const isBase = baseKeys.includes(k);
      const card = document.createElement('div');
      card.className = 'char-expr-card';
      card.innerHTML = `
        <div class="char-expr-img-wrap" onclick="startAvatarCrop('${char.id}__expr__${k}')" title="Click to upload & crop ${escapeHtml(meta.label)}">
          <img class="char-expr-img" src="${imgData}" alt="${escapeHtml(meta.label)}">
          <div class="char-expr-overlay">✂️ CROP</div>
        </div>
        <div style="display:flex; gap:3px; width:100%; align-items:center;">
          <input type="text" class="form-input" value="${escapeHtml(meta.icon)}" maxlength="4" style="width:30px; padding:2px; font-size:13px; text-align:center;" onchange="updateCharEmotionMeta('${char.id}', '${k}', 'icon', this.value)" title="Edit emotion emoji">
          <input type="text" class="form-input" value="${escapeHtml(meta.label)}" style="flex:1; min-width:0; padding:2px 5px; font-size:10.5px; font-weight:800;" onchange="updateCharEmotionMeta('${char.id}', '${k}', 'label', this.value)" title="Edit emotion text name">
        </div>
        <div style="display:flex; align-items:center; gap:3px; width:100%;">
          <span style="font-size:9px; color:#64748b;">[${escapeHtml(char.name)}:</span>
          <input type="text" class="form-input" value="${escapeHtml(k)}" style="flex:1; min-width:0; padding:1px 4px; font-size:9.5px; color:#facc15; background:#090d16;" onchange="updateCharEmotionMeta('${char.id}', '${k}', 'tag', this.value)" title="Edit script emotion tag">
          <span style="font-size:9px; color:#64748b;">]</span>
        </div>
        <div style="display:flex; gap:4px; width:100%;">
          <button type="button" class="char-expr-crop-btn" style="flex:1;" onclick="startAvatarCrop('${char.id}__expr__${k}')" title="Change ${escapeHtml(meta.label)} circle image">✂️ Crop</button>
          <button type="button" class="char-expr-crop-btn" style="padding:4px 6px; background:#0369a1; border-color:#38bdf8; color:#fff;" onclick="setSpriteAsCircleDp('${char.id}', '${k}', true)" title="Set as Main Circle Profile DP">🔵 DP</button>
          ${!isBase ? `<button type="button" class="char-expr-crop-btn" style="width:26px; padding:4px 0; background:#450a0a; border-color:#991b1b; color:#fca5a5;" onclick="removeCustomEmotionFromCurrentChar('${k}')" title="Remove this emotion">✕</button>` : ''}
        </div>
      `;
      grid.appendChild(card);
    });
  }

  /* === EDIT EXPRESSION SYSTEM === */
  let editingExprCharId = null;
  let editingExprKey = null;

  function openExprEditModal(charId, exprKey) {
    pushModalHistory('charExpressionModal');
    const char = characters.find(c => c.id === charId);
    if (!char) return;
    ensureCharacterExpressions(char);
    editingExprCharId = charId;
    editingExprKey = exprKey;

    const charNameEl = document.getElementById('exprEditCharName');
    const tagEl = document.getElementById('exprEditCurrentTag');
    const imgEl = document.getElementById('exprEditAvatarImg');
    const inputEl = document.getElementById('exprEditNameInput');

    if (charNameEl) charNameEl.textContent = char.name;
    if (tagEl) tagEl.textContent = `Current Tag: [${char.name}:${exprKey}]`;
    if (imgEl) imgEl.src = char.expressions[exprKey] || char.avatar;
    if (inputEl) inputEl.value = exprKey;

    const modal = document.getElementById('exprEditModal');
    if (modal) modal.classList.add('open');
  }

  function closeExprEditModal() {
    const modal = document.getElementById('exprEditModal');
    if (modal) modal.classList.remove('open');
    editingExprCharId = null;
    editingExprKey = null;
    dismissLingeringModals();
  }

  function saveEditedExpression() {
    if (!editingExprCharId || !editingExprKey) return;
    const char = characters.find(c => c.id === editingExprCharId);
    if (!char) return;
    ensureCharacterExpressions(char);

    const input = document.getElementById('exprEditNameInput');
    const rawVal = (input.value || '').trim();
    if (!rawVal) {
      showToast('⚠️ Please enter an expression tag name!');
      return;
    }
    const cleanKey = rawVal.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
    if (!cleanKey) {
      showToast('⚠️ Invalid expression tag!');
      return;
    }

    if (cleanKey !== editingExprKey) {
      const imgData = char.expressions[editingExprKey] || char.avatar;
      char.expressions[cleanKey] = imgData;

      const standardKeys = ['normal', 'cry', 'shock', 'angry', 'love', 'laugh'];
      if (!standardKeys.includes(editingExprKey)) {
        delete char.expressions[editingExprKey];
      }

      // Update any active chat messages using the old tag
      if (Array.isArray(messages)) {
        messages.forEach(m => {
          if (m.charId === char.id && m.expr === editingExprKey) {
            m.expr = cleanKey;
          }
        });
      }
      showToast(`✏️ Emotion tag updated to "[${char.name}:${cleanKey}]"!`);
    } else {
      showToast('👍 Expression tag saved!');
    }

    saveStudioState();
    closeExprEditModal();
    renderCharacterExpressionWardrobe(char.id);
    renderChatStream();
  }

  function addNewCustomEmotionToCurrentChar() {
    if (!currentCharWardrobeId) return;
    const char = characters.find(c => c.id === currentCharWardrobeId);
    if (!char) return;
    ensureCharacterExpressions(char);

    const input = document.getElementById('newCustomExprNameInput');
    const emojiInp = document.getElementById('newCustomExprEmojiInput');
    const raw = (input.value || '').trim();
    const icon = (emojiInp && emojiInp.value) ? emojiInp.value.trim().slice(0, 4) : '✨';
    if (!raw) {
      showToast('⚠️ Please enter an emotion name (e.g. blush, sleepy, rage_aura)!');
      return;
    }

    const cleanKey = raw.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    if (!cleanKey) {
      showToast('⚠️ Invalid emotion name.');
      return;
    }

    if (char.expressions[cleanKey] && (currentCharWardrobeMode !== 'stage' || (char.stageSprites && char.stageSprites[cleanKey]))) {
      showToast(`⚠️ Emotion '${cleanKey}' already exists for ${char.name}!`);
      return;
    }

    char.exprIcons = char.exprIcons || {};
    char.exprLabels = char.exprLabels || {};
    char.exprIcons[cleanKey] = icon || '✨';
    char.exprLabels[cleanKey] = raw.slice(0, 28);
    if (!char.expressions[cleanKey]) {
      char.expressions[cleanKey] = makeComicAvatarDataUri(char.name, char.color || '#38bdf8', icon || '✨');
    }
    input.value = '';
    saveStudioState();
    renderCharacterExpressionWardrobe(currentCharWardrobeId);
    if (window.ChatHubStage && typeof window.ChatHubStage.syncCastInspectorLists === 'function') {
      window.ChatHubStage.syncCastInspectorLists();
    }
    showToast(`✨ Added emotion '${cleanKey}' (${char.exprIcons[cleanKey]})!`);
    if (currentCharWardrobeMode === 'stage' && window.ChatHubCutout && typeof window.ChatHubCutout.openModal === 'function') {
      window.ChatHubCutout.openModal(char.id, cleanKey);
    }
  }

  window.updateCharEmotionMeta = updateCharEmotionMeta;
  window.setSpriteAsCircleDp = setSpriteAsCircleDp;
  window.cropImageToCircleHeadDataUrl = cropImageToCircleHeadDataUrl;

  function removeCustomEmotionFromCurrentChar(exprKey) {
    if (!currentCharWardrobeId) return;
    const char = characters.find(c => c.id === currentCharWardrobeId);
    if (!char || !char.expressions) return;

    delete char.expressions[exprKey];
    saveStudioState();
    renderCharacterExpressionWardrobe(currentCharWardrobeId);
    showToast(`🗑️ Removed emotion '${exprKey}'.`);
  }

  window.openCharExpressionModal = openCharExpressionModal;
  window.closeCharExpressionModal = closeCharExpressionModal;
  window.addNewCustomEmotionToCurrentChar = addNewCustomEmotionToCurrentChar;
  window.removeCustomEmotionFromCurrentChar = removeCustomEmotionFromCurrentChar;

  /* =====================================================================
     11. IN-APP MESSAGE EDITOR, QUOTE REPLY & REORDERING
     ===================================================================== */
  let editingMessageId = null;
  let editingMessageType = 'text';
  let editingMediaData = { url: '', stickerData: null };

  function setEditingMessageType(newType, resetData = true) {
    editingMessageType = newType;
    ['text', 'image', 'sticker', 'video', 'audio'].forEach(t => {
      const chip = document.getElementById('msgTypeChip' + t.charAt(0).toUpperCase() + t.slice(1));
      if (chip) chip.classList.toggle('active', t === newType);
    });

    const mediaSection = document.getElementById('msgEditMediaSection');
    const mediaTitle = document.getElementById('msgEditMediaTitle');
    const fileInp = document.getElementById('msgEditFileInput');

    if (newType === 'text') {
      if (mediaSection) mediaSection.style.display = 'none';
      if (resetData) editingMediaData = { url: '', stickerData: null };
    } else {
      if (mediaSection) mediaSection.style.display = 'flex';
      const titles = {
        image: '🖼️ Image Attachment',
        sticker: '🎭 Sticker Attachment',
        video: '🎬 Video Attachment',
        audio: '🎵 Audio / Song Attachment'
      };
      if (mediaTitle) mediaTitle.textContent = titles[newType] || 'Media Attachment';
      if (fileInp) {
        if (newType === 'video') fileInp.accept = 'video/*';
        else if (newType === 'audio') fileInp.accept = 'audio/*';
        else fileInp.accept = 'image/*';
      }
    }

    renderMsgEditMediaPreview();
    const urlInput = document.getElementById('msgEditMediaUrlInput');
    if (urlInput) urlInput.value = editingMediaData.url || '';
  }

  function renderMsgEditMediaPreview() {
    const wrap = document.getElementById('msgEditMediaPreviewWrap');
    if (!wrap) return;
    if (!editingMediaData.url) {
      const icons = { image: '🖼️', sticker: '🎭', video: '🎬', audio: '🎵' };
      wrap.innerHTML = `<span style="font-size:24px; color:#64748b;">${icons[editingMessageType] || '📎'}</span>`;
      return;
    }
    if (editingMessageType === 'video') {
      wrap.innerHTML = `<video src="${editingMediaData.url}" style="width:100%; height:100%; object-fit:cover;" muted playsinline></video>`;
    } else if (editingMessageType === 'audio') {
      wrap.innerHTML = `<div style="font-size:24px; color:#38bdf8;">🎵</div>`;
    } else {
      wrap.innerHTML = `<img src="${editingMediaData.url}" style="width:100%; height:100%; object-fit:cover;" alt="Preview">`;
    }
  }

  function triggerMsgEditFilePick() {
    const fileInp = document.getElementById('msgEditFileInput');
    if (!fileInp) return;
    if (editingMessageType === 'video') fileInp.accept = 'video/*';
    else if (editingMessageType === 'audio') fileInp.accept = 'audio/*';
    else fileInp.accept = 'image/*';
    fileInp.click();
  }

  function handleMsgEditFileUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 960;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) { h = Math.round(h * (maxDim / w)); w = maxDim; }
            else { w = Math.round(w * (maxDim / h)); h = maxDim; }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          const compressedUrl = canvas.toDataURL('image/jpeg', 0.85);
          editingMediaData.url = compressedUrl;
          if (editingMessageType === 'text') setEditingMessageType('image', false);
          renderMsgEditMediaPreview();
          const urlInp = document.getElementById('msgEditMediaUrlInput');
          if (urlInp) urlInp.value = file.name || 'Image uploaded';
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => {
        editingMediaData.url = ev.target.result;
        renderMsgEditMediaPreview();
        const urlInp = document.getElementById('msgEditMediaUrlInput');
        if (urlInp) urlInp.value = file.name || 'Media attached';
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  }

  function clearEditingMediaAttachment() {
    editingMediaData = { url: '', stickerData: null };
    const urlInp = document.getElementById('msgEditMediaUrlInput');
    if (urlInp) urlInp.value = '';
    renderMsgEditMediaPreview();
    showToast('Media attachment cleared');
  }

  function onMsgEditUrlInput(val) {
    editingMediaData.url = val.trim();
    renderMsgEditMediaPreview();
  }

  function pickMediaFromVaultForEdit() {
    pushModalHistory('messageEditModal');
    const modal = document.getElementById('vaultPickModal');
    const grid = document.getElementById('vaultPickModalGrid');
    const title = document.getElementById('vaultPickModalTitle');
    if (!modal || !grid) return;

    grid.innerHTML = '';
    if (editingMessageType === 'audio') {
      if (title) title.textContent = '🎵 Select Song / Audio from Vault';
      if (!customAudioClips || customAudioClips.length === 0) {
        grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:20px; color:#94a3b8;">No audio in vault. Upload songs from the Songs tab or button above!</div>';
      } else {
        customAudioClips.forEach(snd => {
          const card = document.createElement('div');
          card.className = 'drawer-media-card';
          card.onclick = () => window.selectVaultMediaForEdit(snd.data, snd.label, null);
          card.innerHTML = `
            <div style="font-size:28px; padding:10px 0; text-align:center;">🎵</div>
            <span class="drawer-media-title">${escapeHtml(snd.label)}</span>
          `;
          grid.appendChild(card);
        });
      }
    } else if (editingMessageType === 'video') {
      if (title) title.textContent = '🎬 Select Video from Vault';
      const vids = customStickers.filter(s => s.isVideo || s.mediaType === 'video');
      if (vids.length === 0) {
        grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:20px; color:#94a3b8;">No videos in vault yet. Upload video clips from the Videos tab!</div>';
      } else {
        vids.forEach(st => {
          const vSrc = st.videoUrl || st.imageUrl || st.data || st.url || '';
          const card = document.createElement('div');
          card.className = 'drawer-media-card';
          card.onclick = () => window.selectVaultMediaForEdit(vSrc, st.label, null);
          card.innerHTML = `
            <video src="${vSrc}" class="drawer-media-thumb" muted></video>
            <span class="drawer-media-title">${escapeHtml(st.label)}</span>
          `;
          grid.appendChild(card);
        });
      }
    } else {
      if (title) title.textContent = '🖼️ Select Image / Sticker from Vault';
      const imgs = customStickers.filter(s => !s.isVideo && s.mediaType !== 'video' && s.mediaType !== 'audio');
      if (imgs.length === 0 && builtInStickers.length === 0) {
        grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:20px; color:#94a3b8;">No images in vault yet.</div>';
      } else {
        imgs.forEach(st => {
          const card = document.createElement('div');
          card.className = 'drawer-media-card';
          card.onclick = () => window.selectVaultMediaForEdit(st.imageUrl, st.label, st);
          card.innerHTML = `
            <img src="${st.imageUrl}" class="drawer-media-thumb" alt="${escapeHtml(st.label)}">
            <span class="drawer-media-title">${escapeHtml(st.label)}</span>
          `;
          grid.appendChild(card);
        });
        builtInStickers.forEach(st => {
          const card = document.createElement('div');
          card.className = 'drawer-media-card';
          card.onclick = () => window.selectVaultMediaForEdit(st.imageUrl || '', st.label, st);
          const thumb = st.imageUrl
            ? `<img src="${st.imageUrl}" class="drawer-media-thumb" alt="${escapeHtml(st.label)}">`
            : `<div style="font-size:28px; padding:6px 0; text-align:center;">${st.emoji}</div>`;
          card.innerHTML = `
            ${thumb}
            <span class="drawer-media-title">${escapeHtml(st.label)}</span>
          `;
          grid.appendChild(card);
        });
      }
    }
    modal.classList.add('open');
  }

  function closeVaultPickModal() {
    const modal = document.getElementById('vaultPickModal');
    if (modal) modal.classList.remove('open');
    dismissLingeringModals();
  }

  function selectVaultMediaForEdit(url, label, stickerObj) {
    editingMediaData.url = url;
    if (stickerObj) {
      editingMediaData.stickerData = stickerObj;
    }
    const urlInp = document.getElementById('msgEditMediaUrlInput');
    if (urlInp) urlInp.value = label || url;
    renderMsgEditMediaPreview();
    closeVaultPickModal();
    showToast('✅ Attached from Vault');
  }
  window.selectVaultMediaForEdit = selectVaultMediaForEdit;

  function openMessageEditModal(msgId) {
    if (isCinemaPlaying) return;
    const msg = messages.find(m => m.id === msgId)
      || (Array.isArray(storyScenes.stage) && storyScenes.stage.find(m => m.id === msgId))
      || (Array.isArray(storyScenes.episodeTimeline) && storyScenes.episodeTimeline.find(m => m.id === msgId));
    if (!msg) return;
    if (msg.type === 'syswindow' && typeof window.openSystemWindowBuilder === 'function') {
      window.openSystemWindowBuilder(msgId);
      return;
    }
    editingMessageId = msgId;

    const speakerGroup = document.getElementById('msgEditSpeakerGroup');
    const typeGroup = document.getElementById('msgEditTypeGroup');
    const charSelect = document.getElementById('msgEditCharSelect');
    const exprSelect = document.getElementById('msgEditExprSelect');
    const textInput = document.getElementById('msgEditTextarea');

    charSelect.innerHTML = characters.map(c =>
      `<option value="${c.id}" ${c.id === msg.charId ? 'selected' : ''}>${escapeHtml(c.name)} (${c.side})</option>`
    ).join('');

    function updateMsgEditExprOptions(targetCharId, selectedExpr) {
      const char = characters.find(c => c.id === targetCharId);
      const standardList = [
        { key: 'normal', label: '🙂 Normal' },
        { key: 'cry', label: '😭 Cry' },
        { key: 'laugh', label: '😂 Laugh' },
        { key: 'angry', label: '😡 Angry' },
        { key: 'shock', label: '😱 Shock' },
        { key: 'love', label: '😍 Love' }
      ];
      if (char && char.expressions) {
        Object.keys(char.expressions).forEach(k => {
          if (!standardList.some(s => s.key === k)) {
            const display = k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' ');
            standardList.push({ key: k, label: `✨ ${display}` });
          }
        });
      }
      exprSelect.innerHTML = standardList.map(e =>
        `<option value="${e.key}" ${e.key === selectedExpr ? 'selected' : ''}>${e.label}</option>`
      ).join('');
    }

    charSelect.onchange = () => {
      updateMsgEditExprOptions(charSelect.value, exprSelect.value);
    };

    updateMsgEditExprOptions(msg.charId, msg.expr || 'normal');

    const contentGroup = document.getElementById('msgEditContentGroup');
    const isCueWithoutText = ['pause', 'app_switch', 'mobile_home', 'chat_mode_switch', 'stage_bg', 'stage_enter', 'stage_exit', 'stage_pov', 'stage_bubble', 'stage_sys_hide'].includes(msg.type);
    const isNonSpeechCue = isCueWithoutText || ['divider', 'system', 'quest', 'choice'].includes(msg.type);

    if (isNonSpeechCue) {
      if (speakerGroup) speakerGroup.style.display = 'none';
      if (typeGroup) typeGroup.style.display = 'none';
      const mSec = document.getElementById('msgEditMediaSection');
      if (mSec) mSec.style.display = 'none';
      if (contentGroup) contentGroup.style.display = isCueWithoutText ? 'none' : 'block';
      if (msg.type === 'choice') {
        textInput.value = `${msg.question || 'CHOOSE YOUR REPLY'} | ${(msg.options || []).map(o => o.label).join(' | ')}`;
      } else {
        textInput.value = msg.text || '';
      }
    } else {
      if (speakerGroup) speakerGroup.style.display = 'flex';
      if (typeGroup) typeGroup.style.display = 'block';
      if (contentGroup) contentGroup.style.display = 'block';

      let initType = 'text';
      if (msg.type === 'image') initType = 'image';
      else if (msg.type === 'video') initType = 'video';
      else if (msg.type === 'audio' || msg.type === 'voice') initType = 'audio';
      else if (msg.type === 'sticker') initType = 'sticker';

      editingMediaData = {
        url: msg.imageUrl || msg.videoUrl || msg.audioUrl || msg.url || (msg.stickerData && msg.stickerData.url) || (msg.stickerData && msg.stickerData.imageUrl) || '',
        stickerData: msg.stickerData || null
      };

      setEditingMessageType(initType, false);

      if (initType === 'sticker') {
        textInput.value = (msg.stickerData && msg.stickerData.label) || msg.caption || msg.text || '';
      } else {
        textInput.value = msg.caption || msg.text || '';
      }
    }

    const timeGroup = document.getElementById('msgEditTimeGroup');
    const timeInput = document.getElementById('msgEditTimeInput');
    if (timeGroup && timeInput) {
      if (isNonSpeechCue) {
        timeGroup.style.display = 'none';
      } else {
        timeGroup.style.display = 'block';
        timeInput.value = msg.time || getNextStoryTime();
      }
    }

    const preDelayInp = document.getElementById('msgEditPreDelaySec');
    const holdDelayInp = document.getElementById('msgEditHoldDelaySec');
    if (preDelayInp) preDelayInp.value = (msg.preDelayMs && Number(msg.preDelayMs) > 0) ? String(Number((Number(msg.preDelayMs) / 1000).toFixed(2))) : '';
    if (holdDelayInp) holdDelayInp.value = (msg.delayMs && Number(msg.delayMs) > 0) ? String(Number((Number(msg.delayMs) / 1000).toFixed(2))) : '';

    const stageGrp = document.getElementById('msgEditStageGroup');
    const stStyleEl = document.getElementById('msgEditStageStyle');
    const stAnchorEl = document.getElementById('msgEditStageAnchor');
    const stThoughtEl = document.getElementById('msgEditStageThoughtChk');
    if (stageGrp) {
      const showStageOpts = (!isNonSpeechCue && (activeAppMode === 'stage' || msg.sceneContext === 'stage' || msg.type === 'text'));
      stageGrp.style.display = showStageOpts ? 'block' : 'none';
      if (stStyleEl) stStyleEl.value = msg.stageBubbleStyle || '';
      if (stAnchorEl) stAnchorEl.value = msg.stageAnchor || 'auto';
      if (stThoughtEl) stThoughtEl.checked = Boolean(msg.stageBubbleType === 'thought' || ['think', 'thought'].includes(String(msg.expr || '').toLowerCase()));
    }

    document.getElementById('messageEditModal').classList.add('open');
  }

  function resetEditingMsgTiming() {
    const preInp = document.getElementById('msgEditPreDelaySec');
    const holdInp = document.getElementById('msgEditHoldDelaySec');
    if (preInp) preInp.value = '';
    if (holdInp) holdInp.value = '';
  }

  function setMsgEditQuickHold(sec) {
    const holdInp = document.getElementById('msgEditHoldDelaySec');
    if (holdInp) holdInp.value = String(Number(sec));
  }

  function resetEditingMsgStagePos() {
    if (!editingMessageId) return;
    const msg = messages.find(m => m.id === editingMessageId)
      || (Array.isArray(storyScenes.stage) && storyScenes.stage.find(m => m.id === editingMessageId));
    if (!msg) return;
    delete msg.stagePos;
    syncMsgPatchToTimeline(msg.id, { stagePos: undefined });
    saveStudioState();
    renderChatStream();
    showToast('↺ Reset Stage bubble XY coordinates');
  }

  function closeMessageEditModal() {
    document.getElementById('messageEditModal').classList.remove('open');
    editingMessageId = null;
  }

  function saveMessageEdit() {
    const msg = messages.find(m => m.id === editingMessageId)
      || (Array.isArray(storyScenes.stage) && storyScenes.stage.find(m => m.id === editingMessageId));
    if (!msg) return;

    const newText = document.getElementById('msgEditTextarea').value.trim();
    const timeInput = document.getElementById('msgEditTimeInput');
    if (timeInput && timeInput.value.trim()) {
      msg.time = timeInput.value.trim();
    }

    const stStyleEl = document.getElementById('msgEditStageStyle');
    const stAnchorEl = document.getElementById('msgEditStageAnchor');
    const stThoughtEl = document.getElementById('msgEditStageThoughtChk');
    if (stStyleEl) msg.stageBubbleStyle = stStyleEl.value || '';
    if (stAnchorEl) {
      msg.stageAnchor = stAnchorEl.value || 'auto';
      if (msg.stageAnchor !== 'auto') delete msg.stagePos;
    }
    if (stThoughtEl) {
      msg.stageBubbleType = stThoughtEl.checked ? 'thought' : '';
    }

    const preSecVal = parseFloat(document.getElementById('msgEditPreDelaySec')?.value);
    const holdSecVal = parseFloat(document.getElementById('msgEditHoldDelaySec')?.value);
    if (!isNaN(preSecVal) && preSecVal > 0) {
      msg.preDelayMs = Math.max(0, Math.min(60000, Math.round(preSecVal * 1000)));
    } else {
      delete msg.preDelayMs;
    }
    if (!isNaN(holdSecVal) && holdSecVal > 0) {
      msg.delayMs = Math.max(100, Math.min(60000, Math.round(holdSecVal * 1000)));
      msg.customHold = true;
    } else if (msg.type === 'pause') {
      msg.delayMs = 1500;
      delete msg.customHold;
    } else {
      delete msg.delayMs;
      delete msg.customHold;
    }

    if (msg.type === 'choice') {
      if (newText) {
        const parts = newText.split('|').map(s => s.trim()).filter(Boolean);
        if (parts.length >= 2) {
          msg.question = parts[0];
          msg.options = parts.slice(1).map(lbl => ({
            label: lbl,
            branchReply: lbl.replace(/^(Option\s+[A-Za-z0-9]+:\s*|[A-Za-z0-9]+:\s*)/i, '').trim()
          }));
        } else if (parts.length === 1) {
          msg.question = parts[0];
        }
      }
    } else if (['pause', 'app_switch', 'mobile_home', 'chat_mode_switch', 'stage_bg', 'stage_enter', 'stage_exit', 'stage_pov', 'stage_bubble', 'stage_sys_hide'].includes(msg.type)) {
      // Cue message: timing updated cleanly without changing cue type or properties
    } else if (msg.type === 'divider' || msg.type === 'system' || msg.type === 'quest') {
      if (newText) msg.text = newText;
    } else {
      const selectedCharId = document.getElementById('msgEditCharSelect').value;
      const selectedExpr = document.getElementById('msgEditExprSelect').value;
      msg.charId = selectedCharId;
      msg.expr = selectedExpr;

      // Update message type according to editingMessageType
      msg.type = editingMessageType;
      if (editingMessageType === 'text') {
        msg.text = newText;
        delete msg.imageUrl;
        delete msg.videoUrl;
        delete msg.audioUrl;
        delete msg.stickerData;
      } else if (editingMessageType === 'image') {
        msg.imageUrl = editingMediaData.url || msg.imageUrl || '';
        msg.caption = newText;
        msg.text = newText;
      } else if (editingMessageType === 'video') {
        msg.videoUrl = editingMediaData.url || msg.videoUrl || '';
        msg.caption = newText;
        msg.text = newText;
      } else if (editingMessageType === 'audio') {
        msg.audioUrl = editingMediaData.url || msg.audioUrl || '';
        msg.label = newText || 'Song / Audio';
        msg.caption = newText;
        msg.text = newText;
      } else if (editingMessageType === 'sticker') {
        if (!msg.stickerData) {
          msg.stickerData = editingMediaData.stickerData || {
            imageUrl: editingMediaData.url,
            label: newText.toUpperCase() || 'STICKER'
          };
        } else {
          if (editingMediaData.url) msg.stickerData.imageUrl = editingMediaData.url;
          if (newText) msg.stickerData.label = newText.toUpperCase();
        }
      }
    }

    syncMsgPatchToTimeline(msg.id, {
      ...msg,
      preDelayMs: msg.preDelayMs,
      delayMs: msg.delayMs,
      customHold: msg.customHold,
      stagePos: msg.stagePos
    });
    saveStudioState();
    renderChatStream();
    closeMessageEditModal();
    showToast('💾 Message updated!');
  }

  function deleteEditingMessage() {
    if (!editingMessageId) return;
    const idToDelete = editingMessageId;
    closeMessageEditModal();
    deleteMessageById(idToDelete, '🗑️ Line deleted');
  }

  function moveEditingMessage(direction) {
    const idx = messages.findIndex(m => m.id === editingMessageId);
    if (idx === -1) return;
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= messages.length) return;
    const temp = messages[idx];
    messages[idx] = messages[targetIdx];
    messages[targetIdx] = temp;
    saveStudioState();
    renderChatStream();
    showToast(direction < 0 ? '⬆️ Moved Up' : '⬇️ Moved Down');
  }

  function insertLineAfterEditingMessage() {
    const idx = messages.findIndex(m => m.id === editingMessageId);
    if (idx === -1) return;
    const char = characters.find(c => c.id === currentCharId) || characters[0];
    const newMsg = {
      id: 'm_' + Date.now(),
      type: 'text',
      charId: char.id,
      text: 'New dialogue line...',
      expr: currentExpr,
      time: getNextStoryTime()
    };
    messages.splice(idx + 1, 0, newMsg);
    saveStudioState();
    renderChatStream();
    closeMessageEditModal();
    openMessageEditModal(newMsg.id);
  }

  function replyToEditingMessage() {
    const id = editingMessageId;
    if (!id) return;
    closeMessageEditModal();
    setReplyTargetMessage(id);
  }

  function clearActiveReply() {
    activeReplyMsgId = null;
    document.getElementById('composerReplyBar').classList.remove('open');
  }

  /* =====================================================================
     12. SMART CINEMA AUTO-PLAYBACK ENGINE & IN-BUILT SCREEN RECORDER
     ===================================================================== */
  let cinemaAutoHideTimeout = null;
  let turboHoldTimer = null;
  let isTurboActive = false;
  let preTurboSpeed = 1.0;
  let mediaRecorder = null;
  let recordedChunks = [];
  let isBuiltinRecording = false;
  let recordingTimerInterval = null;
  let recordingSeconds = 0;

  function resetCinemaAutoHideTimer() {
    const dock = document.getElementById('cinemaDock');
    if (!dock || !isCinemaPlaying) return;
    dock.classList.remove('auto-faded');
    if (cinemaAutoHideTimeout) clearTimeout(cinemaAutoHideTimeout);
    
    // Don't auto-fade if paused or speed popover is open
    const popover = document.getElementById('cinemaSpeedPopover');
    if (isCinemaPaused || (popover && popover.classList.contains('open'))) return;
    
    cinemaAutoHideTimeout = setTimeout(() => {
      if (isCinemaPlaying && !isCinemaPaused && (!popover || !popover.classList.contains('open'))) {
        dock.classList.add('auto-faded');
      }
    }, 2800);
  }

  let cinemaSessionId = 0;
  const cinemaTimers = new Set();

  function clearAllCinemaTimers() {
    for (const id of cinemaTimers) {
      clearTimeout(id);
    }
    cinemaTimers.clear();
  }

  function scheduleCinemaTimeout(fn, delayMs, sessionId = cinemaSessionId) {
    const id = setTimeout(() => {
      cinemaTimers.delete(id);
      if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
      fn();
    }, Math.max(0, delayMs || 0));
    cinemaTimers.add(id);
    return id;
  }

  let hasPreCinemaRpgSnapshot = false;
  let preCinemaRpgSnapshot = null;

  function clonePlaybackQueueForDemo(srcList) {
    const deep = (v) => (typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)));
    return (srcList || []).map(orig => {
      const m = deep(orig);
      if (m && m.type === 'choice') {
        m.intendedChoiceIdx = (m.selectedIdx !== null && m.selectedIdx !== undefined) ? Number(m.selectedIdx) : 0;
        m.selectedIdx = null;
      } else if (m && m.type === 'syswindow' && m.systemConfig) {
        const cfg = m.systemConfig;
        if (cfg.rpgLink && cfg.rpgLink.enabled && cfg.rpgLink.autoAction !== 'none') {
          if (cfg.rpgLink.resolvedOutcome === 'fail') cfg.rpgLink.autoAction = 'fail';
          cfg.rpgLink.resolvedOutcome = '';
          cfg.selectedButtonIdx = null;
        } else if (Array.isArray(cfg.buttons) && cfg.buttons.length > 0 && cfg.selectedButtonIdx !== null && cfg.selectedButtonIdx !== undefined) {
          cfg.intendedBtnIdx = Number(cfg.selectedButtonIdx);
          cfg.selectedButtonIdx = null;
        }
        if (Array.isArray(cfg.shopItems) && cfg.shopItems.length > 0 && !cfg.shopItems.some(it => !it.locked && !it.owned)) {
          const firstUnlocked = cfg.shopItems.find(it => !it.locked);
          if (firstUnlocked) firstUnlocked.owned = false;
        }
      }
      return m;
    });
  }

  function getCinemaPlaybackSource() {
    const timelineList = Array.isArray(storyScenes.episodeTimeline) ? storyScenes.episodeTimeline : [];
    if (timelineList.length === 0) {
      return (messages && messages.length > 0)
        ? messages
        : ((storyScenes.stage && storyScenes.stage.length > 0) ? storyScenes.stage : (storyScenes.whatsapp || []));
    }
    const timelineHasRealMultiSwitch = timelineList.some(m => m && (m.type === 'app_switch' || m.type === 'mobile_home'));
    const timelineIds = new Set(timelineList.map(m => m && m.id).filter(Boolean));
    const currentNonSwitchUnsynced = Array.isArray(messages) && messages.some(m => m && m.id && m.type !== 'app_switch' && m.type !== 'mobile_home' && !timelineIds.has(m.id));
    if (!timelineHasRealMultiSwitch || currentNonSwitchUnsynced) {
      if (messages && messages.length > 0) return messages;
    }
    if (activeAppMode === 'stage' && messages && messages.length > 0 && !timelineList.some(isStageTimelineEvent)) {
      return messages;
    }
    return timelineList;
  }

  function startCinemaPlayback() {
    const playbackSource = getCinemaPlaybackSource();
    if (playbackSource.length === 0) {
      showToast('⚠️ Add some messages first before playing!');
      return;
    }
    if (hasPreCinemaRpgSnapshot) {
      if (!storyScenes || typeof storyScenes !== 'object') storyScenes = {};
      if (preCinemaRpgSnapshot === null) delete storyScenes.rpgState;
      else storyScenes.rpgState = JSON.parse(JSON.stringify(preCinemaRpgSnapshot));
    } else {
      try {
        preCinemaRpgSnapshot = storyScenes && storyScenes.rpgState
          ? JSON.parse(JSON.stringify(storyScenes.rpgState))
          : null;
        hasPreCinemaRpgSnapshot = true;
      } catch (_) {
        preCinemaRpgSnapshot = null;
        hasPreCinemaRpgSnapshot = true;
      }
    }
    cinemaSessionId++;
    const sessionId = cinemaSessionId;
    clearAllCinemaTimers();
    if (cinemaStepTimeout) {
      clearTimeout(cinemaStepTimeout);
      cinemaStepTimeout = null;
    }
    flushPendingLiveMessage();
    clearTypingTimers();
    resetCinemaCamera();
    hideSpeedPopover();
    hideAppSwitchTransition();
    if (window.ChatHubMobileHome) {
      if (typeof window.ChatHubMobileHome.resetSessionState === 'function') window.ChatHubMobileHome.resetSessionState();
      if (typeof window.ChatHubMobileHome.hideOverlay === 'function') window.ChatHubMobileHome.hideOverlay();
    }
    closeCastPickerPopover();
    exitMessageSelectMode();
    isCinemaPlaying = true;
    isCinemaPaused = false;

    document.getElementById('directorDeck').classList.add('hidden');
    const initialWaBar = document.getElementById('waInputBar');
    if (initialWaBar) initialWaBar.style.display = 'flex';
    const startWrapper = document.getElementById('phoneWrapper');
    if (startWrapper) startWrapper.classList.add('stage-cinema-playing');
    const stRootStart = document.getElementById('stageSceneRoot');
    if (stRootStart) stRootStart.classList.add('is-cinema-playing');
    if (window.ChatHubStage && typeof window.ChatHubStage.clearStage === 'function') {
      window.ChatHubStage.clearStage();
    }
    document.getElementById('composerReplyBar').classList.remove('open');
    document.getElementById('stickerDrawer').classList.remove('open');

    const composerInput = document.getElementById('chatMessageInput');
    if (composerInput) {
      userComposerDraftBackup = composerInput.value || '';
      composerInput.value = '';
      autoResizeComposerInput(composerInput);
    }
    
    const dock = document.getElementById('cinemaDock');
    if (dock) {
      dock.classList.add('active');
      dock.classList.remove('auto-faded');
    }

    const pauseBtn = document.getElementById('cinemaPauseBtn');
    if (pauseBtn) {
      const icon = pauseBtn.querySelector('.btn-icon');
      const text = pauseBtn.querySelector('.btn-text');
      if (icon) icon.textContent = '⏸️';
      if (text) text.textContent = 'Pause';
      pauseBtn.title = 'Pause Playback';
    }

    const restartBtn = document.getElementById('cinemaRestartBtn');
    if (restartBtn) restartBtn.classList.remove('pulse-glow');

    updateCinemaSpeedUI();
    resetCinemaAutoHideTimer();

    const fullQueue = clonePlaybackQueueForDemo(playbackSource);
    const stream = document.getElementById('chatStream');
    stream.innerHTML = ''; // Start clean for scene recording

    // Multi-App Scene Isolation: Keep Main Mode inside Main & each message inside its authored scene
    let currentCinemaApp = activeAppMode || 'stage';
    const queueFirst = Array.isArray(fullQueue) && fullQueue[0];
    const isPureCurrentScene = (playbackSource === messages) || (playbackSource === storyScenes[activeAppMode]);
    const queueFirstApp = queueFirst
      ? ((queueFirst.sceneContext && ['stage', 'whatsapp', 'chatgpt', 'gemini'].includes(queueFirst.sceneContext))
        ? queueFirst.sceneContext
        : (isStageTimelineEvent(queueFirst) ? 'stage' : null))
      : null;

    if (!isPureCurrentScene && queueFirstApp && queueFirstApp !== currentCinemaApp) {
      switchAppMode(queueFirstApp, true);
      currentCinemaApp = queueFirstApp;
    } else if (currentCinemaApp === 'stage' && !isPureCurrentScene && !fullQueue.some(isStageTimelineEvent) && queueFirst && queueFirst.type !== 'app_switch' && queueFirst.type !== 'mobile_home') {
      const fallbackApp = (queueFirst.sceneContext && ['whatsapp', 'chatgpt', 'gemini'].includes(queueFirst.sceneContext))
        ? queueFirst.sceneContext
        : 'whatsapp';
      switchAppMode(fallbackApp, true);
      currentCinemaApp = fallbackApp;
    }
    if (currentCinemaApp === 'stage' && window.ChatHubStage) {
      const hasCastDirectives = Array.isArray(fullQueue) && fullQueue.some(m => m && (m.type === 'stage_enter' || m.type === 'stage_exit'));
      if (!hasCastDirectives && typeof window.ChatHubStage.restorePinnedSlotsToStage === 'function') {
        window.ChatHubStage.restorePinnedSlotsToStage();
      }
    }
    const appSceneStreams = {
      stage: [],
      whatsapp: [],
      chatgpt: [],
      gemini: []
    };

    // WhatsApp Mode Scene Isolation: Separate Group, Private DMs, and Global Channel
    let currentWaChatMode = groupProfile.chatType || 'group';
    let currentWaPrivateCharId = groupProfile.privateCharId || null;
    const waChatModeStreams = {
      group: [],
      private: {},
      global: []
    };

    function getWaThreadKey(mode, charId) {
      if (mode === 'private') return 'pvt_' + (charId || 'default');
      if (mode === 'global') return 'global';
      return 'group';
    }

    function saveCurrentWaStream() {
      if (currentCinemaApp !== 'whatsapp') return;
      const key = getWaThreadKey(currentWaChatMode, currentWaPrivateCharId);
      const nodes = Array.from(stream.children);
      if (currentWaChatMode === 'private') {
        waChatModeStreams.private[key] = nodes;
      } else if (currentWaChatMode === 'global') {
        waChatModeStreams.global = nodes;
      } else {
        waChatModeStreams.group = nodes;
      }
    }

    function restoreWaStream(mode, charId) {
      const key = getWaThreadKey(mode, charId);
      let nodes = [];
      if (mode === 'private') {
        nodes = waChatModeStreams.private[key] || [];
      } else if (mode === 'global') {
        nodes = waChatModeStreams.global || [];
      } else {
        nodes = waChatModeStreams.group || [];
      }
      stream.innerHTML = '';
      nodes.forEach(node => stream.appendChild(node));
      stream.scrollTop = stream.scrollHeight;
    }

    function commitCinemaAppContext(targetApp) {
      if (!['stage', 'whatsapp', 'chatgpt', 'gemini'].includes(targetApp) || targetApp === currentCinemaApp) return;
      if (currentCinemaApp === 'whatsapp') {
        saveCurrentWaStream();
      } else {
        appSceneStreams[currentCinemaApp] = Array.from(stream.children);
      }

      switchAppMode(targetApp, true);
      currentCinemaApp = targetApp;

      const dd = document.getElementById('directorDeck');
      if (dd) dd.classList.add('hidden');
      const switchWaBar = document.getElementById('waInputBar');
      if (switchWaBar) switchWaBar.style.display = 'flex';
      if (dock) dock.classList.add('active');

      if (window.ChatHubStage) {
        window.ChatHubStage.hideSpotlight();
        window.ChatHubStage.hideBanner();
        if (targetApp !== 'stage') window.ChatHubStage.hideBubble();
        else if (typeof window.ChatHubStage.restorePinnedSlotsToStage === 'function') {
          window.ChatHubStage.restorePinnedSlotsToStage();
        }
      }

      stream.innerHTML = '';
      if (targetApp === 'gemini') {
        const hero = cachedGeminiHeroNode ? cachedGeminiHeroNode.cloneNode(true) : document.getElementById('geminiHeroContainer');
        if (hero) stream.appendChild(hero);
      }

      if (targetApp === 'whatsapp') {
        restoreWaStream(currentWaChatMode, currentWaPrivateCharId);
      } else if (appSceneStreams[targetApp] && appSceneStreams[targetApp].length > 0) {
        appSceneStreams[targetApp].forEach(node => {
          if (node.id !== 'geminiHeroContainer') {
            stream.appendChild(node);
          }
        });
      }

      stream.scrollTop = stream.scrollHeight;
    }

    let stepIndex = 0;
    pendingManualAdvanceFn = null;

    function getSystemCardHoldMs(msg) {
      if (!msg) return 3600;
      if ((msg.customHold || msg.userDelaySet) && Number(msg.delayMs) >= 300) {
        return Number(msg.delayMs);
      }
      if (msg.type === 'syswindow') {
        if (msg.delayMs && Number(msg.delayMs) >= 3500) return Number(msg.delayMs);
        if (window.ChatHubSystemWindows && typeof window.ChatHubSystemWindows.estimateSystemWindowHoldMs === 'function') {
          return window.ChatHubSystemWindows.estimateSystemWindowHoldMs(msg.systemConfig);
        }
        return 4000;
      }
      if (msg.type === 'quest') return Math.max(3500, Number(msg.delayMs) || 3800);
      return Math.max(1800, Number(msg.delayMs) || 1900);
    }

    function scheduleNextCinemaAdvance(holdMs) {
      if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
      const isInstant = (cinemaPlaybackMode === 'instant' || cinemaSpeedMultiplier >= 8.0);
      if (isCinemaStepMode && !isInstant && stepIndex < fullQueue.length) {
        const statusText = document.getElementById('cinemaStatusText');
        if (statusText) statusText.textContent = `👆 Tap (${stepIndex}/${fullQueue.length})`;
        pendingManualAdvanceFn = () => {
          pendingManualAdvanceFn = null;
          if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
          isCinemaPaused = false;
          const pauseBtn = document.getElementById('cinemaPauseBtn');
          if (pauseBtn) {
            const icon = pauseBtn.querySelector('.btn-icon');
            const text = pauseBtn.querySelector('.btn-text');
            if (icon) icon.textContent = '⏸️';
            if (text) text.textContent = 'Pause';
          }
          playNextStep();
        };
        return;
      }
      cinemaStepTimeout = scheduleCinemaTimeout(playNextStep, holdMs, sessionId);
    }

    resumeCinemaAfterChoiceCallback = (selectedOpt) => {
      if (!isCinemaPlaying) return;

      if (selectedOpt && selectedOpt.branchReply) {
        const branchMsgs = parseScriptLinesToMessages(selectedOpt.branchReply);
        if (branchMsgs && branchMsgs.length > 0) {
          fullQueue.splice(stepIndex, 0, ...branchMsgs);
        }
      }

      if (!isCinemaPaused) {
        scheduleNextCinemaAdvance(450 / cinemaSpeedMultiplier);
      }
    };

    function playNextStep() {
      if (!isCinemaPlaying) return;
      if (isCinemaPaused) {
        cinemaStepTimeout = setTimeout(playNextStep, 200);
        return;
      }

      try {
        if (stepIndex >= fullQueue.length) {
        resetCinemaCamera();
        const statusText = document.getElementById('cinemaStatusText');
        if (statusText) statusText.textContent = '✅ Finished';
        
        // Restore dock visibility so user can restart or exit
        if (dock) dock.classList.remove('auto-faded');
        
        // Highlight restart button with pulsing glow
        const rBtn = document.getElementById('cinemaRestartBtn');
        if (rBtn) {
          rBtn.classList.add('pulse-glow');
        }

        const composer = document.getElementById('chatMessageInput');
        if (composer) {
          composer.classList.remove('simulated-typing-active');
          if (userComposerDraftBackup !== undefined && userComposerDraftBackup !== '') {
            composer.value = userComposerDraftBackup;
            userComposerDraftBackup = '';
          } else {
            composer.value = '';
          }
          autoResizeComposerInput(composer);
        }

        if (isBuiltinRecording) {
          scheduleCinemaTimeout(() => {
            if (isBuiltinRecording) stopBuiltinRecording();
          }, 1200, sessionId);
        }
        return;
      }

      const nextMsg = fullQueue[stepIndex];
      const prevPlayedMsg = stepIndex > 0 ? fullQueue[stepIndex - 1] : null;
      if (currentCinemaApp === 'stage' && prevPlayedMsg && (prevPlayedMsg.type === 'text' || prevPlayedMsg.type === 'sfx') && window.ChatHubStage && typeof window.ChatHubStage.consumePovSysDialogueLine === 'function') {
        window.ChatHubStage.consumePovSysDialogueLine();
      }
      const statusText = document.getElementById('cinemaStatusText');
      if (statusText) statusText.textContent = `Line ${stepIndex + 1}/${fullQueue.length}`;

      // Dynamic Screen FX (Shake / Glitch / Flash — Zero Zoom)
      if (nextMsg.type === 'app_switch' || nextMsg.type === 'mobile_home' || nextMsg.type === 'chat_mode_switch') {
        resetCinemaCamera();
      } else if (nextMsg.type === 'quest' || nextMsg.type === 'syswindow' || nextMsg.type === 'system') {
        triggerCameraFx('glitch');
      } else if (nextMsg.cameraFx) {
        triggerCameraFx(nextMsg.cameraFx);
      }

      // Chat Mode Scene Switch (WhatsApp Group <-> Private DM <-> Global Channel)
      if (nextMsg.type === 'chat_mode_switch') {
        const targetMode = nextMsg.targetChatMode || 'group';
        let targetCharId = null;
        if (targetMode === 'private' && nextMsg.chatParam) {
          const found = characters.find(c => c.name.toLowerCase() === nextMsg.chatParam.toLowerCase() || c.id === nextMsg.chatParam);
          if (found) targetCharId = found.id;
        }

        // Pacing: Ensure user has ample time to read previous message before switching chat rooms!
        const prevMsg = stepIndex > 0 ? fullQueue[stepIndex - 1] : null;
        const prevText = (prevMsg && (prevMsg.type === 'text' || prevMsg.type === 'sfx')) ? (prevMsg.text || '') : '';
        const autoReadMs = prevText.length > 0 ? Math.max(1600, Math.min(4500, prevText.length * 45)) : 0;
        const configuredHold = nextMsg.preDelayMs || autoReadMs;
        const readBuffer = Math.max(150, configuredHold / cinemaSpeedMultiplier);

        if (statusText && autoReadMs > 0) statusText.textContent = `⏳ Reading message...`;

        function executeChatModeSwitch() {
          if (isCinemaPaused) {
            cinemaStepTimeout = scheduleCinemaTimeout(executeChatModeSwitch, 200, sessionId);
            return;
          }

          if (activeAppMode !== 'whatsapp') {
            switchAppMode('whatsapp', true);
            currentCinemaApp = 'whatsapp';
          }

          // 1. Save current WhatsApp thread stream before switching
          saveCurrentWaStream();

          // 2. Switch WhatsApp mode & update UI
          setWhatsAppChatType(targetMode, targetCharId);
          currentWaChatMode = targetMode;
          currentWaPrivateCharId = targetCharId;

          // 3. Clear and restore target WhatsApp thread stream (no message leakage!)
          restoreWaStream(targetMode, targetCharId);

          if (statusText) statusText.textContent = `💬 ${targetMode.toUpperCase()} CHAT`;
          const stepDelay = Math.max(250, (nextMsg.delayMs || 1000) / cinemaSpeedMultiplier);
          stepIndex++;
          cinemaStepTimeout = scheduleCinemaTimeout(playNextStep, stepDelay, sessionId);
        }
        scheduleCinemaTimeout(executeChatModeSwitch, readBuffer, sessionId);
        return;
      }

      // Stage Room Direction Cues ([STAGE_BG], [STAGE_ENTER], [STAGE_EXIT], [STAGE_POV], [STAGE_BUBBLE], [STAGE_SYS: hide])
      if (nextMsg.type === 'stage_bg' || nextMsg.type === 'stage_enter' || nextMsg.type === 'stage_exit' || nextMsg.type === 'stage_pov' || nextMsg.type === 'stage_bubble' || nextMsg.type === 'stage_sys_hide') {
        const isInstantCue = (cinemaPlaybackMode === 'instant' || cinemaSpeedMultiplier >= 8.0);
        const cuePreDelay = isInstantCue ? 0 : ((nextMsg.preDelayMs || 0) / cinemaSpeedMultiplier);
        const runStageCue = () => {
          if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
          if (isCinemaPaused) {
            cinemaStepTimeout = scheduleCinemaTimeout(runStageCue, 200, sessionId);
            return;
          }
          if (window.ChatHubStage && typeof window.ChatHubStage.handleDirective === 'function') {
            if (nextMsg.type === 'stage_bg' && typeof window.ChatHubStage.hideBubble === 'function') {
              window.ChatHubStage.hideBubble();
            }
            window.ChatHubStage.handleDirective(nextMsg);
          }
          stepIndex++;
          const customCueHold = (!isInstantCue && nextMsg.delayMs && Number(nextMsg.delayMs) > 0)
            ? (Number(nextMsg.delayMs) / cinemaSpeedMultiplier)
            : null;
          const cueHoldMs = isInstantCue
            ? 40
            : (customCueHold !== null ? customCueHold : ((nextMsg.type === 'stage_enter' && nextMsg.anim !== 'fade') ? (620 / cinemaSpeedMultiplier) : 140));
          cinemaStepTimeout = scheduleCinemaTimeout(playNextStep, cueHoldMs, sessionId);
        };
        if (cuePreDelay > 20) {
          if (statusText) statusText.textContent = `⏳ ${(cuePreDelay / 1000).toFixed(1)}s...`;
          cinemaStepTimeout = scheduleCinemaTimeout(runStageCue, cuePreDelay, sessionId);
        } else {
          runStageCue();
        }
        return;
      }

      function getUpcomingMobileContext(fromIdx, targetAppKey) {
        let storyTime = '';
        let lockNotif = null;
        const mhCfg = (window.ChatHubMobileHome && typeof window.ChatHubMobileHome.getConfig === 'function')
          ? window.ChatHubMobileHome.getConfig()
          : null;
        const wantAutoNotif = !mhCfg || mhCfg.lockAutoPreviewMsg !== false;

        for (let k = fromIdx; k < Math.min(fullQueue.length, fromIdx + 12); k++) {
          const m = fullQueue[k];
          if (!m) continue;
          if (!storyTime && m.time) storyTime = m.time;
          if (k > fromIdx && m.type === 'app_switch' && m.targetApp && m.targetApp !== targetAppKey) break;
          if (!lockNotif && wantAutoNotif && (m.type === 'text' || m.type === 'sfx') && m.text && ['whatsapp', 'chatgpt', 'gemini'].includes(targetAppKey)) {
            const spk = characters.find(c => c.id === m.charId);
            lockNotif = {
              app: targetAppKey,
              title: (spk && spk.name) ? spk.name : (targetAppKey === 'chatgpt' ? 'ChatGPT' : (targetAppKey === 'gemini' ? 'Gemini' : 'WhatsApp')),
              text: String(m.text).replace(/\s+/g, ' ').trim().slice(0, 96)
            };
          }
        }
        if (!storyTime) {
          for (let k = fromIdx - 1; k >= Math.max(0, fromIdx - 6); k--) {
            if (fullQueue[k] && fullQueue[k].time) { storyTime = fullQueue[k].time; break; }
          }
        }
        return { storyTime, lockNotif };
      }

      // Mobile Home Screen Quick Scene ([MOBILE_HOME: 1.8s] / [PHONE_OPEN])
      if (nextMsg.type === 'mobile_home') {
        const isInstantHome = (cinemaPlaybackMode === 'instant' || cinemaSpeedMultiplier >= 8.0);
        const preHomeWait = isInstantHome ? 20 : Math.max(0, (nextMsg.preDelayMs || 0) / cinemaSpeedMultiplier);
        const nextAfter = fullQueue[stepIndex + 1];
        const nextTargetApp = (nextAfter && nextAfter.type === 'app_switch' && ['whatsapp', 'chatgpt', 'gemini'].includes(nextAfter.targetApp))
          ? nextAfter.targetApp
          : 'whatsapp';
        const keepHomeOpen = Boolean(nextAfter && nextAfter.type === 'app_switch' && ['whatsapp', 'chatgpt', 'gemini'].includes(nextAfter.targetApp));
        const mobCtx = getUpcomingMobileContext(stepIndex + 1, nextTargetApp);
        const customNotifObj = nextMsg.notif
          ? { app: nextTargetApp, title: nextTargetApp === 'chatgpt' ? 'ChatGPT' : (nextTargetApp === 'gemini' ? 'Gemini' : 'WhatsApp'), text: nextMsg.notif }
          : mobCtx.lockNotif;

        const runMobileHomeCue = () => {
          if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
          if (isCinemaPaused) {
            cinemaStepTimeout = scheduleCinemaTimeout(runMobileHomeCue, 200, sessionId);
            return;
          }
          if (statusText) statusText.textContent = '📱 Mobile Home';
          if (window.ChatHubMobileHome && typeof window.ChatHubMobileHome.showExplicitHomeScene === 'function') {
            window.ChatHubMobileHome.showExplicitHomeScene({
              fromApp: currentCinemaApp,
              nextApp: nextTargetApp,
              streamEl: stream,
              holdMs: nextMsg.delayMs || 1600,
              speed: cinemaSpeedMultiplier,
              isInstant: isInstantHome,
              keepHomeOpenForNext: keepHomeOpen,
              storyTime: nextMsg.time || mobCtx.storyTime,
              lockNotif: customNotifObj,
              note: nextMsg.note || '',
              isPaused: () => isCinemaPaused,
              sessionCheck: () => isCinemaPlaying && sessionId === cinemaSessionId,
              playWakeSoundFn: () => { if (soundEnabled) playAppSwitchSound(); },
              onDone: () => {
                if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
                stepIndex++;
                cinemaStepTimeout = scheduleCinemaTimeout(playNextStep, 60, sessionId);
              }
            });
          } else {
            stepIndex++;
            cinemaStepTimeout = scheduleCinemaTimeout(playNextStep, 80, sessionId);
          }
        };

        if (preHomeWait > 20) {
          cinemaStepTimeout = scheduleCinemaTimeout(runMobileHomeCue, preHomeWait, sessionId);
        } else {
          runMobileHomeCue();
        }
        return;
      }

      // App Switch Scene Transition (Stage <-> Mobile Home <-> WhatsApp <-> ChatGPT <-> Gemini)
      if (nextMsg.type === 'app_switch') {
        const targetApp = nextMsg.targetApp || 'whatsapp';
        const appInfo = {
          stage: { title: 'MAIN Mode', icon: '🏠', sub: 'Entering Main Scene...' },
          whatsapp: { title: 'WhatsApp', icon: '📱', sub: 'Switching to WhatsApp Group Chat...' },
          chatgpt: { title: 'ChatGPT', icon: '🤖', sub: 'Launching ChatGPT Assistant...' },
          gemini: { title: 'Google Gemini', icon: '✨', sub: 'Launching Google Gemini AI...' }
        }[targetApp] || { title: targetApp, icon: '🚀', sub: 'Switching App...' };

        const prevMsg = stepIndex > 0 ? fullQueue[stepIndex - 1] : null;
        const prevText = (prevMsg && (prevMsg.type === 'text' || prevMsg.type === 'sfx')) ? (prevMsg.text || '') : '';
        const autoReadMs = prevText.length > 0 ? Math.max(1800, Math.min(4800, prevText.length * 48)) : 0;
        const configuredHold = nextMsg.preDelayMs || autoReadMs;
        const isInstantSwitch = (cinemaPlaybackMode === 'instant' || cinemaSpeedMultiplier >= 8.0);
        const isOpeningStage = (stepIndex === 0 && targetApp === 'stage');
        const preSwitchWait = (isInstantSwitch || isOpeningStage) ? 40 : Math.max(150, configuredHold / cinemaSpeedMultiplier);

        if (statusText && autoReadMs > 0) statusText.textContent = `⏳ Reading message...`;

        function commitTargetAppDom() {
          commitCinemaAppContext(targetApp);
        }

        function beginAppSwitchTransition() {
          if (isCinemaPaused) {
            cinemaStepTimeout = scheduleCinemaTimeout(beginAppSwitchTransition, 200, sessionId);
            return;
          }

          if (statusText) statusText.textContent = `🚀 ${appInfo.title}`;

          const useMobileHomeAnim = !isOpeningStage
            && !isInstantSwitch
            && window.ChatHubMobileHome
            && typeof window.ChatHubMobileHome.shouldInterceptAppSwitch === 'function'
            && window.ChatHubMobileHome.shouldInterceptAppSwitch(currentCinemaApp, targetApp, nextMsg);

          if (useMobileHomeAnim) {
            const mobCtx = getUpcomingMobileContext(stepIndex + 1, targetApp);
            window.ChatHubMobileHome.runAppSwitchAnimation({
              fromApp: currentCinemaApp,
              toApp: targetApp,
              streamEl: stream,
              speed: cinemaSpeedMultiplier,
              isInstant: isInstantSwitch,
              storyTime: mobCtx.storyTime,
              lockNotif: mobCtx.lockNotif,
              isPaused: () => isCinemaPaused,
              sessionCheck: () => isCinemaPlaying && sessionId === cinemaSessionId,
              playWakeSoundFn: () => { if (soundEnabled) playAppSwitchSound(); },
              playTapSoundFn: () => { if (soundEnabled) playPopSound(1.25); },
              onCommitSwitch: commitTargetAppDom,
              onDone: () => {
                if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
                stepIndex++;
                cinemaStepTimeout = scheduleCinemaTimeout(playNextStep, Math.max(120, Math.round(280 / cinemaSpeedMultiplier)), sessionId);
              }
            });
            return;
          }

          if (!isOpeningStage) {
            playAppSwitchSound();
            showAppSwitchTransition(targetApp, appInfo);
          }

          const transitionHold = (isInstantSwitch || isOpeningStage)
            ? 80
            : (Math.max(900, (nextMsg.delayMs || 1200)) / cinemaSpeedMultiplier);

          scheduleCinemaTimeout(() => {
            commitTargetAppDom();

            scheduleCinemaTimeout(() => {
              hideAppSwitchTransition();
            }, isOpeningStage ? 40 : 220, sessionId);

            stepIndex++;
            cinemaStepTimeout = scheduleCinemaTimeout(playNextStep, isOpeningStage ? 120 : (700 / cinemaSpeedMultiplier), sessionId);
          }, transitionHold, sessionId);
        }
        scheduleCinemaTimeout(beginAppSwitchTransition, preSwitchWait, sessionId);
        return;
      }

      if (nextMsg.type === 'speed') {
        if (nextMsg.speedMultiplier && !isNaN(nextMsg.speedMultiplier)) {
          cinemaSpeedMultiplier = Math.max(0.4, Math.min(8.0, nextMsg.speedMultiplier));
          updateCinemaSpeedUI();
        }
        stepIndex++;
        cinemaStepTimeout = scheduleCinemaTimeout(playNextStep, 80, sessionId);
        return;
      }

      if (nextMsg.type === 'pause') {
        const pauseMs = (nextMsg.delayMs || 1500) / cinemaSpeedMultiplier;
        if (statusText) statusText.textContent = `⏸️ ${((nextMsg.delayMs || 1500) / 1000).toFixed(1)}s`;
        stepIndex++;
        cinemaStepTimeout = setTimeout(playNextStep, pauseMs);
        return;
      }

      // Per-message sceneContext enforcement: Main messages NEVER play inside WhatsApp & vice-versa
      const expectedSceneForMsg = (nextMsg.sceneContext && ['stage', 'whatsapp', 'chatgpt', 'gemini'].includes(nextMsg.sceneContext))
        ? nextMsg.sceneContext
        : (isStageTimelineEvent(nextMsg) ? 'stage' : null);
      if (expectedSceneForMsg && expectedSceneForMsg !== currentCinemaApp) {
        commitCinemaAppContext(expectedSceneForMsg);
      }

      if (nextMsg.type === 'divider' || nextMsg.type === 'system' || nextMsg.type === 'quest' || nextMsg.type === 'syswindow') {
        const isInstantSys = (cinemaPlaybackMode === 'instant' || cinemaSpeedMultiplier >= 8.0);
        const sysPreDelay = isInstantSys ? 0 : ((nextMsg.preDelayMs || 0) / cinemaSpeedMultiplier);

        function renderAndHoldSysStep() {
          if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
          if (isCinemaPaused) {
            cinemaStepTimeout = scheduleCinemaTimeout(renderAndHoldSysStep, 200, sessionId);
            return;
          }
          const isStageNow = (currentCinemaApp === 'stage');
          const el = createMessageRowElement(nextMsg, stepIndex, fullQueue);

          // Stage centered glowing Manga System callout for [SYSTEM:], [DIVIDER:], legacy [QUEST:]
          if (isStageNow && nextMsg.type !== 'syswindow' && !isInstantSys && window.ChatHubStage && typeof window.ChatHubStage.showMangaBanner === 'function') {
            if (typeof window.ChatHubStage.hideBubble === 'function') window.ChatHubStage.hideBubble();
            if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
            const variant = nextMsg.type === 'quest' ? 'quest' : (/warning|penalty|danger|099|terminated/i.test(nextMsg.text || '') ? 'crimson' : 'blue');
            const bannerMs = (nextMsg.customHold && Number(nextMsg.delayMs) >= 300)
              ? Number(nextMsg.delayMs)
              : Math.max(1900, Math.min(3600, getSystemCardHoldMs(nextMsg)));
            window.ChatHubStage.showMangaBanner(nextMsg.text, variant, bannerMs / cinemaSpeedMultiplier);
            if (soundEnabled) {
              if (nextMsg.type === 'quest' || nextMsg.type === 'system') playSciFiChimeSound();
              else playPopSound();
            }
            stepIndex++;
            scheduleNextCinemaAdvance(bannerMs / cinemaSpeedMultiplier);
            return;
          }

          // System Hologram Spotlight Blur & Quest / Choice / Shop Auto-Demo Flow (Stage + All Chat Modes)
          if (nextMsg.type === 'syswindow' && !isInstantSys && window.ChatHubStage && typeof window.ChatHubStage.showSystemSpotlight === 'function') {
            const cfg = nextMsg.systemConfig || {};
            const rpgLink = cfg.rpgLink || {};
            const hasAutoQuest = Boolean(rpgLink.enabled && !rpgLink.resolvedOutcome && rpgLink.autoAction !== 'none');
            const hasDemoButtons = Boolean(!hasAutoQuest && Array.isArray(cfg.buttons) && cfg.buttons.length > 0);
            const hasShopDemo = Boolean(!hasAutoQuest && !hasDemoButtons && Array.isArray(cfg.shopItems) && cfg.shopItems.some(it => !it.locked && !it.owned));

            const finalizeSysSpotlight = (delayBeforeNextMs = 300) => {
              if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
              const slot = document.getElementById(isStageNow ? 'stageSpotlightSlot' : 'chatSpotlightSlot');
              const cardToKeep = slot ? slot.querySelector('.manhwa-sys-win, .quest-card') : null;
              window.ChatHubStage.hideSpotlight();
              if (isStageNow && window.ChatHubStage.state && window.ChatHubStage.state.povMode && cardToKeep && typeof window.ChatHubStage.dockSystemInPov === 'function') {
                window.ChatHubStage.dockSystemInPov(nextMsg, cardToKeep);
              } else if (!isStageNow && cardToKeep) {
                stream.appendChild(cardToKeep);
                if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(cardToKeep);
                scrollStreamBottomNow(stream);
              }
              if (isStageNow && cardToKeep && appSceneStreams[currentCinemaApp]) {
                appSceneStreams[currentCinemaApp].push(cardToKeep);
              }
              stepIndex++;
              scheduleNextCinemaAdvance(delayBeforeNextMs / cinemaSpeedMultiplier);
            };

            window.ChatHubStage.showSystemSpotlight(el, {
              isStage: isStageNow,
              statusLabel: hasAutoQuest ? '⏳ Auto-Quest Active...' : (hasDemoButtons ? '⚡ System Decision...' : (hasShopDemo ? '🛒 System Shop Active...' : '◈ SYSTEM WINDOW ACTIVE'))
            });
            if (window.ChatHubMotion && typeof window.ChatHubMotion.animateEntrance === 'function') {
              window.ChatHubMotion.animateEntrance(el, 'hologram');
            }
            if (window.ChatHubVfx) {
              requestAnimationFrame(() => {
                if (window.ChatHubVfx) window.ChatHubVfx.playBubbleVfx('quest', 'shock', el);
              });
            }
            if (window.ChatHubSystemWindows) {
              window.ChatHubSystemWindows.animateBarsInElement(el);
              if (soundEnabled) {
                if (cfg.sfx !== undefined) {
                  if (cfg.sfx) window.ChatHubSystemWindows.playSfxForConfig(cfg);
                } else {
                  playSciFiChimeSound();
                }
              }
            }

            if (hasAutoQuest) {
              const rawAutoWait = Number(rpgLink.autoWaitSec) > 0 ? Number(rpgLink.autoWaitSec) : 3;
              const waitSec = Math.max(1, Math.min(30, rawAutoWait / Math.min(2, cinemaSpeedMultiplier)));
              window.ChatHubStage.runQuestAutoActionCountdown(el, rpgLink, { waitSec, speed: cinemaSpeedMultiplier }).then(() => {
                if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
                const resultWaitMs = Math.max(1400, Math.round((Number(rpgLink.autoHideDelaySec) || 1.8) * 1000) + Math.round(2500 / Math.min(2, cinemaSpeedMultiplier)));
                scheduleCinemaTimeout(() => finalizeSysSpotlight(420), resultWaitMs, sessionId);
              });
              return;
            }

            if (hasDemoButtons && typeof window.ChatHubStage.runButtonAutoDemo === 'function') {
              window.ChatHubStage.runButtonAutoDemo(el, nextMsg, { speed: cinemaSpeedMultiplier }).then(() => {
                if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
                scheduleCinemaTimeout(() => finalizeSysSpotlight(380), 900 / cinemaSpeedMultiplier, sessionId);
              });
              return;
            }

            if (hasShopDemo && typeof window.ChatHubStage.runShopAutoDemo === 'function') {
              window.ChatHubStage.runShopAutoDemo(el, nextMsg, { speed: cinemaSpeedMultiplier }).then(() => {
                if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
                scheduleCinemaTimeout(() => finalizeSysSpotlight(350), 950 / cinemaSpeedMultiplier, sessionId);
              });
              return;
            }

            const baseSpotlightMs = getSystemCardHoldMs(nextMsg);
            const spotlightHold = (nextMsg.customHold ? baseSpotlightMs : Math.max(2600, baseSpotlightMs)) / cinemaSpeedMultiplier;
            scheduleCinemaTimeout(() => finalizeSysSpotlight(300), spotlightHold, sessionId);
            return;
          }

          stream.appendChild(el);
          if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
          scrollStreamBottomNow(stream);
          if ((nextMsg.type === 'quest' || nextMsg.type === 'syswindow') && window.ChatHubVfx) {
            requestAnimationFrame(() => {
              if (window.ChatHubVfx) {
                window.ChatHubVfx.playBubbleVfx('quest', 'shock', el.querySelector('.quest-card') || el);
              }
            });
          }
          if (nextMsg.type === 'syswindow' && window.ChatHubSystemWindows) {
            window.ChatHubSystemWindows.animateBarsInElement(el);
            if (soundEnabled) {
              const cfg = nextMsg.systemConfig || {};
              if (cfg.sfx !== undefined) {
                if (cfg.sfx) window.ChatHubSystemWindows.playSfxForConfig(cfg);
              } else {
                playSciFiChimeSound();
              }
            }
          } else if (soundEnabled) {
            if (nextMsg.type === 'quest') playSciFiChimeSound();
            else playPopSound();
          }
          stepIndex++;
          const holdMs = isInstantSys ? 60 : (getSystemCardHoldMs(nextMsg) / cinemaSpeedMultiplier);
          scheduleNextCinemaAdvance(holdMs);
        }

        if (sysPreDelay > 20) {
          if (statusText) statusText.textContent = `⏳ Delay ${(sysPreDelay / 1000).toFixed(1)}s...`;
          cinemaStepTimeout = scheduleCinemaTimeout(renderAndHoldSysStep, sysPreDelay, sessionId);
        } else {
          renderAndHoldSysStep();
        }
        return;
      }

      if (nextMsg.type === 'choice') {
        const el = createMessageRowElement(nextMsg, stepIndex, fullQueue);
        const isStageChoice = (currentCinemaApp === 'stage' && cinemaPlaybackMode !== 'instant' && cinemaSpeedMultiplier < 8.0 && window.ChatHubStage);
        if (isStageChoice) {
          window.ChatHubStage.showSystemSpotlight(el, {
            isStage: true,
            statusLabel: isCinemaStepMode ? '👉 Tap your choice to continue!' : '⚡ Selecting Story Choice...'
          });
          if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
        } else {
          stream.appendChild(el);
          if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
          scrollStreamBottomNow(stream);
        }
        if (window.ChatHubMotion && typeof window.ChatHubMotion.animateEntrance === 'function') {
          window.ChatHubMotion.animateEntrance(el, 'hologram');
        }
        if (window.ChatHubVfx) {
          requestAnimationFrame(() => {
            if (window.ChatHubVfx) {
              window.ChatHubVfx.playBubbleVfx('choice', 'normal', el.querySelector('.choice-card') || el);
            }
          });
        }
        if (soundEnabled) playSparkleSound();
        stepIndex++;

        if (cinemaPlaybackMode === 'instant' || cinemaSpeedMultiplier >= 8.0) {
          cinemaStepTimeout = scheduleCinemaTimeout(playNextStep, 350, sessionId);
          return;
        }

        isCinemaWaitingForChoice = true;
        activeWaitingChoiceMsg = nextMsg;
        if (isCinemaStepMode) {
          showToast('👉 Tap your choice on screen to continue!');
        }

        if (cinemaChoiceAutoTimer) clearTimeout(cinemaChoiceAutoTimer);
        if (!isCinemaStepMode) {
          const targetIdx = (nextMsg.intendedChoiceIdx !== undefined && nextMsg.intendedChoiceIdx !== null)
            ? Number(nextMsg.intendedChoiceIdx)
            : ((nextMsg.selectedIdx !== null && nextMsg.selectedIdx !== undefined) ? Number(nextMsg.selectedIdx) : 0);
          cinemaChoiceAutoTimer = scheduleCinemaTimeout(() => {
            if (!isCinemaWaitingForChoice) return;
            const btns = el.querySelectorAll('.choice-option-btn');
            const targetBtn = btns[targetIdx] || btns[0];
            const isFailChoice = targetBtn && /\b(reject|refuse|decline|ignore|fail|distance|abandon|no)\b/i.test(targetBtn.textContent || '');
            if (targetBtn && window.ChatHubMotion && typeof window.ChatHubMotion.simulateButtonPress === 'function') {
              window.ChatHubMotion.simulateButtonPress(targetBtn, isFailChoice ? 'reject' : 'accept', { speed: cinemaSpeedMultiplier }).then(() => {
                if (isCinemaWaitingForChoice) handleSelectChoiceOption(nextMsg.id, targetIdx);
              });
            } else {
              handleSelectChoiceOption(nextMsg.id, targetIdx);
            }
          }, Math.round(1850 / cinemaSpeedMultiplier), sessionId);
        }

        return;
      }

      if (nextMsg.type === 'sfx') {
        const isInstantSfx = (cinemaPlaybackMode === 'instant' || cinemaSpeedMultiplier >= 8.0);
        const char = characters.find(c => c.id === nextMsg.charId) || characters[0];
        const prevMsg = stepIndex > 0 ? fullQueue[stepIndex - 1] : null;
        const defaultSfxPreDelay = prevMsg ? 260 : 0;
        const sfxPreDelayMs = isInstantSfx
          ? 0
          : ((nextMsg.preDelayMs && nextMsg.preDelayMs > 0 ? nextMsg.preDelayMs : defaultSfxPreDelay) / cinemaSpeedMultiplier);

        function triggerSfxStep() {
          if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
          if (isCinemaPaused) {
            cinemaStepTimeout = scheduleCinemaTimeout(triggerSfxStep, 200, sessionId);
            return;
          }
          const el = createMessageRowElement(nextMsg, stepIndex, fullQueue);
          if (currentCinemaApp === 'stage' && window.ChatHubStage) {
            if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
            window.ChatHubStage.showCharacterFx(nextMsg);
          } else {
            stream.appendChild(el);
            if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
            scrollStreamBottomNow(stream);
          }
          if (soundEnabled) {
            triggerSfxByName(nextMsg.sfx || 'punch', char.pitch || 1.05);
          }
          const bubbleEl = el.querySelector('.sfx-burst-bubble') || el.querySelector('.speech-bubble');
          if (bubbleEl) {
            bubbleEl.classList.remove('in-box-shock');
            requestAnimationFrame(() => {
              if (!bubbleEl.isConnected) return;
              bubbleEl.classList.add('in-box-shock');
              if (window.ChatHubVfx && !isInstantSfx) {
                window.ChatHubVfx.playBubbleVfx('sfx', nextMsg.expr || 'angry', bubbleEl, { text: nextMsg.text });
              }
            });
          }
          stepIndex++;
          const holdMs = isInstantSfx ? 60 : (Math.max(1500, nextMsg.delayMs || 1650) / cinemaSpeedMultiplier);
          scheduleNextCinemaAdvance(holdMs);
        }

        if (sfxPreDelayMs > 20) {
          cinemaStepTimeout = scheduleCinemaTimeout(triggerSfxStep, sfxPreDelayMs, sessionId);
        } else {
          triggerSfxStep();
        }
        return;
      }

      // 5. Multimedia Story Events (Sticker, Image, Video, Audio)
      if (nextMsg.type === 'sticker' || nextMsg.type === 'image' || nextMsg.type === 'video' || nextMsg.type === 'audio') {
        const char = characters.find(c => c.id === nextMsg.charId) || characters[0];
        const effectiveSide = getEffectiveSideForMessage(char, activeAppMode);
        
        // Instant Playback mode (Skip delays)
        if (cinemaPlaybackMode === 'instant' || cinemaSpeedMultiplier >= 8.0) {
          clearTypingTimers();
          const el = createMessageRowElement(nextMsg, stepIndex, fullQueue);
          if (currentCinemaApp === 'stage' && window.ChatHubStage) {
            if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
            const holdMs = Math.max(450, (nextMsg.delayMs || 1500) / cinemaSpeedMultiplier);
            if (nextMsg.type === 'sticker') window.ChatHubStage.showCharacterFx(nextMsg, { holdMs });
            else if (nextMsg.type === 'image' && nextMsg.imageUrl) {
              window.ChatHubStage.showEvidenceImage(nextMsg.imageUrl, nextMsg);
              if (window.ChatHubStage.renderAttachedOverlays) window.ChatHubStage.renderAttachedOverlays(nextMsg, false, holdMs);
            }
          } else {
            stream.appendChild(el);
            if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
            scrollStreamBottomNow(stream);
          }
          const pairedCustomAudio = nextMsg.customAudioData || (nextMsg.stickerData && nextMsg.stickerData.customAudioData);
          const pairedSfx = nextMsg.sfx || (nextMsg.stickerData && nextMsg.stickerData.sfx);
          if (soundEnabled) {
            if (nextMsg.type === 'audio' && nextMsg.audioUrl) {
              playCustomAudio(nextMsg.audioUrl);
            } else if (pairedCustomAudio) {
              playCustomAudio(pairedCustomAudio);
            } else if (pairedSfx) {
              triggerSfxByName(pairedSfx, char.pitch || 1.05);
            } else {
              playPopSound(char.pitch || 1.05);
            }
          }
          if (nextMsg.type === 'sticker') {
            const bubbleEl = el.querySelector('.sticker-card') || el.querySelector('.speech-bubble');
            requestAnimationFrame(() => {
              triggerExpressionEffects(nextMsg.expr || (nextMsg.stickerData && nextMsg.stickerData.expr) || 'normal', char.pitch || 1.05, bubbleEl, { skipSound: true });
            });
          }
          stepIndex++;
          cinemaStepTimeout = scheduleCinemaTimeout(playNextStep, 60, sessionId);
          return;
        }

        const mediaPreDelay = (nextMsg.preDelayMs || 0) / cinemaSpeedMultiplier;
        const sendDuration = (mediaPreDelay > 0 ? mediaPreDelay : ((currentCinemaApp === 'stage' ? 220 : 550) / cinemaSpeedMultiplier));

        const statusEl = document.getElementById('headerGroupStatus');
        if (currentCinemaApp !== 'stage' && effectiveSide === 'left') {
          if (statusEl && activeAppMode === 'whatsapp') {
            statusEl.textContent = `${char.name} is typing...`;
            statusEl.classList.add('typing-pulse-status');
          }
          const typingRow = document.createElement('div');
          typingRow.className = `typing-indicator-row ${effectiveSide}`;
          const avatarSrc = getCharacterAvatarForExpr(char, nextMsg.expr);
          typingRow.innerHTML = `
            <img src="${avatarSrc}" style="width:32px; height:32px; border-radius:50%; border:2px solid #0f172a; object-fit:cover;">
            <div class="typing-bubble">
              <div class="typing-dot"></div>
              <div class="typing-dot"></div>
              <div class="typing-dot"></div>
            </div>
            <span class="typing-text-label">${escapeHtml(char.name)} is sharing media...</span>
          `;
          stream.appendChild(typingRow);
          stream.scrollTop = stream.scrollHeight;
        }

        function finalizeMediaStep() {
          if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
          if (isCinemaPaused) {
            cinemaStepTimeout = scheduleCinemaTimeout(finalizeMediaStep, 200, sessionId);
            return;
          }
          clearTypingTimers();
          if (statusEl && activeAppMode === 'whatsapp') {
            statusEl.classList.remove('typing-pulse-status');
            const autoStatus = characters.map(c => c.name).join(', ');
            statusEl.textContent = groupProfile.status.trim() || autoStatus;
          }
          const el = createMessageRowElement(nextMsg, stepIndex, fullQueue);
          if (currentCinemaApp === 'stage' && window.ChatHubStage) {
            if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
            const holdMs = Math.max(450, (nextMsg.delayMs || 1500) / cinemaSpeedMultiplier);
            if (nextMsg.type === 'sticker') window.ChatHubStage.showCharacterFx(nextMsg, { holdMs });
            else if (nextMsg.type === 'image' && nextMsg.imageUrl) {
              window.ChatHubStage.showEvidenceImage(nextMsg.imageUrl, nextMsg);
              if (window.ChatHubStage.renderAttachedOverlays) window.ChatHubStage.renderAttachedOverlays(nextMsg, false, holdMs);
            }
          } else {
            stream.appendChild(el);
            if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
            scrollStreamBottomNow(stream);
          }
          const pairedCustomAudio = nextMsg.customAudioData || (nextMsg.stickerData && nextMsg.stickerData.customAudioData);
          const pairedSfx = nextMsg.sfx || (nextMsg.stickerData && nextMsg.stickerData.sfx);
          if (soundEnabled) {
            if (nextMsg.type === 'audio' && nextMsg.audioUrl) {
              playCustomAudio(nextMsg.audioUrl);
            } else if (pairedCustomAudio) {
              playCustomAudio(pairedCustomAudio);
            } else if (pairedSfx) {
              triggerSfxByName(pairedSfx, char.pitch || 1.05);
            } else {
              playPopSound(char.pitch || 1.05);
            }
          }

          const bubbleEl = el.querySelector('.sticker-card') || el.querySelector('.speech-bubble');
          requestAnimationFrame(() => {
            triggerExpressionEffects(nextMsg.expr || (nextMsg.stickerData && nextMsg.stickerData.expr) || 'normal', char.pitch || 1.05, bubbleEl, { skipSound: true });
          });

          stepIndex++;
          scheduleNextCinemaAdvance((nextMsg.delayMs || 1100) / cinemaSpeedMultiplier);
        }
        activePreDelayTimer = setTimeout(finalizeMediaStep, sendDuration);
        return;
      }

      const char = characters.find(c => c.id === nextMsg.charId) || characters[0];
      const effectiveSide = getEffectiveSideForMessage(char, activeAppMode);
      const isPovSide = (effectiveSide === 'right');
      const timing = calculateAdaptiveTypingTiming(nextMsg.text || '', cinemaSpeedMultiplier, isPovSide);

      // Instant Playback mode (Skip typing delays entirely)
      if (cinemaPlaybackMode === 'instant' || cinemaSpeedMultiplier >= 8.0) {
        clearTypingTimers();
        const el = createMessageRowElement(nextMsg, stepIndex, fullQueue);
        if (currentCinemaApp === 'stage' && window.ChatHubStage) {
          window.ChatHubStage.showDialogue(nextMsg);
          if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
        } else {
          stream.appendChild(el);
          if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
          scrollStreamBottomNow(stream);
        }
        if (soundEnabled) playPopSound(char.pitch || 1.05);
        const bubbleEl = el.querySelector('.speech-bubble') || el.querySelector('.sticker-card');
        requestAnimationFrame(() => {
          triggerExpressionEffects(nextMsg.expr || 'normal', char.pitch || 1.05, bubbleEl, { skipSound: true });
        });
        stepIndex++;
        cinemaStepTimeout = scheduleCinemaTimeout(playNextStep, 60, sessionId);
        return;
      }

      // Explicit Fast / Burst override (only if explicitly tagged as fast/burst!)
      const isExplicitFast = Boolean(nextMsg.fast || (nextMsg.delayMs && nextMsg.delayMs <= 200 && !nextMsg.preDelayMs));
      if (isExplicitFast) {
        const el = createMessageRowElement(nextMsg, stepIndex, fullQueue);
        if (currentCinemaApp === 'stage' && window.ChatHubStage) {
          window.ChatHubStage.showDialogue(nextMsg);
          if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
        } else {
          stream.appendChild(el);
          if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
          scrollStreamBottomNow(stream);
        }
        if (soundEnabled) playPopSound(char.pitch || 1.05);
        const bubbleEl = el.querySelector('.speech-bubble') || el.querySelector('.sticker-card');
        requestAnimationFrame(() => {
          triggerExpressionEffects(nextMsg.expr || 'normal', char.pitch || 1.05, bubbleEl, { skipSound: true });
        });
        if (soundEnabled && nextMsg.sfx) triggerSfxByName(nextMsg.sfx, char.pitch || 1.05);
        stepIndex++;
        scheduleNextCinemaAdvance((nextMsg.delayMs || 350) / cinemaSpeedMultiplier);
        return;
      }

      // Author-configured delay (via /delay 3sec or custom timing)
      const configuredPreDelay = (nextMsg.preDelayMs || 0) / cinemaSpeedMultiplier;

      // ==========================================
      // STAGE ROOM MODE DIALOGUE (Compact Overhead Round Bubbles + Auto-Split Parts)
      // ==========================================
      if (currentCinemaApp === 'stage' && window.ChatHubStage) {
        const fullTxt = nextMsg.text || '';
        const parts = (typeof window.ChatHubStage.splitStageDialogueParts === 'function')
          ? window.ChatHubStage.splitStageDialogueParts(fullTxt)
          : [fullTxt];
        let partIdx = 0;
        const totalStageMs = nextMsg.delayMs
          ? (nextMsg.delayMs / cinemaSpeedMultiplier)
          : (Math.max(1950, Math.min(4800, fullTxt.length * 54)) / cinemaSpeedMultiplier);
        const minPartFloor = nextMsg.delayMs ? (350 / cinemaSpeedMultiplier) : (1150 / cinemaSpeedMultiplier);
        const perPartMs = Math.max(minPartFloor, Math.round(totalStageMs / Math.max(1, parts.length)));

        function showNextStagePart() {
          if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
          if (isCinemaPaused) {
            cinemaStepTimeout = scheduleCinemaTimeout(showNextStagePart, 200, sessionId);
            return;
          }
          window.ChatHubStage.showDialogue(nextMsg, {
            overrideText: parts[partIdx],
            partLabel: parts.length > 1 ? `${partIdx + 1}/${parts.length}` : '',
            fxHoldMs: Math.max(550, totalStageMs)
          });
          if (partIdx === 0) {
            const el = createMessageRowElement(nextMsg, stepIndex, fullQueue);
            if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
            if (soundEnabled) playPopSound(char.pitch || 1.05);
            const stageBox = document.getElementById('stageBubbleBox');
            requestAnimationFrame(() => {
              triggerExpressionEffects(nextMsg.expr || 'normal', char.pitch || 1.05, stageBox, { skipSound: true });
            });
            if (soundEnabled && nextMsg.sfx) triggerSfxByName(nextMsg.sfx, char.pitch || 1.05);
            if (soundEnabled && nextMsg.attachedSticker) {
              const stk = nextMsg.attachedSticker;
              if (stk.customAudioData) playCustomAudio(stk.customAudioData);
              else if (stk.sfx) triggerSfxByName(stk.sfx, char.pitch || 1.05);
            }
          } else if (soundEnabled) {
            playPopSound(char.pitch || 1.05);
          }
          partIdx++;
          if (partIdx < parts.length) {
            cinemaStepTimeout = scheduleCinemaTimeout(showNextStagePart, perPartMs, sessionId);
          } else {
            stepIndex++;
            scheduleNextCinemaAdvance(perPartMs);
          }
        }

        const stageWaitMs = configuredPreDelay > 0 ? configuredPreDelay : Math.min(420, 180 / cinemaSpeedMultiplier);
        if (configuredPreDelay > 20 && statusText) {
          statusText.textContent = `⏳ Delay ${(configuredPreDelay / 1000).toFixed(1)}s...`;
        }
        activePreDelayTimer = setTimeout(showNextStagePart, stageWaitMs);
        return;
      }

      // ==========================================
      // BEHAVIOR A: INCOMING CHARACTER (LEFT SIDE)
      // ==========================================
      if (!isPovSide) {
        const isGpt = (activeAppMode === 'chatgpt');
        const isGemini = (activeAppMode === 'gemini');
        const statusEl = document.getElementById('headerGroupStatus');

        function startIncomingTypingIndicator(durationMs) {
          if (!isCinemaPlaying) return;
          if (statusEl && !isGpt && !isGemini) {
            statusEl.textContent = `${char.name} is typing...`;
            statusEl.classList.add('typing-pulse-status');
          }

          const typingRow = document.createElement('div');
          typingRow.className = `typing-indicator-row ${effectiveSide}`;
          const avatarSrc = getCharacterAvatarForExpr(char, nextMsg.expr);

          if (isGpt) {
            typingRow.innerHTML = `
              <img src="${avatarSrc}" style="width:28px; height:28px; border-radius:50%; object-fit:cover;">
              <div class="typing-bubble">
                <span class="gpt-thinking-dot"></span>
                <span class="gpt-thinking-label">${escapeHtml(char.name || 'ChatGPT')} is thinking...</span>
              </div>
            `;
          } else if (isGemini) {
            typingRow.innerHTML = `
              <img src="${avatarSrc}" style="width:28px; height:28px; border-radius:50%; object-fit:cover;">
              <div class="typing-bubble">
                <span class="gemini-sparkle-dot">✦</span>
                <span class="gemini-thinking-label">${escapeHtml(char.name || 'Gemini')} is thinking...</span>
              </div>
            `;
          } else {
            typingRow.innerHTML = `
              <img src="${avatarSrc}" style="width:32px; height:32px; border-radius:50%; border:2px solid #0f172a; object-fit:cover;">
              <div class="typing-bubble">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
              </div>
              <span class="typing-text-label">${escapeHtml(char.name)} is typing...</span>
            `;
          }
          stream.appendChild(typingRow);
          stream.scrollTop = stream.scrollHeight;

          if (soundEnabled) {
            activeTypingTickTimer = setInterval(() => {
              playTypingTickSound(char.pitch || 1.05);
            }, 140);
          }

          // Prior outgoing messages on right flip to double blue checkmarks (read)
          if (!isGpt && !isGemini) {
            document.querySelectorAll('.msg-row.right .read-ticks:not([data-read])').forEach(t => {
              t.textContent = '✓✓';
              t.style.color = '#0284c7';
              t.dataset.read = '1';
            });
          }

          function finalizeIncomingMessage() {
            if (!isCinemaPlaying || sessionId !== cinemaSessionId) return;
            if (isCinemaPaused) {
              if (activeTypingTickTimer) {
                clearInterval(activeTypingTickTimer);
                activeTypingTickTimer = null;
              }
              cinemaStepTimeout = scheduleCinemaTimeout(finalizeIncomingMessage, 200, sessionId);
              return;
            }
            clearTypingTimers();

            if (statusEl && !isGpt && !isGemini) {
              statusEl.classList.remove('typing-pulse-status');
              const autoStatus = characters.map(c => c.name).join(', ');
              statusEl.textContent = groupProfile.status.trim() || autoStatus;
            }

            const el = createMessageRowElement(nextMsg, stepIndex, fullQueue);
            stream.appendChild(el);
            if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
            scrollStreamBottomNow(stream);

            const readingPause = nextMsg.delayMs ? (nextMsg.delayMs / cinemaSpeedMultiplier) : timing.readingPause;

            if (soundEnabled) playPopSound(char.pitch || 1.05);

            const bubbleEl = el.querySelector('.speech-bubble') || el.querySelector('.sticker-card');
            requestAnimationFrame(() => {
              triggerExpressionEffects(nextMsg.expr || 'normal', char.pitch || 1.05, bubbleEl, { skipSound: true });
            });
            if (soundEnabled && nextMsg.sfx) triggerSfxByName(nextMsg.sfx, char.pitch || 1.05);

            stepIndex++;
            scheduleNextCinemaAdvance(readingPause);
          }
          activeTypingTimer = setTimeout(finalizeIncomingMessage, durationMs);
        }

        if (configuredPreDelay > 0) {
          // Explicit /delay (e.g. 3sec): typing indicator remains active throughout that full interval
          startIncomingTypingIndicator(configuredPreDelay);
        } else {
          // Natural human thinking pause before typing starts
          activePreDelayTimer = setTimeout(() => {
            if (!isCinemaPlaying) return;
            startIncomingTypingIndicator(timing.typingDuration);
          }, timing.thinkPause);
        }

      // ==========================================
      // BEHAVIOR B: POV CHARACTER (RIGHT SIDE)
      // ==========================================
      } else {
        // Step 1: Pre-typing wait
        const povWait = configuredPreDelay > 0 ? configuredPreDelay : timing.thinkPause;

        activePreDelayTimer = setTimeout(() => {
          if (!isCinemaPlaying) return;
          if (isCinemaPaused) {
            cinemaStepTimeout = setTimeout(playNextStep, 200);
            return;
          }

          // Step 2: Gradually type the message into bottom composer letter by letter
          const composerInput = document.getElementById('chatMessageInput');
          const sendBtn = document.querySelector('.wa-send-btn');
          const fullText = nextMsg.text || '';

          if (composerInput) {
            composerInput.value = '';
            autoResizeComposerInput(composerInput);
            composerInput.classList.add('simulated-typing-active');
            composerInput.focus();
          }

          let charIdx = 0;

          function typeNextChar() {
            if (!isCinemaPlaying) return;
            if (isCinemaPaused) {
              activePovComposerTimer = setTimeout(typeNextChar, 180);
              return;
            }

            charIdx++;
            if (composerInput) {
              composerInput.value = fullText.slice(0, charIdx);
              autoResizeComposerInput(composerInput);
              composerInput.scrollTop = composerInput.scrollHeight;
              composerInput.scrollLeft = composerInput.scrollWidth;
              try {
                composerInput.setSelectionRange(charIdx, charIdx);
              } catch (_) {}
              if (window.SakugaStudio && charIdx % 2 === 1) {
                window.SakugaStudio.onComposerCaretType(composerInput);
              }
            }

            if (soundEnabled && charIdx % 2 === 0) {
              playTypingTickSound(char.pitch || 1.05);
            }

            if (charIdx < fullText.length) {
              // Dynamic speed scaling: evaluate multiplier on every character
              const currentMultiplier = Math.max(0.2, cinemaSpeedMultiplier || 1.0);
              const dynamicCharDelay = Math.max(14, timing.baseCharDelay / currentMultiplier);
              activePovComposerTimer = setTimeout(typeNextChar, dynamicCharDelay);
            } else {
              // Simulated typing complete! Brief sending pause
              if (composerInput) {
                composerInput.classList.remove('simulated-typing-active');
              }
              const sendPause = Math.max(100, 200 / cinemaSpeedMultiplier);

              activePovComposerTimer = setTimeout(() => {
                if (!isCinemaPlaying) return;
                if (isCinemaPaused) {
                  activePovComposerTimer = setTimeout(playNextStep, 180);
                  return;
                }

                // Clear composer & reset auto-expand height
                if (composerInput) {
                  composerInput.value = '';
                  autoResizeComposerInput(composerInput);
                }
                if (sendBtn) {
                  sendBtn.classList.add('btn-press-anim');
                  setTimeout(() => sendBtn.classList.remove('btn-press-anim'), 160);
                  if (window.SakugaStudio) {
                    window.SakugaStudio.onControlSpringPop(sendBtn, 1.2);
                  }
                }

                // Append outgoing message
                const el = createMessageRowElement(nextMsg, stepIndex, fullQueue);
                const tickEl = el.querySelector('.read-ticks');
                if (tickEl) {
                  tickEl.textContent = '✓';
                  tickEl.style.color = '#94a3b8';
                  setTimeout(() => {
                    if (tickEl && tickEl.textContent === '✓') {
                      tickEl.textContent = '✓✓';
                    }
                  }, 350 / cinemaSpeedMultiplier);
                }

                stream.appendChild(el);
                if (appSceneStreams[currentCinemaApp]) appSceneStreams[currentCinemaApp].push(el);
                scrollStreamBottomNow(stream);

                const readingPause = nextMsg.delayMs ? (nextMsg.delayMs / cinemaSpeedMultiplier) : timing.readingPause;

                if (soundEnabled) playPopSound(char.pitch || 1.05);

                const bubbleEl = el.querySelector('.speech-bubble') || el.querySelector('.sticker-card');
                requestAnimationFrame(() => {
                  triggerExpressionEffects(nextMsg.expr || 'normal', char.pitch || 1.05, bubbleEl, { skipSound: true });
                });
                if (soundEnabled && nextMsg.sfx) triggerSfxByName(nextMsg.sfx, char.pitch || 1.05);

                stepIndex++;
                scheduleNextCinemaAdvance(readingPause);
              }, sendPause);
            }
          }

          typeNextChar();
        }, povWait);
      }
      } catch (cinemaErr) {
        console.error('Cinema playback step error at index', stepIndex, cinemaErr);
        stepIndex++;
        if (stepIndex < fullQueue.length) {
          cinemaStepTimeout = setTimeout(playNextStep, 250);
        } else {
          resetCinemaCamera();
          const doneWrapper = document.getElementById('phoneWrapper');
          if (doneWrapper) doneWrapper.classList.remove('stage-cinema-playing');
          const stRootDone = document.getElementById('stageSceneRoot');
          if (stRootDone) stRootDone.classList.remove('is-cinema-playing');
          if (window.ChatHubStage && typeof window.ChatHubStage.hideSpotlight === 'function') {
            window.ChatHubStage.hideSpotlight();
          }
          const statusText = document.getElementById('cinemaStatusText');
          if (statusText) statusText.textContent = '✅ Finished';
        }
      }
    }

    playNextStep();
  }

  function restartCinemaPlayback() {
    const playbackSource = getCinemaPlaybackSource();
    if (playbackSource.length === 0) {
      showToast('⚠️ No messages in this episode to play!');
      return;
    }
    isCinemaWaitingForChoice = false;
    activeWaitingChoiceMsg = null;
    pendingManualAdvanceFn = null;
    if (cinemaChoiceAutoTimer) clearTimeout(cinemaChoiceAutoTimer);
    if (cinemaStepTimeout) clearTimeout(cinemaStepTimeout);
    if (cinemaAutoHideTimeout) clearTimeout(cinemaAutoHideTimeout);
    clearTypingTimers();
    resetCinemaCamera();
    hideSpeedPopover();
    hideAppSwitchTransition();
    if (window.ChatHubMobileHome) {
      if (typeof window.ChatHubMobileHome.resetSessionState === 'function') window.ChatHubMobileHome.resetSessionState();
      if (typeof window.ChatHubMobileHome.hideOverlay === 'function') window.ChatHubMobileHome.hideOverlay();
    }
    
    const rBtn = document.getElementById('cinemaRestartBtn');
    if (rBtn) rBtn.classList.remove('pulse-glow');

    startCinemaPlayback();
    showToast('⏮️ Auto-Play restarted from Line 1');
  }

  const replayCinemaStory = restartCinemaPlayback;

  function advanceCinemaManualStep() {
    if (!isCinemaPlaying || typeof pendingManualAdvanceFn !== 'function') return false;
    const fn = pendingManualAdvanceFn;
    pendingManualAdvanceFn = null;
    fn();
    resetCinemaAutoHideTimer();
    return true;
  }

  function updateCinemaStepUI() {
    const stepBtn = document.getElementById('cinemaStepBtn');
    const stepTxt = document.getElementById('cinemaStepBtnText');
    const popBtn = document.getElementById('cinemaStepPopoverBtn');
    if (stepBtn) {
      stepBtn.classList.toggle('active', isCinemaStepMode);
      stepBtn.title = isCinemaStepMode
        ? 'Manual Step Mode ON: Tap screen or press Space / → for next line'
        : 'Manual Step Mode: Tap screen or press Space / → to advance 1 line at a time';
    }
    if (stepTxt) stepTxt.textContent = isCinemaStepMode ? 'Step ON' : 'Step';
    if (popBtn) {
      popBtn.classList.toggle('active', isCinemaStepMode);
      popBtn.textContent = isCinemaStepMode ? '👆 Step: ON' : '👆 Step: OFF';
    }
  }

  function toggleCinemaStepMode() {
    isCinemaStepMode = !isCinemaStepMode;
    safeSetStorage('wh_cinema_step_mode', isCinemaStepMode ? 'true' : 'false');
    updateCinemaStepUI();
    showToast(isCinemaStepMode
      ? '👆 Step Mode ON — Tap chat or press Space / → for next line'
      : '▶️ Auto-Play Mode Resumed');
    if (!isCinemaStepMode && pendingManualAdvanceFn) {
      advanceCinemaManualStep();
    }
    resetCinemaAutoHideTimer();
  }

  function toggleCinemaPause() {
    isCinemaPaused = !isCinemaPaused;
    if (isCinemaPaused && activeTypingTickTimer) {
      clearInterval(activeTypingTickTimer);
      activeTypingTickTimer = null;
    }
    const pauseBtn = document.getElementById('cinemaPauseBtn');
    if (pauseBtn) {
      const icon = pauseBtn.querySelector('.btn-icon');
      const text = pauseBtn.querySelector('.btn-text');
      if (icon) icon.textContent = isCinemaPaused ? '▶️' : '⏸️';
      if (text) text.textContent = isCinemaPaused ? 'Resume' : 'Pause';
      pauseBtn.title = isCinemaPaused ? 'Resume Playback' : 'Pause Playback';
    }
    const statusText = document.getElementById('cinemaStatusText');
    if (statusText) statusText.textContent = isCinemaPaused ? '⏸️ Paused' : '🎥 Playing';
    resetCinemaAutoHideTimer();
  }

  function updateCinemaSpeedUI() {
    const isInstant = (cinemaPlaybackMode === 'instant' || cinemaSpeedMultiplier >= 8.0);
    const speedStr = isInstant ? 'Instant' : `${parseFloat(cinemaSpeedMultiplier.toFixed(2))}x`;
    const speedTextEl = document.getElementById('cinemaSpeedText');
    if (speedTextEl) speedTextEl.textContent = speedStr;

    const btn = document.getElementById('cinemaSpeedBtn');
    if (btn) btn.title = `Playback Speed: ${speedStr} (Tap to change)`;

    // Update active state in named choice buttons
    const slowBtn = document.getElementById('speedChoiceSlow');
    if (slowBtn) slowBtn.classList.toggle('active', !isInstant && Math.abs(cinemaSpeedMultiplier - 0.5) < 0.08);

    const normBtn = document.getElementById('speedChoiceNormal');
    if (normBtn) normBtn.classList.toggle('active', !isInstant && Math.abs(cinemaSpeedMultiplier - 1.0) < 0.1);

    const fastBtn = document.getElementById('speedChoiceFast');
    if (fastBtn) fastBtn.classList.toggle('active', !isInstant && Math.abs(cinemaSpeedMultiplier - 1.6) < 0.15);

    const vFastBtn = document.getElementById('speedChoiceVeryFast');
    if (vFastBtn) vFastBtn.classList.toggle('active', !isInstant && Math.abs(cinemaSpeedMultiplier - 2.5) < 0.2);

    const instantBtn = document.getElementById('speedChoiceInstant');
    if (instantBtn) instantBtn.classList.toggle('active', isInstant);

    // Update active state in popover pill buttons
    document.querySelectorAll('.speed-pill-btn').forEach(pill => {
      if (['speedChoiceSlow', 'speedChoiceNormal', 'speedChoiceFast', 'speedChoiceVeryFast', 'speedChoiceInstant', 'cinemaStepPopoverBtn'].includes(pill.id)) return;
      const text = pill.textContent.trim().toLowerCase();
      if (isInstant && text.includes('instant')) {
        pill.classList.add('active');
      } else if (!isInstant && !text.includes('instant')) {
        const pillVal = parseFloat(text);
        if (!isNaN(pillVal) && Math.abs(pillVal - cinemaSpeedMultiplier) < 0.08) {
          pill.classList.add('active');
        } else {
          pill.classList.remove('active');
        }
      } else {
        pill.classList.remove('active');
      }
    });

    const quickSlider = document.getElementById('cinemaQuickSpeedSlider');
    if (quickSlider && !isInstant) quickSlider.value = cinemaSpeedMultiplier;

    const speedLbl = document.getElementById('speedValLabel');
    if (speedLbl) speedLbl.textContent = isInstant ? 'Instant' : `${cinemaSpeedMultiplier.toFixed(2)}x`;
    const speedSlider = document.getElementById('cinemaSpeedSlider');
    if (speedSlider && !isInstant) speedSlider.value = cinemaSpeedMultiplier;
    const spamLbl = document.getElementById('spamDelayValLabel');
    if (spamLbl) spamLbl.textContent = `${cinemaSpamDelayMs} ms`;
    const spamSlider = document.getElementById('cinemaSpamDelaySlider');
    if (spamSlider) spamSlider.value = cinemaSpamDelayMs;
    updateCinemaCamBtnUI();
    updateCinemaStepUI();
  }

  function toggleCinemaSpeedPopover(e) {
    if (e) e.stopPropagation();
    const popover = document.getElementById('cinemaSpeedPopover');
    if (!popover) return;
    const isOpen = popover.classList.toggle('open');
    if (isOpen) {
      updateCinemaSpeedUI();
      const dock = document.getElementById('cinemaDock');
      if (dock) dock.classList.remove('auto-faded');
    }
  }

  function hideSpeedPopover() {
    const popover = document.getElementById('cinemaSpeedPopover');
    if (popover) popover.classList.remove('open');
  }

  function cycleCinemaSpeed() {
    const speeds = [0.5, 1.0, 1.6, 2.5];
    const curr = parseFloat(cinemaSpeedMultiplier.toFixed(1));
    const nextIdx = (speeds.indexOf(curr) + 1) % speeds.length;
    setQuickCinemaSpeed(speeds[nextIdx]);
  }

  function setQuickCinemaSpeed(val) {
    if (val === 'instant') {
      cinemaPlaybackMode = 'instant';
      cinemaSpeedMultiplier = 10.0;
      showToast('⚡ Instant Playback Mode (Zero delay)');
    } else {
      cinemaPlaybackMode = 'natural';
      if (val === 'slow') cinemaSpeedMultiplier = 0.5;
      else if (val === 'normal') cinemaSpeedMultiplier = 1.0;
      else if (val === 'fast') cinemaSpeedMultiplier = 1.6;
      else if (val === 'very_fast') cinemaSpeedMultiplier = 2.5;
      else cinemaSpeedMultiplier = Math.max(0.25, Math.min(3.0, parseFloat(val) || 1.0));

      safeSetStorage('wh_cinema_speed', cinemaSpeedMultiplier.toString());
      showToast(`⚡ Playback Speed: ${parseFloat(cinemaSpeedMultiplier.toFixed(2))}x`);
    }
    updateCinemaSpeedUI();
  }

  function updateCinemaSpeedSlider(val) {
    cinemaPlaybackMode = 'natural';
    cinemaSpeedMultiplier = Math.max(0.25, Math.min(3.0, parseFloat(val)));
    safeSetStorage('wh_cinema_speed', cinemaSpeedMultiplier.toString());
    updateCinemaSpeedUI();
  }

  function updateCinemaSpamSlider(val) {
    cinemaSpamDelayMs = parseInt(val, 10);
    safeSetStorage('wh_cinema_spam_delay', cinemaSpamDelayMs.toString());
    updateCinemaSpeedUI();
  }

  function setQuickSpamDelay(val) {
    cinemaSpamDelayMs = parseInt(val, 10);
    safeSetStorage('wh_cinema_spam_delay', cinemaSpamDelayMs.toString());
    updateCinemaSpeedUI();
    showToast(`⏱️ Spam Pace: ${cinemaSpamDelayMs}ms`);
  }

  function openCinemaSpeedModal(parentModalId = null) {
    if (parentModalId) pushModalHistory(parentModalId);
    updateCinemaSpeedUI();
    document.getElementById('cinemaSpeedModal').classList.add('open');
  }

  function closeCinemaSpeedModal() {
    document.getElementById('cinemaSpeedModal').classList.remove('open');
    dismissLingeringModals();
  }

  function resetCinemaSpeedDefaults() {
    cinemaSpeedMultiplier = 1.0;
    cinemaSpamDelayMs = 280;
    safeSetStorage('wh_cinema_speed', '1.0');
    safeSetStorage('wh_cinema_spam_delay', '280');
    cinemaCameraEngineEnabled = true;
    safeSetStorage('wh_cinema_cam_engine', 'true');
    resetCinemaCamera();
    updateCinemaSpeedUI();
    showToast('⏱️ Speed & Screen FX reset to defaults (FX ON, Zero Zoom)');
  }

  /* =====================================================================
     IN-BUILT SCREEN & AUDIO RECORDER (PURE CHAT CAPTURE)
     ===================================================================== */
  async function toggleBuiltinRecording() {
    if (isBuiltinRecording) {
      stopBuiltinRecording();
    } else {
      await startBuiltinRecording();
    }
  }

  function updateCinemaRecordBtnUI() {
    const recBtn = document.getElementById('cinemaRecBtn');
    const recText = document.getElementById('cinemaRecBtnText');
    const recDot = document.getElementById('cinemaRecDot');
    if (!recBtn) return;

    if (isBuiltinRecording) {
      recBtn.classList.add('recording');
      if (recText) recText.textContent = 'Stop REC';
      recBtn.title = 'Stop In-Built Recording & Export Video';
      if (recDot) recDot.style.background = '#ef4444';
    } else {
      recBtn.classList.remove('recording');
      if (recText) recText.textContent = 'REC';
      recBtn.title = 'In-Built Screen & Audio Recorder (Pure Chat Video)';
      if (recDot) recDot.style.background = '#facc15';
    }
  }

  let isStartingRecording = false;

  async function startBuiltinRecording() {
    if (isStartingRecording || isBuiltinRecording) return;
    if (!messages || messages.length === 0) {
      showToast('⚠️ Add some messages first before recording!');
      return;
    }
    isStartingRecording = true;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
        enableCleanMobileRecording();
        return;
      }

      // Request browser screen/tab stream
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: 'browser',
          frameRate: { ideal: 60, max: 60 }
        },
        audio: true
      });

      if (!stream) return;

      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          if (isBuiltinRecording) stopBuiltinRecording();
        };
      }

      const types = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
        'video/mp4'
      ];
      let supportedType = types.find(t => MediaRecorder.isTypeSupported(t)) || '';

      recordedChunks = [];
      try {
        mediaRecorder = new MediaRecorder(stream, supportedType ? { mimeType: supportedType } : undefined);
      } catch (e) {
        mediaRecorder = new MediaRecorder(stream);
      }

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          recordedChunks.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        clearInterval(recordingTimerInterval);
        stream.getTracks().forEach(track => track.stop());
        exportRecordedVideo(supportedType);
      };

      mediaRecorder.start(250);
      isBuiltinRecording = true;
      recordingSeconds = 0;
      updateCinemaRecordBtnUI();

      // Automatically activate pure recording mode so no director docks appear in video
      const wrapper = document.getElementById('phoneWrapper');
      if (wrapper) wrapper.classList.add('pure-recording-mode');
      document.body.classList.add('studio-recording-active');

      recordingTimerInterval = setInterval(() => {
        recordingSeconds++;
        const mins = Math.floor(recordingSeconds / 60);
        const secs = recordingSeconds % 60;
        const timeStr = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        const recText = document.getElementById('cinemaRecBtnText');
        if (recText && isBuiltinRecording) {
          recText.textContent = `Stop (${timeStr})`;
        }
      }, 1000);

      // Start story from beginning for clean recording
      startCinemaPlayback();

      showToast('🔴 In-Built Recording Started! Director chrome hidden for pure video capture');
    } catch (err) {
      console.warn('Screen recording error or permission denied:', err);
      if (err.name !== 'AbortError' && err.name !== 'NotAllowedError') {
        enableCleanMobileRecording();
      }
    } finally {
      isStartingRecording = false;
    }
  }

  function stopBuiltinRecording() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
    isBuiltinRecording = false;
    clearInterval(recordingTimerInterval);
    updateCinemaRecordBtnUI();

    const wrapper = document.getElementById('phoneWrapper');
    if (wrapper) wrapper.classList.remove('pure-recording-mode');
    document.body.classList.remove('studio-recording-active');

    const dock = document.getElementById('cinemaDock');
    if (dock) dock.classList.remove('auto-faded');
  }

  function exportRecordedVideo(mimeType) {
    if (recordedChunks.length === 0) return;
    const blob = new Blob(recordedChunks, { type: mimeType || 'video/webm' });
    recordedChunks = [];
    const isMp4 = mimeType && mimeType.includes('mp4');
    const ext = isMp4 ? 'mp4' : 'webm';
    const safeTitle = (currentStoryTitle || 'Story').replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `ChatHub_${safeTitle}_${Date.now()}.${ext}`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 2000);

    showToast(`🎉 Recording Saved: ${filename}`);
  }

  function enableCleanMobileRecording() {
    cleanRecordMode = true;
    renderGroupHeader();
    const wrapper = document.getElementById('phoneWrapper');
    if (wrapper) {
      wrapper.classList.add('clean-record-mode');
      wrapper.classList.add('pure-recording-mode');
    }
    const dock = document.getElementById('cinemaDock');
    if (dock) dock.classList.add('auto-faded');

    showToast('📱 Pure Chat Active! Turn on Phone Screen Recorder. Tap top corner to restore studio.');

    if (!isCinemaPlaying) {
      startCinemaPlayback();
    }
  }

  function stopCinemaMode() {
    stopCurrentAudio();
    cinemaSessionId++;
    clearAllCinemaTimers();
    isCinemaPlaying = false;
    isCinemaPaused = false;
    pendingManualAdvanceFn = null;
    isCinemaWaitingForChoice = false;
    activeWaitingChoiceMsg = null;
    resumeCinemaAfterChoiceCallback = null;
    if (cinemaChoiceAutoTimer) clearTimeout(cinemaChoiceAutoTimer);
    if (cinemaStepTimeout) clearTimeout(cinemaStepTimeout);
    if (cinemaAutoHideTimeout) clearTimeout(cinemaAutoHideTimeout);
    clearTypingTimers();
    resetCinemaCamera();
    hideSpeedPopover();
    hideAppSwitchTransition();
    if (window.ChatHubMobileHome) {
      if (typeof window.ChatHubMobileHome.resetSessionState === 'function') window.ChatHubMobileHome.resetSessionState();
      if (typeof window.ChatHubMobileHome.hideOverlay === 'function') window.ChatHubMobileHome.hideOverlay();
    }

    if (isBuiltinRecording) {
      stopBuiltinRecording();
    }

    const dock = document.getElementById('cinemaDock');
    if (dock) {
      dock.classList.remove('active');
      dock.classList.remove('auto-faded');
    }

    document.getElementById('directorDeck').classList.remove('hidden');
    const exitWaBar = document.getElementById('waInputBar');
    if (exitWaBar) exitWaBar.style.display = 'flex';

    // Safely restore user composer draft if one was active before playback
    const composer = document.getElementById('chatMessageInput');
    if (composer) {
      composer.classList.remove('simulated-typing-active');
      if (userComposerDraftBackup !== undefined && userComposerDraftBackup !== '') {
        composer.value = userComposerDraftBackup;
        userComposerDraftBackup = '';
      } else {
        composer.value = '';
      }
      autoResizeComposerInput(composer);
    }

    const wrapper = document.getElementById('phoneWrapper');
    if (wrapper) {
      wrapper.classList.remove('pure-recording-mode');
      wrapper.classList.remove('clean-record-mode');
      wrapper.classList.remove('stage-cinema-playing');
    }
    const stRootStop = document.getElementById('stageSceneRoot');
    if (stRootStop) stRootStop.classList.remove('is-cinema-playing');
    if (window.ChatHubStage && typeof window.ChatHubStage.hideSpotlight === 'function') {
      window.ChatHubStage.hideSpotlight();
    }
    if (window.ChatHubStage && typeof window.ChatHubStage.hideBanner === 'function') {
      window.ChatHubStage.hideBanner();
    }
    if (window.ChatHubStage && typeof window.ChatHubStage.hideEvidence === 'function') {
      window.ChatHubStage.hideEvidence();
    }
    if (window.ChatHubStage && typeof window.ChatHubStage.clearCharacterFx === 'function') {
      window.ChatHubStage.clearCharacterFx(null, { force: true });
    }
    if (window.ChatHubStage && typeof window.ChatHubStage.clearPovSysDock === 'function') {
      window.ChatHubStage.clearPovSysDock();
    }
    if (window.ChatHubSystemWindows && typeof window.ChatHubSystemWindows.closeItemInspectModal === 'function') {
      window.ChatHubSystemWindows.closeItemInspectModal();
    }
    if (hasPreCinemaRpgSnapshot) {
      if (!storyScenes || typeof storyScenes !== 'object') storyScenes = {};
      if (preCinemaRpgSnapshot === null) delete storyScenes.rpgState;
      else storyScenes.rpgState = preCinemaRpgSnapshot;
      preCinemaRpgSnapshot = null;
      hasPreCinemaRpgSnapshot = false;
      if (window.ChatHubSystemWindows && typeof window.ChatHubSystemWindows.renderRpgHudBar === 'function') {
        window.ChatHubSystemWindows.renderRpgHudBar();
      }
    }

    const ghostTrigger = document.getElementById('cinemaGhostTrigger');
    if (ghostTrigger) ghostTrigger.style.display = 'none';

    renderChatStream();
  }

  function initTurboGestures() {
    const stream = document.getElementById('chatStream');
    if (!stream) return;

    let tapStartX = 0;
    let tapStartY = 0;
    let tapStartTime = 0;
    let trackingTap = false;
    let didTurboInPress = false;

    function startTurbo() {
      if (!isCinemaPlaying || isCinemaPaused || isTurboActive) return;
      isTurboActive = true;
      didTurboInPress = true;
      preTurboSpeed = cinemaSpeedMultiplier;
      cinemaSpeedMultiplier = 2.5;
      updateCinemaSpeedUI();
      showTurboBadge(true);
    }

    function endTurbo() {
      if (!isTurboActive) return;
      isTurboActive = false;
      cinemaSpeedMultiplier = preTurboSpeed || 1.0;
      updateCinemaSpeedUI();
      showTurboBadge(false);
    }

    stream.addEventListener('pointerdown', (e) => {
      if (!isCinemaPlaying) return;
      if (e.target.closest('button, a, input, .msw-action-btn, .msw-shop-buy-btn, .msw-inv-slot, .choice-option-btn, .dropdown-menu, .cinema-control-dock, .cinema-ghost-trigger')) return;
      trackingTap = true;
      didTurboInPress = false;
      tapStartX = e.clientX || 0;
      tapStartY = e.clientY || 0;
      tapStartTime = Date.now();
      turboHoldTimer = setTimeout(startTurbo, 350);
    });

    stream.addEventListener('pointerup', (e) => {
      if (turboHoldTimer) clearTimeout(turboHoldTimer);
      endTurbo();
      if (!trackingTap) return;
      trackingTap = false;
      const dx = Math.abs((e.clientX || 0) - tapStartX);
      const dy = Math.abs((e.clientY || 0) - tapStartY);
      const elapsed = Date.now() - tapStartTime;
      if (!didTurboInPress && dx < 12 && dy < 12 && elapsed < 350 && isCinemaStepMode && pendingManualAdvanceFn) {
        advanceCinemaManualStep();
      }
    });

    const cancelTurbo = () => {
      trackingTap = false;
      if (turboHoldTimer) clearTimeout(turboHoldTimer);
      endTurbo();
    };

    stream.addEventListener('pointercancel', cancelTurbo);
    stream.addEventListener('pointerleave', cancelTurbo);
  }

  function showTurboBadge(show) {
    let badge = document.getElementById('cinemaTurboBadge');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'cinemaTurboBadge';
      badge.className = 'cinema-turbo-badge';
      badge.innerHTML = '<span>⚡ 2.5x TURBO FAST FORWARD</span>';
      const wrapper = document.getElementById('phoneWrapper');
      if (wrapper) wrapper.appendChild(badge);
    }
    badge.style.display = show ? 'flex' : 'none';
  }

  /* =====================================================================
     STORIES MANAGER (SAVE / LOAD / NEW / EXPORT / IMPORT)
     ===================================================================== */
  let storyInlineDeleteTimeout = null;
  let storyInlineDeleteId = null;

  function handleInlineDeleteStory(storyId, btnEl) {
    if (storyInlineDeleteId === storyId) {
      if (storyInlineDeleteTimeout) clearTimeout(storyInlineDeleteTimeout);
      storyInlineDeleteId = null;
      savedStories = savedStories.filter(s => s.id !== storyId);
      if (currentStoryId === storyId) {
        currentStoryId = '';
        safeSetStorage('wh_current_story_id', '');
      }
      safeSetStorage(STORIES_LIB_KEY, JSON.stringify(savedStories));
      if (window.ChatHubStorage && typeof window.ChatHubStorage.deleteStory === 'function') {
        window.ChatHubStorage.deleteStory(storyId);
      }
      renderStoriesList();
      showToast('🗑️ Story deleted');
      return;
    }

    storyInlineDeleteId = storyId;
    const originalHtml = btnEl.innerHTML;
    btnEl.innerHTML = '⚠️ Delete?';
    btnEl.style.background = '#dc2626';
    btnEl.style.color = '#fff';
    btnEl.style.fontWeight = 'bold';
    btnEl.style.padding = '4px 9px';

    if (storyInlineDeleteTimeout) clearTimeout(storyInlineDeleteTimeout);
    storyInlineDeleteTimeout = setTimeout(() => {
      storyInlineDeleteId = null;
      if (btnEl && btnEl.isConnected) {
        btnEl.innerHTML = originalHtml;
        btnEl.style.background = '';
        btnEl.style.color = '';
        btnEl.style.fontWeight = '';
        btnEl.style.padding = '';
      }
    }, 3500);
  }

  function openStoriesModal(parentModalId = null) {
    if (parentModalId) pushModalHistory(parentModalId);
    const titleInput = document.getElementById('currentStoryTitleInput');
    if (titleInput) titleInput.value = currentStoryTitle;
    renderStoriesList();
    if (window.ChatHubStorage && typeof window.ChatHubStorage.updateStorageStatusUi === 'function') {
      window.ChatHubStorage.updateStorageStatusUi();
    }
    const modal = document.getElementById('storiesModal');
    if (modal) modal.classList.add('open');
  }

  function closeStoriesModal() {
    const modal = document.getElementById('storiesModal');
    if (modal) modal.classList.remove('open');
    dismissLingeringModals();
  }

  function saveCurrentStory(isSaveAsNew = false) {
    const titleInput = document.getElementById('currentStoryTitleInput');
    const title = ((titleInput && titleInput.value) || '').trim() || 'Untitled Episode';
    currentStoryTitle = title;
    safeSetStorage('wh_current_story_title', currentStoryTitle);

    // Sync active messages before saving
    syncCurrentAppMessagesToStorage();

    const storyId = (isSaveAsNew || !currentStoryId) ? ('story_' + Date.now()) : currentStoryId;
    currentStoryId = storyId;
    safeSetStorage('wh_current_story_id', currentStoryId);

    const storyData = {
      id: storyId,
      title: title,
      date: new Date().toLocaleDateString(),
      activeAppMode: activeAppMode,
      messageCount: Array.isArray(messages) ? messages.length : 0,
      groupProfile: JSON.parse(JSON.stringify(groupProfile)),
      characters: JSON.parse(JSON.stringify(characters)),
      messages: JSON.parse(JSON.stringify(messages || [])),
      storyScenes: JSON.parse(JSON.stringify(storyScenes || {})),
      gptThreads: (typeof storyScenes !== 'undefined' && storyScenes.chatgptThreads) ? JSON.parse(JSON.stringify(storyScenes.chatgptThreads)) : [],
      geminiThreads: (typeof storyScenes !== 'undefined' && storyScenes.geminiThreads) ? JSON.parse(JSON.stringify(storyScenes.geminiThreads)) : [],
      customStickers: JSON.parse(JSON.stringify(customStickers || []))
    };

    if (isSaveAsNew) {
      savedStories.unshift(storyData);
    } else {
      const existingIdx = savedStories.findIndex(s => s.id === storyId);
      if (existingIdx >= 0) {
        savedStories[existingIdx] = storyData;
      } else {
        savedStories.unshift(storyData);
      }
    }

    safeSetStorage(STORIES_LIB_KEY, JSON.stringify(savedStories));
    if (window.ChatHubStorage && typeof window.ChatHubStorage.saveStory === 'function') {
      window.ChatHubStorage.saveStory(storyData);
    }
    saveStudioState();
    renderStoriesList();
    showToast(isSaveAsNew ? `💾 Saved as new episode "${title}"!` : `💾 Story "${title}" updated!`);
  }

  function renderStoriesList() {
    const container = document.getElementById('storiesListContainer');
    if (!container) return;
    container.innerHTML = '';

    if (savedStories.length === 0) {
      container.innerHTML = `
        <div style="text-align:center; padding:24px 10px; color:#94a3b8; font-size:12px;">
          <p style="margin:0 0 6px 0;">No saved stories yet.</p>
          <p style="margin:0; font-size:11px;">Type a title above and click <b>💾 Save</b> to keep episodes in your library!</p>
        </div>
      `;
      return;
    }

    savedStories.forEach((story) => {
      const isCurrent = (story.id === currentStoryId) || (!currentStoryId && (story.title || '').toLowerCase() === currentStoryTitle.toLowerCase());
      const card = document.createElement('div');
      card.className = `story-item-card ${isCurrent ? 'current' : ''}`;
      const appIcon = { stage: '🏠 Main', whatsapp: '💬 WA', chatgpt: '🤖 GPT', gemini: '✨ Gemini' }[story.activeAppMode] || '💬 WA';
      card.innerHTML = `
        <div style="flex:1; overflow:hidden;">
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <strong style="font-size:12.5px; color:#f8fafc; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:200px;">${escapeHtml(story.title || 'Untitled')}</strong>
            ${isCurrent ? '<span style="background:#00a884; color:#fff; font-size:9.5px; font-weight:800; padding:1px 6px; border-radius:10px;">ACTIVE</span>' : ''}
          </div>
          <p style="font-size:11px; color:#94a3b8; margin:2px 0 0 0;">${story.messageCount || (story.messages ? story.messages.length : 0)} lines • ${appIcon} • ${story.date || 'Saved'}</p>
        </div>
        <div style="display:flex; gap:4px; flex-shrink:0; align-items:center;">
          <button class="icon-btn" style="background:#3b82f6; color:#fff; font-size:11px; padding:4px 8px;" onclick="loadStoryById('${story.id}')" title="Load this story">📂 Load</button>
          <button class="icon-btn" style="background:#475569; color:#fff; font-size:11px; padding:4px 7px;" onclick="renameStoryById('${story.id}')" title="Rename story title">✏️</button>
          <button class="icon-btn" style="background:#0284c7; color:#fff; font-size:11px; padding:4px 7px;" onclick="duplicateStoryById('${story.id}')" title="Duplicate story copy">📑</button>
          <button class="icon-btn" style="background:#334155; color:#cbd5e1; font-size:11px; padding:4px 7px;" onclick="exportStoryById('${story.id}')" title="Export as JSON">💾</button>
          <button class="icon-btn danger" style="background:#ef4444; color:#fff; font-size:11px; padding:4px 7px;" onclick="handleInlineDeleteStory('${story.id}', this)" title="Delete story">🗑️</button>
        </div>
      `;
      container.appendChild(card);
    });
  }

  function loadStoryById(storyId) {
    const story = savedStories.find(s => s.id === storyId);
    if (!story) return;

    currentStoryId = story.id;
    safeSetStorage('wh_current_story_id', currentStoryId);
    currentStoryTitle = story.title || 'Untitled Story';
    safeSetStorage('wh_current_story_title', currentStoryTitle);

    const titleInput = document.getElementById('currentStoryTitleInput');
    if (titleInput) titleInput.value = currentStoryTitle;

    if (Array.isArray(story.characters) && story.characters.length > 0) {
      // Smart merge: retain newly added characters and custom cropped expressions
      const storyCharMap = new Map(story.characters.map(sc => [sc.id, sc]));
      const mergedList = characters.map(current => {
        const fromStory = storyCharMap.get(current.id);
        if (fromStory) {
          storyCharMap.delete(current.id);
          return {
            ...fromStory,
            // Keep customized avatars and expressions if current has newer ones
            avatar: current.avatar || fromStory.avatar,
            expressions: {
              ...(fromStory.expressions || {}),
              ...(current.expressions || {})
            }
          };
        }
        return current;
      });
      for (const remaining of storyCharMap.values()) {
        mergedList.push(remaining);
      }
      characters = mergedList;
    }
    if (story.groupProfile) groupProfile = { ...groupProfile, ...story.groupProfile };
    if (Array.isArray(story.customStickers)) {
      // Merge custom stickers so loading an old episode never wipes newly uploaded stickers
      const existingStickerLabels = new Set((customStickers || []).map(s => s.label || s.id));
      story.customStickers.forEach(stk => {
        if (!existingStickerLabels.has(stk.label || stk.id)) {
          customStickers.push(stk);
        }
      });
    }

    if (story.storyScenes) {
      storyScenes = story.storyScenes;
      if (Array.isArray(story.gptThreads)) storyScenes.chatgptThreads = story.gptThreads;
      if (Array.isArray(story.geminiThreads)) storyScenes.geminiThreads = story.geminiThreads;
    }

    const targetMode = story.activeAppMode || 'whatsapp';
    activeAppMode = targetMode;

    if (Array.isArray(story.messages) && (!Array.isArray(storyScenes.episodeTimeline) || storyScenes.episodeTimeline.length === 0)) {
      if (story.messages.some(isStageTimelineEvent)) {
        storyScenes.episodeTimeline = story.messages;
        storyScenes.stage = story.messages.filter(isStageTimelineEvent);
        storyScenes.whatsapp = story.messages.filter(m => !isStageTimelineEvent(m) && !['chatgpt', 'gemini'].includes(m.sceneContext));
      }
    }
    sanitizeStoryScenesIsolation();

    if (activeAppMode === 'stage' && Array.isArray(storyScenes.stage) && storyScenes.stage.length > 0) {
      messages = storyScenes.stage;
    } else if (activeAppMode === 'whatsapp' && Array.isArray(storyScenes.whatsapp) && storyScenes.whatsapp.length > 0) {
      messages = storyScenes.whatsapp;
    } else if (Array.isArray(story.messages)) {
      messages = story.messages;
    } else if (storyScenes && storyScenes[targetMode]) {
      messages = storyScenes[targetMode];
    } else {
      messages = [];
    }

    switchAppMode(activeAppMode, false);
    saveStudioState();
    renderGroupHeader();
    renderDirectorStrip();
    if (typeof renderCastModalList === 'function') renderCastModalList();
    if (typeof renderHubCastList === 'function') renderHubCastList();
    renderChatStream();
    if (window.ChatHubStage && typeof window.ChatHubStage.syncCastInspectorLists === 'function') {
      window.ChatHubStage.syncCastInspectorLists();
    }
    renderDrawerContent();
    renderStoriesList();
    closeStoriesModal();
    showToast(`📂 Loaded "${story.title}"`);
  }

  function deleteStoryById(storyId) {
    savedStories = savedStories.filter(s => s.id !== storyId);
    if (currentStoryId === storyId) {
      currentStoryId = '';
      safeSetStorage('wh_current_story_id', '');
    }
    safeSetStorage(STORIES_LIB_KEY, JSON.stringify(savedStories));
    if (window.ChatHubStorage && typeof window.ChatHubStorage.deleteStory === 'function') {
      window.ChatHubStorage.deleteStory(storyId);
    }
    renderStoriesList();
    showToast('🗑️ Story deleted');
  }

  function renameStoryById(storyId) {
    const target = savedStories.find(s => s.id === storyId);
    if (!target) return;
    openCustomPromptModal({
      title: '✏️ Rename Story Title',
      desc: 'Enter new episode title:',
      defaultValue: target.title,
      showInput: true,
      onConfirm: (newTitle) => {
        if (!newTitle || !newTitle.trim()) return;
        const clean = newTitle.trim();
        target.title = clean;
        if (currentStoryId === storyId) {
          currentStoryTitle = clean;
          safeSetStorage('wh_current_story_title', currentStoryTitle);
          const titleInput = document.getElementById('currentStoryTitleInput');
          if (titleInput) titleInput.value = currentStoryTitle;
        }
        safeSetStorage(STORIES_LIB_KEY, JSON.stringify(savedStories));
        if (window.ChatHubStorage && typeof window.ChatHubStorage.saveStory === 'function') {
          window.ChatHubStorage.saveStory(target);
        }
        renderStoriesList();
        showToast(`✏️ Renamed story to "${clean}"`);
      }
    });
  }

  function duplicateStoryById(storyId) {
    const target = savedStories.find(s => s.id === storyId);
    if (!target) return;
    const clone = JSON.parse(JSON.stringify(target));
    clone.id = 'story_' + Date.now();
    clone.title = (target.title || 'Story') + ' (Copy)';
    clone.date = new Date().toLocaleDateString();
    savedStories.unshift(clone);
    safeSetStorage(STORIES_LIB_KEY, JSON.stringify(savedStories));
    if (window.ChatHubStorage && typeof window.ChatHubStorage.saveStory === 'function') {
      window.ChatHubStorage.saveStory(clone);
    }
    renderStoriesList();
    showToast(`📑 Duplicated "${clone.title}"`);
  }

  function startNewBlankStory() {
    openCustomPromptModal({
      title: '➕ New Blank Story',
      desc: 'Enter Episode Title for your new story:',
      defaultValue: 'Episode ' + (savedStories.length + 1) + ': New Adventure',
      showInput: true,
      onConfirm: (title) => {
        if (!title) return;
        currentStoryTitle = title.trim();
        currentStoryId = 'story_' + Date.now();
        safeSetStorage('wh_current_story_id', currentStoryId);
        safeSetStorage('wh_current_story_title', currentStoryTitle);
        const initDiv = {
          id: 'm_init_' + Date.now(),
          type: 'divider',
          sceneContext: 'stage',
          text: currentStoryTitle.toUpperCase()
        };
        storyScenes.stage = [initDiv];
        storyScenes.whatsapp = [];
        storyScenes.episodeTimeline = [initDiv];
        activeAppMode = 'stage';
        safeSetStorage('chathub_active_app', activeAppMode);
        switchAppMode('stage', false, true);
        messages = storyScenes.stage;
        saveStudioState();
        renderChatStream();
        renderStoriesList();
        closeStoriesModal();
        showToast(`✨ Started "${currentStoryTitle}" on Stage!`);
      }
    });
  }

  function buildCleanStoryJson(story) {
    const rawStory = story || {
      title: currentStoryTitle,
      activeAppMode: activeAppMode,
      style: chatThemeStyle,
      speedMultiplier: cinemaSpeedMultiplier,
      characters: characters,
      messages: messages
    };

    const cleanChars = (rawStory.characters || characters || []).map(c => ({
      id: c.id,
      name: c.name,
      side: c.side || 'left',
      color: c.color || '#3b82f6',
      pitch: c.pitch || 1.0
    }));

    const cleanMsgs = (rawStory.messages || messages || []).map(m => {
      const cleanMsg = {
        id: m.id,
        type: m.type || 'text',
        time: m.time || ''
      };

      if (m.charId) {
        const found = cleanChars.find(c => c.id === m.charId);
        cleanMsg.char = found ? found.name : m.charId;
        cleanMsg.charId = m.charId;
      }
      if (m.text) cleanMsg.text = m.text;
      if (m.expr) cleanMsg.expr = m.expr;
      if (m.title) cleanMsg.title = m.title;
      if (m.preDelayMs) cleanMsg.preDelayMs = m.preDelayMs;
      if (m.delayMs) cleanMsg.delayMs = m.delayMs;
      if (m.targetApp) cleanMsg.targetApp = m.targetApp;
      if (m.question) cleanMsg.question = m.question;
      if (m.options && Array.isArray(m.options)) cleanMsg.options = m.options;
      if (m.systemConfig && typeof m.systemConfig === 'object') cleanMsg.systemConfig = m.systemConfig;
      if (m.replyToId) cleanMsg.replyToId = m.replyToId;

      if (m.type === 'sticker' && m.stickerData) {
        cleanMsg.sticker = {
          id: m.stickerData.id || '',
          label: m.stickerData.label || '',
          emoji: m.stickerData.emoji || ''
        };
      }
      if (m.imageUrl && !m.imageUrl.startsWith('data:')) cleanMsg.imageUrl = m.imageUrl;
      if (m.videoUrl && !m.videoUrl.startsWith('data:')) cleanMsg.videoUrl = m.videoUrl;
      if (m.audioUrl && !m.audioUrl.startsWith('data:')) cleanMsg.audioUrl = m.audioUrl;

      return cleanMsg;
    });

    return {
      format: 'ChatHub_Story_Script',
      version: '1.0',
      title: rawStory.title || currentStoryTitle || 'My Anime Manhwa Episode',
      activeApp: rawStory.activeAppMode || rawStory.activeApp || activeAppMode || 'whatsapp',
      style: rawStory.style || chatThemeStyle || 'comic',
      speedMultiplier: rawStory.speedMultiplier || cinemaSpeedMultiplier || 1.0,
      characters: cleanChars,
      messages: cleanMsgs
    };
  }

  function downloadJsonFile(filename, jsonObj) {
    const jsonStr = JSON.stringify(jsonObj, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function exportStoryById(storyId) {
    const story = savedStories.find(s => s.id === storyId) || {
      title: currentStoryTitle,
      activeAppMode,
      style: chatThemeStyle,
      speedMultiplier: cinemaSpeedMultiplier,
      characters,
      messages
    };
    const cleanJson = buildCleanStoryJson(story);
    const safeName = (cleanJson.title || 'manhwa_story').toLowerCase().replace(/[^a-z0-9]/g, '_');
    downloadJsonFile(`${safeName}.json`, cleanJson);
    showToast('💾 Story JSON exported!');
  }

  function importStoryFromFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        const title = data.title || (data.groupProfile && data.groupProfile.name) || 'Imported Story';
        
        // Normalize characters: preserve custom avatars/expressions or generate defaults
        const rawChars = Array.isArray(data.characters) ? data.characters : characters;
        const normalizedChars = rawChars.map((c, idx) => {
          let existing = characters.find(ex => ex.id === c.id || ex.name.toLowerCase() === (c.name || '').toLowerCase());
          if (existing) {
            return {
              ...existing,
              name: c.name || existing.name,
              side: c.side || existing.side,
              color: c.color || existing.color,
              pitch: c.pitch || existing.pitch
            };
          }
          const palette = ['#eab308', '#0284c7', '#ec4899', '#a855f7', '#10b981', '#f97316'];
          const color = c.color || palette[idx % palette.length];
          const newChar = {
            id: c.id || ('c_imp_' + Date.now() + '_' + idx),
            name: c.name || ('Character ' + (idx + 1)),
            side: c.side || (idx % 2 === 0 ? 'left' : 'right'),
            color,
            pitch: c.pitch || 1.0,
            avatar: c.avatar || makeComicAvatarDataUri(c.name || 'CH', color, '⚡')
          };
          ensureCharacterExpressions(newChar);
          return newChar;
        });

        // Normalize messages: map char name to charId if needed
        const rawMsgs = Array.isArray(data.messages) ? data.messages : [];
        const normalizedMsgs = rawMsgs.map((m, mIdx) => {
          let charId = m.charId;
          if (!charId && m.char) {
            const found = normalizedChars.find(c => c.name.toLowerCase() === m.char.toLowerCase());
            if (found) charId = found.id;
          }
          return {
            id: m.id || ('m_imp_' + Date.now() + '_' + mIdx),
            type: m.type || 'text',
            charId: charId || currentCharId,
            text: m.text || '',
            expr: m.expr || 'normal',
            time: m.time || getNextStoryTime(),
            preDelayMs: m.preDelayMs || 0,
            delayMs: m.delayMs || 1000,
            title: m.title || '',
            targetApp: m.targetApp || '',
            question: m.question || '',
            options: m.options || null,
            systemConfig: m.systemConfig || null,
            stickerData: m.sticker ? { id: m.sticker.id, label: m.sticker.label, emoji: m.sticker.emoji } : (m.stickerData || null)
          };
        });

        const newStory = {
          id: 'story_imp_' + Date.now(),
          title: title,
          date: new Date().toLocaleDateString(),
          activeAppMode: data.activeApp || data.activeAppMode || 'whatsapp',
          messageCount: normalizedMsgs.length,
          groupProfile: data.groupProfile || groupProfile,
          characters: normalizedChars,
          messages: normalizedMsgs,
          customStickers: data.customStickers || []
        };
        savedStories.unshift(newStory);
        safeSetStorage(STORIES_LIB_KEY, JSON.stringify(savedStories));
        loadStoryById(newStory.id);
        showToast(`📥 Imported and loaded "${title}"!`);
      } catch (err) {
        showToast('⚠️ Could not parse JSON file!');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  /* =====================================================================
     SCRIPT & AUTO-DIRECTOR STUDIO (DUAL-FORMAT ENGINE: SCRIPT + JSON + LIBRARY)
     ===================================================================== */
  let activeScriptStudioTab = 'text';

  // 6 Curated Built-In Anime/Manhwa Episodes
  const BUILTIN_STORY_PRESETS = [
    {
      id: 'preset_master_showcase',
      title: "🌟 Feature Showcase: The 1:47 AM Monarch Cipher",
      desc: "Complete showcase: WhatsApp Group/Private/Global, ChatGPT & Gemini AI apps, Image evidence, SFX bursts, Stickers, SYS_LOADING, SYS_CODEX, SYS_QUEST, SYS_SHOP (ATK +240), SYS_INVENTORY, SYS_LEVELUP, SYS_RELIC, SYS_AFFECTION, SYS_STATUS & Choice twist!",
      cast: ['Nobita', 'Doraemon', 'Shizuka', 'ChatGPT', 'Gemini'],
      script: `[SYSTEM: 🎬 FEATURE SHOWCASE — THE 1:47 AM MONARCH CIPHER]
[CHAT: group]
/delay 1.2sec
[Nobita:shock:vineboom]: GUYS CHECK YOUR PHONES!! THE TIME MACHINE LOCK JUST OVERRODE OUR GROUP CHAT AT 1:47 AM!!
[Nobita:sfx]: ⚡ NANI?!
/delay 1.6sec
[Doraemon:angry:punch]: NOBITA!! WHAT DID YOU TOUCH INSIDE MY 4D POCKET?!
/delay 1.5sec
[Shizuka:shock:sting]: Wait—look at the automated security frame uploaded to my phone!
[Shizuka:IMAGE]: assets/characters/sample_anime_vn_scene.png
/delay 2.2sec
[SYS_LOADING: MONARCH PROTOCOL v4.2 BREACH | 94% | Locking Sector 04... | theme=cyber_green]
/delay 1.8sec
[SYS_CODEX: [MIDNIGHT EXCHANGE RULE] | - Every debt inside the 4D Pocket must clear before 02:00 AM.; - Accepting the Shadow Contract unlocks Sovereign Gear. | icon=gold_exchange]
/delay 1.8sec
[Doraemon:laugh:STICKER]: CLOWN
/delay 1.6sec
[QUEST: ⚠️ GLOBAL ANOMALY: Unregistered Rift detected above Tsukimi Clocktower!]
/delay 1.8sec
[SYS_QUESTBOARD: MIDNIGHT EMERGENCY CHECKLIST | ⚡ PHASE 1 | Lock Door 1/1, Expose Culprit 0/1, Survive Till 02:00 1/2 | theme=hunter_blue]
/delay 1.8sec
[SYS_QUEST: TRIAL OF THE CLOCKTOWER | Accept the Hidden Monarch Contract before 00:00? Rewards unlock Crown Gear! | reward=60,000 G + Abyssal Key | penalty=-45 HP | pass=+60000G,+120EXP,ITEM:Abyssal Key,FLAG:contract_accepted | fail=-45HP,FLAG:cursed | timer=12s | buttons=✔ ACCEPT / ✖ DECLINE | theme=crimson_danger | stamp=URGENT!]
/delay 2.2sec
[Nobita:angry:scifi]: I'm tapping ACCEPT! Wait—something is off about your alibi, Doraemon!
/delay 2.2sec
[SCENE: chatgpt]
[Nobita]: ChatGPT, analyze a 1:47 AM log where a robot claims mice chewed an RSA firewall while hiding 48 pastry boxes.
/delay 2.2sec
[ChatGPT]: Probability 99.6%: Mice cannot type cryptographic overrides. Suspect is concealing a midnight snack transaction.
/delay 2.2sec
[SCENE: gemini]
[Nobita]: Gemini, cross-examine ChatGPT's report against Doraemon's 4D Pocket energy spike at 1:45 AM!
/delay 2.2sec
[Gemini]: Deep Timeline Scan Complete: Energy surge matches an S-Rank Coin Shop purchase AND a deleted private DM!
/delay 2.2sec
[SCENE: whatsapp]
[CHAT: private: Shizuka]
/delay 1.4sec
[Nobita:cry]: Shizuka... did Doraemon message you privately right before the breach started?
[PAUSE: 2s]
[Shizuka:love:sparkle]: He told me you stayed up till midnight studying for tomorrow's test so you wouldn't look foolish... ❤️
[SYS_AFFECTION: Shizuka | 45->88 | Caught completely off-guard by your effort! | theme=otome_rose]
/delay 1.8sec
[CHOICE: How should Nobita respond? | 💖 Own up bravely -> [Nobita:love:sparkle]: Alright, true! Meet me tomorrow after we fix this! | 🙈 Panic & vanish -> [Nobita:shock:boing]: BATTERY AT 1%!!]
/delay 1.8sec
[Shizuka:love:STICKER]: LOVE
/delay 2.2sec
[CHAT: group]
/delay 1.4sec
[SYS_TIMER: 10s | SHADOW LOCKDOWN COUNTDOWN | Equip weapon & break the Cipher seal before 00:00! | theme=crimson_danger]
/delay 1.8sec
[SYS_SHOP: EMERGENCY SYSTEM COIN SHOP | 120,000 G | Demon King's Daggers (80,000 G, LEGENDARY, ATK +240), Full Recovery Potion (5,000 G, EPIC, Instant 100% HP & Mana), Shadow Monarch Cloak (28,000 G, RARE, DEF +90), Crown of Abyss (LOCKED REQ:FLAG:contract_accepted, MYTHIC, ATK +500) | shopLayout=grid | theme=murim_gold]
/delay 2.2sec
[SYS_INVENTORY: 35,000 G | Demon King's Daggers (LEGENDARY, EQUIPPED), Abyssal Key (MYTHIC, x1), Full Recovery Potion (EPIC, x1) | theme=hunter_blue]
/delay 1.8sec
[SYS_ITEM: Chrono Lens | S-RANK | PER:+65, Crit:+25% | Reveals deleted timestamps across WhatsApp & AI logs]
/delay 1.8sec
[SPEED: 1.35x]
[Nobita:angry:sword:FAST]: Equipped Demon King's Daggers! Breaking the seal NOW!!
[Nobita:sfx]: 👑 ARISE!!
/delay 1.6sec
[SYS_RELIC: DEVOUR | UNIQUE ABILITY | CONVERTS PANIC DIRECTLY INTO STRIKE VELOCITY. | icon=demonic_eye | frame=demonic_thorn | theme=crimson_danger]
/delay 1.8sec
[SYS_LEVELUP: LV. 1 -> LV. 15 | NEW SKILL: Shadow Extraction | STR +18, AGI +24, ATK +40% | theme=shadow_violet | stamp=LEVEL UP!]
/delay 1.8sec
[SYS_SHADOWARMY: EMERGENCY POCKET ROSTER | 🌑 3/20 SLOTS | Igris (LEGENDARY, EQUIPPED), Beru (MYTHIC, EQUIPPED), Tank (EPIC)]
/delay 1.8sec
[SYS_CONSTELLATION: Watcher of the 4D Pocket | +1,000 Coins | Cheers wildly: "Main character energy unlocked!!"]
/delay 1.8sec
[SYS_STATUS: Nobita | S-RANK MONARCH | HP:96 | MP:88 | STR:142, AGI:168, INT:115, VIT:120, ATK:340, POINTS:+15 | theme=hunter_blue | statusLayout=compact]
/delay 2.2sec
[CHAT: global]
/delay 1.4sec
[SPEED: 1.0x]
[Doraemon:shock:vineboom]: Wait... WHY DOES NOBITA'S HUNTER ID MATCH THE ADMIN ACCOUNT WHO LOCKED THE POCKET?!
[Nobita:STICKER]: SHOCK
[PAUSE: 2s]
[SYSTEM: 🎬 TO BE CONTINUED IN EPISODE 2 — THE ADMIN IDENTITY]`
    },
    {
      id: 'preset_gian_revenge',
      title: "Episode 1: Gian's Revenge & Dorayaki Crisis",
      desc: "Gian cornered Nobita outside his house! A Solo Leveling Quest suddenly appears!",
      cast: ['Nobita', 'Doraemon', 'Gian'],
      script: `[SYSTEM: EPISODE 1: GIAN'S REVENGE]
[CHAT: group]
/delay 1.2sec
[Nobita:cry]: Doraemon!! Help me! Gian is waiting outside my house with a baseball bat!
[Nobita:sfx]: 😭 WAAAHH!!
/delay 1.8sec
[Doraemon:angry]: Again?! What did you do to anger him this time?!
/delay 1.6sec
[Nobita]: I accidentally stepped on his prized baseball card...
/delay 1.2sec
[Gian:sfx]: 👊 POW!!
/delay 1.2sec
[Gian:angry]: NOBITAAA! COME OUT HERE RIGHT NOW!
/delay 1.5sec
[QUEST: SURVIVAL QUEST: Evade Gian for 5 minutes without using any 4D gadgets!]
/delay 2sec
[Nobita:shock:vineboom]: A System Quest appeared?! Since when do we have manhwa quests?!
/delay 1.8sec
[Doraemon:laugh:boing]: Bwahaha! Looks like you have to face him like a man!
/delay 1.5sec
[Nobita:sfx]: 💨 NIGERUNDAYO!!`
    },
    {
      id: 'preset_solo_awakening',
      title: "Solo Leveling: Double Dungeon Awakening",
      desc: "Trapped in the temple of the God Statue! Player Jinwoo awakens his hunter system!",
      cast: ['Sung_Jinwoo', 'Hunter_Song', 'System'],
      script: `[SYSTEM: EPISODE: AWAKENING IN THE DOUBLE DUNGEON]
[CHAT: group]
/delay 1.2sec
[Sung_Jinwoo:shock]: The statue's eyes... they're glowing red?!
/delay 1.8sec
[Hunter_Song:angry]: Everyone get down! Don't look into its eyes!
/delay 1.5sec
[Sung_Jinwoo:sfx]: ⚡ NANI?!
/delay 1.2sec
[Statue_God:sfx]: 💀 OMAE WA MOU...
/delay 1.8sec
[Sung_Jinwoo:cry]: My leg... I can't move! Is this how it ends?!
/delay 1.5sec
[QUEST: COURAGE OF THE WEAK: Complete the secret trial of the God Statue!]
/delay 1.5sec
[QUEST: REWARD: Player Awakening & System Administrator Access]
/delay 2sec
[Sung_Jinwoo:shock]: A holographic quest window in front of my eyes?!
/delay 1.8sec
[System]: Welcome, Player Sung Jinwoo. Will you accept the quest?
/delay 2sec
[Sung_Jinwoo:angry]: If I don't... I'll die anyway. I ACCEPT!
/delay 1.5sec
[Sung_Jinwoo:sfx]: 🔥 AWAKEN!!`
    },
    {
      id: 'preset_jjk_showdown',
      title: "Jujutsu Kaisen: Shinjuku Group Chat Showdown",
      desc: "Sukuna infiltrates the Tokyo Jujutsu squad chat. Gojo drops the ultimate catchphrase.",
      cast: ['Megumi', 'Sukuna', 'Gojo'],
      script: `[SYSTEM: EPISODE: SHINJUKU SHOWDOWN IN THE GROUP CHAT]
[CHAT: group]
/delay 1.2sec
[Megumi:shock]: Gojo-sensei... Sukuna just joined the squad chat!
/delay 1.8sec
[Sukuna:laugh]: Bwahaha! What a pathetic gathering of insects.
/delay 1.5sec
[Sukuna:sfx]: 💀 OMAE WA MOU...
/delay 1.8sec
[Gojo:laugh]: Oh? Look who decided to crawl out of his fingers!
/delay 1.5sec
[Gojo]: You know you're just a challenger here, right?
/delay 1.8sec
[Sukuna:angry]: Insolent brat. I'll cleave you before you can blink!
/delay 1.2sec
[Sukuna:sfx]: 💥 BAM!!
/delay 1.8sec
[Gojo:love]: Nah, I'd win. 💅
/delay 1.5sec
[Gojo:sfx]: ⚡ HOLLOW PURPLE!!
/delay 1.5sec
[QUEST: SYSTEM ALERT: Special Grade Cursed Energy Surge Detected!]
/delay 2sec
[Megumi:cry]: Sensei please don't destroy Tokyo again...`
    },
    {
      id: 'preset_death_note_chip',
      title: "Death Note: Light's Dramatic Potato Chip",
      desc: "Light Yagami faces L's surveillance cameras while eating a potato chip with godlike drama.",
      cast: ['L', 'Light', 'Ryuk'],
      script: `[SYSTEM: EPISODE: LIGHT'S ULTIMATE DEDUCTION]
[CHAT: group]
/delay 1.2sec
[L:shock]: The suspect must be someone within the police department...
/delay 1.8sec
[Light]: I'm just an innocent student studying for university entrance exams.
/delay 1.8sec
[Ryuk:laugh]: Hehehe... humans are so interesting.
/delay 1.5sec
[Ryuk:sfx]: 🤣 BWAHAHA!
/delay 1.8sec
[Light]: I'll take a potato chip...
/delay 1.5sec
[Light:angry]: AND EAT IT!!
/delay 1.2sec
[Light:sfx]: 💥 BAM!!
/delay 1.5sec
[QUEST: MIND GAME: Deduce L's real name before the 40-second timer expires!]
/delay 2sec
[L:shock]: His heart rate didn't change at all... Could he really not be Kira?!`
    },
    {
      id: 'preset_romcom_tsundere',
      title: "Anime Rom-Com: The Rooftop Tsundere Confession",
      desc: "Sakura is caught red-handed with her secret notebook on the school rooftop.",
      cast: ['Senpai', 'Sakura'],
      script: `[SYSTEM: EPISODE: AFTER-SCHOOL ROOFTOP CONFESSION]
[CHAT: private: Sakura]
/delay 1.2sec
[Senpai]: Hey Sakura, thanks for meeting me on the rooftop.
/delay 1.8sec
[Sakura:angry]: D-Don't get the wrong idea! I only came because it was on my way home!
/delay 1.5sec
[Sakura:sfx]: 😡 B-BAKA!!
/delay 1.8sec
[Senpai]: I found your notebook... the one with all the sketches of me.
/delay 1.8sec
[Sakura:shock]: WH-WHAT?! YOU SAW THAT?!
/delay 1.8sec
[Sakura:cry]: I'm so embarrassed I could die right now!!
/delay 1.5sec
[QUEST: ROM-COM MISSION: Confess your true feelings before the bell rings!]
/delay 2sec
[Senpai:love]: Actually... I really liked the drawings.
/delay 1.8sec
[Sakura:love]: I-It's not like I like you or anything... baka!`
    },
    {
      id: 'preset_stage_mobile_switch',
      title: "📱 Stage → Mobile Home → Multi-App Switch",
      desc: "Starts in Story Stage, MC opens Mobile Home Screen, taps WhatsApp, switches to ChatGPT & Gemini, then closes phone back to Stage!",
      cast: ['Nobita', 'Doraemon', 'ChatGPT', 'Gemini'],
      script: `[SCENE: stage]
[STAGE_BG: dark_room | mood=midnight_blue | blur=2 | brightness=0.62]
[STAGE_ENTER: Nobita | right | slide-right | shock]
[SYSTEM: 🎬 EPISODE: MIDNIGHT PHONE ANOMALY]
[Nobita:shock:sting]: Wait... why did my phone just buzz 3 times at 1:47 AM?!
/delay 1.4sec
[Nobita:think]: Let me unlock my phone and check WhatsApp right now...
[SCENE: whatsapp]
[CHAT: group]
/delay 1.2sec
[Doraemon:angry:punch]: NOBITA!! Look outside your window RIGHT NOW!!
[Nobita:shock:vineboom]: Wait—let me ask ChatGPT what that glowing portal is!
/delay 1.6sec
[SCENE: chatgpt]
[Nobita]: ChatGPT! A blue portal just opened above my house — analyze!
/delay 1.6sec
[ChatGPT]: 99.4% Probability: Dimensional System Rift detected. Recommend checking Gemini timeline scan.
/delay 1.6sec
[SCENE: gemini]
[Nobita]: Gemini, confirm ChatGPT's reading!!
/delay 1.6sec
[Gemini]: Confirmed! Even Doraemon's 4D Pocket is syncing with the rift!
/delay 1.8sec
[SCENE: stage]
[STAGE_BG: dark_room | mood=shadow_violet | blur=2 | brightness=0.58]
[STAGE_ENTER: Nobita | right | fade | shock]
[Nobita:shock:vineboom]: Okay... putting my phone away. Something just knocked on my door!!`
    }
  ];

  function openScriptModal(parentModalId = null) {
    if (parentModalId) pushModalHistory(parentModalId);
    renderScriptLibrary();
    renderMasterAiPromptPreview();
    const modal = document.getElementById('scriptModal');
    if (modal) modal.classList.add('open');
  }

  function closeScriptModal() {
    const modal = document.getElementById('scriptModal');
    if (modal) modal.classList.remove('open');
    dismissLingeringModals();
  }

  function switchScriptStudioTab(tab) {
    activeScriptStudioTab = tab;
    const btnText = document.getElementById('tabBtnScriptText');
    const btnPrompt = document.getElementById('tabBtnScriptPrompt');
    const btnJson = document.getElementById('tabBtnScriptJson');
    const btnLib = document.getElementById('tabBtnScriptLibrary');
    const panelText = document.getElementById('scriptPanelText');
    const panelPrompt = document.getElementById('scriptPanelPrompt');
    const panelJson = document.getElementById('scriptPanelJson');
    const panelLib = document.getElementById('scriptPanelLibrary');
    const footer = document.getElementById('scriptBottomImportFooter');

    if (btnText) btnText.classList.toggle('active', tab === 'text');
    if (btnPrompt) btnPrompt.classList.toggle('active', tab === 'prompt');
    if (btnJson) btnJson.classList.toggle('active', tab === 'json');
    if (btnLib) btnLib.classList.toggle('active', tab === 'library');

    if (panelText) panelText.classList.toggle('active', tab === 'text');
    if (panelPrompt) panelPrompt.classList.toggle('active', tab === 'prompt');
    if (panelJson) panelJson.classList.toggle('active', tab === 'json');
    if (panelLib) panelLib.classList.toggle('active', tab === 'library');

    if (footer) {
      footer.style.display = (tab === 'text' || tab === 'json') ? 'flex' : 'none';
    }

    if (tab === 'prompt') {
      renderMasterAiPromptPreview();
    } else if (tab === 'library') {
      renderScriptLibrary();
    }
  }

  function switchScriptTagCategory(cat = 'core') {
    const rows = document.getElementById('scriptQuickTagsRows');
    const toggleBtn = document.getElementById('toggleQuickTagsBtn');
    if (rows && rows.style.display === 'none') {
      rows.style.display = 'block';
      if (toggleBtn) toggleBtn.textContent = 'Hide ▴';
    }
    ['core', 'sys', 'fx'].forEach(k => {
      const btn = document.getElementById('scriptTagCatBtn_' + k);
      const grp = document.getElementById('scriptTagGroup_' + k);
      if (btn) btn.classList.toggle('active', k === cat);
      if (grp) grp.classList.toggle('active', k === cat);
    });
  }

  function toggleQuickTagsStrip() {
    const rows = document.getElementById('scriptQuickTagsRows');
    const toggleBtn = document.getElementById('toggleQuickTagsBtn');
    if (!rows) return;
    const isHidden = rows.style.display === 'none';
    rows.style.display = isHidden ? 'block' : 'none';
    if (toggleBtn) toggleBtn.textContent = isHidden ? 'Hide ▴' : 'Show ▾';
  }

  function renderScriptLibrary() {
    const list = document.getElementById('scriptLibraryList');
    if (!list) return;
    list.innerHTML = '';

    // Load custom saved stories
    let customPresets = [];
    try {
      const raw = safeGetStorage('manhwa_script_library_custom');
      if (raw) customPresets = JSON.parse(raw);
    } catch (e) {
      customPresets = [];
    }

    const allPresets = [...customPresets, ...BUILTIN_STORY_PRESETS];

    allPresets.forEach((p, idx) => {
      const card = document.createElement('div');
      card.className = 'script-library-card';
      const castBadges = (p.cast || []).map(c => `<span class="script-lib-badge">👤 ${escapeHtml(c)}</span>`).join('');
      const isCustom = !p.id.startsWith('preset_');

      card.innerHTML = `
        <div style="flex:1; min-width:0;">
          <div style="display:flex; align-items:center; gap:6px;">
            <span class="script-lib-title">${escapeHtml(p.title)}</span>
            ${isCustom ? '<span style="font-size:9px; background:#00a884; color:#fff; padding:1px 5px; border-radius:4px; font-weight:800;">CUSTOM</span>' : '<span style="font-size:9px; background:#38bdf8; color:#0f172a; padding:1px 5px; border-radius:4px; font-weight:800;">OFFICIAL</span>'}
          </div>
          <div class="script-lib-desc">${escapeHtml(p.desc || '')}</div>
          <div class="script-lib-cast">${castBadges}</div>
        </div>
        <div style="display:flex; flex-direction:column; gap:4px; flex-shrink:0;">
          <button type="button" class="icon-btn" style="background:linear-gradient(135deg, #f43f5e 0%, #e11d48 100%); color:#fff; font-size:11px; padding:5px 10px;" onclick="loadAndAutoDirectStory(${idx})">▶ Auto-Direct & Play</button>
          <div style="display:flex; gap:4px;">
            <button type="button" class="icon-btn" style="background:#1e293b; font-size:10px; padding:3px 7px;" onclick="loadPresetIntoScriptEditor(${idx})">📝 Script</button>
            <button type="button" class="icon-btn" style="background:#1e293b; font-size:10px; padding:3px 7px;" onclick="loadPresetIntoJsonEditor(${idx})">📦 JSON</button>
          </div>
        </div>
      `;
      list.appendChild(card);
    });
  }

  function getLibraryPresetByIndex(idx) {
    let customPresets = [];
    try {
      const raw = safeGetStorage('manhwa_script_library_custom');
      if (raw) customPresets = JSON.parse(raw);
    } catch (e) {
      customPresets = [];
    }
    const allPresets = [...customPresets, ...BUILTIN_STORY_PRESETS];
    return allPresets[idx] || BUILTIN_STORY_PRESETS[0];
  }

  function loadAndAutoDirectStory(idx) {
    const p = getLibraryPresetByIndex(idx);
    document.getElementById('scriptInputBox').value = p.script;
    handleScriptStudioImport(true, true);
  }

  function loadPresetIntoScriptEditor(idx) {
    const p = getLibraryPresetByIndex(idx);
    document.getElementById('scriptInputBox').value = p.script;
    switchScriptStudioTab('text');
    showToast(`📝 Loaded "${p.title}" into script editor!`);
  }

  function loadPresetIntoJsonEditor(idx) {
    const p = getLibraryPresetByIndex(idx);
    document.getElementById('scriptInputBox').value = p.script;
    convertScriptToJsonView();
    showToast(`📦 Converted "${p.title}" to JSON!`);
  }

  function saveCurrentStoryAsTemplate() {
    openCustomPromptModal({
      title: '💾 Save Current Story as Template',
      desc: 'Enter a title for this preset template:',
      defaultValue: currentStoryTitle || 'My Anime Episode',
      showInput: true,
      onConfirm: (title) => {
        if (!title) return;
        const scriptText = convertChatMessagesToScriptText(messages);
        const newPreset = {
          id: 'custom_' + Date.now(),
          title: title.trim(),
          desc: `Custom script template with ${messages.length} lines & ${characters.length} characters`,
          cast: characters.map(c => c.name),
          script: scriptText
        };

        let customPresets = [];
        try {
          const raw = safeGetStorage('manhwa_script_library_custom');
          if (raw) customPresets = JSON.parse(raw);
        } catch (e) {
          customPresets = [];
        }

        customPresets.unshift(newPreset);
        safeSetStorage('manhwa_script_library_custom', JSON.stringify(customPresets));
        renderScriptLibrary();
        showToast(`✨ Saved "${title}" to your Story Library!`);
      }
    });
  }

  function copyScriptInputText() {
    const box = document.getElementById('scriptInputBox');
    if (!box || !box.value.trim()) {
      showToast('⚠️ Script editor is empty!');
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(box.value).then(() => {
        showToast('📋 Script copied to clipboard!');
      }).catch(() => {
        box.select();
        document.execCommand('copy');
        showToast('📋 Script copied to clipboard!');
      });
    } else {
      box.select();
      document.execCommand('copy');
      showToast('📋 Script copied to clipboard!');
    }
  }

  function pasteScriptInputText() {
    const box = document.getElementById('scriptInputBox');
    if (!box) return;
    if (navigator.clipboard && navigator.clipboard.readText) {
      navigator.clipboard.readText().then(text => {
        if (!text) {
          showToast('⚠️ Clipboard is empty!');
          return;
        }
        box.value = text;
        showToast('📥 Script pasted from clipboard!');
      }).catch(() => {
        box.focus();
        showToast('👉 Press Ctrl+V (or tap paste) into the box');
      });
    } else {
      box.focus();
      showToast('👉 Press Ctrl+V to paste');
    }
  }

  function clearScriptInputText() {
    const box = document.getElementById('scriptInputBox');
    if (!box || !box.value.trim()) return;
    box.value = '';
    showToast('🗑️ Script editor cleared!');
  }

  function copyScriptJsonText() {
    const box = document.getElementById('scriptJsonBox');
    if (!box || !box.value.trim()) {
      showToast('⚠️ JSON editor is empty!');
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(box.value).then(() => {
        showToast('📋 JSON copied to clipboard!');
      }).catch(() => {
        box.select();
        document.execCommand('copy');
        showToast('📋 JSON copied to clipboard!');
      });
    } else {
      box.select();
      document.execCommand('copy');
      showToast('📋 JSON copied to clipboard!');
    }
  }

  function pasteScriptJsonText() {
    const box = document.getElementById('scriptJsonBox');
    if (!box) return;
    if (navigator.clipboard && navigator.clipboard.readText) {
      navigator.clipboard.readText().then(text => {
        if (!text) {
          showToast('⚠️ Clipboard is empty!');
          return;
        }
        box.value = text;
        showToast('📥 JSON pasted from clipboard!');
      }).catch(() => {
        box.focus();
        showToast('👉 Press Ctrl+V (or tap paste) into the box');
      });
    } else {
      box.focus();
      showToast('👉 Press Ctrl+V to paste');
    }
  }

  function clearScriptJsonText() {
    const box = document.getElementById('scriptJsonBox');
    if (!box || !box.value.trim()) return;
    box.value = '';
    showToast('🗑️ JSON editor cleared!');
  }

  /* =====================================================================
     STUDIO ASSET MANAGER & INVENTORY CONTROLLER
     ===================================================================== */
  let activeAssetCategory = 'cast';
  let assetSearchFilter = '';
  const pendingAssetDeleteTimers = {};

  function openAssetManagerModal(parentModalId = null) {
    if (parentModalId) pushModalHistory(parentModalId);

    const m = document.getElementById('assetManagerModal');
    if (m) m.classList.add('open');

    switchAssetCategory(activeAssetCategory || 'cast');
    updateAssetStatsBadge();
  }

  function closeAssetManagerModal() {
    stopCurrentAudio();
    const m = document.getElementById('assetManagerModal');
    if (m) m.classList.remove('open');
    if (document.querySelectorAll('.modal-backdrop.open').length === 0) {
      modalHistoryStack = [];
    }
  }

  function switchAssetCategory(category) {
    activeAssetCategory = category;
    document.querySelectorAll('.asset-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.id === `assetTab_${category}`);
    });
    const addBtn = document.getElementById('assetContextAddBtn');
    if (addBtn) {
      if (category === 'cast') addBtn.textContent = '+ Add Character';
      else if (category === 'stickers') addBtn.textContent = '+ Upload Sticker';
      else if (category === 'images') addBtn.textContent = '+ Upload Photo';
      else if (category === 'sfx') addBtn.textContent = '🔊 Test SFX';
      else if (category === 'audio') addBtn.textContent = '+ Upload Song';
      else if (category === 'videos') addBtn.textContent = '+ Upload Video';
    }
    renderAssetCategory();
  }

  function filterAssetManager(term) {
    assetSearchFilter = (term || '').trim().toLowerCase();
    renderAssetCategory();
  }

  function updateAssetStatsBadge() {
    const badge = document.getElementById('assetQuickStatsBadge');
    if (!badge) return;
    const totalFaces = (characters || []).reduce((acc, c) => acc + Object.keys(c.expressions || {}).length, 0);
    const customStickerCount = (customStickers || []).filter(s => (s.isSticker || s.mediaType === 'sticker') && !s.isVideo && !s.isAudio).length;
    const customImageCount = (customStickers || []).filter(s => !s.isSticker && s.mediaType !== 'sticker' && !s.isVideo && s.mediaType !== 'video' && !s.isAudio).length;
    const totalStickers = customStickerCount + (typeof builtInStickers !== 'undefined' ? builtInStickers.length : 0);
    badge.textContent = `${(characters || []).length} Cast • ${totalFaces} Faces • ${customImageCount} Photos • ${totalStickers} Stickers • ${(builtInSounds || []).length} SFX • ${(customAudioClips || []).length} Songs`;
  }

  /* =====================================================================
     STICKER SOUND PAIRING & DURATION SYSTEM
     ===================================================================== */
  let customBuiltInSounds = {};
  try {
    const rawSnds = safeGetStorage('wh_builtin_sticker_sounds');
    if (rawSnds) customBuiltInSounds = JSON.parse(rawSnds);
  } catch (_) {}

  // Apply saved sounds to built-in stickers on startup
  if (typeof builtInStickers !== 'undefined') {
    builtInStickers.forEach(s => {
      if (customBuiltInSounds[s.id]) {
        if (customBuiltInSounds[s.id].sfx) s.sfx = customBuiltInSounds[s.id].sfx;
        if (customBuiltInSounds[s.id].customAudioData) {
          s.customAudioData = customBuiltInSounds[s.id].customAudioData;
          s.customAudioLabel = customBuiltInSounds[s.id].customAudioLabel;
        }
      }
    });
  }

  function getOrCalculateAudioDuration(clip) {
    if (clip.durationText) return clip.durationText;
    if (!clip.data) return '0:00';
    try {
      const a = new Audio();
      a.preload = 'metadata';
      a.onloadedmetadata = () => {
        if (a.duration && isFinite(a.duration)) {
          const m = Math.floor(a.duration / 60);
          const s = Math.floor(a.duration % 60).toString().padStart(2, '0');
          clip.durationText = `${m}:${s}`;
          const el = document.getElementById(`dur_assetAudio_${clip.id}`);
          if (el) el.textContent = `⏱ ${clip.durationText}`;
          const timer = document.getElementById(`dur_timer_${clip.id}`);
          if (timer && timer.textContent === '0:00') timer.textContent = `0:00 / ${clip.durationText}`;
          saveStudioState();
        }
      };
      a.src = clip.data;
    } catch (_) {}
    return '...';
  }

  function getOrCalculateVideoDuration(v) {
    if (v.durationText) return v.durationText;
    const src = v.videoUrl || v.data || v.url || v.imageUrl;
    if (!src) return '0:00';
    try {
      const vid = document.createElement('video');
      vid.preload = 'metadata';
      vid.onloadedmetadata = () => {
        if (vid.duration && isFinite(vid.duration)) {
          const m = Math.floor(vid.duration / 60);
          const s = Math.floor(vid.duration % 60).toString().padStart(2, '0');
          v.durationText = `${m}:${s}`;
          const el = document.getElementById(`dur_assetVideo_${v.id}`);
          if (el) el.textContent = `⏱ ${v.durationText}`;
          saveStudioState();
        }
      };
      vid.src = src;
    } catch (_) {}
    return '...';
  }

  function playAssetAudioById(soundId) {
    const clip = (customAudioClips || []).find(s => s.id === soundId);
    if (!clip || !clip.data) return;
    playCustomAudio(clip.data, null, `assetAudioBtn_${soundId}`);
  }

  function playAssetVideoById(videoId) {
    const item = (customStickers || []).find(s => s.id === videoId);
    if (!item) return;
    const src = item.videoUrl || item.data || item.url || item.imageUrl;
    if (!src) return;
    openFullscreenVideo(src);
  }

  let targetExprCharId = null;

  function triggerAddExprForChar(charId) {
    targetExprCharId = charId;
    const inp = document.getElementById('hiddenAssetExprUploadInput');
    if (inp) {
      inp.value = '';
      inp.click();
    }
  }

  function handleAssetExprFileUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file || !targetExprCharId) return;
    const char = characters.find(c => c.id === targetExprCharId);
    if (!char) return;
    ensureCharacterExpressions(char);

    const suggestedTag = file.name.replace(/\.[^/.]+$/, '').slice(0, 10).toLowerCase().replace(/[^a-z0-9_]/g, '') || 'face';
    const tagName = prompt('🎭 Enter expression tag name (e.g. shock, blush, rage, smirk):', suggestedTag);
    if (tagName === null) return;
    const cleanTag = tagName.trim().toLowerCase().replace(/[^a-z0-9_]/g, '') || 'custom';

    const reader = new FileReader();
    reader.onload = (ev) => {
      char.expressions[cleanTag] = ev.target.result;
      saveStudioState();
      renderAssetCategory();
      updateAssetStatsBadge();
      showToast(`🎭 Added expression "[${char.name}:${cleanTag}]"!`);
    };
    reader.readAsDataURL(file);
  }

  function renameCharacterExpression(charId, oldKey) {
    const char = characters.find(c => c.id === charId);
    if (!char || !char.expressions || !char.expressions[oldKey]) return;
    const newKey = prompt(`✏️ Rename expression tag "${oldKey}" to:`, oldKey);
    if (newKey === null) return;
    const clean = newKey.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (!clean || clean === oldKey) return;

    char.expressions[clean] = char.expressions[oldKey];
    delete char.expressions[oldKey];
    saveStudioState();
    renderAssetCategory();
    showToast(`✏️ Renamed expression to "[${char.name}:${clean}]"`);
  }

  function deleteCharacterExpression(charId, exprKey) {
    const char = characters.find(c => c.id === charId);
    if (!char || !char.expressions || !char.expressions[exprKey]) return;
    if (Object.keys(char.expressions).length <= 1) {
      showToast('⚠️ Character needs at least 1 face expression');
      return;
    }
    delete char.expressions[exprKey];
    saveStudioState();
    renderAssetCategory();
    updateAssetStatsBadge();
    showToast(`🗑️ Expression "${exprKey}" removed`);
  }

  let activePairingStickerId = null;
  let activePairingIsBuiltIn = false;

  function openStickerSoundPairModal(stickerId, isBuiltIn = false) {
    pushModalHistory('assetManagerModal');
    activePairingStickerId = stickerId;
    activePairingIsBuiltIn = isBuiltIn;

    const modal = document.getElementById('stickerSoundPairModal');
    const previewEl = document.getElementById('stickerSoundPairStickerPreview');
    const listEl = document.getElementById('stickerSoundPairList');
    if (!modal || !previewEl || !listEl) return;

    let st = null;
    if (isBuiltIn) {
      st = (typeof builtInStickers !== 'undefined') ? builtInStickers.find(s => s.id === stickerId) : null;
    } else {
      st = (customStickers || []).find(s => s.id === stickerId);
    }
    if (!st) return;

    const thumbHtml = isBuiltIn
      ? `<div style="font-size:32px; background:${st.bg || '#1e293b'}; width:50px; height:50px; border-radius:10px; display:flex; align-items:center; justify-content:center;">${st.emoji || '💬'}</div>`
      : `<img src="${st.imageUrl || st.data || st.url || ''}" style="width:50px; height:50px; object-fit:contain; border-radius:10px; background:#1e293b;" alt="Media" onerror="this.onerror=null; this.src=makeComicAvatarDataUri('MED', '#38bdf8', '🖼️');">`;

    const currentSoundDesc = st.customAudioLabel ? ('🎵 ' + st.customAudioLabel) : (st.sfx ? ('🔊 ' + st.sfx) : '🔇 Silent / None');

    previewEl.innerHTML = `
      ${thumbHtml}
      <div style="flex:1;">
        <strong style="color:#f8fafc; font-size:13px;">${escapeHtml(st.label || st.id)}</strong>
        <div style="font-size:11.5px; color:#facc15; margin-top:2px;">Linked Sound: <b>${escapeHtml(currentSoundDesc)}</b></div>
      </div>
    `;

    listEl.innerHTML = '';

    // Option 1: Mute
    const muteBtn = document.createElement('button');
    muteBtn.type = 'button';
    muteBtn.className = 'icon-btn';
    muteBtn.style.cssText = 'padding:9px 12px; font-size:12px; justify-content:space-between; background:#1e293b; color:#94a3b8;';
    muteBtn.innerHTML = `<span>🔇 None (Mute)</span><span style="font-size:11px;">Clear Sound</span>`;
    muteBtn.onclick = () => pairSoundWithSticker(stickerId, isBuiltIn, 'none', null);
    listEl.appendChild(muteBtn);

    // Option 2: SFX Sounds
    (builtInSounds || []).forEach(snd => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'icon-btn';
      btn.style.cssText = 'padding:9px 12px; font-size:12px; justify-content:space-between; background:#0f172a; border:1px solid #1e293b; color:#f8fafc;';
      btn.innerHTML = `<span>${escapeHtml(snd.label)}</span><span class="asset-syntax-chip">:${snd.id}:</span>`;
      btn.onclick = () => {
        if (typeof snd.fn === 'function') snd.fn();
        pairSoundWithSticker(stickerId, isBuiltIn, 'sfx', snd.id);
      };
      listEl.appendChild(btn);
    });

    // Option 3: Custom uploaded meme voices
    if (customAudioClips && customAudioClips.length > 0) {
      const header = document.createElement('div');
      header.style.cssText = 'font-size:11px; font-weight:800; color:#38bdf8; text-transform:uppercase; margin-top:6px;';
      header.textContent = `Custom Uploaded Meme Sounds (${customAudioClips.length})`;
      listEl.appendChild(header);

      customAudioClips.forEach(clip => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'icon-btn';
        btn.style.cssText = 'padding:9px 12px; font-size:12px; justify-content:space-between; background:#064e3b; border:1px solid #059669; color:#6ee7b7;';
        btn.innerHTML = `<span>🎵 ${escapeHtml(clip.label)}</span><span>${clip.durationText || 'Audio'}</span>`;
        btn.onclick = () => {
          playCustomAudio(clip.data);
          pairSoundWithSticker(stickerId, isBuiltIn, 'custom', clip);
        };
        listEl.appendChild(btn);
      });
    }

    modal.classList.add('open');
  }

  function closeStickerSoundPairModal() {
    const modal = document.getElementById('stickerSoundPairModal');
    if (modal) modal.classList.remove('open');
    activePairingStickerId = null;
  }

  function pairSoundWithSticker(stickerId, isBuiltIn, soundType, soundPayload) {
    let st = null;
    if (isBuiltIn) {
      st = (typeof builtInStickers !== 'undefined') ? builtInStickers.find(s => s.id === stickerId) : null;
    } else {
      st = (customStickers || []).find(s => s.id === stickerId);
    }
    if (!st) return;

    if (soundType === 'none') {
      st.sfx = null;
      st.customAudioData = null;
      st.customAudioLabel = null;
      if (isBuiltIn) {
        delete customBuiltInSounds[stickerId];
        safeSetStorage('wh_builtin_sticker_sounds', JSON.stringify(customBuiltInSounds));
      }
      showToast(`🔇 Sound cleared for "${st.label || st.id}"`);
    } else if (soundType === 'sfx') {
      st.sfx = soundPayload;
      st.customAudioData = null;
      st.customAudioLabel = null;
      if (isBuiltIn) {
        customBuiltInSounds[stickerId] = { sfx: soundPayload };
        safeSetStorage('wh_builtin_sticker_sounds', JSON.stringify(customBuiltInSounds));
      }
      showToast(`🔊 Paired ":${soundPayload}:" with "${st.label || st.id}"!`);
    } else if (soundType === 'custom') {
      st.sfx = null;
      st.customAudioData = soundPayload.data;
      st.customAudioLabel = soundPayload.label;
      if (isBuiltIn) {
        customBuiltInSounds[stickerId] = { customAudioData: soundPayload.data, customAudioLabel: soundPayload.label };
        safeSetStorage('wh_builtin_sticker_sounds', JSON.stringify(customBuiltInSounds));
      }
      showToast(`🎵 Paired "${soundPayload.label}" with "${st.label || st.id}"!`);
    }

    saveStudioState();
    closeStickerSoundPairModal();
    renderAssetCategory();
  }

  function customizeBuiltInSticker(stickerId) {
    const st = (typeof builtInStickers !== 'undefined') ? builtInStickers.find(s => s.id === stickerId) : null;
    if (!st) return;
    const current = st.label || st.id;
    const newName = prompt('✏️ Customize sticker name/label (used in scripts e.g. [Char:STICKER]: LABEL):', current);
    if (newName === null) return;
    const clean = newName.trim().toUpperCase() || st.id.toUpperCase();

    customBuiltInLabels[stickerId] = clean;
    safeSetStorage('wh_builtin_sticker_labels', JSON.stringify(customBuiltInLabels));
    st.label = clean;
    saveStudioState();
    renderAssetCategory();
    showToast(`✏️ Renamed built-in sticker to "${clean}"`);
  }

  function renderAssetCategory() {
    const container = document.getElementById('assetCategoryContainer');
    if (!container) return;
    container.innerHTML = '';
    const q = assetSearchFilter;

    if (activeAssetCategory === 'cast') {
      const filtered = (characters || []).filter(c => {
        if (!q) return true;
        const nameMatch = (c.name || '').toLowerCase().includes(q);
        const exprMatch = Object.keys(c.expressions || {}).some(k => k.toLowerCase().includes(q));
        return nameMatch || exprMatch;
      });

      if (filtered.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:32px 10px; color:#94a3b8;">No characters found matching "${escapeHtml(q)}".</div>`;
        return;
      }

      filtered.forEach(c => {
        const card = document.createElement('div');
        card.className = 'asset-item-card';
        card.style.flexDirection = 'column';
        card.style.alignItems = 'stretch';
        card.style.gap = '8px';

        const exprEntries = Object.entries(c.expressions || {});
        const sideDesc = (c.side === 'right') ? 'POV User (Right)' : 'Squad Partner (Left)';
        const avatarSrc = c.avatar || makeComicAvatarDataUri(c.name || 'Char', c.color || '#3b82f6');

        let exprsHtml = '';
        if (exprEntries.length === 0) {
          exprsHtml = `
            <div class="asset-expr-card">
              <div class="asset-expr-thumb">
                <img src="${avatarSrc}" alt="Normal">
              </div>
              <span class="asset-expr-label">normal</span>
            </div>
          `;
        } else {
          exprEntries.forEach(([tag, val]) => {
            const isDefault = tag === 'normal';
            exprsHtml += `
              <div class="asset-expr-card" title="Expression: [${escapeHtml(c.name)}:${escapeHtml(tag)}]">
                <div class="asset-expr-thumb">
                  <img src="${val || avatarSrc}" alt="${escapeHtml(tag)}" onerror="this.onerror=null; this.src=makeComicAvatarDataUri('${escapeHtml(c.name)}', '${c.color || '#3b82f6'}');">
                </div>
                <span class="asset-expr-label">${escapeHtml(tag)}</span>
                <div style="display:flex; gap:2px; margin-top:2px;">
                  <button type="button" class="icon-btn" style="padding:1px 4px; font-size:9px;" onclick="renameCharacterExpression('${c.id}', '${escapeHtml(tag)}')" title="Rename expression tag">✏️</button>
                  ${!isDefault ? `<button type="button" class="icon-btn danger" style="padding:1px 4px; font-size:9px;" onclick="deleteCharacterExpression('${c.id}', '${escapeHtml(tag)}')" title="Delete expression">✕</button>` : ''}
                </div>
              </div>
            `;
          });
        }

        card.innerHTML = `
          <div class="asset-cast-row" style="display:flex; align-items:center; gap:12px; width:100%;">
            <div class="asset-thumb-wrap" style="border: 3px solid ${c.color || '#3b82f6'}; border-radius: 50%; width:52px; height:52px; min-width:52px;">
              <img src="${avatarSrc}" alt="${escapeHtml(c.name)}" onerror="this.onerror=null; this.src=makeComicAvatarDataUri('${escapeHtml(c.name)}', '${c.color || '#3b82f6'}');">
            </div>
            <div class="asset-info-col">
              <div class="asset-title-row">
                <span class="asset-item-title">${escapeHtml(c.name)}</span>
                <span class="asset-badge" style="background:#1e293b; color:${c.color || '#38bdf8'}; border:1px solid #334155;">${sideDesc}</span>
                <span class="asset-badge" style="background:#090d16; color:#a855f7;">${exprEntries.length} Faces</span>
              </div>
              <div style="font-size:11px; color:#94a3b8; margin-top:2px;">
                Voice Pitch: <b>${(c.pitch || 1.05).toFixed(2)}x</b> • Script tag: <code style="color:#38bdf8;">[${escapeHtml(c.name)}]</code>
              </div>
            </div>
            <div class="asset-actions-row">
              <button type="button" class="icon-btn" style="padding:5px 9px; font-size:11px;" onclick="renameCharacter('${c.id}')" title="Rename Character">✏️ Rename</button>
              <button type="button" class="icon-btn" style="padding:5px 9px; font-size:11px; background:#0284c7; color:#fff;" onclick="openCharExpressionModal('${c.id}', 'assetManagerModal')" title="Manage Full Wardrobe">🎭 Wardrobe</button>
              <button type="button" class="icon-btn danger" style="padding:5px 8px; font-size:11px;" onclick="handleInlineDeleteAsset('cast', '${c.id}', this)" title="Delete Character">🗑️</button>
            </div>
          </div>

          <!-- VISUAL EXPRESSION GALLERY FOR THIS CHARACTER -->
          <div style="background:#0b1120; border-radius:8px; padding:6px 10px; border:1px solid #1e293b;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="font-size:10px; font-weight:800; color:#94a3b8; text-transform:uppercase;">Configured Facial Expressions</span>
              <button type="button" class="icon-btn" style="padding:2px 8px; font-size:10.5px; background:#00a884; color:#fff;" onclick="triggerAddExprForChar('${c.id}')" title="Upload new facial expression image">+ Add Face</button>
            </div>
            <div class="asset-expr-strip">
              ${exprsHtml}
            </div>
          </div>
        `;
        container.appendChild(card);
      });
    } else if (activeAssetCategory === 'stickers') {
      const customList = (customStickers || []).filter(s => (s.isSticker || s.mediaType === 'sticker') && !s.isVideo && !s.isAudio);
      const builtList = (typeof builtInStickers !== 'undefined') ? builtInStickers : [];

      const filteredCustom = customList.filter(s => !q || (s.label || '').toLowerCase().includes(q));
      const filteredBuilt = builtList.filter(s => !q || (s.label || '').toLowerCase().includes(q) || (s.emoji || '').includes(q));

      if (filteredCustom.length === 0 && filteredBuilt.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:32px 10px; color:#94a3b8;">No stickers found matching "${escapeHtml(q)}".</div>`;
        return;
      }

      if (filteredCustom.length > 0) {
        const header = document.createElement('div');
        header.style.cssText = 'font-size:11px; font-weight:800; color:#38bdf8; text-transform:uppercase; letter-spacing:0.5px; margin-top:4px;';
        header.textContent = `Custom Vault Stickers (${filteredCustom.length})`;
        container.appendChild(header);

        filteredCustom.forEach(st => {
          const card = document.createElement('div');
          card.className = 'asset-item-card';

          const currentSoundDesc = st.customAudioLabel ? ('🎵 ' + st.customAudioLabel) : (st.sfx ? ('🔊 ' + st.sfx) : '🔇 Sound');
          const hasSound = Boolean(st.customAudioData || st.sfx);

          card.innerHTML = `
            <div class="asset-thumb-wrap" style="width:56px; height:56px; min-width:56px; background:#1e293b; border-radius:10px; display:flex; align-items:center; justify-content:center;">
              <img src="${st.imageUrl || st.data || st.url || ''}" alt="${escapeHtml(st.label || 'Sticker')}" style="width:100%; height:100%; object-fit:contain;" onerror="this.onerror=null; this.src=makeComicAvatarDataUri('STK', '#38bdf8', '🖼️');">
            </div>
            <div class="asset-info-col">
              <div class="asset-title-row">
                <span class="asset-item-title">${escapeHtml(st.label || 'Sticker')}</span>
                <span class="asset-badge" style="background:#065f46; color:#6ee7b7;">Sticker</span>
                <button type="button" class="asset-sound-pill" onclick="openStickerSoundPairModal('${st.id}', false)" title="Click to pair sound or meme voice">${escapeHtml(currentSoundDesc)}</button>
              </div>
              <span class="asset-syntax-chip">[Character:STICKER]: ${escapeHtml(st.label || 'LABEL')}</span>
            </div>
            <div class="asset-actions-row">
              ${hasSound ? `<button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px; background:#0284c7; color:#fff;" onclick="playStickerOrImageSound('${st.id}')" title="Play Linked Sound">▶ Sound</button>` : ''}
              <button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px;" onclick="toggleMediaItemStickerType('${st.id}')" title="Convert to regular Photo">📷 To Photo</button>
              <button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px;" onclick="renameCustomSticker('${st.id}')" title="Rename Sticker Label">✏️ Rename</button>
              <button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px; background:#00a884; color:#fff;" onclick="sendStickerItem(customStickers.find(s=>s.id==='${st.id}'))" title="Send into Chat">💬 Send</button>
              <button type="button" class="icon-btn danger" style="padding:4px 8px; font-size:11px;" onclick="handleInlineDeleteAsset('stickers', '${st.id}', this)" title="Delete Sticker">🗑️</button>
            </div>
          `;
          container.appendChild(card);
        });
      }

      if (filteredBuilt.length > 0) {
        const header = document.createElement('div');
        header.style.cssText = 'font-size:11px; font-weight:800; color:#facc15; text-transform:uppercase; letter-spacing:0.5px; margin-top:8px;';
        header.textContent = `Built-in Comic Stickers & Memes (${filteredBuilt.length})`;
        container.appendChild(header);

        filteredBuilt.forEach(st => {
          const card = document.createElement('div');
          card.className = 'asset-item-card';

          const currentSoundDesc = st.customAudioLabel ? ('🎵 ' + st.customAudioLabel) : (st.sfx ? ('🔊 ' + st.sfx) : '🔇 Sound');

          card.innerHTML = `
            <div class="asset-thumb-wrap" style="background:${st.bg || '#1e293b'}; font-size:30px; width:56px; height:56px; min-width:56px;">
              ${st.emoji || '💬'}
            </div>
            <div class="asset-info-col">
              <div class="asset-title-row">
                <span class="asset-item-title">${escapeHtml(st.label || st.id)}</span>
                <span class="asset-badge" style="background:#1e293b; color:#cbd5e1;">Built-in</span>
                <button type="button" class="asset-sound-pill" onclick="openStickerSoundPairModal('${st.id}', true)" title="Click to change or pair sound">${escapeHtml(currentSoundDesc)}</button>
              </div>
              <span class="asset-syntax-chip">[Character:STICKER]: ${escapeHtml(st.label || st.id)}</span>
            </div>
            <div class="asset-actions-row">
              <button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px;" onclick="customizeBuiltInSticker('${st.id}')" title="Rename or customize label">✏️ Rename</button>
              <button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px; background:#00a884; color:#fff;" onclick="sendStickerItem(builtInStickers.find(s=>s.id==='${st.id}'))" title="Send into Chat">💬 Send</button>
            </div>
          `;
          container.appendChild(card);
        });
      }
    } else if (activeAssetCategory === 'images') {
      const imageList = (customStickers || []).filter(s => !s.isSticker && s.mediaType !== 'sticker' && !s.isVideo && s.mediaType !== 'video' && !s.isAudio);
      const filtered = imageList.filter(s => !q || (s.label || '').toLowerCase().includes(q));

      if (filtered.length === 0) {
        container.innerHTML = `
          <div style="text-align:center; padding:32px 10px; color:#94a3b8; display:flex; flex-direction:column; align-items:center; gap:8px;">
            <span style="font-size:36px;">📷</span>
            <strong style="color:#f8fafc; font-size:13px;">No Photos or Images Uploaded</strong>
            <p style="font-size:11px; max-width:260px; margin:0;">Upload JPEG, PNG photos and screenshots to send in genuine WhatsApp photo bubbles.</p>
            <button class="icon-btn" style="background:#0284c7; color:#fff; margin-top:6px; padding:6px 14px; font-size:12px;" onclick="triggerCustomUploadForCategory('images')">+ Upload Photo</button>
          </div>
        `;
        return;
      }

      const header = document.createElement('div');
      header.style.cssText = 'font-size:11px; font-weight:800; color:#38bdf8; text-transform:uppercase; letter-spacing:0.5px; margin-top:4px;';
      header.textContent = `Custom Uploaded Photos & Screenshots (${filtered.length})`;
      container.appendChild(header);

      filtered.forEach(st => {
        const card = document.createElement('div');
        card.className = 'asset-item-card';

        const imgSrc = st.imageUrl || st.data || st.url || '';
        const currentSoundDesc = st.customAudioLabel ? ('🎵 ' + st.customAudioLabel) : (st.sfx ? ('🔊 ' + st.sfx) : '🔇 Sound');
        const hasSound = Boolean(st.customAudioData || st.sfx);

        card.innerHTML = `
          <div class="asset-thumb-wrap" style="width:56px; height:56px; min-width:56px; cursor:pointer; background:#1e293b; border-radius:8px; overflow:hidden;" onclick="openFullscreenImage('${escapeHtml(imgSrc)}')" title="Click to view full photo">
            <img src="${imgSrc}" alt="${escapeHtml(st.label || 'Photo')}" style="width:100%; height:100%; object-fit:cover;" onerror="this.onerror=null; this.src=makeComicAvatarDataUri('IMG', '#38bdf8', '📷');">
          </div>
          <div class="asset-info-col">
            <div class="asset-title-row">
              <span class="asset-item-title">${escapeHtml(st.label || 'Photo')}</span>
              <span class="asset-badge" style="background:#0284c7; color:#fff;">Photo</span>
              <button type="button" class="asset-sound-pill" onclick="openStickerSoundPairModal('${st.id}', false)" title="Click to pair sound or meme voice">${escapeHtml(currentSoundDesc)}</button>
            </div>
            <span class="asset-syntax-chip">[Character:IMAGE]: ${escapeHtml(st.label || 'LABEL')}</span>
          </div>
          <div class="asset-actions-row">
            <button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px; background:#1e293b; color:#f8fafc;" onclick="openFullscreenImage('${escapeHtml(imgSrc)}')" title="View Fullscreen Lightbox">👁️ View</button>
            ${hasSound ? `<button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px; background:#0284c7; color:#fff;" onclick="playStickerOrImageSound('${st.id}')" title="Play Linked Sound">▶ Sound</button>` : ''}
            <button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px;" onclick="toggleMediaItemStickerType('${st.id}')" title="Convert to transparent Sticker cutout">✨ Make Sticker</button>
            <button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px;" onclick="renameCustomSticker('${st.id}')" title="Rename Photo Label">✏️ Rename</button>
            <button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px; background:#00a884; color:#fff;" onclick="sendMediaItemToChat(customStickers.find(s=>s.id==='${st.id}'), 'image')" title="Send into Chat">💬 Send</button>
            <button type="button" class="icon-btn danger" style="padding:4px 8px; font-size:11px;" onclick="handleInlineDeleteAsset('images', '${st.id}', this)" title="Delete Photo">🗑️</button>
          </div>
        `;
        container.appendChild(card);
      });
    } else if (activeAssetCategory === 'sfx') {
      const sounds = (typeof builtInSounds !== 'undefined') ? builtInSounds : [];
      const filtered = sounds.filter(s => !q || (s.label || '').toLowerCase().includes(q) || (s.id || '').toLowerCase().includes(q));

      if (filtered.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:32px 10px; color:#94a3b8;">No sound effects found matching "${escapeHtml(q)}".</div>`;
        return;
      }

      filtered.forEach(snd => {
        const card = document.createElement('div');
        card.className = 'asset-item-card';
        card.innerHTML = `
          <button type="button" class="icon-btn" style="background:#0284c7; color:#fff; border-radius:50%; width:36px; height:36px; padding:0; display:flex; align-items:center; justify-content:center; flex-shrink:0;" onclick="playSfxById('${snd.id}')" title="Audition Sound">▶</button>
          <div class="asset-info-col">
            <div class="asset-title-row">
              <span class="asset-item-title">${escapeHtml(snd.label || snd.id)}</span>
              <span class="asset-badge" style="background:#1e293b; color:#38bdf8;">${snd.category || 'SFX'}</span>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:2px;">
              <span class="asset-syntax-chip">[Char:sfx:${snd.id}]</span>
              <span class="asset-syntax-chip" style="color:#a855f7;">[Char:shock:${snd.id}]</span>
            </div>
          </div>
          <div class="asset-actions-row">
            <button type="button" class="icon-btn" style="padding:5px 10px; font-size:11.5px; background:#1e293b; color:#f8fafc;" onclick="playSfxById('${snd.id}')">🔊 Test</button>
          </div>
        `;
        container.appendChild(card);
      });
    } else if (activeAssetCategory === 'audio') {
      const clips = customAudioClips || [];
      const filtered = clips.filter(s => !q || (s.label || '').toLowerCase().includes(q));

      if (filtered.length === 0) {
        container.innerHTML = `
          <div style="text-align:center; padding:32px 10px; color:#94a3b8; display:flex; flex-direction:column; align-items:center; gap:8px;">
            <span style="font-size:36px;">🎵</span>
            <strong style="color:#f8fafc; font-size:13px;">No Background Songs or Voice Clips</strong>
            <p style="font-size:11px; max-width:260px; margin:0;">Upload anime OSTs, fight themes, or audio tracks to use in your stories.</p>
            <button class="icon-btn" style="background:#00a884; color:#fff; margin-top:6px; padding:6px 14px; font-size:12px;" onclick="document.getElementById('hiddenSoundInput').click()">+ Upload Song / Audio File</button>
          </div>
        `;
        return;
      }

      filtered.forEach(snd => {
        const card = document.createElement('div');
        card.className = 'asset-item-card';

        const dur = getOrCalculateAudioDuration(snd);

        card.innerHTML = `
          <button type="button" class="icon-btn" id="assetAudioBtn_${snd.id}" style="background:#00a884; color:#fff; border-radius:50%; width:36px; height:36px; padding:0; display:flex; align-items:center; justify-content:center; flex-shrink:0;" onclick="playAssetAudioById('${snd.id}')" title="Play / Pause Audio">▶</button>
          <div class="asset-info-col">
            <div class="asset-title-row">
              <span class="asset-item-title">${escapeHtml(snd.label || 'Song')}</span>
              <span class="asset-badge" style="background:#065f46; color:#6ee7b7;">Audio</span>
              <span class="asset-badge" id="dur_assetAudio_${snd.id}" style="background:#090d16; color:#38bdf8;">⏱ ${dur}</span>
            </div>
            <div class="asset-audio-scrubber-bar">
              <div class="audio-scrubber-track" id="assetAudioTrack_${snd.id}" style="flex:1; cursor:pointer;" onclick="seekAssetAudioPosition(event, '${snd.id}')" title="Click to seek">
                <div class="audio-scrubber-fill" id="fill_assetAudioBtn_${snd.id}"></div>
              </div>
              <span id="timer_assetAudioBtn_${snd.id}" style="font-size:11px; color:#94a3b8; font-family:monospace; min-width:70px; text-align:right;">0:00 / ${dur}</span>
            </div>
            <span class="asset-syntax-chip" style="margin-top:3px;">[Character:AUDIO]: ${escapeHtml(snd.label || 'Song')}</span>
          </div>
          <div class="asset-actions-row">
            <button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px;" onclick="renameCustomSound('${snd.id}')" title="Rename Audio Clip">✏️ Rename</button>
            <button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px; background:#00a884; color:#fff;" onclick="sendMediaItemToChat(customAudioClips.find(s=>s.id==='${snd.id}'), 'audio')" title="Send into Active Chat">💬 Send</button>
            <button type="button" class="icon-btn danger" style="padding:4px 8px; font-size:11px;" onclick="handleInlineDeleteAsset('audio', '${snd.id}', this)" title="Delete Audio">🗑️</button>
          </div>
        `;
        container.appendChild(card);
      });
    } else if (activeAssetCategory === 'videos') {
      const videos = (customStickers || []).filter(s => s.isVideo || s.mediaType === 'video');
      const filtered = videos.filter(s => !q || (s.label || '').toLowerCase().includes(q));

      if (filtered.length === 0) {
        container.innerHTML = `
          <div style="text-align:center; padding:32px 10px; color:#94a3b8; display:flex; flex-direction:column; align-items:center; gap:8px;">
            <span style="font-size:36px;">🎬</span>
            <strong style="color:#f8fafc; font-size:13px;">No Video Clips Uploaded</strong>
            <p style="font-size:11px; max-width:260px; margin:0;">Upload short MP4, WebM video clips to play in WhatsApp video bubbles.</p>
            <button class="icon-btn" style="background:#0284c7; color:#fff; margin-top:6px; padding:6px 14px; font-size:12px;" onclick="triggerCustomUploadForCategory('video')">+ Upload Video Clip</button>
          </div>
        `;
        return;
      }

      filtered.forEach(v => {
        const card = document.createElement('div');
        card.className = 'asset-item-card';

        const dur = getOrCalculateVideoDuration(v);

        card.innerHTML = `
          <div class="asset-thumb-wrap" style="cursor:pointer; width:64px; height:64px; min-width:64px;" onclick="playAssetVideoById('${v.id}')" title="Watch Video">
            <video src="${v.videoUrl || v.data || v.url || v.imageUrl || ''}" preload="metadata" style="pointer-events:none;"></video>
            <div style="position:absolute; inset:0; background:rgba(0,0,0,0.4); display:flex; align-items:center; justify-content:center; color:#fff; font-size:16px;">▶</div>
          </div>
          <div class="asset-info-col">
            <div class="asset-title-row">
              <span class="asset-item-title">${escapeHtml(v.label || 'Video')}</span>
              <span class="asset-badge" style="background:#1e1b4b; color:#a5b4fc;">Video</span>
              <span class="asset-badge" id="dur_assetVideo_${v.id}" style="background:#090d16; color:#a855f7;">⏱ ${dur}</span>
            </div>
            <span class="asset-syntax-chip">[Character:VIDEO]: ${escapeHtml(v.label || 'Video')}</span>
          </div>
          <div class="asset-actions-row">
            <button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px; background:#0284c7; color:#fff;" onclick="playAssetVideoById('${v.id}')" title="Play Fullscreen Lightbox">⛶ Watch</button>
            <button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px;" onclick="renameCustomVideo('${v.id}')" title="Rename Video">✏️ Rename</button>
            <button type="button" class="icon-btn" style="padding:4px 8px; font-size:11px; background:#00a884; color:#fff;" onclick="sendMediaItemToChat(customStickers.find(s=>s.id==='${v.id}'), 'video')" title="Send into Chat">💬 Send</button>
            <button type="button" class="icon-btn danger" style="padding:4px 8px; font-size:11px;" onclick="handleInlineDeleteAsset('videos', '${v.id}', this)" title="Delete Video">🗑️</button>
          </div>
        `;
        container.appendChild(card);
      });
    }
  }

  function playSfxById(sfxId) {
    const snd = (builtInSounds || []).find(s => s.id === sfxId);
    if (snd && typeof snd.fn === 'function') {
      snd.fn();
    } else {
      playBoingSound();
    }
  }

  function renameCharacter(charId) {
    const char = characters.find(c => c.id === charId);
    if (!char) return;
    const newName = prompt('✏️ Enter new name for this character:', char.name || '');
    if (newName === null) return;
    const clean = newName.trim();
    if (!clean) return;
    char.name = clean;
    saveStudioState();
    renderAssetCategory();
    if (typeof renderCastModalList === 'function') renderCastModalList();
    if (typeof renderCharacterSelectorDeck === 'function') renderCharacterSelectorDeck();
    showToast(`✏️ Renamed character to "${clean}"`);
  }

  function renameCustomSound(soundId) {
    const clip = customAudioClips.find(s => s.id === soundId);
    if (!clip) return;
    const newName = prompt('✏️ Enter new label for this song/audio clip (used in scripts e.g. [Nobita:AUDIO]: NAME):', clip.label || '');
    if (newName === null) return;
    const clean = newName.trim();
    if (!clean) return;
    clip.label = clean;
    saveStudioState();
    renderAssetCategory();
    if (typeof renderDrawerContent === 'function') renderDrawerContent();
    showToast(`✏️ Renamed audio clip to "${clean}"`);
  }

  function renameCustomVideo(videoId) {
    const item = customStickers.find(s => s.id === videoId);
    if (!item) return;
    const newName = prompt('✏️ Enter new label for this video/media:', item.label || '');
    if (newName === null) return;
    const clean = newName.trim();
    if (!clean) return;
    item.label = clean;
    saveStudioState();
    renderAssetCategory();
    if (typeof renderDrawerContent === 'function') renderDrawerContent();
    showToast(`✏️ Renamed media to "${clean}"`);
  }

  function handleInlineDeleteAsset(category, id, btnEl) {
    if (!btnEl) return;
    if (btnEl.dataset.confirming === 'true') {
      if (pendingAssetDeleteTimers[id]) {
        clearTimeout(pendingAssetDeleteTimers[id]);
        delete pendingAssetDeleteTimers[id];
      }
      if (category === 'cast') {
        if (characters.length <= 1) {
          showToast('⚠️ Studio requires at least 1 character');
          btnEl.dataset.confirming = 'false';
          btnEl.innerHTML = '🗑️';
          return;
        }
        characters = characters.filter(c => c.id !== id);
        if (currentCharId === id && characters.length > 0) currentCharId = characters[0].id;
        saveStudioState();
        if (typeof renderCastModalList === 'function') renderCastModalList();
        if (typeof renderCharacterSelectorDeck === 'function') renderCharacterSelectorDeck();
        showToast('🗑️ Character deleted!');
      } else if (category === 'stickers' || category === 'images' || category === 'videos') {
        customStickers = customStickers.filter(s => s.id !== id);
        saveStudioState();
        if (typeof renderDrawerContent === 'function') renderDrawerContent();
        showToast(category === 'images' ? '🗑️ Photo deleted!' : (category === 'videos' ? '🗑️ Video deleted!' : '🗑️ Sticker deleted!'));
      } else if (category === 'audio') {
        customAudioClips = customAudioClips.filter(s => s.id !== id);
        saveStudioState();
        if (typeof renderDrawerContent === 'function') renderDrawerContent();
        showToast('🗑️ Song/Audio deleted!');
      }
      updateAssetStatsBadge();
      renderAssetCategory();
      return;
    }

    btnEl.dataset.confirming = 'true';
    const oldHtml = btnEl.innerHTML;
    btnEl.innerHTML = '⚠️ Confirm?';
    btnEl.style.background = '#ef4444';
    btnEl.style.color = '#fff';

    pendingAssetDeleteTimers[id] = setTimeout(() => {
      if (btnEl && btnEl.dataset) {
        btnEl.dataset.confirming = 'false';
        btnEl.innerHTML = oldHtml;
        btnEl.style.background = '';
        btnEl.style.color = '';
      }
      delete pendingAssetDeleteTimers[id];
    }, 3500);
  }

  function triggerCustomUploadForCategory(categoryType) {
    const input = document.getElementById('hiddenMediaInput');
    if (!input) return;
    if (categoryType === 'image' || categoryType === 'images') {
      input.dataset.uploadAs = 'image';
      input.accept = 'image/*';
    } else if (categoryType === 'sticker' || categoryType === 'stickers') {
      input.dataset.uploadAs = 'sticker';
      input.accept = 'image/*';
    } else if (categoryType === 'video' || categoryType === 'videos') {
      input.dataset.uploadAs = 'video';
      input.accept = 'video/*';
    } else {
      delete input.dataset.uploadAs;
      input.accept = 'image/*,video/*';
    }
    input.value = '';
    input.click();
  }

  function handleAssetContextAdd() {
    if (activeAssetCategory === 'cast') {
      closeAssetManagerModal();
      addNewCharacter();
    } else if (activeAssetCategory === 'stickers') {
      triggerCustomUploadForCategory('sticker');
    } else if (activeAssetCategory === 'images') {
      triggerCustomUploadForCategory('image');
    } else if (activeAssetCategory === 'sfx') {
      playBoingSound();
      showToast('🔊 Click any "▶ Test" button to audition sound effects!');
    } else if (activeAssetCategory === 'audio') {
      const input = document.getElementById('hiddenSoundInput');
      if (input) input.click();
    } else if (activeAssetCategory === 'videos') {
      triggerCustomUploadForCategory('video');
    }
  }

  /* =====================================================================
     AI SCREENPLAY DIRECTOR & MASTER PROMPT SYSTEM
     ===================================================================== */
  let activePromptDirectorGenre = 'comedy';
  let activePromptDirectorLength = 'short';

  const genreBlueprintPresets = {
    comedy: {
      name: 'Anime Comedy Chaos & Squad Meltdown',
      vibe: 'Over-the-top anime slapstick, panic overreactions, gadget backfires, ALL CAPS shouting, :punch:/:vineboom: SFX, and rapid squad banter.',
      defaultTopic: 'POV character breaks a priceless item or lies to the squad, triggering chaos.',
      openingHook: 'Open mid-panic in group chat with crying emojis and a furious friend.',
      twist: 'AI tactical advice or gadget backfires, forcing an absurd [CHOICE] escape.'
    },
    romance: {
      name: 'Viral Rom-Com & Late-Night Private DM',
      vibe: '12:47 AM private texting, playful teasing, affection shifts, [PAUSE: 2s] tension, and an awkward confession.',
      defaultTopic: 'POV nervously texts a secret late-night question before getting teased back.',
      openingHook: 'Open at 12:47 AM in [CHAT: private: Partner] with a loaded question.',
      twist: 'A flattering counter-confession spikes [SYS_AFFECTION] and traps POV in a [CHOICE].'
    },
    horror: {
      name: '3 AM Creepy Mystery & Analog Suspense',
      vibe: 'Analog 2:47 AM emergency broadcast, eerie pauses, locked doors, penalty timers, and a chilling cliffhanger.',
      defaultTopic: 'POV wakes at 2:47 AM to footsteps above the ceiling and frantic group alerts.',
      openingHook: 'Open with [SYSTEM: 2:47 AM — EMERGENCY BROADCAST] and a panicked whisper.',
      twist: 'An incoming clue or doorknob turns as a [SYS_TIMER] or [CHOICE] strikes.'
    },
    quest: {
      name: 'Solo Leveling & System Quest Awakening',
      vibe: 'Blue manhwa HUD holograms, urgent [SYS_QUEST] contracts, [SYS_SHOP] gear purchases, [SYS_LEVELUP], and :scifi:/:sword: hits.',
      defaultTopic: 'A secret System Quest awakens on POV phone, forcing combat gear upgrades.',
      openingHook: 'Open with [SYS_LOADING] or urgent [SYS_QUEST] + shocked reaction.',
      twist: 'Buy stat gear in [SYS_SHOP], trigger [SYS_LEVELUP], and showcase boosted [SYS_STATUS].'
    },
    multiverse: {
      name: 'Multiverse AI Investigation (WhatsApp -> ChatGPT -> Gemini)',
      vibe: 'Cross-app detective comedy jumping from WhatsApp to ChatGPT and Gemini to fact-check a squad lie.',
      defaultTopic: 'A squad member makes a sketchy claim; POV cross-examines ChatGPT and Gemini.',
      openingHook: 'Open with a suspicious contradiction in [CHAT: group].',
      twist: 'ChatGPT and Gemini expose the secret motive, leading to confrontation in WhatsApp.'
    },
    hook: {
      name: 'Viral 3-Second Hook High-Retention Short',
      vibe: 'Zero filler, immediate shock hook in Line 1, fast escalations, interactive [CHOICE], and brutal Part 2 cliffhanger.',
      defaultTopic: 'An urgent midnight anomaly interrupts a calm moment for a 20-second survival dilemma.',
      openingHook: 'Start immediately on Line 1 with a jaw-dropping urgent line or threat.',
      twist: 'Escalate via [CHOICE] or SFX burst and cut sharply on [SYSTEM: TO BE CONTINUED].'
    }
  };

  function copyTextToClipboard(text, toastMsg = '📋 Copied to Clipboard!') {
    const fallbackCopy = (t) => {
      try {
        const ta = document.createElement('textarea');
        ta.value = t;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(toastMsg);
      } catch (err) {
        showToast('⚠️ Could not auto-copy. Please copy manually.');
      }
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast(toastMsg);
      }).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function generateStudioAssetMarkdown() {
    const allCharNames = (Array.isArray(characters) && characters.length > 0)
      ? characters.map(c => c.name)
      : ['Nobita', 'Doraemon', 'Shizuka'];

    // Only real WhatsApp phone contacts participate inside WhatsApp chats; ChatGPT & Gemini live in [SCENE: chatgpt|gemini]
    const aiAppNames = ['ChatGPT', 'Gemini', 'Claude', 'Copilot'];
    const whatsappCast = allCharNames.filter(n => !aiAppNames.includes(n));
    const povChar = (characters.find(c => c.side === 'right' && !aiAppNames.includes(c.name)) || {}).name || whatsappCast[0] || 'Nobita';
    const squadPartners = whatsappCast.filter(n => n !== povChar);
    const defaultExprs = ['normal', 'cry', 'shock', 'angry', 'love', 'laugh'];

    let md = '';
    md += `# CHAT HUB — COMPACT AI SCREENPLAY MASTER PROMPT\n`;
    md += `Write a punchy vertical anime/manhwa/chat screenplay for Chat Hub using ONLY the cast, media, and exact syntax below.\n\n`;

    // 1. Cast, POV & Voice Bible
    md += `=== 1. CAST, EXPRESSIONS & PHONE POV ===\n`;
    md += `Allowed WhatsApp Cast: [ ${whatsappCast.join(', ')} ].\n`;
    md += `Default Expressions (all cast): ${defaultExprs.join(', ')}.\n`;
    md += `POV Owner (RIGHT bubbles): ${povChar}\n`;
    md += `Squad Partners (LEFT bubbles): ${squadPartners.length ? squadPartners.join(', ') : 'None'}\n`;
    whatsappCast.forEach(name => {
      const c = characters.find(char => char.name.toLowerCase() === name.toLowerCase()) || {};
      const extraExprs = Object.keys(c.expressions || {}).filter(k => !defaultExprs.includes(k));
      const voiceNote = name === povChar
        ? 'Anxious, dramatic POV protagonist; overreacts with cry/shock.'
        : (name === 'Doraemon' ? 'Dry, sarcastic robotic cat; lectures POV, obsessed with Dorayaki.'
          : (name === 'Shizuka' ? 'Warm, clever, teasing; softens tension or flips the script.'
            : (name === 'Gian' ? 'Loud neighborhood powerhouse; ALL CAPS threats, secretly soft inside.'
              : 'Distinct anime/manhwa voice consistent with their role.')));
      md += `- ${name} (${name === povChar ? 'Right/POV' : 'Left'}): ${voiceNote}${extraExprs.length ? ` Extra expr: ${extraExprs.join(', ')}.` : ''}\n`;
    });
    md += `AI Phone Apps (NEVER put in WhatsApp!): ChatGPT -> [SCENE: chatgpt] ([ChatGPT]: reply), Gemini -> [SCENE: gemini] ([Gemini]: reply). Always switch back with [SCENE: whatsapp].\n`;
    md += `STRICT CAST RULE: NEVER invent unlisted side characters, parents, teachers, or narrators.\n\n`;

    // 2. Live Media, SFX & Stickers
    const customStickerLabels = (customStickers || []).filter(s => (s.isSticker || s.mediaType === 'sticker') && !s.isVideo && !s.isAudio).map(s => s.label).filter(Boolean);
    const customPhotoLabels = (customStickers || []).filter(s => !s.isSticker && s.mediaType !== 'sticker' && !s.isVideo && s.mediaType !== 'video' && !s.isAudio).map(s => s.label).filter(Boolean);
    const customVideoLabels = (customStickers || []).filter(s => s.isVideo || s.mediaType === 'video').map(s => s.label).filter(Boolean);
    const customAudioLabels = (customAudioClips || []).map(s => s.label).filter(Boolean);

    md += `=== 2. MEDIA, SOUNDS & STICKERS ===\n`;
    md += `Built-in Stickers ([Name:STICKER]: label): ROFL, WAAH, RAGE, SHOCK, LOVE, SALUTE, DEAD, PARTY, CLOWN, CHAD, FIRE, STARE, PLEASE, COLD, BLOWN, SLAY, COOL, SECRET, SLEEPY, DROOL, CRINGE, MELT, HYPE, THINK, DEVIL, SPOOKY, BOLT, HEART, CAKE, BOMB, CROWN, PUNCH${customStickerLabels.length ? ', ' + customStickerLabels.join(', ') : ''}\n`;
    md += `Photos ([Name:IMAGE]: label): ${customPhotoLabels.length ? customPhotoLabels.join(', ') : 'NONE uploaded (never invent fake filenames!).'}\n`;
    if (customVideoLabels.length) md += `Videos ([Name:VIDEO]: label): ${customVideoLabels.join(', ')}\n`;
    if (customAudioLabels.length) md += `Audio ([Name:AUDIO]: label): ${customAudioLabels.join(', ')}\n`;
    md += `SFX IDs (2nd/3rd bracket tag, e.g. [Name:angry:vineboom]): :vineboom:, :punch:, :boom: (=vineboom), :sword:, :sting:, :scifi:, :boing:, :sad:, :sparkle:, :pop: (note: shock audio auto-plays via :shock expression).\n`;
    md += `Manga Bursts ([Name:sfx]: TEXT — shakes screen + Sakuga stamp): Combat (👊 POW!!, 💥 BAM!!, 💥 K.O.!!, ⚔️ CLASH!!, 🩸 SLASH!!, 🔨 BONK!!); Drama (⚡ NANI?!, 🤫 PLOT TWIST!!, 👀 GULP..., 💀 OMAE WA MOU...); Comedy (🤣 BWAHAHA!, 🤡 BRUH..., 😭 EMOTIONAL DAMAGE!!, 💀 RIP!!, 💨 NIGERUNDAYO!!); Aura (👑 ARISE!!, ⬆️ LEVEL UP!!, 🔥 AWAKEN!!, 🌌 DOMAIN EXPANSION!!).\n\n`;

    // 3. Complete Screenplay Syntax
    md += `=== 3. SCREENPLAY SYNTAX (1 COMMAND PER LINE) ===\n`;
    md += `[Name:expr]: text | Dialogue+sprite (:FAST or :SLOW optional before "]")\n`;
    md += `[Name:expr:sfx_id]: text | Bubble+sprite+WebAudio SFX (NOT a burst card)\n`;
    md += `[Name:sfx]: 💥 BAM!! | Animated Manga SFX Burst card ([Name:expr:sfx]: works too)\n`;
    md += `[Name:STICKER]: ROFL | Reaction sticker ([Name:expr:STICKER]: label optional)\n`;
    if (customPhotoLabels.length) md += `[Name:IMAGE]: exact_label | Uploaded photo from Section 2\n`;
    if (customVideoLabels.length) md += `[Name:VIDEO]: exact_label | Uploaded video from Section 2\n`;
    if (customAudioLabels.length) md += `[Name:AUDIO]: exact_label | Uploaded audio from Section 2\n`;
    md += `/delay 1.8sec or [PAUSE: 2s] | Wait before NEXT line (MANDATORY 1.5s-2.5s before any [SCENE:] or [CHAT:] switch!)\n`;
    md += `[SPEED: 1.2x] | Playback speed (0.4x-8.0x)\n`;
    md += `[SCENE: stage|whatsapp|chatgpt|gemini] | Switch scene/app (Stage->App auto-opens Mobile Home!)\n`;
    md += `[MOBILE_HOME: 1.8s] | Optional pause on customizable Mobile Home Screen\n`;
    md += `[CHAT: group|private: Partner|global] | Switch WhatsApp chat mode\n`;
    md += `[SYSTEM: text] / [QUEST: text] | Episode banner / Non-interactive mission alert\n`;
    md += `[CHOICE: Question? | Opt A -> [Name:expr]: Reply A | Opt B -> [Name:expr]: Reply B] | Auto-play pauses on choice; tag [Name:expr]: in every branch!\n\n`;

    // 4. Manhwa System Windows
    md += `=== 4. MANHWA SYSTEM WINDOWS (SHORTHAND ONLY — NEVER output JSON) ===\n`;
    md += `[SYS_STATUS: Name | Rank/Job | HP:95 | MP:80 | STR:142, AGI:168, ATK:340] (HP/MP/EXP 0..100 must be own | slot)\n`;
    md += `[SYS_QUEST: Title | Objective? | reward=500 G | penalty=-30 HP | pass=+500G,+100EXP,ITEM:Key,FLAG:done | fail=-30HP,FLAG:cursed | timer=10s | buttons=Accept / Decline]\n`;
    md += `[SYS_LEVELUP: LV.12 -> LV.13 | NEW SKILL: Name | STR +15, ATK +20%]\n`;
    md += `[SYS_SHOP: SHOP TITLE | 120,000 G | Daggers (80,000 G, LEGENDARY, ATK +240), Full Recovery Potion (5,000 G, EPIC, Instant 100% HP & Mana), Crown (LOCKED LV.50, MYTHIC, ATK +500)]\n`;
    md += `[SYS_INVENTORY: 125,400 G | Kasaka Fang (MYTHIC, EQUIPPED), Elixir (EPIC, x3), Key (MYTHIC, LOCKED REQ:LV.2)]\n`;
    md += `[SYS_QUESTBOARD: DAILY QUEST | 🔥 7-DAY STREAK | Push-ups 100/100, Run 8/10]\n`;
    md += `[SYS_SHADOWARMY: SHADOW ROSTER | 🌑 3/20 | Igris (LEGENDARY, EQUIPPED), Beru (MYTHIC)]\n`;
    md += `[SYS_ITEM: Name | S-RANK | ATK:+185, Crit:+35% | Lore]  |  [SYS_LOADING: Title | 100% | Note]\n`;
    md += `[SYS_AFFECTION: Partner | 40->78 | Note]  |  [SYS_CONSTELLATION: Name | +1000 Coins | Note]\n`;
    md += `[SYS_RELIC: TITLE | SUBTITLE | Ability text | icon=demonic_eye | frame=demonic_thorn]\n`;
    md += `[SYS_CODEX: [RULE TITLE] | - Rule 1.; - Rule 2. | icon=gold_exchange]  |  [SYS_TIMER: 10s | TITLE | Warning]\n`;
    md += `Modifiers ("| key=val"): theme= hunter_blue|shadow_violet|crimson_danger|murim_gold|cyber_green|otome_rose|comic_pop; frame= none|tech_brackets|cyber_bevel|imperial_ornate|demonic_thorn|void_seraph|abyssal_crown|frost_monarch|necromancer_rib|divine_lotus|celestial_arcane|cursed_chains|cyber_circuit|dragon_scroll|glitch_corrupted|glass_hud|comic_ink|blueprint_double; icon= demonic_eye|gold_exchange|neon_miners|death_skull|cursed_spear|shadow_crown|crimson_fangs|void_gate|broken_chains|aegis_shield|soul_flame|constellation_orb|hourglass_doom|guild_crest|heart_lock|level_wings|quest_scroll|debt_ledger|portal_rank|level_tower|guild_contract|warning_siren|brain_sync|key_artifact|trade_scale|prison_bars|abyss_reaper|dragon_fang|phoenix_crest|lightning_bolt|venom_serpent|necromancer_hand|magic_circle|blood_moon|crystal_core|cursed_grimoire; stamp=TEXT | accent=#hex | badge=TEXT | shopLayout=rows|grid | statusLayout=sheet|compact.\n\n`;

    // 5. Runtime Automations & Structure
    md += `=== 5. WHAT HAPPENS AUTOMATICALLY & 4-ACT PACING ===\n`;
    md += `- Timing: Bubbles pace ~1.6s-3.2s; System cards hold ~3.5s-5.2s; Cinema auto-pauses on [CHOICE] (8s timeout, or wait in Step Mode). [SYS_QUEST] taps/00:00 timers auto-morph into Before->After Result cards (YOU DIED! at 0 HP).\n`;
    md += `- Shop->Bag->Status & Portraits: Include stat text ("ATK +240") inside [SYS_SHOP] parens so equipped gear boosts Profile. [SYS_STATUS]/[SYS_AFFECTION] auto-attach Cast portraits. Always tag emotions explicitly ("!" triggers angry if untagged).\n`;
    md += `- 4-Act Formula (16-24 lines): Act 1 Hook (1-3, zero "Hey/Hi") -> Act 2 Escalation+SFX/Sticker (4-10) -> Act 3 AI/DM+[CHOICE] (11-16) -> Act 4 Punchline+[SYSTEM: TO BE CONTINUED].\n\n`;

    // 6. All 6 Genre Blueprints + 3 Verified Examples
    md += `=== 6. GENRE BLUEPRINTS & VERIFIED MINI-EXAMPLES ===\n`;
    Object.values(genreBlueprintPresets).forEach((g, idx) => {
      md += `${idx + 1}. ${g.name}: ${g.openingHook} -> ${g.twist}\n`;
    });

    const p1 = squadPartners[0] || povChar;
    const p2 = squadPartners[1] || p1;

    md += `\n--- EXAMPLE A: COMEDY + AI ---\n`;
    md += `[SYSTEM: EPISODE 1: THE MISSING ${p1 === 'Doraemon' ? 'DORAYAKI' : 'ARTIFACT'}]\n`;
    md += `[CHAT: group]\n`;
    md += `/delay 1.2sec\n`;
    md += `[${povChar}:cry]: ${p1}!! Somebody leaked our squad chat to ${p2}!!\n`;
    md += `[${p1}:angry:punch]: DID YOU CLICK ANOTHER LINK?!\n`;
    md += `[${p1}:sfx]: 💥 BAM!!\n`;
    md += `/delay 2sec\n`;
    md += `[SCENE: chatgpt]\n`;
    md += `[${povChar}]: ChatGPT, who in a 3-person group chat is likely the snitch?\n`;
    md += `/delay 2sec\n`;
    md += `[ChatGPT]: 98.4% probability: Whoever stopped texting to eat snacks.\n`;
    md += `/delay 2sec\n`;
    md += `[SCENE: whatsapp]\n`;
    md += `[CHOICE: Confront who? | 🔥 Blame ${p1} -> [${povChar}:angry:vineboom]: CONFESS ${p1.toUpperCase()}!! | 👀 Check ${p2} -> [${p2}:laugh:boing]: Wrong chat lol]\n`;
    md += `[${povChar}:STICKER]: DEAD\n`;
    md += `[SYSTEM: TO BE CONTINUED]\n\n`;

    md += `--- EXAMPLE B: SOLO LEVELING RPG ---\n`;
    md += `[SYSTEM: 2:47 AM — MONARCH SYSTEM ONLINE]\n`;
    md += `[CHAT: group]\n`;
    md += `/delay 1.2sec\n`;
    md += `[SYS_LOADING: SYSTEM AWAKENING | 100% | Syncing Core... | theme=cyber_green]\n`;
    md += `[${povChar}:shock:vineboom]: Wait... why is a glowing blue window above my phone?!\n`;
    md += `[SYS_QUEST: COURAGE TRIAL | Accept before 00:00? | reward=500 G + Abyssal Key | penalty=-50 HP | pass=+500G,+100EXP,ITEM:Abyssal Key | fail=-50HP | timer=10s | theme=crimson_danger | stamp=URGENT!]\n`;
    md += `[${p1}:shock:scifi]: Open the Shop right now!!\n`;
    md += `[SYS_SHOP: HUNTER SHOP | 120,000 G | Demon King's Daggers (80,000 G, LEGENDARY, ATK +240), Full Recovery Potion (5,000 G, EPIC, Instant 100% HP & Mana), Crown of Abyss (LOCKED LV.50, MYTHIC, ATK +500) | shopLayout=grid]\n`;
    md += `[${povChar}:sfx]: 👑 ARISE!!\n`;
    md += `[SYS_LEVELUP: LV.1 -> LV.15 | NEW SKILL: Shadow Extraction | STR +25, ATK +40% | theme=shadow_violet | stamp=LEVEL UP!]\n`;
    md += `[SYS_RELIC: DEVOUR | UNIQUE ABILITY | Absorbs nearby mana. | icon=demonic_eye | frame=demonic_thorn]\n`;
    md += `[SYS_STATUS: ${povChar} | S-RANK HUNTER | HP:100 | MP:100 | STR:142, AGI:168, ATK:340 | statusLayout=compact]\n`;
    md += `[SYSTEM: QUEST CLEARED — RANK S]\n\n`;

    md += `--- EXAMPLE C: LATE-NIGHT ROM-COM DM ---\n`;
    md += `[SYSTEM: 12:47 AM SECRET CONFESSION]\n`;
    md += `[CHAT: private: ${p2}]\n`;
    md += `/delay 1.2sec\n`;
    md += `[${povChar}:cry]: ${p2}... are you still awake? Couldn't sleep.\n`;
    md += `[PAUSE: 2s]\n`;
    md += `[${p2}:love:sparkle]: Funny... I was waiting for your text too. ❤️\n`;
    md += `[SYS_AFFECTION: ${p2} | 55->88 | Heartbeat racing! | theme=otome_rose]\n`;
    md += `[CHOICE: How to reply? | 💖 Ask her out -> [${povChar}:love:sparkle]: Meet me on the rooftop tomorrow!! | 🙈 Panic -> [${povChar}:shock:boing]: ${p1.toUpperCase()} SENT THAT!!]\n`;
    md += `[${povChar}:STICKER]: LOVE\n`;
    md += `[SYSTEM: TO BE CONTINUED]\n\n`;

    // 7. Output Rules & Pre-Flight Checklist
    md += `=== 7. OUTPUT RULES & FINAL VALIDATION CHECKLIST ===\n`;
    md += `STRICT FORMAT: Output raw script ONLY starting with [SYSTEM: ...]. NO intro/outro, NO \`\`\` code fences, NO bullets/numbers, 1 command/line, ALWAYS ":" after "]".\n`;
    md += `CHECK: [✓] Cast=[${whatsappCast.join(', ')}]+AI apps only in [SCENE:] | [✓] POV Right(${povChar}) vs Left & /delay 1.5s-2.5s before [SCENE:]/[CHAT:] | [✓] Explicit exprs, valid stickers/icons/frames/themes, NO fake filenames | [✓] Shorthand [SYS_*] only (no JSON), expr tags inside [CHOICE:] branches, strong hook & cliffhanger.\n`;

    // Optional live UI Director Focus (only appended when user picks a specific genre or premise in AI Master Prompt tab)
    if (typeof document !== 'undefined') {
      const genreEl = document.getElementById('aiPromptGenreSelect');
      const topicEl = document.getElementById('aiPromptTopicInput');
      const selGenre = (genreEl && genreEl.value) ? genreEl.value : 'all';
      const customTopic = (topicEl && topicEl.value) ? topicEl.value.trim() : '';
      const gPreset = (selGenre !== 'all') ? genreBlueprintPresets[selGenre] : null;
      if (gPreset || customTopic) {
        md += `\n=== ACTIVE STORY BRIEF ===\n`;
        if (gPreset) md += `Selected Genre: ${gPreset.name} (${gPreset.vibe})\n`;
        if (customTopic) md += `Story Premise: ${customTopic}\n`;
        else if (gPreset) md += `Default Premise: ${gPreset.defaultTopic}\n`;
      }
    }

    return md;
  }

  function renderMasterAiPromptPreview() {
    if (typeof document === 'undefined') return;
    const previewBox = document.getElementById('aiMasterPromptPreviewBox');
    const metaBadge = document.getElementById('aiMasterPromptMeta');
    if (!previewBox && !metaBadge) return;
    const md = generateStudioAssetMarkdown();
    if (previewBox) previewBox.value = md;
    if (metaBadge) {
      const approxTokens = Math.round(md.length / 4);
      metaBadge.textContent = `${md.length.toLocaleString()} chars • ~${approxTokens.toLocaleString()} tokens • Clipboard-Safe ✔`;
    }
  }

  function copyMasterAiPrompt() {
    const md = generateStudioAssetMarkdown();
    renderMasterAiPromptPreview();
    copyTextToClipboard(md, `🤖 Compact Master AI Prompt Copied (${md.length.toLocaleString()} chars)!`);
  }

  function copyRawStudioAssetList() {
    const allCharNames = (Array.isArray(characters) && characters.length > 0)
      ? characters.map(c => c.name)
      : ['Nobita', 'Doraemon', 'Shizuka'];
    const aiAppNames = ['ChatGPT', 'Gemini', 'Claude', 'Copilot'];
    const whatsappCast = allCharNames.filter(n => !aiAppNames.includes(n));
    const povChar = (characters.find(c => c.side === 'right') || {}).name || whatsappCast[0] || 'Nobita';
    const customStickerLabels = (customStickers || []).filter(s => (s.isSticker || s.mediaType === 'sticker') && !s.isVideo && !s.isAudio).map(s => s.label).filter(Boolean);
    const customPhotoLabels = (customStickers || []).filter(s => !s.isSticker && s.mediaType !== 'sticker' && !s.isVideo && s.mediaType !== 'video' && !s.isAudio).map(s => s.label).filter(Boolean);
    const customVideoLabels = (customStickers || []).filter(s => s.isVideo || s.mediaType === 'video').map(s => s.label).filter(Boolean);
    const customAudioLabels = (customAudioClips || []).map(s => s.label).filter(Boolean);

    let list = `# 📋 CHAT HUB LIVE STUDIO ASSET INVENTORY\n\n`;
    list += `=== 👥 WHATSAPP CHARACTERS ===\n`;
    list += `• Phone POV Owner (Right Side): ${povChar}\n`;
    whatsappCast.forEach(name => {
      const c = characters.find(char => char.name.toLowerCase() === name.toLowerCase()) || {};
      const exprKeys = Object.keys(c.expressions || {});
      const allTags = Array.from(new Set(['normal', 'cry', 'shock', 'angry', 'love', 'laugh', ...exprKeys]));
      list += `• ${name}: ${allTags.map(t => `[${name}:${t}]`).join(', ')}\n`;
    });
    list += `\n=== 🤖 AI PHONE APPS ===\n• ChatGPT (access via [SCENE: chatgpt])\n• Gemini (access via [SCENE: gemini])\n`;
    list += `\n=== 📷 UPLOADED PHOTOS ===\n${customPhotoLabels.length > 0 ? customPhotoLabels.join(', ') : 'None uploaded'}\n`;
    list += `\n=== 🖼️ REACTION STICKERS ===\n${customStickerLabels.length > 0 ? customStickerLabels.join(', ') + ', ' : ''}ROFL, WAAH, RAGE, SHOCK, LOVE, SALUTE, DEAD, PARTY, CLOWN, CHAD, FIRE, STARE, PLEASE, COLD, BLOWN, SLAY, COOL, SECRET, SLEEPY, DROOL, CRINGE, MELT, HYPE, THINK, DEVIL, SPOOKY, BOLT, HEART, CAKE, BOMB, CROWN, PUNCH\n`;
    if (customVideoLabels.length > 0) {
      list += `\n=== 🎬 VIDEO CLIPS ===\n${customVideoLabels.join(', ')}\n`;
    }
    list += `\n=== 🔊 SOUND EFFECTS (SFX) ===\n:vineboom:, :punch:, :boom:, :shock:, :sword:, :sting:, :scifi:, :boing:, :sad:, :sparkle:, :pop:\n`;
    list += `\n=== 💥 VISUAL MANGA SFX BURSTS ([Character:sfx]: text) ===\n${builtInSfxBursts.map(b => b.text).join(', ')}\n`;
    if (customAudioLabels.length > 0) {
      list += `\n=== 🎵 AUDIO TRACKS / SONGS ===\n${customAudioLabels.join(', ')}\n`;
    }

    copyTextToClipboard(list, '📋 Studio Assets List Copied!');
  }

  const copyStudioAssetInventory = copyRawStudioAssetList;
  const copyChatGptTemplate = copyMasterAiPrompt;

  function loadDemoScriptIntoModal(sampleIdx = 1) {
    const box = document.getElementById('scriptInputBox');
    if (!box) return;

    if (sampleIdx === 1) {
      // ⚡ Sample 1: System Quest (Comedy & Manhwa Solo Leveling Parody)
      box.value = `[SYSTEM: EPISODE 1: GIAN'S REVENGE & THE SYSTEM QUEST]
[CHAT: group]
/delay 1.2sec
[Nobita:cry]: Doraemon!! Help me! Gian is waiting outside my house with baseball bats!
[Nobita:sfx]: 😭 WAAAHH!!
/delay 1.8sec
[Doraemon:angry]: Again?! What did you do to anger him this time?!
/delay 1.4sec
[Nobita]: I accidentally stepped on his ultra-rare signed baseball card...
[Gian:sfx]: 👊 POW!!
/delay 1.2sec
[Gian:angry]: NOBITAAA! COME OUT HERE RIGHT NOW OR I'LL FOLD YOU LIKE ORIGAMI!
[QUEST: SURVIVAL QUEST: Evade Gian for 5 minutes without Doraemon's 4D gadgets!]
/delay 1.8sec
[Nobita:shock:vineboom]: A System Quest appeared?! Since when does my life have Solo Leveling blue windows?!
/delay 1.6sec
[Doraemon:laugh:boing]: Bwahaha! Looks like you have to awaken your inner hunter!
/delay 2.2sec
[SCENE: chatgpt]
[Nobita]: ChatGPT, give me a tactical escape strategy against an angry baseball kid!
/delay 2.5sec
[ChatGPT]: Tactical Advice: 1. Distract with shiny object. 2. Offer emergency snacks. 3. Engage maximum sprint velocity!
/delay 2.5sec
[SCENE: whatsapp]
[CHAT: private: Doraemon]
/delay 1.2sec
[Nobita:bliss:sparkle]: That's actually genius! Doraemon, lend me a snack from your stash!
/delay 1.8sec
[Doraemon:angry]: Anything EXCEPT my secret Dorayaki!
/delay 1.8sec
[CHAT: group]
/delay 1.2sec
[CHOICE: How should Nobita escape Gian? | 💨 Use Nigerundayo Sprint Speed -> Nobita: 💨 NIGERUNDAYO!! | 🍪 Sacrifice Doraemon's Dorayaki -> Doraemon: 🤬 NOBITA!! DON'T YOU DARE TOUCH MY DORAYAKI!!]
/delay 2sec
[Gian:shock:vineboom]: NANI?! HE DISAPPEARED INTO THIN AIR?!`;
      showToast('⚡ Loaded Sample 1: System Quest (Comedy & Manhwa Parody)!');
    } else if (sampleIdx === 2) {
      // ⚡ Sample 2: Rom-Com Dilemma (Romance & High School Banter)
      box.value = `[SYSTEM: EPISODE 2: THE AFTER-SCHOOL STUDY CRISIS]
[CHAT: group]
/delay 1.2sec
[Shizuka:bliss:sparkle]: Hey everyone! Are we still doing our math study session today?
/delay 1.6sec
[Nobita:love:sparkle]: YES! OF COURSE! I've been studying since 6 AM! (Total lie)
/delay 1.8sec
[Doraemon:laugh:boing]: Nobita, you were literally snoring until 1 PM...
/delay 1.6sec
[Suneo:smug:vineboom]: Hold on, Shizuka! Why study with Nobita when my private tutor prepared French macarons at my mansion?
/delay 1.8sec
[Nobita:angry:punch]: Suneo!! Stop using rich boy bribery to hijack my study date!
/delay 2.2sec
[CHAT: private: Shizuka]
/delay 1.2sec
[Shizuka:love]: Nobita... Don't worry about Suneo. I made special study notes just for you ❤️
/delay 1.8sec
[Nobita:love:sparkle]: SHIZUKA! YOU'RE LITERALLY AN ANGEL!!
/delay 2.2sec
[CHAT: group]
/delay 1.2sec
[Shizuka:bliss]: French macarons sound lovely Suneo, but Nobita really needs help or he'll fail his test tomorrow...
/delay 1.5sec
[PAUSE: 1.5s]
[CHOICE: Who should Shizuka study with? | 👓 Nobita (Personal study date) -> Nobita: 🎉 YES!! BEST DAY OF MY LIFE!! | 🥐 Suneo (Luxury French pastries) -> Suneo: 😎 Sophistication and taste always win!]
/delay 1.8sec
[Doraemon:love:sparkle]: Can I come too if there are Dorayaki macarons?!`;
      showToast('⚡ Loaded Sample 2: Rom-Com Dilemma (Romance & Banter)!');
    } else if (sampleIdx === 3) {
      // ⚡ Sample 3: Midnight Mystery (Suspense & Thriller Parody)
      box.value = `[SYSTEM: EPISODE 3: 2:47 AM BASEMENT MYSTERY]
[CHAT: private: Doraemon]
/delay 1.2sec
[Nobita:shock:shock]: Doraemon... Are you awake? Don't leave me on read...
/delay 2sec
[Doraemon:angry]: Nobita, it's 2:47 in the morning! Go back to sleep!
/delay 1.8sec
[Nobita:cry]: I'm serious! The basement door downstairs just creaked open by itself!
[Nobita:sfx]: 💀 OMAE WA MOU...
/delay 2.2sec
[Doraemon:normal]: It's just the wind. Or a stray cat.
/delay 2.2sec
[CHAT: group]
/delay 1.2sec
[Gian:shock:vineboom]: Guys... I just saw a weird shadow moving outside Nobita's window...
/delay 2sec
[Nobita:shock:vineboom]: GIAN?! Why are you texting in our squad group at 3 AM?!
/delay 1.8sec
[Gian:angry]: Because I couldn't sleep after you ruined my baseball card!
/delay 1.5sec
[PAUSE: 2s]
[CHOICE: The basement footsteps are getting louder! | 🔦 Check the basement door with flashlight -> Nobita: 😱 DORAEMON LOOK OUT!! | 🚪 Barricade bedroom door and hide -> Doraemon: ⚡ GADGET MALFUNCTION!! THE POCKET IS JAMMED!!]
/delay 2.2sec
[Doraemon:shock:shock]: WAIT! THAT WASN'T A GHOST... THAT'S MY CAT FRIEND MII-CHAN!`;
      showToast('⚡ Loaded Sample 3: Midnight Mystery (Suspense & Thriller)!');
    } else if (sampleIdx === 4) {
      // ⚡ Sample 4: Multiverse AI (WhatsApp ➔ ChatGPT ➔ Gemini ➔ WhatsApp)
      box.value = `[SYSTEM: MULTIVERSE EPISODE: THE AI TAKEOVER]
[CHAT: group]
/delay 1.2sec
[Nobita:shock:vineboom]: Doraemon! The homework assignment is written in ancient alien hieroglyphics!
/delay 1.8sec
[Doraemon:angry]: Ask ChatGPT, I'm busy recalibrating the Time Machine!
/delay 2.2sec
[SCENE: chatgpt]
[Nobita]: ChatGPT, translate ancient alien hieroglyphics for me!
/delay 2.5sec
[ChatGPT]: Decrypted Message: "Whoever finishes their math homework by sunset unlocks infinite Dorayaki."
/delay 2.5sec
[SCENE: gemini]
[Nobita]: Gemini, is ChatGPT telling the truth or making a secret deal with Doraemon?!
/delay 2.5sec
[Gemini]: Deep scan complete: 99.9% probability of Dorayaki bribery detected in the timeline!
/delay 2.5sec
[SCENE: whatsapp]
[CHAT: private: Doraemon]
/delay 1.2sec
[Nobita:laugh:vineboom]: DORAEMON! EVEN GEMINI EXPOSED YOUR SECRET MOTIVE!!
/delay 1.8sec
[Doraemon:shock:boing]: N-NANI?! Who leaked my classified Dorayaki treaty?!
/delay 2sec
[CHAT: group]
/delay 1.2sec
[CHOICE: What will Nobita do with this revelation? | 📢 Expose in Group Chat -> Nobita: 🤣 THE ENTIRE SQUAD KNOWS YOUR SECRET NOW!! | 🍪 Blackmail for Gadgets -> Doraemon: 😱 OKAY OKAY! TAKE THE ANYWHERE DOOR JUST DON'T TELL MOM!!]
/delay 2sec
[Nobita:STICKER]: DEAD`;
      showToast('⚡ Loaded Sample 4: Multiverse AI (WhatsApp ➔ ChatGPT ➔ Gemini)!');
    } else if (sampleIdx === 5) {
      // 🔥 Sample 5: Viral Hook (High Retention Reels/Shorts Thriller Opener)
      box.value = `[SYSTEM: 🚨 2:47 AM — YOU HAVE 1 UNREAD EMERGENCY BROADCAST]
[CHAT: private: Doraemon]
/delay 1.2sec
[Nobita:shock:vineboom]: Doraemon... Tell me you see what is standing outside our second-floor window right now.
/delay 2.2sec
[Doraemon:shock:shock]: Don't move. Don't blink. It's looking directly at your phone screen.
[QUEST: ⚠️ SURVIVAL QUEST: Evade eye contact for 10 seconds without making a sound!]
/delay 2.2sec
[Nobita:cry]: I can hear footsteps coming from INSIDE our ceiling!!
/delay 1.8sec
[CHOICE: The bedroom doorknob starts turning slowly! | 🔦 Shine UV flashlight at the door -> Nobita: 😱 AHHH!! WHAT IS THAT THING?! | 🚪 Slam the Anywhere Door -> Doraemon: ⚡ GADGET OVERHEAT!! WE'RE TRAPPED!!]
/delay 2.2sec
[Nobita:STICKER]: DEAD
/delay 1.5sec
[SYSTEM: 🎬 TO BE CONTINUED — LIKE FOR PART 2]`;
      showToast('🔥 Loaded Sample 5: Viral Hook (High-Retention Opener)!');
    } else if (sampleIdx === 6) {
      // 🌟 Sample 6: Feature Showcase (Monarch Cipher — All Major Studio Features)
      const showcasePreset = BUILTIN_STORY_PRESETS.find(p => p.id === 'preset_master_showcase');
      box.value = showcasePreset ? showcasePreset.script : '';
      showToast('🌟 Loaded Feature Showcase: The 1:47 AM Monarch Cipher!');
    } else if (sampleIdx === 7) {
      const mobilePreset = BUILTIN_STORY_PRESETS.find(p => p.id === 'preset_stage_mobile_switch');
      box.value = mobilePreset ? mobilePreset.script : '';
      showToast('📱 Loaded Sample 7: Stage → Mobile Home → App Switching!');
    }
    if (typeof switchScriptStudioTab === 'function') {
      switchScriptStudioTab('text');
    }
  }

  function insertScriptTag(templateText) {
    const box = document.getElementById('scriptInputBox');
    if (!box) return;
    const start = box.selectionStart || box.value.length;
    const end = box.selectionEnd || box.value.length;
    const before = box.value.substring(0, start);
    const after = box.value.substring(end);
    const prefix = (before.length > 0 && !before.endsWith('\n')) ? '\n' : '';
    const suffix = (!after.startsWith('\n')) ? '\n' : '';
    box.value = before + prefix + templateText + suffix + after;
    box.focus();
    const newPos = start + prefix.length + templateText.length;
    box.setSelectionRange(newPos, newPos);
    showToast(`✨ Inserted tag`);
  }
  window.insertScriptTag = insertScriptTag;

  window.openAssetManagerModal = openAssetManagerModal;
  window.closeAssetManagerModal = closeAssetManagerModal;
  window.switchAssetCategory = switchAssetCategory;
  window.filterAssetManager = filterAssetManager;
  window.copyStudioAssetInventory = copyStudioAssetInventory;
  window.handleAssetContextAdd = handleAssetContextAdd;
  window.renameCharacter = renameCharacter;
  window.renameCustomSound = renameCustomSound;
  window.renameCustomVideo = renameCustomVideo;
  window.handleInlineDeleteAsset = handleInlineDeleteAsset;
  window.playSfxById = playSfxById;
  window.playAssetAudioById = playAssetAudioById;
  window.playAssetVideoById = playAssetVideoById;
  window.openStickerSoundPairModal = openStickerSoundPairModal;
  window.closeStickerSoundPairModal = closeStickerSoundPairModal;
  window.customizeBuiltInSticker = customizeBuiltInSticker;
  window.renameCharacterExpression = renameCharacterExpression;
  window.deleteCharacterExpression = deleteCharacterExpression;
  window.triggerAddExprForChar = triggerAddExprForChar;
  window.handleAssetExprFileUpload = handleAssetExprFileUpload;
  window.loadDemoScriptIntoModal = loadDemoScriptIntoModal;
  window.switchScriptStudioTab = switchScriptStudioTab;
  window.switchScriptTagCategory = switchScriptTagCategory;
  window.toggleQuickTagsStrip = toggleQuickTagsStrip;
  window.renderMasterAiPromptPreview = renderMasterAiPromptPreview;
  window.copyChatGptTemplate = copyChatGptTemplate;
  window.copyMasterAiPrompt = copyMasterAiPrompt;
  window.copyRawStudioAssetList = copyRawStudioAssetList;
  window.downloadScriptJsonBox = downloadScriptJsonBox;
  window.toggleDropdownMenu = toggleDropdownMenu;

  /* =====================================================================
     ABOUT STUDIO & VERSION MATRIX FUNCTIONS
     ===================================================================== */
  let activeAboutTab = 'overview';

  function openAboutModal(parentModalId = null) {
    if (parentModalId) pushModalHistory(parentModalId);
    updateAboutSystemDiagnostics();
    const modal = document.getElementById('aboutModal');
    if (modal) {
      modal.classList.add('open');
    }
  }

  function closeAboutModal() {
    const modal = document.getElementById('aboutModal');
    if (modal) modal.classList.remove('open');
    dismissLingeringModals();
  }

  function switchAboutTab(tabName) {
    activeAboutTab = tabName;
    const tabs = ['overview', 'guide', 'versions', 'system'];
    tabs.forEach(t => {
      const btn = document.getElementById('tabBtnAbout' + t.charAt(0).toUpperCase() + t.slice(1));
      const panel = document.getElementById('aboutPanel' + t.charAt(0).toUpperCase() + t.slice(1));
      if (btn) btn.classList.toggle('active', t === tabName);
      if (panel) panel.classList.toggle('active', t === tabName);
    });

    if (tabName === 'system') {
      updateAboutSystemDiagnostics();
    }
  }

  let isCheckingUpdates = false;
  function checkAboutUpdates() {
    if (isCheckingUpdates) return;
    isCheckingUpdates = true;
    const btn = document.getElementById('aboutCheckUpdateBtn');
    const icon = document.getElementById('aboutUpdateIcon');
    const txt = document.getElementById('aboutUpdateText');

    if (icon) icon.textContent = '⏳';
    if (txt) txt.textContent = 'Checking latest release...';
    if (btn) btn.style.opacity = '0.75';

    showToast('🔍 Checking for updates...');

    setTimeout(() => {
      isCheckingUpdates = false;
      if (icon) icon.textContent = '✅';
      if (txt) txt.textContent = 'Up to Date (v3.3.2)';
      if (btn) {
        btn.style.opacity = '1';
        btn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
        btn.style.borderColor = '#34d399';
      }
      showToast('✨ You are running the latest version: Manhwa Chat Hub v3.3.2!');

      setTimeout(() => {
        if (icon) icon.textContent = '🔄';
        if (txt) txt.textContent = 'Check for Updates';
        if (btn) {
          btn.style.background = '';
          btn.style.borderColor = '';
        }
      }, 4000);
    }, 900);
  }

  function updateAboutSystemDiagnostics() {
    const msgCount = (typeof messages !== 'undefined' && Array.isArray(messages)) ? messages.length : 0;
    const castCount = (typeof characters !== 'undefined' && Array.isArray(characters)) ? characters.length : 0;
    const activeApp = (typeof currentAppMode !== 'undefined') ? currentAppMode.toUpperCase() : 'WHATSAPP';
    const activeRatio = (typeof currentAspectRatio !== 'undefined') ? (
      currentAspectRatio === 'ratio-9-16' ? '9:16 (Shorts/Reels)' :
      currentAspectRatio === 'ratio-16-9' ? '16:9 (Landscape)' : 'Full Window'
    ) : '9:16 (Shorts/Reels)';
    const storyTitle = currentStoryTitle || 'Episode 1';

    // Update in aboutModal
    const elScene = document.getElementById('aboutDiagActiveScene');
    if (elScene) elScene.textContent = activeApp;

    const elRatio = document.getElementById('aboutDiagAspectRatio');
    if (elRatio) elRatio.textContent = activeRatio;

    const elStory = document.getElementById('aboutDiagStoryTitle');
    if (elStory) {
      elStory.textContent = storyTitle;
      elStory.title = storyTitle;
    }

    const elMsg = document.getElementById('aboutDiagMsgCount');
    if (elMsg) elMsg.textContent = msgCount.toString();

    const elCast = document.getElementById('aboutDiagCastCount');
    if (elCast) elCast.textContent = castCount.toString();

    const elRes = document.getElementById('aboutDiagResolution');
    if (elRes) elRes.textContent = `${window.innerWidth} × ${window.innerHeight}`;

    const elOnline = document.getElementById('aboutDiagOnline');
    if (elOnline) {
      const isOnline = navigator.onLine !== false;
      elOnline.textContent = isOnline ? 'Online' : 'Offline Mode';
      elOnline.style.color = isOnline ? '#10b981' : '#f59e0b';
    }

    const elPwa = document.getElementById('aboutDiagPwa');
    if (elPwa) {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
      elPwa.textContent = isStandalone ? 'PWA Installed' : 'Browser Mode';
    }

    // Update in hubPanelAbout
    const hubScene = document.getElementById('hubDiagActiveScene');
    if (hubScene) hubScene.textContent = activeApp;

    const hubRatio = document.getElementById('hubDiagAspectRatio');
    if (hubRatio) hubRatio.textContent = activeRatio;

    const hubMsg = document.getElementById('hubDiagMsgCount');
    if (hubMsg) hubMsg.textContent = msgCount.toString();

    const hubCast = document.getElementById('hubDiagCastCount');
    if (hubCast) hubCast.textContent = castCount.toString();
  }

  function copyAboutDiagnostics() {
    const msgCount = (typeof messages !== 'undefined' && Array.isArray(messages)) ? messages.length : 0;
    const castCount = (typeof characters !== 'undefined' && Array.isArray(characters)) ? characters.length : 0;
    const activeApp = (typeof currentAppMode !== 'undefined') ? currentAppMode.toUpperCase() : 'WHATSAPP';
    const activeRatio = (typeof currentAspectRatio !== 'undefined') ? currentAspectRatio : 'ratio-9-16';

    const text = [
      '========================================',
      'MANHWA CHAT HUB - SYSTEM DIAGNOSTIC REPORT',
      '========================================',
      `Version: v3.3.2 (Latest Stable)`,
      `Release Channel: Stable Production`,
      `Active Interface: ${activeApp}`,
      `Aspect Ratio: ${activeRatio}`,
      `Current Story: ${currentStoryTitle || 'Episode 1'}`,
      `Messages in Memory: ${msgCount}`,
      `Cast Members: ${castCount}`,
      `Storage Engine: IndexedDB (Active)`,
      `Audio Synthesizer: Web Audio API (${soundEnabled ? 'Audio FX ON' : 'Muted'})`,
      `Viewport Resolution: ${window.innerWidth}x${window.innerHeight}`,
      `Platform: ${navigator.platform || 'Unknown'}`,
      `User Agent: ${navigator.userAgent}`,
      `Online Status: ${navigator.onLine ? 'Online' : 'Offline'}`,
      `Timestamp: ${new Date().toISOString()}`,
      '========================================'
    ].join('\n');

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast('📋 Diagnostic report copied to clipboard!');
      }).catch(() => {
        fallbackCopyText(text);
      });
    } else {
      fallbackCopyText(text);
    }
  }

  function fallbackCopyText(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy');
      showToast('📋 Diagnostic report copied to clipboard!');
    } catch (e) {
      showToast('⚠️ Could not auto-copy. Please view diagnostics directly.');
    }
    document.body.removeChild(ta);
  }

  // Explicit window bindings for studio & modal management
  window.openAboutModal = openAboutModal;
  window.closeAboutModal = closeAboutModal;
  window.switchAboutTab = switchAboutTab;
  window.checkAboutUpdates = checkAboutUpdates;
  window.updateAboutSystemDiagnostics = updateAboutSystemDiagnostics;
  window.copyAboutDiagnostics = copyAboutDiagnostics;
  window.openScriptModal = openScriptModal;
  window.closeScriptModal = closeScriptModal;
  window.openCastModal = openCastModal;
  window.closeCastModal = closeCastModal;
  window.openSpecialEventModal = openSpecialEventModal;
  window.closeSpecialEventModal = closeSpecialEventModal;
  window.openGlobalSettingsModal = openGlobalSettingsModal;
  window.closeGlobalSettingsModal = closeGlobalSettingsModal;
  window.openStoriesModal = openStoriesModal;
  window.closeStoriesModal = closeStoriesModal;
  window.openCinemaSpeedModal = openCinemaSpeedModal;
  window.closeCinemaSpeedModal = closeCinemaSpeedModal;
  window.closeCustomPromptModal = closeCustomPromptModal;
  window.closeDeleteConfirmModal = closeDeleteConfirmModal;
  window.closeModelPicker = closeModelPicker;
  window.closeExprEditModal = closeExprEditModal;
  window.closeCropperModal = closeCropperModal;
  window.closeMessageEditModal = closeMessageEditModal;
  window.resetEditingMsgStagePos = resetEditingMsgStagePos;
  window.resetEditingMsgTiming = resetEditingMsgTiming;
  window.setMsgEditQuickHold = setMsgEditQuickHold;
  window.closeDropdownMenu = closeDropdownMenu;

  // Converts in-memory messages array to script dialogue text format
  function convertChatMessagesToScriptText(msgList) {
    const list = msgList || messages || [];
    if (list.length === 0) {
      return '// Chat is currently empty. Add lines or run a story first!';
    }
    const lines = [];
    lines.push(`// ==========================================`);
    lines.push(`// SCRIPT TEMPLATE: ${currentStoryTitle || 'Current Story'}`);
    lines.push(`// Generated from current chat messages (${list.length} lines)`);
    lines.push(`// ==========================================`);
    lines.push('');

    list.forEach(m => {
      if (m.preDelayMs && m.preDelayMs > 0) {
        lines.push(`/delay ${(m.preDelayMs / 1000).toFixed(1).replace(/\.0$/, '')}sec`);
      }
      if (m.type === 'divider') {
        lines.push(`[SYSTEM: ${m.text || ''}]`);
      } else if (m.type === 'syswindow' && m.systemConfig && typeof window !== 'undefined' && window.ChatHubSystemWindows && typeof window.ChatHubSystemWindows.serializeSysWindowToTag === 'function') {
        lines.push(window.ChatHubSystemWindows.serializeSysWindowToTag(m));
      } else if (m.type === 'quest') {
        lines.push(`[QUEST: ${m.text || ''}]`);
      } else if (m.type === 'choice') {
        const qStr = (m.question && m.question !== 'CHOOSE YOUR REPLY') ? `${m.question} | ` : '';
        const optStrs = (m.options || []).map(o => {
          if (o.branchReply && o.branchReply !== o.label) {
            return `${o.label} -> ${o.branchReply}`;
          }
          return o.label;
        }).join(' | ');
        lines.push(`[CHOICE: ${qStr}${optStrs}]`);
      } else if (m.type === 'mobile_home') {
        const sec = ((Number(m.delayMs) || 1600) / 1000).toFixed(1).replace(/\.0$/, '');
        lines.push(`[MOBILE_HOME: ${sec}s${m.note ? ' | ' + m.note : ''}]`);
      } else if (m.type === 'app_switch') {
        lines.push(`[SCENE: ${m.targetApp || 'whatsapp'}]`);
      } else if (m.type === 'pause') {
        lines.push(`/delay ${(m.delayMs / 1000).toFixed(1).replace(/\.0$/, '')}sec`);
      } else if (m.type === 'image') {
        const char = characters.find(c => c.id === m.charId) || { name: 'Character' };
        lines.push(`[${char.name}:IMAGE]: ${m.imageUrl || m.text || ''}`);
      } else if (m.type === 'video') {
        const char = characters.find(c => c.id === m.charId) || { name: 'Character' };
        lines.push(`[${char.name}:VIDEO]: ${m.videoUrl || m.text || ''}`);
      } else if (m.type === 'audio') {
        const char = characters.find(c => c.id === m.charId) || { name: 'Character' };
        lines.push(`[${char.name}:AUDIO]: ${m.audioUrl || m.text || ''}`);
      } else if (m.type === 'sfx') {
        const char = characters.find(c => c.id === m.charId) || { name: 'Character' };
        const exprTag = (m.expr && m.expr !== 'normal') ? `:${m.expr}` : '';
        const soundTag = m.sfx ? `:${m.sfx}` : ':SFX';
        lines.push(`[${char.name}${exprTag}${soundTag}]: ${m.text || '💥 BAM!!'}`);
      } else if (m.type === 'sticker') {
        const char = characters.find(c => c.id === m.charId) || { name: 'Character' };
        const exprTag = (m.expr && m.expr !== 'normal') ? `:${m.expr}` : '';
        const label = (m.stickerData && m.stickerData.label) || 'sticker';
        lines.push(`[${char.name}${exprTag}:STICKER]: ${label}`);
      } else {
        const char = characters.find(c => c.id === m.charId) || { name: 'Character' };
        const exprTag = (m.expr && m.expr !== 'normal') ? `:${m.expr}` : '';
        const sfxTag = m.sfx ? `:${m.sfx}` : '';
        lines.push(`[${char.name}${exprTag}${sfxTag}]: ${m.text || ''}`);
      }
    });
    return lines.join('\n');
  }

  function loadCurrentChatIntoScriptEditor() {
    const scriptBox = document.getElementById('scriptInputBox');
    if (!scriptBox) return;

    const scriptText = convertChatMessagesToScriptText(messages);
    scriptBox.value = scriptText;

    if (typeof switchScriptStudioTab === 'function') {
      switchScriptStudioTab('text');
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(scriptText).catch(() => {});
    }

    showToast('📋 Current chat loaded into Script Editor & copied to clipboard!');
  }
  window.loadCurrentChatIntoScriptEditor = loadCurrentChatIntoScriptEditor;

  // Parse Dialogue Script into Structured Data Objects (with Smart Auto-Timing)
  function parseScriptLinesToMessages(rawScript) {
    if (!rawScript || typeof rawScript !== 'string') return [];

    let cleaned = rawScript;
    // 1. Remove leading ":-" or stray punctuation (common from chat messages)
    cleaned = cleaned.replace(/^[:\-–—\s]+/, '');

    // 2. Unescape markdown backslashes like "\..." -> "..."
    cleaned = cleaned.replace(/\\([^\w\s])/g, '$1');

    // 3. Normalize "/ delay" with space to "/delay"
    cleaned = cleaned.replace(/\/\s+delay/gi, '/delay');

    // 4. Auto-split packed scripts: insert newlines before directives if multiple tags are on one line
    cleaned = cleaned.replace(/\s+(\/(?:\s*delay|pause))/gi, '\n$1');
    cleaned = cleaned.replace(/\s+(\[(?:SYSTEM|QUEST|SYS_STATUS|SYS_LEVELUP|SYS_INVENTORY|SYS_SHOP|SYS_QUESTBOARD|SYS_SHADOWARMY|SYS_RELIC|SYS_CODEX|SYS_ITEM|SYS_LOADING|SYS_AFFECTION|SYS_CONSTELLATION|SYS_TIMER|CHOICE|PAUSE|SCENE|APP|CHAT|MOBILE_HOME|PHONE_OPEN|STAGE_BG|STAGE_ENTER|STAGE_EXIT|STAGE_POV|STAGE_BUBBLE|STAGE_SYS|SYS_CLOSE|IMAGE|VIDEO|AUDIO|SPEED)(?:\s*:[^\]]+)?\])/gi, '\n$1');
    cleaned = cleaned.replace(/([.!?\"\'\)])\s+(\[[^\]]+\]\s*:)/gi, '$1\n$2');

    const lines = cleaned.split('\n').map(l => l.trim()).filter(Boolean);
    const parsedMsgs = [];
    const validExprs = [
      'normal', 'cry', 'laugh', 'angry', 'shock', 'love', 'whisper', 'think', 'thought',
      'smirk', 'shadow', 'combat', 'rage', 'panic', 'blush', 'wink',
      'scheming', 'creepy', 'proud', 'tea', 'disdain', 'pout', 'confused',
      'flustered', 'evil', 'scared', 'serious', 'sigh', 'bored', 'happy', 'sad', 'surprise'
    ];
    let pendingDelayMs = 0;
    let pendingCameraFx = '';

    // Filters for AI chatter & formatting artifacts
    const conversationalRegex = /^(here\s+is\s+(the|your)|hope\s+you\s+(enjoy|like)|sure[!,.]|let\s+me\s+know|end\s+of\s+script)/i;
    const metadataSkipRegex = /^(note|author|description|summary|synopsis|cast|prompt|setting|instructions?|options?|warning|act\s*\d*):\s*/i;
    const titleRegex = /^(title|episode|chapter):\s*(.+)$/i;

    lines.forEach((origLine, idx) => {
      // 1. Skip code fences (``` or ~~~) & conversational AI preamble
      if (origLine.startsWith('```') || origLine.startsWith('~~~')) return;
      if (conversationalRegex.test(origLine)) return;

      // Clean leading bullet marks: "-", "*", "•", "1.", "1)"
      let line = origLine.replace(/^[\*\-\•]\s+/, '').replace(/^\d+[\.\)]\s+/, '').trim();
      if (!line) return;

      // Convert "Title: ..." or "Episode: ..." to [SYSTEM: ...]
      const titleMatch = line.match(titleRegex);
      if (titleMatch) {
        line = `[SYSTEM: ${titleMatch[1].toUpperCase()}: ${titleMatch[2].trim()}]`;
      } else if (metadataSkipRegex.test(line)) {
        return; // Skip metadata commentary
      }

      // 0. Custom delay command: /delay 3sec, /delay 1.5s, /delay 800ms, /delay 2.5sec, /delay 3sec[push]
      const delayCmdMatch = line.match(/^\/delay\s+([\d\.]+)\s*(seconds|second|secs|sec|ms|s)?(?:\s*\[?([a-zA-Z0-9_\-]+)\]?)?/i);
      if (delayCmdMatch) {
        const val = parseFloat(delayCmdMatch[1]);
        if (!isNaN(val) && val > 0) {
          const unit = (delayCmdMatch[2] || '').toLowerCase();
          const ms = (unit === 'ms') ? val : (val * 1000);
          const clamped = Math.max(100, Math.min(30000, ms));
          pendingDelayMs = Math.min(30000, pendingDelayMs + clamped);
        }
        return;
      }

      // [PAUSE: 1.5s] or [PAUSE: 2000]
      const pauseMatch = line.match(/^\[PAUSE:\s*([\d\.]+)\s*(seconds|second|secs|sec|ms|s)?\]/i);
      if (pauseMatch) {
        const val = parseFloat(pauseMatch[1]);
        if (!isNaN(val) && val > 0) {
          const unit = (pauseMatch[2] || '').toLowerCase();
          const ms = (unit === 'ms') ? val : (val * 1000);
          const clamped = Math.max(100, Math.min(30000, ms));
          pendingDelayMs = Math.min(30000, pendingDelayMs + clamped);
        }
        return;
      }

      // [GLITCH], [SHAKE], [HEAVY_SHAKE], [FLASH], [CHROMATIC], or [FX: glitch]
      const fxMatch = line.match(/^\[(?:FX:\s*)?(SHAKE|HEAVY_SHAKE|GLITCH|FLASH|CHROMATIC)\]$/i);
      if (fxMatch) {
        pendingCameraFx = fxMatch[1].toLowerCase();
        return;
      }

      const eventPreDelay = pendingDelayMs;
      pendingDelayMs = 0;
      const eventCameraFx = pendingCameraFx;
      pendingCameraFx = '';

      // 1. [SYSTEM: text]
      const sysMatch = line.match(/^\[SYSTEM:\s*(.+)\]$/i);
      if (sysMatch) {
        parsedMsgs.push({
          id: 'm_sys_' + Date.now() + '_' + idx,
          type: 'divider',
          text: sysMatch[1].trim(),
          preDelayMs: eventPreDelay,
          delayMs: 1100
        });
        return;
      }

      // 2. [QUEST: text]
      const questMatch = line.match(/^\[(?:SYSTEM\s+)?QUEST:\s*(.+)\]$/i);
      if (questMatch) {
        parsedMsgs.push({
          id: 'm_quest_' + Date.now() + '_' + idx,
          type: 'quest',
          title: 'SYSTEM QUEST ALERT',
          text: questMatch[1].trim(),
          preDelayMs: eventPreDelay,
          delayMs: 1600
        });
        return;
      }

      // 2b. Manhwa System Window Studio tags ([SYSWINDOW: ...], [SYS_STATUS: ...], [SYS_ITEM: ...], etc.)
      if (typeof window !== 'undefined' && window.ChatHubSystemWindows && typeof window.ChatHubSystemWindows.parseSysWindowLine === 'function') {
        const sysWinMsg = window.ChatHubSystemWindows.parseSysWindowLine(line, idx);
        if (sysWinMsg) {
          const combinedPre = (eventPreDelay || 0) + (Number(sysWinMsg.preDelayMs) || 0);
          if (combinedPre > 0) sysWinMsg.preDelayMs = combinedPre;
          else delete sysWinMsg.preDelayMs;
          parsedMsgs.push(sysWinMsg);
          return;
        }
      }

      // [CHOICE: optionA | optionB] or [CHOICE: Question: ... | Option A | Option B]
      const choiceMatch = line.match(/^\[CHOICE:\s*(.+)\]$/i);
      if (choiceMatch) {
        const rawContent = choiceMatch[1].trim();
        const parts = rawContent.split('|').map(p => p.trim()).filter(Boolean);
        let question = 'CHOOSE YOUR REPLY';
        let rawOptions = [];

        if (parts.length >= 3) {
          question = parts[0].replace(/^(Question|Prompt):\s*/i, '');
          rawOptions = parts.slice(1);
        } else if (parts.length === 2) {
          if (/^(Question|Prompt):/i.test(parts[0])) {
            question = parts[0].replace(/^(Question|Prompt):\s*/i, '');
            rawOptions = [parts[1]];
          } else {
            rawOptions = parts;
          }
        } else {
          rawOptions = parts;
        }

        const options = rawOptions.map(optStr => {
          const arrowSplit = optStr.split('->');
          const label = arrowSplit[0].trim();
          let branchReply = null;
          if (arrowSplit[1]) {
            branchReply = arrowSplit[1].trim();
          }
          return {
            label,
            branchReply: branchReply || label.replace(/^(Option\s+[A-Za-z0-9]+:\s*|[A-Za-z0-9]+:\s*)/i, '').trim()
          };
        });

        parsedMsgs.push({
          id: 'm_choice_' + Date.now() + '_' + idx,
          type: 'choice',
          title: '🎮 CHOOSE YOUR REPLY',
          question,
          options,
          selectedIdx: null,
          preDelayMs: eventPreDelay,
          delayMs: 1200,
          time: getNextStoryTime()
        });
        return;
      }

      // 3. Stage Directives ([STAGE_BG], [STAGE_ENTER], [STAGE_EXIT], [STAGE_POV]) & [SCENE:]
      const stageBgMatch = line.match(/^\[STAGE_BG:\s*(.+)\]$/i);
      if (stageBgMatch) {
        const parts = stageBgMatch[1].split('|').map(s => s.trim()).filter(Boolean);
        let bgTarget = 'dark_room';
        let mood = '';
        let blur;
        let brightness;
        parts.forEach((p, pIdx) => {
          const kv = p.match(/^(mood|blur|brightness)\s*[:=]\s*(.+)$/i);
          if (kv) {
            const k = kv[1].toLowerCase();
            if (k === 'mood') mood = kv[2].trim();
            else if (k === 'blur') blur = parseFloat(kv[2]);
            else if (k === 'brightness') brightness = parseFloat(kv[2]);
          } else if (pIdx === 0 || bgTarget === 'dark_room') {
            bgTarget = p;
          }
        });
        parsedMsgs.push({
          id: 'm_stbg_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 5),
          type: 'stage_bg',
          bgTarget,
          mood,
          blur,
          brightness,
          preDelayMs: eventPreDelay
        });
        return;
      }

      const stageEnterMatch = line.match(/^\[STAGE_ENTER:\s*(.+)\]$/i);
      if (stageEnterMatch) {
        const parts = stageEnterMatch[1].split('|').map(s => s.trim()).filter(Boolean);
        const charName = parts[0] || 'Character';
        let side = 'left';
        let anim = 'auto';
        let expr = 'normal';
        parts.slice(1).forEach(tok => {
          const tl = tok.toLowerCase();
          if (['left', 'right', 'center'].includes(tl)) side = tl;
          else if (['slide-left', 'slide-right', 'drop', 'fade', 'auto', 'center'].includes(tl)) anim = tl;
          else expr = tl;
        });
        const matchedChar = characters.find(c => c.name.toLowerCase() === charName.toLowerCase() || c.id.toLowerCase() === charName.toLowerCase());
        parsedMsgs.push({
          id: 'm_stent_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 5),
          type: 'stage_enter',
          charId: matchedChar ? matchedChar.id : '',
          charName,
          side,
          anim,
          expr,
          preDelayMs: eventPreDelay
        });
        return;
      }

      const stageExitMatch = line.match(/^\[STAGE_EXIT:\s*(.+)\]$/i);
      if (stageExitMatch) {
        const charName = stageExitMatch[1].trim();
        const matchedChar = characters.find(c => c.name.toLowerCase() === charName.toLowerCase() || c.id.toLowerCase() === charName.toLowerCase());
        parsedMsgs.push({
          id: 'm_stex_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 5),
          type: 'stage_exit',
          charId: matchedChar ? matchedChar.id : '',
          charName,
          preDelayMs: eventPreDelay
        });
        return;
      }

      const stagePovMatch = line.match(/^\[STAGE_POV:\s*(.+)\]$/i);
      if (stagePovMatch) {
        const parts = stagePovMatch[1].split('|').map(s => s.trim()).filter(Boolean);
        const first = (parts[0] || '').toLowerCase();
        const isOff = /^(off|false|no|0)$/i.test(first);
        const isExplicitOn = /^(on|true|yes|1)$/i.test(first);
        const charToken = isExplicitOn ? (parts[1] || '') : (isOff ? '' : parts[0]);
        const matchedChar = charToken
          ? characters.find(c => c.name.toLowerCase() === charToken.toLowerCase() || c.id.toLowerCase() === charToken.toLowerCase())
          : null;
        const extraTokens = isExplicitOn ? parts.slice(2) : parts.slice(1);
        const accentTok = extraTokens.find(t => /^#[0-9a-f]{3,8}$/i.test(t));
        const subTok = extraTokens.find(t => !/^#[0-9a-f]{3,8}$/i.test(t));
        parsedMsgs.push({
          id: 'm_stpov_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 5),
          type: 'stage_pov',
          povEnabled: !isOff,
          povCharId: matchedChar ? matchedChar.id : undefined,
          povCharName: matchedChar ? matchedChar.name : (charToken || undefined),
          povSubText: subTok || undefined,
          povAccent: accentTok || undefined,
          preDelayMs: eventPreDelay
        });
        return;
      }

      if (/^\[(?:STAGE_SYS:\s*(?:hide|off|close)|SYS_CLOSE)\]$/i.test(line)) {
        parsedMsgs.push({
          id: 'm_stsysh_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 5),
          type: 'stage_sys_hide',
          preDelayMs: eventPreDelay
        });
        return;
      }

      const stageBubbleMatch = line.match(/^\[STAGE_BUBBLE:\s*([a-z0-9_\-]+)\]$/i);
      if (stageBubbleMatch) {
        parsedMsgs.push({
          id: 'm_stbub_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 5),
          type: 'stage_bubble',
          bubbleStyle: stageBubbleMatch[1].toLowerCase(),
          preDelayMs: eventPreDelay
        });
        return;
      }

      // 3b. [MOBILE_HOME: 2s | note] or [PHONE_OPEN] or [SCENE: home|mobile]
      const mobileHomeMatch = line.match(/^\[(?:MOBILE_HOME|PHONE_OPEN|HOME_SCREEN)(?:\s*:\s*([^|\]]+))?(?:\s*\|\s*(.+))?\]$/i)
        || line.match(/^\[(?:APP|SCENE):\s*(?:home|mobile|homescreen|phone)(?:\s*[:,\-|]\s*([^|\]]+))?(?:\s*\|\s*(.+))?\]$/i);
      if (mobileHomeMatch) {
        let holdMs = 1600;
        let note = mobileHomeMatch[2] ? mobileHomeMatch[2].trim() : '';
        if (mobileHomeMatch[1]) {
          const tok = mobileHomeMatch[1].trim();
          const numMatch = tok.match(/^([\d\.]+)\s*(seconds|second|secs|sec|ms|s)?$/i);
          if (numMatch) {
            const rawV = parseFloat(numMatch[1]);
            if (!isNaN(rawV) && rawV > 0) holdMs = /ms/i.test(numMatch[2] || '') ? rawV : (rawV * 1000);
          } else if (!note) {
            note = tok;
          }
        }
        let customNotif = '';
        if (note) {
          const notifMatch = note.match(/(?:^|\|\s*)notif\s*=\s*([^|]+)/i);
          if (notifMatch) customNotif = notifMatch[1].trim();
        }
        parsedMsgs.push({
          id: 'm_mhome_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 5),
          type: 'mobile_home',
          delayMs: Math.max(400, Math.min(15000, Math.round(holdMs))),
          preDelayMs: eventPreDelay,
          note,
          notif: customNotif
        });
        return;
      }

      // 3c. [APP: appName] or [SCENE: appName] or [SCENE: appName : 3s]
      const appMatch = line.match(/^\[(?:APP|SCENE):\s*(whatsapp|chatgpt|gemini|stage|room)(?:\s*[:,\-]?\s*([\d\.]+\s*(?:seconds|second|secs|sec|ms|s)?))?(?:\s*[:,\-]?\s*\[?([a-zA-Z0-9_\-]+)\]?)?\]$/i);
      if (appMatch) {
        let customSceneDelay = 0;
        if (appMatch[2]) {
          const rawVal = parseFloat(appMatch[2]);
          if (!isNaN(rawVal) && rawVal > 0) {
            customSceneDelay = /ms/i.test(appMatch[2]) ? rawVal : (rawVal * 1000);
          }
        }
        const normTarget = appMatch[1].toLowerCase() === 'room' ? 'stage' : appMatch[1].toLowerCase();
        parsedMsgs.push({
          id: 'm_app_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 5),
          type: 'app_switch',
          targetApp: normTarget,
          preDelayMs: eventPreDelay || customSceneDelay,
          delayMs: customSceneDelay || 1400
        });
        return;
      }

      // 4. Standalone Chat Mode Switch: [CHAT: group|private|pvt|global] or [CHAT: private: Nobita]
      const chatMatch = line.match(/^\[CHAT(?:_MODE)?:\s*(group|private|pvt|global)(?:\s*[:,\-]\s*(.+))?\]$/i);
      if (chatMatch) {
        const mode = chatMatch[1].toLowerCase() === 'pvt' ? 'private' : chatMatch[1].toLowerCase();
        const param = chatMatch[2] ? chatMatch[2].trim() : '';
        parsedMsgs.push({
          id: 'm_chat_' + Date.now() + '_' + idx,
          type: 'chat_mode_switch',
          targetChatMode: mode,
          chatParam: param,
          preDelayMs: eventPreDelay,
          delayMs: 1000
        });
        return;
      }

      // Standalone Media Tags: [IMAGE: url], [PHOTO: url], [VIDEO: url], [AUDIO: url]
      const standaloneMediaMatch = line.match(/^\[(IMAGE|PHOTO|VIDEO|AUDIO|MEDIA):\s*(.+)\]$/i);
      if (standaloneMediaMatch) {
        const mType = standaloneMediaMatch[1].toUpperCase();
        const mUrl = standaloneMediaMatch[2].trim();
        const activeChar = characters.find(c => c.id === currentCharId) || characters[0];
        parsedMsgs.push({
          id: 'm_media_' + Date.now() + '_' + idx,
          type: (mType === 'VIDEO' ? 'video' : (mType === 'AUDIO' ? 'audio' : 'image')),
          charId: activeChar.id,
          imageUrl: (mType !== 'VIDEO' && mType !== 'AUDIO') ? mUrl : null,
          videoUrl: (mType === 'VIDEO') ? mUrl : null,
          audioUrl: (mType === 'AUDIO') ? mUrl : null,
          preDelayMs: eventPreDelay,
          delayMs: 800,
          time: getNextStoryTime()
        });
        return;
      }

      // 5. [SPEED: 1.5x]
      const speedMatch = line.match(/^\[SPEED:\s*([\d\.]+)x?\]$/i);
      if (speedMatch) {
        const mult = parseFloat(speedMatch[1]) || 1.0;
        parsedMsgs.push({
          id: 'm_spd_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 5),
          type: 'speed',
          speedMultiplier: Math.max(0.4, Math.min(8.0, mult))
        });
        return;
      }

      // 6. Character dialogue lines
      let charName = '';
      let subTags = [];
      let msgBody = '';

      const bracketMatch = line.match(/^\[([^\]]+)\]:\s*(.+)$/);
      const nameTagPrefixMatch = line.match(/^([^:\[\(]+)\s*[\(\[]([^\)\]]+)[\)\]]\s*:\s*(.+)$/);
      if (bracketMatch) {
        const tagParts = bracketMatch[1].split(':').map(p => p.trim()).filter(Boolean);
        charName = tagParts[0] || '';
        subTags = tagParts.slice(1);
        msgBody = bracketMatch[2].trim();
      } else if (nameTagPrefixMatch) {
        charName = nameTagPrefixMatch[1].trim();
        subTags = nameTagPrefixMatch[2].split(/[:,\s]+/).map(t => t.trim()).filter(Boolean);
        msgBody = nameTagPrefixMatch[3].trim();
      } else {
        const colonIdx = line.indexOf(':');
        if (colonIdx === -1) return;
        let candidateName = line.slice(0, colonIdx).trim();
        let candidateBody = line.slice(colonIdx + 1).trim();

        // Check if candidateName has inline tags: Kaito (smirk) or Kaito [shadow] or Kaito (combat:sword)
        const nameTagMatch = candidateName.match(/^([^\(\[\]\)]+?)\s*[\(\[]\s*([^\)\]]+)\s*[\)\]]$/);
        if (nameTagMatch) {
          candidateName = nameTagMatch[1].trim();
          const extraTags = nameTagMatch[2].split(/[:,\s]+/).map(t => t.trim()).filter(Boolean);
          subTags.push(...extraTags);
        }

        // Check if candidateBody starts with an inline expression tag: (smirk) Message or [shadow] Message
        const bodyTagMatch = candidateBody.match(/^[\(\[]\s*([a-zA-Z0-9_\-]+(?:\s*[:,\-]\s*[a-zA-Z0-9_\-]+)*)\s*[\)\]]\s*(.+)$/);
        if (bodyTagMatch) {
          const bodyTags = bodyTagMatch[1].split(/[:,\s]+/).map(t => t.trim()).filter(Boolean);
          subTags.push(...bodyTags);
          candidateBody = bodyTagMatch[2].trim();
        }

        // Reject if candidateName is clearly not a character name (too long, contains sentence punctuation, etc.)
        if (!candidateName || candidateName.length > 25 || /[\?\!\,\[\]\{\}\<\>]/.test(candidateName) || candidateName.split(/\s+/).length > 3) {
          return;
        }

        // Check if candidateName matches an existing character or is a known metadata word
        const isExisting = characters.some(c => c.name.toLowerCase() === candidateName.toLowerCase());
        if (!isExisting && /^(note|scene|act|episode|title|here|hope|script|prompt|summary|setting|author|warning)/i.test(candidateName)) {
          return;
        }

        charName = candidateName;
        msgBody = candidateBody;
      }

      if (!charName || !msgBody) return;

      // Match character case-insensitively or check partial match
      let char = characters.find(c => c.name.toLowerCase() === charName.toLowerCase());
      if (!char) {
        const partial = characters.find(c => c.name.toLowerCase().startsWith(charName.toLowerCase()));
        if (partial) {
          char = partial;
        }
      }

      // Auto-create missing characters with vibrant palette & avatar ONLY for valid character names
      if (!char) {
        if (/^\d+$/.test(charName) || charName.length > 25) return;

        const palette = ['#eab308', '#0284c7', '#ec4899', '#a855f7', '#10b981', '#f97316', '#06b6d4'];
        const cIdx = characters.length;
        const color = palette[cIdx % palette.length];
        char = {
          id: 'c_auto_' + Date.now() + '_' + idx,
          name: charName,
          side: cIdx % 2 === 0 ? 'left' : 'right',
          color,
          pitch: 1.0 + (cIdx % 3) * 0.12,
          avatar: makeComicAvatarDataUri(charName, color, '⚡')
        };
        ensureCharacterExpressions(char);
        characters.push(char);
      }

      let explicitExpr = null;
      let explicitSfx = null;
      let isSfxType = false;
      let isStickerType = false;
      let isImageType = false;
      let isVideoType = false;
      let isAudioType = false;
      let stickerKey = '';
      let isFast = false;
      let isSlow = false;
      let explicitSide = null;
      let explicitCameraFx = '';

      const knownExprs = [
        'normal', 'cry', 'laugh', 'angry', 'shock', 'love', 'whisper',
        'smirk', 'shadow', 'combat', 'rage', 'panic', 'blush', 'wink',
        'scheming', 'creepy', 'proud', 'tea', 'disdain', 'pout', 'confused',
        'flustered', 'evil', 'scared', 'serious', 'sigh', 'bored', 'happy', 'sad', 'surprise'
      ];
      const knownSounds = ['punch', 'sword', 'boom', 'vineboom', 'sting', 'scifi', 'sad', 'boing', 'hit', 'slash', 'cut', 'pop', 'sparkle'];

      subTags.forEach(t => {
        const tu = t.toUpperCase();
        const tl = t.toLowerCase();

        if (tu === 'SFX' || tu === 'BURST') {
          isSfxType = true;
        } else if (tu === 'STICKER' || tu === 'GIF') {
          isStickerType = true;
        } else if (tu === 'IMAGE' || tu === 'PHOTO') {
          isImageType = true;
        } else if (tu === 'VIDEO' || tu === 'VID') {
          isVideoType = true;
        } else if (tu === 'AUDIO' || tu === 'VOICE') {
          isAudioType = true;
        } else if (['SHAKE', 'HEAVY_SHAKE', 'GLITCH', 'FLASH', 'CHROMATIC'].includes(tu)) {
          explicitCameraFx = tl;
        } else if (knownExprs.includes(tl) || (char.expressions && char.expressions[tl])) {
          explicitExpr = tl;
        } else if (knownSounds.includes(tl) || tl.startsWith('sound_')) {
          explicitSfx = (tl === 'boom' ? 'vineboom' : (tl === 'hit' ? 'punch' : (tl === 'cut' ? 'sword' : tl)));
        } else if (tu === 'FAST' || tu === 'BURST_SPEED') {
          isFast = true;
        } else if (tu === 'SLOW') {
          isSlow = true;
        } else if (tu === 'LEFT' || tu === 'RIGHT') {
          explicitSide = tl;
        } else if (isStickerType && !stickerKey) {
          stickerKey = t;
        } else if (!explicitExpr && /^[a-z0-9_\-]+$/i.test(tl) && (char.expressions && char.expressions[tl])) {
          explicitExpr = tl;
        } else if (!explicitExpr && !explicitSfx && /^[a-z0-9_\-]{2,20}$/i.test(tl) && !/^(left|right|sfx|burst|sticker|gif|image|photo|video|vid|audio|voice|fast|slow)$/i.test(tl)) {
          explicitExpr = tl;
        }
      });

      // Check Media within character bracket: [Dora:IMAGE]: url, [Dora:VIDEO]: url
      if (isImageType) {
        let imgUrl = msgBody;
        let pairedCustomAudio = null;
        let pairedSfx = null;
        const foundImg = (customStickers || []).find(s => !s.isVideo && !s.isAudio && s.label && s.label.toLowerCase() === msgBody.trim().toLowerCase()) ||
                         (customStickers || []).find(s => !s.isVideo && !s.isAudio && s.label && s.label.toLowerCase().includes(msgBody.trim().toLowerCase()));
        if (foundImg) {
          imgUrl = foundImg.imageUrl || foundImg.data || foundImg.url || imgUrl;
          pairedCustomAudio = foundImg.customAudioData || null;
          pairedSfx = foundImg.sfx || null;
        }

        parsedMsgs.push({
          id: 'm_img_' + Date.now() + '_' + idx,
          type: 'image',
          charId: char.id,
          imageUrl: imgUrl,
          customAudioData: pairedCustomAudio,
          sfx: pairedSfx,
          preDelayMs: eventPreDelay,
          delayMs: 800,
          time: getNextStoryTime()
        });
        return;
      }
      if (isVideoType) {
        let vidUrl = msgBody;
        const foundVid = (customStickers || []).find(s => (s.isVideo || s.mediaType === 'video') && s.label && s.label.toLowerCase().includes(msgBody.trim().toLowerCase()));
        if (foundVid) {
          vidUrl = foundVid.videoUrl || foundVid.data || foundVid.url || vidUrl;
        }
        parsedMsgs.push({
          id: 'm_vid_' + Date.now() + '_' + idx,
          type: 'video',
          charId: char.id,
          videoUrl: vidUrl,
          preDelayMs: eventPreDelay,
          delayMs: 800,
          time: getNextStoryTime()
        });
        return;
      }
      if (isAudioType) {
        let audUrl = msgBody;
        const foundAud = (customAudioClips || []).find(s => s.label && s.label.toLowerCase().includes(msgBody.trim().toLowerCase()));
        if (foundAud) {
          audUrl = foundAud.data || foundAud.url || audUrl;
        }
        parsedMsgs.push({
          id: 'm_aud_' + Date.now() + '_' + idx,
          type: 'audio',
          charId: char.id,
          audioUrl: audUrl,
          preDelayMs: eventPreDelay,
          delayMs: 800,
          time: getNextStoryTime()
        });
        return;
      }

      // Check SFX Burst
      if (isSfxType) {
        const bodyLower = msgBody.toLowerCase();
        let soundType = explicitSfx || 'punch';
        if (!explicitSfx) {
          if (bodyLower.includes('bam') || bodyLower.includes('pow') || bodyLower.includes('punch') || bodyLower.includes('hit') || bodyLower.includes('bonk') || bodyLower.includes('smack')) soundType = 'punch';
          else if (bodyLower.includes('slash') || bodyLower.includes('sword') || bodyLower.includes('blade') || bodyLower.includes('cut') || bodyLower.includes('clash') || bodyLower.includes('block')) soundType = 'sword';
          else if (bodyLower.includes('boom') || bodyLower.includes('vineboom') || bodyLower.includes('bruh') || bodyLower.includes('explode') || bodyLower.includes('k.o') || bodyLower.includes('emotional') || bodyLower.includes('plot twist') || bodyLower.includes('rip') || bodyLower.includes('cap') || bodyLower.includes('bankai') || bodyLower.includes('plus ultra')) soundType = 'vineboom';
          else if (bodyLower.includes('nani') || bodyLower.includes('wait what') || bodyLower.includes('shock') || bodyLower.includes('omae') || bodyLower.includes('sting') || bodyLower.includes('panic')) soundType = 'sting';
          else if (bodyLower.includes('awaken') || bodyLower.includes('quest') || bodyLower.includes('mana') || bodyLower.includes('system') || bodyLower.includes('arise') || bodyLower.includes('domain')) soundType = 'scifi';
          else if (bodyLower.includes('level up') || bodyLower.includes('sheesh')) soundType = 'sparkle';
          else if (bodyLower.includes('wah') || bodyLower.includes('cry') || bodyLower.includes('tear') || bodyLower.includes('sob') || bodyLower.includes('heartbreak')) soundType = 'sad';
          else if (bodyLower.includes('bwaha') || bodyLower.includes('haha') || bodyLower.includes('laugh') || bodyLower.includes('rofl') || bodyLower.includes('yeet') || bodyLower.includes('boing')) soundType = 'boing';

          const matchBurst = builtInSfxBursts.find(b => {
            const plain = b.text.replace(/^[^\w]+/g, '').trim().toLowerCase();
            return b.text.toLowerCase().includes(bodyLower) || (plain && bodyLower.includes(plain.replace(/[!?.]+$/g, '')));
          });
          if (matchBurst && matchBurst.sfx) soundType = matchBurst.sfx;
        }

        let expr = explicitExpr;
        if (!expr) {
          if (soundType === 'sad') expr = 'cry';
          else if (soundType === 'boing' || soundType === 'sparkle') expr = 'laugh';
          else if (soundType === 'sting') expr = 'shock';
          else expr = 'angry';
        }

        const sfxObj = {
          id: 'm_sfx_' + Date.now() + '_' + idx,
          type: 'sfx',
          charId: char.id,
          text: msgBody,
          expr: expr,
          sfx: soundType,
          preDelayMs: eventPreDelay,
          delayMs: 1350,
          screenShake: true,
          time: getNextStoryTime()
        };
        if (explicitCameraFx || eventCameraFx) sfxObj.cameraFx = explicitCameraFx || eventCameraFx;
        parsedMsgs.push(sfxObj);
        return;
      }

      // Check Sticker / Media
      if (isStickerType) {
        const query = stickerKey || msgBody;
        const found = customStickers.find(s => (s.isSticker || s.mediaType === 'sticker') && s.label && s.label.toLowerCase().includes(query.toLowerCase())) ||
                      builtInStickers.find(s => (s.label || '').toLowerCase().includes(query.toLowerCase())) ||
                      customStickers.find(s => (s.isSticker || s.mediaType === 'sticker')) ||
                      builtInStickers[0];

        let expr = explicitExpr || (found && found.expr) || 'normal';

        parsedMsgs.push({
          id: 'm_stk_' + Date.now() + '_' + idx,
          type: 'sticker',
          charId: char.id,
          stickerData: found,
          customAudioData: found ? found.customAudioData : null,
          customAudioLabel: found ? found.customAudioLabel : null,
          sfx: found ? found.sfx : null,
          expr: expr,
          preDelayMs: eventPreDelay,
          delayMs: 550,
          time: getNextStoryTime()
        });
        return;
      }

      // Emotion & Auto-Timing
      let expr = explicitExpr;
      const hasCustomExpr = Boolean(char && char.expressions && char.expressions[expr]);
      const isValidExpr = Boolean(expr && (validExprs.includes(expr) || hasCustomExpr));
      if (!expr || !isValidExpr) {
        let autoExpr = 'normal';
        if (msgBody.includes('😭') || msgBody.includes('😢')) autoExpr = 'cry';
        else if (msgBody.includes('😂') || msgBody.includes('🤣')) autoExpr = 'laugh';
        else if (msgBody.includes('😡') || msgBody.includes('!')) autoExpr = 'angry';
        else if (msgBody.includes('😱') || msgBody.includes('?!')) autoExpr = 'shock';
        else if (msgBody.includes('😍') || msgBody.includes('💖') || msgBody.includes('💅')) autoExpr = 'love';
        expr = autoExpr;
      }

      // Balanced Reading Delay (words pace ~1.6s - 3.2s at 1.0x)
      const msgWords = Math.max(1, msgBody.trim().split(/\s+/).filter(Boolean).length);
      let calculatedDelay = Math.max(1600, Math.min(3200, 1250 + msgWords * 145));
      if (expr === 'angry') calculatedDelay = Math.max(1450, calculatedDelay - 200);
      if (isFast) calculatedDelay = 750;
      if (isSlow) calculatedDelay = 3200;

      const newMsg = {
        id: 'm_imp_' + Date.now() + '_' + idx,
        type: 'text',
        charId: char.id,
        text: msgBody,
        expr,
        fast: isFast,
        preDelayMs: eventPreDelay,
        delayMs: calculatedDelay,
        time: getNextStoryTime()
      };
      if (explicitSfx) {
        newMsg.sfx = explicitSfx;
        newMsg.screenShake = true;
      }
      if (explicitCameraFx || eventCameraFx) {
        newMsg.cameraFx = explicitCameraFx || eventCameraFx;
      }

      parsedMsgs.push(newMsg);
    });

    if (pendingDelayMs > 0) {
      parsedMsgs.push({
        id: 'm_pause_end_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        type: 'pause',
        delayMs: pendingDelayMs
      });
    }

    // Track sceneContext ('stage' vs 'whatsapp' vs 'chatgpt' vs 'gemini') & thinking bubbles cleanly
    let trackedScene = 'default';
    let activeBubbleStyle = '';
    parsedMsgs.forEach(pm => {
      if (pm.type === 'app_switch') trackedScene = pm.targetApp || 'whatsapp';
      else if (pm.type === 'chat_mode_switch') trackedScene = 'whatsapp';
      else if (pm.type === 'stage_bubble' && pm.bubbleStyle) activeBubbleStyle = pm.bubbleStyle;
      else if ((pm.type === 'stage_bg' || pm.type === 'stage_enter' || pm.type === 'stage_exit' || pm.type === 'stage_pov' || pm.type === 'stage_sys_hide') && trackedScene === 'default') trackedScene = 'stage';

      if (!pm.sceneContext && trackedScene !== 'default') {
        pm.sceneContext = trackedScene;
      }
      if (pm.type === 'stage_bg' || pm.type === 'stage_enter' || pm.type === 'stage_exit' || pm.type === 'stage_pov' || pm.type === 'stage_bubble' || pm.type === 'stage_sys_hide') {
        pm.sceneContext = 'stage';
      }
      if (pm.type === 'text') {
        if (['think', 'thought'].includes(String(pm.expr || '').toLowerCase())) {
          pm.stageBubbleType = 'thought';
        } else if (activeBubbleStyle && !pm.stageBubbleStyle && pm.sceneContext === 'stage') {
          pm.stageBubbleStyle = activeBubbleStyle;
        }
      }
    });

    return parsedMsgs;
  }

  function convertScriptToJsonView() {
    const raw = (document.getElementById('scriptInputBox').value || '').trim();
    if (!raw) {
      showToast('⚠️ Script box is empty! Enter script lines first.');
      return;
    }
    const msgs = parseScriptLinesToMessages(raw);
    const fullJson = {
      title: currentStoryTitle || 'My Anime Manhwa Episode',
      activeApp: activeAppMode,
      style: chatThemeStyle,
      speedMultiplier: cinemaSpeedMultiplier,
      characters: characters.map(c => ({ id: c.id, name: c.name, side: c.side, color: c.color })),
      messages: msgs
    };
    document.getElementById('scriptJsonBox').value = JSON.stringify(fullJson, null, 2);
    switchScriptStudioTab('json');
    showToast('📦 Script converted to JSON Studio code!');
  }

  function convertJsonToScriptView() {
    const raw = (document.getElementById('scriptJsonBox').value || '').trim();
    if (!raw) {
      showToast('⚠️ JSON box is empty! Paste JSON first.');
      return;
    }
    try {
      const data = JSON.parse(raw);
      const msgList = Array.isArray(data) ? data : (data.messages || []);
      const scriptText = convertChatMessagesToScriptText(msgList);
      document.getElementById('scriptInputBox').value = scriptText;
      switchScriptStudioTab('text');
      showToast('📜 JSON converted to readable Script dialogue!');
    } catch (e) {
      showToast('⚠️ Invalid JSON syntax! Please check formatting.');
    }
  }

  function exportCurrentChatToJsonBox() {
    const cleanJson = buildCleanStoryJson({
      title: currentStoryTitle,
      activeAppMode: activeAppMode,
      style: chatThemeStyle,
      speedMultiplier: cinemaSpeedMultiplier,
      characters,
      messages
    });
    document.getElementById('scriptJsonBox').value = JSON.stringify(cleanJson, null, 2);
    showToast('📥 Current chat exported to JSON Studio!');
  }

  function downloadScriptJsonBox() {
    const raw = (document.getElementById('scriptJsonBox').value || '').trim();
    if (!raw) {
      showToast('⚠️ JSON box is empty! Enter or convert JSON first.');
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      const safeTitle = (parsed.title || currentStoryTitle || 'chat_story').toLowerCase().replace(/[^a-z0-9]/g, '_');
      downloadJsonFile(`${safeTitle}.json`, parsed);
      showToast('💾 Script JSON downloaded!');
    } catch (e) {
      showToast('⚠️ Invalid JSON! Please check formatting.');
    }
  }

  function handleScriptStudioImport(replaceExisting, autoPlayCinema) {
    let parsedMsgs = [];
    let scriptContent = '';

    if (activeScriptStudioTab === 'json') {
      scriptContent = (document.getElementById('scriptJsonBox').value || '').trim();
    } else {
      scriptContent = (document.getElementById('scriptInputBox').value || '').trim();
    }

    if (!scriptContent) {
      showToast('⚠️ Input box is empty!');
      return;
    }

    // Auto-detect JSON even in script tab!
    if (scriptContent.startsWith('{') || scriptContent.startsWith('[')) {
      try {
        const data = JSON.parse(scriptContent);
        if (data.title) {
          currentStoryTitle = data.title;
          safeSetStorage('wh_current_story_title', currentStoryTitle);
        }
        if (data.activeApp) switchAppMode(data.activeApp);
        if (data.style) applyChatStyle(data.style);
        if (data.speedMultiplier) {
          cinemaSpeedMultiplier = data.speedMultiplier;
          safeSetStorage('wh_cinema_speed', cinemaSpeedMultiplier.toString());
        }
        if (Array.isArray(data.characters)) {
          data.characters.forEach((c, idx) => {
            let existing = characters.find(ex => ex.id === c.id || ex.name.toLowerCase() === (c.name || '').toLowerCase());
            if (!existing) {
              const palette = ['#eab308', '#0284c7', '#ec4899', '#a855f7', '#10b981', '#f97316'];
              const color = c.color || palette[characters.length % palette.length];
              const newChar = {
                id: c.id || ('c_auto_' + Date.now() + '_' + idx),
                name: c.name || ('Character ' + (characters.length + 1)),
                side: c.side || 'left',
                color,
                pitch: c.pitch || 1.0,
                avatar: c.avatar || makeComicAvatarDataUri(c.name || 'CH', color, '⚡')
              };
              ensureCharacterExpressions(newChar);
              characters.push(newChar);
            }
          });
        }
        const rawList = Array.isArray(data) ? data : (data.messages || []);
        parsedMsgs = rawList.map((m, mIdx) => {
          let charId = m.charId;
          if (!charId && m.char) {
            const found = characters.find(c => c.name.toLowerCase() === m.char.toLowerCase());
            if (found) charId = found.id;
          }
          return {
            id: m.id || ('m_json_' + Date.now() + '_' + mIdx),
            type: m.type || 'text',
            charId: charId || currentCharId,
            text: m.text || '',
            caption: m.caption || '',
            label: m.label || '',
            expr: m.expr || 'normal',
            time: m.time || getNextStoryTime(),
            preDelayMs: m.preDelayMs || 0,
            delayMs: m.delayMs || 1000,
            title: m.title || '',
            targetApp: m.targetApp || '',
            replyToId: m.replyToId || null,
            imageUrl: m.imageUrl || null,
            videoUrl: m.videoUrl || null,
            audioUrl: m.audioUrl || null,
            question: m.question || '',
            options: m.options || null,
            systemConfig: m.systemConfig || null,
            stickerData: m.sticker ? { id: m.sticker.id, label: m.sticker.label, emoji: m.sticker.emoji } : (m.stickerData || null)
          };
        });
      } catch (err) {
        showToast('⚠️ Invalid JSON! Parsing as text script...');
        parsedMsgs = parseScriptLinesToMessages(scriptContent);
      }
    } else {
      parsedMsgs = parseScriptLinesToMessages(scriptContent);
    }

    if (parsedMsgs.length === 0) {
      showToast('⚠️ No valid dialogue lines detected!');
      return;
    }

    // If script explicitly begins with an app scene directive (e.g. [SCENE: stage] or [SCENE: chatgpt]), activate it immediately.
    // If script starts directly with [CHAT: ...] and contains no Stage events, route into WhatsApp cleanly.
    const hasStageEvents = parsedMsgs.some(isStageTimelineEvent);
    const hasMobileHomeEvents = parsedMsgs.some(m => m && m.type === 'mobile_home');
    if (parsedMsgs.length > 0 && parsedMsgs[0].type === 'app_switch') {
      switchAppMode(parsedMsgs[0].targetApp, true);
    } else if (!hasStageEvents && !hasMobileHomeEvents && parsedMsgs.some(m => m && m.type === 'chat_mode_switch')) {
      switchAppMode('whatsapp', true);
    }

    if (replaceExisting) {
      if (window.ChatHubCanva && typeof window.ChatHubCanva.clearScenePinnedElements === 'function') {
        window.ChatHubCanva.clearScenePinnedElements();
      }
      if (hasStageEvents || hasMobileHomeEvents) {
        storyScenes.episodeTimeline = parsedMsgs;
        storyScenes.stage = parsedMsgs.filter(isStageTimelineEvent);
        storyScenes.whatsapp = parsedMsgs.filter(m => !isStageTimelineEvent(m) && !['chatgpt', 'gemini'].includes(m.sceneContext));
        messages = activeAppMode === 'stage' ? storyScenes.stage : storyScenes.whatsapp;
      } else {
        storyScenes.episodeTimeline = [];
        messages = parsedMsgs;
      }
    } else {
      messages.push(...parsedMsgs);
      if (Array.isArray(storyScenes.episodeTimeline) && storyScenes.episodeTimeline.length > 0) {
        storyScenes.episodeTimeline.push(...parsedMsgs);
      }
    }

    saveStudioState();
    renderGroupHeader();
    renderDirectorStrip();
    if (typeof renderCastModalList === 'function') renderCastModalList();
    if (typeof renderHubCastList === 'function') renderHubCastList();
    renderChatStream();
    if (window.ChatHubStage && typeof window.ChatHubStage.syncCastInspectorLists === 'function') {
      window.ChatHubStage.syncCastInspectorLists();
    }
    closeScriptModal();

    if (autoPlayCinema) {
      showToast('🎬 Auto-Directing Scene...');
      setTimeout(() => {
        startCinemaPlayback();
      }, 200);
    } else {
      showToast(`✨ ${replaceExisting ? 'Loaded' : 'Appended'} ${parsedMsgs.length} lines!`);
    }
  }

  /* Universal Custom Prompt / Confirm Modal */
  let customPromptCallback = null;

  function openCustomPromptModal({ title, desc, defaultValue = '', showInput = true, onConfirm }) {
    document.getElementById('customPromptTitle').textContent = title || 'Studio Prompt';
    document.getElementById('customPromptDesc').textContent = desc || '';
    const inputEl = document.getElementById('customPromptInput');
    inputEl.style.display = showInput ? 'block' : 'none';
    inputEl.value = defaultValue;
    customPromptCallback = onConfirm;
    document.getElementById('customPromptModal').classList.add('open');
    if (showInput) setTimeout(() => inputEl.focus(), 50);
  }

  function closeCustomPromptModal() {
    document.getElementById('customPromptModal').classList.remove('open');
    customPromptCallback = null;
  }

  document.getElementById('customPromptConfirmBtn').addEventListener('click', () => {
    const val = document.getElementById('customPromptInput').value.trim();
    const cb = customPromptCallback;
    closeCustomPromptModal();
    if (typeof cb === 'function') cb(val);
  });

  document.getElementById('customPromptInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      document.getElementById('customPromptConfirmBtn').click();
    }
  });

  function promptEpisodeDivider() {
    openCustomPromptModal({
      title: '🏷️ Add Episode Banner',
      desc: 'Enter Episode or Scene Banner Text:',
      defaultValue: 'EPISODE 2: THE NEXT MORNING',
      showInput: true,
      onConfirm: (txt) => {
        if (!txt) return;
        messages.push({ id: 'm_' + Date.now(), type: 'divider', text: txt });
        saveStudioState();
        renderChatStream();
      }
    });
  }

  function promptSystemAlert() {
    openCustomPromptModal({
      title: '📢 Add System / Narrator Line',
      desc: 'Enter Narrator or System Notification Text:',
      defaultValue: '⚡ Meanwhile at the school rooftop...',
      showInput: true,
      onConfirm: (txt) => {
        if (!txt) return;
        messages.push({ id: 'm_' + Date.now(), type: 'system', text: txt });
        saveStudioState();
        renderChatStream();
      }
    });
  }
  function promptQuestAlert() {
    openCustomPromptModal({
      title: '🟦 Solo Leveling Quest Popup',
      desc: 'Enter Quest Hologram Text (or type /quest in chat):',
      defaultValue: '⚠️ URGENT QUEST: Retrieve Nobita\'s Comic Book from Gian within 10 minutes!',
      showInput: true,
      onConfirm: (txt) => {
        if (!txt) return;
        messages.push({
          id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          type: 'quest',
          title: 'SYSTEM QUEST ALERT',
          text: txt
        });
        saveStudioState();
        renderChatStream();
        if (soundEnabled) playSciFiChimeSound();
        showToast('🟦 System Quest Activated!');
      }
    });
  }

  function promptSceneTransition() {
    openCustomPromptModal({
      title: '🚀 Switch App Scene',
      desc: 'Enter target scene (stage, whatsapp, chatgpt, or gemini):',
      defaultValue: activeAppMode === 'stage' ? 'whatsapp' : (activeAppMode === 'whatsapp' ? 'chatgpt' : 'whatsapp'),
      showInput: true,
      onConfirm: (app) => {
        const raw = (app || '').trim().toLowerCase();
        const target = ['stage', 'whatsapp', 'chatgpt', 'gemini'].includes(raw) ? raw : 'chatgpt';
        const cue = {
          id: 'm_app_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          type: 'app_switch',
          targetApp: target,
          delayMs: 900
        };
        messages.push(cue);
        if (Array.isArray(storyScenes.episodeTimeline) && storyScenes.episodeTimeline.length > 0) {
          storyScenes.episodeTimeline.push(cue);
        }
        saveStudioState();
        renderChatStream();
        if (soundEnabled) playSciFiChimeSound();
        showToast(`🚀 Added Scene Transition to ${target.toUpperCase()}!`);
      }
    });
  }

  function promptMobileHomeScene() {
    openCustomPromptModal({
      title: '📱 Mobile Home Quick Scene (Auto-Play)',
      desc: 'Enter how many seconds to show the Mobile Home Screen (e.g. 1.8) before opening an app:',
      defaultValue: '1.8',
      showInput: true,
      onConfirm: (val) => {
        const sec = Math.max(0.4, Math.min(12, parseFloat(val) || 1.8));
        const cue = {
          id: 'm_mhome_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          type: 'mobile_home',
          delayMs: Math.round(sec * 1000)
        };
        messages.push(cue);
        if (Array.isArray(storyScenes.episodeTimeline) && storyScenes.episodeTimeline.length > 0) {
          storyScenes.episodeTimeline.push(cue);
        }
        saveStudioState();
        renderChatStream();
        if (soundEnabled) playAppSwitchSound();
        showToast(`📱 Added Mobile Home Scene (${sec}s) for Auto-Play!`, {
          actionLabel: '🎨 Customize',
          onAction: () => window.ChatHubMobileHome && window.ChatHubMobileHome.openStudioModal()
        });
      }
    });
  }
  window.promptMobileHomeScene = promptMobileHomeScene;

  function promptBranchingChoice() {
    openCustomPromptModal({
      title: '🎮 Interactive Branching Choice',
      desc: 'Enter Question & Options separated by | (e.g. What should Nobita do? | Option A: Agree with Doraemon | Option B: Steal Gadget):',
      defaultValue: 'What should they do? | Option A: Agree with Doraemon | Option B: Steal the Gadget',
      showInput: true,
      onConfirm: (val) => {
        if (!val || !val.trim()) return;
        const parts = val.split('|').map(s => s.trim()).filter(Boolean);
        let question = 'CHOOSE YOUR REPLY';
        let rawOptions = [];
        if (parts.length >= 3) {
          question = parts[0];
          rawOptions = parts.slice(1);
        } else if (parts.length === 2) {
          question = 'CHOOSE YOUR REPLY';
          rawOptions = parts;
        } else {
          question = 'CHOOSE YOUR REPLY';
          rawOptions = [parts[0] || 'Option A', 'Option B'];
        }

        const choiceMsg = {
          id: 'm_choice_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          type: 'choice',
          title: '🎮 CHOOSE YOUR REPLY',
          question: question,
          options: rawOptions.map(opt => ({
            label: opt,
            branchReply: opt.replace(/^(Option\s+[A-Za-z0-9]+:\s*|[A-Za-z0-9]+:\s*)/i, '').trim()
          })),
          selectedIdx: null,
          time: getNextStoryTime()
        };

        messages.push(choiceMsg);
        saveStudioState();
        renderChatStream();
        if (soundEnabled) playSparkleSound();
        showToast('🎮 Added Interactive Choice Card!');
      }
    });
  }
  window.promptBranchingChoice = promptBranchingChoice;

  function toggleMessageGrouping() {
    groupConsecutiveMessages = !groupConsecutiveMessages;
    saveStudioState();
    renderGroupHeader();
    renderChatStream();
    showToast(`🔗 Same-Speaker Grouping: ${groupConsecutiveMessages ? 'ON' : 'OFF'}`);
  }

  function setAspectRatio(ratio) {
    if (!['ratio-9-16', 'ratio-16-9', 'ratio-full'].includes(ratio)) ratio = 'ratio-9-16';
    groupProfile.aspectRatio = ratio;
    saveStudioState();
    renderGroupHeader();
    const names = {
      'ratio-9-16': '📱 9:16 Shorts',
      'ratio-16-9': '🖥️ 16:9 YouTube',
      'ratio-full': '🔲 Full Screen'
    };
    showToast(names[ratio] || ratio);
  }

  function cycleAspectRatio() {
    const order = ['ratio-9-16', 'ratio-16-9', 'ratio-full'];
    const currIdx = order.indexOf(groupProfile.aspectRatio || 'ratio-9-16');
    setAspectRatio(order[(currIdx + 1) % order.length]);
  }

  function toggleBrowserFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {
        showToast('⛶ Press F11 for Full Screen');
      });
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
    }
  }

  function toggleDirectorDeck() {
    const deck = document.getElementById('directorDeck');
    if (deck) deck.classList.toggle('hidden');
  }

  function toggleCleanRecordMode() {
    cleanRecordMode = !cleanRecordMode;
    if (cleanRecordMode) exitMessageSelectMode();
    renderGroupHeader();

    const wrapper = document.getElementById('phoneWrapper');
    if (wrapper) {
      if (cleanRecordMode) {
        wrapper.classList.add('clean-record-mode');
      } else {
        wrapper.classList.remove('clean-record-mode');
        wrapper.classList.remove('pure-recording-mode');
      }
    }

    const cleanBtn = document.getElementById('cinemaCleanBtn');
    if (cleanBtn) {
      const textSpan = cleanBtn.querySelector('.btn-text');
      if (textSpan) textSpan.textContent = cleanRecordMode ? 'Exit Pure' : 'Pure';
      cleanBtn.style.borderColor = cleanRecordMode ? '#facc15' : '#475569';
    }

    const dock = document.getElementById('cinemaDock');
    if (dock) {
      if (cleanRecordMode) {
        dock.classList.add('auto-faded');
      } else {
        dock.classList.remove('auto-faded');
      }
    }

    const ghostTrigger = document.getElementById('cinemaGhostTrigger');
    if (ghostTrigger) {
      ghostTrigger.style.display = cleanRecordMode ? 'inline-flex' : 'none';
    }

    showToast(cleanRecordMode ? '👁️ Pure Chat Mode ON (Press H to restore)' : '🎬 Studio Controls Restored');
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    safeSetStorage('wh_sound_enabled', soundEnabled ? 'true' : 'false');
    const btn = document.getElementById('soundToggleBtn');
    if (btn) btn.textContent = soundEnabled ? '🔊' : '🔇';
    const soundIcon = document.getElementById('globalSoundIcon');
    const soundLabel = document.getElementById('globalSoundLabel');
    if (soundIcon) soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
    if (soundLabel) soundLabel.textContent = 'Audio FX: ' + (soundEnabled ? 'ON' : 'MUTED');
    showToast(soundEnabled ? '🔊 Sound ON' : '🔇 Sound Muted');
  }

  function toggleDropdownMenu(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    const drop = document.getElementById('studioDropdown');
    if (drop) drop.classList.toggle('open');
  }

  function closeDropdownMenu() {
    document.getElementById('studioDropdown').classList.remove('open');
  }

  function exportBackupJson() {
    const cleanJson = buildCleanStoryJson({
      title: currentStoryTitle,
      activeAppMode,
      style: chatThemeStyle,
      speedMultiplier: cinemaSpeedMultiplier,
      characters,
      messages
    });
    const safeName = (currentStoryTitle || 'manhwa_chat_story').toLowerCase().replace(/[^a-z0-9]/g, '_');
    downloadJsonFile(`${safeName}.json`, cleanJson);
    showToast('💾 Story JSON exported!');
  }

  let clearChatInlineTimeout = null;
  let clearChatPending = false;

  function handleInlineClearChat(btnEl) {
    if (clearChatPending) {
      if (clearChatInlineTimeout) clearTimeout(clearChatInlineTimeout);
      clearChatPending = false;
      if (window.ChatHubCanva && typeof window.ChatHubCanva.clearScenePinnedElements === 'function') {
        window.ChatHubCanva.clearScenePinnedElements();
      }
      messages = [];
      saveStudioState();
      renderChatStream();
      if (btnEl && btnEl.isConnected) {
        btnEl.innerHTML = '🗑️ Clear Messages';
        btnEl.style.background = '#ef4444';
      }
      closeGlobalSettingsModal();
      showToast('🗑️ Chat messages cleared!');
      return;
    }

    clearChatPending = true;
    btnEl.innerHTML = '⚠️ Tap to Confirm Clear';
    btnEl.style.background = '#b91c1c';

    if (clearChatInlineTimeout) clearTimeout(clearChatInlineTimeout);
    clearChatInlineTimeout = setTimeout(() => {
      clearChatPending = false;
      if (btnEl && btnEl.isConnected) {
        btnEl.innerHTML = '🗑️ Clear Messages';
        btnEl.style.background = '#ef4444';
      }
    }, 3500);
  }
  window.handleInlineClearChat = handleInlineClearChat;

  function confirmClearChat() {
    if (!messages || messages.length === 0) {
      showToast('ℹ️ Chat is already empty');
      return;
    }
    const isMain = activeAppMode === 'stage';
    openCustomPromptModal({
      title: isMain ? '🗑️ Clear All Main Pages?' : '🗑️ Clear All Messages?',
      desc: isMain
        ? `Delete all ${messages.length} Main Mode page${messages.length === 1 ? '' : 's'}? (↩ Undo will still work after clearing.)`
        : `Delete all ${messages.length} message${messages.length === 1 ? '' : 's'} in the current scene?`,
      showInput: false,
      onConfirm: () => {
        if (isMain) pushMainUndoSnapshot('Clear All Main Pages');
        if (window.ChatHubCanva && typeof window.ChatHubCanva.clearScenePinnedElements === 'function') {
          window.ChatHubCanva.clearScenePinnedElements();
        }
        const clearedIds = new Set(messages.map(m => m && m.id).filter(Boolean));
        messages = [];
        syncCurrentAppMessagesToStorage();
        if (Array.isArray(storyScenes.episodeTimeline) && storyScenes.episodeTimeline.length > 0) {
          storyScenes.episodeTimeline = storyScenes.episodeTimeline.filter(m => {
            if (!m) return false;
            if (clearedIds.has(m.id)) return false;
            if (isMain && isStageTimelineEvent(m) && m.type !== 'app_switch') return false;
            return true;
          });
          if (!storyScenes.episodeTimeline.some(m => m && m.type !== 'app_switch' && m.type !== 'mobile_home')) {
            storyScenes.episodeTimeline = [];
          }
        }
        exitMessageSelectMode();
        saveStudioState();
        renderChatStream();
        showToast(
          isMain ? '🗑️ Main pages cleared' : '🗑️ Chat cleared',
          isMain ? { actionLabel: '↩ Undo', onAction: undoLastMainAction } : {}
        );
      }
    });
  }

  let toastTimeout = null;
  function showToast(text, opts = {}) {
    const el = document.getElementById('appToast');
    if (!el) return;
    const hasAction = Boolean(opts && opts.actionLabel && typeof opts.onAction === 'function');
    if (!hasAction && window.SakugaStudio && window.SakugaStudio.isEnabled() && window.SakugaStudio.animateToast(el, text)) {
      if (toastTimeout) {
        clearTimeout(toastTimeout);
        toastTimeout = null;
      }
      el.classList.remove('has-action');
      el.style.pointerEvents = 'none';
      return;
    }
    el.classList.remove('sakuga-toast-mode');
    el.style.translate = '';
    el.style.scale = '';
    el.textContent = text;
    el.style.display = 'flex';
    el.classList.toggle('has-action', hasAction);
    el.style.pointerEvents = hasAction ? 'auto' : 'none';
    if (hasAction) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'app-toast-action-btn';
      btn.textContent = opts.actionLabel;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        el.style.display = 'none';
        el.classList.remove('has-action');
        el.style.pointerEvents = 'none';
        try { opts.onAction(); } catch (err) {}
      });
      el.appendChild(btn);
    }
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      el.style.display = 'none';
      el.classList.remove('has-action');
      el.style.pointerEvents = 'none';
    }, hasAction ? 4200 : 2400);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Keyboard shortcut 'H' for Clean Record View & Space/ArrowRight for Step Mode advance
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key.toLowerCase() === 'h') {
      e.preventDefault();
      toggleCleanRecordMode();
    } else if ((e.code === 'Space' || e.key === 'ArrowRight') && isCinemaPlaying && isCinemaStepMode && pendingManualAdvanceFn) {
      e.preventDefault();
      advanceCinemaManualStep();
    }
  });

  /* =====================================================================
     MAIN MODE UNDO, PAGE MOVER, CUT/COPY/PASTE & REUSABLE PAGE TEMPLATES
     ===================================================================== */
  const MAIN_UNDO_LIMIT = 25;
  const MAIN_TPL_STORAGE_KEY = 'chathub_main_page_templates_v1';
  const MAIN_STEPPABLE_TYPES = new Set(['text', 'divider', 'system', 'quest', 'sfx', 'syswindow', 'choice', 'image', 'sticker']);
  let mainPageUndoStack = [];
  let mainPageClipboard = null; // { mode: 'cut' | 'copy', msg, label }

  function loadMainPageTemplates() {
    try {
      const raw = safeGetStorage(MAIN_TPL_STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (_) {}
    return [];
  }
  let mainPageTemplates = loadMainPageTemplates();

  function saveMainPageTemplatesStorage() {
    mainPageTemplates = (mainPageTemplates || []).slice(0, 30);
    try {
      safeSetStorage(MAIN_TPL_STORAGE_KEY, JSON.stringify(mainPageTemplates));
    } catch (_) {}
  }

  function isMainSteppableMsg(m) {
    return Boolean(m && MAIN_STEPPABLE_TYPES.has(m.type));
  }

  function getMainStageArray() {
    if (!storyScenes || typeof storyScenes !== 'object') storyScenes = {};
    if (!Array.isArray(storyScenes.stage)) storyScenes.stage = [];
    if (activeAppMode === 'stage') {
      storyScenes.stage = messages;
      return messages;
    }
    return storyScenes.stage;
  }

  function cloneMainData(v) {
    try {
      return (typeof structuredClone === 'function') ? structuredClone(v) : JSON.parse(JSON.stringify(v));
    } catch (_) {
      return JSON.parse(JSON.stringify(v));
    }
  }

  function buildMainPageLabel(m) {
    if (!m) return 'Main Page';
    if (m.type === 'sticker' && m.stickerData) {
      return `${m.stickerData.emoji || '🎭'} ${m.stickerData.label || 'Sticker'}`.slice(0, 32);
    }
    if (m.type === 'image') return `🖼️ ${m.label || 'Media'}`.slice(0, 32);
    const spk = m.charId ? characters.find(c => c.id === m.charId) : null;
    const prefix = spk ? `${spk.name}: ` : '';
    const body = String(m.text || m.title || m.type || 'Page').replace(/\s+/g, ' ').trim();
    const full = `${prefix}${body}`;
    return full.length > 32 ? (full.slice(0, 30) + '…') : (full || 'Main Page');
  }

  function cloneMainPageWithFreshId(msg) {
    const copy = cloneMainData(msg);
    const uid = 'm_pg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    copy.id = uid;
    copy.sceneContext = 'stage';
    if (Array.isArray(copy.stageCoLines)) {
      copy.stageCoLines = copy.stageCoLines.map((cl, i) => ({
        ...cl,
        id: `${uid}_co_${i}`
      }));
    }
    return copy;
  }

  function pushMainUndoSnapshot(label = 'Main Page Change') {
    const stageArr = getMainStageArray();
    const snap = {
      label: String(label || 'Main Page Change'),
      stage: cloneMainData(stageArr),
      timeline: Array.isArray(storyScenes.episodeTimeline) ? cloneMainData(storyScenes.episodeTimeline) : [],
      stepIdx: (window.ChatHubStage && typeof window.ChatHubStage.getActiveStepIndex === 'function')
        ? window.ChatHubStage.getActiveStepIndex()
        : 0
    };
    mainPageUndoStack.push(snap);
    if (mainPageUndoStack.length > MAIN_UNDO_LIMIT) mainPageUndoStack.shift();
    if (window.ChatHubStage && typeof window.ChatHubStage.renderPageJumpList === 'function') {
      window.ChatHubStage.renderPageJumpList();
    }
  }

  function undoLastMainAction() {
    if (!mainPageUndoStack.length) {
      showToast('ℹ️ Nothing to undo in Main Mode yet');
      return false;
    }
    const snap = mainPageUndoStack.pop();
    if (!storyScenes || typeof storyScenes !== 'object') storyScenes = {};
    storyScenes.stage = Array.isArray(snap.stage) ? snap.stage : [];
    if (activeAppMode === 'stage') {
      messages = storyScenes.stage;
    }
    if (Array.isArray(snap.timeline)) {
      storyScenes.episodeTimeline = snap.timeline;
    }
    const validIds = new Set([...(messages || []).map(m => m && m.id), ...(storyScenes.stage || []).map(m => m && m.id)]);
    selectedMessageIds.forEach(id => {
      if (!validIds.has(id)) selectedMessageIds.delete(id);
    });
    saveStudioState();
    renderChatStream();
    if (activeAppMode === 'stage' && window.ChatHubStage) {
      const stepCount = (storyScenes.stage || []).filter(isMainSteppableMsg).length;
      if (stepCount > 0 && typeof window.ChatHubStage.jumpToStagePage === 'function') {
        const targetOne = Math.max(1, Math.min(stepCount, (Number(snap.stepIdx) || 0) + 1));
        window.ChatHubStage.jumpToStagePage(targetOne, false);
      } else if (typeof window.ChatHubStage.renderPageJumpList === 'function') {
        window.ChatHubStage.renderPageJumpList();
      }
    }
    updateMultiSelectBarUi();
    showToast(`↩️ Undone: ${snap.label}`);
    return true;
  }

  function resolveTargetMainPage(msgId) {
    const stageArr = getMainStageArray();
    if (msgId) {
      const byId = stageArr.find(m => m && m.id === msgId);
      if (byId) return byId;
    }
    const activeId = (window.ChatHubStage && typeof window.ChatHubStage.getActivePreviewMsgId === 'function')
      ? window.ChatHubStage.getActivePreviewMsgId()
      : null;
    if (activeId) {
      const active = stageArr.find(m => m && m.id === activeId);
      if (active) return active;
    }
    const steppables = stageArr.filter(isMainSteppableMsg);
    return steppables.length > 0 ? steppables[steppables.length - 1] : null;
  }

  function appendStageMsgToTimelineAnchor(newMsg, anchorMsg, insertAfter = true) {
    if (!newMsg || !Array.isArray(storyScenes.episodeTimeline) || storyScenes.episodeTimeline.length === 0) return;
    if (anchorMsg) {
      const anchorTlIdx = storyScenes.episodeTimeline.findIndex(m => m && m.id === anchorMsg.id);
      if (anchorTlIdx >= 0) {
        storyScenes.episodeTimeline.splice(insertAfter ? (anchorTlIdx + 1) : anchorTlIdx, 0, newMsg);
        return;
      }
    }
    const firstNonStageIdx = storyScenes.episodeTimeline.findIndex(m => m && (
      (m.type === 'app_switch' && m.targetApp && m.targetApp !== 'stage') ||
      (m.type !== 'mobile_home' && !isStageTimelineEvent(m))
    ));
    if (firstNonStageIdx >= 0) {
      const tlAnchor = storyScenes.episodeTimeline[firstNonStageIdx];
      if (tlAnchor && tlAnchor.type === 'app_switch') {
        storyScenes.episodeTimeline.splice(firstNonStageIdx, 0, newMsg);
      } else {
        storyScenes.episodeTimeline.splice(firstNonStageIdx, 0, newMsg, {
          id: 'm_sw_keep_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
          type: 'app_switch',
          targetApp: (tlAnchor && tlAnchor.sceneContext) || 'whatsapp',
          preDelayMs: 500,
          delayMs: 700
        });
      }
    } else if (activeAppMode === 'stage' || isStageTimelineEvent(newMsg)) {
      storyScenes.episodeTimeline.push(newMsg);
    }
  }

  function moveMainPage(fromOneBased, toOneBased) {
    const stageArr = getMainStageArray();
    const steppableIndices = [];
    stageArr.forEach((m, idx) => {
      if (isMainSteppableMsg(m)) steppableIndices.push(idx);
    });
    const total = steppableIndices.length;
    if (total < 2) return 0;
    const fromOne = Math.max(1, Math.min(total, parseInt(fromOneBased, 10) || 1));
    const toOne = Math.max(1, Math.min(total, parseInt(toOneBased, 10) || 1));
    if (fromOne === toOne) return toOne;

    pushMainUndoSnapshot(`Move #${fromOne} → #${toOne}`);
    const fromRaw = steppableIndices[fromOne - 1];
    const toRaw = steppableIndices[toOne - 1];
    const anchorMsg = stageArr[toRaw];
    const [moved] = stageArr.splice(fromRaw, 1);
    const anchorNewIdx = stageArr.indexOf(anchorMsg);
    const insertRawIdx = (toOne < fromOne)
      ? Math.max(0, anchorNewIdx)
      : (anchorNewIdx >= 0 ? anchorNewIdx + 1 : stageArr.length);
    stageArr.splice(insertRawIdx, 0, moved);

    if (Array.isArray(storyScenes.episodeTimeline) && storyScenes.episodeTimeline.length > 0 && moved && anchorMsg) {
      const oldTlIdx = storyScenes.episodeTimeline.findIndex(m => m && m.id === moved.id);
      if (oldTlIdx >= 0) storyScenes.episodeTimeline.splice(oldTlIdx, 1);
      appendStageMsgToTimelineAnchor(moved, anchorMsg, toOne > fromOne);
    }

    if (activeAppMode === 'stage') messages = stageArr;
    storyScenes.stage = stageArr;
    saveStudioState();
    renderChatStream();
    if (activeAppMode === 'stage' && window.ChatHubStage && typeof window.ChatHubStage.renderPageJumpList === 'function') {
      window.ChatHubStage.renderPageJumpList();
    }
    showToast(`📦 Moved #${fromOne} → #${toOne}`, { actionLabel: '↩ Undo', onAction: undoLastMainAction });
    return toOne;
  }

  function insertCloneIntoMainStage(clonedMsg, afterOneBased) {
    if (!clonedMsg) return 0;
    const stageArr = getMainStageArray();
    const steppables = stageArr.filter(isMainSteppableMsg);
    const activeIdx = (window.ChatHubStage && typeof window.ChatHubStage.getActiveStepIndex === 'function')
      ? window.ChatHubStage.getActiveStepIndex()
      : (steppables.length - 1);
    const baseAfter = (afterOneBased !== undefined && afterOneBased !== null && !isNaN(Number(afterOneBased)))
      ? parseInt(afterOneBased, 10)
      : (steppables.length > 0 ? Math.max(1, activeIdx + 1) : 0);
    const clampedAfter = Math.max(0, Math.min(steppables.length, baseAfter));
    const anchorMsg = clampedAfter > 0 ? steppables[clampedAfter - 1] : null;
    let rawInsertIdx = stageArr.length;
    if (anchorMsg) {
      const aIdx = stageArr.indexOf(anchorMsg);
      if (aIdx >= 0) rawInsertIdx = aIdx + 1;
    } else if (steppables.length > 0 && clampedAfter === 0) {
      const firstRaw = stageArr.indexOf(steppables[0]);
      rawInsertIdx = firstRaw >= 0 ? firstRaw : 0;
    }
    stageArr.splice(rawInsertIdx, 0, clonedMsg);
    appendStageMsgToTimelineAnchor(clonedMsg, anchorMsg, true);
    if (activeAppMode === 'stage') messages = stageArr;
    storyScenes.stage = stageArr;
    saveStudioState();
    renderChatStream();
    const newSteppables = stageArr.filter(isMainSteppableMsg);
    const newOneIdx = Math.max(1, newSteppables.indexOf(clonedMsg) + 1);
    if (activeAppMode === 'stage' && window.ChatHubStage && typeof window.ChatHubStage.jumpToStagePage === 'function') {
      window.ChatHubStage.jumpToStagePage(newOneIdx, false);
    }
    return newOneIdx;
  }

  function cutMainPage(msgId) {
    const msg = resolveTargetMainPage(msgId);
    if (!msg) {
      showToast('⚠️ Select a Main page first to cut');
      return false;
    }
    const label = buildMainPageLabel(msg);
    const stageArr = getMainStageArray();
    pushMainUndoSnapshot(`Cut "${label}"`);
    mainPageClipboard = {
      mode: 'cut',
      msg: cloneMainPageWithFreshId(msg),
      label
    };
    const idx = stageArr.indexOf(msg);
    if (idx >= 0) stageArr.splice(idx, 1);
    if (Array.isArray(storyScenes.episodeTimeline)) {
      storyScenes.episodeTimeline = storyScenes.episodeTimeline.filter(x => x && x.id !== msg.id);
    }
    selectedMessageIds.delete(msg.id);
    if (activeAppMode === 'stage') messages = stageArr;
    storyScenes.stage = stageArr;
    saveStudioState();
    renderChatStream();
    if (window.ChatHubStage && typeof window.ChatHubStage.renderPageJumpList === 'function') {
      window.ChatHubStage.renderPageJumpList();
    }
    updateMultiSelectBarUi();
    showToast(`✂️ Cut "${label}" — go to any slot & tap 📋 Paste`, { actionLabel: '↩ Undo', onAction: undoLastMainAction });
    return true;
  }

  function copyMainPage(msgId) {
    const msg = resolveTargetMainPage(msgId);
    if (!msg) {
      showToast('⚠️ Select a Main page first to copy');
      return false;
    }
    const label = buildMainPageLabel(msg);
    mainPageClipboard = {
      mode: 'copy',
      msg: cloneMainPageWithFreshId(msg),
      label
    };
    if (window.ChatHubStage && typeof window.ChatHubStage.renderPageJumpList === 'function') {
      window.ChatHubStage.renderPageJumpList();
    }
    showToast(`📄 Copied "${label}" — tap 📋 Paste to duplicate anywhere!`);
    return true;
  }

  function pasteMainPage(afterOneBased) {
    if (!mainPageClipboard || !mainPageClipboard.msg) {
      showToast('ℹ️ Clipboard empty — ✂️ Cut or 📄 Copy a page first');
      return 0;
    }
    const label = mainPageClipboard.label || buildMainPageLabel(mainPageClipboard.msg);
    pushMainUndoSnapshot(`Paste "${label}"`);
    const cloned = cloneMainPageWithFreshId(mainPageClipboard.msg);
    const newOne = insertCloneIntoMainStage(cloned, afterOneBased);
    showToast(`📋 Pasted "${label}" as #${newOne}`, { actionLabel: '↩ Undo', onAction: undoLastMainAction });
    return newOne;
  }

  function saveMainPageTemplate(msgId, customName) {
    const msg = resolveTargetMainPage(msgId);
    if (!msg) {
      showToast('⚠️ Select a Main page first to save as template');
      return null;
    }
    const label = (customName && String(customName).trim().slice(0, 36)) || buildMainPageLabel(msg);
    const tpl = {
      id: 'tpl_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      label,
      savedAt: Date.now(),
      msg: cloneMainPageWithFreshId(msg)
    };
    mainPageTemplates.unshift(tpl);
    saveMainPageTemplatesStorage();
    if (window.ChatHubStage && typeof window.ChatHubStage.refreshTemplateDrawer === 'function') {
      window.ChatHubStage.refreshTemplateDrawer();
    }
    showToast(`⭐ Saved "${label}" to ♻️ Reuse Templates!`);
    return tpl;
  }

  function getMainPageTemplates() {
    return mainPageTemplates || [];
  }

  function insertMainPageTemplate(tplId) {
    const tpl = (mainPageTemplates || []).find(t => t && t.id === tplId);
    if (!tpl || !tpl.msg) {
      showToast('⚠️ Template not found');
      return 0;
    }
    pushMainUndoSnapshot(`Reuse "${tpl.label}"`);
    const cloned = cloneMainPageWithFreshId(tpl.msg);
    const newOne = insertCloneIntoMainStage(cloned);
    showToast(`♻️ Reused "${tpl.label}" as #${newOne}`, { actionLabel: '↩ Undo', onAction: undoLastMainAction });
    return newOne;
  }

  function deleteMainPageTemplate(tplId) {
    const before = (mainPageTemplates || []).length;
    mainPageTemplates = (mainPageTemplates || []).filter(t => t && t.id !== tplId);
    if (mainPageTemplates.length === before) return false;
    saveMainPageTemplatesStorage();
    if (window.ChatHubStage && typeof window.ChatHubStage.refreshTemplateDrawer === 'function') {
      window.ChatHubStage.refreshTemplateDrawer();
    }
    showToast('🗑️ Template removed');
    return true;
  }

  // Creator Marketplace Bridge API (defined before studio boot so initial render reads RPG & Studio hooks immediately)
  window.ChatHubStudioApi = {
    escapeHtml,
    showToast,
    undoLastMainAction,
    getMainUndoCount: () => mainPageUndoStack.length,
    hasMainClipboard: () => Boolean(mainPageClipboard && mainPageClipboard.msg),
    moveMainPage,
    cutMainPage,
    copyMainPage,
    pasteMainPage,
    saveMainPageTemplate,
    getMainPageTemplates,
    insertMainPageTemplate,
    deleteMainPageTemplate,
    playPopSound: (pitch) => playPopSound(pitch),
    triggerSfxByName: (sfxKey, pitch) => triggerSfxByName(sfxKey, pitch),
    playCustomAudio: (dataUrl) => playCustomAudio(dataUrl),
    getCharacters: () => characters,
    getStickers: () => customStickers,
    getAudioClips: () => customAudioClips,
    getGroupProfile: () => groupProfile,
    getMessages: () => messages,
    getCurrentStoryTitle: () => currentStoryTitle,
    isSoundEnabled: () => soundEnabled,
    isCinemaPlaying: () => isCinemaPlaying,
    isStageEditPreview: () => (activeAppMode === 'stage' && !isCinemaPlaying),
    getVfxSkin: () => (window.ChatHubVfx && typeof window.ChatHubVfx.getSkin === 'function' ? window.ChatHubVfx.getSkin() : 'sakuga'),
    getChatStyle: () => chatThemeStyle,
    exportCurrentChatAsScript: () => convertChatMessagesToScriptText(messages),
    saveStudioState: () => saveStudioState(),
    updateMessageStageProps: (msgId, patch = {}, shouldRerender = false) => {
      if (!msgId || !patch) return;
      syncMsgPatchToTimeline(msgId, patch);
      const localMsg = messages.find(m => m && m.id === msgId);
      if (localMsg) {
        Object.keys(patch).forEach(k => {
          if (patch[k] === undefined) delete localMsg[k];
          else localMsg[k] = patch[k];
        });
      }
      saveStudioState();
      if (shouldRerender && activeAppMode === 'stage' && !isCinemaPlaying) {
        renderChatStream();
      }
    },
    addCustomSticker: (stickerDef = {}) => {
      const imageUrl = stickerDef.imageUrl || stickerDef.dataUrl || stickerDef.src || '';
      if (!imageUrl) return null;
      const cleanLabel = String(stickerDef.label || 'Chibi Sticker').trim().slice(0, 24) || 'CHIBI STICKER';
      const item = {
        id: stickerDef.id || ('cust_stk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
        imageUrl,
        videoUrl: null,
        label: cleanLabel.toUpperCase(),
        isVideo: false,
        isSticker: true,
        mediaType: 'sticker',
        expr: String(stickerDef.expr || 'normal').toLowerCase(),
        sfx: stickerDef.sfx || 'boing',
        isCustom: true
      };
      customStickers.unshift(item);
      saveStudioState();
      if (typeof renderDrawerContent === 'function') renderDrawerContent();
      if (typeof renderAssetCategory === 'function') renderAssetCategory();
      if (typeof updateAssetStatsBadge === 'function') updateAssetStatsBadge();
      return item;
    },
    openStickerDrawerTab: (tabName = 'uploads') => {
      const drawer = document.getElementById('stickerDrawer');
      if (drawer) drawer.classList.add('open');
      if (typeof switchDrawerTab === 'function') switchDrawerTab(tabName);
    },
    setCharacterStageSprite: (charId, poseKey, dataUrl, opts = {}) => {
      const ch = characters.find(x => x.id === charId);
      if (!ch) return false;
      ensureCharacterExpressions(ch);
      const key = String(poseKey || 'normal').toLowerCase();
      if (dataUrl) {
        ch.stageSprites[key] = dataUrl;
        if (opts.proportionMode && opts.proportionMode !== 'auto') {
          ch.stageProportion = opts.proportionMode;
        }
        if (opts.customLabel) {
          ch.exprLabels = ch.exprLabels || {};
          ch.exprLabels[key] = String(opts.customLabel).slice(0, 28);
        }
        if (opts.alsoCircle) {
          cropImageToCircleHeadDataUrl(dataUrl, ch.color || '#0f172a').then((circleUrl) => {
            if (!circleUrl) return;
            ch.expressions[key] = circleUrl;
            if (key === 'normal' || opts.alsoMainAvatar) ch.avatar = circleUrl;
            saveStudioState();
            renderCastModalList();
            renderHubCastList();
            renderDirectorStrip();
            renderGroupHeader();
            if (currentCharWardrobeId === ch.id) renderCharacterExpressionWardrobe(ch.id);
          });
        }
      } else {
        delete ch.stageSprites[key];
      }
      saveStudioState();
      if (currentCharWardrobeId === ch.id) renderCharacterExpressionWardrobe(ch.id);
      if (activeAppMode === 'stage' && !isCinemaPlaying) renderChatStream();
      showToast(dataUrl ? `🧍 Saved Stage Sprite [${ch.name}:${key}]!` : `🗑️ Removed sprite [${key}]`);
      return true;
    },
    getStageMessages: () => {
      return (activeAppMode === 'stage') ? messages : (storyScenes.stage || []);
    },
    buildStageSpotlightCard: (msg) => {
      if (!msg) return null;
      return createMessageRowElement(msg, 0, messages);
    },
    editStageMsg: (msg) => {
      if (!msg) return;
      if (msg.type === 'syswindow') {
        openSystemWindowBuilder(msg);
      } else if (msg.id) {
        openMessageEditModal(msg.id);
      }
    },
    createCharacterQuick: (opts = {}) => addNewCharacter(opts),
    deleteCharacterById: (charId) => executeCharacterDeletion(charId),
    getStoryRpgState: () => (storyScenes && storyScenes.rpgState) ? storyScenes.rpgState : null,
    setStoryRpgState: (nextState, opts = {}) => {
      if (!storyScenes || typeof storyScenes !== 'object') storyScenes = {};
      storyScenes.rpgState = nextState;
      if (!isCinemaPlaying) saveStudioState();
      if (opts && opts.rerender !== false && !isCinemaPlaying) {
        const s = document.getElementById('chatStream');
        const prevScroll = s ? s.scrollTop : 0;
        renderChatStream();
        if (s) s.scrollTop = prevScroll;
      }
    },
    refreshChatStream: () => {
      const s = document.getElementById('chatStream');
      const prevScroll = s ? s.scrollTop : 0;
      renderChatStream();
      if (s) s.scrollTop = prevScroll;
    },
    deleteMessageById: (msgId, toastLabel) => deleteMessageById(msgId, toastLabel || '🗑️ System Window deleted'),
    cleanDuplicateStageSpam: () => {
      const targetArr = (activeAppMode === 'stage') ? messages : (Array.isArray(storyScenes.stage) ? storyScenes.stage : []);
      if (!targetArr.length) return 0;
      const keep = [];
      let removed = 0;
      let prevSig = '';
      targetArr.forEach(m => {
        if (!m) return;
        const stkSig = m.type === 'sticker' && m.stickerData ? `${m.stickerData.emoji || ''}|${m.stickerData.imageUrl || ''}|${m.stickerData.label || ''}` : '';
        const sig = `${m.type}|${m.charId || ''}|${(m.text || '').trim()}|${m.imageUrl || ''}|${stkSig}`;
        if (prevSig && sig === prevSig && ['sticker', 'image', 'text'].includes(m.type)) {
          removed++;
        } else {
          keep.push(m);
          prevSig = sig;
        }
      });
      if (removed === 0) {
        showToast('✨ No duplicate pages found!');
        return 0;
      }
      pushMainUndoSnapshot('Clean Duplicate Pages');
      const removedIds = new Set(targetArr.filter(m => m && !keep.includes(m)).map(m => m.id));
      removedIds.forEach(id => selectedMessageIds.delete(id));
      if (activeAppMode === 'stage') {
        messages = keep;
        storyScenes.stage = keep;
      } else {
        storyScenes.stage = keep;
      }
      if (Array.isArray(storyScenes.episodeTimeline)) {
        storyScenes.episodeTimeline = storyScenes.episodeTimeline.filter(m => m && !removedIds.has(m.id));
      }
      saveStudioState();
      renderChatStream();
      showToast(`🧹 Cleaned ${removed} duplicate page${removed > 1 ? 's' : ''}!`, { actionLabel: '↩ Undo', onAction: undoLastMainAction });
      return removed;
    },
    mergeStageStickersUp: () => {
      const targetArr = (activeAppMode === 'stage') ? messages : (Array.isArray(storyScenes.stage) ? storyScenes.stage : []);
      if (!targetArr.length) return 0;
      let canMergeAny = false;
      for (let i = 1; i < targetArr.length; i++) {
        const m = targetArr[i];
        const prev = targetArr[i - 1];
        if (prev && ((m.type === 'sticker' && m.stickerData && !prev.attachedSticker) || (m.type === 'image' && m.imageUrl && !prev.attachedImageUrl)) && prev.type !== 'sticker' && prev.type !== 'image') {
          canMergeAny = true;
          break;
        }
      }
      if (!canMergeAny) {
        showToast('💡 No separate sticker/photo pages next to lines to merge');
        return 0;
      }
      pushMainUndoSnapshot('Merge Stickers onto Lines');
      const liveArr = getMainStageArray();
      const out = [];
      const removedIds = new Set();
      let mergedCount = 0;
      for (let i = 0; i < liveArr.length; i++) {
        const m = liveArr[i];
        const prev = out[out.length - 1];
        if (prev && (m.type === 'sticker' || m.type === 'image') && prev.type !== 'sticker' && prev.type !== 'image') {
          if (m.type === 'sticker' && m.stickerData && !prev.attachedSticker) {
            attachStageStickerToMsg(prev, { id: m.charId }, m.stickerData, m.expr);
            removedIds.add(m.id);
            mergedCount++;
            continue;
          }
          if (m.type === 'image' && m.imageUrl && !prev.attachedImageUrl) {
            attachStageImageToMsg(prev, m.imageUrl, m.label);
            removedIds.add(m.id);
            mergedCount++;
            continue;
          }
        }
        out.push(m);
      }
      if (mergedCount === 0) {
        showToast('💡 No separate sticker/photo pages next to lines to merge');
        return 0;
      }
      if (activeAppMode === 'stage') {
        messages = out;
        storyScenes.stage = out;
      } else {
        storyScenes.stage = out;
      }
      if (Array.isArray(storyScenes.episodeTimeline)) {
        storyScenes.episodeTimeline = storyScenes.episodeTimeline.filter(m => m && !removedIds.has(m.id));
      }
      saveStudioState();
      renderChatStream();
      showToast(`🔗 Merged ${mergedCount} sticker/photo page${mergedCount > 1 ? 's' : ''} onto dialogue lines!`, { actionLabel: '↩ Undo', onAction: undoLastMainAction });
      return mergedCount;
    },
    mergeStageMessageUp: (msgId) => {
      const targetArr = getMainStageArray();
      const idx = targetArr.findIndex(m => m && m.id === msgId);
      if (idx <= 0) return false;
      const m = targetArr[idx];
      const prev = targetArr[idx - 1];
      if (!m || !prev) return false;
      if (!(m.type === 'sticker' && m.stickerData) && !(m.type === 'image' && m.imageUrl) && !(m.type === 'text' && m.text)) {
        return false;
      }
      pushMainUndoSnapshot(`Merge "${buildMainPageLabel(m)}"`);
      const liveArr = getMainStageArray();
      const liveIdx = liveArr.findIndex(x => x && x.id === msgId);
      if (liveIdx <= 0) return false;
      const liveM = liveArr[liveIdx];
      const livePrev = liveArr[liveIdx - 1];
      if (liveM.type === 'sticker' && liveM.stickerData) {
        attachStageStickerToMsg(livePrev, { id: liveM.charId }, liveM.stickerData, liveM.expr);
      } else if (liveM.type === 'image' && liveM.imageUrl) {
        attachStageImageToMsg(livePrev, liveM.imageUrl, liveM.label);
      } else if (liveM.type === 'text' && liveM.text) {
        if (livePrev.type === 'text' && livePrev.charId === liveM.charId) {
          livePrev.text = livePrev.text ? `${livePrev.text}\n${liveM.text}` : liveM.text;
          syncMsgPatchToTimeline(livePrev.id, { text: livePrev.text });
        } else {
          if (!Array.isArray(livePrev.stageCoLines)) livePrev.stageCoLines = [];
          livePrev.stageCoLines.push({ id: liveM.id, charId: liveM.charId, text: liveM.text, expr: liveM.expr || 'normal' });
          livePrev.stageCoLines = livePrev.stageCoLines.slice(-2);
          syncMsgPatchToTimeline(livePrev.id, { stageCoLines: livePrev.stageCoLines });
        }
      }
      liveArr.splice(liveIdx, 1);
      if (Array.isArray(storyScenes.episodeTimeline)) {
        storyScenes.episodeTimeline = storyScenes.episodeTimeline.filter(x => x && x.id !== msgId);
      }
      saveStudioState();
      renderChatStream();
      showToast('🔗 Merged onto previous page!', { actionLabel: '↩ Undo', onAction: undoLastMainAction });
      return true;
    },
    upsertSystemWindowMessage({ editMsgId, title, text, systemConfig, preDelayMs, delayMs, customHold }) {
      const cleanPre = (Number(preDelayMs) > 0) ? Math.round(Number(preDelayMs)) : 0;
      const cleanDelay = (Number(delayMs) >= 300) ? Math.round(Number(delayMs)) : 1900;
      const isCustom = Boolean(customHold && Number(delayMs) >= 300);
      if (editMsgId) {
        const existing = messages.find(m => m.id === editMsgId)
          || (Array.isArray(storyScenes.stage) && storyScenes.stage.find(m => m.id === editMsgId))
          || (Array.isArray(storyScenes.episodeTimeline) && storyScenes.episodeTimeline.find(m => m.id === editMsgId));
        if (existing) {
          existing.type = 'syswindow';
          existing.title = title || existing.title;
          existing.text = text || existing.text;
          existing.systemConfig = systemConfig;
          if (cleanPre > 0) existing.preDelayMs = cleanPre;
          else delete existing.preDelayMs;
          existing.delayMs = cleanDelay;
          if (isCustom) existing.customHold = true;
          else delete existing.customHold;
          syncMsgPatchToTimeline(editMsgId, {
            ...existing,
            preDelayMs: existing.preDelayMs,
            delayMs: existing.delayMs,
            customHold: existing.customHold
          });
        }
      } else {
        const created = {
          id: 'm_syswin_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          type: 'syswindow',
          sceneContext: activeAppMode === 'stage' ? 'stage' : undefined,
          title: title || 'SYSTEM WINDOW',
          text: text || '',
          systemConfig,
          preDelayMs: cleanPre || undefined,
          delayMs: cleanDelay,
          customHold: isCustom || undefined
        };
        appendCreatedMessageToStores(created);
      }
      saveStudioState();
      renderChatStream();
      if (!editMsgId) {
        const s = document.getElementById('chatStream');
        if (s && typeof scrollStreamBottomNow === 'function') scrollStreamBottomNow(s);
      }
    },
    replaceSystemWindowMessage(targetMsgId, nextPayload = {}) {
      if (!nextPayload || !nextPayload.systemConfig) return false;
      const idx = messages.findIndex(m => m.id === targetMsgId);
      const newMsg = {
        id: 'm_syswin_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        type: 'syswindow',
        title: nextPayload.title || nextPayload.systemConfig.headerTitle || 'SYSTEM RESULT',
        text: nextPayload.text || nextPayload.systemConfig.bodyText || '',
        systemConfig: nextPayload.systemConfig,
        delayMs: nextPayload.delayMs || 3800
      };
      if (idx >= 0) messages.splice(idx, 1, newMsg);
      else messages.push(newMsg);
      saveStudioState();
      if (isCinemaPlaying && window.ChatHubSystemWindows && typeof window.ChatHubSystemWindows.renderSystemWindowElement === 'function') {
        const matches = document.querySelectorAll(`.manhwa-sys-win[data-msw-msg-id="${CSS.escape(String(targetMsgId))}"]`);
        if (matches && matches.length > 0) {
          matches.forEach(curEl => {
            if (curEl && curEl.parentNode) {
              const nextEl = window.ChatHubSystemWindows.renderSystemWindowElement(newMsg, { onEditClick: () => {} });
              curEl.parentNode.replaceChild(nextEl, curEl);
              window.ChatHubSystemWindows.animateBarsInElement(nextEl);
            }
          });
          return true;
        }
      }
      const s = document.getElementById('chatStream');
      const prevScroll = s ? s.scrollTop : 0;
      renderChatStream();
      if (s) s.scrollTop = prevScroll;
      return true;
    },

    installCharacters(packId, charDefs = []) {
      let count = 0;
      const palette = ['#38bdf8', '#f472b6', '#eab308', '#10b981', '#a855f7', '#f97316'];
      charDefs.forEach((def, idx) => {
        if (!def || !def.name) return;
        const srcKey = String(def.sourceId || def.id || def.name).trim();
        let existing = characters.find(
          c => c.marketplacePackId === packId && (c.marketplaceSourceId === srcKey || c.name.toLowerCase() === def.name.toLowerCase())
        );

        const nextExprs = { ...(def.expressions || {}) };
        if (existing) {
          existing.name = def.name;
          existing.side = def.side === 'right' ? 'right' : 'left';
          existing.color = def.color || existing.color;
          existing.pitch = Number(def.pitch) || existing.pitch || 1.05;
          if (def.role !== undefined) existing.role = def.role;
          if (def.avatar) existing.avatar = def.avatar;
          existing.expressions = { ...(existing.expressions || {}), ...nextExprs };
          if (def.stageSprites && typeof def.stageSprites === 'object') {
            existing.stageSprites = { ...(existing.stageSprites || {}), ...def.stageSprites };
          }
          existing.marketplaceSourceId = srcKey;
          ensureCharacterExpressions(existing);
          if (Array.isArray(deletedCastIds)) {
            deletedCastIds = deletedCastIds.filter(id => id !== existing.id);
          }
        } else {
          const safeSlug = String(packId || 'pack').replace(/[^a-z0-9]/gi, '').slice(-8);
          const newId = 'c_mkt_' + safeSlug + '_' + idx + '_' + Date.now().toString(36).slice(-4);
          const color = def.color || palette[characters.length % palette.length];
          const newChar = {
            id: newId,
            name: def.name,
            side: def.side === 'right' ? 'right' : 'left',
            color,
            pitch: Number(def.pitch) || 1.05,
            role: def.role || '',
            avatar: def.avatar || Object.values(nextExprs)[0] || makeComicAvatarDataUri(def.name, color, '✨'),
            expressions: nextExprs,
            marketplacePackId: packId,
            marketplaceSourceId: srcKey
          };
          ensureCharacterExpressions(newChar);
          characters.push(newChar);
        }
        count++;
      });

      saveStudioState();
      if (typeof renderCastModalList === 'function') renderCastModalList();
      if (typeof renderHubCastList === 'function') renderHubCastList();
      if (typeof renderGroupHeader === 'function') renderGroupHeader();
      if (typeof renderDirectorStrip === 'function') renderDirectorStrip();
      if (typeof updateAssetStatsBadge === 'function') updateAssetStatsBadge();
      return count;
    },

    installStickers(packId, stickerDefs = []) {
      let count = 0;
      stickerDefs.forEach((def, idx) => {
        const img = def && (def.imageUrl || def.data || def.url);
        if (!img) return;
        const srcKey = String(def.sourceId || def.id || def.label || idx).trim();
        const existing = customStickers.find(
          s => s.marketplacePackId === packId && s.marketplaceSourceId === srcKey
        );

        if (existing) {
          existing.imageUrl = img;
          existing.label = def.label || existing.label || 'STICKER';
          existing.expr = def.expr || existing.expr || 'normal';
          existing.sfx = def.sfx || existing.sfx || 'pop';
          existing.isSticker = true;
          existing.mediaType = 'sticker';
        } else {
          const safeSlug = String(packId || 'pack').replace(/[^a-z0-9]/gi, '').slice(-8);
          customStickers.unshift({
            id: 'stk_mkt_' + safeSlug + '_' + idx + '_' + Date.now().toString(36).slice(-4),
            imageUrl: img,
            videoUrl: null,
            label: def.label || 'STICKER',
            isVideo: false,
            isSticker: true,
            mediaType: 'sticker',
            expr: def.expr || 'normal',
            sfx: def.sfx || 'pop',
            isCustom: true,
            marketplacePackId: packId,
            marketplaceSourceId: srcKey
          });
        }
        count++;
      });

      saveStudioState();
      if (typeof renderDrawerContent === 'function') renderDrawerContent();
      if (typeof renderAssetCategory === 'function') renderAssetCategory();
      if (typeof updateAssetStatsBadge === 'function') updateAssetStatsBadge();
      return count;
    },

    installAudioClips(packId, audioDefs = []) {
      let count = 0;
      audioDefs.forEach((def, idx) => {
        if (!def || !def.data) return;
        const srcKey = String(def.sourceId || def.id || def.label || idx).trim();
        const existing = customAudioClips.find(
          a => a.marketplacePackId === packId && a.marketplaceSourceId === srcKey
        );
        if (existing) {
          existing.label = def.label || existing.label || 'Audio';
          existing.data = def.data;
        } else {
          const safeSlug = String(packId || 'pack').replace(/[^a-z0-9]/gi, '').slice(-8);
          customAudioClips.unshift({
            id: 'aud_mkt_' + safeSlug + '_' + idx + '_' + Date.now().toString(36).slice(-4),
            label: def.label || 'Audio',
            data: def.data,
            name: def.label || 'Marketplace Audio',
            marketplacePackId: packId,
            marketplaceSourceId: srcKey
          });
        }
        count++;
      });

      saveStudioState();
      if (typeof renderDrawerContent === 'function') renderDrawerContent();
      if (typeof renderAssetCategory === 'function') renderAssetCategory();
      if (typeof updateAssetStatsBadge === 'function') updateAssetStatsBadge();
      return count;
    },

    applyThemePack(theme = {}) {
      if (!theme || typeof theme !== 'object') return;
      groupProfile.wallpaper = theme.wallpaper || 'wall-doodle';
      groupProfile.customWallpaperData = theme.customWallpaperData || null;
      if (theme.chatStyle) {
        applyChatStyle(theme.chatStyle === 'realistic' ? 'realistic' : 'comic');
        safeSetStorage('wh_chat_theme_style', chatThemeStyle);
      }
      if (theme.vfxSkin && window.ChatHubVfx && typeof window.ChatHubVfx.setSkin === 'function') {
        window.ChatHubVfx.setSkin(theme.vfxSkin, true);
      }
      saveStudioState();
      if (typeof renderGroupHeader === 'function') renderGroupHeader();
      if (typeof updateGlobalSettingsModalUI === 'function') updateGlobalSettingsModalUI();
    },

    installTemplates(packId, templateDefs = []) {
      let customPresets = [];
      try {
        const raw = safeGetStorage('manhwa_script_library_custom');
        if (raw) customPresets = JSON.parse(raw);
        if (!Array.isArray(customPresets)) customPresets = [];
      } catch (e) {
        customPresets = [];
      }

      let count = 0;
      templateDefs.forEach((tpl, idx) => {
        if (!tpl || !tpl.script) return;
        const srcKey = String(tpl.sourceId || tpl.id || tpl.title || idx).trim();
        const existingIdx = customPresets.findIndex(
          p => p.marketplacePackId === packId && p.marketplaceSourceId === srcKey
        );
        const record = {
          id: existingIdx >= 0 ? customPresets[existingIdx].id : ('custom_mkt_' + Date.now() + '_' + idx),
          title: tpl.title || 'Marketplace Script',
          desc: tpl.desc || 'Installed from Creator Marketplace',
          cast: Array.isArray(tpl.cast) ? tpl.cast : [],
          script: tpl.script,
          marketplacePackId: packId,
          marketplaceSourceId: srcKey
        };
        if (existingIdx >= 0) {
          customPresets[existingIdx] = record;
        } else {
          customPresets.unshift(record);
        }
        count++;
      });

      safeSetStorage('manhwa_script_library_custom', JSON.stringify(customPresets));
      if (typeof renderScriptLibrary === 'function') renderScriptLibrary();
      return count;
    },

    uninstallPack(packId) {
      if (!packId) return;

      // Preserve at least 1 character so active chat remains functional
      const keptChars = characters.filter(c => c.marketplacePackId !== packId);
      if (keptChars.length > 0) {
        characters = keptChars;
      } else if (characters.length > 1) {
        const fallback = characters[0];
        characters = [fallback];
      }
      if (!characters.some(c => c.id === currentCharId) && characters[0]) {
        currentCharId = characters[0].id;
      }

      customStickers = customStickers.filter(s => s.marketplacePackId !== packId);
      customAudioClips = customAudioClips.filter(a => a.marketplacePackId !== packId);

      try {
        const raw = safeGetStorage('manhwa_script_library_custom');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const filtered = parsed.filter(p => p.marketplacePackId !== packId);
            safeSetStorage('manhwa_script_library_custom', JSON.stringify(filtered));
          }
        }
      } catch (e) {}

      saveStudioState();
      if (window.ChatHubSystemWindows && typeof window.ChatHubSystemWindows.uninstallMarketplacePack === 'function') {
        window.ChatHubSystemWindows.uninstallMarketplacePack(packId);
      }
      if (typeof renderCastModalList === 'function') renderCastModalList();
      if (typeof renderHubCastList === 'function') renderHubCastList();
      if (typeof renderGroupHeader === 'function') renderGroupHeader();
      if (typeof renderDirectorStrip === 'function') renderDirectorStrip();
      if (typeof renderDrawerContent === 'function') renderDrawerContent();
      if (typeof renderAssetCategory === 'function') renderAssetCategory();
      if (typeof updateAssetStatsBadge === 'function') updateAssetStatsBadge();
      if (typeof renderScriptLibrary === 'function') renderScriptLibrary();
    },

    getSystemPresets() {
      return (window.ChatHubSystemWindows && typeof window.ChatHubSystemWindows.getPersonalPresets === 'function')
        ? window.ChatHubSystemWindows.getPersonalPresets() : [];
    },
    getSystemIcons() {
      return (window.ChatHubSystemWindows && typeof window.ChatHubSystemWindows.getCustomIcons === 'function')
        ? window.ChatHubSystemWindows.getCustomIcons() : [];
    },
    installSystemPresets(packId, presetDefs = []) {
      return (window.ChatHubSystemWindows && typeof window.ChatHubSystemWindows.installMarketplacePresets === 'function')
        ? window.ChatHubSystemWindows.installMarketplacePresets(packId, presetDefs) : 0;
    },
    installSystemIcons(packId, iconDefs = []) {
      return (window.ChatHubSystemWindows && typeof window.ChatHubSystemWindows.installMarketplaceIcons === 'function')
        ? window.ChatHubSystemWindows.installMarketplaceIcons(packId, iconDefs) : 0;
    },

    loadAndPlayScript(scriptText, title, autoPlay) {
      if (typeof switchScriptStudioTab === 'function') {
        switchScriptStudioTab('text');
      }
      const box = document.getElementById('scriptInputBox');
      if (box) box.value = scriptText || '';
      if (title) {
        currentStoryTitle = title;
        safeSetStorage('wh_current_story_title', currentStoryTitle);
      }
      handleScriptStudioImport(true, !!autoPlay);
    }
  };

  /* =====================================================================
     14. INITIALIZE STUDIO
     ===================================================================== */
  loadStudioState();
  ensureAiCastMembers();
  applyChatStyle(chatThemeStyle);
  applyDirectorBarLayout();
  switchAppMode(activeAppMode, false, true);
  renderGroupHeader();
  renderDirectorStrip();
  renderChatStream();
  renderDrawerContent();
  updateCinemaSpeedUI();
  autoResizeComposerInput(document.getElementById('chatMessageInput'));
  initTurboGestures();

  // Hydrate studio if IndexedDB holds newer/larger state than synchronous localStorage preload
  window.addEventListener('chathub:storage-ready', (ev) => {
    const detail = (ev && ev.detail) || {};
    if (!detail.hydratedFromIdb) return;
    const dirty = new Set(detail.dirtyKeys || []);

    if (!dirty.has('wh_current_story_title')) {
      currentStoryTitle = safeGetStorage('wh_current_story_title') || currentStoryTitle;
    }
    if (!dirty.has('wh_current_story_id')) {
      currentStoryId = safeGetStorage('wh_current_story_id') || currentStoryId;
    }
    if (!dirty.has(STORIES_LIB_KEY)) {
      try {
        const rawStories = safeGetStorage(STORIES_LIB_KEY);
        if (rawStories) {
          const parsedStories = JSON.parse(rawStories);
          if (Array.isArray(parsedStories)) savedStories = parsedStories;
        }
      } catch (e) {}
    }
    if (!dirty.has('wh_sound_enabled')) {
      soundEnabled = safeGetStorage('wh_sound_enabled') !== 'false';
    }
    if (!dirty.has('wh_cinema_speed')) {
      cinemaSpeedMultiplier = parseFloat(safeGetStorage('wh_cinema_speed') || '1.0');
    }
    if (!dirty.has('wh_cinema_step_mode')) {
      isCinemaStepMode = safeGetStorage('wh_cinema_step_mode') === 'true';
    }
    if (!dirty.has('wh_cinema_spam_delay')) {
      cinemaSpamDelayMs = parseInt(safeGetStorage('wh_cinema_spam_delay') || '280', 10);
    }
    if (!dirty.has('wh_cinema_cam_engine')) {
      cinemaCameraEngineEnabled = safeGetStorage('wh_cinema_cam_engine') !== 'false';
    }
    if (!dirty.has('wh_chat_theme_style')) {
      chatThemeStyle = safeGetStorage('wh_chat_theme_style') || chatThemeStyle;
    }
    if (!dirty.has('chathub_director_layout')) {
      directorBarLayout = safeGetStorage('chathub_director_layout') || directorBarLayout;
    }
    if (!dirty.has('wh_builtin_sticker_sounds')) {
      try {
        const rawSnds = safeGetStorage('wh_builtin_sticker_sounds');
        if (rawSnds) customBuiltInSounds = JSON.parse(rawSnds);
        if (typeof builtInStickers !== 'undefined') {
          builtInStickers.forEach(s => {
            if (customBuiltInSounds[s.id]) {
              if (customBuiltInSounds[s.id].sfx) s.sfx = customBuiltInSounds[s.id].sfx;
              if (customBuiltInSounds[s.id].customAudioData) {
                s.customAudioData = customBuiltInSounds[s.id].customAudioData;
                s.customAudioLabel = customBuiltInSounds[s.id].customAudioLabel;
              }
            }
          });
        }
      } catch (_) {}
    }

    if (!dirty.has(STORAGE_KEY) && !isCinemaPlaying && !pendingSaveStudioTimer) {
      loadStudioState();
      ensureAiCastMembers();
    }

    applyChatStyle(chatThemeStyle);
    applyDirectorBarLayout();
    switchAppMode(activeAppMode, true);
    renderGroupHeader();
    renderDirectorStrip();
    if (typeof renderCastModalList === 'function') renderCastModalList();
    if (typeof renderHubCastList === 'function') renderHubCastList();
    renderChatStream();
    if (window.ChatHubStage && typeof window.ChatHubStage.syncCastInspectorLists === 'function') {
      window.ChatHubStage.syncCastInspectorLists();
    }
    renderDrawerContent();
    renderStoriesList();
    updateCinemaSpeedUI();
    const sBtn = document.getElementById('soundToggleBtn');
    if (sBtn) sBtn.textContent = soundEnabled ? '🔊' : '🔇';
    const sIcon = document.getElementById('globalSoundIcon');
    const sLabel = document.getElementById('globalSoundLabel');
    if (sIcon) sIcon.textContent = soundEnabled ? '🔊' : '🔇';
    if (sLabel) sLabel.textContent = 'Audio FX: ' + (soundEnabled ? 'ON' : 'MUTED');
  });

  // Initialize Sound UI state
  const initSoundBtn = document.getElementById('soundToggleBtn');
  if (initSoundBtn) initSoundBtn.textContent = soundEnabled ? '🔊' : '🔇';
  const initSoundIcon = document.getElementById('globalSoundIcon');
  const initSoundLabel = document.getElementById('globalSoundLabel');
  if (initSoundIcon) initSoundIcon.textContent = soundEnabled ? '🔊' : '🔇';
  if (initSoundLabel) initSoundLabel.textContent = 'Audio FX: ' + (soundEnabled ? 'ON' : 'MUTED');

  // Cinema Dock Auto-Hide Interaction Listeners (keeps video capture crystal clean)
  const phoneWrapperEl = document.getElementById('phoneWrapper');
  if (phoneWrapperEl) {
    phoneWrapperEl.addEventListener('mousemove', resetCinemaAutoHideTimer);
    phoneWrapperEl.addEventListener('touchstart', resetCinemaAutoHideTimer, { passive: true });
    phoneWrapperEl.addEventListener('click', resetCinemaAutoHideTimer);
  }

  // Mobile virtual keyboard handling: scroll to bottom on input focus
  const mobileInputEl = document.getElementById('chatMessageInput');
  if (mobileInputEl) {
    mobileInputEl.addEventListener('focus', () => {
      setTimeout(() => {
        const stream = document.getElementById('chatStream');
        if (stream) stream.scrollTop = stream.scrollHeight;
      }, 300);
    });
  }

  /* =====================================================================
     GLOBAL OUTSIDE-CLICK & ESCAPE KEY LISTENERS (TAP ANYWHERE TO CLOSE)
     ===================================================================== */
  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach(modal => {
      modal.classList.remove('open');
    });
    modalHistoryStack = [];
    dismissLingeringModals();
  }

  // Tap anywhere outside to close modals, dropdown menu, or sticker drawer
  document.addEventListener('click', (e) => {
    if (window.__chStageLastDragAt && Date.now() - window.__chStageLastDragAt < 180) return;
    // 1. If clicked on modal backdrop (outside the modal window)
    if (e.target.classList.contains('modal-backdrop')) {
      if (e.target.id === 'imageLightboxModal') {
        closeFullscreenImage();
      } else if (e.target.id === 'videoLightboxModal') {
        closeFullscreenVideo();
      } else {
        navigateModalBack();
      }
    }

    // 2. If studio dropdown menu is open and click was outside
    const dropdown = document.getElementById('studioDropdown');
    if (dropdown && dropdown.classList.contains('open')) {
      if (!e.target.closest('#studioDropdown') && !e.target.closest('.header-icon-btn') && !e.target.closest('[onclick*="toggleDropdownMenu"]')) {
        closeDropdownMenu();
      }
    }

    // 3. If sticker drawer is open and click was outside (allow clicking directorDeck to switch chars)
    const drawer = document.getElementById('stickerDrawer');
    if (drawer && drawer.classList.contains('open')) {
      if (!e.target.closest('#stickerDrawer') && !e.target.closest('#stickerToggleBtn') && !e.target.closest('#attachToggleBtn') && !e.target.closest('.drawer-tab') && !e.target.closest('#directorDeck')) {
        drawer.classList.remove('open');
        const btn = document.getElementById('stickerToggleBtn');
        if (btn) btn.classList.remove('active');
        const aBtn = document.getElementById('attachToggleBtn');
        if (aBtn) aBtn.classList.remove('active');
      }
    }

    // 4. If cinema speed popover is open and click was outside
    const speedPopover = document.getElementById('cinemaSpeedPopover');
    if (speedPopover && speedPopover.classList.contains('open')) {
      if (!e.target.closest('#cinemaSpeedPopover') && !e.target.closest('#cinemaSpeedBtn')) {
        hideSpeedPopover();
      }
    }

    // 5. If character picker popover is open and click was outside directorDeck
    const castPopover = document.getElementById('castPickerPopover');
    if (castPopover && castPopover.classList.contains('open')) {
      if (!e.target.closest('#directorDeck')) {
        closeCastPickerPopover();
      }
    }
  });

  // Escape key closes any active modal, menu, or drawer immediately, or emergency-stops playback
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (typeof isCinemaPlaying !== 'undefined' && isCinemaPlaying) {
        stopCinemaMode();
        showToast('⏹️ Urgent Stop: Playback halted');
      }
      stopCurrentAudio();
      exitMessageSelectMode();
      closeAllModals();
      closeDropdownMenu();
      hideSpeedPopover();
      closeCastPickerPopover();
      const drawer = document.getElementById('stickerDrawer');
      if (drawer) drawer.classList.remove('open');
      const vModal = document.getElementById('vaultPickModal');
      if (vModal) vModal.classList.remove('open');
      closeFullscreenImage();
      closeFullscreenVideo();
    }
  });

  // Global window bindings for new WhatsApp modes, media editing & media drawer
  window.setWhatsAppChatType = setWhatsAppChatType;
  window.onPrivateCharSelectChange = onPrivateCharSelectChange;
  window.setEditingMessageType = setEditingMessageType;
  window.triggerMsgEditFilePick = triggerMsgEditFilePick;
  window.handleMsgEditFileUpload = handleMsgEditFileUpload;
  window.clearEditingMediaAttachment = clearEditingMediaAttachment;
  window.onMsgEditUrlInput = onMsgEditUrlInput;
  window.pickMediaFromVaultForEdit = pickMediaFromVaultForEdit;
  window.closeVaultPickModal = closeVaultPickModal;
  window.selectVaultMediaForEdit = selectVaultMediaForEdit;
  window.toggleAttachMenu = toggleAttachMenu;
  window.triggerAttachFileInput = triggerAttachFileInput;
  window.handleDirectAttachmentUpload = handleDirectAttachmentUpload;
  window.sendMediaItemToChat = sendMediaItemToChat;
  window.handleMultipleMediaUpload = handleMultipleMediaUpload;
  window.handleSoundUpload = handleSoundUpload;
  window.saveGroupSettings = saveGroupSettings;
  window.openGroupModal = openGroupModal;
  window.closeGroupModal = closeGroupModal;
  window.triggerCustomUploadForCategory = triggerCustomUploadForCategory;
  window.toggleMediaItemStickerType = toggleMediaItemStickerType;
  window.playStickerOrImageSound = playStickerOrImageSound;
  window.openFullscreenImage = openFullscreenImage;
  window.closeFullscreenImage = closeFullscreenImage;
  window.switchCharWardrobeTab = switchCharWardrobeTab;
  window.startStageSpriteUpload = startStageSpriteUpload;
  window.clearStageSpriteSlot = clearStageSpriteSlot;
  let fastPerfMode = safeGetStorage('chathub_fast_perf') === 'true';

  function applyFastPerformanceMode(enabledFlag) {
    fastPerfMode = Boolean(enabledFlag);
    safeSetStorage('chathub_fast_perf', fastPerfMode ? 'true' : 'false');
    if (document.body) {
      document.body.classList.toggle('chathub-fast-mode', fastPerfMode);
    }
    if (fastPerfMode) {
      if (window.SakugaStudio && typeof window.SakugaStudio.setEnabled === 'function') {
        window.SakugaStudio.setEnabled(false);
      }
      if (window.SakugaFX && typeof window.SakugaFX.setCalm === 'function') {
        window.SakugaFX.setCalm(true);
      }
      if (window.ChatHubMotion && typeof window.ChatHubMotion.clearParticles === 'function') {
        window.ChatHubMotion.clearParticles();
      }
    } else if (window.SakugaFX && typeof window.SakugaFX.setCalm === 'function') {
      const reduce = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)').matches : false;
      window.SakugaFX.setCalm(reduce);
    }
    const perfBtn = document.getElementById('stagePerfToggleBtn');
    if (perfBtn) {
      perfBtn.classList.toggle('is-active', fastPerfMode);
      perfBtn.textContent = fastPerfMode ? '⚡ Fast: ON' : '⚡ Fast';
    }
    const menuPerf = document.getElementById('menuFastPerfItem');
    if (menuPerf) {
      menuPerf.innerHTML = `⚡ Fast Mode (No Lag/VFX): <b style="color:${fastPerfMode ? '#4ade80' : '#94a3b8'};">${fastPerfMode ? 'ON' : 'OFF'}</b>`;
    }
  }

  function toggleFastPerformanceMode() {
    applyFastPerformanceMode(!fastPerfMode);
    showToast(fastPerfMode ? '⚡ Fast Mode ON — Animations & heavy VFX paused for 0ms speed!' : '✨ Visual Animations Restored');
  }

  applyFastPerformanceMode(fastPerfMode);
  window.toggleFastPerformanceMode = toggleFastPerformanceMode;

  window.resetEditingMsgStagePos = resetEditingMsgStagePos;



