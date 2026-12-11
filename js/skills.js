import { academicProjectId, academicProjects } from './academics.js';
import { projects } from './project-data.js';

// Skills without a project entry yet. Project tags and tools are picked up automatically.
const generalSkills = ['MATLAB', 'Simulink', 'Fusion 360 CAM', 'Stick Welding', 'MIG Welding'];
const skillNames = new Map([
  ['dfm', 'Design for Manufacturing (DFM)'],
  ['design for manufacturing', 'Design for Manufacturing (DFM)'],
  ['solidworks', 'SolidWorks'],
]);

// A skill can appear in more than one category.
const skillCategories = {
  
  'Design and Analysis': [
    'Onshape', 'SolidWorks', 'Fusion', 'MATLAB', 'Simulink', 'OrcaSlicer', 'Design for Manufacturing (DFM)', 'Finite Element Analysis (FEA)',
     'Parametric Design', 'Excel', 'Jira', '3D Surfacing',
  ],
  'Robotics & Controls': [
    'C++', 'MATLAB', 'Simulink', 'Trajectory Optimization', 'ESP32', 'PlatformIO',
    'PID Control', 'FRC', 'CAN Bus', 'Robotics', 'VSCode',
  ],
  'Manufacturing': [
    'Fusion', '3D Printing', 'CNC Milling', 'CNC Router',
    'Manual Lathe', 'Manual Milling', 'MIG Welding', 'OrcaSlicer', 'Rapid Prototyping', 'Stick Welding',
  ],
  'Project Management': ['BOM', 'Confluence', 'Jira', 'Leadership', 'Project Management'],
};

