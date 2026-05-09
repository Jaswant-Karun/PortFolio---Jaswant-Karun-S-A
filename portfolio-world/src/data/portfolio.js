// High-level quest entries used by the world UI
export const questLog = [
  {
    id: 'about',
    title: 'About Me',
    tag: 'Origin Story',
    summary: 'Interactive product engineer and designer.',
    detail:
      'I design and build practical software experiences across frontend, cloud, and AI workflows. This portfolio frames my work as an explorable game world.',
  },
  {
    id: 'skills',
    title: 'Skills Dock',
    tag: 'Loadout',
    summary: 'Frontend, 3D, cloud, and AI tooling.',
    detail:
      'Skills are organized so visitors can inspect toolsets, examples, and links to deeper writeups or code samples.',
  },
  {
    id: 'projects',
    title: 'Project Museum',
    tag: 'Artifacts',
    summary: 'Selected projects and case studies.',
    detail:
      'Each project can surface a live demo, repo link, and short case description for context and impact metrics.',
  },
  {
    id: 'experience',
    title: 'Experience Tower',
    tag: 'Timeline',
    summary: 'Professional experience and milestones.',
    detail:
      'Chronological roles, responsibilities, and achievements that map to the tower floors in the Resume Tower scene.',
  },
  {
    id: 'contact',
    title: 'Contact Portal',
    tag: 'Invite',
    summary: 'Ways to reach out.',
    detail:
      'Includes email, GitHub, LinkedIn, and a downloadable PDF resume link.',
  },
];

// Lightweight top-level stats for HUDs and summary cards
export const stats = [
  { label: 'Projects', value: '—' },
  { label: 'Experience', value: '—' },
  { label: 'Primary Stack', value: 'React / R3F / Vite' },
  { label: 'Mode', value: 'Interactive' },
];

export const districts = [
  { name: 'Launch Bay', questId: 'about', color: '#ff9d2f', x: 18, z: -18 },
  { name: 'Skill Grid', questId: 'skills', color: '#59d2ff', x: -10, z: -10 },
  { name: 'Project Harbor', questId: 'projects', color: '#8bff7a', x: 8, z: 10 },
  { name: 'Contact Core', questId: 'contact', color: '#ff6ea8', x: -18, z: 18 },
];

// Structured resume data (placeholder entries — replace with your real data)
export const resume = {
  name: 'Your Name',
  title: 'Software Engineer — Interactive Systems',
  contact: {
    email: 'you@example.com',
    github: 'https://github.com/yourname',
    linkedin: 'https://linkedin.com/in/yourname',
    resumePdf: '/assets/resume.pdf',
  },
  sections: [
    {
      id: 'experience',
      title: 'Experience',
      items: [
        {
          company: 'Company / Org',
          role: 'Senior Engineer',
          start: '2023',
          end: 'Present',
          bullets: ['Worked on interactive frontends', 'Built cloud integrations'],
        },
      ],
    },
    {
      id: 'education',
      title: 'Education',
      items: [
        { school: 'University', degree: 'B.S. in Computer Science', year: '2018' },
      ],
    },
  ],
};

// Projects array — add your real projects here
export const projects = [
  {
    id: 'project-1',
    title: 'Interactive Portfolio World',
    description: 'A 3D explorable portfolio built with React and Three.js.',
    thumbnail: '/assets/textures/project-1.png',
    repo: 'https://github.com/yourname/project-1',
    demo: 'https://your-site.com/project-1',
    tags: ['React', 'Three.js', 'UX'],
  },
];

// Skills list — replace with real skills and proficiency levels
export const skills = [
  { name: 'React', level: 'Advanced' },
  { name: 'Three.js / R3F', level: 'Intermediate' },
  { name: 'Node / Cloud', level: 'Intermediate' },
];

// Contact quick links
export const contact = {
  email: 'you@example.com',
  github: 'https://github.com/yourname',
  linkedin: 'https://linkedin.com/in/yourname',
};
