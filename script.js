'use strict';

// The supplied originals, in the same visual order as the recording.
const images = [
  { id: 'lady', src: 'lady.jpg', alt: 'Lady Macbeth graphic design', width: 409, height: 1024 },
  { id: 'bio', src: 'bio.jpg', alt: 'Guy de Maupassant biography design', width: 800, height: 2000 },
  { id: 'exam', src: 'exam.png', alt: 'Exam preparation graphic design', width: 537, height: 599 },
  { id: 'eating', src: 'eating-enough.png', alt: 'Eating Enough for Your Body infographic', width: 1535, height: 2304 },
  { id: 'model-cutout', src: 'model-cutout.jpg', alt: 'Architectural model, full apartment overview', width: 2400, height: 1324 },
  { id: 'board', src: 'board.jpg', alt: 'Handmade Trailblazer board game', width: 2622, height: 3100 },
  { id: 'model2', src: 'model2.jpg', alt: 'Architectural model kitchen', width: 3671, height: 1653 },
  { id: 'model3', src: 'model3.jpg', alt: 'Architectural model dining room', width: 4032, height: 1816 },
  { id: 'sketchup-floorplan', src: 'sketchup-floorplan.png', alt: 'SketchUp 3D floor plan', width: 1203, height: 825 },
  { id: 'sketchup-exterior', src: 'sketchup-exterior.png', alt: 'SketchUp exterior model with solar panels', width: 1057, height: 916 },
  { id: 'coast', src: 'coast.jpg', alt: 'Coastal landscape', width: 3840, height: 2160 },
  { id: 'fountain', src: 'fountain.jpg', alt: 'Stone fountain and sculpture', width: 7985, height: 3768 },
  { id: 'bridge', src: 'bridge.jpg', alt: 'Bridge on the river', width: 3459, height: 1732 },
  { id: 'iceberg', src: 'iceberg.jpg', alt: 'Iceberg on the water', width: 4000, height: 1848 },
  { id: 'iceberg2', src: 'iceberg2.jpg', alt: 'Close-up of a blue iceberg', width: 4000, height: 1848 },
  // The uploaded shore file has EXIF orientation 6 and displays as a portrait.
  { id: 'shore', src: 'shore.jpg', alt: 'Rocky ocean shoreline', width: 1848, height: 4000 },
  { id: 'sunset', src: 'sunset.jpg', alt: 'Waterfront sunset', width: 4000, height: 1848 }
];
const byId = new Map(images.map(item => [item.id, item]));
// Everything shown on the home page also appears here: images, videos and the slideshow.
// Items are placed one by one into whichever column is currently shorter, so the
// two columns stay balanced without cropping anything.
const galleryOrder = [
  'shore', 'fountain', 'lady', 'bridge', 'iceberg',
  { type: 'youtube', id: 'C4yd-5yt0YA', title: 'Anhedonia - A short Film' },
  'model-cutout', 'bio', 'coast', 'sketchup-exterior',
  { type: 'slideshow', title: 'The Alley - Brand Assessment' },
  'iceberg2', 'eating', 'model2', 'sunset',
  { type: 'mp4', src: 'the-alley-fuels-waterloo-students.mp4', title: 'The Alley Fuels Waterloo Students', portrait: true },
  'sketchup-floorplan', 'board', 'model3',
  'exam',
  { type: 'youtube', id: 'oR8D3nGUqy0', title: 'Short Documentary' }
];
const gallerySequence = galleryOrder.filter(entry => typeof entry === 'string');

function relativeHeight(entry) {
  if (typeof entry === 'string') { const item = byId.get(entry); return item.height / item.width; }
  if (entry.type === 'slideshow') return 9 / 16 + 0.1;
  return (entry.portrait ? 16 / 9 : 9 / 16) + 0.08;
}

