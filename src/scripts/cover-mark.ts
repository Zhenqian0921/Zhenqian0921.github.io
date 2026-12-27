// Keep both endpoints in the layout. Only transforms change during scrolling.
const header = document.querySelector<HTMLElement>('.cover-header');
const originBox = document.querySelector<HTMLElement>('.mark-origin');
const mark = document.querySelector<HTMLImageElement>('.flying-mark');
const dock = document.querySelector<HTMLElement>('.mark-dock');
const cover = document.querySelector<HTMLElement>('.cover');

if (header && originBox && mark && dock && cover) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let x = 0, y = 0, scale = 1, distance = 1, frame = 0;
  const smooth = (t: number) => t * t * (3 - 2 * t);

  const render = () => {
    frame = 0;
    const t = Math.min(1, Math.max(0, scrollY / distance));
    // Clear the wordmark horizontally before entering its vertical band.
    const u = reduced.matches ? Number(t >= 0.75) : t;
    const progress = 1 - (1 - u) ** 3;
    const rise = smooth(u ** 2.6);
    const size = 1 + (scale - 1) * progress;
    mark.style.transform = `translate3d(${x * progress}px, ${y * rise}px, 0) scale(${size})`;
    header.style.setProperty('--name-offset', `${76 * smooth(Math.min(1, progress * 2))}px`);
  };

  const measure = () => {
    const start = originBox.getBoundingClientRect();
    const end = dock.getBoundingClientRect();
    const top = start.top + scrollY;
    x = end.left - start.left;
    y = end.top - top;
    scale = end.width / start.width;
    distance = Math.min(cover.offsetHeight * 0.42, 420);
    Object.assign(mark.style, {
      position: 'fixed', top: top + 'px', left: start.left + 'px', width: start.width + 'px',
    });
    render();
  };

  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(cover);
  observer.observe(header);
  window.addEventListener('pageshow', measure);
  reduced.addEventListener('change', render);
  window.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(render);
  }, { passive: true });
}
