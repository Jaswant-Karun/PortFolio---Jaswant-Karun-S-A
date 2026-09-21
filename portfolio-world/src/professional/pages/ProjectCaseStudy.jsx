// ---------------------------------------------------------------------------
// ProjectCaseStudy — detail route for a single project (spec §11).
// Reached at /professional/projects/:slug. Every section is data-driven from
// `data.js`; fields that are not present in the repository render as clearly
// marked, editable placeholders rather than fabricated content (spec §10/§30).
// ---------------------------------------------------------------------------

import { Link } from '../runtime';
import { getProjectBySlug } from '../data';
import { Badge, Button, Card, Icon, Placeholder } from '../components/primitives';

function isEmpty(value) {
  return value == null || (Array.isArray(value) && value.length === 0) || value === '';
}

function CaseBlock({ label, value, hint = 'Add details' }) {
  return (
    <Card className="pp-case-block" hover={false}>
      <h3 className="pp-case-block-title">{label}</h3>
      {isEmpty(value) ? (
        <Placeholder>{hint}</Placeholder>
      ) : Array.isArray(value) ? (
        <ul className="pp-bullets">
          {value.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className="pp-case-text">{value}</p>
      )}
    </Card>
  );
}

export default function ProjectCaseStudy({ slug }) {
  const project = getProjectBySlug(slug);

  if (!project) {
    return (
      <div className="pp-page-stack">
        <Card className="pp-case-notfound" hover={false}>
          <h2>Project not found</h2>
          <p>The case study “{slug}” does not exist.</p>
          <Link to="/professional/projects" className="pp-btn pp-btn--primary">
            <Icon name="arrowLeft" size={16} /> <span>Back to Projects</span>
          </Link>
        </Card>
      </div>
    );
  }

  const cs = project.caseStudy;

  return (
    <div className="pp-page-stack">
      <Link to="/professional/projects" className="pp-link-more pp-case-back">
        <Icon name="arrowLeft" size={14} /> All projects
      </Link>

      <Card className="pp-case-hero" hover={false}>
        <div className="pp-case-hero-media" aria-hidden="true">
          {project.image ? (
            <img src={project.image} alt="" loading="lazy" />
          ) : (
            <span className="pp-project-media-fallback"><Icon name="folder" size={30} /></span>
          )}
        </div>
        <div className="pp-case-hero-body">
          <div className="pp-case-hero-top">
            <h1 className="pp-case-name">{project.name}</h1>
            <Badge tone="success">{project.status}</Badge>
          </div>
          <p className="pp-case-tagline">{project.description}</p>
          <div className="pp-tags">
            {project.tech.map((t) => (
              <span className="pp-tag" key={t}>{t}</span>
            ))}
          </div>
          <div className="pp-case-actions">
            {project.repo ? (
              <Button href={project.repo} external variant="primary" icon="github">GitHub</Button>
            ) : (
              <Button variant="ghost" icon="github" disabled title="Repository link not configured">GitHub</Button>
            )}
            {project.demo ? (
              <Button href={project.demo} external variant="secondary" icon="external">Live Demo</Button>
            ) : (
              <Button variant="ghost" icon="external" disabled title="Live demo not configured">Live Demo</Button>
            )}
          </div>
        </div>
      </Card>

      <div className="pp-case-grid">
        <CaseBlock label="Project Overview" value={cs.overview} />
        <CaseBlock label="Problem" value={cs.problem} hint="Describe the problem this project solves" />
        <CaseBlock label="Solution" value={cs.solution} hint="Describe your approach / solution" />
        <CaseBlock label="Key Features" value={cs.features} hint="List the key features" />
        <CaseBlock label="Architecture" value={cs.architecture} hint="Describe the system architecture" />
        <CaseBlock label="Implementation" value={cs.implementation} hint="Describe notable implementation details" />
        <CaseBlock label="Challenges" value={cs.challenges} hint="Describe challenges you overcame" />
        <CaseBlock label="Result" value={cs.result} hint="Describe the outcome / impact" />
        <CaseBlock label="Role" value={cs.role} hint="Your role in the project" />
      </div>

      <Card className="pp-case-block" hover={false}>
        <h3 className="pp-case-block-title">Tech Stack</h3>
        {isEmpty(cs.techStack) ? (
          <Placeholder>Add technologies</Placeholder>
        ) : (
          <div className="pp-tags pp-tags--skills">
            {cs.techStack.map((t) => (
              <span className="pp-skill" key={t}><span className="pp-skill-name">{t}</span></span>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
