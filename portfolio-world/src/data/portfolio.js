// High-level quest entries used by the world UI.
export const questLog = [
  {
    id: 'about',
    title: 'About Me',
    tag: 'Origin Story',
    summary: 'Interactive systems, frontend, and cloud work.',
    detail:
      'This portfolio presents Jaswant Karun S A as an explorable world built around practical software delivery, creative interfaces, and AI-assisted workflows.',
  },
  {
    id: 'skills',
    title: 'Skills Dock',
    tag: 'Loadout',
    summary: 'React, Three.js, cloud tooling, and AI helpers.',
    detail:
      'The skills dock groups the stack by how it supports the portfolio world, making the UI easier to scan and easier to expand with links or examples later.',
  },
  {
    id: 'projects',
    title: 'Project Museum',
    tag: 'Showcase',
    summary: 'Selected builds and case studies.',
    detail: '',
  },
  {
    id: 'experience',
    title: 'Experience Tower',
    tag: 'Timeline',
    summary: 'Professional milestones and roles.',
    detail:
      'Experience is organized as a timeline so the tower scene can map each level to a role, responsibility set, or measurable outcome.',
  },
  {
    id: 'contact',
    title: 'Contact Portal',
    tag: 'Invite',
    summary: 'Ways to reach out once links are configured.',
    detail:
      'Connect this portal to your email, GitHub, LinkedIn, and resume PDF when the final assets are ready.',
  },
];

// Lightweight top-level stats for HUDs and summary cards.
export const stats = [
  { label: 'Projects', value: '1+' },
  { label: 'Experience', value: '1+' },
  { label: 'Primary Stack', value: 'React / R3F / Vite' },
  { label: 'Mode', value: 'Interactive' },
];

export const districts = [
  { name: 'Launch Bay', questId: 'about', color: '#ff9d2f', x: 18, z: -18 },
  { name: 'Skill Grid', questId: 'skills', color: '#59d2ff', x: -10, z: -10 },
  { name: 'Project Harbor', questId: 'projects', color: '#8bff7a', x: 8, z: 10 },
  { name: 'Contact Core', questId: 'contact', color: '#ff6ea8', x: -18, z: 18 },
];

// Structured resume data used by the tower and resume panels.
export const resume = {
  name: 'Jaswant Karun S A',
  title: 'Generative AI Practitioner',
  contact: {
    email: 'Add your email address',
    github: 'Add your GitHub profile',
    linkedin: 'Add your LinkedIn profile',
    resumePdf: '/assets/resume.pdf',
  },
  sections: [
    {
      id: 'experience',
      title: 'Experience',
      items: [
        {
          company: 'Portfolio World',
          role: 'Interactive Frontend Builder',
          start: '2026',
          end: 'Present',
          bullets: [
            'Built a game-style portfolio experience with React and Three.js.',
            'Organized the app around quests, districts, and explorable scenes.',
            'Connected mission terminals, minimap tracking, and avatar customization.',
          ],
        },
        {
          company: 'Cloud Practice Lab',
          role: 'AI Workflow Explorer',
          start: '2025',
          end: '2026',
          bullets: [
            'Mapped cloud learning topics into interactive portfolio missions.',
            'Prototyped resume, projects, and skills content as spatial experiences.',
          ],
        },
      ],
    },
    {
      id: 'education',
      title: 'Education',
      items: [
        {
          school: 'Self-directed learning and project work',
          degree: 'Frontend, 3D UI, and AI-assisted development',
          year: 'Current',
        },
        {
          school: 'Portfolio World Mission Design',
          degree: 'Quest-driven storytelling for professional discovery',
          year: 'Current',
        },
      ],
    },
  ],
  highlights: [
    'React and Three.js experience with real-time scene composition.',
    'Portfolio data mapped into quests, districts, and terminal rewards.',
    'Accessible UI layers for mission details, customization, and navigation.',
  ],
};

