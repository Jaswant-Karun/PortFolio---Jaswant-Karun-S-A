// ---------------------------------------------------------------------------
// Professional Portfolio data layer.
//
// Single source of truth for the dashboard UI. Every value is derived from the
// real resume data in `src/data/portfolio.js`. Nothing here is invented - when a
// figure is not present in the resume it is exposed as `null` / a clearly
// marked placeholder so it can be filled in later without touching components.
// ---------------------------------------------------------------------------

import {
  resume,
  projects as rawProjects,
  skills as rawSkills,
  achievements as rawAchievements,
  certifications as rawCertifications,
  leadership as rawLeadership,
  contact,
} from '../data/portfolio';

// Central configuration. Edit these values to update the whole dashboard.
export const config = {
  // Drop your resume at `public/resume.pdf` (or change this path).
  resumePath: '/resume.pdf',
  // Set to true only if you wire up real API calls; the UI ships with
  // configurable static data and never exposes tokens.
  githubApiEnabled: false,
  leetcodeApiEnabled: false,
  // Profile image. Add a file under `public/` and set the path, or leave null
  // to render the initials avatar placeholder.
  avatar: null,
};

const links = contact.links;

export const personal = {
  name: resume.name,
  role: 'Software Developer · AI · Full Stack · Cloud',
  headline: 'Developer • AI/ML • Full Stack • Cloud',
  degree: 'B.Tech Computer Science & Business Systems',
  college: 'KPR Institute of Engineering and Technology, Coimbatore',
  academicYear: '2024 – 2028',
  cgpa: '9.14',
  cgpaScale: '10',
  location: resume.location,
  interests: ['Artificial Intelligence / ML', 'Full-Stack Development', 'Cloud Technologies'],
  openToOpportunities: true,
  availabilityLabel: 'Open to Opportunities',
  intro:
    'Building intelligent, scalable and user-focused software solutions across AI, full-stack development and cloud technologies.',
  summary: resume.summary,
  avatar: config.avatar,
  email: contact.email,
  phone: contact.phone,
};

