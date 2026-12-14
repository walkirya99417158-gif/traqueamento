import { CONFETTI_COLORS } from './config';

/**
 * Efeitos de comemoração sem dependências: um canvas temporário por cima da
 * tela (sem capturar cliques) que se remove sozinho ao terminar.
 */

type Kind = 'confetti' | 'stars';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  color: string;
  shape: 'rect' | 'circle' | 'star';
  life: number;
}

let running = false;

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

export function burst(kind: Kind = 'confetti', durationMs = 2600) {
  if (typeof document === 'undefined' || running) return;
  running = true;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: '9999',
  });
  document.body.appendChild(canvas);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth;
  const H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    running = false;
    return;
  }
  ctx.scale(dpr, dpr);

  const gold = ['#D4AF37', '#F5E4B8', '#E8C766'];
  const count = Math.round(Math.min(160, Math.max(70, W / 9)));
  const parts: Particle[] = Array.from({ length: count }, () => {
    const star = kind === 'stars' || Math.random() < 0.18;
    return {
      x: Math.random() * W,
      y: kind === 'stars' ? -20 - Math.random() * H * 0.6 : -20 - Math.random() * H * 0.3,
      vx: (Math.random() - 0.5) * 2.2,
      vy: 2 + Math.random() * 3.2,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
      size: star ? 5 + Math.random() * 6 : 5 + Math.random() * 5,
      color: star
        ? gold[Math.floor(Math.random() * gold.length)]
        : CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      shape: star ? 'star' : Math.random() < 0.5 ? 'rect' : 'circle',
      life: 1,
    };
  });

  const start = performance.now();
  const step = (now: number) => {
    const t = now - start;
    ctx.clearRect(0, 0, W, H);
    const fade = t > durationMs - 700 ? Math.max(0, (durationMs - t) / 700) : 1;
    for (const p of parts) {
      p.x += p.vx + Math.sin((t + p.rot * 1000) / 400) * 0.6;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      else if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else drawStar(ctx, p.size / 1.6);
      ctx.restore();
    }
    if (t < durationMs) requestAnimationFrame(step);
    else {
      canvas.remove();
      running = false;
    }
  };
  requestAnimationFrame(step);
}

/** Som comemorativo curto, gerado no navegador (sem arquivo de áudio). */
export function chime() {
  try {
    const AC: typeof AudioContext | undefined =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ac = new AC();
    const notes = [880, 1108.73, 1318.51, 1760];
    notes.forEach((f, i) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      const t0 = ac.currentTime + i * 0.09;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.12, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
      o.connect(g).connect(ac.destination);
      o.start(t0);
      o.stop(t0 + 0.55);
    });
    setTimeout(() => ac.close().catch(() => {}), 1200);
  } catch {
    /* sem áudio disponível: segue sem som */
  }
}
