import { assemblySlots, projects, projectView } from './project-data.js';
import { getModelUrl, getPreviewUrl } from './model-files.js';
import { formatInlineText } from './inline-text.js';
import { ScrambleText } from './scramble.js';
import { bindSpaceMouse } from './space-mouse.js';

const byId = id => document.getElementById(id);
const list = byId('project-list');
const projectIndex = byId('project-picker');
const indexToggle = byId('project-index-toggle');
const specs = byId('specs');
const details = byId('project-details');
const title = byId('stage-project-name');
const mediaLabel = document.querySelector('.stage-media-label');
const projectExtras = byId('project-qa');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const versions = byId('versions');
const stage = byId('stage');
const canvas = byId('three-stage');
const status = byId('stage-status');
const badge = byId('model-badge');
const reset = byId('reset-view');
const clear = byId('clear-focus');
const popup = byId('assembly-popup');
const popupContent = byId('assembly-content');
const markers = byId('hotspots');
const contributionControls = new Map();
const inlinePoseControls = new Map();
const positionLabels = { stow: 'Stow', score: 'Score', intake: 'Intake' };

let project;
let version;
let view;
let slots;
let demo;
const assemblyStates = new Map();
const scoreTargets = new Map();
const loadingStates = new Map();
let pinnedId;
let isolatedId;
let previewId;
let controlPreview = false;
let viewerReady = false;
let popupTrigger;
let viewer;
let lifecycle = 0;

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function button(label, className) {
  const node = element('button', className, label);
  node.type = 'button';
  return node;
}

function setStatus(message, loading = false) {
  status.textContent = message;
  status.toggleAttribute('data-loading', loading);
  status.hidden = !message;
}

function statList(stats) {
  const terms = element('dl', 'stat-list');
  for (const [label, value] of stats) {
    const row = element('div');
    row.append(element('dt', '', label), element('dd', '', value));
    terms.append(row);
  }
  return terms;
}

function updateFocus() {
  const active = isolatedId ?? (controlPreview ? previewId : pinnedId ?? previewId) ?? '';
  const mode = isolatedId ? 'isolated' : controlPreview ? 'preview' : pinnedId ? 'pinned' : previewId ? 'preview' : 'all';
  if (stage.dataset.focus !== mode || stage.dataset.assembly !== active) {
    stage.dataset.focus = mode;
    stage.dataset.assembly = active;
    viewer?.setFocus(active || null, Boolean(isolatedId));
  }
  clear.hidden = !isolatedId && !pinnedId;
  for (const [id, node] of contributionControls) {
    node.classList.toggle('is-active', id === active);
    node.setAttribute('aria-expanded', String(id === isolatedId));
  }
  for (const node of markers.children) {
    const stateAttribute = node.hasAttribute('aria-pressed') ? 'aria-pressed' : 'aria-expanded';
    node.setAttribute(stateAttribute, String(node.dataset.id === isolatedId));
  }
}

function preview(id, fromControl = false) {
  if (previewId === id && controlPreview === fromControl) return;
  previewId = id;
  controlPreview = fromControl;
  updateFocus();
}

function pin(id) {
  if (isolatedId) return;
  pinnedId = pinnedId === id ? null : id;
  preview(null);
  updateFocus();
}

function bindAssemblyControl(node, slot) {
  const { id } = slot;
  if (slot.showStats === false) {
    node.setAttribute('aria-pressed', String(id === isolatedId));
  } else {
    node.setAttribute('aria-controls', 'assembly-popup');
    node.setAttribute('aria-expanded', String(id === isolatedId));
  }
  node.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') preview(id, true);
  });
  node.addEventListener('pointerleave', () => preview(null));
  node.addEventListener('focus', () => preview(id, true));
  node.addEventListener('blur', () => preview(null));
  node.addEventListener('click', () => activateAssembly(slot, node));
}

function updateMarkers(points) {
  for (const node of [...markers.children]) {
    if (!points.has(node.dataset.id)) {
      if (popupTrigger === node) popupTrigger = byId('reset-view');
      node.remove();
    }
  }
  const placed = [];
  for (const [id, { x, y }] of points) {
    const slot = slots.find(candidate => candidate.id === id);
    let node = [...markers.children].find(marker => marker.dataset.id === id);
    if (!node) {
      node = button('+', 'hotspot');
      node.dataset.id = id;
      const label = slot.showStats === false ? `Isolate ${slot.name.toLowerCase()}` : `${slot.name} assembly stats`;
      node.setAttribute('aria-label', label);
      bindAssemblyControl(node, slot);
      markers.append(node);
    }
    let offset = 0;
    for (const point of placed) {
      if (Math.abs(point.x - x) < 44 && Math.abs(point.y - (y + offset)) < 44) offset += 44;
    }
    const adjustedY = Math.min(markers.clientHeight - 25, y + offset);
    placed.push({ x, y: adjustedY });
    node.style.left = `${x}px`;
    node.style.top = `${adjustedY}px`;
  }
}

