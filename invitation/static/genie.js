// A lightweight vector mesh. The stock and its inset rules share one deformation field.
export const defaults = {
  enabled: true, intensity: 0.105, maximumPinch: 0.16, velocitySensitivity: 1,
  curvature: 8, origin: 0.5, directionalInfluence: 0.24, stiffness: 175,
  damping: 23, mass: 0.8, recoveryMs: 55, mobileIntensityMultiplier: 0.62
};
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export function paperOutline(amount, inset, cfg = defaults, steps = 1) {
  const middle = cfg.origin + Math.sign(amount) * cfg.directionalInfluence;
  const point = (x, y) => {
    const pull = Math.abs(amount) * Math.exp(-cfg.curvature * (y / 600 - middle) ** 2);
    return [(500 + (x - 500) * (1 - 2 * pull)).toFixed(2), y.toFixed(2)].join(' ');
  };
  const radius = 56 - inset;
  const left = inset, right = 1000 - inset, top = inset, bottom = 600 - inset;
  const path = [
    'M' + point(left + radius, top), 'L' + point(right - radius, top),
    'Q' + point(right, top) + ' ' + point(right, top + radius)
  ];
  const leftEdge = [];
  for (let i = 1; i <= steps; i++) {
    const y = top + radius + (bottom - top - 2 * radius) * i / steps;
    path.push('L' + point(right, y));
    leftEdge.push('L' + point(left, bottom + top - y));
  }
  path.push('Q' + point(right, bottom) + ' ' + point(right - radius, bottom),
    'L' + point(left + radius, bottom),
    'Q' + point(left, bottom) + ' ' + point(left, bottom - radius),
    ...leftEdge, 'Q' + point(left, top) + ' ' + point(left + radius, top), 'Z');
  return path.join(' ');
}

export function initGenie(options = {}) {
  const cfg = {...defaults, ...options};
  if (!cfg.enabled || !window.IntersectionObserver || !window.SVGElement) return;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const panels = [...document.querySelectorAll('.genie')];
  const visible = new Set();
  const small = matchMedia('(max-width: 650px)');
  const steps = small.matches ? 16 : 26;
  let frame = 0, previous = 0, lastY = scrollY, filtered = 0, x = 0, speed = 0, dropped = 0, limited = false;
  function paint(list, amount) {
    for (const svg of list) {
      for (const path of svg.children) {
        path.setAttribute('d', paperOutline(amount, Number(path.dataset.inset), cfg, steps));
      }
    }
  }
  function reset() {
    cancelAnimationFrame(frame);
    frame = previous = filtered = x = speed = 0;
    lastY = scrollY;
    paint(panels, 0);
  }
  function step(now) {
    const elapsed = Math.max(1, now - previous);
    dropped = elapsed > 48 ? dropped + 1 : 0;
    if (dropped >= 6) { limited = true; reset(); return; }
    const dt = Math.min(elapsed, 50) / 1000;
    const raw = clamp((scrollY - lastY) / elapsed, -5, 5);
    filtered += (raw - filtered) * (1 - Math.exp(-elapsed / cfg.recoveryMs));
    previous = now;
    lastY = scrollY;
    const scale = small.matches ? cfg.mobileIntensityMultiplier : 1;
    const target = clamp(filtered * cfg.velocitySensitivity * cfg.intensity * scale, -cfg.maximumPinch, cfg.maximumPinch);
    // Small substeps keep the damped spring stable across display refresh rates.
    const count = Math.ceil(dt * 180);
    const h = dt / count;
    for (let i = 0; i < count; i++) {
      speed += ((target - x) * cfg.stiffness - speed * cfg.damping) * h / cfg.mass;
      x += speed * h;
    }
    if (Math.abs(x) + Math.abs(speed) + Math.abs(filtered) < 0.0008 || !visible.size) {
      reset(); return;
    }
    paint(visible, clamp(x, -cfg.maximumPinch, cfg.maximumPinch));
    frame = requestAnimationFrame(step);
  }
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) visible.add(target);
      else { visible.delete(target); paint([target], 0); }
    }
  });
  panels.forEach(p => observer.observe(p));
  addEventListener('scroll', () => {
    if (media.matches || limited || !visible.size || document.hidden) { lastY = scrollY; return; }
    if (!frame) {
      previous = performance.now() - 16.7;
      frame = requestAnimationFrame(step);
    }
  }, {passive:true});
  media.addEventListener('change', reset);
  document.addEventListener('visibilitychange', reset);
}
