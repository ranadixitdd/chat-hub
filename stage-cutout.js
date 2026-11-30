/* ============================================================================
   MANHWA CHAT HUB — GUIDED FULL-BODY CUTOUT & BACKGROUND REMOVER STUDIO
   2:3 Standing Alignment Guides • Edge-Connected Magic Flood-Fill BG Remover
   Drag/Zoom/Floor-Snap Framing • Saves Crisp Transparent PNG to stageSprites
   ============================================================================ */
(() => {
  'use strict';

  const CANVAS_W = 320;
  const CANVAS_H = 480;
  const EXPORT_W = 540;
  const EXPORT_H = 810;

  let activeCharId = null;
  let activePoseKey = 'normal';
  let sourceImage = null;
  let workCanvas = null;
  let workCtx = null;
  let imgScale = 1.0;
  let offsetX = 0;
  let offsetY = 0;
  let flipX = false;
  let tolerance = 30;
  let isSampleMode = false;
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let origOffsetX = 0;
  let origOffsetY = 0;
  let listenersBound = false;

  function api() { return window.ChatHubStudioApi || null; }
  function getEl(id) { return document.getElementById(id); }

  function updateInfoLabel() {
    const lbl = getEl('cutoutImgInfoLbl');
    if (!lbl) return;
    if (!sourceImage) {
      lbl.textContent = 'No image loaded • Supports PNG / WebP / JPG';
      return;
    }
    const w = sourceImage.naturalWidth || sourceImage.width || 0;
    const h = sourceImage.naturalHeight || sourceImage.height || 0;
    const ratio = h > 0 ? (w / h) : 1;
    const warn = ratio > 0.95 ? ' (Tip: vertical full-body works best)' : ' (2:3 vertical ready!)';
    lbl.textContent = `${w}×${h}px • Zoom ${Math.round(imgScale * 100)}%${warn}`;
  }

  function redrawPreview() {
    const canvas = getEl('cutoutPreviewCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    if (!workCanvas) {
      ctx.save();
      ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.beginPath();
      ctx.arc(CANVAS_W / 2, 118, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(CANVAS_W / 2 - 42, 152, 84, 150);
      ctx.fillRect(CANVAS_W / 2 - 36, 304, 28, 128);
      ctx.fillRect(CANVAS_W / 2 + 8, 304, 28, 128);
      ctx.fillStyle = '#bae6fd';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Pick Full-Body Image', CANVAS_W / 2, 232);
      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('Head below top line • Feet near floor', CANVAS_W / 2, 252);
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
    const maxDim = 1000;
    const w = sourceImage.naturalWidth || sourceImage.width || 1;
    const h = sourceImage.naturalHeight || sourceImage.height || 1;
    const s = Math.min(1, maxDim / Math.max(w, h));
    workCanvas = document.createElement('canvas');
    workCanvas.width = Math.max(1, Math.round(w * s));
    workCanvas.height = Math.max(1, Math.round(h * s));
    workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
    workCtx.clearRect(0, 0, workCanvas.width, workCanvas.height);
    workCtx.drawImage(sourceImage, 0, 0, workCanvas.width, workCanvas.height);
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

  function fitFloor() {
    if (!workCanvas) return;
    const b = computeContentBounds();
    if (!b) {
      offsetX = 0;
      offsetY = 0;
      imgScale = 1.0;
    } else {
      const targetHeight = CANVAS_H * 0.84;
      const baseScale = Math.min(CANVAS_W / workCanvas.width, (CANVAS_H * 0.88) / workCanvas.height);
      const desiredTotalScale = targetHeight / Math.max(1, b.h);
      imgScale = Math.max(0.4, Math.min(1.8, Math.round((desiredTotalScale / baseScale) * 100) / 100));
      const finalScale = baseScale * imgScale;
      const contentCenterX = (b.minX + b.maxX) / 2 - workCanvas.width / 2;
      offsetX = Math.round(-contentCenterX * finalScale);
      const bottomRelY = (b.maxY - workCanvas.height / 2) * finalScale;
      const desiredBottomY = CANVAS_H * 0.93;
      offsetY = Math.round(desiredBottomY - CANVAS_H / 2 - bottomRelY);
    }
    const scSlider = getEl('cutoutScaleSlider');
    const scVal = getEl('cutoutScaleVal');
    if (scSlider) scSlider.value = String(Math.round(imgScale * 100));
    if (scVal) scVal.textContent = `${Math.round(imgScale * 100)}%`;
    redrawPreview();
  }

  function centerFraming() {
    offsetX = 0;
    offsetY = 0;
    imgScale = 1.0;
    flipX = false;
    const scSlider = getEl('cutoutScaleSlider');
    const scVal = getEl('cutoutScaleVal');
    if (scSlider) scSlider.value = '100';
    if (scVal) scVal.textContent = '100%';
    redrawPreview();
  }

  function flipHorizontal() {
    flipX = !flipX;
    redrawPreview();
  }

  function setScale(nextScale) {
    imgScale = Math.max(0.4, Math.min(1.8, Number(nextScale) || 1.0));
    const scSlider = getEl('cutoutScaleSlider');
    const scVal = getEl('cutoutScaleVal');
    if (scSlider) scSlider.value = String(Math.round(imgScale * 100));
    if (scVal) scVal.textContent = `${Math.round(imgScale * 100)}%`;
    redrawPreview();
  }

  function setTolerance(val) {
    tolerance = Math.max(6, Math.min(95, Number(val) || 30));
    const lbl = getEl('cutoutTolVal');
    if (lbl) lbl.textContent = String(tolerance);
  }

  function floodEraseFromSeeds(seedList, refColors, tolVal) {
    if (!workCanvas || !workCtx || !seedList.length) return;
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
    const borderSeeds = [];
    const stepX = Math.max(4, Math.floor(w / 32));
    const stepY = Math.max(4, Math.floor(h / 32));
    for (let x = 0; x < w; x += stepX) {
      borderSeeds.push([x, 0], [x, h - 1]);
    }
    for (let y = 0; y < h; y += stepY) {
      borderSeeds.push([0, y], [w - 1, y]);
    }
    borderSeeds.push([0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]);

    let refs = [];
    if (mode === 'white') {
      refs = [[255, 255, 255], [244, 244, 246]];
    } else if (mode === 'black') {
      refs = [[0, 0, 0], [14, 16, 22]];
    } else if (mode === 'green') {
      refs = [[0, 255, 0], [16, 185, 80]];
    } else {
      const samplePts = [[1, 1], [w - 2, 1], [Math.floor(w / 2), 1], [1, Math.floor(h / 2)], [w - 2, Math.floor(h / 2)]];
      samplePts.forEach(([sx, sy]) => {
        const i = (sy * w + sx) * 4;
        if (d[i + 3] > 20) refs.push([d[i], d[i + 1], d[i + 2]]);
      });
      if (refs.length === 0) refs = [[255, 255, 255], [0, 0, 0]];
    }

    floodEraseFromSeeds(borderSeeds, refs, tolerance);
    fitFloor();
    if (api() && typeof api().showToast === 'function') api().showToast('🪄 Background cutout applied! Use Tap Color if gaps remain.');
  }

  function toggleSampleMode(forceVal = null) {
    isSampleMode = forceVal !== null ? Boolean(forceVal) : !isSampleMode;
    const btn = getEl('cutoutSampleBtn');
    const canvas = getEl('cutoutPreviewCanvas');
    if (btn) btn.classList.toggle('is-active', isSampleMode);
    if (canvas) canvas.style.cursor = isSampleMode ? 'crosshair' : 'grab';
  }

  function resetCutout() {
    if (!sourceImage) return;
    resetWorkFromSource();
    fitFloor();
    if (api() && typeof api().showToast === 'function') api().showToast('↺ Restored original background');
  }

  function loadImageUrl(rawUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      sourceImage = img;
      resetWorkFromSource();
      flipX = false;
      fitFloor();
    };
    img.onerror = () => {
      if (api() && typeof api().showToast === 'function') api().showToast('⚠️ Could not load image into cutout canvas');
    };
    img.src = rawUrl;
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
        const rect = canvas.getBoundingClientRect();
        const cx = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
        const cy = ((e.clientY - rect.top) / rect.height) * CANVAS_H;

        if (isSampleMode) {
          const baseScale = Math.min(CANVAS_W / workCanvas.width, (CANVAS_H * 0.88) / workCanvas.height);
          const totalScale = baseScale * imgScale;
          let relX = (cx - (CANVAS_W / 2 + offsetX)) / totalScale;
          if (flipX) relX = -relX;
          const relY = (cy - (CANVAS_H / 2 + offsetY)) / totalScale;
          const ix = Math.round(relX + workCanvas.width / 2);
          const iy = Math.round(relY + workCanvas.height / 2);
          if (ix >= 0 && iy >= 0 && ix < workCanvas.width && iy < workCanvas.height) {
            const px = workCtx.getImageData(ix, iy, 1, 1).data;
            if (px[3] > 15) {
              floodEraseFromSeeds([[ix, iy]], [[px[0], px[1], px[2]]], tolerance);
            }
          }
          toggleSampleMode(false);
          return;
        }

        dragging = true;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        origOffsetX = offsetX;
        origOffsetY = offsetY;
        canvas.setPointerCapture(e.pointerId);
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const rect = canvas.getBoundingClientRect();
        const scaleRatio = CANVAS_W / Math.max(1, rect.width);
        offsetX = Math.round(origOffsetX + (e.clientX - dragStartX) * scaleRatio);
        offsetY = Math.round(origOffsetY + (e.clientY - dragStartY) * scaleRatio);
        redrawPreview();
      });

      canvas.addEventListener('pointerup', () => {
        dragging = false;
      });
    }
  }

  function openModal(charId, exprKey = 'normal', existingSrc = null) {
    bindCanvasEvents();
    const chars = (api() && typeof api().getCharacters === 'function') ? (api().getCharacters() || []) : [];
    const ch = chars.find(c => c.id === charId) || chars[0];
    if (!ch) return;

    activeCharId = ch.id;
    activePoseKey = String(exprKey || 'normal').toLowerCase();

    const tagEl = getEl('cutoutTargetCharTag');
    if (tagEl) tagEl.textContent = ch.name || 'Character';

    const poseSel = getEl('cutoutPoseSelect');
    if (poseSel) {
      if (!Array.from(poseSel.options).some(o => o.value === activePoseKey)) {
        const opt = document.createElement('option');
        opt.value = activePoseKey;
        opt.textContent = `✨ ${activePoseKey.charAt(0).toUpperCase() + activePoseKey.slice(1)}`;
        poseSel.appendChild(opt);
      }
      poseSel.value = activePoseKey;
      poseSel.onchange = () => {
        activePoseKey = poseSel.value || 'normal';
      };
    }

    sourceImage = null;
    workCanvas = null;
    workCtx = null;
    toggleSampleMode(false);
    centerFraming();

    const preSrc = existingSrc || (ch.stageSprites && ch.stageSprites[activePoseKey]) || (ch.stageSprites && ch.stageSprites.normal) || null;
    if (preSrc) {
      loadImageUrl(preSrc);
    } else {
      redrawPreview();
    }

    const modal = getEl('fullBodyCutoutModal');
    if (modal) modal.classList.add('open');
  }

  function closeModal() {
    const modal = getEl('fullBodyCutoutModal');
    if (modal) modal.classList.remove('open');
    toggleSampleMode(false);
  }

  function saveCutoutToChar() {
    if (!workCanvas || !activeCharId) {
      if (api() && typeof api().showToast === 'function') api().showToast('📁 Choose a full-body image first!');
      return;
    }
    const poseSel = getEl('cutoutPoseSelect');
    const poseKey = (poseSel && poseSel.value) || activePoseKey || 'normal';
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
    if (api() && typeof api().setCharacterStageSprite === 'function') {
      api().setCharacterStageSprite(activeCharId, poseKey, dataUrl);
    }
    closeModal();
  }

  window.ChatHubCutout = {
    openModal,
    closeModal,
    autoRemoveBg,
    toggleSampleMode,
    resetCutout,
    setTolerance,
    setScale,
    fitFloor,
    centerFraming,
    flipHorizontal,
    saveCutoutToChar
  };
})();