function stateFor(slot) {
  return assemblyStates.get(slot.id) ?? Object.keys(slot.states)[0];
}

function stateLabel(slot, state) {
  if (slot.scoringTargets) {
    const [piece, position, target] = state.split('-');
    const gamePiece = piece === 'coral' ? 'Coral' : 'Algae';
    return target ? `${gamePiece} · ${slot.scoringTargets[piece][target]}` : `${gamePiece} · ${positionLabels[position]}`;
  }
  return slot.stateLabels?.[state] ?? state[0].toUpperCase() + state.slice(1);
}

function modelSelection(slot) {
  if (!slot.states) {
    const url = getModelUrl(view.directory, slot.file);
    return { url: url ?? (slot.fallbackFile ? getModelUrl(view.directory, slot.fallbackFile) : null) };
  }
  const state = stateFor(slot);
  const preferred = getModelUrl(view.directory, slot.states[state]);
  if (preferred) return { url: preferred, shownState: state };
  const alternatives = Object.keys(slot.states);
  if (slot.scoringTargets) {
    const [piece] = state.split('-');
    alternatives.unshift(`${piece}-stow`);
  }
  for (const key of new Set(alternatives)) {
    if (key === state) continue;
    const alternate = getModelUrl(view.directory, slot.states[key]);
    if (alternate) return { url: alternate, shownState: key };
  }
  return { url: slot.fallbackFile ? getModelUrl(view.directory, slot.fallbackFile) : null, shownState: null };
}

function navigate(nextProject, nextVersion) {
  const url = new URL(location.href);
  url.searchParams.set('project', nextProject.id);
  url.searchParams.delete('assembly');
  if (nextVersion) url.searchParams.set('version', nextVersion);
  else url.searchParams.delete('version');
  if (nextProject !== project) {
    url.hash = '';
    window.scrollTo(0, 0);
  }
  history.pushState({}, '', url);
  void select(nextProject, nextVersion);
}

