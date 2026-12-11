import { projects } from './project-data.js';

function orderProjects(list) {
  const cards = [...list.children].map(card => ({
    card,
    projectId: new URL(card.firstElementChild.href).searchParams.get('project'),
  }));
  for (const { id } of projects) {
    list.append(...cards.filter(item => item.projectId === id).map(item => item.card));
  }
}

export function initProjectCarousel(reducedMotion) {
  const track = document.getElementById('work-track');
  const carousel = track.closest('.work-carousel');
  const controls = carousel.querySelector('.work-arrows');
  const previous = controls.querySelector('[data-project-step="-1"]');
  const next = controls.querySelector('[data-project-step="1"]');
  const autoplay = document.getElementById('work-autoplay');
  const position = document.getElementById('work-position');
  orderProjects(track);
  orderProjects(document.querySelector('.work-index ul'));

  const cards = [...track.children];
  if (cards.length < 2) return;

  // Repeated cards give both ends the same neighbors while the scroll position wraps.
  function copies() {
    return cards.map(card => {
      const copy = card.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      for (const control of copy.querySelectorAll('a, button')) control.tabIndex = -1;
      return copy;
    });
  }

  const after = copies();
  track.prepend(...copies());
  track.append(...after);
  track.dataset.loop = '';
  const scoringCards = track.querySelectorAll('[data-scoring-card]');
  const scoringIndex = document.querySelector('.work-index a[href*="assembly=scoring"]');
  for (const card of scoringCards) card.querySelector('.work-versions').hidden = false;
  track.addEventListener('click', event => {
    const button = event.target.closest('[data-scoring-version]');
    if (!button) return;
    const { scoringVersion } = button.dataset;
    for (const card of scoringCards) {
      for (const image of card.querySelectorAll('[data-scoring-image]')) {
        image.hidden = image.dataset.scoringImage !== scoringVersion;
      }
      for (const option of card.querySelectorAll('[data-scoring-version]')) {
        option.setAttribute('aria-pressed', String(option.dataset.scoringVersion === scoringVersion));
      }
    }
    for (const link of [...Array.from(scoringCards, card => card.firstElementChild), scoringIndex]) {
      const url = new URL(link.href);
      url.searchParams.set('version', scoringVersion);
      link.href = url.href;
    }
  });


  const start = () => cards[0].offsetLeft - track.firstElementChild.offsetLeft;
  const cycle = () => after[0].offsetLeft - cards[0].offsetLeft;
  const step = () => cycle() / cards.length;
  const wrap = index => ((index % cards.length) + cards.length) % cards.length;
  const current = () => Math.round((track.scrollLeft - start()) / step());

  let autoplayScrolling = false;
  const highlightedCard = '.work-card:is(:hover, :has(:focus-visible))';

  function moveTo(index, instant = false) {
    autoplayScrolling = false;
    track.scrollTo({
      left: start() + step() * index,
      behavior: instant || reducedMotion.matches ? 'instant' : 'smooth',
    });
  }

  function updatePosition() {
    const number = wrap(current()) + 1;
    const label = `${String(number).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
    if (position.textContent !== label) position.textContent = label;
  }

  function scrollFree(offset, length) {
    track.scrollTo({ left: start() + ((offset % length) + length) % length, behavior: 'instant' });
  }

  function centerLoop() {
    autoplayScrolling = false;
    if (track.hasAttribute('data-dragging')) return;
    const offset = track.scrollLeft - start();
    const length = cycle();
    if (track.hasAttribute('data-free-scroll')) {
      if (offset < -2 || offset >= length) scrollFree(offset, length);
    } else if (offset < -2 || offset >= length - 2) {
      moveTo(wrap(current()), true);
    }
    updatePosition();
  }

  let paused = false;
  let touching = false;
  let pointer;
  let suppressClick = false;
  let timer;

  function syncAutoplay() {
    const enabled = !paused && !reducedMotion.matches;
    autoplay.hidden = reducedMotion.matches;
    autoplay.textContent = paused ? 'Play' : 'Pause';
    autoplay.setAttribute('aria-label', paused ? 'Play project carousel' : 'Pause project carousel');
    position.setAttribute('aria-live', enabled ? 'off' : 'polite');
  }

  autoplay.addEventListener('click', () => {
    paused = !paused;
    syncAutoplay();
  });
  function stopAutoplayScroll() {
    if (autoplayScrolling && track.querySelector(highlightedCard)) moveTo(current(), true);
  }
  track.addEventListener('pointerover', stopAutoplayScroll);
  track.addEventListener('focusin', stopAutoplayScroll);

  let visible = false;
  function scheduleAutoplay(delay = 1500) {
    clearTimeout(timer);
    if (!visible) return;
    timer = setTimeout(() => {
      scheduleAutoplay();
      if (paused || touching || pointer || document.hidden || reducedMotion.matches) return;
      if (track.querySelector(highlightedCard)) return;
      if (track.matches(':focus-visible') || carousel.querySelector('a:focus-visible, button:focus-visible')) return;
      moveTo(current() + 1);
      autoplayScrolling = true;
    }, delay);
  }

  track.addEventListener('pointerout', event => {
    if (event.pointerType === 'touch' || !event.target.closest('.work-card')) return;
    const nextCard = event.relatedTarget instanceof Element && event.relatedTarget.closest('.work-card');
    if (nextCard && track.contains(nextCard)) return;
    scheduleAutoplay(500);
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    scheduleAutoplay();
  }).observe(track);

  track.addEventListener('touchstart', () => {
    touching = true;
    delete track.dataset.freeScroll;
  }, { passive: true });
  track.addEventListener('touchend', event => { touching = event.touches.length > 0; }, { passive: true });
  track.addEventListener('touchcancel', () => { touching = false; }, { passive: true });
  track.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.pointerType !== 'mouse' || event.button !== 0) return;
    if (event.target.closest('button')) return;
    pointer = { id: event.pointerId, x: event.clientX, dragging: false };
  });
  track.addEventListener('dragstart', event => event.preventDefault());
  window.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    const distance = pointer.x - event.clientX;
    if (!pointer.dragging) {
      if (Math.abs(distance) < 5) return;
      pointer.dragging = true;
      autoplayScrolling = false;
      track.dataset.freeScroll = '';
      track.dataset.dragging = '';
      track.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
    scrollFree(track.scrollLeft + distance - start(), cycle());
    pointer.x = event.clientX;
  });
  function endDrag(event) {
    if (pointer?.id !== event.pointerId) return;
    if (pointer.dragging) {
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
      delete track.dataset.dragging;
    }
    pointer = undefined;
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  track.addEventListener('lostpointercapture', endDrag);
  track.addEventListener('click', event => {
    if (!suppressClick || event.detail === 0) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, { capture: true });
  previous.addEventListener('click', () => moveTo(current() - 1));
  next.addEventListener('click', () => moveTo(current() + 1));
  track.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') moveTo(0);
    else if (event.key === 'End') moveTo(cards.length - 1);
    else moveTo(current() + (event.key === 'ArrowLeft' ? -1 : 1));
  });

  let scrollTimeout;
  track.addEventListener('scroll', () => {
    stopAutoplayScroll();
    updatePosition();
    if (!('onscrollend' in track)) {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(centerLoop, 120);
    }
  }, { passive: true });
  track.addEventListener('scrollend', centerLoop);
  new ResizeObserver(updatePosition).observe(track);
  reducedMotion.addEventListener('change', syncAutoplay);

  controls.hidden = false;
  moveTo(0, true);
  updatePosition();
  syncAutoplay();
}
