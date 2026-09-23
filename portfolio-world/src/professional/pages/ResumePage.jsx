// ---------------------------------------------------------------------------
// Resume center (spec §17) — view + download the real resume PDF and a
// structured text preview assembled from the existing data layer. Nothing here
// is fabricated: every line is derived from `data.js`.
// ---------------------------------------------------------------------------

import {
  config,
  personal,
  education,
  skillCategories,
  experience,
  leadership,
  projects,
  certifications,
  achievements,
} from '../data';
import { Button, Card, Icon, SectionHeader } from '../components/primitives';

function PreviewGroup({ title, children }) {
  return (
    <div className="pp-resume-group">
      <h3 className="pp-resume-group-title">{title}</h3>
      {children}
    </div>
  );
}

export default function Resume() {
  return (
    <div className="pp-page-stack">
      <SectionHeader
        eyebrow="Career"
        title="Resume"
        description="View or download the full resume, or scan the structured preview below."
        action={
          <div className="pp-resume-actions">
            <Button href={config.resumePath} external variant="secondary" icon="external">View Resume</Button>
            <Button as="a" href={config.resumePath} download variant="primary" icon="download">Download Resume</Button>
          </div>
        }
      />

      <Card className="pp-resume-embed" hover={false}>
        <object data={config.resumePath} type="application/pdf" aria-label="Resume PDF preview">
          <iframe src={config.resumePath} title="Resume PDF preview" loading="lazy" />
          <p className="pp-note">
            Your browser can&apos;t embed the PDF.{' '}
            <a href={config.resumePath} target="_blank" rel="noopener noreferrer">Open the resume</a>.
          </p>
        </object>
      </Card>

      <Card className="pp-resume-preview" hover={false}>
        <div className="pp-resume-head">
          <div>
            <h2>{personal.name}</h2>
            <p className="pp-resume-role">{personal.role}</p>
            <p className="pp-resume-contact">
              {personal.email} · {personal.phone} · {personal.location}
            </p>
          </div>
          <Icon name="write" size={28} />
        </div>

        <PreviewGroup title="Profile">
          <p className="pp-resume-text">{personal.summary}</p>
        </PreviewGroup>

        <PreviewGroup title="Education">
          <ul className="pp-bullets">
            {education.map((edu) => (
              <li key={edu.id}>
                <strong>{edu.credential}</strong> — {edu.institution}
                {edu.period ? ` (${edu.period})` : ''}
                {edu.score ? ` · ${edu.score}` : ''}
              </li>
            ))}
          </ul>
        </PreviewGroup>

        <PreviewGroup title="Skills">
          <ul className="pp-bullets">
            {skillCategories.map((group) => (
              <li key={group.category}>
                <strong>{group.category}:</strong> {group.skills.map((s) => s.name).join(', ')}
              </li>
            ))}
          </ul>
        </PreviewGroup>

        <PreviewGroup title="Experience">
          <ul className="pp-bullets">
            {experience.map((job) => (
              <li key={job.id}>
                <strong>{job.role}</strong> — {job.organization} ({job.duration})
              </li>
            ))}
            {leadership.map((item) => (
              <li key={item.id}>
                <strong>{item.title}</strong>{item.date ? ` (${item.date})` : ''}
              </li>
            ))}
          </ul>
        </PreviewGroup>

        <PreviewGroup title="Projects">
          <ul className="pp-bullets">
            {projects.map((project) => (
              <li key={project.id}>
                <strong>{project.name}</strong> — {project.description}
              </li>
            ))}
          </ul>
        </PreviewGroup>

        <PreviewGroup title="Certifications">
          <ul className="pp-bullets">
            {certifications.map((cert) => (
              <li key={cert.id}>
                <strong>{cert.name}</strong>{cert.issuer ? ` — ${cert.issuer}` : ''}
                {cert.date ? ` (${cert.date})` : ''}
              </li>
            ))}
          </ul>
        </PreviewGroup>

        <PreviewGroup title="Achievements">
          <ul className="pp-bullets">
            {achievements.map((item) => (
              <li key={item.id}>
                <strong>{item.title}</strong>{item.detail ? ` — ${item.detail}` : ''}
              </li>
            ))}
          </ul>
        </PreviewGroup>
      </Card>
    </div>
  );
}
