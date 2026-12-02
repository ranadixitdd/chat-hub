/* ============================================================================
   CHAT HUB — PINTEREST / CHIBI STICKER SHEET SLICER & KID CAST STUDIO
   Auto-detects sprites OR slices Rows×Cols from assets/comic_brushes & uploads,
   removes white/solid background, and builds full Chibi Characters or Stage FX!
   ============================================================================ */
(() => {
  'use strict';

  const FALLBACK_COMIC_SHEETS = [
    { id: '04_chibi_black_hair_boy_12_poses', label: 'Chibi Boy 12 Poses', url: 'assets/comic_brushes/04_chibi_black_hair_boy_12_poses.png' },
    { id: '07_3d_chibi_girl_25_stickers_sheet', label: '3D Chibi Girl 25 Stickers', url: 'assets/comic_brushes/07_3d_chibi_girl_25_stickers_sheet.jpg' },
    { id: '11_chibi_boy_bomber_jacket_9_poses', label: 'Chibi Boy Jacket 9 Poses', url: 'assets/comic_brushes/11_chibi_boy_bomber_jacket_9_poses.png' },
    { id: '12_3d_red_jacket_girl_reaction_stickers', label: '3D Red Jacket Girl', url: 'assets/comic_brushes/12_3d_red_jacket_girl_reaction_stickers.jpg' },
    { id: '05_crying_chibi_boy_puppy_eyes', label: 'Crying Chibi Puppy Eyes', url: 'assets/comic_brushes/05_crying_chibi_boy_puppy_eyes.png' },
    { id: '09_manhwa_chibi_tantrum_sparkling_eyes', label: 'Chibi Tantrum Sparkling', url: 'assets/comic_brushes/09_manhwa_chibi_tantrum_sparkling_eyes.jpg' },
    { id: '14_manhwa_chibi_standing_tantrum_sparkling_eyes', label: 'Chibi Standing Tantrum', url: 'assets/comic_brushes/14_manhwa_chibi_standing_tantrum_sparkling_eyes.jpg' },
    { id: '16_manhwa_chibi_sitting_snif_snif_sparkling_eyes', label: 'Chibi Sitting Sniff', url: 'assets/comic_brushes/16_manhwa_chibi_sitting_snif_snif_sparkling_eyes.jpg' },
    { id: '01_comic_punctuation_and_expression_symbols', label: 'Comic Symbols (!! ?? 💢)', url: 'assets/comic_brushes/01_comic_punctuation_and_expression_symbols.jpg' },
    { id: '13_doodle_speech_bubble_face_reactions', label: 'Doodle Bubble Faces', url: 'assets/comic_brushes/13_doodle_speech_bubble_face_reactions.jpg' },
    { id: '02_chibi_facial_expressions_grid_40', label: 'Chibi Expressions Grid 40', url: 'assets/comic_brushes/02_chibi_facial_expressions_grid_40.jpg' },
    { id: '03_cartoon_35_expression_exercise_guide', label: '35 Expression Sketches', url: 'assets/comic_brushes/03_cartoon_35_expression_exercise_guide.png' },
    { id: '06_minimalist_cartoon_eyes_moods', label: 'Minimalist Eyes Moods', url: 'assets/comic_brushes/06_minimalist_cartoon_eyes_moods.jpg' },
    { id: '08_3d_winter_chibi_character_white_coat', label: '3D Winter Chibi', url: 'assets/comic_brushes/08_3d_winter_chibi_character_white_coat.jpg' },
    { id: '15_prompt_for_sticker_pack_3d_girl', label: '3D Girl Sticker Pack', url: 'assets/comic_brushes/15_prompt_for_sticker_pack_3d_girl.jpg' },
    { id: '17_3d_bearded_guy_yellow_jacket_stickers', label: '3D Guy Yellow Jacket', url: 'assets/comic_brushes/17_3d_bearded_guy_yellow_jacket_stickers.png' },
    { id: '10_the_rock_meme_reaction_stickers', label: 'Meme Reaction Stickers', url: 'assets/comic_brushes/10_the_rock_meme_reaction_stickers.jpg' }
  ];

  const DEFAULT_EXPR_CYCLE = ['normal', 'laugh', 'angry', 'cry', 'shock', 'love', 'smirk'];

  let sheetsList = [...FALLBACK_COMIC_SHEETS];
  let activeImage = null;
  let activeLabel = 'Chibi Sheet';
  let slicedCells = []; // { id, dataUrl, selected, expr }
  let modalOpen = false;
  let aiCleanRunToken = 0;
  let isAiCleaning = false;

  function cancelPendingAiClean() {
    aiCleanRunToken++;
    isAiCleaning = false;
    const btn = document.getElementById('slicerAiCleanBtn');
    if (btn) {
      btn.disabled = false;
      btn.textContent = '🧠 AI Clean Selected';
    }
  }

  function api() { return window.ChatHubStudioApi || null; }
  function esc(str) {
    if (api() && typeof api().escapeHtml === 'function') return api().escapeHtml(str);
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function loadAvailableSheets() {
    if (typeof fetch !== 'function') return Promise.resolve(sheetsList);
    return fetch('/api/assets/comic-brushes')
      .then(r => r.ok ? r.json() : null)
      .then(res => {
        if (res && res.ok && Array.isArray(res.sheets) && res.sheets.length > 0) {
          sheetsList = res.sheets;
          renderSheetLibraryBar();
        }
        return sheetsList;
      })
      .catch(() => sheetsList);
  }

  function ensureModal() {
    if (document.getElementById('sheetSlicerModal')) return;
    const modal = document.createElement('div');
    modal.id = 'sheetSlicerModal';
    modal.className = 'modal-backdrop';
    modal.style.zIndex = '10042';
    modal.innerHTML = `
      <div class="modal-window studio-modal-wide" style="max-width:860px; max-height:92vh;">
        <div class="modal-header" style="background:linear-gradient(135deg,#0f172a,#1e1b4b);">
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="modal-title" style="color:#f8fafc;">🧒 Chibi / Pinterest Sticker Sheet Slicer</span>
            <span style="font-size:10px; color:#7dd3fc; background:rgba(56,189,248,0.14); border:1px solid rgba(56,189,248,0.35); padding:2px 8px; border-radius:999px;">Auto-Cut + Transparent PNG</span>
          </div>
          <button type="button" class="modal-close-btn" onclick="window.ChatHubSlicer.closeModal()">✕</button>
        </div>
        <div class="modal-body" style="padding:12px 14px; display:flex; flex-direction:column; gap:10px; overflow-y:auto;">
          <div class="stage-dock-card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
              <span class="stage-studio-sec-lbl" style="margin:0;">1️⃣ Pick Built-in Pinterest Chibi Sheet OR Upload Your Own</span>
              <div style="display:flex; gap:6px;">
                <input type="file" id="slicerUploadInp" accept="image/*" style="display:none;">
                <button type="button" class="stage-chip-btn" style="background:#0284c7; border-color:#38bdf8; color:#fff;" onclick="document.getElementById('slicerUploadInp').click()">📁 Upload Sticker Sheet</button>
              </div>
            </div>
            <div id="slicerLibraryStrip" class="slicer-library-strip"></div>
          </div>

          <div class="stage-dock-card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                <span class="stage-studio-sec-lbl" style="margin:0;">2️⃣ Slice Mode:</span>
                <button type="button" class="stage-chip-btn" onclick="window.ChatHubSlicer.applyPresetGrid(3,3)">3×3</button>
                <button type="button" class="stage-chip-btn" onclick="window.ChatHubSlicer.applyPresetGrid(4,3)">4×3 (12)</button>
                <button type="button" class="stage-chip-btn" onclick="window.ChatHubSlicer.applyPresetGrid(3,4)">3×4 (12)</button>
                <button type="button" class="stage-chip-btn" onclick="window.ChatHubSlicer.applyPresetGrid(4,4)">4×4 (16)</button>
                <button type="button" class="stage-chip-btn" onclick="window.ChatHubSlicer.applyPresetGrid(5,5)">5×5 (25)</button>
                <span style="font-size:10px; color:#94a3b8;">Rows</span>
                <input type="number" id="slicerRowsInp" class="form-input" style="width:48px; padding:3px 6px; font-size:11px;" min="1" max="12" value="3">
                <span style="font-size:10px; color:#94a3b8;">Cols</span>
                <input type="number" id="slicerColsInp" class="form-input" style="width:48px; padding:3px 6px; font-size:11px;" min="1" max="12" value="4">
                <button type="button" class="stage-chip-btn" style="background:#0f766e; border-color:#2dd4bf; color:#fff;" onclick="window.ChatHubSlicer.sliceByGrid()">✂️ Cut Grid</button>
                <button type="button" class="stage-chip-btn" style="background:#7c3aed; border-color:#a78bfa; color:#fff;" onclick="window.ChatHubSlicer.sliceSmartAuto()">✨ Auto-Detect Sprites</button>
              </div>
              <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                <label style="font-size:10.5px; color:#cbd5e1; display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" id="slicerRemoveBgChk" checked> Remove BG</label>
                <label style="font-size:10.5px; color:#e9d5ff; display:flex; align-items:center; gap:4px; cursor:pointer;" title="Automatically run 99% AI segmentation on selected cells after slicing (best for white outfits & 3D Chibis)"><input type="checkbox" id="slicerAutoAiChk"> 🧠 Auto AI</label>
                <input type="range" id="slicerBgTolSlider" min="8" max="85" value="28" style="width:70px;" title="Background removal tolerance">
              </div>
            </div>
          </div>

          <div class="stage-dock-card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
              <span class="stage-studio-sec-lbl" style="margin:0;" id="slicerResultsLbl">3️⃣ Sliced Sprites &amp; Expressions (Click to Select/Deselect)</span>
              <div style="display:flex; gap:5px; flex-wrap:wrap;">
                <button type="button" class="stage-chip-btn" id="slicerAiCleanBtn" style="background:linear-gradient(135deg,#7c3aed,#db2777); border-color:#f472b6; color:#fff;" onclick="window.ChatHubSlicer.aiCleanSelectedCells()">🧠 AI Clean Selected</button>
                <button type="button" class="stage-chip-btn" onclick="window.ChatHubSlicer.selectAllCells(true)">☑ All</button>
                <button type="button" class="stage-chip-btn" onclick="window.ChatHubSlicer.selectAllCells(false)">☐ None</button>
              </div>
            </div>
            <div id="slicerCellsGrid" class="slicer-cells-grid"></div>
            <datalist id="slicerExprOptions">
              <option value="normal"><option value="happy"><option value="laugh"><option value="cry"><option value="angry"><option value="shock"><option value="love"><option value="smirk"><option value="shadow"><option value="blush"><option value="sleepy"><option value="wink"><option value="confused">
            </datalist>
          </div>

          <div class="stage-dock-card" style="background:rgba(15,23,42,0.92);">
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
              <input type="text" class="form-input" id="slicerNewCharNameInp" placeholder="Kid / Chibi Character Name (e.g. Chibi Leo)" style="flex:1; min-width:170px; font-size:11.5px; padding:6px 9px;">
              <select class="form-select" id="slicerNewCharSideSel" style="width:92px; font-size:11px; padding:6px;">
                <option value="left">Left</option>
                <option value="right">Right</option>
              </select>
              <button type="button" class="stage-chip-btn" style="background:#059669; border-color:#34d399; color:#fff; padding:7px 12px;" onclick="window.ChatHubSlicer.createChibiCharacterFromSelected()">🧒 Create Chibi Character</button>
              <button type="button" class="stage-chip-btn" style="background:#d97706; border-color:#fbbf24; color:#fff; padding:7px 12px;" onclick="window.ChatHubSlicer.saveSelectedAsStickers()">😊 Save as Stickers</button>
              <button type="button" class="stage-chip-btn" style="background:#0284c7; border-color:#38bdf8; color:#fff; padding:7px 12px;" onclick="window.ChatHubSlicer.saveSelectedAsElements()">🎨 Save as Stage Elements</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const upInp = document.getElementById('slicerUploadInp');
    if (upInp) {
      upInp.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          loadSheetFromUrl(String(ev.target.result || ''), f.name.replace(/\.[^.]+$/, ''));
        };
        reader.readAsDataURL(f);
        e.target.value = '';
      });
    }
  }

  function renderSheetLibraryBar() {
    const host = document.getElementById('slicerLibraryStrip');
    if (!host) return;
    host.innerHTML = sheetsList.map((s, idx) => `
      <button type="button" class="slicer-lib-thumb" onclick="window.ChatHubSlicer.loadSheetByIndex(${idx})" title="${esc(s.label)}">
        <img src="${esc(s.url)}" alt="${esc(s.label)}" loading="lazy">
        <span>${esc(s.label)}</span>
      </button>
    `).join('');
  }

  function cleanCellBgCanvas(cv, tol = 28, opts = {}) {
    const ctx = cv.getContext('2d');
    const w = cv.width, h = cv.height;
    if (!w || !h) return cv;
    if (cv.dataset) cv.dataset.edgeGuarded = '';
    const id = ctx.getImageData(0, 0, w, h);
    const d = id.data;

    // Sample corners + mid-edges into up to 2 dominant background tones (never blindly nuke white clothing)
    const sampleCoords = [
      [0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1],
      [w >> 1, 0], [0, h >> 1], [w - 1, h >> 1], [w >> 1, h - 1]
    ];
    const clusters = [];
    sampleCoords.forEach(([sx, sy]) => {
      const p = (sy * w + sx) * 4;
      if (d[p + 3] < 20) return;
      const r = d[p], g = d[p + 1], b = d[p + 2];
      if (!clusters.some(c => Math.abs(c[0] - r) + Math.abs(c[1] - g) + Math.abs(c[2] - b) < 38)) {
        if (clusters.length < 2) clusters.push([r, g, b]);
      }
    });
    if (clusters.length === 0) return cv;

    const origAlpha = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) origAlpha[i] = d[i * 4 + 3];

    // Local contour edge gradient so white 3D coat collars/shadows stop flood-fill without black ink lines
    const edgeGrad = new Uint16Array(w * h);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const p = i * 4;
        const pL = (i - 1) * 4, pR = (i + 1) * 4, pU = (i - w) * 4, pD = (i + w) * 4;
        const gx = Math.abs(d[pR] - d[pL]) + Math.abs(d[pR + 1] - d[pL + 1]) + Math.abs(d[pR + 2] - d[pL + 2]);
        const gy = Math.abs(d[pD] - d[pU]) + Math.abs(d[pD + 1] - d[pU + 1]) + Math.abs(d[pD + 2] - d[pU + 2]);
        edgeGrad[i] = Math.max(gx, gy);
      }
    }

    const maxDist = Math.max(18, tol * 2.15);
    const matchesBg = (idx, p) => {
      const r = d[p], g = d[p + 1], b = d[p + 2];
      const maxC = Math.max(r, g, b), minC = Math.min(r, g, b);
      const sat = maxC - minC;
      const lum = (r * 0.299 + g * 0.587 + b * 0.114);
      const grad = edgeGrad[idx];
      for (let i = 0; i < clusters.length; i++) {
        const bg = clusters[i];
        const bgLum = (bg[0] * 0.299 + bg[1] * 0.587 + bg[2] * 0.114);
        if (lum < 115 && (bgLum - lum) > 65) continue; // Dark ink outline barrier
        if (grad >= 38 && (lum <= bgLum - 12 || sat >= 14)) continue; // 3D clothing/hair shading contour barrier
        const dist = Math.abs(r - bg[0]) + Math.abs(g - bg[1]) + Math.abs(b - bg[2]);
        if (sat > 52 && dist > maxDist * 0.7) continue; // Vivid clothes barrier
        if (dist <= maxDist) return true;
      }
      return false;
    };

    const vis = new Uint8Array(w * h);
    const stack = [];
    for (let x = 0; x < w; x++) {
      stack.push(x, (h - 1) * w + x);
    }
    for (let y = 0; y < h; y++) {
      stack.push(y * w, y * w + (w - 1));
    }

    while (stack.length > 0) {
      const idx = stack.pop();
      if (idx < 0 || idx >= w * h || vis[idx]) continue;
      vis[idx] = 1;
      const p = idx * 4;
      if (d[p + 3] === 0) continue;
      if (matchesBg(idx, p)) {
        d[p + 3] = 0;
        const x = idx % w, y = (idx / w) | 0;
        if (x > 0) stack.push(idx - 1);
        if (x < w - 1) stack.push(idx + 1);
        if (y > 0) stack.push(idx - w);
        if (y < h - 1) stack.push(idx + w);
      }
    }

    let reverted = false;
    if (!opts.skipCenterGuard) {
      const cx0 = Math.floor(w * 0.28), cx1 = Math.ceil(w * 0.72);
      const cy0 = Math.floor(h * 0.25), cy1 = Math.ceil(h * 0.75);
      let centerOrig = 0, centerLeft = 0, totalOrig = 0, totalLeft = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          const hadA = origAlpha[i] > 20;
          const hasA = d[i * 4 + 3] > 20;
          if (hadA) totalOrig++;
          if (hasA) totalLeft++;
          if (x >= cx0 && x <= cx1 && y >= cy0 && y <= cy1) {
            if (hadA) centerOrig++;
            if (hasA) centerLeft++;
          }
        }
      }
      if ((centerOrig > 25 && (centerLeft / centerOrig) < 0.22) || (totalOrig > 40 && (totalLeft / totalOrig) < 0.12)) {
        for (let i = 0; i < w * h; i++) d[i * 4 + 3] = origAlpha[i];
        reverted = true;
        if (cv.dataset) cv.dataset.edgeGuarded = '1';
      }
    }

    // Smooth 1px outer border anti-halo if clean cut succeeded
    if (!reverted) {
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x;
          const p = idx * 4;
          if (d[p + 3] <= 20) continue;
          const touchesBg = (d[(idx - 1) * 4 + 3] === 0 || d[(idx + 1) * 4 + 3] === 0 || d[(idx - w) * 4 + 3] === 0 || d[(idx + w) * 4 + 3] === 0);
          if (!touchesBg) continue;
          const r = d[p], g = d[p + 1], b = d[p + 2];
          if (clusters.some(bg => Math.abs(r - bg[0]) + Math.abs(g - bg[1]) + Math.abs(b - bg[2]) <= maxDist * 1.45)) {
            d[p + 3] = Math.round(d[p + 3] * 0.45);
          }
        }
      }
    }

    ctx.putImageData(id, 0, 0);
    return cv;
  }

  function trimTransparentCanvas(cv, pad = 4) {
    const ctx = cv.getContext('2d');
    const w = cv.width, h = cv.height;
    const d = ctx.getImageData(0, 0, w, h).data;
    let minX = w, minY = h, maxX = -1, maxY = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) return null;
    const sx = Math.max(0, minX - pad);
    const sy = Math.max(0, minY - pad);
    const sw = Math.min(w - sx, (maxX - minX + 1) + pad * 2);
    const sh = Math.min(h - sy, (maxY - minY + 1) + pad * 2);
    const out = document.createElement('canvas');
    out.width = Math.max(1, sw);
    out.height = Math.max(1, sh);
    out.getContext('2d').drawImage(cv, sx, sy, sw, sh, 0, 0, sw, sh);
    return out;
  }

  function loadSheetFromUrl(url, label = 'Chibi Sheet') {
    cancelPendingAiClean();
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      activeImage = img;
      activeLabel = label || 'Chibi Sheet';
      const nameInp = document.getElementById('slicerNewCharNameInp');
      if (nameInp && !nameInp.value.trim()) {
        nameInp.value = activeLabel.replace(/\d+\s*(poses|stickers|sheet)/i, '').trim().slice(0, 22);
      }
      // Respect true image orientation: tall 12-pose sheets are 4 Rows x 3 Cols (never 3x4 slicing faces!)
      const isTall = img.height > img.width * 1.15;
      const m = /12_poses|12/i.test(label) ? (isTall ? [4, 3] : [3, 4])
        : (/9_poses|9/i.test(label) ? [3, 3]
        : (/25_stickers/i.test(label) ? [5, 5] : null));
      if (m) {
        document.getElementById('slicerRowsInp').value = String(m[0]);
        document.getElementById('slicerColsInp').value = String(m[1]);
        sliceByGrid();
      } else {
        sliceSmartAuto();
      }
    };
    img.onerror = () => {
      if (api() && typeof api().showToast === 'function') api().showToast('⚠️ Could not load image sheet.');
    };
    img.src = url;
  }

  function loadSheetByIndex(idx) {
    const s = sheetsList[idx];
    if (!s) return;
    loadSheetFromUrl(s.url, s.label);
  }

  function sliceByGrid() {
    if (!activeImage) return;
    cancelPendingAiClean();
    const rows = Math.max(1, Math.min(12, parseInt(document.getElementById('slicerRowsInp')?.value, 10) || 3));
    const cols = Math.max(1, Math.min(12, parseInt(document.getElementById('slicerColsInp')?.value, 10) || 4));
    const removeBg = Boolean(document.getElementById('slicerRemoveBgChk')?.checked);
    const autoAi = Boolean(document.getElementById('slicerAutoAiChk')?.checked);
    const tol = parseInt(document.getElementById('slicerBgTolSlider')?.value, 10) || 28;

    const cw = activeImage.width / cols;
    const ch = activeImage.height / rows;
    const nextCells = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cv = document.createElement('canvas');
        const targetDim = 480;
        const scale = Math.min(1, targetDim / Math.max(cw, ch));
        cv.width = Math.max(16, Math.round(cw * scale));
        cv.height = Math.max(16, Math.round(ch * scale));
        const ctx = cv.getContext('2d');
        ctx.drawImage(activeImage, c * cw, r * ch, cw, ch, 0, 0, cv.width, cv.height);
        if (removeBg) cleanCellBgCanvas(cv, tol);
        const trimmed = trimTransparentCanvas(cv, 4);
        if (!trimmed || trimmed.width < 12 || trimmed.height < 12) continue;
        const idx = nextCells.length;
        nextCells.push({
          id: `cell_${r}_${c}`,
          dataUrl: trimmed.toDataURL('image/png'),
          selected: idx < 7,
          guarded: Boolean(cv.dataset && cv.dataset.edgeGuarded === '1'),
          rawRect: { x: c * cw, y: r * ch, w: cw, h: ch },
          expr: DEFAULT_EXPR_CYCLE[idx % DEFAULT_EXPR_CYCLE.length]
        });
      }
    }
    slicedCells = nextCells;
    renderSlicedCells();
    if (autoAi && slicedCells.some(c => c.selected)) {
      aiCleanSelectedCells();
    }
  }

  function sliceSmartAuto() {
    if (!activeImage) return;
    cancelPendingAiClean();
    const removeBg = Boolean(document.getElementById('slicerRemoveBgChk')?.checked);
    const tol = parseInt(document.getElementById('slicerBgTolSlider')?.value, 10) || 28;

    const autoAi = Boolean(document.getElementById('slicerAutoAiChk')?.checked);
    // Downscale scan canvas for fast connected-island bounding box detection
    const maxScan = 520;
    const scanScale = Math.min(1, maxScan / Math.max(activeImage.width, activeImage.height));
    const sw = Math.max(32, Math.round(activeImage.width * scanScale));
    const sh = Math.max(32, Math.round(activeImage.height * scanScale));
    const scanCv = document.createElement('canvas');
    scanCv.width = sw;
    scanCv.height = sh;
    const sctx = scanCv.getContext('2d');
    sctx.drawImage(activeImage, 0, 0, sw, sh);
    cleanCellBgCanvas(scanCv, tol, { skipCenterGuard: true });

    const imgData = sctx.getImageData(0, 0, sw, sh).data;
    const fg = new Uint8Array(sw * sh);
    for (let y = 1; y < sh - 1; y++) {
      for (let x = 1; x < sw - 1; x++) {
        const i = y * sw + x;
        const p = i * 4;
        if (imgData[p + 3] > 25) {
          fg[i] = 1;
        } else {
          const g1 = Math.abs(imgData[(i + 1) * 4] - imgData[(i - 1) * 4]) + Math.abs(imgData[(i + 1) * 4 + 1] - imgData[(i - 1) * 4 + 1]);
          const g2 = Math.abs(imgData[(i + sw) * 4] - imgData[(i - sw) * 4]) + Math.abs(imgData[(i + sw) * 4 + 1] - imgData[(i - sw) * 4 + 1]);
          if (g1 + g2 > 44) fg[i] = 1;
        }
      }
    }

    // Tier A: Horizontal + Vertical Gutter Projection Slicing with valley-splitting so rows/heads NEVER glue or slice in half
    const detectGutterBands = () => {
      const expRows = Math.max(1, parseInt(document.getElementById('slicerRowsInp')?.value, 10) || 4);
      const expCols = Math.max(1, parseInt(document.getElementById('slicerColsInp')?.value, 10) || 3);
      const rowCounts = new Int32Array(sh);
      for (let y = 0; y < sh; y++) {
        let cnt = 0;
        for (let x = 0; x < sw; x++) if (fg[y * sw + x]) cnt++;
        rowCounts[y] = cnt;
      }
      const rowBands = [];
      let inRow = false, ry0 = 0;
      const minRowFg = Math.max(3, Math.floor(sw * 0.024));
      for (let y = 0; y < sh; y++) {
        if (rowCounts[y] >= minRowFg && !inRow) { inRow = true; ry0 = y; }
        else if (rowCounts[y] < minRowFg && inRow) {
          if (y - ry0 >= 14) rowBands.push([ry0, y - 1]);
          inRow = false;
        }
      }
      if (inRow && sh - ry0 >= 14) rowBands.push([ry0, sh - 1]);
      // Merge ultra-close row bands (<= 3px gap only; keeps tight chibi feet/heads separated!)
      const mergedRows = [];
      rowBands.forEach(rb => {
        const last = mergedRows[mergedRows.length - 1];
        if (last && rb[0] - last[1] <= 3) last[1] = rb[1];
        else mergedRows.push([rb[0], rb[1]]);
      });

      const splitBandAtValleys = (bands, counts, maxSize, minPart) => {
        const out = [];
        const queue = bands.map(b => [b[0], b[1]]);
        while (queue.length) {
          const [b0, b1] = queue.shift();
          const len = b1 - b0 + 1;
          if (len > maxSize && len >= minPart * 2) {
            let peak = 1;
            for (let i = b0; i <= b1; i++) if (counts[i] > peak) peak = counts[i];
            const margin = Math.max(minPart, Math.floor(len * 0.22));
            let bestIdx = -1, bestScore = Infinity;
            for (let i = b0 + margin; i <= b1 - margin; i++) {
              const s = (counts[i - 1] || 0) + counts[i] + (counts[i + 1] || 0);
              if (s < bestScore) { bestScore = s; bestIdx = i; }
            }
            if (bestIdx > b0 && (bestScore / 3) <= Math.max(8, peak * 0.32)) {
              queue.unshift([bestIdx + 1, b1]);
              queue.unshift([b0, bestIdx - 1]);
              continue;
            }
          }
          if (len >= minPart) out.push([b0, b1]);
        }
        return out;
      };

      const maxRowH = Math.max(Math.round((sh / expRows) * 1.55), 36);
      const cleanRows = splitBandAtValleys(mergedRows, rowCounts, maxRowH, 16);

      const gutterBoxes = [];
      cleanRows.forEach(([y0, y1]) => {
        const rowH = y1 - y0 + 1;
        const minColFg = Math.max(2, Math.floor(rowH * 0.032));
        const colCounts = new Int32Array(sw);
        for (let x = 0; x < sw; x++) {
          let cnt = 0;
          for (let y = y0; y <= y1; y++) if (fg[y * sw + x]) cnt++;
          colCounts[x] = cnt;
        }
        const colBands = [];
        let inCol = false, cx0 = 0;
        for (let x = 0; x < sw; x++) {
          if (colCounts[x] >= minColFg && !inCol) { inCol = true; cx0 = x; }
          else if (colCounts[x] < minColFg && inCol) {
            if (x - cx0 >= 12) colBands.push([cx0, x - 1]);
            inCol = false;
          }
        }
        if (inCol && sw - cx0 >= 12) colBands.push([cx0, sw - 1]);
        const mergedCols = [];
        colBands.forEach(cb => {
          const last = mergedCols[mergedCols.length - 1];
          if (last && cb[0] - last[1] <= 3) last[1] = cb[1];
          else mergedCols.push([cb[0], cb[1]]);
        });
        const maxColW = Math.max(Math.round((sw / expCols) * 1.55), 36);
        const finalCols = splitBandAtValleys(mergedCols, colCounts, maxColW, 14);
        finalCols.forEach(([x0, x1]) => {
          gutterBoxes.push({ minX: x0, maxX: x1, minY: y0, maxY: y1 });
        });
      });
      return (gutterBoxes.length >= 2 && gutterBoxes.length <= 48) ? gutterBoxes : null;
    };

    const gutterFound = detectGutterBands();
    if (gutterFound) {
      const nextCells = [];
      gutterFound.slice(0, 40).forEach((b, idx) => {
        const rx = Math.max(0, Math.floor((b.minX - 4) / scanScale));
        const ry = Math.max(0, Math.floor((b.minY - 4) / scanScale));
        const rw = Math.min(activeImage.width - rx, Math.ceil((b.maxX - b.minX + 8) / scanScale));
        const rh = Math.min(activeImage.height - ry, Math.ceil((b.maxY - b.minY + 8) / scanScale));
        const cv = document.createElement('canvas');
        const sc = Math.min(1, 480 / Math.max(rw, rh));
        cv.width = Math.max(16, Math.round(rw * sc));
        cv.height = Math.max(16, Math.round(rh * sc));
        cv.getContext('2d').drawImage(activeImage, rx, ry, rw, rh, 0, 0, cv.width, cv.height);
        let outCv = cv;
        if (removeBg) {
          cleanCellBgCanvas(cv, tol);
          outCv = trimTransparentCanvas(cv, 4);
          if (!outCv || outCv.width < 14 || outCv.height < 14) return;
        }
        nextCells.push({
          id: `gutter_${idx}`,
          dataUrl: outCv.toDataURL('image/png'),
          selected: nextCells.length < 12,
          guarded: Boolean(cv.dataset && cv.dataset.edgeGuarded === '1'),
          rawRect: { x: rx, y: ry, w: rw, h: rh },
          expr: DEFAULT_EXPR_CYCLE[nextCells.length % DEFAULT_EXPR_CYCLE.length]
        });
      });
      if (nextCells.length >= 2) {
        slicedCells = nextCells;
        renderSlicedCells();
        if (autoAi && slicedCells.some(c => c.selected)) aiCleanSelectedCells();
        return;
      }
    }

    const vis = new Uint8Array(sw * sh);
    const boxes = [];
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const start = y * sw + x;
        if (!fg[start] || vis[start]) continue;
        let minX = x, maxX = x, minY = y, maxY = y, area = 0;
        const q = [start];
        vis[start] = 1;
        while (q.length) {
          const cur = q.pop();
          const cx = cur % sw, cy = (cur / sw) | 0;
          area++;
          if (cx < minX) minX = cx;
          if (cx > maxX) maxX = cx;
          if (cy < minY) minY = cy;
          if (cy > maxY) maxY = cy;
          // 2-pixel neighborhood bridge so facial parts inside outlines merge cleanly
          for (let dy = -2; dy <= 2; dy++) {
            const ny = cy + dy;
            if (ny < 0 || ny >= sh) continue;
            for (let dx = -2; dx <= 2; dx++) {
              const nx = cx + dx;
              if (nx < 0 || nx >= sw) continue;
              const nIdx = ny * sw + nx;
              if (fg[nIdx] && !vis[nIdx]) {
                vis[nIdx] = 1;
                q.push(nIdx);
              }
            }
          }
        }
        if (area >= 40 && (maxX - minX) >= 8 && (maxY - minY) >= 8) {
          boxes.push({ minX, minY, maxX, maxY });
        }
      }
    }

    // Merge nearby/nested islands (keeps hats, sparkles & feet shadows attached) and sort row-by-row cleanly
    const gapX = Math.max(8, Math.round(sw * 0.022));
    const gapY = Math.max(12, Math.round(sh * 0.032));
    const minArea = Math.max(60, Math.round(sw * sh * 0.004));
    const merged = [];
    boxes.sort((a, b) => a.minY - b.minY || a.minX - b.minX);
    boxes.forEach(b => {
      const hit = merged.find(m => !(b.maxX < m.minX - gapX || b.minX > m.maxX + gapX || b.maxY < m.minY - gapY || b.minY > m.maxY + gapY));
      if (hit) {
        hit.minX = Math.min(hit.minX, b.minX);
        hit.minY = Math.min(hit.minY, b.minY);
        hit.maxX = Math.max(hit.maxX, b.maxX);
        hit.maxY = Math.max(hit.maxY, b.maxY);
      } else {
        merged.push({ ...b });
      }
    });
    const cleanMerged = merged.filter(b => ((b.maxX - b.minX) * (b.maxY - b.minY)) >= minArea);
    const rowBandH = Math.max(24, sh * 0.14);
    cleanMerged.sort((a, b) => {
      const ra = Math.floor(a.minY / rowBandH);
      const rb = Math.floor(b.minY / rowBandH);
      return ra !== rb ? (ra - rb) : (a.minX - b.minX);
    });

    if (cleanMerged.length === 0 || (cleanMerged.length === 1 && (cleanMerged[0].maxX - cleanMerged[0].minX) > sw * 0.85 && (cleanMerged[0].maxY - cleanMerged[0].minY) > sh * 0.85)) {
      sliceByGrid();
      return;
    }

    const nextCells = [];
    cleanMerged.slice(0, 40).forEach((b, idx) => {
      const rx = Math.max(0, Math.floor((b.minX - 4) / scanScale));
      const ry = Math.max(0, Math.floor((b.minY - 4) / scanScale));
      const rw = Math.min(activeImage.width - rx, Math.ceil((b.maxX - b.minX + 8) / scanScale));
      const rh = Math.min(activeImage.height - ry, Math.ceil((b.maxY - b.minY + 8) / scanScale));
      const cv = document.createElement('canvas');
      const sc = Math.min(1, 480 / Math.max(rw, rh));
      cv.width = Math.max(16, Math.round(rw * sc));
      cv.height = Math.max(16, Math.round(rh * sc));
      cv.getContext('2d').drawImage(activeImage, rx, ry, rw, rh, 0, 0, cv.width, cv.height);
      let outCv = cv;
      if (removeBg) {
        cleanCellBgCanvas(cv, tol);
        outCv = trimTransparentCanvas(cv, 4);
        if (!outCv || outCv.width < 12 || outCv.height < 12) return;
      }
      nextCells.push({
        id: `auto_${idx}`,
        dataUrl: outCv.toDataURL('image/png'),
        selected: nextCells.length < 8,
        guarded: Boolean(cv.dataset && cv.dataset.edgeGuarded === '1'),
        rawRect: { x: rx, y: ry, w: rw, h: rh },
        expr: DEFAULT_EXPR_CYCLE[nextCells.length % DEFAULT_EXPR_CYCLE.length]
      });
    });
    slicedCells = nextCells;
    renderSlicedCells();
    if (autoAi && slicedCells.some(c => c.selected)) {
      aiCleanSelectedCells();
    }
  }

  function renderSlicedCells() {
    const grid = document.getElementById('slicerCellsGrid');
    const lbl = document.getElementById('slicerResultsLbl');
    if (lbl) lbl.textContent = `3️⃣ Sliced Sprites (${slicedCells.filter(c => c.selected).length} selected / ${slicedCells.length} found)`;
    if (!grid) return;
    if (slicedCells.length === 0) {
      grid.innerHTML = '<div style="grid-column:1/-1; color:#94a3b8; font-size:11px; padding:14px; text-align:center;">Pick a sheet above to slice Chibi poses or Comic stickers!</div>';
      return;
    }
    grid.innerHTML = slicedCells.map((cell, idx) => `
      <div class="slicer-cell-card ${cell.selected ? 'is-selected' : ''}" onclick="window.ChatHubSlicer.toggleCellSelect(${idx})">
        <span class="slicer-cell-chk">${cell.selected ? '✔' : ''}</span>
        ${cell.guarded ? '<span style="position:absolute;top:4px;left:4px;font-size:8.5px;font-weight:800;padding:1px 4px;border-radius:4px;background:rgba(124,58,237,0.92);color:#fff;" title="White outfit/BG protected — use AI Clean or ✂️">🛡️ AI</span>' : ''}
        <img src="${cell.dataUrl}" alt="Sprite ${idx + 1}">
        <div class="slicer-cell-tools" onclick="event.stopPropagation()">
          <input type="text" list="slicerExprOptions" class="form-input slicer-expr-sel" value="${esc(cell.expr || 'normal')}" onchange="window.ChatHubSlicer.setCellExpr(${idx}, this.value)" title="Pick or type ANY custom emotion tag">
          <button type="button" class="slicer-cell-cutbtn" title="Polish in Cutout Studio (AI / Erase / Restore)" onclick="window.ChatHubSlicer.openCellInCutout(${idx})">✂️</button>
        </div>
      </div>
    `).join('');
  }

  function toggleCellSelect(idx) {
    if (!slicedCells[idx]) return;
    slicedCells[idx].selected = !slicedCells[idx].selected;
    renderSlicedCells();
  }

  function selectAllCells(val) {
    slicedCells.forEach(c => { c.selected = Boolean(val); });
    renderSlicedCells();
  }

  function setCellExpr(idx, expr) {
    if (!slicedCells[idx]) return;
    const raw = String(expr || 'normal').trim();
    const clean = raw.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'normal';
    slicedCells[idx].expr = clean;
    slicedCells[idx].customLabel = raw;
  }

  function applyPresetGrid(r, c) {
    const rInp = document.getElementById('slicerRowsInp');
    const cInp = document.getElementById('slicerColsInp');
    if (rInp) rInp.value = String(r);
    if (cInp) cInp.value = String(c);
    sliceByGrid();
  }

  function createChibiCharacterFromSelected() {
    const picked = slicedCells.filter(c => c.selected);
    if (picked.length === 0) {
      if (api() && typeof api().showToast === 'function') api().showToast('⚠️ Select at least 1 sliced pose first!');
      return;
    }
    const name = document.getElementById('slicerNewCharNameInp')?.value?.trim() || activeLabel.slice(0, 18) || 'Chibi Kid';
    const side = document.getElementById('slicerNewCharSideSel')?.value === 'right' ? 'right' : 'left';
    if (!api() || typeof api().createCharacterQuick !== 'function') return;

    const newChar = api().createCharacterQuick({ name, side });
    if (!newChar || !newChar.id) return;

    newChar.avatar = picked[0].dataUrl;
    newChar.stageProportion = 'chibi';
    newChar.expressions = newChar.expressions || {};
    newChar.stageSprites = newChar.stageSprites || {};
    newChar.exprLabels = newChar.exprLabels || {};
    picked.forEach(cell => {
      const k = String(cell.expr || 'normal').toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'normal';
      if (!newChar.expressions[k] || newChar.expressions[k].startsWith('data:image/svg')) {
        newChar.expressions[k] = cell.dataUrl;
      }
      newChar.stageSprites[k] = cell.dataUrl;
      if (cell.customLabel) newChar.exprLabels[k] = cell.customLabel.slice(0, 28);
    });
    if (!newChar.stageSprites.normal) {
      newChar.stageSprites.normal = picked[0].dataUrl;
    }
    if (typeof api().saveStudioState === 'function') api().saveStudioState();
    if (window.ChatHubStage && typeof window.ChatHubStage.selectSlotForEdit === 'function') {
      window.ChatHubStage.selectSlotForEdit(side);
      if (typeof window.ChatHubStage.resetSlotTransform === 'function') window.ChatHubStage.resetSlotTransform(side);
      window.ChatHubStage.setSlotCharacter(newChar.id);
      if (typeof window.ChatHubStage.syncCastInspectorLists === 'function') window.ChatHubStage.syncCastInspectorLists();
    } else if (window.ChatHubStage && typeof window.ChatHubStage.enterCharacter === 'function') {
      if (typeof window.ChatHubStage.resetSlotTransform === 'function') window.ChatHubStage.resetSlotTransform(side);
      window.ChatHubStage.enterCharacter(newChar.id, side, 'fade', 'normal');
      if (typeof window.ChatHubStage.syncCastInspectorLists === 'function') window.ChatHubStage.syncCastInspectorLists();
    }
    closeModal();
    if (typeof api().showToast === 'function') api().showToast(`🧒 Created Chibi Character "${newChar.name}" with ${picked.length} poses!`);
  }

  function saveSelectedAsElements() {
    const picked = slicedCells.filter(c => c.selected);
    if (picked.length === 0) {
      if (api() && typeof api().showToast === 'function') api().showToast('⚠️ Select at least 1 sprite first!');
      return;
    }
    let added = 0;
    picked.forEach((cell, idx) => {
      const label = `${activeLabel.split(' ')[0] || 'Chibi'} ${cell.expr || idx + 1}`;
      if (window.ChatHubCanva && typeof window.ChatHubCanva.addCustomElement === 'function') {
        window.ChatHubCanva.addCustomElement({ label, src: cell.dataUrl, defaultAnim: 'bounce' });
        added++;
      }
    });
    closeModal();
    if (window.ChatHubStage && typeof window.ChatHubStage.toggleBgStudio === 'function') {
      window.ChatHubStage.toggleBgStudio(true, 'bubble');
    }
    if (api() && typeof api().showToast === 'function') api().showToast(`🎨 Saved ${added} sprites into Canva Elements!`);
  }

  function loadImgAsync(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load cell image'));
      img.src = src;
    });
  }

  async function aiCleanSelectedCells() {
    if (isAiCleaning) {
      cancelPendingAiClean();
      if (api() && typeof api().showToast === 'function') api().showToast('⏹ Stopped AI Clean!');
      return;
    }
    const pickedIndices = slicedCells.map((c, idx) => (c.selected && !c.aiCleaned ? idx : -1)).filter(i => i >= 0);
    const targetIndices = pickedIndices.length > 0
      ? pickedIndices
      : slicedCells.map((c, idx) => (c.selected ? idx : -1)).filter(i => i >= 0);
    if (targetIndices.length === 0) {
      if (api() && typeof api().showToast === 'function') api().showToast('⚠️ Select at least 1 sprite first!');
      return;
    }
    if (!window.ChatHubCutout || typeof window.ChatHubCutout.processCanvasAi !== 'function') {
      if (api() && typeof api().showToast === 'function') api().showToast('⚠️ Cutout AI engine not ready yet!');
      return;
    }
    const myToken = ++aiCleanRunToken;
    isAiCleaning = true;
    const btn = document.getElementById('slicerAiCleanBtn');
    if (btn) {
      btn.disabled = false;
      btn.textContent = `⏹ Stop AI (0/${targetIndices.length})`;
    }
    let cleaned = 0;
    try {
      for (let i = 0; i < targetIndices.length; i++) {
        if (myToken !== aiCleanRunToken) return;
        const idx = targetIndices[i];
        const cell = slicedCells[idx];
        if (!cell) continue;
        if (btn) btn.textContent = `⏹ Stop AI (${i + 1}/${targetIndices.length})`;
        const cv = document.createElement('canvas');
        if (activeImage && cell.rawRect && cell.rawRect.w > 0 && cell.rawRect.h > 0) {
          const sc = Math.min(1, 512 / Math.max(cell.rawRect.w, cell.rawRect.h));
          cv.width = Math.max(16, Math.round(cell.rawRect.w * sc));
          cv.height = Math.max(16, Math.round(cell.rawRect.h * sc));
          cv.getContext('2d').drawImage(activeImage, cell.rawRect.x, cell.rawRect.y, cell.rawRect.w, cell.rawRect.h, 0, 0, cv.width, cv.height);
        } else {
          const img = await loadImgAsync(cell.dataUrl);
          if (myToken !== aiCleanRunToken) return;
          cv.width = img.width;
          cv.height = img.height;
          cv.getContext('2d').drawImage(img, 0, 0);
        }
        const aiCv = await window.ChatHubCutout.processCanvasAi(cv);
        if (myToken !== aiCleanRunToken) return;
        const trimmed = trimTransparentCanvas(aiCv, 4) || aiCv;
        if (slicedCells[idx] === cell) {
          cell.dataUrl = trimmed.toDataURL('image/png');
          cell.guarded = false;
          cell.aiCleaned = true;
          cleaned++;
          renderSlicedCells();
        }
      }
      if (myToken === aiCleanRunToken && api() && typeof api().showToast === 'function') {
        api().showToast(`🧠 AI Cleaned ${cleaned} sprite${cleaned === 1 ? '' : 's'}!`);
      }
    } catch (err) {
      if (myToken !== aiCleanRunToken) return;
      console.warn('[Sheet Slicer AI]', err);
      const reason = (err && err.message) ? String(err.message).slice(0, 50) : 'offline / CDN blocked';
      if (api() && typeof api().showToast === 'function') api().showToast(`⚠️ AI Clean stopped (${reason})`);
    } finally {
      if (myToken === aiCleanRunToken) {
        isAiCleaning = false;
        if (btn) {
          btn.disabled = false;
          btn.textContent = '🧠 AI Clean Selected';
        }
      }
    }
  }

  function openCellInCutout(idx) {
    const cell = slicedCells[idx];
    if (!cell || !window.ChatHubCutout || typeof window.ChatHubCutout.openModal !== 'function') return;
    window.ChatHubCutout.openModal('__slicer_cell__', cell.expr || 'normal', cell.dataUrl, {
      customTitle: `Sprite #${idx + 1} (${cell.expr || 'normal'})`,
      onSave: async (editedDataUrl, newPose) => {
        if (!slicedCells[idx]) return;
        let finalUrl = editedDataUrl;
        try {
          const img = await loadImgAsync(editedDataUrl);
          const cv = document.createElement('canvas');
          cv.width = img.width;
          cv.height = img.height;
          cv.getContext('2d').drawImage(img, 0, 0);
          const trimmed = trimTransparentCanvas(cv, 4);
          if (trimmed) finalUrl = trimmed.toDataURL('image/png');
        } catch (e) {}
        slicedCells[idx].dataUrl = finalUrl;
        slicedCells[idx].guarded = false;
        if (newPose) slicedCells[idx].expr = newPose;
        renderSlicedCells();
        if (api() && typeof api().showToast === 'function') api().showToast(`✅ Polished Sprite #${idx + 1}!`);
      }
    });
  }

  function saveSelectedAsStickers() {
    const picked = slicedCells.filter(c => c.selected);
    if (picked.length === 0) {
      if (api() && typeof api().showToast === 'function') api().showToast('⚠️ Select at least 1 sprite first!');
      return;
    }
    if (!api() || typeof api().addCustomSticker !== 'function') {
      if (api() && typeof api().showToast === 'function') api().showToast('⚠️ Sticker drawer API unavailable!');
      return;
    }
    const baseName = document.getElementById('slicerNewCharNameInp')?.value?.trim() || activeLabel.split(' ')[0] || 'Chibi';
    let added = 0;
    picked.forEach((cell, idx) => {
      const label = `${baseName} ${(cell.expr || idx + 1)}`.trim();
      const saved = api().addCustomSticker({
        label,
        imageUrl: cell.dataUrl,
        expr: cell.expr || 'normal',
        sfx: 'boing'
      });
      if (saved) added++;
    });
    closeModal();
    if (typeof api().openStickerDrawerTab === 'function') api().openStickerDrawerTab('uploads');
    if (typeof api().showToast === 'function') api().showToast(`😊 Saved ${added} sticker${added === 1 ? '' : 's'} into Sticker Drawer!`);
  }

  function openModal(initialSheetIdx = 0) {
    ensureModal();
    modalOpen = true;
    renderSheetLibraryBar();
    loadAvailableSheets();
    document.getElementById('sheetSlicerModal').classList.add('open');
    if (!activeImage) loadSheetByIndex(initialSheetIdx);
  }

  function closeModal() {
    cancelPendingAiClean();
    modalOpen = false;
    const modal = document.getElementById('sheetSlicerModal');
    if (modal) modal.classList.remove('open');
  }

  window.ChatHubSlicer = {
    openModal,
    closeModal,
    loadSheetByIndex,
    loadSheetFromUrl,
    applyPresetGrid,
    sliceByGrid,
    sliceSmartAuto,
    toggleCellSelect,
    selectAllCells,
    setCellExpr,
    createChibiCharacterFromSelected,
    saveSelectedAsElements,
    saveSelectedAsStickers,
    aiCleanSelectedCells,
    openCellInCutout
  };
})();