function galleryTile(entry, index) {
  let tile;
  if (typeof entry === 'string') {
    const item = byId.get(entry);
    tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'art gallery-art';
    tile.dataset.image = entry;
    tile.setAttribute('aria-label', `Enlarge ${item.alt}`);
    const img = document.createElement('img');
    img.src = item.src;
    img.alt = item.alt;
    img.width = item.width;
    img.height = item.height;
    img.loading = index < 3 ? 'eager' : 'lazy';
    img.decoding = 'async';
    tile.append(img);
  } else {
    tile = document.createElement('figure');
    tile.className = 'gallery-media';
    if (entry.type === 'slideshow') {
      const source = document.getElementById('alley-slideshow');
      const show = source.cloneNode(true);
      show.removeAttribute('id');
      const dots = document.createElement('div');
      dots.className = 'slide-dots';
      tile.append(show, dots);
    } else {
      const shell = document.createElement('div');
      shell.className = 'gallery-video-shell' + (entry.portrait ? ' gallery-video-shell--portrait' : '');
      if (entry.type === 'youtube') {
        const frame = document.createElement('iframe');
        frame.src = `https://www.youtube-nocookie.com/embed/${entry.id}?rel=0`;
        frame.title = `${entry.title} — Video Design by Keziah Ramessar`;
        frame.loading = 'lazy';
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        frame.allowFullscreen = true;
        shell.append(frame);
      } else {
        const video = document.createElement('video');
        video.controls = true;
        video.playsInline = true;
        video.preload = 'metadata';
        video.src = entry.src;
        video.setAttribute('aria-label', entry.title);
        shell.append(video);
      }
      tile.append(shell);
    }
    const caption = document.createElement('figcaption');
    caption.textContent = entry.title;
    tile.append(caption);
  }
  tile.classList.add('scroll-reveal');
  tile.style.setProperty('--reveal-delay', `${(index % 3) * 55}ms`);
  return tile;
}

const galleryColumns = document.getElementById('gallery-columns');
const columns = ['left', 'right'].map(side => {
  const column = document.createElement('div');
  column.className = `gallery-column gallery-column--${side}`;
  galleryColumns.append(column);
  return { el: column, height: side === 'left' ? 0.06 : 0 };
});
galleryOrder.forEach((entry, index) => {
  const target = columns[0].height <= columns[1].height ? columns[0] : columns[1];
  target.el.append(galleryTile(entry, index));
  target.height += relativeHeight(entry) + 0.085;
});

// Accessible page links. Keep URL hashes so pages are bookmarkable.
const pages = ['home','gallery','contact'];
let revealObserver;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function setupReveals() {
  if (reduceMotion || !('IntersectionObserver' in window)) return;
  document.body.classList.add('motion-ready');
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -35px 0px', threshold: 0.08 });
  document.querySelectorAll('.scroll-reveal').forEach(el => revealObserver.observe(el));
}