// Projects array used by the project museum.
export const projects = [
  {
    id: 'project-1',
    title: 'Interactive Portfolio World',
    description: 'A 3D explorable portfolio built with React and Three.js.',
    thumbnail: '/assets/textures/default.png',
    repo: 'Add your repository link',
    demo: 'Add your live demo link',
    tags: ['React', 'Three.js', 'UX'],
  },
  {
    id: 'project-2',
    title: 'Mission Terminal UI',
    description: 'Quest pickup flow with completion state and content cards.',
    thumbnail: '/assets/textures/default.png',
    repo: 'Add your repository link',
    demo: 'Add your live demo link',
    tags: ['UI', 'State', 'Portfolio'],
  },
  {
    id: 'project-3',
    title: 'Avatar Customizer',
    description: 'Live customization for the player model inside the world.',
    thumbnail: '/assets/textures/default.png',
    repo: 'Add your repository link',
    demo: 'Add your live demo link',
    tags: ['Interaction', '3D', 'Customization'],
  },
];

// Skills list used by the skills dock.
export const skills = [
  { name: 'React', level: 'Advanced' },
  { name: 'Three.js / R3F', level: 'Intermediate' },
  { name: 'Vite', level: 'Advanced' },
  { name: 'AI-assisted workflows', level: 'Intermediate' },
  { name: 'Cloud tooling', level: 'Intermediate' },
  { name: 'Game-style UI systems', level: 'Intermediate' },
  { name: 'Procedural scene composition', level: 'Intermediate' },
];

// Contact quick links.
export const contact = {
  email: 'Add your email address',
  github: 'Add your GitHub profile',
  linkedin: 'Add your LinkedIn profile',
};

// Achievements shown by the Achievement Monument landmark.
export const achievements = [
  { title: 'Built an interactive 3D portfolio world', detail: 'React + Three.js real-time scene composition.' },
  { title: 'Delivered quest-driven portfolio navigation', detail: 'Mission terminals, minimap tracking, discovery loop.' },
  { title: 'Shipped accessible game-style UI layers', detail: 'Customization, mission details, and navigation panels.' },
];

// Leadership shown by the Leadership Forum landmark.
export const leadership = [
  { title: 'Project lead, Interactive Portfolio World', detail: 'Owned design, architecture, and delivery.' },
  { title: 'Mentored peers on frontend + 3D workflows', detail: 'Pairing, reviews, and knowledge sharing.' },
  { title: 'Drove adoption of AI-assisted development', detail: 'Introduced tooling that sped up iteration.' },
];

// Hidden-object quest landmarks. `slot` indexes into citySystem landmarkSlots
// so world positions stay in a single source of truth. Landmarks are spread
// across the archipelago - most require a boat ride to another island.
export const landmarks = [
  {
    id: 'profile',
    category: 'profile',
    title: 'Profile Hall',
    slot: 0,
    color: '#ff9d2f',
    hint: 'On Harbor Central (start island), in the north-west district - the warm-lit tower.',
  },
  {
    id: 'education',
    category: 'education',
    title: 'Education Academy',
    slot: 1,
    color: '#59d2ff',
    hint: 'Ride a boat north-west to Northcrest island - the tower stands near its center.',
  },
  {
    id: 'achievements',
    category: 'achievements',
    title: 'Achievement Monument',
    slot: 4,
    color: '#ffd76a',
    hint: 'Sail west to Westdock Isle, past the docks - the monument glows gold at night.',
  },
  {
    id: 'leadership',
    category: 'leadership',
    title: 'Leadership Forum',
    slot: 5,
    color: '#8bff7a',
    hint: 'Take a boat due north to tiny Mistfall Key - the forum is its only tower.',
  },
  {
    id: 'internships',
    category: 'internships',
    title: 'Internship Exchange',
    slot: 6,
    color: '#c792ff',
    hint: 'Sail south to Gullpoint, the smallest island - the exchange hugs its shore.',
  },
  {
    id: 'projects',
    category: 'projects',
    title: 'Project Museum',
    slot: 2,
    color: '#6ec6ff',
    hint: 'Ride a boat north-east to Eastport island - the museum sits mid-town.',
  },
  {
    id: 'skills',
    category: 'skills',
    title: 'Skills Dock',
    slot: 7,
    color: '#7df2a4',
    hint: 'Back on Harbor Central, in the sunny south-east district by the water.',
  },
  {
    id: 'contact',
    category: 'contact',
    title: 'Contact Portal',
    slot: 3,
    color: '#ff6ea8',
    hint: 'Sail south-east to Sunset Bay island - the portal shines pink at its heart.',
  },
];