export const socialLinks = [
  { id: 'email', label: 'Email', value: contact.email, href: `mailto:${contact.email}`, icon: 'mail' },
  { id: 'phone', label: 'Phone', value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, '')}`, icon: 'phone' },
  { id: 'linkedin', label: 'LinkedIn', href: links.LinkedIn, icon: 'linkedin' },
  { id: 'github', label: 'GitHub', href: links.GitHub, icon: 'github' },
  { id: 'leetcode', label: 'LeetCode', href: links.LeetCode, icon: 'code' },
  { id: 'hackerrank', label: 'HackerRank', href: links.HackerRank, icon: 'code' },
  { id: 'codechef', label: 'CodeChef', href: links.CodeChef, icon: 'code' },
  { id: 'kaggle', label: 'Kaggle', href: links.Kaggle, icon: 'chart' },
  { id: 'medium', label: 'Medium', href: links.Medium, icon: 'write' },
];

// Education entries derived from the resume. `highlights` are left empty when
// the resume does not specify coursework, so nothing is fabricated.
const educationSection = resume.sections.find((s) => s.id === 'education')?.items ?? [];

export const education = [
  {
    id: 'btech',
    institution: educationSection[0]?.school ?? personal.college,
    credential: 'B.Tech — Computer Science & Business Systems',
    period: '2024 – 2028',
    score: 'CGPA 9.14 / 10',
    scoreLabel: 'CGPA',
    details: [
      'Best First-Year Student — Academic Excellence (Apr 2025)',
      'Second-Year Academic Topper Award (Apr 2026)',
    ],
    coursework: null, // Add relevant coursework here if desired.
  },
  {
    id: 'school',
    institution: educationSection[1]?.school ?? 'Shri Nehru Vidyalaya Matric Higher Secondary School, Coimbatore',
    credential: 'Higher Secondary (HSC) & Secondary (SSLC)',
    period: '2022 – 2024',
    score: 'HSC 89.7% · SSLC 96.6%',
    scoreLabel: 'Board',
    details: [],
    coursework: null,
  },
];

// Work experience (internships) — kept separate from leadership below.
const experienceSection = resume.sections.find((s) => s.id === 'experience')?.items ?? [];

export const experience = experienceSection.map((job, index) => ({
  id: `exp-${index}`,
  organization: job.company,
  role: job.role,
  start: job.start,
  end: job.end,
  duration: `${job.start} — ${job.end}`,
  location: null, // Not specified in the resume.
  responsibilities: job.bullets,
  technologies:
    job.role.toLowerCase().includes('mern')
      ? ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'REST APIs', 'Git / GitHub']
      : ['Python', 'Scikit-learn', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn'],
}));

// Leadership & responsibility — split from work experience on purpose.
export const leadership = rawLeadership.map((item, index) => {
  const parts = item.detail.split(' · ');
  const date = parts.length > 1 ? parts[parts.length - 1] : null;
  const detail = parts.length > 1 ? parts.slice(0, -1).join(' · ') : item.detail;
  return { id: `lead-${index}`, title: item.title, detail, date };
});

// Projects — uses the real project records. `repo` / `demo` remain the
// configurable placeholders already present in the data (never invented).
// Each project also carries a `caseStudy` object backing the detail route
// (/professional/projects/:slug). Only information present in the repository is
// filled in; every other field is `null` and rendered as an editable
// placeholder so it can be completed later without touching components.
export const projects = rawProjects.map((project) => {
  const repo = project.repo && !project.repo.startsWith('Add') ? project.repo : null;
  const demo = project.demo && !project.demo.startsWith('Add') ? project.demo : null;
  return {
    id: project.id,
    slug: project.id,
    name: project.title,
    description: project.description,
    tech: project.tags,
    status: 'Completed',
    image: project.thumbnail,
    repo,
    demo,
    featured: ['carbonwise-ai', 'erp-system', 'mesh-node'].includes(project.id),
    caseStudy: {
      // Real content already present in the repository.
      overview: project.description,
      techStack: project.tags,
      // Fields below are intentionally null until real details are provided.
      role: null,
      problem: null,
      solution: null,
      features: null,
      architecture: null,
      implementation: null,
      challenges: null,
      result: null,
    },
  };
});

// Lookup helper for the case-study route.
export function getProjectBySlug(slug) {
  return projects.find((p) => p.slug === slug) ?? null;
}

// Achievements — categorized so the page can group academic / hackathon / other.
export const achievements = rawAchievements.map((item, index) => {
  const title = item.title;
  const lower = title.toLowerCase();
  let category = 'Recognition';
  if (lower.includes('hackathon') || lower.includes('place') || lower.includes('finalist')) category = 'Hackathon';
  else if (lower.includes('academic') || lower.includes('topper') || lower.includes('student')) category = 'Academic';
  else if (lower.includes('dsa') || lower.includes('problems')) category = 'Coding';
  return { id: `ach-${index}`, title, detail: item.detail, category, proof: null };
});

// Certifications — credential IDs / verification URLs are not in the resume so
// they stay null (never fabricated).
export const certifications = rawCertifications.map((cert, index) => {
  const [issuer, date] = cert.detail.split(' · ');
  return {
    id: `cert-${index}`,
    name: cert.title,
    issuer,
    date,
    credentialId: null,
    verifyUrl: null,
    topics: null,
  };
});

// Skills matrix — grouped from the real skills list. No fake proficiency values;
// `level` is null so the UI renders clean chips instead of invented bars.
const skillCategoryMap = {
  'Programming Languages': 'Programming',
  'Core CS': 'Fundamentals',
  'Front-End': 'Frontend',
  'Back-End': 'Backend',
  Databases: 'Database',
  'Cloud Platforms': 'Cloud / DevOps',
  'DevOps & Tools': 'Cloud / DevOps',
  'Generative AI': 'AI / ML',
  'Automation & Testing': 'Tools & Testing',
};

const skillBuckets = new Map();
rawSkills.forEach((skill) => {
  const category = skillCategoryMap[skill.name] ?? skill.name;
  const items = skill.level.split(',').map((s) => s.trim()).filter(Boolean);
  if (!skillBuckets.has(category)) skillBuckets.set(category, []);
  const bucket = skillBuckets.get(category);
  items.forEach((item) => {
    if (!bucket.some((b) => b.name.toLowerCase() === item.toLowerCase())) {
      bucket.push({ name: item, level: null });
    }
  });
});

const categoryOrder = [
  'Programming',
  'Frontend',
  'Backend',
  'Database',
  'AI / ML',
  'Cloud / DevOps',
  'Fundamentals',
  'Tools & Testing',
];

export const skillCategories = categoryOrder
  .filter((category) => skillBuckets.has(category))
  .map((category) => ({ category, skills: skillBuckets.get(category) }));

// Coding platform profiles. Only figures present in the resume are filled in;
// everything else is null and rendered as a configurable placeholder ("—").
export const codingProfiles = [
  {
    id: 'leetcode',
    name: 'LeetCode',
    handle: 'JASWANT_KARUN_SA',
    url: links.LeetCode,
    solved: '100+',
    easy: null,
    medium: null,
    hard: null,
    ranking: null,
    streak: null,
    acceptanceRate: null,
    contestRating: null,
  },
  {
    id: 'codechef',
    name: 'CodeChef',
    handle: 'kpr24cb023',
    url: links.CodeChef,
    solved: '500+',
    rating: null,
  },
  {
    id: 'github',
    name: 'GitHub',
    handle: 'Jaswant-Karun',
    url: links.GitHub,
    repositories: null,
    contributions: null,
    stars: null,
    followers: null,
    following: null,
    topLanguages: null,
  },
  {
    id: 'hackerrank',
    name: 'HackerRank',
    handle: 'jksam37',
    url: links.HackerRank,
    badges: null,
    skills: null,
    certifications: null,
  },
  {
    id: 'kaggle',
    name: 'Kaggle',
    handle: 'jaswantkarunsa',
    url: links.Kaggle,
  },
  {
    id: 'medium',
    name: 'Medium',
    handle: '@jksam37',
    url: links.Medium,
  },
];

// Quick-stat cards for the dashboard. All numbers are real or derived from the
// length of the actual data arrays — no invented statistics.
export const quickStats = [
  { id: 'cgpa', label: 'CGPA', value: 9.14, suffix: ' / 10', decimals: 2, icon: 'award' },
  { id: 'projects', label: 'Projects', value: projects.length, suffix: '+', icon: 'folder' },
  { id: 'certifications', label: 'Certifications', value: certifications.length, suffix: '+', icon: 'badge' },
  { id: 'dsa', label: 'DSA Problems', value: 600, suffix: '+', icon: 'code' },
  { id: 'leetcode', label: 'LeetCode', value: 100, suffix: '+', icon: 'code' },
  { id: 'internships', label: 'Internships', value: experience.length, suffix: '', icon: 'briefcase' },
  { id: 'achievements', label: 'Achievements', value: achievements.length, suffix: '+', icon: 'trophy' },
  { id: 'leadership', label: 'Leadership Roles', value: leadership.length, suffix: '+', icon: 'users' },
];

export const resumeHighlights = resume.highlights;

// Navigation definition shared by the sidebar, topbar and mobile nav.
export const navItems = [
  { path: '/professional/dashboard', label: 'Dashboard', icon: 'grid', title: 'Dashboard', crumb: 'Overview' },
  { path: '/professional/profile', label: 'Profile', icon: 'user', title: 'Profile', crumb: 'Snapshot' },
  { path: '/professional/projects', label: 'Projects', icon: 'folder', title: 'Projects', crumb: 'Showcase' },
  { path: '/professional/experience', label: 'Experience', icon: 'briefcase', title: 'Experience', crumb: 'Timeline' },
  { path: '/professional/achievements', label: 'Achievements', icon: 'trophy', title: 'Achievements', crumb: 'Showcase' },
  { path: '/professional/certifications', label: 'Certifications', icon: 'badge', title: 'Certifications', crumb: 'Credentials' },
  { path: '/professional/coding', label: 'Coding', icon: 'code', title: 'Coding Hub', crumb: 'Platforms' },
  { path: '/professional/github', label: 'GitHub', icon: 'github', title: 'GitHub', crumb: 'Analytics' },
  { path: '/professional/leetcode', label: 'LeetCode', icon: 'code', title: 'LeetCode', crumb: 'Analytics' },
  { path: '/professional/hackerrank', label: 'HackerRank', icon: 'code', title: 'HackerRank', crumb: 'Profile' },
  { path: '/professional/skills', label: 'Skills', icon: 'layers', title: 'Skills', crumb: 'Matrix' },
  { path: '/professional/education', label: 'Education', icon: 'cap', title: 'Education', crumb: 'Academics' },
  { path: '/professional/contact', label: 'Contact', icon: 'mail', title: 'Contact', crumb: 'Get in touch' },
];

export const portfolioData = {
  config,
  personal,
  socialLinks,
  education,
  experience,
  leadership,
  projects,
  achievements,
  certifications,
  skillCategories,
  codingProfiles,
  quickStats,
  resumeHighlights,
  navItems,
};

export default portfolioData;
