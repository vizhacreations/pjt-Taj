/* ==========================================================================
   AYAAN & ZARA — 2028 MOBILE-FIRST ROYAL MUGHAL INVITATION JS
   Butter-smooth GPU-composited scroll-to-zoom (never sticks on mobile!)
   Unlocks normal scrolling ONLY after zoom-to-Taj reaches 100%!
   ========================================================================== */

(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  const lerp = (a, b, t) => a + (b - a) * t;


  /* ------------------------------------------------------------------------
     1. SMOOTH GPU SCROLL-LOCKED PORTAL (TAP -> SWING -> SCROLL TO ZOOM -> UNLOCK)
     Key mobile sharpness fix: cross-fades cleanly into the full-res Taj Mahal
     BEFORE the SVG-masked door frame can ever look soft or pixelated!
  ------------------------------------------------------------------------ */
  const portal = document.getElementById('hero-portal');
  const openBtn = document.getElementById('open-doors-btn');
  const doorOverlay = document.getElementById('door-overlay');
  const doorsFrame = document.getElementById('doors-art-frame');
  const doorsTop = document.getElementById('doors-top');
  const doorsScrollCue = document.getElementById('doors-scroll-cue');
  const zoomMeterFill = document.getElementById('zoom-meter-fill');
  const tajLayer = document.getElementById('taj-layer');
  const tajSkyTitle = document.getElementById('taj-sky-title');
  const tajContinueCue = document.getElementById('taj-continue-cue');
  const doorCanvas = document.getElementById('door-particles');

  let doorsOpened = false;
  let portalDone = false;
  let zoomTarget = 0;
  let zoomCurrent = 0;
  let touchStartY = null;
  let zoomRaf = null;

  function fireDoorDust() {
    if (!doorCanvas || reduced) return;
    const ctx = doorCanvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    doorCanvas.width = w * dpr;
    doorCanvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = w * 0.5;
    const cy = h * 0.56;
    const dust = Array.from({ length: w < 640 ? 52 : 96 }, () => ({
      x: cx + (Math.random() - 0.5) * 40,
      y: cy + (Math.random() - 0.5) * 180,
      vx: (Math.random() - 0.5) * 5.8,
      vy: -0.9 - Math.random() * 2.4,
      r: 1 + Math.random() * 2.4,
      life: 1,
      decay: 0.011 + Math.random() * 0.01,
      c: Math.random() > 0.35 ? '#FFF3CE' : '#D4AF62'
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of dust) {
        if (p.life <= 0) continue;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.98;
        p.life -= p.decay;
        ctx.globalAlpha = Math.max(0, p.life * 0.88);
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (alive) requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, w, h);
    };
    requestAnimationFrame(draw);
  }

  function renderZoom() {
    zoomCurrent = lerp(zoomCurrent, zoomTarget, 0.22);
    if (Math.abs(zoomCurrent - zoomTarget) < 0.0025) zoomCurrent = zoomTarget;
    const p = zoomCurrent;

    if (zoomMeterFill) {
      zoomMeterFill.style.transform = `scaleX(${p.toFixed(4)})`;
    }

    // Cap zoom at 2.1x and cross-fade EARLY (0.28 -> 0.64) into razor-sharp full-res Taj Mahal!
    if (doorsFrame) {
      const s = lerp(1.0, 2.12, p);
      doorsFrame.style.transform = `translate3d(0,0,0) scale(${s.toFixed(4)})`;
    }

    if (doorOverlay) {
      const alpha = clamp(1 - (p - 0.28) / 0.36, 0, 1);
      doorOverlay.style.opacity = alpha.toFixed(3);
    }

    if (doorsTop) {
      doorsTop.style.opacity = String(clamp(1 - p * 4.2, 0, 1));
    }

    if (doorsScrollCue) {
      doorsScrollCue.style.opacity = String(clamp(1 - p * 5.2, 0, 1));
    }

    if (tajLayer) {
      const ts = lerp(1.06, 1.0, p);
      tajLayer.style.transform = `translate3d(0,0,0) scale(${ts.toFixed(4)})`;
    }

    // Bold royal emerald Ayaan & Zara glides cleanly into the sunset sky above the dome
    if (tajSkyTitle) {
      const titleIn = clamp((p - 0.56) / 0.32, 0, 1);
      tajSkyTitle.style.opacity = titleIn.toFixed(3);
      tajSkyTitle.style.transform = `translate3d(-50%, ${lerp(16, 0, titleIn).toFixed(1)}px, 0)`;
    }

    // Unlock normal page scrolling ONLY when zoom reaches 100%!
    if (p >= 0.992 && !portalDone) {
      portalDone = true;
      portal.classList.add('is-portal-done');
      doorOverlay.style.display = 'none';
      document.body.classList.remove('portal-locked');
      if (tajContinueCue) tajContinueCue.style.opacity = '1';
      window.scrollTo(0, 0);
      applyParallax();
      zoomRaf = null;
      return;
    }

    if (Math.abs(zoomCurrent - zoomTarget) >= 0.0025) {
      zoomRaf = requestAnimationFrame(renderZoom);
    } else {
      zoomRaf = null;
    }
  }

  function startAutoZoom() {
    if (reduced) {
      zoomTarget = 1;
      zoomCurrent = 1;
      renderZoom();
      return;
    }
    const delayMs = 650;
    const durationMs = 2100;
    let startTime = null;
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const step = (now) => {
      if (!startTime) startTime = now;
      const raw = clamp((now - startTime) / durationMs, 0, 1);
      zoomTarget = easeInOutCubic(raw);
      zoomCurrent = zoomTarget;
      renderZoom();
      if (raw < 1 && !portalDone) {
        requestAnimationFrame(step);
      }
    };

    setTimeout(() => {
      if (!portalDone) requestAnimationFrame(step);
    }, delayMs);
  }

  if (openBtn && portal) {
    openBtn.addEventListener('click', () => {
      if (doorsOpened) return;
      doorsOpened = true;
      portal.classList.add('is-door-open');
      fireDoorDust();
      startAutoZoom();
    });
  }

  // Keep scrolling locked cleanly until the auto-zoom into Taj Mahal finishes!
  window.addEventListener('wheel', (e) => {
    if (!portalDone) e.preventDefault();
  }, { passive: false });

  window.addEventListener('touchmove', (e) => {
    if (!portalDone) e.preventDefault();
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (portalDone) return;
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key)) {
      e.preventDefault();
    }
  });


  /* ------------------------------------------------------------------------
     2. SCROLL PARALLAX + TOP PROGRESS THREAD
  ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('progress-bar');
  const pNodes = Array.from(document.querySelectorAll('[data-parallax-speed]'));
  let targetY = 0;
  let currentY = 0;
  let ticking = false;

  function applyParallax() {
    if (reduced) return;
    const vh = window.innerHeight;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

    if (progressBar) {
      progressBar.style.transform = `scaleX(${clamp(currentY / maxScroll, 0, 1).toFixed(4)})`;
    }

    if (tajContinueCue && portalDone) {
      tajContinueCue.style.opacity = String(clamp(1 - currentY / 160, 0, 1));
    }

    for (const el of pNodes) {
      const spd = parseFloat(el.dataset.parallaxSpeed || '0');
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh * 0.3 || r.top > vh * 1.3) continue;
      const off = ((r.top + r.height * 0.5) - vh * 0.5) * spd;
      el.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
    }
  }

  function loopScroll() {
    currentY = lerp(currentY, targetY, 0.2);
    if (Math.abs(currentY - targetY) < 0.5) currentY = targetY;
    applyParallax();
    if (Math.abs(currentY - targetY) >= 0.5) requestAnimationFrame(loopScroll);
    else ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!portalDone) return;
    targetY = window.scrollY;
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(loopScroll);
    }
  }, { passive: true });


  /* ------------------------------------------------------------------------
     3. REVEAL ON SCROLL
  ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries, obs) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          obs.unobserve(e.target);
        }
      }
    }, { threshold: 0.1 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }


  /* ------------------------------------------------------------------------
     4. 3-IN-ROW 3D FLIPPING DATE CARDS (18 · Jan · 2028)
  ------------------------------------------------------------------------ */
  const flipSlots = Array.from(document.querySelectorAll('.flip-slot'));
  const sparkleCanvas = document.getElementById('sparkle-canvas');
  const toast = document.getElementById('toast');
  const flipInstruction = document.getElementById('flip-instruction');
  const revealedFull = document.getElementById('revealed-full');

  let toastTimer = null;
  let sparkles = [];
  let sparkleRunning = false;
  let allRevealed = false;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-showing');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-showing'), 2200);
  }

  function burstSparkles(el) {
    if (!sparkleCanvas || reduced) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cr = sparkleCanvas.getBoundingClientRect();
    sparkleCanvas.width = cr.width * dpr;
    sparkleCanvas.height = cr.height * dpr;

    const tr = el.getBoundingClientRect();
    const ox = tr.left - cr.left + tr.width * 0.5;
    const oy = tr.top - cr.top + tr.height * 0.55;

    for (let i = 0; i < 20; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.1 + Math.random() * 3.5;
      sparkles.push({
        x: ox + (Math.random() - 0.5) * 20,
        y: oy + (Math.random() - 0.5) * 20,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 0.9,
        r: 1.2 + Math.random() * 2.1,
        life: 1,
        decay: 0.02 + Math.random() * 0.015,
        c: Math.random() > 0.35 ? '#064B3B' : '#B88A2C'
      });
    }

    if (sparkleRunning) return;
    sparkleRunning = true;
    const ctx = sparkleCanvas.getContext('2d');

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cr.width, cr.height);
      sparkles = sparkles.filter((s) => s.life > 0);
      for (const s of sparkles) {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.05;
        s.life -= s.decay;
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.c;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (sparkles.length > 0) requestAnimationFrame(draw);
      else {
        sparkleRunning = false;
        ctx.clearRect(0, 0, cr.width, cr.height);
      }
    };
    requestAnimationFrame(draw);
  }

  flipSlots.forEach((slot) => {
    slot.addEventListener('click', () => {
      const flipped = slot.classList.toggle('is-flipped');
      slot.setAttribute('aria-pressed', String(flipped));
      if (flipped) {
        burstSparkles(slot);
        const total = flipSlots.filter((el) => el.classList.contains('is-flipped')).length;
        if (total === flipSlots.length) {
          if (!allRevealed) {
            allRevealed = true;
            showToast('18 Jan 2028 Revealed!');
            flipSlots.forEach((c, i) => setTimeout(() => burstSparkles(c), i * 140));
          }
          if (flipInstruction) flipInstruction.style.opacity = '0';
          if (revealedFull) revealedFull.classList.add('is-active');
        } else {
          showToast(`${slot.dataset.label} Revealed!`);
        }
      }
    });
  });


  /* ------------------------------------------------------------------------
     4B. LIVE COUNTDOWN (to 18 Jan 2028) + ADD TO CALENDAR (.ics) + RSVP
  ------------------------------------------------------------------------ */
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins = document.getElementById('cd-mins');
  const cdSecs = document.getElementById('cd-secs');
  const weddingTarget = new Date('2028-01-18T11:00:00+05:30').getTime();

  function tickCountdown() {
    if (!cdDays || !cdHours || !cdMins || !cdSecs) return;
    const diff = Math.max(0, weddingTarget - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    cdDays.textContent = String(days).padStart(2, '0');
    cdHours.textContent = String(hours).padStart(2, '0');
    cdMins.textContent = String(mins).padStart(2, '0');
    cdSecs.textContent = String(secs).padStart(2, '0');
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  const calBtn = document.getElementById('add-calendar-btn');
  if (calBtn) {
    calBtn.addEventListener('click', () => {
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Vizha Creations//Ayaan & Zara//EN',
        'BEGIN:VEVENT',
        'DTSTART:20280118T053000Z',
        'DTEND:20280118T083000Z',
        'SUMMARY:Nikah of Ayaan & Zara',
        'DESCRIPTION:With the blessings of Allah, join us for the Nikah of Ayaan & Zara.',
        'LOCATION:Jama Masjid, Anna Salai, Chennai - 600002',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Ayaan-Zara-Nikah-2028.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Saved to Calendar!');
    });
  }

  const rsvpReply = document.getElementById('rsvp-reply');
  document.querySelectorAll('.rsvp-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const msg = btn.dataset.rsvp || 'Thank you!';
      if (rsvpReply) rsvpReply.textContent = msg;
      showToast(msg);
    });
  });

  /* ------------------------------------------------------------------------
     5. LIGHTWEIGHT FLOATING PETALS & GOLD DUST (Mobile 60fps!)
  ------------------------------------------------------------------------ */
  const amb = document.getElementById('ambient-canvas');
  if (amb && !reduced) {
    const ctx = amb.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let aw = 0;
    let ah = 0;

    const fit = () => {
      aw = window.innerWidth;
      ah = window.innerHeight;
      amb.width = aw * dpr;
      amb.height = ah * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    window.addEventListener('resize', fit, { passive: true });

    const petals = Array.from({ length: aw < 640 ? 9 : 16 }, () => ({
      x: Math.random() * aw,
      y: Math.random() * ah,
      rx: 3.2 + Math.random() * 3.5,
      ry: 1.7 + Math.random() * 2,
      vy: 0.35 + Math.random() * 0.45,
      vx: -0.18 + Math.random() * 0.36,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.012,
      sw: Math.random() * Math.PI * 2,
      a: 0.25 + Math.random() * 0.3
    }));

    const draw = () => {
      ctx.clearRect(0, 0, aw, ah);
      ctx.fillStyle = '#F5F0E6';
      for (const p of petals) {
        p.sw += 0.012;
        p.x += p.vx + Math.sin(p.sw) * 0.28;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > ah + 14) { p.y = -14; p.x = Math.random() * aw; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.a;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }


  /* ------------------------------------------------------------------------
     6. STARRY NIGHT FINALE
  ------------------------------------------------------------------------ */
  const fin = document.getElementById('finale-canvas');
  if (fin && !reduced) {
    const ctx = fin.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let fw = 0;
    let fh = 0;
    let stars = [];
    let shoot = null;
    let nextShoot = 2200;

    const fit = () => {
      const r = fin.parentElement.getBoundingClientRect();
      fw = r.width;
      fh = r.height;
      fin.width = fw * dpr;
      fin.height = fh * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: fw < 640 ? 34 : 60 }, () => ({
        x: Math.random() * fw,
        y: Math.random() * fh * 0.65,
        r: 0.7 + Math.random() * 1.4,
        p: Math.random() * Math.PI * 2,
        s: 0.001 + Math.random() * 0.002
      }));
    };
    fit();
    window.addEventListener('resize', fit, { passive: true });

    let vis = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(fin);
    } else vis = true;

    const draw = (t) => {
      if (vis) {
        ctx.clearRect(0, 0, fw, fh);
        ctx.fillStyle = '#FFF9EC';
        for (const s of stars) {
          ctx.globalAlpha = 0.28 + Math.abs(Math.sin(t * s.s + s.p)) * 0.72;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (!shoot && t > nextShoot) {
          shoot = { x: fw * (0.15 + Math.random() * 0.5), y: fh * (0.06 + Math.random() * 0.16), vx: 5.2, vy: 2.1, life: 1 };
          nextShoot = t + 4500 + Math.random() * 3500;
        }
        if (shoot) {
          shoot.x += shoot.vx;
          shoot.y += shoot.vy;
          shoot.life -= 0.024;
          if (shoot.life <= 0) shoot = null;
          else {
            const g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 12, shoot.y - shoot.vy * 12);
            g.addColorStop(0, '#FFF8E0');
            g.addColorStop(1, 'transparent');
            ctx.globalAlpha = shoot.life;
            ctx.strokeStyle = g;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(shoot.x, shoot.y);
            ctx.lineTo(shoot.x - shoot.vx * 12, shoot.y - shoot.vy * 12);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
})();