function renderNavigation() {
  for (const link of list.querySelectorAll('a')) {
    if (link.dataset.id === project.id) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  title.textContent = view.title;
  versions.hidden = !project.versions;
  versions.setAttribute('aria-label', project.versionLabel ?? 'Robot version');
  versions.replaceChildren();
  for (const [key, option] of Object.entries(project.versions ?? {})) {
    const control = button(key.toUpperCase());
    control.title = option.label;
    control.setAttribute('aria-label', `${key.toUpperCase()} ${option.label.replace(/ V[12]$/, '')}`);
    control.setAttribute('aria-pressed', String(key === version));
    control.addEventListener('click', () => {
      if (key === version) return;
      navigate(project, key);
      versions.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
    });
    versions.append(control);
  }
}

function section(heading) {
  const container = element('section', 'spec-section');
  container.append(element('h2', '', heading));
  details.append(container);
  return container;
}

function renderSpecs() {
  contributionControls.clear();
  inlinePoseControls.clear();
  details.replaceChildren();
  specs.scrollTop = 0;

  const intro = element('header', 'spec-section project-summary-intro');
  intro.append(
    element('h2', '', view.summaryTitle ?? view.title),
    element('p', '', view.summaryRole ?? view.category),
  );
  details.append(intro);

  const description = section('Description');
  description.classList.add('spec-description');
  description.append(formatInlineText(element('p', 'summary-description'), view.description ?? view.category));

  if (view.contributions?.length) {
    const contributions = section('My contributions');
    contributions.classList.add('spec-contributions');
    contributions.classList.toggle('spec-contributions-divider', Boolean(view.summaryTitle));
    const items = element('ul', 'contributions');
    for (const part of view.contributions) {
      const item = element('li');
      const control = button('', 'contribution');
      control.append(element('span', '', part.name));
      if (part.detail) control.append(element('span', '', part.detail));
      bindAssemblyControl(control, part);
      contributionControls.set(part.id, control);
      item.append(control);
      if (part.states) {
        const poses = element('div', 'inline-poses');
        inlinePoseControls.set(part.id, poses);
        updateInlinePoses(part);
        item.append(poses);
      }
      items.append(item);
    }
    contributions.append(items);
  }

  if (view.awards?.length) {
    const awards = element('ul', 'summary-awards');
    for (const award of view.awards) awards.append(formatInlineText(element('li'), award));
    section('Awards').append(awards);
  }

  if (view.tools?.length) {
    const tools = element('ul', 'summary-terms');
    for (const tool of view.tools) tools.append(element('li', '', tool));
    const toolsSection = section('Tools');
    toolsSection.classList.add('summary-tools');
    toolsSection.append(tools);
  }

  if (view.tags?.length) {
    const tags = element('ul', 'spec-section summary-terms summary-tags');
    for (const tag of view.tags) {
      if (!view.hiddenTags?.includes(tag)) tags.append(element('li', '', tag));
    }
    details.append(tags);
  }
}

function youtubePlayer(youtube) {
  const player = element('iframe');
  const src = new URL(`https://www.youtube-nocookie.com/embed/${youtube.id}`);
  if (youtube.start != null) src.searchParams.set('start', youtube.start);
  player.src = src.href;
  player.title = youtube.title;
  player.loading = 'lazy';
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  player.allowFullscreen = true;
  return player;
}

function visibleMediaBounds(media) {
  const { left, width, height } = media.getBoundingClientRect();
  const sourceWidth = media.videoWidth || media.naturalWidth || width;
  const sourceHeight = media.videoHeight || media.naturalHeight || height;
  const scale = sourceWidth && sourceHeight ? Math.min(width / sourceWidth, height / sourceHeight) : 0;
  return { left: left + (width - sourceWidth * scale) / 2, height: sourceHeight * scale };
}

function fitQuestionAnswer(question) {
  const [, answer, figure] = question.children;
  answer.style.removeProperty('width');
  answer.style.removeProperty('min-height');
  if (answer.offsetTop !== figure.offsetTop) return;

  const media = visibleMediaBounds(figure.firstElementChild);
  const targetHeight = media.height * 0.75;
  const { left, height: initialHeight } = answer.getBoundingClientRect();
  const lineHeight = parseFloat(getComputedStyle(answer).lineHeight);
  if (initialHeight >= targetHeight && initialHeight < targetHeight + lineHeight) return;

  const gap = parseFloat(getComputedStyle(question).columnGap);
  const availableWidth = media.left - left - gap;
  answer.style.width = `${availableWidth}px`;
  const caption = figure.querySelector('figcaption');
  if (caption && answer.getBoundingClientRect().bottom > caption.getBoundingClientRect().top) {
    answer.style.removeProperty('width');
  }
  const { width, height } = answer.getBoundingClientRect();
  if (height >= targetHeight) return;

  // Keep the widest readable line length that meets the height target.
  let narrow = Math.min(width, Math.max(320, width * 0.65));
  let wide = width;
  answer.style.width = `${narrow}px`;
  if (answer.getBoundingClientRect().height < targetHeight) {
    answer.style.width = `${width}px`;
    answer.style.minHeight = `${targetHeight}px`;
    return;
  }

  while (wide - narrow > 2) {
    const candidate = (narrow + wide) / 2;
    answer.style.width = `${candidate}px`;
    if (answer.getBoundingClientRect().height >= targetHeight) narrow = candidate;
    else wide = candidate;
  }
  answer.style.width = `${narrow}px`;
}

const questionLayoutObserver = new ResizeObserver(entries => {
  const questions = new Set(entries.map(({ target }) => target.closest('.project-question')));
  for (const question of questions) fitQuestionAnswer(question);
});

document.fonts.addEventListener('loadingdone', () => {
  for (const figure of projectExtras.querySelectorAll('.project-question-media')) {
    fitQuestionAnswer(figure.parentElement);
  }
});

let restoreGalleryHover;

function deferGalleryHover(player, click) {
  if (!click.detail || click.pointerType === 'touch' || !matchMedia('(any-hover: hover)').matches) return;
  const { left, right } = player.getBoundingClientRect();
  if (click.clientX < left || click.clientX >= right) return;

  // A scroll can put the iframe under the pointer without the viewer moving it.
  const listeners = new AbortController();
  const options = { signal: listeners.signal, capture: true };
  player.style.pointerEvents = 'none';
  restoreGalleryHover = () => {
    listeners.abort();
    player.style.removeProperty('pointer-events');
    restoreGalleryHover = undefined;
  };
  window.addEventListener('pointermove', event => {
    if (event.clientX !== click.clientX || event.clientY !== click.clientY) restoreGalleryHover();
  }, options);
  window.addEventListener('pointerdown', restoreGalleryHover, options);
  player.addEventListener('focus', restoreGalleryHover, options);
}

function renderProjectExtras() {
  restoreGalleryHover?.();
  const questions = view.questions ?? [];
  const media = view.media ?? [];
  projectExtras.hidden = !questions.length && !media.length;
  byId('project-qa-heading').hidden = !questions.length;
  const gallery = byId('project-media');
  gallery.hidden = !media.length;
  gallery.replaceChildren(...media.map(({ type, src, poster, alt, caption, youtube, playOnGalleryClick }) => {
    const figure = element('figure');
    const player = youtube ? youtubePlayer(youtube) : element(type === 'video' ? 'video' : 'img');
    if (!youtube && type === 'video') {
      player.controls = true;
      player.playsInline = true;
      player.preload = poster ? 'none' : 'auto';
      if (poster) player.poster = poster;
      player.setAttribute('aria-label', caption);
    } else if (!youtube) {
      player.loading = 'lazy';
      player.alt = alt ?? '';
    }
    if (!youtube) player.src = src;
    if (playOnGalleryClick) player.dataset.galleryPlay = '';
    figure.append(player, element('figcaption', '', caption));
    return figure;
  }));
  questionLayoutObserver.disconnect();
  byId('project-questions').replaceChildren(...questions.map(({ question, answer, image, video, youtube, viewLink, caption }) => {
    const entry = element('article', 'project-question');
    const paragraph = formatInlineText(element('p'), answer);
    if (viewLink) {
      const link = element('a', 'question-view-link', viewLink.label);
      const params = new URLSearchParams({ project: project.id, assembly: viewLink.assembly, view: viewLink.view });
      link.href = `?${params}`;
      paragraph.append(link);
    }
    const heading = element('h3', '', question);
    entry.append(heading, paragraph);
    let media;
    if (image) {
      const illustration = element('img');
      illustration.src = image.src;
      illustration.alt = image.alt;
      illustration.loading = 'lazy';
      media = illustration;
    } else if (video) {
      const player = element('video');
      player.src = video.src;
      player.controls = true;
      player.playsInline = true;
      if (video.poster) player.poster = video.poster;
      player.preload = 'metadata';
      const label = video.title ?? video.caption;
      if (label) player.setAttribute('aria-label', label);
      media = player;
    } else if (youtube) {
      media = youtubePlayer(youtube);
    }
    if (media) {
      const figure = element('figure', 'project-question-media');
      const mediaData = image ?? video ?? youtube;
      const captionText = (caption ?? mediaData.caption)?.trim();
      if (mediaData.maxWidth) figure.style.setProperty('--question-media-limit-width', mediaData.maxWidth);
      if (mediaData.maxHeight) figure.style.setProperty('--question-media-limit-height', mediaData.maxHeight);
      figure.append(media);
      if (captionText) figure.append(formatInlineText(element('figcaption'), captionText));
      entry.append(figure);
      media.addEventListener(video ? 'loadedmetadata' : 'load', () => {
        if (entry.isConnected) fitQuestionAnswer(entry);
      }, { once: true });
      questionLayoutObserver.observe(heading);
      questionLayoutObserver.observe(media);
    }
    return entry;
  }));
}

mediaLabel.addEventListener('click', event => {
  if (event.defaultPrevented || event.button || event.metaKey || event.altKey || event.shiftKey || event.ctrlKey) return;
  if (projectExtras.hidden) return;
  event.preventDefault();
  // Keep the current players mounted when adding the gallery hash.
  if (location.hash !== mediaLabel.hash) history.pushState(history.state, '', mediaLabel.hash);
  projectExtras.focus({ preventScroll: true });
  const player = projectExtras.querySelector('[data-gallery-play]') ?? projectExtras.querySelector('video, iframe');
  restoreGalleryHover?.();
  if (player instanceof HTMLIFrameElement && player.hasAttribute('data-gallery-play')) deferGalleryHover(player, event);
  projectExtras.scrollIntoView();

  if (player instanceof HTMLVideoElement) {
    player.play().catch(() => {
      // The player controls are still available if the browser blocks playback.
    });
  } else if (player instanceof HTMLIFrameElement) {
    const src = new URL(player.src);
    src.searchParams.set('autoplay', '1');
    player.allow = 'autoplay';
    player.loading = 'eager';
    player.src = src.href;
  }
});

function scoringFields(slot, state) {
  const [piece, position, target] = state.split('-');
  const positions = Object.fromEntries(Object.entries(positionLabels).filter(([key]) =>
    key === 'score' ? Object.keys(slot.states).some(pose => pose.startsWith(`${piece}-score-`)) : `${piece}-${key}` in slot.states));
  const fields = [
    ['position', 'Position', positions, position],
    ['piece', 'Game piece', { coral: 'Coral', algae: 'Algae' }, piece],
  ];
  if (position === 'score') fields.push(['target', 'Scoring target', slot.scoringTargets[piece], target]);
  return fields;
}

function selectScoringPose(slot, state, field, value) {
  const [piece, position] = state.split('-');
  const nextPiece = field === 'piece' ? value : piece;
  const nextPosition = field === 'position' ? value : position;
  if (field === 'target') scoreTargets.set(piece, value);
  const target = scoreTargets.get(nextPiece) ?? slot.defaultTargets[nextPiece];
  void changeState(slot, nextPosition === 'score' ? `${nextPiece}-score-${target}` : `${nextPiece}-${nextPosition}`);
}

function updateInlinePoses(slot) {
  const container = inlinePoseControls.get(slot.id);
  if (!container) return;
  const focused = document.activeElement;
  const focusKey = container.contains(focused) ? focused.dataset.poseKey : null;
  const state = stateFor(slot);
  const fields = slot.scoringTargets ? scoringFields(slot, state) : [
    ['position', 'Position', Object.fromEntries(Object.keys(slot.states).map(key => [key, stateLabel(slot, key)])), state],
  ];
  container.replaceChildren();
  for (const [field, label, values, selected] of fields) {
    const row = element('div', 'segmented');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', `${slot.name}: ${label}`);
    for (const [value, caption] of Object.entries(values)) {
      const control = button(caption);
      control.dataset.poseKey = `${field}-${value}`;
      control.setAttribute('aria-pressed', String(value === selected));
      control.disabled = !viewerReady;
      control.addEventListener('click', () => {
        if (slot.scoringTargets) selectScoringPose(slot, state, field, value);
        else void changeState(slot, value);
      });
      row.append(control);
    }
    container.append(row);
  }
  if (slot.scoringTargets && modelSelection(slot).shownState !== state) {
    container.append(element('p', 'inline-pose-status', `${stateLabel(slot, state)} CAD pending.`));
  }
  if (focusKey) container.querySelector(`[data-pose-key="${focusKey}"]`)?.focus({ preventScroll: true });
}

function scoringControls(slot, state) {
  const controls = element('div', 'pose-controls');

  for (const [field, label, values, selected] of scoringFields(slot, state)) {
    const control = element('select');
    control.id = `${slot.id}-${field}`;
    control.name = field;
    control.disabled = !viewerReady;
    for (const [value, caption] of Object.entries(values)) {
      const option = element('option', '', caption);
      option.value = value;
      control.append(option);
    }
    control.value = selected;
    control.addEventListener('change', () => {
      selectScoringPose(slot, state, field, control.value);
      popupContent.querySelector(`[name="${field}"]`)?.focus({ preventScroll: true });
    });
    const caption = element('label', '', label);
    caption.htmlFor = control.id;
    const wrapper = element('div');
    wrapper.append(caption, control);
    controls.append(wrapper);
  }
  return controls;
}

function updatePopup(slot) {
  byId('assembly-title').textContent = slot.name;
  byId('assembly-popup-label').textContent = slot.description ? 'Assembly description' : 'Assembly stats';
  popupContent.replaceChildren();
  if (slot.scoringTargets) {
    const state = stateFor(slot);
    popupContent.append(scoringControls(slot, state));
    const { shownState } = modelSelection(slot);
    if (shownState !== state) {
      const detail = shownState ? ` Showing ${stateLabel(slot, shownState)}.` : '';
      popupContent.append(element('p', 'muted', `${stateLabel(slot, state)} CAD pending.${detail}`));
    }
  } else if (slot.states) {
    const state = stateFor(slot);
    const toggle = element('div', 'segmented');
    toggle.setAttribute('role', 'group');
    toggle.setAttribute('aria-label', `${slot.name} position`);
    for (const key of Object.keys(slot.states)) {
      const control = button(stateLabel(slot, key));
      control.setAttribute('aria-pressed', String(key === state));
      control.disabled = !viewerReady;
      control.addEventListener('click', () => {
        void changeState(slot, key);
        popupContent.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
      });
      toggle.append(control);
    }
    popupContent.append(toggle);
    const { shownState } = modelSelection(slot);
    if (!demo && shownState !== state) {
      const detail = shownState ? ` Showing the ${stateLabel(slot, shownState).toLowerCase()} model.` : '';
      popupContent.append(element('p', 'muted', `${stateLabel(slot, state)} model pending.${detail}`));
    }
  }
  if (!slot.states && !demo && viewerReady && !viewer?.hasGeometry(slot.id)) {
    popupContent.append(element('p', 'muted', 'Assembly STEP pending.'));
  }
  if (slot.description?.length) {
    if (slot.descriptionIntro) popupContent.append(element('p', 'assembly-description-intro', slot.descriptionIntro));
    for (const [label, text] of slot.description) {
      const paragraph = element('p', 'muted assembly-description-copy');
      paragraph.append(element('strong', 'assembly-description-label', `${label}:`), ` ${text}`);
      popupContent.append(paragraph);
    }
  } else if (slot.stats?.length) popupContent.append(statList(slot.stats));
  else if (!slot.scoringTargets) popupContent.append(element('p', 'muted', 'Assembly stats pending.'));
}

function activateAssembly(slot, trigger, { focusPopup = true } = {}) {
  const selected = (isolatedId ?? pinnedId) === slot.id;
  const fromContribution = trigger === contributionControls.get(slot.id);
  if (selected && (fromContribution || slot.showStats === false)) {
    closePopup({ restoreFocus: false, showAll: true });
    return;
  }
  isolatedId = slot.id;
  previewId = null;
  controlPreview = false;
  if (slot.showStats === false) {
    updateFocus();
    return;
  }
  popupTrigger = trigger;
  updatePopup(slot);
  popup.hidden = false;
  updateFocus();
  if (focusPopup) popup.focus({ preventScroll: true });
}

function closePopup({ restoreFocus = true, showAll = false } = {}) {
  const trigger = popupTrigger;
  const wasOpen = !popup.hidden;
  popupTrigger = null;
  isolatedId = null;
  previewId = null;
  if (showAll) pinnedId = null;
  popup.hidden = true;
  if (restoreFocus && wasOpen) trigger?.focus({ preventScroll: true });
  // Returning keyboard focus should not leave the closed popup's assembly dimmed.
  previewId = null;
  controlPreview = false;
  updateFocus();
}

async function changeState(slot, next) {
  if (!viewerReady || next === stateFor(slot)) return;
  const prior = modelSelection(slot);
  const current = lifecycle;
  const previousState = stateFor(slot);
  const displayedState = loadingStates.get(slot.id)?.displayedState ?? prior.shownState ?? previousState;
  assemblyStates.set(slot.id, next);
  updateInlinePoses(slot);
  if (isolatedId === slot.id && !popup.hidden) updatePopup(slot);
  const selection = modelSelection(slot);
  const needsModel = demo ? !slot.scoringTargets : selection.url !== prior.url || loadingStates.has(slot.id);
  if (!viewer || !needsModel) return;
  const request = { displayedState };
  loadingStates.set(slot.id, request);
  setStatus(`Loading ${slot.name.toLowerCase()}…`, true);
  const error = await viewer.replace(slot, selection.url, demo, next);
  if (current !== lifecycle || loadingStates.get(slot.id) !== request) return;
  loadingStates.delete(slot.id);
  if (error) {
    assemblyStates.set(slot.id, request.displayedState);
    updateInlinePoses(slot);
    if (isolatedId === slot.id && !popup.hidden) updatePopup(slot);
  }
  if (!loadingStates.size) {
    setStatus(error ? `Could not load the ${slot.name.toLowerCase()} model.` : demo ? 'Placeholder geometry · CAD files pending' : '');
  }
}

let mediaScramble;
let mediaFade;

async function select(nextProject, nextVersion, nextAssembly, nextView) {
  const current = ++lifecycle;
  const projectChanged = project !== nextProject;
  viewerReady = false;
  project = nextProject;
  version = Object.hasOwn(project.versions ?? {}, nextVersion) ? nextVersion : project.defaultVersion;
  view = projectView(project, version);
  slots = assemblySlots(view);
  assemblyStates.clear();
  scoreTargets.clear();
  loadingStates.clear();
  pinnedId = null;
  closePopup({ restoreFocus: false, showAll: true });
  markers.replaceChildren();
  renderNavigation();
  renderSpecs();
  renderProjectExtras();
  if (projectChanged && !reducedMotion.matches) {
    mediaScramble ??= new ScrambleText(mediaLabel.querySelector('.stage-media-text'), { duration: 650 });
    mediaFade?.cancel();
    mediaFade = mediaLabel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
    mediaScramble.run({ restart: true });
  }
  const urls = Object.fromEntries(slots.map(slot => [slot.id, modelSelection(slot).url]));
  const fixedModels = {};
  for (const slot of slots) {
    if (!slot.fixedFile) continue;
    const url = getModelUrl(view.directory, slot.fixedFile);
    if (url) fixedModels[slot.id] = { url, preview: getPreviewUrl(view.directory, slot.fixedPreview) };
  }
  demo = Object.values(urls).some(Boolean) || Object.keys(fixedModels).length ? null : view.demo;
  const assembly = view.contributions?.find(part => part.id === nextAssembly);
  if (assembly) {
    activateAssembly(assembly, contributionControls.get(assembly.id), { focusPopup: false });
    byId('viewer-pane').scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  const previewUrls = Object.fromEntries(slots.filter(slot => slot.preview).map(slot => [slot.id, getPreviewUrl(view.directory, slot.preview)]));
  badge.hidden = false;
  badge.textContent = demo ? 'Placeholder CAD' : 'Loading detailed CAD';
  reset.disabled = true;
  setStatus(demo ? 'Loading placeholder…' : 'Loading detailed assemblies…', true);
  try {
    if (!viewer) {
      const { createAssemblyViewer } = await import('./assembly-viewer.js');
      if (current !== lifecycle) return;
      viewer = createAssemblyViewer(canvas, byId('viewport'), { preview, pin, markers: updateMarkers });
      bindSpaceMouse(byId('space-mouse'), byId('space-mouse-status'), byId('viewport'), viewer);
      viewer.setFocus(stage.dataset.assembly || null, Boolean(isolatedId));
    }
    const result = await viewer.load(slots, urls, demo, 'closed', previewUrls, view.demo, {
      fixedModels,
      azimuth: view.homeAzimuth,
    });
    if (current !== lifecycle || !result) return;
    viewerReady = true;
    const cameraViews = assembly?.cameraViews;
    const requestedView = new URLSearchParams(location.search).get('view');
    if (nextView === requestedView && cameraViews && Object.hasOwn(cameraViews, nextView) && isolatedId === assembly.id) {
      viewer.focusFixedAssembly(assembly.id, cameraViews[nextView]);
    }
    for (const slot of slots) updateInlinePoses(slot);
    badge.hidden = !demo;
    if (!popup.hidden) updatePopup(slots.find(slot => slot.id === isolatedId));
    reset.disabled = result.count === 0;
    if (result.failed.length) setStatus(`CAD could not load for ${result.failed.join(', ')}.`);
    else if (demo) setStatus('Placeholder geometry · STEP files pending');
    else if (result.count < slots.length) setStatus('Some assembly files are pending.');
    else setStatus('');
  } catch (error) {
    if (current !== lifecycle) return;
    badge.hidden = true;
    setStatus('3D preview is unavailable in this browser.');
    console.error(error);
  }
}

function selectFromUrl() {
  const url = new URL(location.href);
  if (url.searchParams.get('project') === 'downpour' && url.searchParams.get('version') === 'v1') {
    url.searchParams.set('project', 'drizzle');
    url.searchParams.delete('version');
    history.replaceState(history.state, '', url);
  }
  const selected = projects.find(candidate => candidate.id === url.searchParams.get('project'));
  void select(selected ?? projects[0], url.searchParams.get('version'), selected && url.searchParams.get('assembly'), url.searchParams.get('view'));
}

indexToggle.hidden = false;
indexToggle.addEventListener('click', () => {
  const open = projectIndex.hidden;
  byId('main').toggleAttribute('data-index-closed', !open);
  projectIndex.hidden = !open;
  indexToggle.setAttribute('aria-expanded', String(open));
  indexToggle.setAttribute('aria-label', open ? 'Hide index' : 'Show index');
});

for (const item of projects) {
  const row = element('li');
  const link = element('a');
  link.href = `./projects.html?project=${encodeURIComponent(item.id)}`;
  link.dataset.id = item.id;
  link.append(
    element('span', 'project-index-category', item.category),
    element('span', 'project-index-title', item.title),
    element('span', 'project-index-summary',
      item.summaryRole ?? item.indexSummary ?? formatInlineText(element('span'), item.description).textContent),
  );
  link.addEventListener('click', event => {
    if (event.button || event.metaKey || event.altKey || event.shiftKey || event.ctrlKey) return;
    event.preventDefault();
    if (project !== item) navigate(item);
  });
  row.append(link);
  list.append(row);
}
// Route the whole wheel gesture so the browser cannot keep it latched to a panel at its edge.
specs.addEventListener('wheel', event => {
  if (!event.cancelable || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const { deltaMode, deltaX, deltaY } = event;
  if (!deltaY || Math.abs(deltaX) > Math.abs(deltaY)) return;

  const limit = specs.scrollHeight - specs.clientHeight;
  if (limit <= 0) return;
  let pixels = deltaY;
  if (deltaMode === WheelEvent.DOM_DELTA_LINE) {
    pixels *= parseFloat(getComputedStyle(specs).lineHeight) || 16;
  } else if (deltaMode === WheelEvent.DOM_DELTA_PAGE) {
    pixels *= specs.clientHeight;
  }

  const current = Math.max(0, Math.min(limit, specs.scrollTop));
  const target = current + pixels;
  const withinPanel = Math.max(0, Math.min(limit, target));
  event.preventDefault();
  specs.scrollTop = withinPanel;
  const remaining = target - withinPanel;
  if (remaining) window.scrollBy({ top: remaining, behavior: 'instant' });
}, { passive: false });

// Hotspots sit above the canvas, so their wheel events need to reach OrbitControls.
markers.addEventListener('wheel', event => {
  event.preventDefault();
  canvas.dispatchEvent(new WheelEvent('wheel', event));
}, { passive: false });

reset.addEventListener('click', () => viewer?.resetCamera());
clear.addEventListener('click', () => closePopup({ showAll: true }));
byId('close-popup').addEventListener('click', () => closePopup());

function leaveRatchetView() {
  if (project?.id !== 'flatline') return;
  const url = new URL(location.href);
  if (url.searchParams.get('view') !== 'ratchet') return;
  url.searchParams.delete('view');
  history.replaceState(history.state, '', url);
  viewer?.resumeIdleRotation();
}

document.addEventListener('click', leaveRatchetView, { capture: true });
stage.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') stage.dataset.touchActive = '';
});
let dismissalStart;
let dismissOnClick = false;
const outsideAssemblyControls = target => !popup.contains(target) && !target?.closest('.hotspot, .contribution, .inline-poses, #space-mouse');
const movedBeyondClick = event => Math.hypot(event.clientX - dismissalStart.x, event.clientY - dismissalStart.y) > 5;

document.addEventListener('pointerdown', event => {
  if (!stage.contains(event.target)) delete stage.dataset.touchActive;
  dismissalStart = undefined;
  dismissOnClick = false;
  if (isolatedId && event.isPrimary && event.button === 0 && outsideAssemblyControls(event.target)) {
    dismissalStart = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp };
  }
}, { capture: true });
document.addEventListener('pointermove', event => {
  if (dismissalStart?.id === event.pointerId && movedBeyondClick(event)) dismissalStart = undefined;
}, { capture: true });
document.addEventListener('pointercancel', () => { dismissalStart = undefined; }, { capture: true });
document.addEventListener('pointerup', event => {
  if (dismissalStart?.id !== event.pointerId) return;
  const releasedOn = document.elementFromPoint(event.clientX, event.clientY);
  dismissOnClick = event.button === 0 && !movedBeyondClick(event) &&
    event.timeStamp - dismissalStart.time < 400 && outsideAssemblyControls(releasedOn);
  dismissalStart = undefined;
});
document.addEventListener('click', event => {
  // Wait until the browser assigns the click target before changing the viewer layout.
  if (dismissOnClick && event.detail && isolatedId) closePopup({ restoreFocus: false, showAll: true });
  dismissOnClick = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && (isolatedId || pinnedId)) {
    leaveRatchetView();
    closePopup({ showAll: !isolatedId });
  }
});
window.addEventListener('popstate', selectFromUrl);
selectFromUrl();
