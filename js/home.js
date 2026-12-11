import { academicProjectId, academicProjects, courses } from './academics.js';
import { ScrambleText } from './scramble.js';
import { initProjectCarousel } from './project-carousel.js';
import { renderSkills } from './skills.js';
import { formatInlineText } from './inline-text.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const heroName = document.getElementById('hero-name');
if (!reducedMotion.matches) {
  [...heroName.children].forEach((word, index) => {
    new ScrambleText(word, {
      duration: 720,
      delay: 150 + index * 100,
      fromEmpty: true,
      contained: false,
    }).run();
  });
}

initProjectCarousel(reducedMotion);
renderSkills();

const aboutGallery = document.querySelector('.about-gallery');
const photoDialog = document.getElementById('about-photo-dialog');
const enlargedPhoto = photoDialog.querySelector('img');
const photoCaption = photoDialog.querySelector('figcaption');

aboutGallery.addEventListener('click', event => {
  const button = event.target.closest('.about-photo-button');
  if (!button) return;
  const photo = button.querySelector('img');
  enlargedPhoto.src = photo.currentSrc || photo.src;
  enlargedPhoto.alt = photo.alt;
  photoCaption.replaceChildren();
  formatInlineText(photoCaption, button.dataset.description);
  photoDialog.showModal();
});

photoDialog.addEventListener('click', event => {
  if (event.target !== photoDialog) return;
  const { left, right, top, bottom } = photoDialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) photoDialog.close();
});

function element(tagName, className, text = '') {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text;
  return node;
}

const academicImages = import.meta.glob('../assets/academics/**/*.{png,jpg,jpeg,webp}', {
  eager: true, query: '?url', import: 'default',
});

function projectGallery(title, slides) {
  const gallery = element('figure', 'academic-gallery');
  gallery.setAttribute('aria-label', `${title} images`);
  const frame = element('div', 'academic-gallery-frame');
  const image = element('img', 'academic-gallery-image');
  image.loading = 'lazy';
  image.decoding = 'async';
  const caption = element('figcaption', 'academic-gallery-caption');
  caption.setAttribute('aria-live', 'polite');
  const position = element('span', 'meta academic-gallery-position');
  const description = element('span', 'academic-gallery-description');
  caption.append(position, description);
  let index = 0;

  function showSlide() {
    const slide = slides[index];
    image.src = slide.src;
    image.alt = slide.alt;
    position.textContent = `${index + 1} / ${slides.length}`;
    description.textContent = slide.description;
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
  }

  function arrowButton(step, label, arrow) {
    const control = element('button', 'control-button academic-gallery-arrow', arrow);
    control.type = 'button';
    control.setAttribute('aria-label', label);
    control.addEventListener('click', () => {
      if (control.disabled) return;
      const wasFocused = document.activeElement === control;
      index += step;
      showSlide();
      if (wasFocused && control.disabled) {
        (step < 0 ? next : previous).focus({ preventScroll: true });
      }
    });
    return control;
  }

  const previous = arrowButton(-1, 'Previous image', '‹');
  const next = arrowButton(1, 'Next image', '›');
  if (slides.length > 1) frame.append(previous, image, next);
  else frame.append(image);
  gallery.append(frame, caption);
  showSlide();
  return gallery;
}

const courseList = document.getElementById('course-list');
for (const course of courses) {
  const row = element('li', 'course-row');
  row.append(element('span', 'meta course-code', course.code), element('span', 'course-name', course.name));
  courseList.append(row);
}

const academicList = document.getElementById('academic-projects');
for (const project of academicProjects) {
  const item = element('article', 'cw-project');
  item.id = academicProjectId(project);
  if (project.label) item.append(element('p', 'meta', project.label));
  item.append(element('h4', '', project.title), formatInlineText(element('p', 'cw-desc'), project.description));
  if (project.tags?.length) {
    const tags = element('ul', 'meta inline-tags');
    for (const tag of project.tags) tags.append(element('li', '', tag));
    item.append(tags);
  }
  const slides = (project.images ?? [])
    .map(slide => ({ ...slide, src: academicImages[`../assets/academics/${slide.file}`] }))
    .filter(slide => slide.src);
  if (slides.length) item.append(projectGallery(project.title, slides));
  academicList.append(item);
}
if (!academicProjects.length) academicList.append(element('p', 'cw-empty', 'No academic projects added yet.'));
