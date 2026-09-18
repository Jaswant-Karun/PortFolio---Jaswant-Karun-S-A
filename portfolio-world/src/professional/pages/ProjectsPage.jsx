// ---------------------------------------------------------------------------
// Projects page.
// ---------------------------------------------------------------------------

import { projects } from '../data';
import { SectionHeader } from '../components/primitives';
import { ProjectCard } from '../components/cards';

export default function Projects() {
  return (
    <div className="pp-page-stack">
      <SectionHeader
        eyebrow="Showcase"
        title="Projects"
        description="Selected builds across full-stack development, AI and IoT. Repository and demo links are configurable placeholders until provided."
      />
      <div className="pp-projects-grid pp-projects-grid--full">
        {projects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
      </div>
    </div>
  );
}
