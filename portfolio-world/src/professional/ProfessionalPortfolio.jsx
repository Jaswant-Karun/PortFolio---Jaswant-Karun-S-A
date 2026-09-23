// ---------------------------------------------------------------------------
// ProfessionalPortfolio — root of the isolated professional dashboard.
// Mounts the router, theme, layout shell and page switch. Applies SEO metadata
// while active and restores the previous title on unmount.
// ---------------------------------------------------------------------------

import { useCallback, useEffect, useMemo, useState } from 'react';
import { RouterProvider, useRouter, useTheme } from './runtime';
import { navItems, personal, getProjectBySlug } from './data';
import { Sidebar, Topbar, MobileNavigation } from './components/Layout';
import { TerminalLauncher } from './components/Terminal';
import GlassBreak from './components/GlassBreak';
import BootSequence from './components/BootSequence';
import { PageTransition } from './components/primitives';
import Dashboard from './pages/Dashboard';
import { Profile, Education } from './pages/ProfilePages';
import Projects from './pages/ProjectsPage';
import ProjectCaseStudy from './pages/ProjectCaseStudy';
import Resume from './pages/ResumePage';
import { Experience, Achievements } from './pages/WorkPages';
import Certifications from './pages/CertificationsPage';
import Skills from './pages/SkillsPage';
import Contact from './pages/ContactPage';
import { Coding, GitHub, LeetCode, HackerRank } from './pages/CodingPages';
import './professional.css';

const ROUTES = {
  '/professional/dashboard': Dashboard,
  '/professional/profile': Profile,
  '/professional/projects': Projects,
  '/professional/experience': Experience,
  '/professional/achievements': Achievements,
  '/professional/certifications': Certifications,
  '/professional/coding': Coding,
  '/professional/github': GitHub,
  '/professional/leetcode': LeetCode,
  '/professional/hackerrank': HackerRank,
  '/professional/skills': Skills,
  '/professional/education': Education,
  '/professional/resume': Resume,
  '/professional/contact': Contact,
};

const SEO_TITLE = 'Jaswant Karun S A | Software Developer | AI | Full Stack';
const SEO_DESCRIPTION =
  'Professional portfolio of Jaswant Karun S A showcasing software engineering, AI, full-stack development, cloud technologies, projects, achievements and coding profiles.';

function setMeta(selector, attr, content) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement('meta');
    const [key, value] = selector.includes('property') ? ['property', attr] : ['name', attr];
    tag.setAttribute(key, value);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
  return tag;
}

function Shell({ onExit }) {
  const { path, back } = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Dynamic project case-study route: /professional/projects/:slug
  const projectSlug = path.startsWith('/professional/projects/')
    ? decodeURIComponent(path.slice('/professional/projects/'.length))
    : null;

  const item = useMemo(() => {
    if (projectSlug) {
      const project = getProjectBySlug(projectSlug);
      return { title: project ? project.name : 'Project', crumb: 'Case Study' };
    }
    return navItems.find((n) => n.path === path) ?? navItems[0];
  }, [path, projectSlug]);

  const Page = ROUTES[path] ?? Dashboard;

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
  }, [path]);

  // SEO metadata while the professional view is mounted.
  useEffect(() => {
    const prevTitle = document.title;
    document.title = `${item.title} · ${personal.name}`;
    setMeta('meta[name="description"]', 'description', SEO_DESCRIPTION);
    setMeta('meta[property="og:title"]', 'og:title', SEO_TITLE);
    setMeta('meta[property="og:description"]', 'og:description', SEO_DESCRIPTION);
    setMeta('meta[property="og:type"]', 'og:type', 'website');
    return () => {
      document.title = prevTitle;
    };
  }, [item]);

  return (
    <div className="pp-root" data-theme={theme}>
      <Sidebar
        theme={theme}
        onToggleTheme={toggleTheme}
        onExit={onExit}
        onNavigate={() => setMobileOpen(false)}
      />
      <div className="pp-content">
        <Topbar
          item={item}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenMobile={() => setMobileOpen(true)}
          onBack={back}
        />
        <main className="pp-main" id="pp-main">
          <PageTransition routeKey={path}>
            {projectSlug ? <ProjectCaseStudy slug={projectSlug} /> : <Page />}
          </PageTransition>
        </main>
        <GlassBreak active={!projectSlug && path === '/professional/dashboard'} />
      </div>
      <MobileNavigation
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onExit={onExit}
      />
      <TerminalLauncher />
    </div>
  );
}

export default function ProfessionalPortfolio({ onExit }) {
  const [booted, setBooted] = useState(false);
  const finishBoot = useCallback(() => setBooted(true), []);
  return (
    <RouterProvider onExit={onExit}>
      {!booted && <BootSequence onDone={finishBoot} />}
      <Shell onExit={onExit} />
    </RouterProvider>
  );
}
