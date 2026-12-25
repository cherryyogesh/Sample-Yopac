/**
 * Yopac Lab — Real-Time 3D Botanical DNA Double Helix Engine
 * Renders a sunlit, rotating double helix sculpted from dense velvety moss,
 * sprouting botanical leaves, clustered white 5-petal wildflowers, concentric
 * 3D white orbital rings, and floating microscopic dew-ring bokeh.
 */
(function () {
  'use strict';

  const canvas = document.getElementById('dna-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Deterministic PRNG so the moss carpet & flower clusters remain organic & stable
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // Smoothly normalized upper-left sunlit light vector (matches video lighting)
  const LIGHT = { x: -0.60, y: -0.58, z: 0.55 };

  // =========================================================================
  // Procedural High-Resolution Botanical Sprite Atlas (zero CORS, ultra-crisp)
  // =========================================================================

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  // 7 lush moss cushion levels from deep forest crevice -> warm backlit chartreuse
  const MOSS_PALETTES = [
    { core: '#1d3c0b', mid: '#2b5212', hi: '#3f6d1b', edge: '#183309' },
    { core: '#284f10', mid: '#3a6a18', hi: '#548922', edge: '#22420d' },
    { core: '#376615', mid: '#4e8320', hi: '#6ba32c', edge: '#2d5511' },
    { core: '#4a7f1c', mid: '#639b28', hi: '#83bb38', edge: '#3b6a16' },
    { core: '#5d9524', mid: '#78b231', hi: '#9ad044', edge: '#4c801c' },
    { core: '#73ab2d', mid: '#8fc53c', hi: '#b4e156', edge: '#5f9423' },
    { core: '#89bd36', mid: '#a7d64d', hi: '#cde973', edge: '#75a92a' },
  ];

  function createMossSprite(palette, seed) {
    const size = 96;
    const c = makeCanvas(size, size);
    const g = c.getContext('2d');
    const r = mulberry32(seed);
    const cx = size / 2;
    const cy = size / 2;

    // Soft velvety AO base
    const baseGrad = g.createRadialGradient(cx, cy, 4, cx, cy, 40);
    baseGrad.addColorStop(0, palette.core);
    baseGrad.addColorStop(0.62, palette.edge);
    baseGrad.addColorStop(1, 'rgba(30, 58, 12, 0)');
    g.fillStyle = baseGrad;
    g.beginPath();
    g.arc(cx, cy, 40, 0, Math.PI * 2);
    g.fill();

    // Multi-layered fuzzy moss tufts (gives real organic carpet feel)
    for (let i = 0; i < 46; i++) {
      const ang = r() * Math.PI * 2;
      const dist = Math.pow(r(), 0.72) * 28;
      const tx = cx + Math.cos(ang) * dist;
      const ty = cy + Math.sin(ang) * dist;
      const tr = 4.2 + r() * 8.2;

      const grad = g.createRadialGradient(
        tx - tr * 0.28,
        ty - tr * 0.28,
        tr * 0.1,
        tx,
        ty,
        tr
      );
      const tone = r();
      if (tone > 0.62) {
        grad.addColorStop(0, palette.hi);
        grad.addColorStop(0.7, palette.mid);
        grad.addColorStop(1, palette.core);
      } else if (tone > 0.25) {
        grad.addColorStop(0, palette.mid);
        grad.addColorStop(0.75, palette.core);
        grad.addColorStop(1, palette.edge);
      } else {
        grad.addColorStop(0, palette.core);
        grad.addColorStop(1, palette.edge);
      }
      g.fillStyle = grad;
      g.beginPath();
      g.arc(tx, ty, tr, 0, Math.PI * 2);
      g.fill();
    }

    // Fine botanical micro-speckles on top for crisp mossy grain
    for (let i = 0; i < 70; i++) {
      const ang = r() * Math.PI * 2;
      const dist = Math.pow(r(), 0.65) * 32;
      const tx = cx + Math.cos(ang) * dist;
      const ty = cy + Math.sin(ang) * dist;
      const tr = 1.1 + r() * 2.4;
      g.fillStyle = r() > 0.44 ? palette.hi : palette.edge;
      g.globalAlpha = 0.35 + r() * 0.4;
      g.beginPath();
      g.arc(tx, ty, tr, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;

    return c;
  }

  // Ovate botanical leaf sprout (pointing upward along -Y axis from base)
  function createLeafSprite(darkColor, midColor, tipColor, veinColor) {
    const w = 64;
    const h = 96;
    const c = makeCanvas(w, h);
    const g = c.getContext('2d');
    const cx = w / 2;

    // Slight stem / petiole
    g.strokeStyle = darkColor;
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx, 88);
    g.quadraticCurveTo(cx + 2, 78, cx, 70);
    g.stroke();

    // Leaf blade gradient
    const grad = g.createLinearGradient(cx - 18, 72, cx + 16, 12);
    grad.addColorStop(0, darkColor);
    grad.addColorStop(0.48, midColor);
    grad.addColorStop(1, tipColor);

    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(cx, 74);
    g.bezierCurveTo(cx - 24, 58, cx - 26, 28, cx, 10);
    g.bezierCurveTo(cx + 26, 28, cx + 24, 58, cx, 74);
    g.closePath();
    g.fill();

    // Subtle sunlit half sheen
    g.fillStyle = 'rgba(235, 250, 175, 0.2)';
    g.beginPath();
    g.moveTo(cx, 72);
    g.bezierCurveTo(cx - 21, 56, cx - 22, 30, cx, 12);
    g.lineTo(cx, 72);
    g.closePath();
    g.fill();

    // Midrib vein
    g.strokeStyle = veinColor;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(cx, 73);
    g.quadraticCurveTo(cx - 1.5, 44, cx, 16);
    g.stroke();

    // Delicate lateral veins
    g.lineWidth = 1;
    g.globalAlpha = 0.65;
    for (let i = 0; i < 4; i++) {
      const y = 60 - i * 11;
      const span = 12 - i * 1.8;
      g.beginPath();
      g.moveTo(cx, y);
      g.quadraticCurveTo(cx - span * 0.5, y - 3, cx - span, y - 7);
      g.moveTo(cx, y - 2);
      g.quadraticCurveTo(cx + span * 0.5, y - 5, cx + span, y - 9);
      g.stroke();
    }
    g.globalAlpha = 1;

    return c;
  }

  // Crisp 5-petal white wildflower (daisy / jasmine cluster look from video)
  function createFlowerSprite(seed, shade) {
    const size = 80;
    const c = makeCanvas(size, size);
    const g = c.getContext('2d');
    const r = mulberry32(seed);
    const cx = size / 2;
    const cy = size / 2;

    // Very soft drop glow underneath petals so blooms pop cleanly against dark moss
    const halo = g.createRadialGradient(cx, cy, 4, cx, cy, 34);
    halo.addColorStop(0, shade > 0.5 ? 'rgba(255,255,250,0.4)' : 'rgba(18,44,10,0.28)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(cx, cy, 34, 0, Math.PI * 2);
    g.fill();

    const petals = 5;
    const baseAngle = r() * Math.PI * 2;
    const whiteOuter = shade > 0.4 ? '#ffffff' : '#ebf1e2';
    const whiteInner = shade > 0.4 ? '#e3ead8' : '#c8d7b8';

    for (let i = 0; i < petals; i++) {
      const ang = baseAngle + (i / petals) * Math.PI * 2 + (r() - 0.5) * 0.14;
      const len = 18 + r() * 4;
      const wid = 9.5 + r() * 2.2;

      g.save();
      g.translate(cx, cy);
      g.rotate(ang);

      const pGrad = g.createLinearGradient(0, 0, len + 8, 0);
      pGrad.addColorStop(0, whiteInner);
      pGrad.addColorStop(0.55, whiteOuter);
      pGrad.addColorStop(1, '#ffffff');

      g.fillStyle = pGrad;
      g.beginPath();
      g.moveTo(3, 0);
      g.bezierCurveTo(6, -wid, len + 6, -wid * 0.92, len + 10, 0);
      g.bezierCurveTo(len + 6, wid * 0.92, 6, wid, 3, 0);
      g.closePath();
      g.fill();

      // Ultra-soft petal crease
      g.strokeStyle = 'rgba(130, 152, 114, 0.2)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(5, 0);
      g.lineTo(len + 1, 0);
      g.stroke();

      g.restore();
    }

    // Warm golden-olive wildflower stamen center
    const centerGrad = g.createRadialGradient(cx - 1.5, cy - 1.5, 1, cx, cy, 7.8);
    centerGrad.addColorStop(0, '#f3eea0');
    centerGrad.addColorStop(0.55, '#c8cd5d');
    centerGrad.addColorStop(1, '#7c9330');
    g.fillStyle = centerGrad;
    g.beginPath();
    g.arc(cx, cy, 7.4, 0, Math.PI * 2);
    g.fill();

    // Tiny pollen dots
    g.fillStyle = '#fffce0';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + r() * 0.4;
      const d = 2.6 + r() * 1.8;
      g.beginPath();
      g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1.15, 0, Math.PI * 2);
      g.fill();
    }

    return c;
  }

  // Tiny unopened white bud
  function createBudSprite() {
    const size = 32;
    const c = makeCanvas(size, size);
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(13, 12, 2, 16, 16, 12);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.65, '#e8f0d8');
    grad.addColorStop(1, '#9ab868');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(16, 16, 10, 0, Math.PI * 2);
    g.fill();
    return c;
  }

  const mossSprites = MOSS_PALETTES.map((p, idx) => createMossSprite(p, 101 + idx * 97));
  const leafSprites = [
    createLeafSprite('#274f12', '#3d721a', '#639b2b', 'rgba(145, 200, 75, 0.5)'),
    createLeafSprite('#3b6d16', '#5c9724', '#8cc43a', 'rgba(188, 228, 102, 0.58)'),
    createLeafSprite('#538a21', '#7db733', '#b3df56', 'rgba(220, 248, 145, 0.65)'),
    createLeafSprite('#6ea82a', '#96cc41', '#cef07b', 'rgba(244, 255, 198, 0.72)'),
  ];
  const flowerSprites = [
    createFlowerSprite(501, 1.0),
    createFlowerSprite(607, 0.8),
    createFlowerSprite(719, 0.35),
    createFlowerSprite(823, 0.95),
  ];
  const budSprite = createBudSprite();

  // =========================================================================
  // 3D DNA Double Helix Geometry (Dense Organic Moss, Leaves & Blossoms)
  // =========================================================================

  const rand = mulberry32(42071);

  const HELIX = {
    height: 760,
    radius: 108,
    turns: 2.15,
    tubeRadius: 21.5,
    rungRadius: 11.2,
    rungCount: 18,
  };

  // Particle types: 0 = moss tuft, 1 = leaf sprout, 2 = white flower, 3 = bud
  const particles = [];

  function addBackbone(strandIdx, phaseOffset) {
    const steps = 250;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; // 0 = top, 1 = bottom
      const y = (t - 0.5) * HELIX.height;
      const baseAngle = t * HELIX.turns * Math.PI * 2 + phaseOffset;

      // Iconic graceful curved top silhouette matching video frame 00:00
      let rMod = 1;
      let yMod = 0;
      if (t < 0.085) {
        const cap = 1 - t / 0.085;
        rMod = 1 - cap * cap * (strandIdx === 0 ? 0.34 : 0.16);
        yMod = -cap * cap * (strandIdx === 0 ? 8 : 16);
      } else if (t > 0.94) {
        const foot = (t - 0.94) / 0.06;
        rMod = 1 - foot * foot * 0.22;
      }

      // Gentle organic wobble so helix reads sculpted from living vines
      const wobbleR =
        Math.sin(t * 21 + strandIdx * 2.1) * 3.8 + Math.cos(t * 37) * 2.1;
      const rad = HELIX.radius * rMod + wobbleR;

      const cx = Math.cos(baseAngle) * rad;
      const cz = Math.sin(baseAngle) * rad;
      const cy = y + yMod;

      // Slight taper at top cap tip
      const thicknessScale = t < 0.065 ? lerp(0.68, 1, t / 0.065) : 1;

      // Pack 3–5 moss cushions around the cylindrical cross-section of each step
      const ringCount = i % 2 === 0 ? 4 : 3;
      for (let j = 0; j < ringCount; j++) {
        const phi = (j / ringCount) * Math.PI * 2 + t * 13 + rand() * 0.9;
        const radialDist = HELIX.tubeRadius * thicknessScale * (0.48 + rand() * 0.42);

        // Build outward vector orthogonal-ish to helix centerline
        const nx = Math.cos(baseAngle) * Math.cos(phi) - Math.sin(baseAngle) * Math.sin(phi) * 0.35;
        const nz = Math.sin(baseAngle) * Math.cos(phi) + Math.cos(baseAngle) * Math.sin(phi) * 0.35;
        const ny = Math.sin(phi) * 0.9;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        const unx = nx / nLen;
        const uny = ny / nLen;
        const unz = nz / nLen;

        particles.push({
          type: 0,
          x: cx + unx * radialDist,
          y: cy + uny * radialDist,
          z: cz + unz * radialDist,
          nx: unx,
          ny: uny,
          nz: unz,
          size: (25 + rand() * 11) * thicknessScale,
          rot: rand() * Math.PI * 2,
          shadeJitter: (rand() - 0.5) * 0.24,
          t,
          isRung: false,
          seed: Math.floor(rand() * 10000),
        });
      }

      // Delicate micro-leaves & curved sprouts tucked naturally along moss edges
      if (i > 4 && i % 4 === 0 && rand() > 0.2) {
        const outSign = rand() > 0.25 ? 1 : -1;
        const lx = Math.cos(baseAngle) * outSign;
        const lz = Math.sin(baseAngle) * outSign;
        const ly = (rand() - 0.55) * 0.7;
        const lLen = Math.hypot(lx, ly, lz) || 1;
        const ulx = lx / lLen;
        const uly = ly / lLen;
        const ulz = lz / lLen;

        particles.push({
          type: 1,
          x: cx + ulx * (HELIX.tubeRadius * thicknessScale * 0.94),
          y: cy + uly * (HELIX.tubeRadius * thicknessScale * 0.94),
          z: cz + ulz * (HELIX.tubeRadius * thicknessScale * 0.94),
          nx: ulx,
          ny: uly,
          nz: ulz,
          size: (15 + rand() * 11) * (t < 0.09 ? 0.92 : 1),
          tiltBias: (rand() - 0.5) * 1.1,
          swayPhase: rand() * Math.PI * 2,
          shadeJitter: (rand() - 0.5) * 0.2,
          t,
          isRung: false,
        });
      }

      // Lush clusters of bright white 5-petal wildflowers perched on outer moss
      const clusterZone = Math.sin(t * 15.8 + strandIdx * 1.55);
      if (i > 6 && i < steps - 6 && (clusterZone > 0.22 ? rand() > 0.42 : rand() > 0.86)) {
        const bloomCount = clusterZone > 0.45 && rand() > 0.35 ? 2 : 1;
        for (let b = 0; b < bloomCount; b++) {
          const fa = baseAngle + (rand() - 0.5) * 0.72;
          const fyOff = (rand() - 0.5) * 20;
          const fDist = HELIX.tubeRadius * thicknessScale * (1.16 + rand() * 0.28);
          const fnx = Math.cos(fa);
          const fnz = Math.sin(fa);
          const fny = (rand() - 0.5) * 0.75;
          const fLen = Math.hypot(fnx, fny, fnz) || 1;
          particles.push({
            type: rand() > 0.2 ? 2 : 3,
            x: cx + (fnx / fLen) * fDist,
            y: cy + fyOff * 0.65 + (fny / fLen) * fDist * 0.6,
            z: cz + (fnz / fLen) * fDist,
            nx: fnx / fLen,
            ny: fny / fLen,
            nz: fnz / fLen,
            size: (18.5 + rand() * 11.5) * thicknessScale,
            spriteIdx: Math.floor(rand() * flowerSprites.length),
            rot: rand() * Math.PI * 2,
            shadeJitter: (rand() - 0.5) * 0.14,
            t,
            isRung: false,
          });
        }
      }
    }
  }

  function addRungs() {
    for (let r = 0; r < HELIX.rungCount; r++) {
      const t = 0.055 + (r / (HELIX.rungCount - 1)) * 0.895;
      const y = (t - 0.5) * HELIX.height;
      const angleA = t * HELIX.turns * Math.PI * 2;
      const angleB = angleA + Math.PI;

      const radA = HELIX.radius + Math.sin(t * 21) * 3.8 + Math.cos(t * 37) * 2.1;
      const radB = HELIX.radius + Math.sin(t * 21 + 2.1) * 3.8 + Math.cos(t * 37) * 2.1;

      const ax = Math.cos(angleA) * radA;
      const az = Math.sin(angleA) * radA;
      const bx = Math.cos(angleB) * radB;
      const bz = Math.sin(angleB) * radB;

      // Subtle organic arch along each rung
      const archY = (rand() - 0.5) * 12;
      const segments = 28;

      for (let s = 0; s <= segments; s++) {
        const u = s / segments;
        const flare = 1 + Math.pow(Math.abs(u - 0.5) * 2, 2.5) * 0.56;
        const x = lerp(ax, bx, u);
        const z = lerp(az, bz, u);
        const py = y + Math.sin(u * Math.PI) * archY;

        const puffs = s % 2 === 0 ? 2 : 2;
        for (let p = 0; p < puffs; p++) {
          const ang = rand() * Math.PI * 2;
          const offR = HELIX.rungRadius * flare * (0.24 + rand() * 0.36);
          const nx = Math.cos(ang) * 0.55;
          const ny = Math.sin(ang);
          const nz = Math.sin(ang + 1.2) * 0.55;
          const nLen = Math.hypot(nx, ny, nz) || 1;

          particles.push({
            type: 0,
            x: x + (nx / nLen) * offR,
            y: py + (ny / nLen) * offR,
            z: z + (nz / nLen) * offR,
            nx: nx / nLen,
            ny: ny / nLen,
            nz: nz / nLen,
            size: (18.5 + rand() * 7) * flare,
            rot: rand() * Math.PI * 2,
            // Slightly deeper AO inside center junctions
            shadeJitter: -0.04 - (1 - Math.sin(u * Math.PI)) * 0.12 + (rand() - 0.5) * 0.14,
            t,
            isRung: true,
          });
        }

        // Occasional delicate white blossom right on a sunlit rung
        if (u > 0.2 && u < 0.8 && rand() > 0.915) {
          particles.push({
            type: 2,
            x,
            y: py - 7,
            z: z + 7 + (rand() - 0.5) * 6,
            nx: 0,
            ny: -0.6,
            nz: 0.8,
            size: 16 + rand() * 7.5,
            spriteIdx: Math.floor(rand() * flowerSprites.length),
            rot: rand() * Math.PI * 2,
            shadeJitter: 0.08,
            t,
            isRung: true,
          });
        }
      }
    }
  }

  addBackbone(0, 0);
  addBackbone(1, Math.PI);
  addRungs();

  // Floating faint microscopic dew-ring bubbles & sunlit pollen motes (from video)
  const motes = [];
  for (let i = 0; i < 34; i++) {
    motes.push({
      x: (rand() - 0.5) * 1.15,
      y: rand(),
      r: rand() > 0.62 ? 4 + rand() * 8.5 : 1.8 + rand() * 3.2,
      isRing: rand() > 0.55,
      speedY: 0.006 + rand() * 0.012,
      driftAmp: 8 + rand() * 16,
      driftFreq: 0.35 + rand() * 0.6,
      phase: rand() * Math.PI * 2,
      alpha: 0.16 + rand() * 0.3,
    });
  }

  // Orbital rings around the helix (exact editorial motif from video frames 00:00-00:04)
  const ORBIT_NODES = [
    { ring: 0, angle: 0.4, speed: 0.14, size: 3.6 },
    { ring: 0, angle: 3.45, speed: 0.14, size: 2.8 },
    { ring: 1, angle: 1.9, speed: -0.09, size: 3.1 },
    { ring: 1, angle: 5.1, speed: -0.09, size: 2.5 },
  ];

  // =========================================================================
  // Live Camera & Interactive View State
  // =========================================================================

  let width = 0;
  let height = 0;
  let dpr = 1;

  // Target states morph smoothly between auth views (echoes video scroll transition!)
  const VIEW_POSES = {
    signin: { tiltZ: 0.44, tiltX: 0.11, scale: 0.89, offsetX: 0.28, offsetY: 0.65, ringTilt: 0.12 },
    request: { tiltZ: 0.18, tiltX: 0.15, scale: 0.88, offsetX: 0.27, offsetY: 0.57, ringTilt: 0.42 },
    reset: { tiltZ: 0.34, tiltX: 0.05, scale: 0.87, offsetX: 0.27, offsetY: 0.59, ringTilt: 0.28 },
    success: { tiltZ: 0.12, tiltX: 0.12, scale: 0.96, offsetX: 0.29, offsetY: 0.56, ringTilt: 0.06 },
  };

  let currentPose = { ...VIEW_POSES.signin };
  let targetPose = { ...VIEW_POSES.signin };

  let spinAngle = 0.45;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPX = 0;
  let smoothPY = 0;
  let pulseProgress = -1; // > 0 means sunlit verification pulse traveling upward
  let lastTime = performance.now();
  let elapsed = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updatePointer(e) {
    if (!width || !height) return;
    pointerX = (e.clientX / width - 0.5) * 2;
    pointerY = (e.clientY / height - 0.5) * 2;
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', updatePointer, { passive: true });
  resize();

  // Helper to project a 3D point into 2D screen space
  const FOV = 920;

  function project(x, y, z, cosY, sinY, cosX, sinX, cosZ, sinZ, cx, cy, scale) {
    // 1. Rotate around helix Y axis (continuous gentle spin)
    let x1 = x * cosY - z * sinY;
    let z1 = x * sinY + z * cosY;
    let y1 = y;

    // 2. Slight X pitch
    let y2 = y1 * cosX - z1 * sinX;
    let z2 = y1 * sinX + z1 * cosX;
    let x2 = x1;

    // 3. Signature diagonal Z tilt
    let x3 = x2 * cosZ - y2 * sinZ;
    let y3 = x2 * sinZ + y2 * cosZ;
    let z3 = z2;

    const persp = FOV / (FOV + z3 + 120);
    return {
      sx: cx + x3 * scale * persp,
      sy: cy + y3 * scale * persp,
      z: z3,
      persp,
    };
  }

  function rotateNormal(nx, ny, nz, cosY, sinY, cosX, sinX, cosZ, sinZ) {
    const x1 = nx * cosY - nz * sinY;
    const z1 = nx * sinY + nz * cosY;
    const y2 = ny * cosX - z1 * sinX;
    const z2 = ny * sinX + z1 * cosX;
    const x3 = x1 * cosZ - y2 * sinZ;
    const y3 = x1 * sinZ + y2 * cosZ;
    return { x: x3, y: y3, z: z2 };
  }

  // Draw back/front half of tilted concentric editorial white orbital rings
  function drawOrbitalRingHalf(cx, cy, rx, ry, rotZ, frontHalf, alpha, lineWidth) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotZ);
    ctx.beginPath();
    if (frontHalf) {
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI);
    } else {
      ctx.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI * 2);
    }
    ctx.strokeStyle = `rgba(255, 255, 250, ${alpha})`;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
    ctx.restore();
  }

  function drawOrbitNodes(cx, cy, r1, r1y, r2, r2y, ringRot, frontHalf) {
    for (const node of ORBIT_NODES) {
      const a = node.angle + elapsed * node.speed;
      const isFront = Math.sin(a) >= 0;
      if (isFront !== frontHalf) continue;
      const rx = node.ring === 0 ? r1 : r2;
      const ry = node.ring === 0 ? r1y : r2y;
      const lx = Math.cos(a) * rx;
      const ly = Math.sin(a) * ry;
      const c = Math.cos(ringRot);
      const s = Math.sin(ringRot);
      const px = cx + lx * c - ly * s;
      const py = cy + lx * s + ly * c;

      ctx.save();
      ctx.fillStyle = frontHalf ? 'rgba(255, 255, 252, 0.92)' : 'rgba(255, 255, 252, 0.5)';
      ctx.beginPath();
      ctx.arc(px, py, node.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Soft floating microscopic ring bubbles & pollen
  function drawMotes() {
    for (const m of motes) {
      const my = (m.y - elapsed * m.speedY + 10) % 1;
      const mx = m.x + Math.sin(elapsed * m.driftFreq + m.phase) * 0.015;
      const px = width * (0.48 + mx * 0.58) - smoothPX * 10;
      const py = height * my - smoothPY * 8;
      if (px < -20 || px > width + 20) continue;

      ctx.save();
      if (m.isRing) {
        ctx.strokeStyle = `rgba(255, 255, 248, ${m.alpha})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(px, py, m.r, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(255, 255, 242, ${m.alpha * 0.9})`;
        ctx.beginPath();
        ctx.arc(px, py, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Pre-allocated projected draw list to avoid GC churn
  const drawList = new Array(particles.length);

  function render(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    // Smoothly interpolate view pose & pointer parallax
    const ease = 1 - Math.exp(-dt * 4.2);
    currentPose.tiltZ = lerp(currentPose.tiltZ, targetPose.tiltZ, ease);
    currentPose.tiltX = lerp(currentPose.tiltX, targetPose.tiltX, ease);
    currentPose.scale = lerp(currentPose.scale, targetPose.scale, ease);
    currentPose.offsetX = lerp(currentPose.offsetX, targetPose.offsetX, ease);
    currentPose.offsetY = lerp(currentPose.offsetY, targetPose.offsetY, ease);
    currentPose.ringTilt = lerp(currentPose.ringTilt, targetPose.ringTilt, ease);

    smoothPX = lerp(smoothPX, pointerX, 1 - Math.exp(-dt * 3.8));
    smoothPY = lerp(smoothPY, pointerY, 1 - Math.exp(-dt * 3.8));

    if (!reducedMotion) {
      spinAngle += dt * 0.23;
    }

    if (pulseProgress >= 0) {
      pulseProgress += dt * 0.95;
      if (pulseProgress > 1.35) pulseProgress = -1;
    }

    ctx.clearRect(0, 0, width, height);

    // Responsive positioning: keeps left login form bright & airy on desktop,
    // softly recedes into upper-right botanical watermark on narrow phones
    const isNarrow = width <= 820;
    const baseScale = isNarrow
      ? Math.min(width, height) / 760
      : Math.min(width / 1320, height / 760) * 1.12;
    const scale = Math.max(0.55, baseScale * currentPose.scale);

    const cx = isNarrow
      ? width * 0.88 + smoothPX * 4
      : width * currentPose.offsetX - smoothPX * 16;
    const cy = isNarrow
      ? height * 0.28 + smoothPY * 4
      : height * currentPose.offsetY - smoothPY * 12;

    const totalY = spinAngle + smoothPX * 0.24;
    const totalX = currentPose.tiltX + smoothPY * 0.10;
    const totalZ = currentPose.tiltZ + (reducedMotion ? 0 : Math.sin(elapsed * 0.32) * 0.025);

    const cosY = Math.cos(totalY);
    const sinY = Math.sin(totalY);
    const cosX = Math.cos(totalX);
    const sinX = Math.sin(totalX);
    const cosZ = Math.cos(totalZ);
    const sinZ = Math.sin(totalZ);

    // Subtle sunlit halo right behind the helix
    const halo = ctx.createRadialGradient(
      cx + 36 * scale,
      cy - 70 * scale,
      10,
      cx,
      cy,
      360 * scale
    );
    halo.addColorStop(0, 'rgba(255, 255, 236, 0.38)');
    halo.addColorStop(0.5, 'rgba(225, 240, 194, 0.16)');
    halo.addColorStop(1, 'rgba(225, 240, 194, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 360 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Ambient floating microscopic dew rings (behind helix)
    drawMotes();

    // Concentric editorial white orbital rings — BACK halves behind helix
    const ringCX = cx + (isNarrow ? 18 : 54) * scale;
    const ringCY = cy - (isNarrow ? 12 : 42) * scale;
    const r1 = 235 * scale;
    const r1y = r1 * lerp(0.96, 0.56, currentPose.ringTilt);
    const r2 = 278 * scale;
    const r2y = r2 * lerp(0.94, 0.52, currentPose.ringTilt);
    const ringRot = currentPose.tiltZ * 0.25 + smoothPX * 0.04;

    if (!isNarrow) {
      drawOrbitalRingHalf(ringCX, ringCY, r1, r1y, ringRot, false, 0.62, 1.15);
      drawOrbitalRingHalf(ringCX + 14 * scale, ringCY + 8 * scale, r2, r2y, ringRot - 0.12, false, 0.34, 1.0);
      drawOrbitNodes(ringCX, ringCY, r1, r1y, r2, r2y, ringRot, false);
    }

    // Project & light every moss tuft, leaf, flower, and bud
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const proj = project(p.x, p.y, p.z, cosY, sinY, cosX, sinX, cosZ, sinZ, cx, cy, scale);
      const rn = rotateNormal(p.nx, p.ny, p.nz, cosY, sinY, cosX, sinX, cosZ, sinZ);

      // Upper-left directional sunlight + gentle rim depth
      const dot = rn.x * LIGHT.x + rn.y * LIGHT.y + rn.z * LIGHT.z;
      const depthBoost = clamp(((-proj.z) / 145) * 0.5 + 0.5, 0, 1);

      let pulseGlow = 0;
      if (pulseProgress >= 0) {
        const waveCenter = 1 - pulseProgress;
        const dist = Math.abs(p.t - waveCenter);
        if (dist < 0.13) {
          pulseGlow = Math.cos((dist / 0.13) * Math.PI * 0.5);
          pulseGlow *= pulseGlow;
        }
      }

      const shade = clamp(
        0.48 + dot * 0.42 + (depthBoost - 0.5) * 0.34 + p.shadeJitter + pulseGlow * 0.42,
        0,
        1
      );

      drawList[i] = {
        p,
        sx: proj.sx,
        sy: proj.sy,
        z: proj.z,
        persp: proj.persp,
        shade,
        rn,
        pulseGlow,
      };
    }

    // Painter's algorithm: farthest to nearest
    drawList.sort((a, b) => b.z - a.z);

    // Subtle soft translucency when viewed on small screens so login form stays ultra-legible
    ctx.save();
    if (isNarrow) {
      ctx.globalAlpha = 0.72;
    }

    for (let i = 0; i < drawList.length; i++) {
      const item = drawList[i];
      const p = item.p;
      const drawSize = p.size * scale * item.persp;

      // Subtle atmospheric perspective fade for far back strand
      const farFade = clamp(1 - (item.z - 80) / 360, 0.74, 1);
      if (!isNarrow) {
        ctx.globalAlpha = farFade;
      } else {
        ctx.globalAlpha = farFade * 0.34;
      }

      if (p.type === 0) {
        // Dense velvety moss cushion
        const level = Math.min(
          mossSprites.length - 1,
          Math.max(0, Math.floor(item.shade * mossSprites.length))
        );
        const sprite = mossSprites[level];
        ctx.save();
        ctx.translate(item.sx, item.sy);
        ctx.rotate(p.rot);
        ctx.drawImage(sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
        ctx.restore();
      } else if (p.type === 1) {
        // Outward-sprouting botanical leaf with gentle breeze sway
        const level = Math.min(
          leafSprites.length - 1,
          Math.max(0, Math.floor(item.shade * leafSprites.length))
        );
        const sprite = leafSprites[level];
        const breeze = reducedMotion ? 0 : Math.sin(elapsed * 1.1 + p.swayPhase) * 0.08;
        const leafAngle = Math.atan2(item.rn.y, item.rn.x) + Math.PI * 0.5 + p.tiltBias * 0.35 + breeze;
        const lw = drawSize * 0.88;
        const lh = drawSize * 1.32;

        ctx.save();
        ctx.translate(item.sx, item.sy);
        ctx.rotate(leafAngle);
        ctx.drawImage(sprite, -lw * 0.5, -lh * 0.82, lw, lh);
        ctx.restore();
      } else if (p.type === 2) {
        // Clustered crisp white 5-petal wildflower
        const faceAlpha = clamp(0.84 + item.rn.z * 0.2, 0.76, 1);
        ctx.globalAlpha = (isNarrow ? 0.42 : 1) * faceAlpha;
        const sprite =
          item.shade > 0.34 ? flowerSprites[p.spriteIdx] : flowerSprites[1];
        const fSize = drawSize * (1 + item.pulseGlow * 0.16);
        ctx.save();
        ctx.translate(item.sx, item.sy);
        ctx.rotate(p.rot);
        ctx.drawImage(sprite, -fSize * 0.5, -fSize * 0.5, fSize, fSize);
        ctx.restore();
      } else {
        // Tiny pale unopened flower bud
        ctx.drawImage(
          budSprite,
          item.sx - drawSize * 0.32,
          item.sy - drawSize * 0.32,
          drawSize * 0.64,
          drawSize * 0.64
        );
      }

      // Soft luminous glow accent when auth verification wave passes
      if (item.pulseGlow > 0.25 && p.isRung) {
        ctx.globalAlpha = item.pulseGlow * 0.22;
        ctx.fillStyle = '#efffb0';
        ctx.beginPath();
        ctx.arc(item.sx, item.sy, drawSize * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    // Concentric editorial white orbital rings — FRONT halves sweeping gently over helix
    if (!isNarrow) {
      drawOrbitalRingHalf(ringCX, ringCY, r1, r1y, ringRot, true, 0.44, 1.05);
      drawOrbitalRingHalf(ringCX + 14 * scale, ringCY + 8 * scale, r2, r2y, ringRot - 0.12, true, 0.22, 0.9);
      drawOrbitNodes(ringCX, ringCY, r1, r1y, r2, r2y, ringRot, true);
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);

  // Public controller for choreographed view transitions & verification pulse
  window.YopacDNA = {
    setView(name) {
      targetPose = VIEW_POSES[name] || VIEW_POSES.signin;
    },
    triggerPulse() {
      pulseProgress = 0;
    },
  };
})();