export function renderSkills() {
  const section = document.getElementById('skills');
  const list = document.getElementById('skills-list');
  const category = document.getElementById('skills-category');
  const tooltip = document.getElementById('skill-projects');
  const dialog = document.getElementById('skill-results');
  const resultsTitle = document.getElementById('skill-results-title');
  const results = document.getElementById('skill-results-list');
  const empty = document.getElementById('skill-results-empty');
  const skills = new Map();

  function addSkill(value, project) {
    const label = value.trim();
    if (!label) return;
    const name = skillNames.get(label.toLowerCase()) ?? label;
    const key = name.toLowerCase();
    if (!skills.has(key)) skills.set(key, { name, projects: new Map() });
    if (project) skills.get(key).projects.set(project.href, project);
  }

  function addProject(project, reference) {
    for (const view of [project, ...Object.values(project.versions ?? {})]) {
      for (const name of [...(view.tags ?? []), ...(view.tools ?? [])]) addSkill(name, reference);
    }
  }

  for (const project of projects) {
    addProject(project, {
      title: project.title,
      href: `./projects.html?project=${encodeURIComponent(project.id)}`,
      category: project.category,
    });
  }
  for (const project of academicProjects) {
    addProject(project, {
      title: project.title,
      href: `#${academicProjectId(project)}`,
      category: project.label,
    });
  }
  for (const item of document.querySelectorAll('[data-skill-project][data-project-skills]')) {
    const reference = { title: item.dataset.skillProject, href: `#${item.id || item.closest('section').id}` };
    for (const name of item.dataset.projectSkills.split('|')) addSkill(name, reference);
  }
  for (const name of generalSkills) addSkill(name);

  let active;
  let hideTimer;

  function hide() {
    clearTimeout(hideTimer);
    active?.removeAttribute('aria-describedby');
    active = null;
    tooltip.hidden = true;
  }

  function positionTooltip() {
    if (!active) return;
    const rect = active.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
      hide();
      return;
    }
    const edge = 12;
    const left = Math.max(edge, Math.min(rect.left, document.documentElement.clientWidth - tooltip.offsetWidth - edge));
    const below = rect.bottom + 6;
    const top = below + tooltip.offsetHeight + edge <= window.innerHeight
      ? below : Math.max(edge, rect.top - tooltip.offsetHeight - 6);
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }

  function show(button, details) {
    if (dialog.open) return;
    clearTimeout(hideTimer);
    if (button !== active) {
      active?.removeAttribute('aria-describedby');
      active = button;
    }
    tooltip.textContent = details;
    tooltip.hidden = false;
    button.setAttribute('aria-describedby', tooltip.id);
    positionTooltip();
  }

  function hideAfterHover() {
    clearTimeout(hideTimer);
    if (active !== document.activeElement) hideTimer = setTimeout(hide, 160);
  }

  function openProjects(skill) {
    hide();
    resultsTitle.textContent = `Projects using ${skill.name}`;
    const entries = [...skill.projects.values()].map(project => {
      const entry = document.createElement('li');
      const link = document.createElement('a');
      link.href = project.href;
      link.textContent = project.title;
      if (project.category) {
        const label = document.createElement('span');
        label.className = 'meta';
        label.textContent = project.category;
        link.prepend(label);
      }
      entry.append(link);
      return entry;
    });
    results.replaceChildren(...entries);
    empty.hidden = entries.length > 0;
    dialog.showModal();
  }

  const rows = new Map();
  for (const [key, skill] of skills) {
    const details = [...skill.projects.values()].map(project => project.title).join(' · ') || empty.textContent;
    const entry = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'skill-term';
    button.textContent = skill.name;
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') show(button, details);
    });
    button.addEventListener('pointerleave', () => {
      if (active === button) hideAfterHover();
    });
    button.addEventListener('focus', () => show(button, details));
    button.addEventListener('blur', () => {
      if (active === button) hide();
    });
    button.addEventListener('click', () => openProjects(skill));
    entry.append(button);
    list.append(entry);
    rows.set(key, entry);
  }

  const allRows = [...rows.values()];
  const categoryRows = new Map();
  const categorizedRows = new Set();
  for (const [name, names] of Object.entries(skillCategories)) {
    const orderedRows = new Set(names.map(skill => rows.get(skill.toLowerCase())).filter(Boolean));
    categoryRows.set(name, orderedRows);
    for (const row of orderedRows) categorizedRows.add(row);
  }
  categoryRows.set('Other', new Set(allRows.filter(row => !categorizedRows.has(row))));

  let categoryName = '';
  const categoryButtons = new Map();
  for (const name of ['', ...Object.keys(skillCategories), 'Other']) {
    if (name && !categoryRows.get(name)?.size) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name || 'All skills';
    button.setAttribute('aria-controls', list.id);
    button.setAttribute('aria-pressed', String(name === categoryName));
    button.addEventListener('click', () => selectCategory(name));
    categoryButtons.set(name, button);
    category.append(button);
  }

  function selectCategory(name) {
    categoryButtons.get(categoryName).setAttribute('aria-pressed', 'false');
    categoryButtons.get(name).setAttribute('aria-pressed', 'true');
    categoryName = name;
    hide();
    const selectedRows = categoryRows.get(name);
    for (const row of allRows) row.hidden = Boolean(selectedRows) && !selectedRows.has(row);
    list.append(...(selectedRows ?? allRows));
  }

  const cyclingCategories = Object.keys(skillCategories).filter(name => categoryButtons.has(name));
  if (cyclingCategories.length > 1) {
    let timer;
    let hoverTimer;
    let hoveredSkill;
    let stopped = false;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (stopped || !entry.isIntersecting) return;
      timer = setInterval(() => {
        if (document.hidden || hoveredSkill || list.querySelector('.skill-term:hover')) return;
        const next = (cyclingCategories.indexOf(categoryName) + 1) % cyclingCategories.length;
        selectCategory(cyclingCategories[next]);
      }, 1500);
    });
    const stopCycling = () => {
      stopped = true;
      clearInterval(timer);
      clearTimeout(hoverTimer);
      observer.disconnect();
    };
    for (const type of ['focusin', 'click']) {
      section.addEventListener(type, stopCycling, { capture: true, passive: true, once: true });
    }
    list.addEventListener('pointermove', event => {
      if (stopped || event.pointerType === 'touch' || !(event.movementX || event.movementY)) return;
      const skill = event.target.closest('.skill-term');
      if (!skill || hoveredSkill === skill) return;
      clearTimeout(hoverTimer);
      hoveredSkill = skill;
      hoverTimer = setTimeout(stopCycling, 50);
    }, { passive: true });
    list.addEventListener('pointerout', event => {
      if (event.target !== hoveredSkill) return;
      clearTimeout(hoverTimer);
      hoveredSkill = undefined;
    }, { passive: true });
    observer.observe(section);
  }

  tooltip.addEventListener('pointerenter', () => clearTimeout(hideTimer));
  tooltip.addEventListener('pointerleave', hideAfterHover);
  function clickedBackdrop(event) {
    if (event.target !== dialog) return false;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
  }
  let startedOnBackdrop = false;
  dialog.addEventListener('pointerdown', event => { startedOnBackdrop = clickedBackdrop(event); });
  dialog.addEventListener('click', event => {
    if (startedOnBackdrop && clickedBackdrop(event)) dialog.close();
    startedOnBackdrop = false;
  });
  results.addEventListener('click', event => {
    if (event.target.closest('a') && !event.button &&
        !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) dialog.close();
  });
  document.addEventListener('pointerdown', event => {
    if (!list.contains(event.target) && !tooltip.contains(event.target)) hide();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) hide();
  });
  window.addEventListener('scroll', positionTooltip, { passive: true });
  window.addEventListener('resize', positionTooltip);
}
