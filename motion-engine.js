/* ============================================================================
   CHAT HUB — MODERN WAAPI + CANVAS2D MOTION & AUTO-DEMO CHOREOGRAPHY ENGINE
   Zero-dependency Web Animations API + 60fps Canvas Particle/Shockwave Renderer
   ============================================================================ */
(() => {
  'use strict';

  const VARIANT_COLORS = {
    accept: '#4ade80',
    pass: '#4ade80',
    reject: '#f87171',
    fail: '#f87171',
    shop: '#facc15',
    info: '#38bdf8'
  };

  let particleCanvas = null;
  let particleCtx = null;
  let particles = [];
  let rafId = null;

  function ensureCanvas() {
    if (typeof document === 'undefined' || !document.body) return null;
    if (particleCanvas && particleCanvas.isConnected) return particleCanvas;
    particleCanvas = document.createElement('canvas');
    particleCanvas.className = 'chm-particle-canvas';
    particleCanvas.width = window.innerWidth || 1280;
    particleCanvas.height = window.innerHeight || 720;
    document.body.appendChild(particleCanvas);
    particleCtx = particleCanvas.getContext('2d');
    window.addEventListener('resize', () => {
      if (!particleCanvas) return;
      particleCanvas.width = window.innerWidth || 1280;
      particleCanvas.height = window.innerHeight || 720;
    });
    return particleCanvas;
  }

  function tickParticles() {
    if (!particleCtx || !particleCanvas) {
      rafId = null;
      return;
    }
    particleCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    const next = [];
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.life += 1;
      if (p.life >= p.maxLife) continue;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.965;
      p.vy *= 0.965;
      p.rot += p.vrot;
      const alpha = Math.max(0, 1 - (p.life / p.maxLife));
      particleCtx.save();
      particleCtx.globalAlpha = alpha;
      particleCtx.translate(p.x, p.y);
      particleCtx.rotate(p.rot);
      particleCtx.fillStyle = p.color;
      if (p.shape === 'ring') {
        particleCtx.strokeStyle = p.color;
        particleCtx.lineWidth = 2.2;
        particleCtx.beginPath();
        particleCtx.arc(0, 0, p.size * (1 + (p.life / p.maxLife) * 3.5), 0, Math.PI * 2);
        particleCtx.stroke();
      } else if (p.shape === 'star') {
        particleCtx.beginPath();
        for (let s = 0; s < 4; s++) {
          const ang = (s * Math.PI) / 2;
          particleCtx.lineTo(Math.cos(ang) * p.size * 1.4, Math.sin(ang) * p.size * 1.4);
          particleCtx.lineTo(Math.cos(ang + Math.PI / 4) * p.size * 0.45, Math.sin(ang + Math.PI / 4) * p.size * 0.45);
        }
        particleCtx.closePath();
        particleCtx.fill();
      } else {
        particleCtx.beginPath();
        particleCtx.arc(0, 0, p.size, 0, Math.PI * 2);
        particleCtx.fill();
      }
      particleCtx.restore();
      next.push(p);
    }
    particles = next;
    if (particles.length > 0) {
      rafId = requestAnimationFrame(tickParticles);
    } else {
      particleCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
      rafId = null;
    }
  }

  function burstAtPoint(x, y, variant = 'info', count = 18) {
    if (isFastMode()) return;
    if (!ensureCanvas()) return;
    const baseColor = VARIANT_COLORS[variant] || variant || '#38bdf8';
    particles.push({
      x, y, vx: 0, vy: 0, gravity: 0, size: 12, rot: 0, vrot: 0,
      color: baseColor, shape: 'ring', life: 0, maxLife: 22
    });
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = 2.4 + Math.random() * 5.2;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        gravity: 0.14,
        size: 2.5 + Math.random() * 3.5,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.25,
        color: i % 3 === 0 ? '#ffffff' : baseColor,
        shape: i % 2 === 0 ? 'star' : 'dot',
        life: 0,
        maxLife: 26 + Math.floor(Math.random() * 14)
      });
    }
    if (!rafId) rafId = requestAnimationFrame(tickParticles);
  }

  function burstFromElement(el, variant = 'info', count = 18) {
    if (!el || typeof el.getBoundingClientRect !== 'function') return;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    burstAtPoint(r.left + r.width / 2, r.top + r.height / 2, variant, count);
  }

  function spawnVirtualCursor(x, y, variant = 'info') {
    if (typeof document === 'undefined' || !document.body) return null;
    const cursor = document.createElement('div');
    cursor.className = `chm-virtual-cursor variant-${variant}`;
    cursor.style.left = `${Math.round(x)}px`;
    cursor.style.top = `${Math.round(y)}px`;
    document.body.appendChild(cursor);
    return cursor;
  }

  function spawnRipple(x, y, color = '#38bdf8') {
    if (typeof document === 'undefined' || !document.body) return;
    const rip = document.createElement('div');
    rip.className = 'chm-virtual-ripple';
    rip.style.left = `${Math.round(x)}px`;
    rip.style.top = `${Math.round(y)}px`;
    rip.style.borderColor = color;
    document.body.appendChild(rip);
    if (typeof rip.animate === 'function') {
      const anim = rip.animate([
        { transform: 'scale(0.6)', opacity: 0.95 },
        { transform: 'scale(2.8)', opacity: 0 }
      ], { duration: 480, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
      anim.onfinish = () => rip.remove();
    } else {
      setTimeout(() => rip.remove(), 480);
    }
  }

  /**
   * Simulates a smooth visible hover + tap cursor + color highlight + shockwave
   * on Accept / Reject / Choice / Shop buttons during Auto-Play recording.
   */
  function simulateButtonPress(btnEl, variant = 'accept', opts = {}) {
    return new Promise((resolve) => {
      if (!btnEl || !btnEl.isConnected) {
        resolve(false);
        return;
      }
      const speed = Math.max(0.25, Number(opts.speed) || 1);
      const hoverMs = Math.max(220, Math.round((opts.hoverMs || 520) / speed));
      const pressMs = Math.max(140, Math.round((opts.pressMs || 260) / speed));

      const rect = btnEl.getBoundingClientRect();
      const targetX = rect.left + rect.width / 2;
      const targetY = rect.top + rect.height / 2;
      const startX = targetX + 36;
      const startY = targetY + 46;

      const vClass = (variant === 'reject' || variant === 'fail') ? 'reject' : (variant === 'shop' ? 'shop' : 'accept');
      const vColor = VARIANT_COLORS[vClass] || '#4ade80';

      if (vClass === 'accept') btnEl.classList.add('chm-hint-accept');
      else if (vClass === 'reject') btnEl.classList.add('chm-hint-reject');
      btnEl.classList.add('chm-demo-hover');

      const cursor = spawnVirtualCursor(startX, startY, vClass);
      if (cursor && typeof cursor.animate === 'function') {
        cursor.animate([
          { transform: 'translate3d(0, 0, 0) scale(1.25)', opacity: 0 },
          { transform: `translate3d(${Math.round(targetX - startX)}px, ${Math.round(targetY - startY)}px, 0) scale(1.0)`, opacity: 1 }
        ], { duration: hoverMs, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
      }

      setTimeout(() => {
        if (!btnEl.isConnected) {
          if (cursor) cursor.remove();
          resolve(false);
          return;
        }
        const liveRect = btnEl.getBoundingClientRect();
        const cx = liveRect.left + liveRect.width / 2;
        const cy = liveRect.top + liveRect.height / 2;

        if (cursor) {
          cursor.style.left = `${Math.round(cx)}px`;
          cursor.style.top = `${Math.round(cy)}px`;
          if (typeof cursor.animate === 'function') {
            cursor.animate([
              { transform: 'scale(1)', opacity: 1 },
              { transform: 'scale(0.62)', opacity: 1 },
              { transform: 'scale(1.35)', opacity: 0 }
            ], { duration: pressMs + 140, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
          }
        }
        if (typeof btnEl.animate === 'function') {
          btnEl.animate([
            { transform: 'scale(1.04)' },
            { transform: 'scale(0.93)' },
            { transform: 'scale(1.05)' },
            { transform: 'scale(1)' }
          ], { duration: pressMs + 80, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
        }
        spawnRipple(cx, cy, vColor);
        burstAtPoint(cx, cy, vClass, 20);

        setTimeout(() => {
          btnEl.classList.remove('chm-demo-hover');
          if (cursor) cursor.remove();
          resolve(true);
        }, pressMs);
      }, hoverMs);
    });
  }

  function isFastMode() {
    return typeof document !== 'undefined' && document.body && document.body.classList.contains('chathub-fast-mode');
  }

  function clearParticles() {
    particles = [];
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (particleCtx && particleCanvas) {
      particleCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    }
  }

  function slamStamp(stampEl, variant = 'accept') {
    if (!stampEl) return;
    if (!isFastMode() && typeof stampEl.animate === 'function') {
      stampEl.animate([
        { transform: 'rotate(-26deg) scale(2.8)', opacity: 0, filter: 'blur(3px)' },
        { transform: 'rotate(-12deg) scale(0.92)', opacity: 1, filter: 'blur(0px)', offset: 0.68 },
        { transform: 'rotate(-14deg) scale(1)', opacity: 0.92 }
      ], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
    }
    if (!isFastMode()) burstFromElement(stampEl, variant, 16);
  }

  function animateEntrance(el, kind = 'pop') {
    if (!el || isFastMode() || typeof el.animate !== 'function') return;
    if (kind === 'hologram' || kind === 'card') {
      el.animate([
        { transform: 'translateY(14px) scale(0.94)', opacity: 0, filter: 'brightness(1.35)' },
        { transform: 'translateY(-2px) scale(1.015)', opacity: 1, filter: 'brightness(1.05)', offset: 0.72 },
        { transform: 'translateY(0) scale(1)', opacity: 1, filter: 'brightness(1)' }
      ], { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    } else {
      el.animate([
        { transform: 'scale(0.75)', opacity: 0 },
        { transform: 'scale(1.06)', opacity: 1, offset: 0.72 },
        { transform: 'scale(1)', opacity: 1 }
      ], { duration: 300, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
    }
  }

  window.ChatHubMotion = {
    simulateButtonPress,
    slamStamp,
    burstFromElement,
    burstAtPoint,
    animateEntrance,
    clearParticles
  };
})();
