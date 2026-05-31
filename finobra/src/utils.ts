export function initProgressBar(): void {
  const bar = document.getElementById('pbar') as HTMLElement | null;
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    bar.style.width = ((h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100) + '%';
  }, { passive: true });
}

export function initNoiseCanvas(id: string, animated = false): void {
  const canvas = document.getElementById(id) as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d')!;
  let frame = 0;

  function resize(): void {
    canvas!.width = canvas!.offsetWidth || 1200;
    canvas!.height = canvas!.offsetHeight || 800;
  }

  function drawNoise(): void {
    const img = ctx.createImageData(canvas!.width, canvas!.height);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255 | 0;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize);

  if (animated) {
    function drawLoop(): void {
      if (frame++ % 3 === 0) drawNoise();
      requestAnimationFrame(drawLoop);
    }
    drawLoop();
  } else {
    drawNoise();
    let t: ReturnType<typeof setTimeout>;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(() => { resize(); drawNoise(); }, 200);
    });
  }
}

export function initScrollReveal(selector = '.a-up,.a-left,.a-right,.a-scale,.wr'): IntersectionObserver {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('in');
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(selector).forEach(el => io.observe(el));
  return io;
}

export function initKpiCounters(): void {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target as HTMLElement;
      const target = parseFloat(el.dataset['target'] ?? '0');
      const dec = parseInt(el.dataset['dec'] ?? '0');
      const dur = 1800;
      const start = performance.now();

      function tick(now: number): void {
        const p = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - p, 4);
        el.textContent = (target * ease).toFixed(dec);
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target.toFixed(dec);
      }

      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.kpi').forEach(el => io.observe(el));
}
