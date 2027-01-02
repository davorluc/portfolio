const crt = document.querySelector<HTMLElement>('.project-screen')!;
const tuner = crt.querySelector<HTMLButtonElement>('.tuner')!;
const picture = crt.querySelector<HTMLElement>('.picture')!;
const video = picture.querySelector('video')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scenes = ['dunes', 'library', 'settlement', 'hydra-storm', 'firewatch'];
let next = 0;
let timer: number;

function idle() {
  clearTimeout(timer);
  video.pause();
  delete crt.dataset.signal;
  if (document.hidden || reduced.matches) return;
  timer = window.setTimeout(() => {
    tune(scenes[Math.floor(Math.random() * scenes.length)], 'drift');
  }, 6000 + Math.random() * 6000);
}

function tune(scene: string, mode: 'drift' | 'preview' | 'manual') {
  clearTimeout(timer);
  video.pause();
  video.hidden = true;
  picture.style.backgroundImage = `url('/media/${scene}-poster.webp')`;
  crt.dataset.signal = mode;
  // Leave the still visible until playback actually starts, or if it fails.
  if (mode !== 'drift' && !reduced.matches) {
    const clip = scene === 'firewatch' ? 'firewatch-idle' : scene;
    video.src = `/media/${clip}-silent.mp4`;
    video.muted = true;
    video.play().catch(() => {});
  }
  if (mode !== 'preview') timer = window.setTimeout(idle, mode === 'drift' ? 1100 : 2400);
}

video.addEventListener('playing', () => { video.hidden = false; });
tuner.hidden = false;
tuner.addEventListener('click', () => {
  tune(scenes[next], 'manual');
  next = (next + 1) % scenes.length;
});
crt.querySelectorAll<HTMLAnchorElement>('.recovery-links a').forEach(link => {
  const preview = () => tune(link.hash === '#work' ? 'library' : 'dunes', 'preview');
  const leave = () => {
    if (crt.dataset.signal === 'preview' && !link.matches(':hover, :focus-visible')) idle();
  };
  link.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') preview(); });
  link.addEventListener('pointerleave', leave);
  link.addEventListener('focus', () => { if (link.matches(':focus-visible')) preview(); });
  link.addEventListener('blur', leave);
});
reduced.addEventListener('change', idle);
document.addEventListener('visibilitychange', idle);
idle();
