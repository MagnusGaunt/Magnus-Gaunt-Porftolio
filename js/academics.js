// Add a course with { code: 'COURSE CODE', name: 'Course title' }.
// The code may be left out until you know it.
export const courses = [
  { code: 'ME 201', name: 'Applications of Thermodynamics' },
  { code: 'MA 222', name: 'Matrix Algebra & Differential Equations II' },
  { code: 'CSSE 220', name: 'Object-Oriented Software Development' },
  { code: 'ES 214', name: 'Mechanical Systems' },
  { code: 'EM 104', name: 'Graphical Communications' },
  { code: 'ES 201', name: 'Conservation & Accounting Principles' },
  { code: 'ECE 203', name: 'DC Circuits' },
  { code: 'EM 121', name: 'Statics & Mechanics of Materials I' },
  { code: 'EM 103', name: 'Introduction to Design' },
];

// Add an entry with { label: 'Course or semester', title: 'Project title',
// description: 'What you built and your role.', tags: ['CAD', 'Testing'] }.
export const academicProjects = [
  {
    label: 'EM 104 - Graphical Communications, Fall 2026',
    title: 'Hand Sanitizer Bottle',
    description: 'We were tasked to **reverse engineer a physical object** we had, I chose a hand sanitizer bottle. It was good **3d surfacing pracitce** for me in Solidworks, and I even **designed my own version of the pump**',
    tags: ['SolidWorks', '3D Surfacing', 'Parametric Design'],
    // Edit the description for each image here. File paths are relative to assets/academics.
    images: [
      {
        file: 'sanitizer-bottle/pump-cross-section.png',
        alt: 'Cross-section of the sanitizer pump and bottle neck',
        description: 'A cross-section view of the sanitizer bottlem the pump mechanism can be seen, which is 2 ball check valves arranged in series, with a expanding volume between them.',
      },
      {
        file: 'sanitizer-bottle/bottle-assembly.png',
        alt: 'Transparent CAD view of the assembled sanitizer bottle',
        description: 'An isometric view of the sanitizer bottle.',
      },
      {
        file: 'sanitizer-bottle/construction-sketches.png',
        alt: 'SolidWorks construction sketches for the bottle and pump',
        description: 'The bottle\'s Master sketches are displayed; Master sketches are used to define all of the geometry of the part in simplified 2D views and allow for easy parametric design.',
      },
      {
        file: 'sanitizer-bottle/bottle-body.png',
        alt: 'Shaded bottle body with construction sketches still visible',
        description: 'Surfacing for the part is shown with the Master sketches visible, showing how the initial geometric definitions are implemented into the part.',
      },
    ],
  },
];

export function academicProjectId(project) {
  const slug = project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `academic-project-${project.id ?? slug}`;
}
