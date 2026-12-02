/* ============================================================================
   MANHWA CHAT HUB — SMART 99% AI + PRECISION CUTOUT STUDIO (v2)
   • Tier 1: In-Browser AI Subject Segmentation (briaai/RMBG-1.4 via Transformers.js)
   • Tier 2: Edge-Aware Flood Fill (Dark Line-Art Barrier + Multi-Color Border Cluster)
   • Tier 3: Sticky Tap-BG • Erase Brush • Restore Brush • De-Halo • Trim • Undo (15)
   • Smart Chibi vs Full-Body Floor Framing • Pose Switcher • Mobile Touch Support
   ============================================================================ */
(() => {
  'use strict';

  const CANVAS_W = 320;
  const CANVAS_H = 480;
  const EXPORT_W = 540;
  const EXPORT_H = 810;
  const MAX_WORK_DIM = 960;
  const MAX_UNDO = 15;
  const POSES_LIST = [
    { key: 'normal', icon: '🙂', label: 'Normal' },
    { key: 'shock', icon: '😱', label: 'Shock' },
    { key: 'angry', icon: '😡', label: 'Angry' },
    { key: 'smirk', icon: '😏', label: 'Smirk' },
    { key: 'love', icon: '😍', label: 'Love' },
    { key: 'cry', icon: '😭', label: 'Cry' },
    { key: 'shadow', icon: '🌑', label: 'Shadow' }
  ];

  let activeCharId = null;
  let activePoseKey = 'normal';
  let sourceImage = null;
  let originalCanvas = null;
  let originalCtx = null;
  let cachedOrigData = null;
  let workCanvas = null;
  let workCtx = null;
  let undoStack = [];

  let imgScale = 1.0;
  let offsetX = 0;
  let offsetY = 0;
  let flipX = false;
  let tolerance = 32;
  let brushSize = 22;
  let proportionMode = 'auto'; // 'auto' | 'fullbody' | 'chibi'
  let detectedChibi = false;
  let toolMode = 'move'; // 'move' | 'tap' | 'erase' | 'restore'
  let aiBusy = false;
  let cachedTransformers = null;
  let cachedRmbg = null;
  let cachedModnet = null;

  let pointerActive = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let origOffsetX = 0;
  let origOffsetY = 0;
  let lastBrushIx = null;
  let lastBrushIy = null;
  let listenersBound = false;
  let onCustomSaveCallback = null;
  let customModalLabel = null;

  function api() { return window.ChatHubStudioApi || null; }
  function getEl(id) { return document.getElementById(id); }

  function setAiBanner(msg, show = true, isErr = false) {
    const el = getEl('cutoutAiStatusBanner');
    if (!el) return;
    el.style.display = show && msg ? 'block' : 'none';
    el.textContent = msg || '';
    el.classList.toggle('is-error', Boolean(isErr));
  }

  function updateUndoBtn() {
    const btn = getEl('cutoutUndoBtn');
    if (btn) {
      btn.disabled = undoStack.length === 0;
      btn.textContent = undoStack.length > 0 ? `↩️ Undo (${undoStack.length})` : '↩️ Undo';
    }
  }

  function pushUndo() {
    if (!workCanvas || !workCtx) return;
    try {
      const snap = workCtx.getImageData(0, 0, workCanvas.width, workCanvas.height);
      undoStack.push({ w: workCanvas.width, h: workCanvas.height, workData: snap, origW: originalCanvas?.width || 0, origH: originalCanvas?.height || 0 });
      if (undoStack.length > MAX_UNDO) undoStack.shift();
      updateUndoBtn();
    } catch (_) {}
  }

  function undo() {
    if (!undoStack.length || !workCanvas || !workCtx) return;
    const prev = undoStack.pop();
    if (workCanvas.width !== prev.w || workCanvas.height !== prev.h) {
      workCanvas.width = prev.w;
      workCanvas.height = prev.h;
      workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
    }
    workCtx.putImageData(prev.workData, 0, 0);
    updateUndoBtn();
    redrawPreview();
    if (api() && typeof api().showToast === 'function') api().showToast('↩️ Undid last cutout step');
  }

  function computeContentBounds() {
    if (!workCanvas || !workCtx) return null;
    const w = workCanvas.width;
    const h = workCanvas.height;
    const data = workCtx.getImageData(0, 0, w, h).data;
    let minX = w, minY = h, maxX = -1, maxY = -1;
    for (let y = 0; y < h; y++) {
      const rowOffset = y * w * 4;
      for (let x = 0; x < w; x++) {
        if (data[rowOffset + x * 4 + 3] > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) return null;
    return { minX, minY, maxX, maxY, w: maxX - minX + 1, h: maxY - minY + 1 };
  }

  function isAlreadyTransparentImage() {
    if (!workCanvas || !workCtx) return false;
    const w = workCanvas.width;
    const h = workCanvas.height;
    const data = workCtx.getImageData(0, 0, w, h).data;
    let checks = 0;
    let transp = 0;
    const stepX = Math.max(2, Math.floor(w / 24));
    const stepY = Math.max(2, Math.floor(h / 24));
    for (let x = 0; x < w; x += stepX) {
      checks += 2;
      if (data[(x) * 4 + 3] < 24) transp++;
      if (data[((h - 1) * w + x) * 4 + 3] < 24) transp++;
    }
    for (let y = 0; y < h; y += stepY) {
      checks += 2;
      if (data[(y * w) * 4 + 3] < 24) transp++;
      if (data[(y * w + (w - 1)) * 4 + 3] < 24) transp++;
    }
    return checks > 0 && (transp / checks) >= 0.55;
  }

  function effectiveChibiRatio() {
    if (proportionMode === 'chibi') return true;
    if (proportionMode === 'fullbody') return false;
    return detectedChibi;
  }

  function updateInfoLabel() {
    const lbl = getEl('cutoutImgInfoLbl');
    if (!lbl) return;
    if (!workCanvas) {
      lbl.textContent = 'Pick JPG / PNG / WebP — Works on messy & white BGs';
      return;
    }
    const w = sourceImage ? (sourceImage.naturalWidth || sourceImage.width || workCanvas.width) : workCanvas.width;
    const h = sourceImage ? (sourceImage.naturalHeight || sourceImage.height || workCanvas.height) : workCanvas.height;
    const tag = effectiveChibiRatio() ? 'Chibi/Compact Fit' : 'Full-Body Tall';
    const tp = isAlreadyTransparentImage() ? ' • Transparent PNG' : '';
    lbl.textContent = `${w}×${h}px • ${Math.round(imgScale * 100)}% • ${tag}${tp}`;
  }

  function redrawPreview() {
    const canvas = getEl('cutoutPreviewCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    if (!workCanvas) {
      ctx.save();
      ctx.fillStyle = 'rgba(148, 163, 184, 0.20)';
      ctx.beginPath();
      ctx.arc(CANVAS_W / 2, 118, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(CANVAS_W / 2 - 42, 152, 84, 150);
      ctx.fillRect(CANVAS_W / 2 - 36, 304, 28, 128);
      ctx.fillRect(CANVAS_W / 2 + 8, 304, 28, 128);
      ctx.fillStyle = '#bae6fd';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Pick Any Character Image', CANVAS_W / 2, 232);
      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('Full-Body or Chibi • AI cuts out BG cleanly', CANVAS_W / 2, 252);
      ctx.restore();
      updateInfoLabel();
      return;
    }

    const baseScale = Math.min(CANVAS_W / workCanvas.width, (CANVAS_H * 0.88) / workCanvas.height);
    const drawW = workCanvas.width * baseScale * imgScale;
    const drawH = workCanvas.height * baseScale * imgScale;
    const cx = (CANVAS_W / 2) + offsetX;
    const cy = (CANVAS_H / 2) + offsetY;

    ctx.save();
    ctx.translate(cx, cy);
    if (flipX) ctx.scale(-1, 1);
    ctx.drawImage(workCanvas, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
    updateInfoLabel();
  }

  function resetWorkFromSource() {
    if (!sourceImage) return;
    const w = sourceImage.naturalWidth || sourceImage.width || 1;
    const h = sourceImage.naturalHeight || sourceImage.height || 1;
    const s = Math.min(1, MAX_WORK_DIM / Math.max(w, h));
    const tw = Math.max(1, Math.round(w * s));
    const th = Math.max(1, Math.round(h * s));

    originalCanvas = document.createElement('canvas');
    originalCanvas.width = tw;
    originalCanvas.height = th;
    originalCtx = originalCanvas.getContext('2d', { willReadFrequently: true });
    originalCtx.clearRect(0, 0, tw, th);
    originalCtx.drawImage(sourceImage, 0, 0, tw, th);
    cachedOrigData = originalCtx.getImageData(0, 0, tw, th).data;

    workCanvas = document.createElement('canvas');
    workCanvas.width = tw;
    workCanvas.height = th;
    workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
    workCtx.clearRect(0, 0, tw, th);
    workCtx.drawImage(originalCanvas, 0, 0);
    undoStack = [];
    updateUndoBtn();
  }

  function syncScaleSliderUI() {
    const scSlider = getEl('cutoutScaleSlider');
    const scVal = getEl('cutoutScaleVal');
    const pct = Math.round(imgScale * 100);
    if (scSlider) scSlider.value = String(Math.max(30, Math.min(220, pct)));
    if (scVal) scVal.textContent = `${pct}%`;
  }

  function fitFloor() {
    if (!workCanvas) return;
    const b = computeContentBounds();
    if (!b) {
      offsetX = 0;
      offsetY = 0;
      imgScale = 1.0;
      detectedChibi = false;
    } else {
      const ratio = b.w / Math.max(1, b.h);
      detectedChibi = ratio >= 0.72;
      const isChibi = effectiveChibiRatio();
      const targetHeight = isChibi ? (CANVAS_H * 0.60) : (CANVAS_H * 0.84);
      const maxTargetWidth = isChibi ? (CANVAS_W * 0.84) : (CANVAS_W * 0.94);

      const baseScale = Math.min(CANVAS_W / workCanvas.width, (CANVAS_H * 0.88) / workCanvas.height);
      const desiredTotalScale = Math.min(
        targetHeight / Math.max(1, b.h),
        maxTargetWidth / Math.max(1, b.w)
      );
      imgScale = Math.max(0.30, Math.min(2.20, Math.round((desiredTotalScale / baseScale) * 100) / 100));
      const finalScale = baseScale * imgScale;
      const contentCenterX = (b.minX + b.maxX) / 2 - workCanvas.width / 2;
      offsetX = Math.round(-contentCenterX * finalScale);
      const bottomRelY = (b.maxY - workCanvas.height / 2) * finalScale;
      const desiredBottomY = CANVAS_H * 0.93;
      offsetY = Math.round(desiredBottomY - CANVAS_H / 2 - bottomRelY);
    }
    syncScaleSliderUI();
    redrawPreview();
  }

  function setProportionMode(mode = 'auto') {
    proportionMode = ['auto', 'fullbody', 'chibi'].includes(mode) ? mode : 'auto';
    const sel = getEl('cutoutProportionSelect');
    if (sel) sel.value = proportionMode;
    fitFloor();
  }

  function centerFraming() {
    offsetX = 0;
    offsetY = 0;
    imgScale = 1.0;
    flipX = false;
    syncScaleSliderUI();
    redrawPreview();
  }

  function flipHorizontal() {
    flipX = !flipX;
    redrawPreview();
  }

  function setScale(nextScale) {
    imgScale = Math.max(0.30, Math.min(2.20, Number(nextScale) || 1.0));
    syncScaleSliderUI();
    redrawPreview();
  }

  function setTolerance(val) {
    tolerance = Math.max(6, Math.min(95, Number(val) || 32));
    const lbl = getEl('cutoutTolVal');
    if (lbl) lbl.textContent = String(tolerance);
  }

  function setBrushSize(val) {
    brushSize = Math.max(6, Math.min(54, Number(val) || 22));
    const lbl = getEl('cutoutBrushVal');
    if (lbl) lbl.textContent = `${brushSize}px`;
  }

  function setToolMode(mode = 'move') {
    const valid = ['move', 'tap', 'erase', 'restore'].includes(mode) ? mode : 'move';
    toolMode = valid;
    document.querySelectorAll('[data-cutout-tool]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.cutoutTool === valid);
    });
    const legacySampleBtn = getEl('cutoutSampleBtn');
    if (legacySampleBtn) legacySampleBtn.classList.toggle('is-active', valid === 'tap');
    const brushRow = getEl('cutoutBrushRow');
    if (brushRow) brushRow.style.display = (valid === 'erase' || valid === 'restore') ? 'flex' : 'none';
    const canvas = getEl('cutoutPreviewCanvas');
    if (canvas) {
      canvas.style.cursor = valid === 'move' ? 'grab' : 'crosshair';
    }
  }

  function toggleSampleMode(forceVal = null) {
    const wantTap = forceVal !== null ? Boolean(forceVal) : (toolMode !== 'tap');
    setToolMode(wantTap ? 'tap' : 'move');
  }

  // Edge-aware flood fill that clusters dominant border colors & blocks leakage across dark anime outlines
  function floodEraseFromSeeds(seedList, refColors, tolVal, opts = {}) {
    if (!workCanvas || !workCtx || !seedList.length) return;
    if (opts.recordUndo !== false) pushUndo();

    const w = workCanvas.width;
    const h = workCanvas.height;
    const imgData = workCtx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const total = w * h;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let qHead = 0;
    let qTail = 0;
    const maxDistSq = tolVal * tolVal * 3;
    const softDistSq = (tolVal + 14) * (tolVal + 14) * 3;
    const edgeGuard = opts.edgeGuard !== false;

    const lumaAt = (pIdx) => {
      const i = pIdx * 4;
      return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    };

    const minDistSqAt = (pIdx) => {
      const i = pIdx * 4;
      if (d[i + 3] < 8) return 0;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      let best = Infinity;
      for (let k = 0; k < refColors.length; k++) {
        const rc = refColors[k];
        const dr = r - rc[0];
        const dg = g - rc[1];
        const db = b - rc[2];
        const dist = dr * dr + dg * dg + db * db;
        if (dist < best) best = dist;
      }
      return best;
    };

    for (let s = 0; s < seedList.length; s++) {
      const sx = seedList[s][0];
      const sy = seedList[s][1];
      if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
      const idx = sy * w + sx;
      if (!visited[idx] && minDistSqAt(idx) <= maxDistSq) {
        visited[idx] = 1;
        queue[qTail++] = idx;
      }
    }

    while (qHead < qTail) {
      const cur = queue[qHead++];
      const px = cur % w;
      const py = (cur / w) | 0;
      const pi = cur * 4;
      const curLuma = lumaAt(cur);
      const distSq = minDistSqAt(cur);

      if (distSq <= maxDistSq) {
        d[pi + 3] = 0;
      } else if (distSq <= softDistSq) {
        const t = (distSq - maxDistSq) / Math.max(1, softDistSq - maxDistSq);
        d[pi + 3] = Math.min(d[pi + 3], Math.round(255 * t));
      }

      const tryPush = (nx, ny) => {
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) return;
        const ni = ny * w + nx;
        if (visited[ni]) return;
        if (edgeGuard && tolVal < 58 && d[ni * 4 + 3] > 20) {
          const nLuma = lumaAt(ni);
          // Protect dark anime outline & crisp interior color step so white clothes/eyes don't leak
          if (curLuma > 165 && nLuma < 82 && (curLuma - nLuma) > 85) {
            visited[ni] = 1;
            return;
          }
        }
        if (minDistSqAt(ni) <= softDistSq) {
          visited[ni] = 1;
          queue[qTail++] = ni;
        }
      };
      tryPush(px - 1, py);
      tryPush(px + 1, py);
      tryPush(px, py - 1);
      tryPush(px, py + 1);
    }

    workCtx.putImageData(imgData, 0, 0);
    redrawPreview();
  }

  function autoRemoveBg(mode = 'auto') {
    if (!workCanvas || !workCtx) {
      if (api() && typeof api().showToast === 'function') api().showToast('📁 Pick an image first!');
      return;
    }
    const w = workCanvas.width;
    const h = workCanvas.height;
    const d = workCtx.getImageData(0, 0, w, h).data;

    let opaqueBefore = 0;
    let centerBefore = 0;
    const cx0 = Math.floor(w * 0.28), cx1 = Math.ceil(w * 0.72);
    const cy0 = Math.floor(h * 0.25), cy1 = Math.ceil(h * 0.75);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 20) {
          opaqueBefore++;
          if (x >= cx0 && x <= cx1 && y >= cy0 && y <= cy1) centerBefore++;
        }
      }
    }

    const borderSeeds = [];
    const upperSideLimit = Math.max(4, Math.floor(h * 0.42));
    const stepX = Math.max(4, Math.floor(w / 30));
    const stepY = Math.max(4, Math.floor(h / 30));
    for (let x = 0; x < w; x += stepX) {
      borderSeeds.push([x, 0]);
      // Only seed outer corner strips at bottom (never bottom-center where shoes/clothes touch floor!)
      if (x < w * 0.14 || x > w * 0.86) borderSeeds.push([x, h - 1]);
    }
    for (let y = 0; y < h; y += stepY) {
      borderSeeds.push([0, y], [w - 1, y]);
    }
    borderSeeds.push([0, 0], [w - 1, 0]);

    let refs = [];
    if (mode === 'white') {
      refs = [[255, 255, 255], [244, 245, 248]];
    } else if (mode === 'black') {
      refs = [[0, 0, 0], [16, 18, 26]];
    } else if (mode === 'green') {
      refs = [[0, 255, 0], [20, 195, 80]];
    } else {
      // Sample strictly from top corners & upper sides so floor/clothing colors are NEVER added as BG!
      const upperSamples = [
        [2, 2], [w - 3, 2], [Math.floor(w / 2), 2],
        [2, Math.floor(upperSideLimit * 0.45)], [w - 3, Math.floor(upperSideLimit * 0.45)]
      ];
      const candidates = [];
      for (let i = 0; i < upperSamples.length; i++) {
        const [sx, sy] = upperSamples[i];
        const off = (sy * w + sx) * 4;
        if (d[off + 3] <= 20) continue;
        const r = d[off], g = d[off + 1], b = d[off + 2];
        const nearExisting = candidates.some(c =>
          Math.abs(c[0] - r) + Math.abs(c[1] - g) + Math.abs(c[2] - b) < 28
        );
        if (!nearExisting) {
          candidates.push([r, g, b]);
          if (candidates.length >= 2) break;
        }
      }
      refs = candidates.length > 0 ? candidates : [[255, 255, 255]];
    }

    floodEraseFromSeeds(borderSeeds, refs, tolerance, { edgeGuard: mode !== 'black', recordUndo: true });

    // Safety Abort Guard: if flood fill wiped >86% overall OR >65% of the central subject body, revert automatically!
    const afterData = workCtx.getImageData(0, 0, w, h).data;
    let opaqueAfter = 0;
    let centerAfter = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (afterData[(y * w + x) * 4 + 3] > 20) {
          opaqueAfter++;
          if (x >= cx0 && x <= cx1 && y >= cy0 && y <= cy1) centerAfter++;
        }
      }
    }
    if (
      (opaqueBefore > 100 && opaqueAfter < opaqueBefore * 0.14) ||
      (centerBefore > 100 && centerAfter < centerBefore * 0.35)
    ) {
      undo();
      setAiBanner('⚠️ Edge Auto stopped: background matches clothes/body! Use 🧠 AI 99% Auto Cutout or 🖌️ Brushes.', true, true);
      if (api() && typeof api().showToast === 'function') {
        api().showToast('🛡️ Reverted Edge Auto before eating clothes/body — try AI Cutout!');
      }
      return;
    }

    fitFloor();
    if (api() && typeof api().showToast === 'function') api().showToast('🪄 Edge cutout applied! Use Tap BG / Brushes if needed.');
  }

  // Soft 1px fringe halo cleaner (removes leftover white/black edge rim pixels on dark Stage rooms)
  function cleanEdgesDeHalo() {
    if (!workCanvas || !workCtx) return;
    pushUndo();
    const w = workCanvas.width;
    const h = workCanvas.height;
    const imgData = workCtx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const alphaCopy = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) alphaCopy[i] = d[i * 4 + 3];

    let cleaned = 0;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        const a = alphaCopy[idx];
        if (a === 0) continue;
        let zeroNeighbors = 0;
        if (alphaCopy[idx - 1] < 24) zeroNeighbors++;
        if (alphaCopy[idx + 1] < 24) zeroNeighbors++;
        if (alphaCopy[idx - w] < 24) zeroNeighbors++;
        if (alphaCopy[idx + w] < 24) zeroNeighbors++;
        if (zeroNeighbors > 0) {
          const pi = idx * 4;
          const r = d[pi], g = d[pi + 1], b = d[pi + 2];
          const nearWhite = r > 215 && g > 215 && b > 215;
          const nearBlack = r < 24 && g < 24 && b < 24;
          if (a < 210 || (zeroNeighbors >= 2 && (nearWhite || nearBlack))) {
            d[pi + 3] = Math.round(a * 0.25);
            if (d[pi + 3] < 28) d[pi + 3] = 0;
            cleaned++;
          } else if (nearWhite && zeroNeighbors >= 1) {
            d[pi + 3] = Math.min(d[pi + 3], 150);
            cleaned++;
          }
        }
      }
    }
    workCtx.putImageData(imgData, 0, 0);
    redrawPreview();
    if (api() && typeof api().showToast === 'function') {
      api().showToast(cleaned > 0 ? '🧹 Cleaned border edge halo!' : '✨ Edges already look crisp!');
    }
  }

  function trimAndCenterWork() {
    if (!workCanvas || !workCtx) return;
    const b = computeContentBounds();
    if (!b) return;
    pushUndo();
    const pad = 6;
    const sx = Math.max(0, b.minX - pad);
    const sy = Math.max(0, b.minY - pad);
    const sw = Math.min(workCanvas.width - sx, b.w + pad * 2);
    const sh = Math.min(workCanvas.height - sy, b.h + pad * 2);

    const cropWork = document.createElement('canvas');
    cropWork.width = sw;
    cropWork.height = sh;
    cropWork.getContext('2d').drawImage(workCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

    if (originalCanvas) {
      const cropOrig = document.createElement('canvas');
      cropOrig.width = sw;
      cropOrig.height = sh;
      cropOrig.getContext('2d').drawImage(originalCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
      originalCanvas = cropOrig;
      originalCtx = originalCanvas.getContext('2d', { willReadFrequently: true });
      cachedOrigData = originalCtx.getImageData(0, 0, sw, sh).data;
    }

    workCanvas = cropWork;
    workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
    fitFloor();
    if (api() && typeof api().showToast === 'function') api().showToast('✂️ Trimmed empty margins & snapped feet!');
  }

  // Paint erase/restore stroke along segment in workCanvas coordinates (fast ROI updates, 60fps smooth)
  function applyBrushStroke(x0, y0, x1, y1) {
    if (!workCanvas || !workCtx) return;
    const rPx = Math.max(3, Math.round((brushSize / Math.max(0.3, imgScale)) * 0.85));
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(dist / Math.max(2, rPx * 0.35)));

    if (toolMode === 'erase') {
      workCtx.save();
      workCtx.globalCompositeOperation = 'destination-out';
      for (let s = 0; s <= steps; s++) {
        const px = x0 + (dx * s) / steps;
        const py = y0 + (dy * s) / steps;
        const grad = workCtx.createRadialGradient(px, py, rPx * 0.45, px, py, rPx);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        workCtx.fillStyle = grad;
        workCtx.beginPath();
        workCtx.arc(px, py, rPx, 0, Math.PI * 2);
        workCtx.fill();
      }
      workCtx.restore();
      redrawPreview();
      return;
    }

    if (toolMode === 'restore' && originalCanvas && originalCtx) {
      const w = workCanvas.width;
      const h = workCanvas.height;
      if (!cachedOrigData) cachedOrigData = originalCtx.getImageData(0, 0, w, h).data;
      const origData = cachedOrigData;

      const boxMinX = Math.max(0, Math.floor(Math.min(x0, x1) - rPx - 1));
      const boxMinY = Math.max(0, Math.floor(Math.min(y0, y1) - rPx - 1));
      const boxMaxX = Math.min(w - 1, Math.ceil(Math.max(x0, x1) + rPx + 1));
      const boxMaxY = Math.min(h - 1, Math.ceil(Math.max(y0, y1) + rPx + 1));
      const bw = Math.max(1, boxMaxX - boxMinX + 1);
      const bh = Math.max(1, boxMaxY - boxMinY + 1);

      const imgData = workCtx.getImageData(boxMinX, boxMinY, bw, bh);
      const d = imgData.data;
      const rSq = rPx * rPx;

      for (let s = 0; s <= steps; s++) {
        const cx = Math.round(x0 + (dx * s) / steps);
        const cy = Math.round(y0 + (dy * s) / steps);
        const minX = Math.max(boxMinX, cx - rPx);
        const maxX = Math.min(boxMaxX, cx + rPx);
        const minY = Math.max(boxMinY, cy - rPx);
        const maxY = Math.min(boxMaxY, cy + rPx);
        for (let py = minY; py <= maxY; py++) {
          const dy2 = (py - cy) * (py - cy);
          for (let px = minX; px <= maxX; px++) {
            const dSq = (px - cx) * (px - cx) + dy2;
            if (dSq <= rSq) {
              const di = ((py - boxMinY) * bw + (px - boxMinX)) * 4;
              const oi = (py * w + px) * 4;
              const origA = origData[oi + 3];
              if (origA > d[di + 3]) {
                d[di] = origData[oi];
                d[di + 1] = origData[oi + 1];
                d[di + 2] = origData[oi + 2];
                const falloff = dSq < rSq * 0.5 ? 1 : (1 - (Math.sqrt(dSq) - rPx * 0.7) / Math.max(1, rPx * 0.3));
                d[di + 3] = Math.min(origA, Math.max(d[di + 3], Math.round(origA * Math.max(0.25, falloff))));
              }
            }
          }
        }
      }
      workCtx.putImageData(imgData, boxMinX, boxMinY);
      redrawPreview();
    }
  }

  async function ensureTransformersLib() {
    if (cachedTransformers) return cachedTransformers;
    setAiBanner('🧠 Loading Smart AI Engine (cached locally after 1st use)...', true);
    const mod = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.1.2');
    cachedTransformers = mod;
    if (mod.env) {
      mod.env.allowLocalModels = false;
      mod.env.useBrowserCache = true;
      if (mod.env.backends && mod.env.backends.onnx && mod.env.backends.onnx.wasm) {
        mod.env.backends.onnx.wasm.numThreads = 1;
        mod.env.backends.onnx.wasm.proxy = false;
      }
    }
    return mod;
  }

  async function runModelAlphaMask(aiCanvas, targetW, targetH) {
    const mod = await ensureTransformersLib();
    const rawImg = await mod.RawImage.fromURL(aiCanvas.toDataURL('image/png'));
    const progressCb = (info) => {
      if (info && info.status === 'progress' && info.progress > 0) {
        setAiBanner(`🧠 Downloading AI Model (${Math.round(info.progress)}%)...`, true);
      }
    };

    // Strategy A: Native fast 6.6MB MODNet pipeline (fast download + reliable Transformers.js v3 support)
    // Try BRIA RMBG-1.4 quantized first for white-cloth/complex anime accuracy; fall back to Xenova/modnet
    try {
      if (!cachedRmbg) {
        setAiBanner('🧠 Preparing High-Precision Cutout AI (RMBG-1.4 q8)...', true);
        const [model, processor] = await Promise.all([
          mod.AutoModel.from_pretrained('briaai/RMBG-1.4', {
            dtype: 'q8',
            device: 'wasm',
            config: { model_type: 'custom' },
            progress_callback: progressCb
          }),
          mod.AutoProcessor.from_pretrained('briaai/RMBG-1.4')
        ]);
        cachedRmbg = { model, processor };
      }
      setAiBanner('✂️ AI isolating character (white clothes & hair safe)...', true);
      const { pixel_values } = await cachedRmbg.processor(rawImg);
      const { output } = await cachedRmbg.model({ input: pixel_values });
      if (output && output[0]) {
        const maskTensor = output[0].mul(255).clamp(0, 255).to('uint8');
        const maskRaw = await mod.RawImage.fromTensor(maskTensor);
        const resized = await maskRaw.resize(targetW, targetH);
        return resized.data;
      }
    } catch (rmbgErr) {
      cachedRmbg = null;
      console.warn('[Cutout AI] RMBG-1.4 fallback to Xenova/modnet:', rmbgErr);
    }

    // Strategy B: Lightweight 6.6MB Xenova/modnet native BackgroundRemovalPipeline
    if (!cachedModnet) {
      setAiBanner('🧠 Loading Fast Portrait AI Model (6.6MB)...', true);
      cachedModnet = await mod.pipeline('background-removal', 'Xenova/modnet', {
        dtype: 'q8',
        device: 'wasm',
        progress_callback: progressCb
      });
    }
    setAiBanner('✂️ Fast AI separating subject from background...', true);
    const res = await cachedModnet(rawImg);
    const outImg = Array.isArray(res) ? res[0] : res;
    if (!outImg) throw new Error('AI returned empty image');

    const srcMask = outImg.mask || outImg;
    const sw = srcMask.width || aiCanvas.width;
    const sh = srcMask.height || aiCanvas.height;
    const ch = srcMask.channels || (srcMask.data.length / Math.max(1, sw * sh));
    const maskCv = document.createElement('canvas');
    maskCv.width = sw;
    maskCv.height = sh;
    const mctx = maskCv.getContext('2d');
    const mImg = mctx.createImageData(sw, sh);
    for (let i = 0; i < sw * sh; i++) {
      const a = ch >= 4 ? srcMask.data[i * 4 + 3] : srcMask.data[i];
      mImg.data[i * 4] = 255;
      mImg.data[i * 4 + 1] = 255;
      mImg.data[i * 4 + 2] = 255;
      mImg.data[i * 4 + 3] = a;
    }
    mctx.putImageData(mImg, 0, 0);

    const scaled = document.createElement('canvas');
    scaled.width = targetW;
    scaled.height = targetH;
    const sctx = scaled.getContext('2d');
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(maskCv, 0, 0, targetW, targetH);
    const spx = sctx.getImageData(0, 0, targetW, targetH).data;
    const outAlpha = new Uint8Array(targetW * targetH);
    for (let i = 0; i < targetW * targetH; i++) outAlpha[i] = spx[i * 4 + 3];
    return outAlpha;
  }

  async function runAiCutout() {
    if (!workCanvas || !workCtx) {
      if (api() && typeof api().showToast === 'function') api().showToast('📁 Pick an image first!');
      return;
    }
    if (aiBusy) return;
    aiBusy = true;
    const btn = getEl('cutoutAiBtn');
    if (btn) btn.disabled = true;

    try {
      // Mobile-safe max dimension <= 768px to prevent Safari/Android OOM
      const maxAiDim = (typeof window !== 'undefined' && window.innerWidth < 768) ? 640 : 768;
      const w = workCanvas.width;
      const h = workCanvas.height;
      const aiScale = Math.min(1, maxAiDim / Math.max(w, h));
      const aiCanvas = document.createElement('canvas');
      aiCanvas.width = Math.max(1, Math.round(w * aiScale));
      aiCanvas.height = Math.max(1, Math.round(h * aiScale));
      aiCanvas.getContext('2d').drawImage(workCanvas, 0, 0, aiCanvas.width, aiCanvas.height);

      const alphaMask = await runModelAlphaMask(aiCanvas, w, h);
      pushUndo();

      const workImg = workCtx.getImageData(0, 0, w, h);
      const wd = workImg.data;
      for (let i = 0; i < w * h; i++) {
        const mAlpha = alphaMask[i];
        const cleanA = mAlpha < 24 ? 0 : (mAlpha > 228 ? 255 : Math.round(((mAlpha - 24) / 204) * 255));
        wd[i * 4 + 3] = Math.round((wd[i * 4 + 3] * cleanA) / 255);
      }
      workCtx.putImageData(workImg, 0, 0);

      setAiBanner('✅ AI Cutout complete! Use Brushes/Tap if any 1% detail needs tweak.', true);
      fitFloor();
      setTimeout(() => setAiBanner('', false), 3500);
      if (api() && typeof api().showToast === 'function') api().showToast('🧠 99% AI Cutout complete!');
    } catch (err) {
      console.warn('[Cutout AI] Could not run model:', err);
      // NEVER destructively overwrite image on AI failure — keep untouched & inform clearly
      const reason = (err && err.message) ? String(err.message).slice(0, 65) : 'offline / CDN blocked';
      setAiBanner(`⚠️ AI model unreachable (${reason}). Image kept safe — use ⬜ White / 🖌️ Brushes.`, true, true);
      if (api() && typeof api().showToast === 'function') api().showToast('⚠️ AI unavailable offline — image kept intact!');
    } finally {
      aiBusy = false;
      if (btn) btn.disabled = false;
    }
  }

  async function processCanvasAi(srcCanvas) {
    if (!srcCanvas || !srcCanvas.width || !srcCanvas.height) {
      throw new Error('Invalid canvas for AI cutout');
    }
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    const maxAiDim = (typeof window !== 'undefined' && window.innerWidth < 768) ? 448 : 512;
    const aiScale = Math.min(1, maxAiDim / Math.max(w, h));
    const aiCanvas = document.createElement('canvas');
    aiCanvas.width = Math.max(1, Math.round(w * aiScale));
    aiCanvas.height = Math.max(1, Math.round(h * aiScale));
    aiCanvas.getContext('2d').drawImage(srcCanvas, 0, 0, aiCanvas.width, aiCanvas.height);

    const alphaMask = await runModelAlphaMask(aiCanvas, w, h);
    const outCv = document.createElement('canvas');
    outCv.width = w;
    outCv.height = h;
    const octx = outCv.getContext('2d');
    octx.drawImage(srcCanvas, 0, 0, w, h);
    const workImg = octx.getImageData(0, 0, w, h);
    const wd = workImg.data;
    for (let i = 0; i < w * h; i++) {
      const mAlpha = alphaMask[i];
      const cleanA = mAlpha < 24 ? 0 : (mAlpha > 228 ? 255 : Math.round(((mAlpha - 24) / 204) * 255));
      wd[i * 4 + 3] = Math.round((wd[i * 4 + 3] * cleanA) / 255);
    }
    octx.putImageData(workImg, 0, 0);
    return outCv;
  }

  function resetCutout() {
    if (!sourceImage) return;
    if (workCanvas) pushUndo();
    resetWorkFromSource();
    fitFloor();
    if (api() && typeof api().showToast === 'function') api().showToast('↺ Restored original image');
  }

  function loadImageUrl(rawUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      sourceImage = img;
      resetWorkFromSource();
      flipX = false;
      setAiBanner('', false);
      fitFloor();
      if (isAlreadyTransparentImage() && api() && typeof api().showToast === 'function') {
        api().showToast('✅ Transparent PNG loaded — adjust floor/zoom & save!');
      }
    };
    img.onerror = () => {
      if (api() && typeof api().showToast === 'function') api().showToast('⚠️ Could not load image into cutout canvas');
    };
    img.src = rawUrl;
  }

  function renderPoseStatusBar() {
    const host = getEl('cutoutPoseStatusBar');
    if (!host) return;
    const chars = (api() && typeof api().getCharacters === 'function') ? (api().getCharacters() || []) : [];
    const ch = chars.find(c => c.id === activeCharId);
    const sprites = (ch && ch.stageSprites && typeof ch.stageSprites === 'object') ? ch.stageSprites : {};
    host.innerHTML = POSES_LIST.map(p => {
      const hasSaved = Boolean(sprites[p.key]);
      const isAct = activePoseKey === p.key;
      return `<button type="button" class="stage-chip-btn ${isAct ? 'is-active' : ''}" onclick="window.ChatHubCutout.switchPoseTab('${p.key}')">${p.icon} ${p.label}<span class="cutout-pose-dot ${hasSaved ? 'has-sprite' : ''}"></span></button>`;
    }).join('');
  }

  function switchPoseTab(poseKey) {
    activePoseKey = String(poseKey || 'normal').toLowerCase();
    const poseSel = getEl('cutoutPoseSelect');
    if (poseSel) poseSel.value = activePoseKey;
    renderPoseStatusBar();
    const chars = (api() && typeof api().getCharacters === 'function') ? (api().getCharacters() || []) : [];
    const ch = chars.find(c => c.id === activeCharId);
    const savedPoseSrc = ch && ch.stageSprites && ch.stageSprites[activePoseKey];
    if (savedPoseSrc) {
      loadImageUrl(savedPoseSrc);
    } else if (api() && typeof api().showToast === 'function') {
      api().showToast(`🎭 Ready to save cutout under [${activePoseKey}]`);
    }
  }

  function canvasPointToImageCoords(e) {
    const canvas = getEl('cutoutPreviewCanvas');
    if (!canvas || !workCanvas) return null;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const cy = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
    const baseScale = Math.min(CANVAS_W / workCanvas.width, (CANVAS_H * 0.88) / workCanvas.height);
    const totalScale = baseScale * imgScale;
    let relX = (cx - (CANVAS_W / 2 + offsetX)) / totalScale;
    if (flipX) relX = -relX;
    const relY = (cy - (CANVAS_H / 2 + offsetY)) / totalScale;
    return {
      ix: Math.round(relX + workCanvas.width / 2),
      iy: Math.round(relY + workCanvas.height / 2)
    };
  }

  function bindCanvasEvents() {
    if (listenersBound) return;
    listenersBound = true;

    const fileInp = getEl('cutoutFileInput');
    if (fileInp) {
      fileInp.addEventListener('change', (e) => {
        const file = e.target && e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          if (ev.target && ev.target.result) loadImageUrl(ev.target.result);
        };
        reader.readAsDataURL(file);
      });
    }

    const canvas = getEl('cutoutPreviewCanvas');
    if (canvas) {
      canvas.addEventListener('pointerdown', (e) => {
        if (!workCanvas) return;

        if (toolMode === 'tap') {
          const pt = canvasPointToImageCoords(e);
          if (pt && pt.ix >= 0 && pt.iy >= 0 && pt.ix < workCanvas.width && pt.iy < workCanvas.height) {
            const px = workCtx.getImageData(pt.ix, pt.iy, 1, 1).data;
            if (px[3] > 15) {
              floodEraseFromSeeds([[pt.ix, pt.iy]], [[px[0], px[1], px[2]]], tolerance, { edgeGuard: true, recordUndo: true });
            }
          }
          // Sticky tap mode stays active until user clicks Move or another tool!
          return;
        }

        if (toolMode === 'erase' || toolMode === 'restore') {
          const pt = canvasPointToImageCoords(e);
          if (!pt) return;
          pushUndo();
          pointerActive = true;
          lastBrushIx = pt.ix;
          lastBrushIy = pt.iy;
          canvas.setPointerCapture(e.pointerId);
          applyBrushStroke(pt.ix, pt.iy, pt.ix, pt.iy);
          return;
        }

        pointerActive = true;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        origOffsetX = offsetX;
        origOffsetY = offsetY;
        canvas.setPointerCapture(e.pointerId);
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!pointerActive || !workCanvas) return;
        if (toolMode === 'erase' || toolMode === 'restore') {
          const pt = canvasPointToImageCoords(e);
          if (!pt) return;
          applyBrushStroke(lastBrushIx ?? pt.ix, lastBrushIy ?? pt.iy, pt.ix, pt.iy);
          lastBrushIx = pt.ix;
          lastBrushIy = pt.iy;
          return;
        }
        const rect = canvas.getBoundingClientRect();
        const scaleRatio = CANVAS_W / Math.max(1, rect.width);
        offsetX = Math.round(origOffsetX + (e.clientX - dragStartX) * scaleRatio);
        offsetY = Math.round(origOffsetY + (e.clientY - dragStartY) * scaleRatio);
        redrawPreview();
      });

      const endPointer = () => {
        pointerActive = false;
        lastBrushIx = null;
        lastBrushIy = null;
      };
      canvas.addEventListener('pointerup', endPointer);
      canvas.addEventListener('pointercancel', endPointer);
    }
  }

  function openModal(charId, exprKey = 'normal', existingSrc = null, opts = {}) {
    bindCanvasEvents();
    const chars = (api() && typeof api().getCharacters === 'function') ? (api().getCharacters() || []) : [];
    onCustomSaveCallback = (opts && typeof opts.onSave === 'function') ? opts.onSave : null;
    customModalLabel = (opts && opts.customTitle) ? String(opts.customTitle) : null;

    const ch = chars.find(c => c.id === charId) || (!onCustomSaveCallback ? chars[0] : null);
    if (!ch && !onCustomSaveCallback) return;

    activeCharId = ch ? ch.id : String(charId || '__slicer_cell__');
    activePoseKey = String(exprKey || 'normal').toLowerCase();

    const tagEl = getEl('cutoutTargetCharTag');
    if (tagEl) tagEl.textContent = customModalLabel || (ch && ch.name) || 'Character';

    const poseSel = getEl('cutoutPoseSelect');
    if (poseSel) {
      if (!Array.from(poseSel.options).some(o => o.value === activePoseKey)) {
        const opt = document.createElement('option');
        opt.value = activePoseKey;
        opt.textContent = `✨ ${activePoseKey.charAt(0).toUpperCase() + activePoseKey.slice(1)}`;
        poseSel.appendChild(opt);
      }
      poseSel.value = activePoseKey;
      poseSel.onchange = () => switchPoseTab(poseSel.value || 'normal');
    }
    const customPoseInp = getEl('cutoutCustomPoseInp');
    if (customPoseInp) customPoseInp.value = '';
    const alsoCircleChk = getEl('cutoutAlsoCircleChk');
    if (alsoCircleChk) alsoCircleChk.checked = !onCustomSaveCallback;

    proportionMode = (ch && ch.stageProportion && ch.stageProportion !== 'auto') ? ch.stageProportion : 'auto';
    const propSel = getEl('cutoutProportionSelect');
    if (propSel) propSel.value = proportionMode;

    sourceImage = null;
    originalCanvas = null;
    originalCtx = null;
    workCanvas = null;
    workCtx = null;
    undoStack = [];
    updateUndoBtn();
    setAiBanner('', false);
    setToolMode('move');
    centerFraming();
    renderPoseStatusBar();

    const preSrc = existingSrc || (ch && ch.stageSprites && ch.stageSprites[activePoseKey]) || (ch && ch.stageSprites && ch.stageSprites.normal) || null;
    if (preSrc) {
      loadImageUrl(preSrc);
    } else {
      redrawPreview();
    }

    const modal = getEl('fullBodyCutoutModal');
    if (modal) modal.classList.add('open');
  }

  function closeModal() {
    onCustomSaveCallback = null;
    customModalLabel = null;
    const modal = getEl('fullBodyCutoutModal');
    if (modal) modal.classList.remove('open');
    setToolMode('move');
  }

  function saveCutoutToChar() {
    if (!workCanvas || (!activeCharId && !onCustomSaveCallback)) {
      if (api() && typeof api().showToast === 'function') api().showToast('📁 Choose an image first!');
      return;
    }
    const poseSel = getEl('cutoutPoseSelect');
    const customPoseInp = getEl('cutoutCustomPoseInp');
    const customRaw = (customPoseInp && customPoseInp.value) ? customPoseInp.value.trim() : '';
    const customKey = customRaw ? customRaw.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') : '';
    const poseKey = customKey || (poseSel && poseSel.value) || activePoseKey || 'normal';
    const alsoCircle = Boolean(getEl('cutoutAlsoCircleChk')?.checked);
    const ratio = EXPORT_W / CANVAS_W;

    const outCanvas = document.createElement('canvas');
    outCanvas.width = EXPORT_W;
    outCanvas.height = EXPORT_H;
    const octx = outCanvas.getContext('2d');
    octx.clearRect(0, 0, EXPORT_W, EXPORT_H);

    const baseScale = Math.min(CANVAS_W / workCanvas.width, (CANVAS_H * 0.88) / workCanvas.height);
    const drawW = workCanvas.width * baseScale * imgScale * ratio;
    const drawH = workCanvas.height * baseScale * imgScale * ratio;
    const cx = ((CANVAS_W / 2) + offsetX) * ratio;
    const cy = ((CANVAS_H / 2) + offsetY) * ratio;

    octx.save();
    octx.translate(cx, cy);
    if (flipX) octx.scale(-1, 1);
    octx.drawImage(workCanvas, -drawW / 2, -drawH / 2, drawW, drawH);
    octx.restore();

    const dataUrl = outCanvas.toDataURL('image/png');
    if (onCustomSaveCallback) {
      const cb = onCustomSaveCallback;
      onCustomSaveCallback = null;
      customModalLabel = null;
      closeModal();
      cb(dataUrl, poseKey);
      return;
    }
    if (api() && typeof api().setCharacterStageSprite === 'function') {
      api().setCharacterStageSprite(activeCharId, poseKey, dataUrl, {
        proportionMode,
        alsoCircle,
        alsoMainAvatar: poseKey === 'normal',
        customLabel: customRaw || ''
      });
    }
    if (window.ChatHubStage && typeof window.ChatHubStage.syncCastInspectorLists === 'function') {
      window.ChatHubStage.syncCastInspectorLists();
    }
    closeModal();
  }

  window.ChatHubCutout = {
    openModal,
    closeModal,
    runAiCutout,
    processCanvasAi,
    autoRemoveBg,
    cleanEdgesDeHalo,
    trimAndCenterWork,
    undo,
    setToolMode,
    toggleSampleMode,
    setBrushSize,
    setProportionMode,
    switchPoseTab,
    resetCutout,
    setTolerance,
    setScale,
    fitFloor,
    centerFraming,
    flipHorizontal,
    saveCutoutToChar
  };
})();