function navigate() {
  const requested = location.hash.replace('#','');
  const page = pages.includes(requested) ? requested : 'home';
  document.querySelectorAll('.page').forEach(section => {
    section.hidden = section.id !== page;
  });
  document.querySelectorAll('.site-header nav a').forEach(link => {
    const active = link.dataset.page === page;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  window.scrollTo({ top: 0, behavior: 'instant' });
  // Recheck observed elements since hidden pages do not intersect the viewport.
  if (revealObserver) {
    document.querySelectorAll(`#${page} .scroll-reveal:not(.is-visible)`)
      .forEach(el => revealObserver.observe(el));
  }
  updateProgress();
}

function updateProgress() {
  const doc = document.documentElement;
  const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
  document.getElementById('scroll-progress').style.transform = `scaleX(${progress})`;
}
window.addEventListener('hashchange', navigate);
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress, { passive: true });
setupReveals();
navigate();

// Modal image viewer: gallery browsing follows the recording's image order.
const lightbox = document.getElementById('lightbox');
const largeImage = document.getElementById('lightbox-image');
const lightboxCount = document.getElementById('lightbox-count');
const lightboxCaption = document.getElementById('lightbox-caption');
let viewingList = gallerySequence;
let currentIndex = 0;
let lastFocused = null;

function updateImage() {
  const id = viewingList[currentIndex];
  const item = byId.get(id);
  if (!item) return;
  largeImage.src = item.src;
  largeImage.alt = item.alt;
  lightboxCaption.textContent = item.alt;
  lightboxCount.textContent = `${currentIndex + 1} / ${viewingList.length}`;
}
function openImage(id, button) {
  if (!byId.has(id)) return;
  lastFocused = button;
  const isGallery = !document.getElementById('gallery').hidden;
  viewingList = isGallery ? gallerySequence : images.map(x => x.id);
  currentIndex = viewingList.indexOf(id);
  updateImage();
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
  document.getElementById('lightbox-close').focus();
}
function closeImage() {
  lightbox.hidden = true;
  document.body.style.overflow = '';
  largeImage.removeAttribute('src');
  if (lastFocused?.isConnected) lastFocused.focus();
}
function moveImage(step) {
  currentIndex = (currentIndex + step + viewingList.length) % viewingList.length;
  updateImage();
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-image]');
  if (button) openImage(button.dataset.image, button);
});
document.getElementById('lightbox-close').addEventListener('click', closeImage);
document.getElementById('lightbox-prev').addEventListener('click', () => moveImage(-1));
document.getElementById('lightbox-next').addEventListener('click', () => moveImage(1));
lightbox.addEventListener('click', event => { if (event.target === lightbox) closeImage(); });
let touchStart = null;
lightbox.addEventListener('touchstart', event => { touchStart = event.touches[0]?.clientX ?? null; }, { passive: true });
lightbox.addEventListener('touchend', event => {
  if (touchStart === null) return;
  const distance = (event.changedTouches[0]?.clientX ?? touchStart) - touchStart;
  if (Math.abs(distance) > 55) moveImage(distance > 0 ? -1 : 1);
  touchStart = null;
}, { passive: true });
document.addEventListener('keydown', event => {
  if (lightbox.hidden) return;
  if (event.key === 'Escape') closeImage();
  if (event.key === 'ArrowRight') moveImage(1);
  if (event.key === 'ArrowLeft') moveImage(-1);
  if (event.key === 'Tab') {
    const actions = [...lightbox.querySelectorAll('button')];
    const first = actions[0], last = actions[actions.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});

// Slideshow: arrows on hover/focus, dots, keyboard arrows and swipe.
document.querySelectorAll('.slideshow').forEach(show => {
  const track = show.querySelector('.slideshow-track');
  const slides = [...track.children];
  const counter = show.querySelector('.slide-counter');
  const dots = show.parentElement.querySelector('.slide-dots');
  let index = 0;
  const dotButtons = slides.map((slide, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => go(i));
    dots?.append(dot);
    return dot;
  });
  function go(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(${-index * 100}%)`;
    counter.textContent = `${index + 1} / ${slides.length}`;
    slides.forEach((slide, n) => {
      const current = n === index;
      slide.setAttribute('aria-hidden', current ? 'false' : 'true');
      slide.querySelectorAll('a').forEach(link => { link.tabIndex = current ? 0 : -1; });
    });
    dotButtons.forEach((dot, n) => dot.setAttribute('aria-current', n === index ? 'true' : 'false'));
    // Warm up the next slide so it is ready when clicked.
    const nextImage = slides[(index + 1) % slides.length].querySelector('img');
    if (nextImage) nextImage.loading = 'eager';
  }
  show.querySelector('.slide-prev').addEventListener('click', () => go(index - 1));
  show.querySelector('.slide-next').addEventListener('click', () => go(index + 1));
  show.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') { event.preventDefault(); go(index + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(index - 1); }
  });
  let startX = null;
  show.addEventListener('touchstart', event => { startX = event.touches[0]?.clientX ?? null; }, { passive: true });
  show.addEventListener('touchend', event => {
    if (startX === null) return;
    const distance = (event.changedTouches[0]?.clientX ?? startX) - startX;
    if (Math.abs(distance) > 45) go(index + (distance > 0 ? -1 : 1));
    startX = null;
  }, { passive: true });
  go(0);
});

// A static portfolio has no mail server; launch a pre-addressed message instead.
document.getElementById('contact-form').addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(event.currentTarget);
  const name = `${fields.get('firstName')} ${fields.get('lastName')}`.trim();
  const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
  const message = encodeURIComponent(`Name: ${name}\nEmail: ${fields.get('email')}\n\n${fields.get('message')}`);
  document.getElementById('form-note').textContent = 'Opening your email application with the message ready to send.';
  window.location.href = `mailto:keziah.ramessar@gmail.com?subject=${subject}&body=${message}`;
});
