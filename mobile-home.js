/* ============================================================================
   MANHWA CHAT HUB — MOBILE HOME SCREEN & NATURAL APP-SWITCHING ENGINE (v1)
   Auto-Play Only on Main Canvas • Full Interactive Preview & Grid Customizer
   ============================================================================ */
(() => {
  'use strict';

  const STORAGE_KEY = 'chathub_mobile_home_v1';

  const WALLPAPER_PRESETS = [
    {
      id: 'aurora_night',
      label: '🌌 Aurora',
      css: 'radial-gradient(circle at 18% 18%, #3b82f6 0%, #312e81 42%, #0f172a 76%, #020617 100%)'
    },
    {
      id: 'neon_cyber',
      label: '⚡ Cyber',
      css: 'linear-gradient(155deg, #090d16 0%, #0e7490 38%, #6d28d9 72%, #020617 100%)'
    },
    {
      id: 'anime_dusk',
      label: '🌇 Dusk',
      css: 'linear-gradient(165deg, #311042 0%, #be185d 42%, #f97316 82%, #1e1b4b 100%)'
    },
    {
      id: 'sakura_glass',
      label: '🌸 Sakura',
      css: 'linear-gradient(160deg, #4c0519 0%, #9d174d 38%, #f472b6 76%, #1f2937 100%)'
    },
    {
      id: 'emerald_wave',
      label: '💚 Emerald',
      css: 'linear-gradient(160deg, #022c22 0%, #065f46 42%, #0d9488 78%, #020617 100%)'
    },
    {
      id: 'amoled_dark',
      label: '🌑 AMOLED',
      css: 'radial-gradient(circle at 50% 24%, #1e293b 0%, #090d16 55%, #000000 100%)'
    }
  ];

  const ICON_PRESETS = {
    whatsapp: {
      label: 'WhatsApp',
      bg: 'linear-gradient(145deg, #25d366 0%, #128c7e 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M32 10C19.85 10 10 19.6 10 31.45c0 4.02 1.13 7.79 3.1 11.01L10.5 53.5l11.42-2.96A22.2 22.2 0 0 0 32 52.9c12.15 0 22-9.6 22-21.45C54 19.6 44.15 10 32 10Z" stroke="#fff" stroke-width="3.6" stroke-linejoin="round"/><path d="M24.8 22.6c-.5-1.15-1.05-1.18-1.56-1.2h-1.34c-.46 0-1.22.18-1.86.88-.64.7-2.44 2.38-2.44 5.8 0 3.42 2.5 6.72 2.84 7.18.35.46 4.82 7.66 11.88 10.44 5.88 2.32 7.08 1.86 8.36 1.74 1.28-.12 4.12-1.68 4.7-3.3.58-1.62.58-3.01.4-3.3-.17-.3-.63-.47-1.33-.82-.7-.35-4.12-2.03-4.76-2.26-.64-.24-1.1-.35-1.57.35-.46.7-1.8 2.26-2.2 2.72-.4.46-.81.52-1.51.17-.7-.35-2.95-1.08-5.62-3.45-2.08-1.84-3.48-4.12-3.89-4.82-.4-.7-.04-1.08.3-1.43.32-.32.7-.81 1.05-1.22.35-.4.46-.7.7-1.16.23-.46.12-.87-.06-1.22-.17-.35-1.52-3.78-2.14-5.16Z" fill="#fff"/></svg>`
    },
    chatgpt: {
      label: 'ChatGPT',
      bg: 'linear-gradient(145deg, #111827 0%, #10a37f 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M47.6 26.8a11.3 11.3 0 0 0-.98-9.3 11.4 11.4 0 0 0-12.3-5.47A11.3 11.3 0 0 0 25.8 8.3a11.4 11.4 0 0 0-10.9 7.9 11.3 11.3 0 0 0-7.55 5.48 11.4 11.4 0 0 0 1.4 13.4 11.3 11.3 0 0 0 .97 9.3 11.4 11.4 0 0 0 12.3 5.47 11.3 11.3 0 0 0 8.53 3.74 11.4 11.4 0 0 0 10.9-7.9 11.3 11.3 0 0 0 7.55-5.48 11.4 11.4 0 0 0-1.4-13.4Z" stroke="#fff" stroke-width="3.2" stroke-linejoin="round"/><path d="M25.8 18.6v26.8M38.2 18.6v26.8M18.6 25.4l26.8 13.2M45.4 25.4 18.6 38.6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.88"/></svg>`
    },
    gemini: {
      label: 'Gemini',
      bg: 'linear-gradient(145deg, #0f172a 0%, #312e81 55%, #1d4ed8 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="mhGemG" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#60a5fa"/><stop offset="50%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#f472b6"/></linearGradient></defs><path d="M32 8c2.6 13.6 10.4 21.4 24 24-13.6 2.6-21.4 10.4-24 24-2.6-13.6-10.4-21.4-24-24 13.6-2.6 21.4-10.4 24-24Z" fill="url(#mhGemG)" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/></svg>`
    },
    phone: {
      label: 'Phone',
      bg: 'linear-gradient(145deg, #4ade80 0%, #16a34a 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M21 15h6l3 9-4 3.5c2.2 4.3 5.7 7.8 10 10L39.5 34l9.5 3v6a4 4 0 0 1-4.3 4C27.2 45.8 18.2 36.8 17 19.3A4 4 0 0 1 21 15Z" fill="#fff"/></svg>`
    },
    messages: {
      label: 'Messages',
      bg: 'linear-gradient(145deg, #60a5fa 0%, #2563eb 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 28c0-8.8 8-16 18-16s18 7.2 18 16-8 16-18 16c-2.6 0-5.1-.5-7.3-1.4L15 47l2.5-7.4C15.3 36.3 14 32.3 14 28Z" fill="#fff"/><circle cx="24" cy="28" r="2.4" fill="#2563eb"/><circle cx="32" cy="28" r="2.4" fill="#2563eb"/><circle cx="40" cy="28" r="2.4" fill="#2563eb"/></svg>`
    },
    browser: {
      label: 'Browser',
      bg: 'linear-gradient(145deg, #38bdf8 0%, #0284c7 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="19" stroke="#fff" stroke-width="3.2"/><path d="M13 32h38M32 13c5.5 5 8.5 11.5 8.5 19s-3 14-8.5 19c-5.5-5-8.5-11.5-8.5-19s3-14 8.5-19Z" stroke="#fff" stroke-width="2.8"/></svg>`
    },
    camera: {
      label: 'Camera',
      bg: 'linear-gradient(145deg, #64748b 0%, #1e293b 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="12" y="19" width="40" height="29" rx="7" fill="#fff"/><path d="M23 19l3.2-5h11.6l3.2 5" fill="#fff"/><circle cx="32" cy="33.5" r="8" fill="#1e293b" stroke="#94a3b8" stroke-width="2.5"/><circle cx="44" cy="25" r="2" fill="#38bdf8"/></svg>`
    },
    gallery: {
      label: 'Gallery',
      bg: 'linear-gradient(145deg, #ffffff 0%, #e2e8f0 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="18" r="7" fill="#f43f5e"/><circle cx="45" cy="27" r="7" fill="#f59e0b"/><circle cx="40" cy="43" r="7" fill="#10b981"/><circle cx="24" cy="43" r="7" fill="#3b82f6"/><circle cx="19" cy="27" r="7" fill="#a855f7"/><circle cx="32" cy="32" r="5" fill="#fff"/></svg>`
    },
    notes: {
      label: 'Notes',
      bg: 'linear-gradient(145deg, #fef08a 0%, #f59e0b 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="16" y="13" width="32" height="38" rx="6" fill="#fff"/><path d="M22 24h20M22 32h20M22 40h13" stroke="#d97706" stroke-width="3.2" stroke-linecap="round"/></svg>`
    },
    clock: {
      label: 'Clock',
      bg: 'linear-gradient(145deg, #1e293b 0%, #090d16 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="19" fill="#0f172a" stroke="#f8fafc" stroke-width="3"/><path d="M32 20v12l8 5" stroke="#facc15" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    maps: {
      label: 'Maps',
      bg: 'linear-gradient(145deg, #ecfeff 0%, #bae6fd 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M32 13c-8.3 0-15 6.6-15 14.8 0 11 15 24.2 15 24.2s15-13.2 15-24.2C47 19.6 40.3 13 32 13Z" fill="#ef4444"/><circle cx="32" cy="27.5" r="5.5" fill="#fff"/></svg>`
    },
    music: {
      label: 'Music',
      bg: 'linear-gradient(145deg, #fb7185 0%, #e11d48 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M26 42V18l21-4v24" stroke="#fff" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="21" cy="43" r="6" fill="#fff"/><circle cx="42" cy="39" r="6" fill="#fff"/></svg>`
    },
    calculator: {
      label: 'Calc',
      bg: 'linear-gradient(145deg, #334155 0%, #0f172a 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="17" y="12" width="30" height="40" rx="5" stroke="#fff" stroke-width="2.8"/><rect x="22" y="17" width="20" height="7" rx="2" fill="#38bdf8"/><circle cx="24" cy="32" r="2.6" fill="#fff"/><circle cx="32" cy="32" r="2.6" fill="#fff"/><circle cx="40" cy="32" r="2.6" fill="#f59e0b"/><circle cx="24" cy="41" r="2.6" fill="#fff"/><circle cx="32" cy="41" r="2.6" fill="#fff"/><circle cx="40" cy="41" r="2.6" fill="#f59e0b"/></svg>`
    },
    files: {
      label: 'Files',
      bg: 'linear-gradient(145deg, #38bdf8 0%, #1d4ed8 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13 21a5 5 0 0 1 5-5h10l4 5h14a5 5 0 0 1 5 5v19a5 5 0 0 1-5 5H18a5 5 0 0 1-5-5V21Z" fill="#fff"/></svg>`
    },
    weather: {
      label: 'Weather',
      bg: 'linear-gradient(145deg, #38bdf8 0%, #0369a1 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="26" cy="25" r="8" fill="#facc15"/><path d="M24 44h21a7 7 0 0 0 0-14 10 10 0 0 0-19.2-2.2A8.5 8.5 0 0 0 24 44Z" fill="#fff"/></svg>`
    },
    settings: {
      label: 'Settings',
      bg: 'linear-gradient(145deg, #64748b 0%, #334155 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="8" stroke="#fff" stroke-width="3.6"/><path d="M32 13v5M32 46v5M13 32h5M46 32h5M18.6 18.6l3.5 3.5M41.9 41.9l3.5 3.5M45.4 18.6l-3.5 3.5M22.1 41.9l-3.5 3.5" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></svg>`
    },
    youtube: {
      label: 'YouTube',
      bg: 'linear-gradient(145deg, #ef4444 0%, #b91c1c 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="11" y="18" width="42" height="28" rx="8" fill="#fff"/><polygon points="28,25 41,32 28,39" fill="#dc2626"/></svg>`
    },
    instagram: {
      label: 'Insta',
      bg: 'linear-gradient(135deg, #f59e0b 0%, #ec4899 52%, #7c3aed 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="15" y="15" width="34" height="34" rx="9" stroke="#fff" stroke-width="3.4"/><circle cx="32" cy="32" r="7.5" stroke="#fff" stroke-width="3.2"/><circle cx="42" cy="22" r="2.4" fill="#fff"/></svg>`
    },
    tiktok: {
      label: 'TikTok',
      bg: 'linear-gradient(145deg, #090d16 0%, #1e1b4b 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M36 15v23a8 8 0 1 1-6-7.7" stroke="#22d3ee" stroke-width="4" stroke-linecap="round"/><path d="M38 15c2.2 5 6.4 8 11 8.5" stroke="#fb7185" stroke-width="4" stroke-linecap="round"/><path d="M37 15v23a8 8 0 1 1-6-7.7M37 15c2.2 5 6.4 8 11 8.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>`
    },
    discord: {
      label: 'Discord',
      bg: 'linear-gradient(145deg, #6366f1 0%, #4338ca 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 22c4.5-3 9-4 14-4s9.5 1 14 4c3 6 4 13 3 21-4 3-8 4.5-11 5l-2-3.5M18 22c-3 6-4 13-3 21 4 3 8 4.5 11 5l2-3.5" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="25.5" cy="33" r="3" fill="#fff"/><circle cx="38.5" cy="33" r="3" fill="#fff"/></svg>`
    },
    system: {
      label: 'System',
      bg: 'linear-gradient(145deg, #0284c7 0%, #041226 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="32,11 51,22 51,42 32,53 13,42 13,22" stroke="#00f0ff" stroke-width="3.2" fill="rgba(0,240,255,0.14)"/><circle cx="32" cy="32" r="6" fill="#00f0ff"/></svg>`
    },
    mail: {
      label: 'Mail',
      bg: 'linear-gradient(145deg, #38bdf8 0%, #0284c7 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="12" y="18" width="40" height="28" rx="5" fill="#fff"/><path d="M14 21l18 13 18-13" stroke="#0284c7" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    calendar: {
      label: 'Calendar',
      bg: 'linear-gradient(145deg, #ffffff 0%, #f1f5f9 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="13" y="15" width="38" height="36" rx="7" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><path d="M13 22a7 7 0 0 1 7-7h24a7 7 0 0 1 7 7v4H13v-4Z" fill="#ef4444"/><text x="32" y="43" fill="#0f172a" font-size="18" font-weight="900" font-family="sans-serif" text-anchor="middle">2</text></svg>`
    },
    store: {
      label: 'Store',
      bg: 'linear-gradient(145deg, #a855f7 0%, #6366f1 100%)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17 24h30l-2.5 25h-25L17 24Z" fill="#fff"/><path d="M24 24v-3a8 8 0 0 1 16 0v3" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>`
    }
  };

  const COLOR_SWATCHES = [
    'linear-gradient(145deg, #25d366 0%, #128c7e 100%)',
    'linear-gradient(145deg, #111827 0%, #10a37f 100%)',
    'linear-gradient(145deg, #0f172a 0%, #312e81 55%, #1d4ed8 100%)',
    'linear-gradient(145deg, #38bdf8 0%, #0284c7 100%)',
    'linear-gradient(145deg, #ef4444 0%, #b91c1c 100%)',
    'linear-gradient(145deg, #f59e0b 0%, #d97706 100%)',
    'linear-gradient(145deg, #ec4899 0%, #9d174d 100%)',
    'linear-gradient(145deg, #a855f7 0%, #6366f1 100%)',
    'linear-gradient(145deg, #475569 0%, #0f172a 100%)',
    'linear-gradient(145deg, #ffffff 0%, #e2e8f0 100%)'
  ];

  function createDefaultApps() {
    return [
      { id: 'app_wa', name: 'WhatsApp', iconKey: 'whatsapp', customIcon: '', bg: ICON_PRESETS.whatsapp.bg, badge: 3, targetApp: 'whatsapp', zone: 'grid', slot: 0 },
      { id: 'app_gpt', name: 'ChatGPT', iconKey: 'chatgpt', customIcon: '', bg: ICON_PRESETS.chatgpt.bg, badge: 0, targetApp: 'chatgpt', zone: 'grid', slot: 1 },
      { id: 'app_gem', name: 'Gemini', iconKey: 'gemini', customIcon: '', bg: ICON_PRESETS.gemini.bg, badge: 0, targetApp: 'gemini', zone: 'grid', slot: 2 },
      { id: 'app_notes', name: 'Notes', iconKey: 'notes', customIcon: '', bg: ICON_PRESETS.notes.bg, badge: 0, targetApp: 'none', zone: 'grid', slot: 3 },
      { id: 'app_gallery', name: 'Gallery', iconKey: 'gallery', customIcon: '', bg: ICON_PRESETS.gallery.bg, badge: 0, targetApp: 'none', zone: 'grid', slot: 4 },
      { id: 'app_maps', name: 'Maps', iconKey: 'maps', customIcon: '', bg: ICON_PRESETS.maps.bg, badge: 0, targetApp: 'none', zone: 'grid', slot: 5 },
      { id: 'app_music', name: 'Music', iconKey: 'music', customIcon: '', bg: ICON_PRESETS.music.bg, badge: 0, targetApp: 'none', zone: 'grid', slot: 6 },
      { id: 'app_clock', name: 'Clock', iconKey: 'clock', customIcon: '', bg: ICON_PRESETS.clock.bg, badge: 0, targetApp: 'none', zone: 'grid', slot: 7 },
      { id: 'app_weather', name: 'Weather', iconKey: 'weather', customIcon: '', bg: ICON_PRESETS.weather.bg, badge: 0, targetApp: 'none', zone: 'grid', slot: 8 },
      { id: 'app_calc', name: 'Calculator', iconKey: 'calculator', customIcon: '', bg: ICON_PRESETS.calculator.bg, badge: 0, targetApp: 'none', zone: 'grid', slot: 9 },
      { id: 'app_files', name: 'Files', iconKey: 'files', customIcon: '', bg: ICON_PRESETS.files.bg, badge: 0, targetApp: 'none', zone: 'grid', slot: 10 },
      { id: 'app_settings', name: 'Settings', iconKey: 'settings', customIcon: '', bg: ICON_PRESETS.settings.bg, badge: 0, targetApp: 'none', zone: 'grid', slot: 11 },
      // Bottom Dock (4 common mobile apps)
      { id: 'app_phone', name: 'Phone', iconKey: 'phone', customIcon: '', bg: ICON_PRESETS.phone.bg, badge: 0, targetApp: 'none', zone: 'dock', slot: 0 },
      { id: 'app_msg', name: 'Messages', iconKey: 'messages', customIcon: '', bg: ICON_PRESETS.messages.bg, badge: 1, targetApp: 'none', zone: 'dock', slot: 1 },
      { id: 'app_browser', name: 'Browser', iconKey: 'browser', customIcon: '', bg: ICON_PRESETS.browser.bg, badge: 0, targetApp: 'none', zone: 'dock', slot: 2 },
      { id: 'app_camera', name: 'Camera', iconKey: 'camera', customIcon: '', bg: ICON_PRESETS.camera.bg, badge: 0, targetApp: 'none', zone: 'dock', slot: 3 }
    ];
  }

  function createDefaultConfig() {
    return {
      wallpaperPreset: 'aurora_night',
      customWallpaperUrl: '',
      wallpaperBlur: 0,
      wallpaperBrightness: 0.95,
      showStatusBar: true,
      statusTime: '1:47',
      statusCarrier: '5G',
      statusBattery: 84,
      showWifi: true,
      showSignal: true,
      showWidget: true,
      widgetStyle: 'clock_weather',
      widgetTime: '1:47 AM',
      widgetSubtitle: 'Tue, Dec 2 • Tokyo 18°C 🌙',
      gridCols: 4,
      gridRows: 4,
      iconShape: 'squircle',
      iconSize: 48,
      showLabels: true,
      labelColor: '#f8fafc',
      showDock: true,
      dockGlassOpacity: 0.34,
      showLockScreen: true,
      lockUnlockMode: 'swipe_unlock',
      lockAutoPreviewMsg: true,
      lockDateText: 'Tuesday, Dec 2',
      lockNotifTitle: 'WhatsApp',
      lockNotifText: '3 new messages waiting',
      lockHoldMs: 750,
      screenOffStyle: 'crt_line',
      soundFxEnabled: true,
      syncClockWithStory: true,
      autoClearBadgeOnOpen: true,
      autoTriggerFromStage: true,
      autoAnimateAppSwitch: true,
      autoCloseToStage: true,
      switchStyle: 'close_to_home',
      tapStyle: 'finger_ring',
      openHoldMs: 850,
      switchHoldMs: 520,
      apps: createDefaultApps()
    };
  }

  let config = loadConfig();
  let selectedAppId = (config.apps[0] && config.apps[0].id) || '';
  let activeStudioTab = 'apps';
  let dragState = null;
  let activeAnimToken = 0;
  let activeWaapiAnims = [];
  let homeAlreadyOpen = false;
  let isPreviewRunning = false;
  const sessionClearedApps = new Set();
  let sharedPhoneAudioCtx = null;

  function api() {
    return typeof window !== 'undefined' ? window.ChatHubStudioApi : null;
  }

  function esc(str) {
    if (api() && typeof api().escapeHtml === 'function') return api().escapeHtml(str);
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isSafeUrl(url) {
    const s = String(url || '').trim();
    if (!s) return false;
    if (/^(javascript|vbscript|data:text\/html)/i.test(s)) return false;
    return /^(https?:\/\/|data:image\/|assets\/|\.\/|\/)/i.test(s) || !s.includes(':');
  }

  function storageGet(k) {
    try {
      if (typeof window !== 'undefined' && window.ChatHubStorage && typeof window.ChatHubStorage.get === 'function') {
        const v = window.ChatHubStorage.get(k);
        if (v !== undefined && v !== null) return v;
      }
      return typeof localStorage !== 'undefined' ? localStorage.getItem(k) : null;
    } catch (_) {
      return null;
    }
  }

  function storageSet(k, v) {
    try {
      const str = typeof v === 'string' ? v : JSON.stringify(v);
      if (typeof window !== 'undefined' && window.ChatHubStorage && typeof window.ChatHubStorage.set === 'function') {
        window.ChatHubStorage.set(k, str);
        return;
      }
      if (typeof localStorage !== 'undefined') localStorage.setItem(k, str);
    } catch (_) {}
  }

  function loadConfig() {
    const def = createDefaultConfig();
    try {
      const raw = storageGet(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return def;
      const merged = { ...def, ...parsed };
      if (!Array.isArray(merged.apps) || merged.apps.length === 0) {
        merged.apps = def.apps;
      } else {
        merged.apps = merged.apps.map((a, i) => ({
          id: String(a.id || ('app_' + i + '_' + Date.now())),
          name: String(a.name || 'App').slice(0, 22),
          iconKey: ICON_PRESETS[a.iconKey] ? a.iconKey : (a.iconKey === 'emoji' || a.iconKey === 'custom' ? a.iconKey : 'system'),
          customIcon: String(a.customIcon || ''),
          bg: String(a.bg || '#334155'),
          badge: Math.max(0, Math.min(99, parseInt(a.badge, 10) || 0)),
          targetApp: ['whatsapp', 'chatgpt', 'gemini', 'stage', 'none'].includes(a.targetApp) ? a.targetApp : 'none',
          zone: a.zone === 'dock' ? 'dock' : 'grid',
          slot: Math.max(0, parseInt(a.slot, 10) || 0)
        }));
      }
      merged.gridCols = Math.max(3, Math.min(5, parseInt(merged.gridCols, 10) || 4));
      merged.gridRows = Math.max(3, Math.min(5, parseInt(merged.gridRows, 10) || 4));
      merged.iconSize = Math.max(38, Math.min(64, parseInt(merged.iconSize, 10) || 48));
      return merged;
    } catch (_) {
      return def;
    }
  }

  function saveConfig() {
    storageSet(STORAGE_KEY, JSON.stringify(config));
  }

  function resetSessionState() {
    sessionClearedApps.clear();
    homeAlreadyOpen = false;
  }

  function getEffectiveBadge(app, isEditor = false) {
    if (!app) return 0;
    const base = Math.max(0, Math.min(99, parseInt(app.badge, 10) || 0));
    if (isEditor || !config.autoClearBadgeOnOpen) return base;
    if (app.targetApp && app.targetApp !== 'none' && sessionClearedApps.has(app.targetApp)) return 0;
    return base;
  }

  function playPhoneSound(kind = 'tap') {
    if (!config.soundFxEnabled || isFastMode()) return;
    if (api() && typeof api().isSoundEnabled === 'function' && !api().isSoundEnabled()) return;
    try {
      const AudioCtx = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
      if (!AudioCtx) return;
      if (!sharedPhoneAudioCtx) sharedPhoneAudioCtx = new AudioCtx();
      const ctx = sharedPhoneAudioCtx;
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      const playTone = (startHz, endHz, durSec, peakGain, delaySec = 0, wave = 'sine') => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(startHz, now + delaySec);
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endHz), now + delaySec + durSec);
        gain.gain.setValueAtTime(0.0001, now + delaySec);
        gain.gain.exponentialRampToValueAtTime(peakGain, now + delaySec + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delaySec + durSec);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delaySec);
        osc.stop(now + delaySec + durSec + 0.02);
      };

      if (kind === 'wake') {
        playTone(587.33, 659.25, 0.075, 0.04, 0, 'sine');
        playTone(880, 987.77, 0.095, 0.038, 0.06, 'triangle');
      } else if (kind === 'unlock') {
        playTone(659.25, 1046.5, 0.085, 0.045, 0, 'sine');
      } else if (kind === 'swipe') {
        playTone(260, 520, 0.11, 0.028, 0, 'sine');
      } else if (kind === 'lock') {
        playTone(1450, 520, 0.028, 0.055, 0, 'triangle');
        playTone(980, 320, 0.026, 0.035, 0.032, 'triangle');
      } else {
        playTone(220, 95, 0.042, 0.06, 0, 'sine');
      }
    } catch (_) {}
  }

  function formatStoryTimeForPhone(rawTime = '') {
    const defShort = config.statusTime || '1:47';
    const defWidget = config.widgetTime || '1:47 AM';
    if (!config.syncClockWithStory) {
      return { shortTime: defShort, widgetTime: defWidget, lockTime: defShort };
    }
    const str = String(rawTime || '').trim();
    const m = str.match(/(\d{1,2}:\d{2})(?:\s*(AM|PM))?/i);
    if (!m) {
      return { shortTime: defShort, widgetTime: defWidget, lockTime: defShort };
    }
    let hm = m[1];
    const parts = hm.split(':');
    const hh = parseInt(parts[0], 10);
    const mm = parts[1];
    let mer = m[2] ? m[2].toUpperCase() : '';
    let shortHm = `${hh}:${mm}`;
    if (!mer && hh >= 0 && hh <= 23) {
      const h12 = hh % 12 || 12;
      shortHm = `${h12}:${mm}`;
      mer = hh >= 12 ? 'PM' : 'AM';
    } else if (mer && hh >= 13) {
      shortHm = `${hh % 12 || 12}:${mm}`;
    } else if (hh === 0) {
      shortHm = `12:${mm}`;
    }
    return {
      shortTime: shortHm,
      widgetTime: mer ? `${shortHm} ${mer}` : shortHm,
      lockTime: shortHm
    };
  }

  function getWallpaperBgCss() {
    if (config.wallpaperPreset === 'custom' && isSafeUrl(config.customWallpaperUrl)) {
      return `url("${esc(config.customWallpaperUrl)}")`;
    }
    const preset = WALLPAPER_PRESETS.find(w => w.id === config.wallpaperPreset) || WALLPAPER_PRESETS[0];
    return preset.css;
  }

  function getAppIconInnerHtml(app) {
    if (!app) return '';
    if (app.iconKey === 'custom' && isSafeUrl(app.customIcon)) {
      return `<img src="${esc(app.customIcon)}" alt="${esc(app.name)}" draggable="false">`;
    }
    if (app.iconKey === 'emoji' && app.customIcon) {
      return `<span class="mh-icon-emoji">${esc(app.customIcon.slice(0, 4))}</span>`;
    }
    const preset = ICON_PRESETS[app.iconKey] || ICON_PRESETS.system;
    return preset.svg;
  }

  function getTargetBadgeShort(targetApp) {
    if (targetApp === 'whatsapp') return 'WA';
    if (targetApp === 'chatgpt') return 'GPT';
    if (targetApp === 'gemini') return 'GEM';
    if (targetApp === 'stage') return 'STG';
    return '';
  }

  function buildWidgetHtml(timeInfo = null) {
    if (!config.showWidget) return '';
    const tStr = esc((timeInfo && timeInfo.widgetTime) || config.widgetTime || '1:47 AM');
    const subStr = esc(config.widgetSubtitle || 'Tue, Dec 2');
    if (config.widgetStyle === 'clock_clean') {
      return `<div class="mh-top-widget"><div class="mh-widget-clock">${tStr}</div><div class="mh-widget-sub">${esc((config.widgetSubtitle || '').split('•')[0].trim() || 'Tue, Dec 2')}</div></div>`;
    }
    if (config.widgetStyle === 'search_pill') {
      return `<div class="mh-top-widget"><div class="mh-widget-clock" style="font-size:28px;">${tStr}</div><div class="mh-widget-search-bar"><span>🔍</span><span>Search apps, AI &amp; messages...</span></div></div>`;
    }
    if (config.widgetStyle === 'system_pill') {
      return `<div class="mh-top-widget"><div class="mh-widget-system-pill"><div><div class="mh-ws-time">${tStr}</div><div class="mh-ws-sub">${subStr}</div></div><span style="font-size:10px;font-weight:900;color:#00f0ff;border:1px solid rgba(0,240,255,0.45);padding:3px 7px;border-radius:8px;">ONLINE</span></div></div>`;
    }
    return `<div class="mh-top-widget"><div class="mh-widget-clock">${tStr}</div><div class="mh-widget-sub">${subStr}</div></div>`;
  }

  function buildStatusBarHtml(timeInfo = null) {
    if (!config.showStatusBar) return '';
    const bat = Math.max(5, Math.min(100, parseInt(config.statusBattery, 10) || 84));
    const batColor = bat <= 20 ? '#ef4444' : (bat <= 40 ? '#facc15' : '#4ade80');
    const shortTime = esc((timeInfo && timeInfo.shortTime) || config.statusTime || '1:47');
    return `
      <div class="mh-statusbar">
        <div class="mh-status-left">
          <span>${shortTime}</span>
        </div>
        <div class="mh-dynamic-island"><span class="mh-island-cam"></span></div>
        <div class="mh-status-right">
          ${config.statusCarrier ? `<span>${esc(config.statusCarrier)}</span>` : ''}
          ${config.showSignal ? '<span class="mh-signal-bars"><span></span><span></span><span></span><span></span></span>' : ''}
          ${config.showWifi ? '<span>WiFi</span>' : ''}
          <span class="mh-battery-pill">
            <span>${bat}%</span>
            <span class="mh-battery-body"><span class="mh-battery-fill" style="width:${bat}%;background:${batColor};"></span></span>
          </span>
        </div>
      </div>
    `;
  }

  function buildAppTileHtml(app, isEditor = false) {
    if (!app) return '';
    const isSel = isEditor && app.id === selectedAppId;
    const linkBadge = isEditor ? getTargetBadgeShort(app.targetApp) : '';
    const dragAttr = isEditor ? 'draggable="true"' : '';
    const badgeCount = getEffectiveBadge(app, isEditor);
    return `
      <div class="mh-app-tile${isSel ? ' is-selected' : ''}" data-app-id="${esc(app.id)}" data-target-app="${esc(app.targetApp)}" ${dragAttr} title="${esc(app.name)}">
        <div class="mh-icon-box" style="--mh-app-bg:${esc(app.bg || '#334155')};">
          <div class="mh-icon-inner">${getAppIconInnerHtml(app)}</div>
          ${badgeCount > 0 ? `<span class="mh-app-badge">${badgeCount > 99 ? '99+' : badgeCount}</span>` : ''}
          ${linkBadge ? `<span class="mh-app-link-dot">${esc(linkBadge)}</span>` : ''}
        </div>
        <span class="mh-app-label">${esc(app.name)}</span>
      </div>
    `;
  }

  function buildLockLayerHtml({ targetApp = 'whatsapp', lockNotif = null, timeInfo = null, forceActive = false } = {}) {
    const lockTime = esc((timeInfo && timeInfo.lockTime) || config.statusTime || '1:47');
    const lockDate = esc(config.lockDateText || 'Tuesday, Dec 2');
    const notifAppKey = (lockNotif && lockNotif.app) || targetApp || 'whatsapp';
    const notifMeta = getAppMeta(notifAppKey);
    const notifTitle = (lockNotif && lockNotif.title) || (!lockNotif ? config.lockNotifTitle : '') || '';
    const notifText = (lockNotif && lockNotif.text) || (!lockNotif ? config.lockNotifText : '') || '';
    const hasNotif = Boolean(notifTitle || notifText);
    const swipeHint = config.lockUnlockMode === 'tap_notification' && hasNotif
      ? 'Tap notification to open'
      : 'Swipe up to unlock';

    return `
      <div class="mh-lock-layer${forceActive ? ' active' : ''}">
        <div class="mh-lock-top-icon" aria-hidden="true">🔒</div>
        <div class="mh-lock-clock">${lockTime}</div>
        <div class="mh-lock-date">${lockDate}</div>
        ${hasNotif ? `
          <div class="mh-lock-notif" data-notif-app="${esc(notifAppKey)}">
            <div class="mh-lock-notif-ico" style="background:${esc(notifMeta.bg || '#1e293b')};">
              ${getAppIconInnerHtml(notifMeta)}
            </div>
            <div class="mh-lock-notif-body">
              <div class="mh-lock-notif-head">
                <span>${esc(notifMeta.name || 'App')}</span>
                <span>now</span>
              </div>
              ${notifTitle ? `<div class="mh-lock-notif-title">${esc(notifTitle)}</div>` : ''}
              ${notifText ? `<div class="mh-lock-notif-msg">${esc(notifText)}</div>` : ''}
            </div>
          </div>
        ` : ''}
        <div class="mh-lock-bottom">
          <div class="mh-lock-action-row">
            <div class="mh-lock-quick-btn">🔦</div>
            <div class="mh-lock-quick-btn">📷</div>
          </div>
          <div class="mh-lock-swipe-hint">${esc(swipeHint)}</div>
          <div class="mh-lock-bar"></div>
        </div>
      </div>
    `;
  }

  function buildScreenOffLayerHtml() {
    return `<div class="mh-screen-off-layer"><div class="mh-screen-off-beam"></div></div>`;
  }

  function clampAppsToGrid() {
    const totalGrid = config.gridCols * config.gridRows;
    const usedGrid = new Set();
    const usedDock = new Set();
    config.apps.forEach(app => {
      if (app.zone === 'dock') {
        if (app.slot < 0 || app.slot >= 4 || usedDock.has(app.slot)) {
          let free = -1;
          for (let s = 0; s < 4; s++) { if (!usedDock.has(s)) { free = s; break; } }
          if (free >= 0) { app.slot = free; usedDock.add(free); }
          else { app.zone = 'grid'; }
        } else {
          usedDock.add(app.slot);
        }
      }
      if (app.zone === 'grid') {
        if (app.slot < 0 || app.slot >= totalGrid || usedGrid.has(app.slot)) {
          let free = -1;
          for (let s = 0; s < totalGrid; s++) { if (!usedGrid.has(s)) { free = s; break; } }
          app.slot = free >= 0 ? free : 0;
        }
        usedGrid.add(app.slot);
      }
    });
  }

  function renderHomeShellInto(hostEl, {
    isEditor = false,
    scaleIcon = 1,
    storyTime = '',
    targetApp = 'whatsapp',
    lockNotif = null,
    showLockImmediately = false
  } = {}) {
    if (!hostEl) return null;
    clampAppsToGrid();
    const totalGrid = config.gridCols * config.gridRows;
    const gridMap = new Map();
    const dockMap = new Map();
    config.apps.forEach(a => {
      if (a.zone === 'dock') dockMap.set(a.slot, a);
      else gridMap.set(a.slot, a);
    });

    let gridCellsHtml = '';
    for (let s = 0; s < totalGrid; s++) {
      const app = gridMap.get(s);
      gridCellsHtml += `
        <div class="mh-grid-cell${app ? '' : ' is-empty'}" data-zone="grid" data-slot="${s}">
          ${app ? buildAppTileHtml(app, isEditor) : ''}
        </div>
      `;
    }

    let dockCellsHtml = '';
    for (let d = 0; d < 4; d++) {
      const app = dockMap.get(d);
      dockCellsHtml += `
        <div class="mh-dock-slot${app ? '' : ' is-empty'}" data-zone="dock" data-slot="${d}">
          ${app ? buildAppTileHtml(app, isEditor) : ''}
        </div>
      `;
    }

    const timeInfo = isEditor ? null : formatStoryTimeForPhone(storyTime);
    const iconPx = Math.round(config.iconSize * scaleIcon);
    const shapeCls = `shape-${config.iconShape || 'squircle'}`;
    const labelCls = config.showLabels ? '' : ' hide-labels';
    const editorCls = isEditor ? ' is-editor-preview' : '';
    const tapCls = config.tapStyle === 'pointer_cursor' ? ' mode-pointer' : (config.tapStyle === 'pulse_only' ? ' mode-pulse' : '');

    const wallBg = getWallpaperBgCss();
    const styleVars = [
      `--mh-cols:${config.gridCols}`,
      `--mh-rows:${config.gridRows}`,
      `--mh-icon-size:${iconPx}px`,
      `--mh-label-color:${esc(config.labelColor || '#f8fafc')}`,
      `--mh-dock-alpha:${Number(config.dockGlassOpacity ?? 0.34)}`,
      `--mh-wall-blur:${Number(config.wallpaperBlur || 0)}px`,
      `--mh-wall-bright:${Number(config.wallpaperBrightness ?? 0.95)}`
    ].join(';');

    hostEl.innerHTML = `
      <div class="mh-phone-shell ${shapeCls}${labelCls}${editorCls}" style="${styleVars}">
        <div class="mh-wallpaper" style="background-image:${config.wallpaperPreset === 'custom' && isSafeUrl(config.customWallpaperUrl) ? wallBg : 'none'};background:${config.wallpaperPreset === 'custom' ? '#020617' : wallBg};background-size:cover;background-position:center;"></div>
        <div class="mh-wallpaper-tint"></div>
        ${buildStatusBarHtml(timeInfo)}
        <div class="mh-home-body">
          ${buildWidgetHtml(timeInfo)}
          <div class="mh-app-grid">${gridCellsHtml}</div>
          <div class="mh-page-dots"><span></span><span class="active"></span><span></span></div>
          <div class="mh-dock-wrap${config.showDock ? '' : ' hidden'}">
            <div class="mh-dock-grid">${dockCellsHtml}</div>
          </div>
          <div class="mh-home-bar"></div>
        </div>
        ${isEditor ? '' : buildLockLayerHtml({ targetApp, lockNotif, timeInfo, forceActive: showLockImmediately })}
        <div class="mh-recents-layer"></div>
        <div class="mh-app-morph-card">
          <div class="mh-morph-mirror"></div>
          <div class="mh-morph-splash"></div>
        </div>
        ${isEditor ? '' : buildScreenOffLayerHtml()}
        <div class="mh-tap-cursor${tapCls}">
          <div class="mh-tap-ripple"></div>
          <div class="mh-tap-dot"></div>
        </div>
      </div>
    `;

    return hostEl.querySelector('.mh-phone-shell');
  }

  /* =====================================================================
     AUTO-PLAY ANIMATION CHOREOGRAPHY ENGINE
     ===================================================================== */
  function isFastMode() {
    return typeof document !== 'undefined' && document.body && document.body.classList.contains('chathub-fast-mode');
  }

  function cancelAllActiveAnims() {
    activeAnimToken++;
    activeWaapiAnims.forEach(a => {
      try { a.cancel(); } catch (_) {}
    });
    activeWaapiAnims = [];
  }

  function trackAnim(el, keyframes, opts) {
    if (!el || typeof el.animate !== 'function') return null;
    const anim = el.animate(keyframes, opts);
    activeWaapiAnims.push(anim);
    return anim;
  }

  function waitCancellable(ms, token, isPausedFn, sessionCheckFn) {
    return new Promise((resolve) => {
      const target = Math.max(0, Math.round(ms));
      if (target === 0) {
        resolve(token === activeAnimToken && (!sessionCheckFn || sessionCheckFn()));
        return;
      }
      let elapsed = 0;
      const step = 45;
      const tick = () => {
        if (token !== activeAnimToken || (sessionCheckFn && !sessionCheckFn())) {
          resolve(false);
          return;
        }
        if (isPausedFn && isPausedFn()) {
          setTimeout(tick, 110);
          return;
        }
        elapsed += step;
        if (elapsed >= target) {
          resolve(true);
          return;
        }
        setTimeout(tick, Math.min(step, target - elapsed));
      };
      setTimeout(tick, Math.min(step, target));
    });
  }

  function getAppMeta(targetApp) {
    const linked = config.apps.find(a => a.targetApp === targetApp);
    if (linked) return linked;
    const defaults = {
      whatsapp: { id: '_fb_wa', name: 'WhatsApp', iconKey: 'whatsapp', bg: ICON_PRESETS.whatsapp.bg },
      chatgpt: { id: '_fb_gpt', name: 'ChatGPT', iconKey: 'chatgpt', bg: ICON_PRESETS.chatgpt.bg },
      gemini: { id: '_fb_gem', name: 'Gemini', iconKey: 'gemini', bg: ICON_PRESETS.gemini.bg },
      stage: { id: '_fb_stg', name: 'Main Mode', iconKey: 'system', bg: ICON_PRESETS.system.bg }
    };
    return defaults[targetApp] || { id: '_fb', name: String(targetApp || 'App'), iconKey: 'system', bg: '#1e293b' };
  }

  function captureActiveAppMirror(appName, streamEl) {
    const colors = {
      whatsapp: { bg: '#0b141a', headerBg: '#075e54', title: 'WhatsApp' },
      chatgpt: { bg: '#212121', headerBg: '#171717', title: 'ChatGPT' },
      gemini: { bg: '#131314', headerBg: '#17181a', title: 'Gemini' }
    };
    const meta = colors[appName] || colors.whatsapp;
    const rows = streamEl ? Array.from(streamEl.querySelectorAll('.msg-row')).slice(-5) : [];
    const bubblesHtml = rows.length > 0
      ? rows.map(r => {
        const isRight = r.classList.contains('right');
        const txtEl = r.querySelector('.bubble-text');
        const rawText = (txtEl && txtEl.textContent ? txtEl.textContent : '').trim() || '💬 Message';
        return `<div class="mh-mirror-bubble${isRight ? ' right' : ''}">${esc(rawText.slice(0, 90))}</div>`;
      }).join('')
      : `<div class="mh-mirror-bubble">Ready inside ${esc(meta.title)}...</div>`;

    return `
      <div class="mh-mirror-header" style="background:${meta.headerBg};">
        <span>${esc(meta.title)}</span>
      </div>
      <div class="mh-mirror-stream" style="background:${meta.bg};">${bubblesHtml}</div>
    `;
  }

  function setMorphSplash(morphCard, appObj) {
    if (!morphCard || !appObj) return;
    const splash = morphCard.querySelector('.mh-morph-splash');
    if (!splash) return;
    splash.style.setProperty('--mh-morph-bg', appObj.bg || '#0f172a');
    splash.innerHTML = `
      <div class="mh-morph-splash-icon">${getAppIconInnerHtml(appObj)}</div>
      <div class="mh-morph-splash-label">${esc(appObj.name)}</div>
    `;
  }

  function safeCssEscape(val) {
    const s = String(val ?? '');
    if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') return CSS.escape(s);
    return s.replace(/[^a-zA-Z0-9_\-]/g, '\\$&');
  }

  function getRelativeTileRect(shellEl, appObj) {
    if (!shellEl) return { left: 120, top: 220, width: 50, height: 50, found: false };
    const shellRect = shellEl.getBoundingClientRect();
    let tile = appObj && appObj.id ? shellEl.querySelector(`.mh-app-tile[data-app-id="${safeCssEscape(appObj.id)}"]`) : null;
    if (!tile && appObj && appObj.targetApp) {
      tile = shellEl.querySelector(`.mh-app-tile[data-target-app="${safeCssEscape(appObj.targetApp)}"]`);
    }
    const iconBox = tile ? (tile.querySelector('.mh-icon-box') || tile) : null;
    if (!iconBox || !shellRect.width) {
      return {
        tile,
        left: Math.round((shellRect.width || 300) / 2 - 25),
        top: Math.round((shellRect.height || 520) / 2 - 25),
        width: 50,
        height: 50,
        found: false
      };
    }
    const r = iconBox.getBoundingClientRect();
    return {
      tile,
      left: Math.round(r.left - shellRect.left),
      top: Math.round(r.top - shellRect.top),
      width: Math.max(28, Math.round(r.width)),
      height: Math.max(28, Math.round(r.height)),
      found: true
    };
  }

  async function animateTapOnTarget({ shellEl, appObj, speed, token, isPaused, sessionCheck, playTapSoundFn }) {
    const rect = getRelativeTileRect(shellEl, appObj);
    const cursor = shellEl.querySelector('.mh-tap-cursor');
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const startX = Math.min((shellEl.clientWidth || 320) - 18, cx + 36);
    const startY = Math.min((shellEl.clientHeight || 540) - 18, cy + 52);

    if (cursor) {
      cursor.classList.remove('is-tapping');
      cursor.style.display = 'flex';
      cursor.style.left = `${Math.round(startX)}px`;
      cursor.style.top = `${Math.round(startY)}px`;
      cursor.style.opacity = '0';

      const moveMs = Math.max(120, Math.round(280 / speed));
      trackAnim(cursor, [
        { left: `${Math.round(startX)}px`, top: `${Math.round(startY)}px`, opacity: 0, transform: 'scale(1.2)' },
        { left: `${Math.round(cx)}px`, top: `${Math.round(cy)}px`, opacity: 1, transform: 'scale(1)' }
      ], { duration: moveMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });

      const ok1 = await waitCancellable(moveMs, token, isPaused, sessionCheck);
      if (!ok1) return rect;
      cursor.style.left = `${Math.round(cx)}px`;
      cursor.style.top = `${Math.round(cy)}px`;
      cursor.style.opacity = '1';
      cursor.classList.add('is-tapping');
    }

    if (rect.tile) {
      rect.tile.classList.add('mh-icon-pressing');
      if (config.tapStyle === 'pulse_only') rect.tile.classList.add('mh-icon-pulse');
    }
    if (typeof playTapSoundFn === 'function') playTapSoundFn();

    const pressMs = Math.max(100, Math.round(190 / speed));
    await waitCancellable(pressMs, token, isPaused, sessionCheck);
    if (rect.tile) rect.tile.classList.remove('mh-icon-pressing', 'mh-icon-pulse');
    if (cursor) {
      cursor.classList.remove('is-tapping');
      cursor.style.display = 'none';
    }
    return rect;
  }

  async function animateOpenFromIcon({ shellEl, appObj, rect, speed, token, isPaused, sessionCheck, onCommitSwitch, previewMirrorHtml = '' }) {
    const morphCard = shellEl.querySelector('.mh-app-morph-card');
    if (!morphCard) {
      if (typeof onCommitSwitch === 'function') onCommitSwitch();
      return;
    }
    const mirror = morphCard.querySelector('.mh-morph-mirror');
    const splash = morphCard.querySelector('.mh-morph-splash');
    if (mirror) {
      mirror.innerHTML = previewMirrorHtml || '';
      mirror.style.opacity = previewMirrorHtml ? '1' : '0';
    }
    setMorphSplash(morphCard, appObj);
    if (splash) splash.style.opacity = '1';

    const fullW = shellEl.clientWidth || 340;
    const fullH = shellEl.clientHeight || 580;
    morphCard.style.display = 'block';
    morphCard.style.left = `${rect.left}px`;
    morphCard.style.top = `${rect.top}px`;
    morphCard.style.width = `${rect.width}px`;
    morphCard.style.height = `${rect.height}px`;
    morphCard.style.borderRadius = '16px';
    morphCard.style.opacity = '1';

    if (typeof onCommitSwitch === 'function') onCommitSwitch();

    const zoomMs = Math.max(150, Math.round(330 / speed));
    trackAnim(morphCard, [
      { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`, borderRadius: '18px', opacity: 0.96 },
      { left: '0px', top: '0px', width: `${fullW}px`, height: `${fullH}px`, borderRadius: '0px', opacity: 1 }
    ], { duration: zoomMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });

    const ok1 = await waitCancellable(zoomMs, token, isPaused, sessionCheck);
    if (!ok1) return;

    if (previewMirrorHtml) {
      if (splash) {
        trackAnim(splash, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' });
      }
      await waitCancellable(560, token, isPaused, sessionCheck);
      return;
    }

    const fadeMs = Math.max(90, Math.round(170 / speed));
    trackAnim(shellEl, [
      { opacity: 1, transform: 'scale(1)' },
      { opacity: 0, transform: 'scale(1.02)' }
    ], { duration: fadeMs, easing: 'ease-out', fill: 'forwards' });
    await waitCancellable(fadeMs, token, isPaused, sessionCheck);
  }

  async function animateCloseToIcon({ shellEl, appObj, mirrorHtml, speed, token, isPaused, sessionCheck }) {
    const morphCard = shellEl.querySelector('.mh-app-morph-card');
    if (!morphCard) return;
    const mirror = morphCard.querySelector('.mh-morph-mirror');
    const splash = morphCard.querySelector('.mh-morph-splash');
    const homeBar = shellEl.querySelector('.mh-home-bar');
    const rect = getRelativeTileRect(shellEl, appObj);
    const fullW = shellEl.clientWidth || 340;
    const fullH = shellEl.clientHeight || 580;

    if (mirror) {
      mirror.innerHTML = mirrorHtml || '';
      mirror.style.opacity = '1';
    }
    setMorphSplash(morphCard, appObj);
    if (splash) splash.style.opacity = '0';

    morphCard.style.display = 'block';
    morphCard.style.left = '0px';
    morphCard.style.top = '0px';
    morphCard.style.width = `${fullW}px`;
    morphCard.style.height = `${fullH}px`;
    morphCard.style.borderRadius = '0px';
    morphCard.style.opacity = '1';

    if (homeBar) homeBar.classList.add('swipe-active');

    const shrinkMs = Math.max(160, Math.round(330 / speed));
    trackAnim(morphCard, [
      { left: '0px', top: '0px', width: `${fullW}px`, height: `${fullH}px`, borderRadius: '0px', opacity: 1 },
      { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`, borderRadius: '18px', opacity: 0.94 }
    ], { duration: shrinkMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
    if (splash) {
      trackAnim(splash, [{ opacity: 0 }, { opacity: 1, offset: 0.55 }, { opacity: 1 }], { duration: shrinkMs, fill: 'forwards' });
    }

    await waitCancellable(shrinkMs, token, isPaused, sessionCheck);
    if (homeBar) homeBar.classList.remove('swipe-active');
    morphCard.style.display = 'none';
  }

  async function runRecentsSwitcher({ shellEl, fromApp, toApp, mirrorHtml, speed, token, isPaused, sessionCheck, onCommitSwitch, playTapSoundFn }) {
    const recents = shellEl.querySelector('.mh-recents-layer');
    if (!recents) return;
    const fromMeta = getAppMeta(fromApp);
    const toMeta = getAppMeta(toApp);
    const allApps = ['whatsapp', 'chatgpt', 'gemini'];
    const thirdApp = allApps.find(a => a !== fromApp && a !== toApp) || 'gemini';
    const thirdMeta = getAppMeta(thirdApp);

    const cardList = [
      { app: fromApp, meta: fromMeta, bodyHtml: mirrorHtml || captureActiveAppMirror(fromApp, null), isTarget: false },
      { app: toApp, meta: toMeta, bodyHtml: captureActiveAppMirror(toApp, null), isTarget: true },
      { app: thirdApp, meta: thirdMeta, bodyHtml: captureActiveAppMirror(thirdApp, null), isTarget: false }
    ];

    recents.innerHTML = `
      <div class="mh-recents-track">
        ${cardList.map(c => `
          <div class="mh-recents-card${c.isTarget ? ' is-target' : ''}" data-rec-app="${esc(c.app)}">
            <div class="mh-recents-card-top">
              <div class="mh-recents-card-ico" style="background:${esc(c.meta.bg)};">${getAppIconInnerHtml(c.meta)}</div>
              <span>${esc(c.meta.name)}</span>
            </div>
            <div style="flex:1;position:relative;overflow:hidden;">${c.bodyHtml}</div>
          </div>
        `).join('')}
      </div>
    `;
    recents.classList.add('active');

    const track = recents.querySelector('.mh-recents-track');
    const cardStepPx = 242;
    if (track) track.style.transform = `translateX(${cardStepPx}px)`;

    const slideMs = Math.max(180, Math.round(380 / speed));
    if (track) {
      trackAnim(track, [
        { transform: `translateX(${cardStepPx}px) scale(0.96)`, opacity: 0.7 },
        { transform: 'translateX(0px) scale(1)', opacity: 1 }
      ], { duration: slideMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
    }
    const ok1 = await waitCancellable(slideMs + Math.round(160 / speed), token, isPaused, sessionCheck);
    if (!ok1) return;

    const targetCard = recents.querySelector(`.mh-recents-card[data-rec-app="${safeCssEscape(toApp)}"]`);
    if (typeof playTapSoundFn === 'function') playTapSoundFn();
    if (targetCard) {
      if (typeof onCommitSwitch === 'function') onCommitSwitch();
      const expandMs = Math.max(160, Math.round(320 / speed));
      trackAnim(targetCard, [
        { transform: 'scale(1)' },
        { transform: 'scale(1.48)', opacity: 0.15 }
      ], { duration: expandMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
      await waitCancellable(expandMs, token, isPaused, sessionCheck);
    } else if (typeof onCommitSwitch === 'function') {
      onCommitSwitch();
    }
  }

  function hideOverlay() {
    cancelAllActiveAnims();
    homeAlreadyOpen = false;
    const overlay = typeof document !== 'undefined' ? document.getElementById('mobileHomeOverlay') : null;
    if (overlay) {
      overlay.classList.remove('active');
      overlay.innerHTML = '';
    }
    const stageRoot = typeof document !== 'undefined' ? document.getElementById('stageSceneRoot') : null;
    if (stageRoot) stageRoot.classList.remove('stage-phone-pulling');
  }

  function shouldInterceptAppSwitch(fromApp, toApp, msg) {
    if (!toApp) return false;
    if (msg && msg.skipMobileHome) return false;
    if (fromApp === 'stage' && ['whatsapp', 'chatgpt', 'gemini'].includes(toApp)) {
      return Boolean(config.autoTriggerFromStage);
    }
    if (['whatsapp', 'chatgpt', 'gemini'].includes(fromApp) && ['whatsapp', 'chatgpt', 'gemini'].includes(toApp) && fromApp !== toApp) {
      return Boolean(config.autoAnimateAppSwitch);
    }
    if (['whatsapp', 'chatgpt', 'gemini'].includes(fromApp) && toApp === 'stage') {
      return Boolean(config.autoCloseToStage);
    }
    return false;
  }

  function getRelativeElRect(shellEl, targetEl) {
    if (!shellEl || !targetEl) return { left: 24, top: 180, width: 260, height: 68, found: false };
    const shellRect = shellEl.getBoundingClientRect();
    const r = targetEl.getBoundingClientRect();
    if (!shellRect.width || !r.width) {
      return { left: 24, top: 180, width: 260, height: 68, found: false };
    }
    return {
      left: Math.round(r.left - shellRect.left),
      top: Math.round(r.top - shellRect.top),
      width: Math.max(36, Math.round(r.width)),
      height: Math.max(36, Math.round(r.height)),
      found: true
    };
  }

  async function animateLockScreenPhase({ shellEl, speed, token, isPaused, sessionCheck, lockUnlockMode = 'swipe_unlock' }) {
    const lockLayer = shellEl ? shellEl.querySelector('.mh-lock-layer') : null;
    if (!lockLayer || !lockLayer.classList.contains('active')) {
      return { openedFromNotif: false, notifRect: null };
    }

    const holdMs = Math.max(180, Math.round((Number(config.lockHoldMs) || 750) / speed));
    const okHold = await waitCancellable(holdMs, token, isPaused, sessionCheck);
    if (!okHold) return { openedFromNotif: false, notifRect: null };

    const lockIco = lockLayer.querySelector('.mh-lock-top-icon');
    const lockBar = lockLayer.querySelector('.mh-lock-bar');
    const notifCard = lockLayer.querySelector('.mh-lock-notif');

    if (lockUnlockMode === 'tap_notification' && notifCard) {
      const rect = getRelativeElRect(shellEl, notifCard);
      const cursor = shellEl.querySelector('.mh-tap-cursor');
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      if (cursor) {
        cursor.classList.remove('is-tapping');
        cursor.style.display = 'flex';
        const sx = Math.min((shellEl.clientWidth || 320) - 18, cx + 40);
        const sy = Math.min((shellEl.clientHeight || 540) - 18, cy + 54);
        cursor.style.left = `${Math.round(sx)}px`;
        cursor.style.top = `${Math.round(sy)}px`;
        cursor.style.opacity = '0';
        const moveMs = Math.max(120, Math.round(260 / speed));
        trackAnim(cursor, [
          { left: `${Math.round(sx)}px`, top: `${Math.round(sy)}px`, opacity: 0, transform: 'scale(1.18)' },
          { left: `${Math.round(cx)}px`, top: `${Math.round(cy)}px`, opacity: 1, transform: 'scale(1)' }
        ], { duration: moveMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
        if (!(await waitCancellable(moveMs, token, isPaused, sessionCheck))) return { openedFromNotif: false, notifRect: null };
        cursor.style.left = `${Math.round(cx)}px`;
        cursor.style.top = `${Math.round(cy)}px`;
        cursor.style.opacity = '1';
        cursor.classList.add('is-tapping');
      }

      notifCard.classList.add('is-pressing');
      playPhoneSound('tap');
      if (lockIco) {
        lockIco.textContent = '🔓';
        lockIco.classList.add('is-unlocked');
      }
      if (!(await waitCancellable(Math.max(100, Math.round(170 / speed)), token, isPaused, sessionCheck))) {
        return { openedFromNotif: false, notifRect: null };
      }
      notifCard.classList.remove('is-pressing');
      if (cursor) {
        cursor.classList.remove('is-tapping');
        cursor.style.display = 'none';
      }
      playPhoneSound('unlock');
      const notifRectNow = getRelativeElRect(shellEl, notifCard);
      const fadeMs = Math.max(140, Math.round(220 / speed));
      trackAnim(lockLayer, [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(1.04)' }
      ], { duration: fadeMs, easing: 'ease-out', fill: 'forwards' });
      await waitCancellable(fadeMs, token, isPaused, sessionCheck);
      lockLayer.classList.remove('active');
      return { openedFromNotif: true, notifRect: notifRectNow };
    }

    // Default: FaceID / Swipe Up Unlock to Home Screen Grid
    if (lockIco) {
      lockIco.textContent = '🔓';
      lockIco.classList.add('is-unlocked');
    }
    if (lockBar) lockBar.classList.add('is-swiping');
    playPhoneSound('unlock');
    if (!(await waitCancellable(Math.max(90, Math.round(160 / speed)), token, isPaused, sessionCheck))) {
      return { openedFromNotif: false, notifRect: null };
    }

    playPhoneSound('swipe');
    const slideMs = Math.max(160, Math.round(280 / speed));
    trackAnim(lockLayer, [
      { transform: 'translateY(0%)', opacity: 1 },
      { transform: 'translateY(-102%)', opacity: 0.15 }
    ], { duration: slideMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
    if (!(await waitCancellable(slideMs, token, isPaused, sessionCheck))) {
      return { openedFromNotif: false, notifRect: null };
    }
    lockLayer.classList.remove('active');
    return { openedFromNotif: false, notifRect: null };
  }

  async function animateScreenOffPhase({ shellEl, speed, token, isPaused, sessionCheck }) {
    const style = config.screenOffStyle || 'crt_line';
    if (style === 'none' || !shellEl) return token === activeAnimToken;
    const offLayer = shellEl.querySelector('.mh-screen-off-layer');
    if (!offLayer) return token === activeAnimToken;
    const beam = offLayer.querySelector('.mh-screen-off-beam');

    playPhoneSound('lock');
    offLayer.style.opacity = '0';
    offLayer.classList.add('active');

    if (style === 'fade_black') {
      const fadeMs = Math.max(120, Math.round(220 / speed));
      trackAnim(offLayer, [
        { opacity: 0 },
        { opacity: 1 }
      ], { duration: fadeMs, easing: 'ease-in', fill: 'forwards' });
      const ok1 = await waitCancellable(fadeMs + Math.round(110 / speed), token, isPaused, sessionCheck);
      return ok1;
    }

    // Side-button OLED beam collapse to black
    const darkMs = Math.max(85, Math.round(120 / speed));
    trackAnim(offLayer, [
      { opacity: 0 },
      { opacity: 1 }
    ], { duration: darkMs, easing: 'ease-out', fill: 'forwards' });

    if (beam) {
      const beamMs = Math.max(150, Math.round(240 / speed));
      trackAnim(beam, [
        { opacity: 0.96, transform: 'scaleY(26) scaleX(1)' },
        { opacity: 1, transform: 'scaleY(1.2) scaleX(0.92)', offset: 0.45 },
        { opacity: 0, transform: 'scaleY(0.1) scaleX(0.05)' }
      ], { duration: beamMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
      const ok = await waitCancellable(beamMs + Math.round(110 / speed), token, isPaused, sessionCheck);
      return ok;
    }

    return await waitCancellable(darkMs + Math.round(120 / speed), token, isPaused, sessionCheck);
  }

  async function runAppSwitchAnimation(opts = {}) {
    const {
      fromApp = 'stage',
      toApp = 'whatsapp',
      streamEl = null,
      speed = 1.0,
      isInstant = false,
      storyTime = '',
      lockNotif = null,
      onCommitSwitch,
      onDone,
      isPaused,
      sessionCheck,
      playWakeSoundFn,
      playTapSoundFn
    } = opts;

    const overlay = typeof document !== 'undefined' ? document.getElementById('mobileHomeOverlay') : null;
    const stageRoot = typeof document !== 'undefined' ? document.getElementById('stageSceneRoot') : null;

    if (!overlay || isInstant || isFastMode()) {
      hideOverlay();
      if (typeof onCommitSwitch === 'function') onCommitSwitch();
      if (typeof onDone === 'function') onDone();
      return;
    }

    const token = ++activeAnimToken;
    const mirrorHtml = ['whatsapp', 'chatgpt', 'gemini'].includes(fromApp)
      ? captureActiveAppMirror(fromApp, streamEl)
      : '';

    if (config.autoClearBadgeOnOpen && ['whatsapp', 'chatgpt', 'gemini'].includes(fromApp)) {
      sessionClearedApps.add(fromApp);
    }

    const wasHomeOpen = homeAlreadyOpen;
    homeAlreadyOpen = false;
    const useLockOnWake = fromApp === 'stage'
      && ['whatsapp', 'chatgpt', 'gemini'].includes(toApp)
      && Boolean(config.showLockScreen)
      && !wasHomeOpen;

    let effectiveNotif = null;
    if (lockNotif && typeof lockNotif === 'object') {
      effectiveNotif = { app: lockNotif.app || toApp, title: lockNotif.title || '', text: lockNotif.text || '' };
    } else if (useLockOnWake && (config.lockNotifTitle || config.lockNotifText)) {
      const targetMetaPreview = getAppMeta(toApp);
      effectiveNotif = {
        app: toApp,
        title: config.lockNotifTitle === 'WhatsApp' ? targetMetaPreview.name : (config.lockNotifTitle || targetMetaPreview.name),
        text: config.lockNotifText || ''
      };
    }

    const shellEl = renderHomeShellInto(overlay, {
      isEditor: false,
      scaleIcon: 1,
      storyTime,
      targetApp: toApp,
      lockNotif: effectiveNotif,
      showLockImmediately: useLockOnWake
    });
    if (!shellEl) {
      hideOverlay();
      if (typeof onCommitSwitch === 'function') onCommitSwitch();
      if (typeof onDone === 'function') onDone();
      return;
    }

    overlay.classList.add('active');

    // Case 1: Stage -> (Lock Wake) -> Mobile Home -> Target App
    if (fromApp === 'stage' && ['whatsapp', 'chatgpt', 'gemini'].includes(toApp)) {
      if (stageRoot) stageRoot.classList.add('stage-phone-pulling');
      const targetMeta = getAppMeta(toApp);
      let directNotifRect = null;

      if (!wasHomeOpen) {
        if (config.soundFxEnabled) playPhoneSound('wake');
        else if (typeof playWakeSoundFn === 'function') playWakeSoundFn();

        const wakeMs = Math.max(180, Math.round(380 / speed));
        trackAnim(shellEl, [
          { transform: 'translateY(26%) scale(0.86)', opacity: 0 },
          { transform: 'translateY(0%) scale(1)', opacity: 1 }
        ], { duration: wakeMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
        const okWake = await waitCancellable(wakeMs, token, isPaused, sessionCheck);
        if (!okWake) return;

        if (useLockOnWake) {
          const lockResult = await animateLockScreenPhase({
            shellEl,
            speed,
            token,
            isPaused,
            sessionCheck,
            lockUnlockMode: config.lockUnlockMode || 'swipe_unlock'
          });
          if (token !== activeAnimToken) return;
          if (lockResult && lockResult.openedFromNotif && lockResult.notifRect) {
            directNotifRect = lockResult.notifRect;
          }
        }

        if (!directNotifRect) {
          const holdMs = Math.max(160, Math.round((Number(config.openHoldMs) || 850) / speed));
          const okHold = await waitCancellable(holdMs, token, isPaused, sessionCheck);
          if (!okHold) return;
        }
      }

      const rect = directNotifRect || await animateTapOnTarget({
        shellEl,
        appObj: targetMeta,
        speed,
        token,
        isPaused,
        sessionCheck,
        playTapSoundFn: () => {
          if (config.soundFxEnabled) playPhoneSound('tap');
          else if (typeof playTapSoundFn === 'function') playTapSoundFn();
        }
      });
      if (token !== activeAnimToken) return;

      await animateOpenFromIcon({
        shellEl,
        appObj: targetMeta,
        rect,
        speed,
        token,
        isPaused,
        sessionCheck,
        onCommitSwitch
      });
      if (token !== activeAnimToken) return;

      if (config.autoClearBadgeOnOpen) sessionClearedApps.add(toApp);
      hideOverlay();
      if (typeof onDone === 'function') onDone();
      return;
    }

    // Case 2: Phone App A -> Phone App B
    if (['whatsapp', 'chatgpt', 'gemini'].includes(fromApp) && ['whatsapp', 'chatgpt', 'gemini'].includes(toApp)) {
      const fromMeta = getAppMeta(fromApp);
      const toMeta = getAppMeta(toApp);
      const tapFx = () => {
        if (config.soundFxEnabled) playPhoneSound('tap');
        else if (typeof playTapSoundFn === 'function') playTapSoundFn();
      };

      if (config.switchStyle === 'app_switcher') {
        playPhoneSound('swipe');
        await runRecentsSwitcher({
          shellEl,
          fromApp,
          toApp,
          mirrorHtml,
          speed,
          token,
          isPaused,
          sessionCheck,
          onCommitSwitch,
          playTapSoundFn: tapFx
        });
      } else if (config.switchStyle === 'quick_slide') {
        playPhoneSound('swipe');
        const morphCard = shellEl.querySelector('.mh-app-morph-card');
        if (morphCard) {
          const splash = morphCard.querySelector('.mh-morph-splash');
          const mirror = morphCard.querySelector('.mh-morph-mirror');
          if (mirror) mirror.innerHTML = mirrorHtml;
          setMorphSplash(morphCard, toMeta);
          if (splash) splash.style.opacity = '0';
          morphCard.style.display = 'block';
          morphCard.style.inset = '0';
          if (typeof onCommitSwitch === 'function') onCommitSwitch();
          const slideMs = Math.max(150, Math.round(300 / speed));
          if (splash) {
            trackAnim(splash, [{ opacity: 0 }, { opacity: 1 }], { duration: Math.round(slideMs * 0.55), fill: 'forwards' });
          }
          trackAnim(morphCard, [
            { transform: 'translateX(0) scale(1)', opacity: 1 },
            { transform: 'translateX(-14%) scale(0.94)', opacity: 0 }
          ], { duration: slideMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
          await waitCancellable(slideMs, token, isPaused, sessionCheck);
        } else if (typeof onCommitSwitch === 'function') {
          onCommitSwitch();
        }
      } else {
        // Default: Close App to Home -> Tap Next App -> Zoom Open
        if (!wasHomeOpen) {
          playPhoneSound('swipe');
          await animateCloseToIcon({
            shellEl,
            appObj: fromMeta,
            mirrorHtml,
            speed,
            token,
            isPaused,
            sessionCheck
          });
          if (token !== activeAnimToken) return;

          const switchHold = Math.max(140, Math.round((Number(config.switchHoldMs) || 520) / speed));
          const okHold = await waitCancellable(switchHold, token, isPaused, sessionCheck);
          if (!okHold) return;
        }

        const rect = await animateTapOnTarget({
          shellEl,
          appObj: toMeta,
          speed,
          token,
          isPaused,
          sessionCheck,
          playTapSoundFn: tapFx
        });
        if (token !== activeAnimToken) return;

        await animateOpenFromIcon({
          shellEl,
          appObj: toMeta,
          rect,
          speed,
          token,
          isPaused,
          sessionCheck,
          onCommitSwitch
        });
      }

      if (token !== activeAnimToken) return;
      if (config.autoClearBadgeOnOpen) sessionClearedApps.add(toApp);
      hideOverlay();
      if (typeof onDone === 'function') onDone();
      return;
    }

    // Case 3: Phone App -> Stage Room (Close App + Screen-Off Black Screen + Lower Phone)
    if (['whatsapp', 'chatgpt', 'gemini'].includes(fromApp) && toApp === 'stage') {
      const fromMeta = getAppMeta(fromApp);
      if (typeof onCommitSwitch === 'function') onCommitSwitch();
      if (stageRoot) stageRoot.classList.add('stage-phone-pulling');

      if (!wasHomeOpen) {
        playPhoneSound('swipe');
        await animateCloseToIcon({
          shellEl,
          appObj: fromMeta,
          mirrorHtml,
          speed,
          token,
          isPaused,
          sessionCheck
        });
        if (token !== activeAnimToken) return;
        const pauseHomeMs = Math.max(80, Math.round(160 / speed));
        if (!(await waitCancellable(pauseHomeMs, token, isPaused, sessionCheck))) return;
      }

      const okOff = await animateScreenOffPhase({ shellEl, speed, token, isPaused, sessionCheck });
      if (!okOff) return;

      const lowerMs = Math.max(160, Math.round(340 / speed));
      if (stageRoot) stageRoot.classList.remove('stage-phone-pulling');
      trackAnim(shellEl, [
        { transform: 'translateY(0%) scale(1)', opacity: 1 },
        { transform: 'translateY(32%) scale(0.84)', opacity: 0 }
      ], { duration: lowerMs, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
      const okLower = await waitCancellable(lowerMs, token, isPaused, sessionCheck);
      if (!okLower) return;

      hideOverlay();
      if (typeof onDone === 'function') onDone();
      return;
    }

    hideOverlay();
    if (typeof onCommitSwitch === 'function') onCommitSwitch();
    if (typeof onDone === 'function') onDone();
  }

  async function showExplicitHomeScene(opts = {}) {
    const {
      fromApp = 'stage',
      nextApp = 'whatsapp',
      streamEl = null,
      holdMs = 1600,
      speed = 1.0,
      isInstant = false,
      keepHomeOpenForNext = false,
      storyTime = '',
      lockNotif = null,
      note = '',
      onDone,
      isPaused,
      sessionCheck,
      playWakeSoundFn
    } = opts;

    const overlay = typeof document !== 'undefined' ? document.getElementById('mobileHomeOverlay') : null;
    const stageRoot = typeof document !== 'undefined' ? document.getElementById('stageSceneRoot') : null;
    if (!overlay || isInstant) {
      if (typeof onDone === 'function') onDone();
      return;
    }

    const token = ++activeAnimToken;
    const mirrorHtml = ['whatsapp', 'chatgpt', 'gemini'].includes(fromApp)
      ? captureActiveAppMirror(fromApp, streamEl)
      : '';
    if (config.autoClearBadgeOnOpen && ['whatsapp', 'chatgpt', 'gemini'].includes(fromApp)) {
      sessionClearedApps.add(fromApp);
    }

    const useLockOnWake = fromApp === 'stage' && Boolean(config.showLockScreen);
    const explicitNotif = lockNotif || (note ? { app: nextApp || 'whatsapp', title: getAppMeta(nextApp || 'whatsapp').name, text: note } : null);

    const shellEl = renderHomeShellInto(overlay, {
      isEditor: false,
      scaleIcon: 1,
      storyTime,
      targetApp: nextApp || 'whatsapp',
      lockNotif: explicitNotif,
      showLockImmediately: useLockOnWake
    });
    if (!shellEl) {
      if (typeof onDone === 'function') onDone();
      return;
    }

    overlay.classList.add('active');
    if (fromApp === 'stage') {
      if (stageRoot) stageRoot.classList.add('stage-phone-pulling');
      if (config.soundFxEnabled) playPhoneSound('wake');
      else if (typeof playWakeSoundFn === 'function') playWakeSoundFn();
      const wakeMs = Math.max(160, Math.round(380 / speed));
      trackAnim(shellEl, [
        { transform: 'translateY(28%) scale(0.86)', opacity: 0 },
        { transform: 'translateY(0%) scale(1)', opacity: 1 }
      ], { duration: wakeMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
      const okWake = await waitCancellable(wakeMs, token, isPaused, sessionCheck);
      if (!okWake) return;
      if (useLockOnWake) {
        await animateLockScreenPhase({
          shellEl,
          speed,
          token,
          isPaused,
          sessionCheck,
          lockUnlockMode: 'swipe_unlock'
        });
        if (token !== activeAnimToken) return;
      }
    } else if (['whatsapp', 'chatgpt', 'gemini'].includes(fromApp)) {
      playPhoneSound('swipe');
      await animateCloseToIcon({
        shellEl,
        appObj: getAppMeta(fromApp),
        mirrorHtml,
        speed,
        token,
        isPaused,
        sessionCheck
      });
      if (token !== activeAnimToken) return;
    }

    const waitMs = Math.max(200, Math.round((Number(holdMs) || 1600) / speed));
    const okHold = await waitCancellable(waitMs, token, isPaused, sessionCheck);
    if (!okHold) return;

    if (keepHomeOpenForNext) {
      homeAlreadyOpen = true;
    } else {
      const okOff = await animateScreenOffPhase({ shellEl, speed, token, isPaused, sessionCheck });
      if (!okOff) return;
      const lowerMs = Math.max(150, Math.round(320 / speed));
      if (stageRoot) stageRoot.classList.remove('stage-phone-pulling');
      trackAnim(shellEl, [
        { transform: 'translateY(0%) scale(1)', opacity: 1 },
        { transform: 'translateY(28%) scale(0.86)', opacity: 0 }
      ], { duration: lowerMs, easing: 'ease-in', fill: 'forwards' });
      const okClose = await waitCancellable(lowerMs, token, isPaused, sessionCheck);
      if (!okClose) return;
      hideOverlay();
    }
    if (typeof onDone === 'function') onDone();
  }

  /* =====================================================================
     STUDIO PREVIEW & CUSTOMIZER MODAL (#mobileHomeModal)
     ===================================================================== */
  function moveOrSwapApp(appId, targetZone, targetSlot) {
    const app = config.apps.find(a => a.id === appId);
    if (!app) return;
    const normZone = targetZone === 'dock' ? 'dock' : 'grid';
    const maxSlots = normZone === 'dock' ? 4 : (config.gridCols * config.gridRows);
    const normSlot = Math.max(0, Math.min(maxSlots - 1, parseInt(targetSlot, 10) || 0));
    const occupant = config.apps.find(a => a.id !== appId && a.zone === normZone && a.slot === normSlot);
    if (occupant) {
      occupant.zone = app.zone;
      occupant.slot = app.slot;
    }
    app.zone = normZone;
    app.slot = normSlot;
    saveConfig();
    renderStudioAll();
  }

  function nudgeSelectedApp(dx, dy) {
    const app = config.apps.find(a => a.id === selectedAppId);
    if (!app) return;
    if (app.zone === 'dock') {
      if (dy < 0) {
        const targetSlot = (config.gridRows - 1) * config.gridCols + Math.min(config.gridCols - 1, app.slot);
        moveOrSwapApp(app.id, 'grid', targetSlot);
      } else if (dx !== 0) {
        const nextSlot = Math.max(0, Math.min(3, app.slot + dx));
        moveOrSwapApp(app.id, 'dock', nextSlot);
      }
      return;
    }
    const col = app.slot % config.gridCols;
    const row = Math.floor(app.slot / config.gridCols);
    const nCol = Math.max(0, Math.min(config.gridCols - 1, col + dx));
    const nRow = row + dy;
    if (nRow >= config.gridRows && config.showDock) {
      moveOrSwapApp(app.id, 'dock', Math.min(3, col));
      return;
    }
    const clampedRow = Math.max(0, Math.min(config.gridRows - 1, nRow));
    moveOrSwapApp(app.id, 'grid', clampedRow * config.gridCols + nCol);
  }

  function addNewApp(targetZone = null, targetSlot = null) {
    const totalGrid = config.gridCols * config.gridRows;
    let zone = targetZone || 'grid';
    let slot = targetSlot;
    if (slot === null || slot === undefined) {
      const used = new Set(config.apps.filter(a => a.zone === zone).map(a => a.slot));
      const limit = zone === 'dock' ? 4 : totalGrid;
      slot = -1;
      for (let i = 0; i < limit; i++) {
        if (!used.has(i)) { slot = i; break; }
      }
      if (slot < 0 && zone === 'grid') {
        zone = 'dock';
        const usedD = new Set(config.apps.filter(a => a.zone === 'dock').map(a => a.slot));
        for (let i = 0; i < 4; i++) {
          if (!usedD.has(i)) { slot = i; break; }
        }
      }
      if (slot < 0) {
        if (api() && api().showToast) api().showToast('⚠️ Grid & Dock are full! Increase Grid Rows/Cols or remove an app.');
        return;
      }
    }
    const newApp = {
      id: 'app_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      name: 'New App',
      iconKey: 'store',
      customIcon: '',
      bg: ICON_PRESETS.store.bg,
      badge: 0,
      targetApp: 'none',
      zone,
      slot
    };
    config.apps.push(newApp);
    selectedAppId = newApp.id;
    saveConfig();
    renderStudioAll();
    if (api() && api().showToast) api().showToast('➕ Added new app! Customize name, icon & grid position.');
  }

  function removeSelectedApp() {
    if (!selectedAppId) return;
    if (config.apps.length <= 1) {
      if (api() && api().showToast) api().showToast('⚠️ Keep at least 1 app on the Home Screen.');
      return;
    }
    config.apps = config.apps.filter(a => a.id !== selectedAppId);
    selectedAppId = (config.apps[0] && config.apps[0].id) || '';
    saveConfig();
    renderStudioAll();
    if (api() && api().showToast) api().showToast('🗑️ App removed from Mobile Home Screen');
  }

  function bindPreviewGridEvents(previewHost) {
    if (!previewHost) return;
    previewHost.querySelectorAll('.mh-app-tile').forEach(tile => {
      tile.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isPreviewRunning) return;
        selectedAppId = tile.dataset.appId || '';
        renderStudioAll();
      });

      tile.addEventListener('dragstart', (e) => {
        dragState = { appId: tile.dataset.appId };
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', tile.dataset.appId || '');
        }
        tile.style.opacity = '0.5';
      });

      tile.addEventListener('dragend', () => {
        dragState = null;
        tile.style.opacity = '1';
        previewHost.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
      });
    });

    previewHost.querySelectorAll('.mh-grid-cell, .mh-dock-slot').forEach(cell => {
      cell.addEventListener('dragover', (e) => {
        if (!dragState) return;
        e.preventDefault();
        cell.classList.add('drag-over');
      });
      cell.addEventListener('dragleave', () => {
        cell.classList.remove('drag-over');
      });
      cell.addEventListener('drop', (e) => {
        e.preventDefault();
        cell.classList.remove('drag-over');
        if (!dragState || !dragState.appId) return;
        moveOrSwapApp(dragState.appId, cell.dataset.zone, cell.dataset.slot);
        dragState = null;
      });
      if (cell.classList.contains('is-empty')) {
        cell.addEventListener('click', () => {
          if (isPreviewRunning) return;
          addNewApp(cell.dataset.zone, parseInt(cell.dataset.slot, 10));
        });
      }
    });
  }

  function renderStudioPreview() {
    const host = typeof document !== 'undefined' ? document.getElementById('mhStudioPreviewHost') : null;
    if (!host) return;
    renderHomeShellInto(host, { isEditor: true, scaleIcon: 0.84 });
    bindPreviewGridEvents(host);
  }

  function renderSelectedAppEditor() {
    const app = config.apps.find(a => a.id === selectedAppId) || config.apps[0];
    if (!app) return;
    selectedAppId = app.id;

    const chipList = document.getElementById('mhAppsChipList');
    if (chipList) {
      chipList.innerHTML = config.apps.map(a => `
        <button type="button" class="mh-app-chip-btn${a.id === app.id ? ' active' : ''}" onclick="window.ChatHubMobileHome && window.ChatHubMobileHome.selectApp('${esc(a.id)}')">
          <span>${esc(a.name)}</span>
          ${a.targetApp !== 'none' ? `<span style="font-size:9px;color:#38bdf8;">[${esc(getTargetBadgeShort(a.targetApp))}]</span>` : ''}
        </button>
      `).join('');
    }

    const nameInp = document.getElementById('mhEditAppName');
    const badgeInp = document.getElementById('mhEditAppBadge');
    const targetSel = document.getElementById('mhEditAppTarget');
    const zoneSel = document.getElementById('mhEditAppZone');
    const emojiInp = document.getElementById('mhEditAppEmoji');
    const urlInp = document.getElementById('mhEditAppIconUrl');
    const previewBox = document.getElementById('mhSelectedIconPreview');

    if (nameInp) nameInp.value = app.name || '';
    if (badgeInp) badgeInp.value = String(app.badge || 0);
    if (targetSel) targetSel.value = app.targetApp || 'none';
    if (zoneSel) zoneSel.value = app.zone || 'grid';
    if (emojiInp) emojiInp.value = app.iconKey === 'emoji' ? (app.customIcon || '') : '';
    if (urlInp) urlInp.value = (app.iconKey === 'custom' && app.customIcon && !app.customIcon.startsWith('data:')) ? app.customIcon : '';
    if (previewBox) {
      previewBox.style.background = app.bg || '#334155';
      previewBox.innerHTML = getAppIconInnerHtml(app);
    }

    const iconPicker = document.getElementById('mhIconPresetGrid');
    if (iconPicker) {
      iconPicker.innerHTML = Object.keys(ICON_PRESETS).map(k => `
        <button type="button" class="mh-icon-choice-btn${app.iconKey === k ? ' active' : ''}" style="background:${ICON_PRESETS[k].bg};" title="${esc(ICON_PRESETS[k].label)}" onclick="window.ChatHubMobileHome && window.ChatHubMobileHome.setSelectedAppIconPreset('${esc(k)}')">
          ${ICON_PRESETS[k].svg}
        </button>
      `).join('');
    }

    const swatchHost = document.getElementById('mhAppColorSwatches');
    if (swatchHost) {
      swatchHost.innerHTML = COLOR_SWATCHES.map(c => `
        <button type="button" class="mh-color-dot" style="background:${c};" onclick="window.ChatHubMobileHome && window.ChatHubMobileHome.updateSelectedApp({ bg: '${c}' })" title="Apply Icon Background"></button>
      `).join('');
    }
  }

  function renderStudioControls() {
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = Boolean(v); };
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };

    setVal('mhGridColsSel', String(config.gridCols));
    setVal('mhGridRowsSel', String(config.gridRows));
    setVal('mhIconShapeSel', config.iconShape || 'squircle');
    setVal('mhIconSizeSlider', String(config.iconSize));
    setTxt('mhIconSizeVal', `${config.iconSize}px`);
    setChk('mhShowLabelsChk', config.showLabels);
    setChk('mhShowDockChk', config.showDock);
    setVal('mhLabelColorInp', config.labelColor || '#f8fafc');

    const wallGrid = document.getElementById('mhWallPresetGrid');
    if (wallGrid) {
      wallGrid.innerHTML = WALLPAPER_PRESETS.map(w => `
        <div class="mh-wall-swatch${config.wallpaperPreset === w.id ? ' active' : ''}" style="background:${w.css};" onclick="window.ChatHubMobileHome && window.ChatHubMobileHome.updateConfig({ wallpaperPreset: '${w.id}' })">
          <span>${esc(w.label)}</span>
        </div>
      `).join('');
    }
    setVal('mhWallUrlInp', config.customWallpaperUrl || '');
    setVal('mhWallBlurSlider', String(config.wallpaperBlur || 0));
    setTxt('mhWallBlurVal', `${config.wallpaperBlur || 0}px`);
    setVal('mhWallBrightSlider', String(Math.round((config.wallpaperBrightness ?? 0.95) * 100)));
    setTxt('mhWallBrightVal', `${Math.round((config.wallpaperBrightness ?? 0.95) * 100)}%`);

    setChk('mhShowStatusChk', config.showStatusBar);
    setVal('mhStatusTimeInp', config.statusTime || '1:47');
    setVal('mhStatusCarrierInp', config.statusCarrier || '5G');
    setVal('mhStatusBatSlider', String(config.statusBattery || 84));
    setTxt('mhStatusBatVal', `${config.statusBattery || 84}%`);
    setChk('mhShowWifiChk', config.showWifi);
    setChk('mhShowSignalChk', config.showSignal);

    setChk('mhShowWidgetChk', config.showWidget);
    setVal('mhWidgetStyleSel', config.widgetStyle || 'clock_weather');
    setVal('mhWidgetTimeInp', config.widgetTime || '1:47 AM');
    setVal('mhWidgetSubInp', config.widgetSubtitle || '');

    setChk('mhShowLockChk', config.showLockScreen !== false);
    setVal('mhLockModeSel', config.lockUnlockMode || 'swipe_unlock');
    setVal('mhLockDateInp', config.lockDateText || 'Tuesday, Dec 2');
    setChk('mhLockAutoNotifChk', config.lockAutoPreviewMsg !== false);
    setVal('mhLockNotifTitleInp', config.lockNotifTitle || '');
    setVal('mhLockNotifTextInp', config.lockNotifText || '');
    setVal('mhLockHoldSlider', String(config.lockHoldMs || 750));
    setTxt('mhLockHoldVal', `${((config.lockHoldMs || 750) / 1000).toFixed(2)}s`);
    setVal('mhScreenOffSel', config.screenOffStyle || 'crt_line');
    setChk('mhSoundFxChk', config.soundFxEnabled !== false);
    setChk('mhSyncClockChk', config.syncClockWithStory !== false);
    setChk('mhAutoClearBadgeChk', config.autoClearBadgeOnOpen !== false);

    setChk('mhAutoStageOpenChk', config.autoTriggerFromStage);
    setChk('mhAutoSwitchAppsChk', config.autoAnimateAppSwitch);
    setChk('mhAutoCloseStageChk', config.autoCloseToStage);
    setVal('mhSwitchStyleSel', config.switchStyle || 'close_to_home');
    setVal('mhTapStyleSel', config.tapStyle || 'finger_ring');
    setVal('mhOpenHoldSlider', String(config.openHoldMs || 850));
    setTxt('mhOpenHoldVal', `${((config.openHoldMs || 850) / 1000).toFixed(2)}s`);
    setVal('mhSwitchHoldSlider', String(config.switchHoldMs || 520));
    setTxt('mhSwitchHoldVal', `${((config.switchHoldMs || 520) / 1000).toFixed(2)}s`);
  }

  function renderStudioAll() {
    renderStudioPreview();
    renderSelectedAppEditor();
    renderStudioControls();
  }

  function switchStudioTab(tab) {
    activeStudioTab = ['apps', 'hud', 'anim'].includes(tab) ? tab : 'apps';
    ['apps', 'hud', 'anim'].forEach(t => {
      const btn = document.getElementById('mhTabBtn_' + t);
      const panel = document.getElementById('mhPanel_' + t);
      if (btn) btn.classList.toggle('active', t === activeStudioTab);
      if (panel) panel.classList.toggle('active', t === activeStudioTab);
    });
  }

  function openStudioModal(parentModalId = null) {
    if (parentModalId && typeof window.pushModalHistory === 'function') {
      window.pushModalHistory(parentModalId);
    }
    const modal = document.getElementById('mobileHomeModal');
    if (!modal) return;
    renderStudioAll();
    switchStudioTab(activeStudioTab);
    modal.classList.add('open');
  }

  function closeStudioModal() {
    isPreviewRunning = false;
    cancelAllActiveAnims();
    const modal = document.getElementById('mobileHomeModal');
    if (modal) modal.classList.remove('open');
  }

  function updateConfig(patch = {}) {
    Object.assign(config, patch);
    clampAppsToGrid();
    saveConfig();
    renderStudioAll();
  }

  function updateSelectedApp(patch = {}) {
    const app = config.apps.find(a => a.id === selectedAppId);
    if (!app) return;
    if (patch.zone && patch.zone !== app.zone) {
      const limit = patch.zone === 'dock' ? 4 : (config.gridCols * config.gridRows);
      const used = new Set(config.apps.filter(a => a.zone === patch.zone).map(a => a.slot));
      let free = -1;
      for (let i = 0; i < limit; i++) { if (!used.has(i)) { free = i; break; } }
      if (free >= 0) {
        app.zone = patch.zone;
        app.slot = free;
      } else {
        moveOrSwapApp(app.id, patch.zone, 0);
        return;
      }
    }
    Object.assign(app, patch);
    saveConfig();
    renderStudioAll();
  }

  function setSelectedAppIconPreset(key) {
    const preset = ICON_PRESETS[key];
    if (!preset) return;
    updateSelectedApp({ iconKey: key, customIcon: '', bg: preset.bg });
  }

  function handleCustomIconUpload(inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target && ev.target.result;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        const size = 144;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        const scale = Math.max(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        updateSelectedApp({ iconKey: 'custom', customIcon: c.toDataURL('image/png') });
        if (api() && api().showToast) api().showToast('🖼️ Custom app icon uploaded!');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    inputEl.value = '';
  }

  function handleCustomWallUpload(inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target && ev.target.result;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        let finalUrl = dataUrl;
        if (img.width > 1080 || img.height > 1920) {
          const s = Math.min(1080 / img.width, 1920 / img.height);
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * s);
          c.height = Math.round(img.height * s);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          finalUrl = c.toDataURL('image/jpeg', 0.88);
        }
        updateConfig({ wallpaperPreset: 'custom', customWallpaperUrl: finalUrl });
        if (api() && api().showToast) api().showToast('🖼️ Phone wallpaper updated!');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    inputEl.value = '';
  }

  function resetToDefaults() {
    config = createDefaultConfig();
    selectedAppId = (config.apps[0] && config.apps[0].id) || '';
    saveConfig();
    renderStudioAll();
    if (api() && api().showToast) api().showToast('↺ Mobile Home Screen reset to defaults');
  }

  async function previewAnimation(kind = 'open') {
    const host = document.getElementById('mhStudioPreviewHost');
    if (!host) return;
    if (isPreviewRunning) {
      cancelAllActiveAnims();
    }
    isPreviewRunning = true;
    const token = ++activeAnimToken;
    const prevCleared = Array.from(sessionClearedApps);

    try {
      const useLock = kind === 'open' && Boolean(config.showLockScreen);
      if (kind !== 'open' && config.autoClearBadgeOnOpen) {
        sessionClearedApps.add('whatsapp');
      }
      const previewNotif = {
        app: 'whatsapp',
        title: config.lockNotifTitle || 'WhatsApp',
        text: config.lockNotifText || '3 new messages waiting'
      };
      const shellEl = renderHomeShellInto(host, {
        isEditor: false,
        scaleIcon: 0.84,
        targetApp: 'whatsapp',
        lockNotif: previewNotif,
        showLockImmediately: useLock
      });
      if (!shellEl) return;

      const waMeta = getAppMeta('whatsapp');
      const gptMeta = getAppMeta('chatgpt');
      const previewTapFx = () => {
        if (config.soundFxEnabled) playPhoneSound('tap');
        else if (api() && api().playPopSound) api().playPopSound(1.25);
      };

      if (kind === 'open') {
        playPhoneSound('wake');
        trackAnim(shellEl, [
          { transform: 'translateY(32%) scale(0.84)', opacity: 0 },
          { transform: 'translateY(0) scale(1)', opacity: 1 }
        ], { duration: 400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
        if (!(await waitCancellable(440, token))) return;

        let notifRect = null;
        if (useLock) {
          const lockRes = await animateLockScreenPhase({
            shellEl,
            speed: 1,
            token,
            lockUnlockMode: config.lockUnlockMode || 'swipe_unlock'
          });
          if (token !== activeAnimToken) return;
          if (lockRes && lockRes.openedFromNotif && lockRes.notifRect) notifRect = lockRes.notifRect;
        }

        if (!notifRect) {
          if (!(await waitCancellable(Math.min(1100, Math.max(420, Number(config.openHoldMs) || 850)), token))) return;
        }
        const rect = notifRect || await animateTapOnTarget({
          shellEl,
          appObj: waMeta,
          speed: 1,
          token,
          playTapSoundFn: previewTapFx
        });
        if (token !== activeAnimToken) return;
        await animateOpenFromIcon({
          shellEl,
          appObj: waMeta,
          rect,
          speed: 1,
          token,
          previewMirrorHtml: captureActiveAppMirror('whatsapp', null)
        });
      } else if (kind === 'switch') {
        playPhoneSound('swipe');
        if (config.switchStyle === 'app_switcher') {
          await runRecentsSwitcher({
            shellEl,
            fromApp: 'whatsapp',
            toApp: 'chatgpt',
            mirrorHtml: captureActiveAppMirror('whatsapp', null),
            speed: 1,
            token,
            playTapSoundFn: previewTapFx
          });
          await waitCancellable(450, token);
        } else {
          await animateCloseToIcon({
            shellEl,
            appObj: waMeta,
            mirrorHtml: captureActiveAppMirror('whatsapp', null),
            speed: 1,
            token
          });
          if (!(await waitCancellable(460, token))) return;
          const rect = await animateTapOnTarget({
            shellEl,
            appObj: gptMeta,
            speed: 1,
            token,
            playTapSoundFn: previewTapFx
          });
          if (token !== activeAnimToken) return;
          await animateOpenFromIcon({
            shellEl,
            appObj: gptMeta,
            rect,
            speed: 1,
            token,
            previewMirrorHtml: captureActiveAppMirror('chatgpt', null)
          });
        }
      } else {
        playPhoneSound('swipe');
        await animateCloseToIcon({
          shellEl,
          appObj: waMeta,
          mirrorHtml: captureActiveAppMirror('whatsapp', null),
          speed: 1,
          token
        });
        if (!(await waitCancellable(180, token))) return;
        if (!(await animateScreenOffPhase({ shellEl, speed: 1, token }))) return;
        trackAnim(shellEl, [
          { transform: 'translateY(0) scale(1)', opacity: 1 },
          { transform: 'translateY(34%) scale(0.84)', opacity: 0 }
        ], { duration: 360, easing: 'ease-in', fill: 'forwards' });
        await waitCancellable(420, token);
      }
    } finally {
      if (token === activeAnimToken) {
        sessionClearedApps.clear();
        prevCleared.forEach(a => sessionClearedApps.add(a));
        isPreviewRunning = false;
        renderStudioPreview();
      }
    }
  }

  function playExampleStory(autoPlay = true) {
    const sampleScript = `[SCENE: stage]
[STAGE_BG: dark_room | mood=midnight_blue | blur=2 | brightness=0.62]
[STAGE_ENTER: Nobita | right | slide-right | shock]
[SYSTEM: 🎬 STAGE TO MOBILE — APP SWITCH SHOWCASE]
[Nobita:shock:sting]: Wait... why did my phone just buzz 3 times at 1:47 AM?!
/delay 1.4sec
[Nobita:think]: Let me open my phone and check WhatsApp right now...
[SCENE: whatsapp]
[CHAT: group]
/delay 1.2sec
[Doraemon:angry:punch]: NOBITA!! Check what just popped up in the sky!!
[Nobita:shock:vineboom]: Wait... let me ask ChatGPT what's going on!
/delay 1.6sec
[SCENE: chatgpt]
[Nobita]: ChatGPT! A glowing portal just appeared outside my window — explain!
/delay 1.6sec
[ChatGPT]: 99.4% Probability: A Dimensional System Anomaly has locked onto your coordinates.
/delay 1.6sec
[SCENE: gemini]
[Nobita]: Gemini, cross-check ChatGPT's scan right now!!
/delay 1.6sec
[Gemini]: Confirmed! Even Doraemon's 4D Pocket is resonating with the rift!
/delay 1.8sec
[SCENE: stage]
[STAGE_BG: dark_room | mood=shadow_violet | blur=2 | brightness=0.58]
[STAGE_ENTER: Nobita | right | fade | shock]
[Nobita:shock:vineboom]: Okay... putting the phone away. Something is right outside my door!!
[SYSTEM: 🎬 END OF MOBILE SWITCH DEMO]`;

    closeStudioModal();
    if (api() && typeof api().loadAndPlayScript === 'function') {
      api().loadAndPlayScript(sampleScript, 'Stage → Mobile Home → App Switch Demo', autoPlay);
    }
  }

  window.ChatHubMobileHome = {
    getConfig: () => config,
    openStudioModal,
    closeStudioModal,
    switchStudioTab,
    renderStudioAll,
    updateConfig,
    selectApp: (id) => { selectedAppId = id; renderStudioAll(); },
    updateSelectedApp,
    setSelectedAppIconPreset,
    handleCustomIconUpload,
    handleCustomWallUpload,
    nudgeSelectedApp,
    addNewApp,
    removeSelectedApp,
    resetToDefaults,
    previewAnimation,
    playExampleStory,
    shouldInterceptAppSwitch,
    runAppSwitchAnimation,
    showExplicitHomeScene,
    hideOverlay,
    resetSessionState,
    playPhoneSound,
    isHomeCurrentlyOpen: () => homeAlreadyOpen
  };
})();
